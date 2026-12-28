// ---------- Cor da marca ----------

// Contraste entre duas cores [r, g, b], pela regra de acessibilidade WCAG (4,5 é o mínimo para texto)
function contraste(a, b) {
    const luz = rgb => rgb
        .map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
}

// Aplica a cor da loja e garante textos legíveis mesmo com marcas claras, como amarelo
function aplicarCor(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return; // cor inválida: fica a padrão do style.css
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const branco = [255, 255, 255], preto = [28, 31, 30];
    let legivel = rgb;
    while (contraste(legivel, branco) < 5.5) legivel = legivel.map(v => Math.floor(v * 0.94));
    const raiz = document.documentElement.style;
    raiz.setProperty("--cor", hex);
    raiz.setProperty("--sobre-cor", contraste(rgb, branco) >= 4.5 || contraste(rgb, branco) > contraste(rgb, preto) ? "#ffffff" : "#1c1f1e");
    raiz.setProperty("--cor-texto", `rgb(${legivel.join(" ")})`);
}

// ---------- Aberto ou fechado ----------

const DIAS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
const NOMES_DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const DIA = 24 * 60, SEMANA = 7 * DIA;

// Usa o relógio da cidade da loja, não o do aparelho do cliente
function situacaoDaLoja(agora = new Date(), horarios = LOJA.horarios) {
    const partes = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
        timeZone: LOJA.fuso, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(agora).map(p => [p.type, p.value]));
    const hoje = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.weekday);
    const minuto = Number(partes.hour) * 60 + Number(partes.minute);
    const instante = hoje * DIA + minuto;

    const emMinutos = h => h.split(":").reduce((s, v) => s * 60 + Number(v), 0);
    const turnos = DIAS.flatMap((dia, i) => (horarios[dia] || []).map(turno => {
        const [abre, fecha] = turno.split("-").map(h => h.trim());
        const [a, f] = [emMinutos(abre), emMinutos(fecha)];
        return { abre, fecha, inicio: i * DIA + a, duracao: f > a ? f - a : f - a + DIA };
    }));
    if (!turnos.length) return { classe: "", titulo: "Horário não informado", detalhe: "" };

    const atual = turnos.find(t => (instante - t.inicio + SEMANA) % SEMANA < t.duracao);
    if (atual) return { classe: "aberto", titulo: "Aberto", detalhe: ` até ${atual.fecha}` };

    const espera = t => (t.inicio - instante + SEMANA) % SEMANA;
    const proximo = turnos.reduce((a, b) => espera(b) < espera(a) ? b : a);
    const dias = Math.floor((minuto + espera(proximo)) / DIA);
    const quando = dias === 0 ? "hoje" : dias === 1 ? "amanhã" : NOMES_DIAS[(hoje + dias) % 7];
    return { classe: "fechado", titulo: "Fechado", detalhe: `, abre ${quando} às ${proximo.abre}`,
        proximo: { abre: proximo.abre, duracao: proximo.duracao, espera: espera(proximo) } };
}

function mostrarSituacao() {
    const s = situacaoDaLoja();
    el("loja-status").className = `status ${s.classe}`;
    el("loja-status").innerHTML = `<strong>${s.titulo}</strong>${s.detalhe}`;
}

// ---------- Topo e contato ----------

// Só mostra a imagem se o arquivo existir
function carregarImagem(endereco, aoCarregar) {
    if (!endereco) return;
    const img = new Image();
    img.alt = "";
    img.onload = () => aoCarregar(img);
    img.src = endereco;
}

function montarTopo() {
    el("loja-nome").textContent = CATALOGO.loja;
    el("loja-entrega").textContent = `${LOJA.entrega.de} a ${LOJA.entrega.ate} min`;
    el("loja-minimo").textContent = reais(CATALOGO.pedido_minimo);
    mostrarSituacao();
    setInterval(mostrarSituacao, 30000);

    el("loja-logo").textContent = CATALOGO.loja[0];
    carregarImagem(LOJA.logo, img => el("loja-logo").replaceChildren(img));

    // Capa provisória: a primeira foto de cada categoria
    el("capa").innerHTML = CATALOGO.categorias
        .map(c => c.produtos.find(p => FOTOS[p.id])).filter(Boolean)
        .map(p => `<img src="${FOTOS[p.id]}" alt="">`).join("");
    carregarImagem(LOJA.capa, img => el("capa").replaceChildren(img));

    const contatos = [LOJA.telefone && `Telefone: ${LOJA.telefone}`, LOJA.email && `E-mail: ${LOJA.email}`].filter(Boolean);
    el("contato-dados").innerHTML = (contatos.length ? contatos : ["Contato ainda não informado."]).map(t => `<p>${t}</p>`).join("");
}

aplicarCor(LOJA.cor);
montarTopo();
