// Funções usadas pelos outros arquivos.
// LOJA, ADICIONAIS, CATALOGO e FOTOS vêm da pasta dados.

const produtos = CATALOGO.categorias.flatMap(c => c.produtos.map(p => ({ ...p, categoria: c.nome })));
const produtoPorId = new Map(produtos.map(p => [p.id, p]));
const el = id => document.getElementById(id);

const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: CATALOGO.moeda });
const semAcento = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Impede que um texto digitado pelo cliente vire código na página
const seguro = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
