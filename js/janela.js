// ---------- Janela de personalização ----------

// Grupos de opções de um produto; undefined quando ele é adicionado direto, sem janela
function gruposDoProduto(p) {
    const regras = ADICIONAIS.produtos[p.id] || ADICIONAIS.categorias[p.categoria];
    return regras && regras.map(r => ({ ...r, ...ADICIONAIS.grupos[r.grupo] }));
}

// Produto sem preço próprio que vale o preço da opção obrigatória (ex.: tamanho da massa)
const grupoDePreco = p => p.preco === null ? (gruposDoProduto(p) || []).find(g => g.obrigatorio) : undefined;
const precoAConsultar = p => p.preco === null && !grupoDePreco(p);

function textoPreco(p) {
    if (precoAConsultar(p)) return "Consultar preço";
    if (p.preco !== null) return reais(p.preco);
    const precos = grupoDePreco(p).opcoes.map(o => o.preco);
    const menor = Math.min(...precos);
    return menor === Math.max(...precos) ? reais(menor) : `A partir de ${reais(menor)}`;
}

let produtoAberto = null;
let quantidadeAberta = 1;

const marcadas = grupo => [...el("janela-grupos").querySelectorAll(`input[name="${grupo}"]:checked`)];

// Opções com − e + próprios (ex.: cervejas)
function opcaoPorUnidadeHtml(o) {
    return `<div class="opcao opcao-unidade" data-opcao="${o.nome}">
        <span>${o.nome}</span>
        <span class="opcao-preco">${reais(o.preco)}</span>
        <span class="quantidade">
            <button type="button" data-unidade="-1" aria-label="Remover ${o.nome}" disabled>−</button>
            <b aria-live="polite">0</b>
            <button type="button" data-unidade="1" aria-label="Adicionar ${o.nome}">+</button>
        </span>
    </div>`;
}

function sugestoesHtml(p) {
    const itens = (ADICIONAIS.sugestoes[p.categoria] || []).map(id => produtoPorId.get(id)).filter(s => s && s.preco !== null);
    if (!itens.length) return "";
    return `<fieldset class="grupo">
        <legend><span>Que tal uma bebida?</span><span class="contador">Opcional</span></legend>
        ${itens.map(s => `<label class="opcao">
            <input type="checkbox" name="sugestao" value="${s.id}">
            <span>${s.nome}</span>
            <span class="opcao-preco">+ ${reais(s.preco)}</span>
        </label>`).join("")}
    </fieldset>`;
}

function grupoHtml(g) {
    if (g.obrigatorio) return `<fieldset class="grupo" data-grupo="${g.grupo}">
        <legend><span>${g.titulo}</span><span class="contador">Obrigatório</span></legend>
        ${g.aviso ? `<p class="grupo-aviso">${g.aviso}</p>` : ""}
        ${g.opcoes.map(o => g.porUnidade ? opcaoPorUnidadeHtml(o) : `<label class="opcao">
            <input type="radio" name="${g.grupo}" value="${o.nome}">
            <span>${o.nome}</span>
            ${o.preco ? `<span class="opcao-preco">${reais(o.preco)}</span>` : ""}
        </label>`).join("")}
    </fieldset>`;
    const titulo = g.max ? `Escolha até ${g.max} ${g.max === 1 ? g.um : g.nome}` : `Quer ${g.nome}?`;
    return `<fieldset class="grupo" data-grupo="${g.grupo}" ${g.max ? `data-max="${g.max}"` : ""}>
        <legend>
            <span>${titulo}</span>
            <span class="contador" aria-live="polite">${g.max ? `0 de ${g.max}` : "Opcional"}</span>
        </legend>
        ${g.opcoes.map(o => `<label class="opcao">
            <input type="checkbox" name="${g.grupo}" value="${o.nome}">
            <span>${o.nome}</span>
            ${o.preco ? `<span class="opcao-preco">+ ${reais(o.preco)}</span>` : ""}
        </label>`).join("")}
    </fieldset>`;
}

// Tudo o que o botão vai adicionar, no formato usado pela sacola (js/pedido.js).
// Lista vazia: falta uma escolha obrigatória.
function itensDaJanela() {
    const grupos = gruposDoProduto(produtoAberto);
    const porUnidade = grupos.find(g => g.porUnidade);
    if (porUnidade) {
        return [...el("janela-grupos").querySelectorAll(".opcao-unidade")]
            .map(linha => ({ id: produtoAberto.id, opcoes: { [porUnidade.grupo]: [linha.dataset.opcao] }, obs: "", qtd: Number(linha.querySelector("b").textContent) }))
            .filter(item => item.qtd > 0);
    }
    const item = itemDaJanela(grupos);
    if (grupos.some(g => g.obrigatorio && !item.opcoes[g.grupo])) return [];
    return [item, ...marcadas("sugestao").map(i => ({ id: Number(i.value), opcoes: {}, obs: "", qtd: 1 }))];
}

