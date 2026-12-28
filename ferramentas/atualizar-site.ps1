# PASSO 2 (Windows) - Baixa as fotos do imagens.json e gera o catalogo.js usado pelo site.
#
# Uso:  pwsh -ExecutionPolicy Bypass -File ferramentas/atualizar-site.ps1
# Rode de novo sempre que mudar o produtos.json. Fotos já baixadas não são baixadas outra vez.
# As fotos ficam em imagens/<id do produto>.<ext>.
# Antes de gravar, confere o produtos.json: com ERRO nada é alterado.

$ErrorActionPreference = 'Stop'
$projeto = Split-Path $PSScriptRoot
$destino = Join-Path $projeto 'imagens'
$lista = Join-Path $PSScriptRoot 'imagens.json'
$json = Get-Content -LiteralPath (Join-Path $projeto 'dados/produtos.json') -Raw -Encoding utf8
$arquivoCatalogo = Join-Path $projeto 'dados/catalogo.js'

function Get-Produtos($catalogo) {
    foreach ($c in $catalogo.categorias) {
        foreach ($p in $c.produtos) {
            [pscustomobject]@{ id = $p.id; categoria = $c.nome; nome = $p.nome; descricao = $p.descricao; preco = $p.preco }
        }
    }
}

# ---------- Confere o produtos.json ----------

try { $catalogo = $json | ConvertFrom-Json }
catch { "ERRO    produtos.json com erro de escrita (vírgula, aspas ou chave): $($_.Exception.Message)"; exit 1 }

$produtos = @(Get-Produtos $catalogo)
$erros = @(
    foreach ($p in $produtos) {
        $qual = "produto $($p.id) ($($p.nome))"
        if ($p.id -isnot [long] -or $p.id -lt 1) { "${qual}: id precisa ser um número inteiro" }
        if ($p.nome -isnot [string] -or -not $p.nome.Trim()) { "${qual}: falta o nome" }
        if ($null -ne $p.preco -and ($p.preco -is [string] -or $p.preco -is [bool] -or $p.preco -lt 0)) { "${qual}: preco precisa ser número com ponto (12.50) ou null" }
        if ("$($p.nome)$($p.descricao)" -match '[<>"]') { "${qual}: não use < > ou aspas duplas no nome e na descrição" }
    }
    $produtos | Group-Object id | Where-Object Count -gt 1 | ForEach-Object { "id $($_.Name) repetido: $($_.Group.nome -join ' / ')" }
    $catalogo.mais_pedidos | Where-Object { $_ -notin $produtos.id } | ForEach-Object { "mais_pedidos cita o id $_, que não existe" }
)
if ($erros) { $erros | ForEach-Object { "ERRO    $_" }; 'Nada foi alterado.'; exit 1 }

$ids = $produtos.id

# ---------- Mostra o que mudou desde a última vez ----------

$antes = @()
if (Test-Path -LiteralPath $arquivoCatalogo) {
    $m = [regex]::Match((Get-Content -LiteralPath $arquivoCatalogo -Raw -Encoding utf8), '(?s)const CATALOGO = (.*?);\r?\nconst FOTOS')
    if ($m.Success) { $antes = @(Get-Produtos ($m.Groups[1].Value | ConvertFrom-Json)) }
}
$valor = { param($v) if ($null -eq $v) { 'sem preço' } else { "R$ $(([double]$v).ToString('N2', [cultureinfo]'pt-BR'))" } }
$novos = @($produtos | Where-Object { $_.id -notin $antes.id })
$novos | ForEach-Object { "NOVO    $($_.id) $($_.nome) [$($_.categoria)] $(& $valor $_.preco)" }
$antes | Where-Object { $_.id -notin $ids } | ForEach-Object { "SAIU    $($_.id) $($_.nome) [$($_.categoria)]" }
foreach ($p in $produtos) {
    $a = $antes | Where-Object id -eq $p.id | Select-Object -First 1
    if (-not $a) { continue }
    if ($a.preco -ne $p.preco) { "MUDOU   $($p.id) $($p.nome): $(& $valor $a.preco) -> $(& $valor $p.preco)" }
    foreach ($campo in 'nome', 'categoria', 'descricao') {
        if ($a.$campo -cne $p.$campo) { "MUDOU   $($p.id) $($p.nome): $campo era '$($a.$campo)'" }
    }
}

# ---------- Fotos ----------

New-Item -ItemType Directory -Force $destino | Out-Null

