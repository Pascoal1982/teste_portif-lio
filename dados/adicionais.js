// OPÇÕES DA JANELA DE PERSONALIZAÇÃO
//
// EXEMPLO: os nomes das opções dos açaís e os preços dos extras são inventados. Troque pelos reais da loja.
// Os tamanhos das massas e as cervejas são os reais (cardápio online, 27/12/2026).
// Os limites dos açaís ("até 2 cremes") são os que estão na descrição de cada um no cardápio.
//
// Opção com preço soma no valor do item: { nome: "Nutella", preco: 4 }

const ADICIONAIS = {
    // Listas de opções. "um" é o nome no singular, usado quando o limite é 1.
    grupos: {
        cremes: {
            nome: "cremes", um: "creme",
            opcoes: [{ nome: "Creme de ninho" }, { nome: "Creme de cupuaçu" }, { nome: "Creme de morango" }]
        },
        complementos: {
            nome: "complementos", um: "complemento",
            opcoes: [
                { nome: "Granola" }, { nome: "Leite em pó" }, { nome: "Paçoca" }, { nome: "Amendoim" },
                { nome: "Flocos de arroz" }, { nome: "Coco ralado" }, { nome: "Gotas de chocolate" }
            ]
        },
        frutas: {
            nome: "frutas", um: "fruta",
            opcoes: [{ nome: "Banana" }, { nome: "Morango" }, { nome: "Uva" }, { nome: "Kiwi" }]
        },
        coberturas: {
            nome: "coberturas", um: "cobertura",
            opcoes: [{ nome: "Leite condensado" }, { nome: "Chocolate" }, { nome: "Morango" }, { nome: "Caramelo" }]
        },
        extrasAcai: {
            nome: "extras", um: "extra",
            opcoes: [{ nome: "Nutella", preco: 4 }, { nome: "Leite em pó extra", preco: 2 }, { nome: "Morango extra", preco: 3 }]
        },
        extrasPastel: {
            nome: "extras", um: "extra",
            opcoes: [{ nome: "Queijo extra", preco: 3 }, { nome: "Bacon", preco: 4 }, { nome: "Cream cheese", preco: 3 }]
        },
        extrasPastelDoce: {
            nome: "extras", um: "extra",
            opcoes: [{ nome: "Morango", preco: 3 }, { nome: "Leite condensado", preco: 2 }]
        },
        tamanhoMassa: {
            nome: "tamanho", titulo: "Escolha o tamanho",
            opcoes: [{ nome: "Para 2 pessoas", preco: 59 }, { nome: "Para 3 pessoas", preco: 79 }]
        },
        tamanhoMassaCamarao: {
            nome: "tamanho", titulo: "Escolha o tamanho",
            opcoes: [{ nome: "Para 2 pessoas", preco: 69 }, { nome: "Para 3 pessoas", preco: 95 }]
        },
        cervejas: {
            nome: "marca", titulo: "Escolha as cervejas", aviso: "Venda proibida para menores de 18 anos.",
            opcoes: [
                { nome: "Budweiser 330ml", preco: 12 }, { nome: "Spaten 330ml", preco: 12 }, { nome: "Heineken 330ml", preco: 12 },
                { nome: "Stella 330ml", preco: 12 }, { nome: "Corona 330ml", preco: 12 }, { nome: "Corona zero", preco: 12 }
            ]
        }
    },

    // Regras de um produto específico, pelo id do produtos.json. Sem "max", o cliente marca quantos quiser.
    // obrigatorio: precisa escolher uma opção para adicionar. Se o produto está sem preço (null), vale o da opção.
    // porUnidade: cada opção tem seus botões de − e +, e vira uma linha separada no pedido.
    // Deixe cada produto em uma linha só: o atualizar-site.ps1 lê este trecho.
    produtos: {
        1: [{ grupo: "cremes", max: 2 }, { grupo: "complementos", max: 4 }, { grupo: "frutas", max: 2 }, { grupo: "coberturas", max: 1 }, { grupo: "extrasAcai" }],
        2: [{ grupo: "cremes", max: 2 }, { grupo: "complementos", max: 5 }, { grupo: "frutas", max: 2 }, { grupo: "coberturas", max: 2 }, { grupo: "extrasAcai" }],
        3: [{ grupo: "cremes", max: 1 }, { grupo: "complementos", max: 4 }, { grupo: "frutas", max: 1 }, { grupo: "coberturas", max: 1 }, { grupo: "extrasAcai" }],
        4: [{ grupo: "cremes", max: 2 }, { grupo: "complementos", max: 5 }, { grupo: "frutas", max: 2 }, { grupo: "coberturas", max: 2 }, { grupo: "extrasAcai" }],
        5: [{ grupo: "cremes", max: 2 }, { grupo: "complementos", max: 4 }, { grupo: "frutas", max: 2 }, { grupo: "coberturas", max: 1 }, { grupo: "extrasAcai" }],
        39: [{ grupo: "tamanhoMassa", obrigatorio: true }],
        40: [{ grupo: "tamanhoMassa", obrigatorio: true }],
        41: [{ grupo: "tamanhoMassaCamarao", obrigatorio: true }],
        43: [{ grupo: "tamanhoMassa", obrigatorio: true }],
        67: [{ grupo: "cervejas", obrigatorio: true, porUnidade: true }]
    },

    // Regras da categoria inteira. Lista vazia []: a janela abre só com as observações.
    // Categoria fora daqui (Bebidas, Sucos): o + adiciona direto, sem abrir janela.
    categorias: {
        "Pastéis Especiais": [{ grupo: "extrasPastel" }],
        "Pasteis Doces": [{ grupo: "extrasPastelDoce" }],
        "Entradas": [],
        "Massas": [],
        "Burgers": []
    },

    // Bebidas oferecidas na janela dos produtos da categoria (ids do produtos.json, só com preço)
    sugestoes: {
        "Massas": [59, 65, 55]
    }
};
