// PASSO 1 - Gera o imagens.json com os endereços das fotos do cardápio online.
//
// 1. Abra https://pedido.anota.ai/loja/arrieguapastelaria no Chrome.
// 2. Aperte F12 e abra a aba "Console".
// 3. Copie este arquivo inteiro, cole no Console e aperte Enter.
//    (Se o Chrome pedir, digite "allow pasting", aperte Enter e cole de novo.)
// 4. A página rola sozinha e baixa o imagens.json. Coloque-o nesta pasta.
//
// Ele só lê os nomes e as fotos que já aparecem na página.

(async () => {
    const PRODUTOS = [
        [1,"Açaí na Tigela","Tigela de Açaí 300g"],
        [2,"Açaí na Tigela","Tigela de Açaí 500g"],
        [3,"Açaí no Copo","Copo de Açaí 300ml"],
        [4,"Açaí no Copo","Copo de Açaí 400ml"],
        [5,"Açaí no Copo","Copo de Açaí 500ml"],
        [6,"Entradas","Batata frita tradicional"],
        [7,"Entradas","Batata frita especial"],
        [8,"Entradas","Onion rings (tradicional)"],
        [9,"Entradas","Onion rings especial"],
        [10,"Entradas","Bolinha de queijo"],
        [11,"Entradas","Quibe de carne do sol"],
        [12,"Entradas","Coxinha de frango"],
        [13,"Entradas","CARNE COM FRITAS"],
        [14,"Pastéis Especiais","Fogo do sertao"],
        [15,"Pastéis Especiais","Camarão do sertão"],
        [16,"Pastéis Especiais","Esticado"],
        [17,"Pastéis Especiais","Arriégua"],
        [18,"Pastéis Especiais","Arretado de Frango"],
        [19,"Pastéis Especiais","Arretado de Carne"],
        [20,"Pastéis Especiais","Cangaceiro"],
        [21,"Pastéis Especiais","Maria Bonita"],
        [22,"Pastéis Especiais","Cearense"],
        [23,"Pastéis Especiais","Nordestino"],
        [24,"Pastéis Especiais","Avexado"],
        [25,"Pastéis Especiais","Sertanejo"],
        [26,"Pastéis Especiais","Vaqueiro"],
        [27,"Pastéis Especiais","Lampião"],
        [28,"Pastéis Especiais","Arroxado"],
        [29,"Pastéis Especiais","Aperreado"],
        [30,"Pastéis Especiais","Oxente"],
        [31,"Pastéis Especiais","Vixe maria"],
        [32,"Pasteis Doces","Pastel de Oreo -12cm"],
        [33,"Pasteis Doces","Pastel de Kit Kat"],
        [34,"Pasteis Doces","Pastel de Chocolate Black"],
        [35,"Pasteis Doces","Pastel de Ovomaltine"],
        [36,"Pasteis Doces","Pastel de Nutella com morango- 12cm"],
        [37,"Pasteis Doces","Pastel de Ninho com Nutella - 12cm -"],
        [38,"Pasteis Doces","Pastel de Nutella - 12cm"],
        [39,"Massas","Fettuccine Brabo do sertão de carne"],
        [40,"Massas","Fettuccine Maria Izabel de carne"],
        [41,"Massas","Fettuccine encanto do mar de camarão"],
        [42,"Massas","Fettuccine pai d’ egua a bolonhesa"],
        [43,"Massas","Fettuccine marrébom franbacon"],
        [44,"Massas","FILÉ À PARMEGIANA"],
        [45,"Burgers","Cangaceiro Do Mar"],
        [46,"Burgers","Estribado"],
        [47,"Burgers","Matuto"],
        [48,"Burgers","Porrêta"],
        [49,"Burgers","Caipira"],
        [50,"Burgers","Esfomeado"],
        [51,"Burgers","Invocado Basic"],
        [52,"Burgers","Burguer KIDS"],
        [53,"Bebidas","água com gás"],
        [54,"Bebidas","Agua Mineral"],
        [55,"Bebidas","Cajuína - 1lts"],
        [56,"Bebidas","CAJUINA SAO GERARDO LATA 350ML"],
        [57,"Bebidas","CAJUINA SAO GERARDO ZERO"],
        [58,"Bebidas","Coca Cola - Lata 350ml"],
        [59,"Bebidas","Coca cola 1Litro"],
        [60,"Bebidas","Coca Cola Zero - Lata 350ml"],
        [61,"Bebidas","Coca cola zero 1litro"],
        [62,"Bebidas","Fanta Laranja - Lata 350ml"],
        [63,"Bebidas","Fanta Uva - Lata 350ml"],
        [64,"Bebidas","Guaraná - Lata 350ml"],
        [65,"Bebidas","Guaraná Antarctica - 1lts"],
        [66,"Bebidas","H2OH LIMONETO"],
        [67,"Bebidas","Cervejas"],
        [68,"Sucos","Acerola"],
        [69,"Sucos","Goiaba"],
        [70,"Sucos","Laranja"],
        [71,"Sucos","Manga"]
    ];

    const limpar = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    const porNome = new Map(PRODUTOS.map(([id, categoria, nome]) => [limpar(nome), { id, categoria, nome }]));
    const achados = new Map();
    const vistos = new Set();

    function enderecoDaFoto(bloco) {
        for (const e of [bloco, ...bloco.querySelectorAll("*")]) {
            const url = e.tagName === "IMG" ? (e.currentSrc || e.src || e.dataset.src)
                : (getComputedStyle(e).backgroundImage.match(/url\("(.+?)"\)/) || [])[1];
            if (url && /^https:/.test(url) && !/\.svg(\?|$)/i.test(url)) return url;
        }
    }

    function coletar() {
        const titulos = [...document.body.querySelectorAll("*")]
            .filter(e => !e.children.length && porNome.has(limpar(e.textContent)));
        for (const titulo of titulos) {
            const produto = porNome.get(limpar(titulo.textContent));
            vistos.add(produto.id);
            if (achados.has(produto.id)) continue;
            // Sobe até achar a foto, sem entrar no bloco de outro produto
            for (let bloco = titulo.parentElement; bloco && bloco !== document.body; bloco = bloco.parentElement) {
                if (titulos.some(t => t !== titulo && bloco.contains(t))) break;
                const url = enderecoDaFoto(bloco);
                if (url) { achados.set(produto.id, { ...produto, url }); break; }
            }
        }
    }

    const areas = [document.scrollingElement, ...document.querySelectorAll("*")]
        .filter((e, i, todos) => todos.indexOf(e) === i && e.scrollHeight > e.clientHeight + 50
            && (e === document.scrollingElement || /auto|scroll/.test(getComputedStyle(e).overflowY)));
    for (const area of areas) {
        area.scrollTo({ top: 0, behavior: "instant" });
        for (let passo = 0; passo < 150; passo++) {
            await new Promise(r => setTimeout(r, 250));
            coletar();
            const antes = area.scrollTop;
            area.scrollBy({ top: 500, behavior: "instant" });
            if (area.scrollTop === antes) break;
        }
    }
    coletar();

    const lista = [...achados.values()].sort((a, b) => a.id - b.id);
    const nomes = ids => PRODUTOS.filter(([id]) => ids(id)).map(p => p[2]).join(", ") || "nenhum";
    console.log(`${lista.length} fotos encontradas de ${PRODUTOS.length} produtos.`);
    console.log("Na página, mas sem foto:", nomes(id => vistos.has(id) && !achados.has(id)));
    console.log("Não encontrados na página:", nomes(id => !vistos.has(id)));
    if (!lista.length) return;

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(lista, null, 2)], { type: "application/json" }));
    link.download = "imagens.json";
    link.click();
})();
