// CONFIGURAÇÃO DA LOJA: para usar o site em outro restaurante, mude este arquivo.
// Salvou, é só recarregar a página. (Produtos, nome e pedido mínimo ficam no produtos.json.)

const LOJA = {
    // Cor da marca: botões e detalhes do site usam esta cor
    cor: "#14532d",

    // Salve os arquivos com estes nomes na pasta imagens.
    // Sem eles, o site mostra a inicial da loja e uma capa montada com fotos dos produtos.
    logo: "imagens/logo.png",
    capa: "imagens/capa.jpg",

    // EXEMPLO: trocar pelo tempo real (em minutos)
    entrega: { de: 35, ate: 50 },

    // Horário de funcionamento. Dia fechado: []
    // Dois turnos: ["11:00-14:00", "18:00-23:00"]. Pode passar da meia-noite: ["18:00-01:00"]
    horarios: {
        domingo: ["18:00-23:00"],
        segunda: [],
        terca:   ["18:00-23:00"],
        quarta:  ["18:00-23:00"],
        quinta:  ["18:00-23:00"],
        sexta:   ["18:00-23:00"],
        sabado:  ["18:00-23:00"]
    },
    fuso: "America/Fortaleza",

    // Com a loja fechada, o cliente agenda a entrega. Intervalo entre os horários, em minutos
    agendamento: { intervalo: 30 },

    // WhatsApp que recebe os pedidos: só números, com 55 e DDD. Ex.: "5585999999999"
    whatsapp: "",

    // Aparecem no rodapé quando preenchidos
    telefone: "",
    email: ""
};
