// ---------- Sacola ----------

// Cada item: { id, opcoes: { grupo: [nomes] }, obs, qtd }
// O mesmo produto com escolhas diferentes ocupa linhas diferentes.
const CHAVE = "kibite-sacola";
const sacola = lerSacola();

const mesmoItem = (a, b) => a.id === b.id && a.obs === b.obs && JSON.stringify(a.opcoes) === JSON.stringify(b.opcoes);

// Descarta o que foi salvo antes e não existe mais no cardápio
function itemValido(item) {
    const p = produtoPorId.get(item.id);
    if (!p || !(Number.isInteger(item.qtd) && item.qtd > 0) || typeof item.obs !== "string") return false;
    const grupos = gruposDoProduto(p) || [];
    if (grupos.some(g => g.obrigatorio && !item.opcoes[g.grupo]?.length)) return false;
    return Object.entries(item.opcoes).every(([nome, escolhas]) => {
        const g = grupos.find(x => x.grupo === nome);
        return g && escolhas.length <= (g.max || Infinity) && escolhas.every(e => g.opcoes.some(o => o.nome === e));
    });
}

function lerSacola() {
    try {
        return (JSON.parse(localStorage.getItem(CHAVE)) || []).filter(itemValido);
    } catch {
        return []; // sacola salva inválida: começa vazia
    }
}

// ---------- Valores ----------

function extrasDoItem(item) {
    const grupos = gruposDoProduto(produtoPorId.get(item.id)) || [];
    return grupos.flatMap(g => g.opcoes.filter(o => item.opcoes[g.grupo]?.includes(o.nome)))
        .reduce((s, o) => s + (o.preco || 0), 0);
}

// Valor conhecido do item: preço do produto (se houver) + opções com preço, vezes a quantidade
const valorDoItem = item => ((produtoPorId.get(item.id).preco || 0) + extrasDoItem(item)) * item.qtd;

function textoValor(item) {
    if (!precoAConsultar(produtoPorId.get(item.id))) return reais(valorDoItem(item));
    const extras = valorDoItem(item);
    return extras ? `a consultar + ${reais(extras)}` : "a consultar";
}

function resumoDaSacola(itens = sacola) {
    return {
        soma: itens.reduce((s, item) => s + valorDoItem(item), 0),
        temConsulta: itens.some(item => precoAConsultar(produtoPorId.get(item.id))),
        unidades: itens.reduce((s, item) => s + item.qtd, 0)
    };
}

function textoTotal({ soma, temConsulta }) {
    if (!temConsulta) return reais(soma);
    return soma ? `${reais(soma)} + itens a consultar` : "A consultar";
}

// Linhas de texto com as escolhas: "Cremes: Creme de ninho"
function detalhesDoItem(item) {
    const grupos = gruposDoProduto(produtoPorId.get(item.id)) || [];
    const linhas = grupos.filter(g => item.opcoes[g.grupo])
        .map(g => `${g.nome[0].toUpperCase()}${g.nome.slice(1)}: ${item.opcoes[g.grupo].join(", ")}`);
    if (item.obs) linhas.push(`Obs.: ${item.obs}`);
    return linhas;
}

// ---------- Painel "Seu pedido" ----------

function mostrarPedido() {
    const resumo = resumoDaSacola();
    const abaixoDoMinimo = !resumo.temConsulta && resumo.soma < CATALOGO.pedido_minimo;

    el("pedido-itens").innerHTML = sacola.map((item, i) => {
        const { nome } = produtoPorId.get(item.id);
        const detalhes = detalhesDoItem(item).map(t => `<small>${seguro(t)}</small>`).join("");
        return `<li>
            <span>${nome}${detalhes}</span>
            <span class="item-valor">${textoValor(item)}</span>
            <span class="quantidade">
                <button type="button" data-menos="${i}" aria-label="Remover um ${nome}">−</button>
                <b>${item.qtd}</b>
                <button type="button" data-mais="${i}" aria-label="Adicionar mais um ${nome}">+</button>
            </span>
        </li>`;
    }).join("") || '<li class="vazio">Toque no + de um produto para começar.</li>';

    el("total").textContent = textoTotal(resumo);
    el("barra-quantidade").textContent = resumo.unidades === 1 ? "1 item" : `${resumo.unidades} itens`;
    el("barra-total").textContent = resumo.temConsulta && resumo.soma ? `${reais(resumo.soma)} + a consultar` : textoTotal(resumo);
    el("barra-pedido").hidden = resumo.unidades === 0;
    el("finalizar").disabled = resumo.unidades === 0 || abaixoDoMinimo;
    el("pedido-nota").textContent = `Pedido mínimo: ${reais(CATALOGO.pedido_minimo)}`;
    mostrarAgendamento();
}