function itemDaJanela(grupos) {
    const opcoes = {};
    for (const g of grupos) {
        const nomes = marcadas(g.grupo).map(i => i.value);
        if (nomes.length) opcoes[g.grupo] = nomes;
    }
    return { id: produtoAberto.id, opcoes, obs: el("janela-obs").value.trim(), qtd: quantidadeAberta };
}

function atualizarJanela() {
    el("janela-qtd").textContent = quantidadeAberta;
    el("janela-menos").disabled = quantidadeAberta === 1;
    const itens = itensDaJanela();
    el("janela-adicionar").disabled = itens.length === 0;
    el("janela-adicionar").textContent = itens.length === 0
        ? gruposDoProduto(produtoAberto).find(g => g.obrigatorio).titulo
        : `Adicionar: ${itens.length === 1 ? textoValor(itens[0]) : textoTotal(resumoDaSacola(itens))}`;
}

function abrirJanela(p) {
    produtoAberto = p;
    quantidadeAberta = 1;
    el("janela-foto").innerHTML = fotoOuDesenho(p);
    el("janela-nome").textContent = p.nome;
    el("janela-preco").textContent = textoPreco(p);
    el("janela-descricao").textContent = p.descricao || "";
    const grupos = gruposDoProduto(p);
    el("janela-grupos").innerHTML = grupos.map(grupoHtml).join("") + sugestoesHtml(p);
    el("janela-obs").value = "";
    // Com − e + em cada opção, a quantidade geral e as observações não se aplicam
    const porUnidade = grupos.some(g => g.porUnidade);
    el("janela-obs").parentElement.hidden = porUnidade;
    el("janela-qtd").parentElement.hidden = porUnidade;
    atualizarJanela();
    history.pushState({ janela: true }, ""); // o botão Voltar do celular fecha a janela
    el("janela").showModal();
    el("janela-nome").focus();
    el("janela-corpo").scrollTop = 0;
}

// Respeita o limite do grupo: chegou ao máximo, as outras opções ficam bloqueadas
el("janela-grupos").addEventListener("change", evento => {
    const grupo = evento.target.closest(".grupo");
    const max = Number(grupo.dataset.max);
    if (max) {
        const nome = grupo.dataset.grupo;
        // Limite 1: escolher outra opção troca a anterior
        if (max === 1 && evento.target.checked) {
            marcadas(nome).forEach(i => { i.checked = i === evento.target; });
        }
        const total = marcadas(nome).length;
        grupo.querySelector(".contador").textContent = `${total} de ${max}`;
        grupo.querySelectorAll("input").forEach(i => { i.disabled = max > 1 && total >= max && !i.checked; });
    }
    atualizarJanela();
});

el("janela-grupos").addEventListener("click", evento => {
    const botao = evento.target.closest("[data-unidade]");
    if (!botao) return;
    const linha = botao.closest(".opcao-unidade");
    const qtd = Math.max(0, Number(linha.querySelector("b").textContent) + Number(botao.dataset.unidade));
    linha.querySelector("b").textContent = qtd;
    linha.querySelector('[data-unidade="-1"]').disabled = qtd === 0;
    atualizarJanela();
});

el("janela-menos").addEventListener("click", () => { quantidadeAberta = Math.max(1, quantidadeAberta - 1); atualizarJanela(); });
el("janela-mais").addEventListener("click", () => { quantidadeAberta++; atualizarJanela(); });

el("janela-form").addEventListener("submit", evento => {
    evento.preventDefault();
    const itens = itensDaJanela();
    if (!itens.length) return;
    itens.forEach(adicionarItem);
    el("janela").close();
});

el("janela-fechar").addEventListener("click", () => el("janela").close());
el("janela").addEventListener("click", evento => { if (evento.target === el("janela")) el("janela").close(); });
el("janela").addEventListener("close", () => { if (history.state?.janela) history.back(); });
addEventListener("popstate", () => { if (el("janela").open && !history.state?.janela) el("janela").close(); });

// Clique no cardápio: produto com personalização abre a janela; os outros entram direto pelo +
el("cardapio").addEventListener("click", evento => {
    const cartao = evento.target.closest(".produto");
    if (!cartao) return;
    const p = produtoPorId.get(Number(cartao.dataset.id));
    if (gruposDoProduto(p)) abrirJanela(p);
    else if (evento.target.closest(".adicionar")) adicionarItem({ id: p.id, opcoes: {}, obs: "", qtd: 1 });
});
