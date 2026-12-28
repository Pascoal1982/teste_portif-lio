#!/usr/bin/env bash
# PASSO 2 - Baixa as imagens listadas em imagens.json (gerado pelo passo 1).
#
# Uso:  bash 2-baixar-imagens.sh [caminho/imagens.json]
# Salva em imagens/<categoria>/<produto>.<ext>. Só precisa de bash e curl.

set -u

PASTA="$(cd "$(dirname "$0")" && pwd)"
ARQUIVO="${1:-$PASTA/imagens.json}"
DESTINO="$PASTA/imagens"

command -v curl >/dev/null || { echo "Instale o curl primeiro."; exit 1; }
if [ ! -f "$ARQUIVO" ]; then
  echo "Não encontrei $ARQUIVO. Rode o passo 1 e coloque o imagens.json nesta pasta."
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
: > "$TMP/usados"

# Lê o valor de uma linha  "chave": "valor",  do JSON
valor() {
  printf '%s\n' "$1" | sed -e 's/^[^:]*: "//' -e 's/",\{0,1\}$//' -e 's/\\"/"/g' -e 's/\\\\/\\/g'
}

# Tira caracteres proibidos em nomes de arquivo
limpar() {
  local t
  t="$(printf '%s' "$1" | tr '<>:"/\\|?*\t' ' ' | sed -e 's/  */ /g' -e 's/^[ .]*//' -e 's/[ .]*$//')"
  printf '%s' "${t:-sem-nome}"
}

# Os endereços não têm extensão, então identifica pelo conteúdo
extensao() {
  case "$(head -c 12 "$1" | od -An -tx1 | tr -d ' \n')" in
    ffd8ff*) echo jpg ;;
    89504e47*) echo png ;;
    52494646????????57454250) echo webp ;;
    47494638*) echo gif ;;
    ????????6674797061766966) echo avif ;;
  esac
}

total="$(grep -c '^ *"url": ' "$ARQUIVO")"
i=0; ok=0; falhas=0; categoria=""; nome=""

while IFS= read -r linha || [ -n "$linha" ]; do
  linha="${linha%$'\r'}"
  case "$linha" in
    ' '*'"categoria": '*) categoria="$(limpar "$(valor "$linha")")"; continue ;;
    ' '*'"nome": '*) nome="$(limpar "$(valor "$linha")")"; continue ;;
    ' '*'"url": '*) url="$(valor "$linha")" ;;
    *) continue ;;
  esac

  i=$((i + 1))
  final="$nome"; n=2
  while grep -Fxiq -- "$categoria/$final" "$TMP/usados"; do
    final="$nome ($n)"; n=$((n + 1))
  done
  printf '%s\n' "$categoria/$final" >> "$TMP/usados"

  if ! curl -fsSL --proto '=http,https' --retry 2 --max-time 30 -A "Mozilla/5.0" -o "$TMP/img" -- "$url" </dev/null; then
    echo "[$i/$total] FALHOU $nome"
    falhas=$((falhas + 1)); continue
  fi

  ext="$(extensao "$TMP/img")"
  if [ -z "$ext" ]; then
    echo "[$i/$total] FALHOU $nome: a resposta não é uma imagem"
    falhas=$((falhas + 1)); continue
  fi

  if mkdir -p "$DESTINO/$categoria" && cp "$TMP/img" "$DESTINO/$categoria/$final.$ext"; then
    echo "[$i/$total] $categoria/$final.$ext"
    ok=$((ok + 1))
  else
    falhas=$((falhas + 1))
  fi
  sleep 0.2
done < "$ARQUIVO"

echo
echo "$ok baixadas, $falhas falharam. Pasta: $DESTINO"