function salvarEMostrar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(sacola)); } catch { /* navegador sem armazenamento */ }
    mostrarPedido();
}

function adicionarItem(novo) {
    const igual = sacola.find(item => mesmoItem(item, novo));
    if (igual) igual.qtd += novo.qtd; else sacola.push(novo);
    salvarEMostrar();
    // Item novo entra no fim da lista: rola até ele
    if (!igual) el("pedido-itens").scrollTop = el("pedido-itens").scrollHeight;
}

el("pedido-itens").addEventListener("click", evento => {
    const botao = evento.target.closest("[data-mais], [data-menos]");
    if (!botao) return;
    const acao = "mais" in botao.dataset ? "mais" : "menos";
    const i = Number(botao.dataset[acao]);
    sacola[i].qtd += acao === "mais" ? 1 : -1;
    const removido = sacola[i].qtd === 0;
    if (removido) sacola.splice(i, 1);
    salvarEMostrar();
    // A lista foi redesenhada: devolve o foco para quem usa o teclado
    (removido ? el("pedido-titulo") : el("pedido-itens").querySelector(`[data-${acao}="${i}"]`)).focus();
});

// ---------- Sacola em tela cheia (celular) ----------

function mostrarSacola(aberta) {
    if (aberta === el("pedido").classList.contains("aberto")) return;
    el("pedido").classList.toggle("aberto", aberta);
    document.body.classList.toggle("sacola-aberta", aberta);
    // O que está atrás da sacola não recebe toque nem foco
    document.querySelectorAll("header, .barra-busca, .categorias, main, .como-funciona, .rodape, .barra-pedido")
        .forEach(e => { e.inert = aberta; });
    if (aberta) el("pedido-titulo").focus();
    else if (!el("barra-pedido").hidden) el("barra-pedido").focus({ preventScroll: true });
}

function fecharSacola() {
    if (history.state?.sacola) history.back(); // o popstate fecha
    else mostrarSacola(false);
}

el("barra-pedido").addEventListener("click", () => {
    history.pushState({ sacola: true }, ""); // o botão Voltar do celular fecha a sacola
    mostrarSacola(true);
});
el("fechar-pedido").addEventListener("click", fecharSacola);
addEventListener("popstate", () => mostrarSacola(history.state?.sacola === true));
addEventListener("keydown", evento => {
    if (evento.key === "Escape" && el("pedido").classList.contains("aberto")) fecharSacola();
});
// Girou o tablet para o tamanho de computador com a sacola aberta
matchMedia("(max-width: 1050px)").addEventListener("change", tela => { if (!tela.matches) fecharSacola(); });

// ---------- Envio pelo WhatsApp ----------

function mensagemDoPedido() {
    const itens = sacola.flatMap(item => [
        `${item.qtd}x ${produtoPorId.get(item.id).nome}: ${textoValor(item)}`,
        ...detalhesDoItem(item).map(t => `   ${t}`)
    ]);
    const agendado = horarioEscolhido();
    return [
        agendado ? "Olá! Quero agendar este pedido:" : "Olá! Quero fazer este pedido:",
        ...(agendado ? [`Entrega agendada para: ${textoAgendado(agendado)}`] : []),
        ...itens,
        `Total: ${textoTotal(resumoDaSacola())}`
    ].join("\n");
}

el("finalizar").addEventListener("click", () => {
    // Se a loja abriu ou fechou desde a última atualização, o cliente confere antes de enviar
    const antes = el("finalizar").textContent;
    mostrarAgendamento();
    if (el("finalizar").textContent !== antes) {
        el("pedido-nota").textContent = "O horário da loja mudou. Confira e toque no botão de novo.";
        return;
    }
    if (!LOJA.whatsapp) {
        el("pedido-nota").textContent = "O envio de pedidos pelo site ainda não está disponível.";
        return;
    }
    window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagemDoPedido())}`, "_blank", "noopener");
});

mostrarPedido();
