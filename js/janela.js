// ---------- Janela de personalização ----------

// Grupos de opções de um produto; undefined quando ele é adicionado direto, sem janela
function gruposDoProduto(p) {
    const regras = ADICIONAIS.produtos[p.id] || ADICIONAIS.categorias[p.categoria];
    return regras && regras.map(r => ({ ...r, ...ADICIONAIS.grupos[r.grupo] }));
}

let produtoAberto = null;
let quantidadeAberta = 1;

const marcadas = grupo => [...el("janela-grupos").querySelectorAll(`input[name="${grupo}"]:checked`)];

function grupoHtml(g) {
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

// Monta o item no mesmo formato usado pela sacola (js/pedido.js)
function itemDaJanela() {
    const opcoes = {};
    for (const g of gruposDoProduto(produtoAberto)) {
        const nomes = marcadas(g.grupo).map(i => i.value);
        if (nomes.length) opcoes[g.grupo] = nomes;
    }
    return { id: produtoAberto.id, opcoes, obs: el("janela-obs").value.trim(), qtd: quantidadeAberta };
}

function atualizarJanela() {
    el("janela-qtd").textContent = quantidadeAberta;
    el("janela-menos").disabled = quantidadeAberta === 1;
    el("janela-adicionar").textContent = `Adicionar: ${textoValor(itemDaJanela())}`;
}

function abrirJanela(p) {
    produtoAberto = p;
    quantidadeAberta = 1;
    el("janela-foto").innerHTML = fotoOuDesenho(p);
    el("janela-nome").textContent = p.nome;
    el("janela-preco").textContent = p.preco === null ? "Consultar preço" : reais(p.preco);
    el("janela-descricao").textContent = p.descricao || "";
    el("janela-grupos").innerHTML = gruposDoProduto(p).map(grupoHtml).join("");
    el("janela-obs").value = "";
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

el("janela-menos").addEventListener("click", () => { quantidadeAberta = Math.max(1, quantidadeAberta - 1); atualizarJanela(); });
el("janela-mais").addEventListener("click", () => { quantidadeAberta++; atualizarJanela(); });

el("janela-form").addEventListener("submit", evento => {
    evento.preventDefault();
    adicionarItem(itemDaJanela());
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
