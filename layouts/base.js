// Funções usadas pelos 3 layouts. Os dados vêm de dados.js (cópia do produtos.json).
const produtos = CATALOGO.categorias.flatMap(c => c.produtos.map(p => ({ ...p, categoria: c.nome })));
const maisPedidos = CATALOGO.mais_pedidos.map(id => produtos.find(p => p.id === id));

const preco = v => v === null ? "Consultar preço" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const ancora = c => "cat-" + c.ordem;

// Desenhos simples por categoria: ocupam o lugar das fotos enquanto elas não chegam
function desenho(categoria) {
    const corte = 'stroke="var(--corte)" stroke-width="3" stroke-linecap="round" fill="none"';
    const pregas = Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI * (i + 1) / 16;
        const p = r => `${(60 - r * Math.cos(a)).toFixed(1)} ${(66 - r * Math.sin(a)).toFixed(1)}`;
        return `M${p(43)}L${p(49)}`;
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
    const qual = { "Açaí na Tigela": "tigela", "Açaí no Copo": "copo", "Entradas": "fritas", "Massas": "massa", "Burgers": "burger", "Bebidas": "lata", "Sucos": "copo" };
    return `<svg viewBox="0 0 120 90" fill="currentColor" aria-hidden="true">${formas[qual[categoria] || "pastel"]}</svg>`;
}
