---
name: atualizar-produtos
description: Leva para o site Kibite as mudanças feitas no dados/produtos.json (produto novo, preço, nome, descrição, categoria ou produto removido), atualizando catálogo, fotos, adicionais e scripts de imagem. Use sempre que o usuário disser que adicionou, mudou ou quer adicionar/remover um produto, sabor, bebida, preço, categoria ou foto do cardápio, ou que um produto não aparece no site, mesmo sem citar a skill ou o produtos.json.
---

# Atualizar produtos

`dados/produtos.json` é a única fonte dos produtos. Os outros arquivos recebem o produto assim:

| Arquivo | Como recebe o produto |
|---|---|
| `dados/catalogo.js` | Gerado pelo script |
| `index.html` | Sozinho: mostra o que está no `catalogo.js` |
| `ferramentas/1-coletar-imagens.js` | O script atualiza a lista de nomes |
| `ferramentas/2-baixar-imagens.sh` | Lê o `ferramentas/imagens.json`; basta o endereço da foto estar lá |
| `imagens/<id>.<ext>` | O script baixa, se houver endereço no `imagens.json` |
| `dados/adicionais.js` | À mão, só quando o produto tem opções (passo 3) |

Não escreva produtos no `index.html` nem no `.sh`: o produto apareceria duplicado ou ficaria com preço velho na próxima mudança.

## Passos

### 1. Conferir o produtos.json

Se o usuário já adicionou o produto, siga em frente. Se ele só descreveu o produto, adicione na categoria certa:

```json
{ "id": 72, "ordem": 16, "nome": "Suco de Caju", "descricao": null, "preco": 8.0 }
```

- `id`: o maior de todo o arquivo + 1. Não reaproveite o de um produto removido, porque a foto e os adicionais são ligados ao `id`.
- `ordem`: a próxima dentro da categoria.
- `preco`: número com ponto. Se o usuário não informou, use `null` (o site mostra "Consultar preço") e avise. Não invente preço nem descrição.

### 2. Foto

- **Arquivo no computador:** copie para `imagens/<id>.<ext>`.
- **Endereço https:** acrescente em `ferramentas/imagens.json`, com uma chave por linha e nesta ordem, porque o `.sh` lê linha por linha:

```json
  {
    "id": 72,
    "categoria": "Sucos",
    "nome": "Suco de Caju",
    "url": "https://..."
  }
```

- **Sem foto:** siga em frente; o site mostra um desenho da categoria com o texto "Sem foto". Avise no final.

Para trocar uma foto que já existe, a antiga (`imagens/<id>.*`) precisa sair, senão o script a mantém. Confirme com o usuário antes de apagar.

### 3. Adicionais

Em `dados/adicionais.js`, as regras por `id` valem mais que as da categoria.

- **Descrição com "Escolha até..." (açaís):** crie a regra do `id` em `produtos` com os limites da descrição, copiando o formato de um açaí existente.
- **Preço por tamanho ou marca (massas, cervejas):** deixe `preco: null` no `produtos.json`, ponha os preços em um grupo e crie a regra do `id` com `obrigatorio: true` em uma linha só, copiando a de uma massa existente.
- **Pastéis, entradas, massas e burgers:** já herdam a regra da categoria.
- **Bebidas e sucos:** entram direto na sacola, sem regra.

### 4. Categoria nova ou renomeada

Duas partes do código usam o nome exato da categoria:

- `porCategoria`, dentro de `desenho()` em `js/cardapio.js`: escolha o desenho mais próximo entre os que existem.
- `categorias` em `dados/adicionais.js`: `[]` abre a janela só com observações; sem a linha, o `+` adiciona direto. Se não der para deduzir, pergunte ao usuário.

### 5. Rodar o script

Na pasta do projeto:

```powershell
pwsh -ExecutionPolicy Bypass -File ferramentas/atualizar-site.ps1
```

Ele confere os dados, baixa as fotos que faltam, atualiza o `catalogo.js` e a lista do `1-coletar-imagens.js`, e mostra o que mudou.

- **`ERRO`:** nada foi gravado. Corrija o `produtos.json` e rode de novo. Se a correção depender de uma escolha do usuário (por exemplo, qual de dois preços vale), pergunte.
- **`AVISO`:** resolva pelos passos 2 a 4 e rode de novo, ou explique ao usuário por que ficou pendente.

Compare a lista de mudanças com o que o usuário pediu. Uma mudança inesperada, como um produto removido que ele não citou, pode ser engano no arquivo: mostre a ele antes de encerrar.

### 6. Responder

Em português simples, diga o que entrou, mudou ou saiu, com preço, e o que ficou pendente (sem foto, sem preço, categoria a decidir). Lembre de recarregar a página para ver.
