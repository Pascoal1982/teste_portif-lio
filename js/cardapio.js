// ---------- Desenhos (aparecem quando o produto não tem foto) ----------

function desenho(categoria) {
    const corte = 'stroke="var(--corte)" stroke-width="3" stroke-linecap="round" fill="none"';
    const pregas = Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI * (i + 1) / 16;
        const ponto = r => `${(60 - r * Math.cos(a)).toFixed(1)} ${(66 - r * Math.sin(a)).toFixed(1)}`;
        return `M${ponto(43)}L${ponto(49)}`;
    }).join("");
    const formas = {
        pastel: `<path d="M8 66A52 52 0 0 1 112 66Q112 76 102 76H18Q8 76 8 66Z"/><path d="${pregas}M22 66A38 38 0 0 1 98 66M46 52h8M66 44h7M62 60h9" ${corte}/>`,
        tigela: `<circle cx="42" cy="32" r="12"/><circle cx="62" cy="26" r="13"/><circle cx="82" cy="33" r="11"/><path d="M12 42H108Q102 82 60 82T12 42Z"/><path d="M14 42H106M30 56Q36 68 48 72" ${corte}/>`,
        copo: `<path d="M70 4l6 2-6 18h-6zM36 22H84L77 84H43Z"/><path d="M39 38H81M50 48l2 26" ${corte}/>`,
        lata: `<path d="M42 8H78L84 18V76L78 84H42L36 76V18Z"/><path d="M37 19H83M37 75H83M48 58L72 34" ${corte}/>`,
        fritas: `<path d="M34 12h9v40h-9zM47 4h9v48h-9zM60 8h9v44h-9zM73 3h9v49h-9zM86 16l8 3-8 34h-6zM28 40H92L84 86H36Z"/><path d="M29 42Q60 58 91 42" ${corte}/>`,
        massa: `<path d="M18 46Q20 14 60 14T102 46Z"/><path d="M8 48H112Q104 82 60 82T8 48Z"/><path d="M30 44Q34 26 52 24M44 44Q48 32 64 30M60 44Q68 34 84 36M10 48H110" ${corte}/>`,
        burger: `<path d="M16 38Q18 8 60 8T104 38ZM12 43H108V50Q100 58 92 50Q84 58 76 50Q68 58 60 50Q52 58 44 50Q36 58 28 50Q20 58 12 50ZM16 58H104V68H16ZM16 73H104Q104 86 92 86H28Q16 86 16 73Z"/><path d="M42 22h5M60 18h5M76 25h5" ${corte}/>`
    };
    const porCategoria = {
        "Açaí na Tigela": "tigela", "Açaí no Copo": "copo", "Entradas": "fritas",
        "Massas": "massa", "Burgers": "burger", "Bebidas": "lata", "Sucos": "copo"
    };
    return `<svg viewBox="0 0 120 90" fill="currentColor" aria-hidden="true">${formas[porCategoria[categoria] || "pastel"]}</svg>`;
}

// ---------- Cardápio ----------

const secoes = [
    { id: "mais-pedidos", nome: "Mais pedidos", itens: CATALOGO.mais_pedidos.map(id => produtoPorId.get(id)) },
    ...CATALOGO.categorias.map(c => ({ id: `categoria-${c.ordem}`, nome: c.nome, itens: produtos.filter(p => p.categoria === c.nome) }))
];

const fotoOuDesenho = p => FOTOS[p.id] ? `<img src="${FOTOS[p.id]}" alt="" loading="lazy">` : `${desenho(p.categoria)}<span class="sem-foto">Sem foto</span>`;

function cartao(p) {
    const preco = p.preco === null
        ? '<span class="preco-consultar">Consultar preço</span>'
        : `<span class="preco">${reais(p.preco)}</span>`;
    return `<article class="produto${gruposDoProduto(p) ? " personalizavel" : ""}" data-id="${p.id}">
        <div class="produto-foto">${fotoOuDesenho(p)}</div>
        <h3>${p.nome}</h3>
        ${p.descricao ? `<p class="descricao">${p.descricao}</p>` : ""}
        <div class="produto-rodape">${preco}<button type="button" class="adicionar" data-adicionar="${p.id}" aria-label="Adicionar ${p.nome}">+</button></div>
    </article>`;
}

el("categorias").innerHTML = secoes.map(s => `<a href="#${s.id}">${s.nome}</a>`).join("");
el("cardapio").innerHTML = secoes.map(s => `<section class="categoria" id="${s.id}">
    <h2>${s.nome}</h2>
    <div class="lista-produtos">${s.itens.map(cartao).join("")}</div>
</section>`).join("");

// Marca no menu a categoria que está na tela
function marcarCategoria(id) {
    for (const link of el("categorias").children) {
        const atual = link.hash === "#" + id;
        if (atual) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
        // No celular as categorias rolam para o lado: mantém a atual à vista
        if (atual) el("categorias").scrollLeft = link.offsetLeft - 16;
    }
}

let ultimoClique = -Infinity;
const observador = new IntersectionObserver(entradas => {
    const visivel = entradas.find(e => e.isIntersecting);
    // Logo após um clique vale a categoria clicada, não as que passam durante a rolagem
    if (visivel && performance.now() - ultimoClique > 1000) marcarCategoria(visivel.target.id);
}, { rootMargin: "-15% 0px -80% 0px" });
document.querySelectorAll(".categoria").forEach(s => observador.observe(s));

el("categorias").addEventListener("click", evento => {
    const link = evento.target.closest("a");
    if (!link) return;
    ultimoClique = performance.now();
    marcarCategoria(link.hash.slice(1));
});
marcarCategoria(secoes[0].id);

// ---------- Busca ----------

el("busca").addEventListener("input", () => {
    const termo = semAcento(el("busca").value.trim());
    let achados = 0;
    for (const secao of document.querySelectorAll(".categoria")) {
        let naSecao = 0;
        for (const item of secao.querySelectorAll(".produto")) {
            const p = produtoPorId.get(Number(item.dataset.id));
            const combina = semAcento(`${p.nome} ${p.descricao || ""} ${p.categoria}`).includes(termo);
            item.hidden = !combina;
            if (combina) naSecao++;
        }
        // Durante a busca, "Mais pedidos" some para não repetir produtos
        secao.hidden = naSecao === 0 || (termo !== "" && secao.id === "mais-pedidos");
        if (!secao.hidden) achados += naSecao;
    }
    // Leva o cliente direto aos resultados
    if (termo) el("pagina").scrollIntoView();
    el("sem-resultado").hidden = achados > 0;
    el("sem-resultado").textContent = achados ? "" : `Nenhum produto encontrado para "${el("busca").value.trim()}".`;
});