if (Test-Path -LiteralPath $lista) {
    $prontas = Get-ChildItem -LiteralPath $destino -File | ForEach-Object BaseName
    $faltam = Get-Content -LiteralPath $lista -Raw -Encoding utf8 | ConvertFrom-Json |
        Where-Object { $_.id -in $ids -and "$($_.id)" -notin $prontas -and $_.url -match '^https://' }

    $faltam | ForEach-Object -ThrottleLimit 4 -Parallel {
        $tmp = [IO.Path]::GetTempFileName()
        try {
            curl.exe -fsSL --proto '=https' --retry 2 --max-time 30 -o $tmp -- $_.url
            if ($LASTEXITCODE) { "FALHOU  $($_.nome)"; return }
            # O endereço pode não ter extensão, então identifica pelo conteúdo
            $b = [IO.File]::ReadAllBytes($tmp)
            $hex = [Convert]::ToHexString($b, 0, [Math]::Min(12, $b.Length))
            $ext = switch -Regex ($hex) {
                '^FFD8FF' { 'jpg' }
                '^89504E47' { 'png' }
                '^52494646.{8}57454250' { 'webp' }
                '^47494638' { 'gif' }
                '^.{8}6674797061766966' { 'avif' }
            }
            if (-not $ext) { "FALHOU  $($_.nome): a resposta não é uma imagem"; return }
            Copy-Item -LiteralPath $tmp -Destination (Join-Path $using:destino "$($_.id).$ext")
            "OK      $($_.nome)"
        } finally { Remove-Item -LiteralPath $tmp -Force }
    }
} else {
    'imagens.json não encontrado: o site vai usar desenhos no lugar das fotos (veja 1-coletar-imagens.js).'
}

$fotos = [ordered]@{}
foreach ($id in $ids) {
    $arquivo = Get-ChildItem -LiteralPath $destino -File | Where-Object BaseName -eq "$id" | Select-Object -First 1
    if ($arquivo) { $fotos["$id"] = "imagens/$($arquivo.Name)" }
}
$conteudo = "// Gerado pelo atualizar-site.ps1. Não edite: mude o produtos.json e rode o script.`nconst CATALOGO = $json;`nconst FOTOS = $($fotos | ConvertTo-Json);`n"
Set-Content -LiteralPath $arquivoCatalogo -Value $conteudo -Encoding utf8 -NoNewline

# ---------- Lista de nomes do 1-coletar-imagens.js ----------

$coletor = Join-Path $PSScriptRoot '1-coletar-imagens.js'
$linhas = $produtos | ForEach-Object { '        ' + (ConvertTo-Json @($_.id, $_.categoria, $_.nome) -Compress) }
$bloco = "const PRODUTOS = [`n$($linhas -join ",`n")`n    ];"
$codigo = Get-Content -LiteralPath $coletor -Raw -Encoding utf8
$padrao = [regex]'(?s)const PRODUTOS = \[.*?\n    \];'
if ($padrao.IsMatch($codigo)) {
    Set-Content -LiteralPath $coletor -Value $padrao.Replace($codigo, { $bloco }, 1) -Encoding utf8 -NoNewline
} else { 'AVISO   não achei a lista PRODUTOS no 1-coletar-imagens.js' }

# ---------- O que ainda precisa de atenção ----------

$adicionais = Get-Content -LiteralPath (Join-Path $projeto 'dados/adicionais.js') -Raw -Encoding utf8
$cardapio = Get-Content -LiteralPath (Join-Path $projeto 'js/cardapio.js') -Raw -Encoding utf8
# Sem preço próprio, mas com opção obrigatória que tem preço (ex.: tamanho da massa)
$comPrecoNaOpcao = @([regex]::Matches($adicionais, '(?m)^\s*(\d+):\s*\[.*obrigatorio: true') | ForEach-Object { [long]$_.Groups[1].Value })
foreach ($p in $novos) {
    if (-not $fotos.Contains("$($p.id)")) { "AVISO   $($p.id) $($p.nome): sem foto, vai aparecer um desenho com 'Sem foto'" }
    if ($null -eq $p.preco -and $p.id -notin $comPrecoNaOpcao) { "AVISO   $($p.id) $($p.nome): sem preço, vai aparecer 'Consultar preço'" }
}
$produtos | Where-Object { $_.descricao -match 'escolha até' -and $adicionais -notmatch "(?m)^\s*$($_.id):\s*\[" } |
    ForEach-Object { "AVISO   $($_.id) $($_.nome): a descrição fala em escolhas, mas falta a regra no adicionais.js" }
foreach ($c in @($produtos.categoria | Sort-Object -Unique | Where-Object { $_ -notin $antes.categoria })) {
    if (-not $cardapio.Contains("`"$c`":")) { "AVISO   categoria nova '$c': sem desenho próprio em js/cardapio.js (usa o de pastel)" }
    if (-not $adicionais.Contains("`"$c`":")) { "AVISO   categoria nova '$c': sem regra no adicionais.js (o + adiciona direto)" }
}

# Cadastro incompleto no cardápio inteiro, não só nos produtos novos
$pendencias = [ordered]@{
    'Sem foto'      = @($produtos | Where-Object { -not $fotos.Contains("$($_.id)") })
    'Sem preço'     = @($produtos | Where-Object { $null -eq $_.preco -and $_.id -notin $comPrecoNaOpcao })
    'Sem descrição' = @($produtos | Where-Object { -not $_.descricao })
}
foreach ($t in $pendencias.Keys) {
    if ($pendencias[$t]) { "FALTA   $t ($($pendencias[$t].Count)): $(($pendencias[$t] | ForEach-Object { "$($_.id) $($_.nome)" }) -join ', ')" }
}

"Site atualizado: $($produtos.Count) produtos, $($fotos.Count) com foto."