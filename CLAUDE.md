# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Kibite, a digital menu / online ordering site, currently set up under the placeholder store name "Piloto" (the menu comes from a pastelaria). A static, single-page site in plain HTML, CSS and JavaScript: no framework, dependencies, linter or test suite.

All site text, code comments, identifiers, JSON keys and script messages are in Brazilian Portuguese.

## Commands

- View the site: open `index.html` in a browser (works from `file://`, no server needed).
- After changing `dados/produtos.json` or adding photos: `pwsh -ExecutionPolicy Bypass -File ferramentas/atualizar-site.ps1` (PowerShell 7). It validates the JSON (on `ERRO` nothing is written), regenerates `dados/catalogo.js` and the product list in `ferramentas/1-coletar-imagens.js`, and lists what changed. Without this the site keeps showing the old data. The `atualizar-produtos` skill covers the whole flow, including photos, options and new categories.

## Data (`dados/`)

- `produtos.json`: source of truth for the menu, store name and minimum order. `id` is unique across the catalogue; `mais_pedidos` lists product `id`s. `descricao` can be `null`.
- `catalogo.js` (`CATALOGO`, `FOTOS`): generated from `produtos.json` + `imagens/<id>.<ext>`. Never edit by hand. It exists because `fetch` of a JSON file is blocked on `file://`.
- `loja.js` (`LOJA`): everything specific to one restaurant (brand colour, logo, cover, delivery time, opening hours, WhatsApp, contacts). Loaded directly. Each future restaurant will have its own brand, so never hard-code a brand colour or store detail elsewhere.
- `adicionais.js` (`ADICIONAIS`): options for the customisation window. Rules by product `id` win over rules by category name. An empty list opens the window with notes only; a product with no rule is added directly. `obrigatorio` forces one choice and, when the product's `preco` is `null`, the option's price is the item's price ("A partir de"); `porUnidade` gives each option its own − / + and adds one order line per option. `sugestoes` lists drink `id`s offered in the window, by category. Keep each product rule on one line: `atualizar-site.ps1` reads them.

`preco` is a number in BRL or `null` (nearly all pastéis, and all sucos). Unless an `obrigatorio` option sets the price, `null` shows as "Consultar preço" and as "itens a consultar" in totals; never show it as R$ 0,00.

## Code (`js/`)

Classic scripts sharing one global scope, loaded in the order listed in `index.html`: `base.js` (helpers), `topo.js` (brand colour, open/closed, header), `janela.js` (customisation window), `cardapio.js` (categories, products, search), `agendamento.js` (scheduling), `pedido.js` (order panel, totals, WhatsApp message).

- `aplicarCor()` sets `--cor`, `--sobre-cor` (text on the brand colour) and `--cor-texto` (brand colour darkened until readable on white). Use `--cor-texto` for text on light backgrounds; brands may be yellow or white.
- `situacaoDaLoja()` works in the store's time zone and handles shifts past midnight. A closed store never blocks ordering: `agendamento.js` makes the customer pick a delivery time in the next shift (first slot = opening + `LOJA.entrega.ate`), and the WhatsApp message carries the full date.
- An order item is `{ id, opcoes: { grupo: [nomes] }, obs, qtd }`, saved in `localStorage` under `kibite-sacola`. The same product with different choices is a separate line. Saved items whose options no longer exist are dropped on load.
- Customer text (`obs`) must go through `seguro()` before reaching `innerHTML`.
- The window and the full-screen sacola each push a history entry so the phone's Back button closes them.
- `desenho()` in `cardapio.js` maps category names to placeholder drawings, and `ADICIONAIS.categorias` is keyed by category name; renaming a category means updating both.

## Layout

- Desktop: categories | products | order panel. Up to 1050px, categories become a horizontal strip and the panel a full-screen sacola opened by the fixed bottom bar. Up to 700px, products are rows with a square photo on the right.
- If the logo or cover file is missing, the page falls back to the store's initial and a strip of product photos.

## Photos (`ferramentas/`)

1. `1-coletar-imagens.js` is pasted by the user into the browser console on the online menu (https://pedido.anota.ai/loja/arrieguapastelaria) and downloads `imagens.json`, which goes in `ferramentas/`. The site's Cloudflare protection blocks automated browsers, so do not try to scrape it from here. The script contains a copy of the product names.
2. `atualizar-site.ps1` downloads what is missing.

`2-baixar-imagens.sh` is the older bash downloader; it saves by product name, which the site does not use.

`layouts/` holds the design mockups the user chose from (layout 2 was chosen). The site does not use it.
