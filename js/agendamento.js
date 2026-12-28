// ---------- Agendamento (pedidos feitos com a loja fechada) ----------

const MINUTO = 60000;

// Horários de entrega do próximo turno; lista vazia quando a loja está aberta.
// O primeiro já conta o tempo de entrega depois da abertura (abre 18:00 + 50 min = 19:00).
function horariosDeAgendamento(agora = new Date(), horarios = LOJA.horarios) {
    const { proximo } = situacaoDaLoja(agora, horarios);
    if (!proximo) return [];

    const passo = LOJA.agendamento.intervalo;
    const [h, m] = proximo.abre.split(":").map(Number);
    const abre = h * 60 + m;
    const fecha = abre + proximo.duracao;
    const horas = [];
    for (let t = Math.ceil((abre + LOJA.entrega.ate) / passo) * passo; t <= fecha; t += passo) horas.push(t);
    if (!horas.length) horas.push(fecha); // turno mais curto que o tempo de entrega

    const inicioDoMinuto = Math.floor(agora.getTime() / MINUTO) * MINUTO;
    const abertura = inicioDoMinuto + proximo.espera * MINUTO;
    return horas.map(t => new Date(abertura + (t - abre) * MINUTO));
}

const formatar = (data, opcoes) => new Intl.DateTimeFormat("pt-BR", { timeZone: LOJA.fuso, ...opcoes }).format(data);
const horaDe = data => formatar(data, { hour: "2-digit", minute: "2-digit" });
const dataDe = data => formatar(data, { day: "2-digit", month: "2-digit" });

// "hoje", "amanhã" ou "segunda-feira, 28/12"
function diaDe(data, agora = new Date()) {
    if (dataDe(data) === dataDe(agora)) return "hoje";
    if (dataDe(data) === dataDe(new Date(agora.getTime() + DIA * MINUTO))) return "amanhã";
    return `${formatar(data, { weekday: "long" })}, ${dataDe(data)}`;
}

// Horário escolhido, ou null quando a loja está aberta e o pedido é para agora
function horarioEscolhido() {
    return el("agendar").hidden ? null : new Date(Number(el("agendar-hora").value));
}

// Na mensagem vai sempre a data completa: "amanhã" confundiria quem lê no dia seguinte
const textoAgendado = data => `${formatar(data, { weekday: "long" })}, ${dataDe(data)}, às ${horaDe(data)}`;

function mostrarAgendamento() {
    const lista = sacola.length ? horariosDeAgendamento() : [];
    const campo = el("agendar-hora");
    const valores = lista.map(d => String(d.getTime()));
    const anterior = campo.value;

    el("agendar").hidden = lista.length === 0;
    campo.innerHTML = lista.map((d, i) => `<option value="${valores[i]}">${diaDe(d)} às ${horaDe(d)}</option>`).join("");
    if (valores.includes(anterior)) campo.value = anterior;
    textoDoBotao();
}

function textoDoBotao() {
    const data = horarioEscolhido();
    el("finalizar").textContent = data ? `Agendar para ${diaDe(data)} às ${horaDe(data)}` : "Finalizar pedido";
}

el("agendar-hora").addEventListener("change", textoDoBotao);

// A loja pode abrir ou fechar com a página aberta
setInterval(() => {
    if (document.activeElement !== el("agendar-hora")) mostrarAgendamento();
}, 30000);
