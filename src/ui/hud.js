// HUD em português do Brasil: seletor dos cinco sistemas, controles com as
// faixas dos relatórios, fonte de energia, câmeras, atalhos e painel de números
// ao vivo com conferência contra os exemplos da seção 6 do relatório 2.

import { listarSistemas } from '../data/sistemas.js';
import { CONSTANTES } from '../core/formulas.js';

const DICAS_CAMERA = {
  livre: 'Arraste para orbitar · role para aproximar · botão direito move',
  detalhe: 'Close no equipamento e no solo molhado · use Livre para orbitar',
  topo: 'Visão geral do talhão · enquadramento adaptado à tela',
};

const MODOS_POR_TECLA = { 1: 'livre', 2: 'detalhe', 3: 'topo' };

const SIMPLIFICACOES = {
  pivo:
    'Temporizador fixo em 48% e velocidade máxima da última torre 2,778 m/min (faixa usual 1,8–3,0 m/min), escolhidos para reproduzir o exemplo: v_ult = 1,333 m/min. Principal de 100 m, DN 200; vãos de 60 m com DN 200 até 300 m, DN 150 até 420 m e DN 125 no restante e no lance em balanço (8 m/125 mm proporcionais ao raio); Δz = 11,5 m (captação 8 m + bicos 3,5 m); acessórios do pivô = 2,0 mca. O vento (0–8 m/s) não entra nas contas; acima de 6 m/s o painel alerta para evaporação e deriva.',
  aspersao:
    'Espaçamento fixo de 18 × 18 m, 6 aspersores por lateral (90 m, DN 50), principal de 60 m, DN 100; Δz = 6,0 m (captação 5 m + haste 1 m); pressão de serviço fixa em 30 mca; sem filtro. A vazão do aspersor é a de catálogo (não muda com a pressão); o vento (0–8 m/s, exemplo 1,5 m/s) não entra nas contas e acima de 6 m/s o painel alerta para deriva e recomenda outro método.',
  gotejamento:
    'Área fixa de 1,0 ha; gotejadores autocompensantes a cada 0,4 m (vazão fixa de catálogo, não muda com a pressão); lateral equivalente de 100 m, DN 16, com 250 gotejadores; principal de 120 m, DN 100; filtro de 5,0 mca; Δz = 5,0 m; pressão de serviço fixa em 10 mca. O bulbo visual tem 0,5 m de diâmetro (D_w) e a fração molhada é D_w/Lr. O vento (0–10 m/s) é praticamente sem efeito e não entra nas contas.',
  microaspersao:
    'Área fixa de 1,0 ha; emissores autocompensantes (vazão fixa de catálogo, não muda com a pressão); 17 emissores por lateral (100 m, DN 18); principal de 150 m, DN 75; filtro de 3,0 mca; Δz = 8,0 m; pressão de serviço fixa em 15 mca; diâmetro molhado de 5,0 m. O número de emissores por hectare é arredondado para inteiro (238 no padrão, contra 238,1 do exemplo). O vento (0–8 m/s) não entra nas contas; acima de 6 m/s o painel alerta para deriva das gotas.',
  autopropelido:
    'Área total fixa de 12 ha; faixa de 200 m; mangueira de 200 m, DN 110; principal de 80 m, DN 100; turbina de 7,0 mca (valor de exemplo, não de catálogo); conexão de 1,0 mca; Δz = 6,5 m (captação 5 m + canhão 1,5 m); vazão e pressão do canhão fixas em 30 m³/h e 60 mca (valores de exemplo); 1,0 h de mudança por faixa. O vento (0–8 m/s) não altera a conta; acima de 17 km/h (~4,7 m/s) o painel alerta para a queda da largura efetiva. O combustível do trator para mudar de faixa não entra na conta.'
};

const nfCache = new Map();
function fmt(valor, casas = 2) {
  const n = Number(valor);
  let seguro = Number.isFinite(n) ? n : 0;
  if (Math.abs(seguro) < 0.5 * Math.pow(10, -casas)) seguro = 0;
  if (!nfCache.has(casas)) {
    nfCache.set(
      casas,
      new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
      }),
    );
  }
  return nfCache.get(casas).format(seguro);
}

function fmtArea(valor) {
  return fmt(valor, valor >= 10 ? 2 : 3);
}

function fmtInt(valor) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(Math.round(valor || 0));
}

function fmtDelta(atual, referencia) {
  if (!referencia) return '—';
  const delta = ((atual - referencia) / referencia) * 100;
  const arredondado = Math.abs(delta) < 0.05 ? 0 : delta;
  const sinal = arredondado > 0 ? '+' : '';
  return `${sinal}${fmt(arredondado, 1)}%`;
}

function formatarTempo(segundos) {
  const total = Math.max(0, Math.floor(Number(segundos) || 0));
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const seg = total % 60;
  const dois = (v) => String(v).padStart(2, '0');
  if (horas > 0) return `${dois(horas)}:${dois(minutos)}:${dois(seg)}`;
  return `${dois(minutos)}:${dois(seg)}`;
}

function formatarValorControle(controle, valor) {
  const texto = fmt(valor, controle.casas ?? 2);
  return controle.unidade ? `${texto} ${controle.unidade}` : texto;
}

function escaparHtml(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function criarHUD({ sim, rig }) {
  const porId = (id) => document.getElementById(id);

  const refs = {
    estadoSimulacao: porId('estadoSimulacao'),
    estadoTexto: porId('estadoTexto'),
    painelControles: porId('painelControles'),
    btnRecolher: porId('btnRecolher'),
    txtRecolher: porId('txtRecolher'),
    sistemaSelect: porId('sistemaSelect'),
    sistemaNome: porId('sistemaNome'),
    sistemaExemplo: porId('sistemaExemplo'),
    sistemaDescricao: porId('sistemaDescricao'),
    sistemaNoSolo: porId('sistemaNoSolo'),
    fonteNota: porId('fonteNota'),
    controlesDinamicos: porId('controlesDinamicos'),
    notaEscala: porId('notaEscala'),
    btnPausar: porId('btnPausar'),
    txtPausar: porId('txtPausar'),
    btnReiniciar: porId('btnReiniciar'),
    seloPainel: porId('seloPainel'),
    blocoDieselB: porId('blocoDieselB'),
    ctrlDieselB: porId('ctrlDieselB'),
    saidaDieselB: porId('saidaDieselB'),
    blocoIntensidade: porId('blocoIntensidade'),
    intensidadeCriterio: porId('intensidadeCriterio'),
    infiltracaoBasica: porId('infiltracaoBasica'),
    avisoInfiltracao: porId('avisoInfiltracao'),
    tempoSimulacao: porId('tempoSimulacao'),
    valorH: porId('valorH'),
    heroDetalheH: porId('heroDetalheH'),
    heroPh: porId('heroPh'),
    heroPac: porId('heroPac'),
    heroPacCv: porId('heroPacCv'),
    heroPel: porId('heroPel'),
    intensidadeRotulo: porId('intensidadeRotulo'),
    intensidadeValor: porId('intensidadeValor'),
    intensidadeUnidade: porId('intensidadeUnidade'),
    intensidadeDetalhe: porId('intensidadeDetalhe'),
    alertasExtras: porId('alertasExtras'),
    infoArea: porId('infoArea'),
    valorVazao: porId('valorVazao'),
    detalheVazao: porId('detalheVazao'),
    valorQha: porId('valorQha'),
    detalheQha: porId('detalheQha'),
    valorLaminas: porId('valorLaminas'),
    detalheLaminas: porId('detalheLaminas'),
    valorVolume: porId('valorVolume'),
    valorTempo: porId('valorTempo'),
    detalheTempo: porId('detalheTempo'),
    valorAguaHa: porId('valorAguaHa'),
    valorPh: porId('valorPh'),
    valorPac: porId('valorPac'),
    detalhePac: porId('detalhePac'),
    valorPel: porId('valorPel'),
    detalhePel: porId('detalhePel'),
    infoFonte: porId('infoFonte'),
    metricasEnergia: porId('metricasEnergia'),
    valorEEvento: porId('valorEEvento'),
    valorEHa: porId('valorEHa'),
    valorEMm: porId('valorEMm'),
    valorDieselH: porId('valorDieselH'),
    detalheDieselH: porId('detalheDieselH'),
    valorDieselEvento: porId('valorDieselEvento'),
    valorDieselHa: porId('valorDieselHa'),
    valorDieselMm: porId('valorDieselMm'),
    comparativoEnergia: porId('comparativoEnergia'),
    valorPressao: porId('valorPressao'),
    detalhePressao: porId('detalhePressao'),
    valorPerdas: porId('valorPerdas'),
    detalhePerdas: porId('detalhePerdas'),
    formulas: porId('formulas'),
    formulasCorpo: porId('formulasCorpo'),
    notaModelo: porId('notaModelo'),
    botoesCamera: Array.from(document.querySelectorAll('[data-camera]')),
    botoesFonte: Array.from(document.querySelectorAll('[data-fonte]')),
    dicaCamera: porId('dicaCamera'),
  };

  let ultimoResultado = null;
  let tempoPintado = null;
  let estadoPintado = null;
  let sistemaPintado = null;

  // ------------------------------------------------------------- sistemas
  function preencherSelect() {
    refs.sistemaSelect.innerHTML = '';
    for (const sistema of listarSistemas()) {
      const opcao = document.createElement('option');
      opcao.value = sistema.id;
      opcao.textContent = sistema.nome;
      refs.sistemaSelect.append(opcao);
    }
    refs.sistemaSelect.value = sim.sistemaId;
  }

  function atualizarSaidaControle(controle, input, saida) {
    const valor = Number(input.value);
    saida.textContent = formatarValorControle(controle, valor);
    const faixa = Number(controle.max) - Number(controle.min);
    const pct = faixa > 0 ? ((valor - controle.min) / faixa) * 100 : 0;
    input.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
    input.setAttribute('aria-valuetext', saida.textContent);
  }

  function montarControles() {
    refs.controlesDinamicos.innerHTML = '';
    for (const controle of sim.sistema.controles) {
      const bloco = document.createElement('div');
      bloco.className = 'controle';

      const topo = document.createElement('div');
      topo.className = 'controle__topo';
      const label = document.createElement('label');
      label.htmlFor = `ctrl-${controle.id}`;
      label.textContent = controle.rotulo;
      label.title = controle.dica || '';
      const saida = document.createElement('output');
      saida.className = 'controle__saida';
      saida.id = `saida-${controle.id}`;
      saida.htmlFor = `ctrl-${controle.id}`;
      topo.append(label, saida);

      const input = document.createElement('input');
      input.type = 'range';
      input.id = `ctrl-${controle.id}`;
      input.min = String(controle.min);
      input.max = String(controle.max);
      input.step = String(controle.passo);
      input.value = String(sim.valores[controle.id]);
      input.setAttribute('aria-label', controle.rotulo);
      input.addEventListener('input', () => {
        sim.definirValor(controle.id, Number(input.value));
        atualizarSaidaControle(controle, input, saida);
        atualizarPainel();
      });

      const limites = document.createElement('div');
      limites.className = 'controle__limites';
      const min = document.createElement('span');
      min.textContent = formatarValorControle(controle, controle.min);
      const max = document.createElement('span');
      max.textContent = formatarValorControle(controle, controle.max);
      limites.append(min, max);

      const dica = document.createElement('p');
      dica.className = 'controle__dica';
      dica.textContent = controle.dica || '';

      bloco.append(topo, input, limites, dica);
      refs.controlesDinamicos.append(bloco);
      atualizarSaidaControle(controle, input, saida);
    }
  }

  function atualizarSistemaUI() {
    const sistema = sim.sistema;
    refs.sistemaSelect.value = sistema.id;
    refs.sistemaNome.textContent = sistema.nome;
    refs.sistemaDescricao.textContent = sistema.descricao;
    refs.sistemaNoSolo.textContent = sistema.noSolo;
    refs.sistemaExemplo.title = sistema.fonteExemplo;
    refs.notaEscala.textContent = sistema.notaEscala;
    refs.notaModelo.textContent = `Escala cenográfica de 22 × 22 m · ${sistema.nome} · números pelas dimensões reais dos controles · não substitui projeto executivo.`;
    rig.setDetalhe(sistema.id);
    montarControles();
  }

  // --------------------------------------------------------------- fonte
  function pintarFonte() {
    const diesel = sim.fonte === 'diesel';
    for (const botao of refs.botoesFonte) {
      const ativo = botao.dataset.fonte === sim.fonte;
      botao.classList.toggle('is-active', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    }
    refs.seloPainel.dataset.condicao = sim.fonte;
    refs.seloPainel.textContent = diesel ? 'Diesel' : 'Elétrico';
    const b = Number.isFinite(sim.dieselB) ? sim.dieselB : 0.3;
    refs.infoFonte.textContent = diesel ? `Diesel · b = ${fmt(b, 2)} L/kWh de eixo` : 'Elétrico · η global 0,648';
    refs.fonteNota.textContent = diesel
      ? `b = ${fmt(b, 2)} L/kWh de eixo · η_bomba 0,72 · η_motor 0,90`
      : 'η_bomba 0,72 · η_motor 0,90 · η_d 1,00 · b do diesel 0,30 L/kWh';
    if (refs.blocoDieselB) {
      refs.blocoDieselB.hidden = !diesel;
      if (refs.ctrlDieselB) {
        refs.ctrlDieselB.value = String(b);
        const pct = ((b - 0.27) / (0.41 - 0.27)) * 100;
        refs.ctrlDieselB.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
        refs.ctrlDieselB.setAttribute('aria-valuetext', `${fmt(b, 2)} litros por kWh de eixo`);
      }
      if (refs.saidaDieselB) refs.saidaDieselB.textContent = `${fmt(b, 2)} L/kWh`;
    }
    for (const card of refs.metricasEnergia.querySelectorAll('[data-energia]')) {
      card.hidden = card.dataset.energia !== sim.fonte;
    }
    refs.detalhePel.textContent = diesel
      ? 'equivalente elétrico: Pac ÷ (0,90 × 1,00)'
      : 'Pac ÷ (η_motor · η_d)';
  }

  // --------------------------------------------------------- detalhes água
  function detalheVazao(r) {
    const v = r.valores;
    switch (r.sistemaId) {
      case 'pivo':
        return `Vg ÷ t_rev · t_rev = ${fmt(r.agua.tempoH, 2)} h`;
      case 'aspersao':
        return `${fmt(v.numeroAspersores, 0)} aspersores × ${fmt(v.vazaoAspersor, 1)} m³/h`;
      case 'gotejamento':
        return `${fmtInt(r.hidraulica.numeroEmissores)} gotejadores × ${fmt(v.vazaoGotejador, 1)} L/h`;
      case 'microaspersao':
        return `${fmt(v.emissoresPorHa, 0)} emissores/ha × ${fmt(v.vazaoEmissor, 0)} L/h`;
      case 'autopropelido':
        return `Q do canhão · faixa ativa de ${fmtArea(r.areaAtivaHa)} ha`;
      default:
        return '';
    }
  }

  function detalheTempo(r) {
    switch (r.sistemaId) {
      case 'pivo':
        return `t_rev = 2π·R ÷ (60·v_ult) · v_ult = ${fmt(r.hidraulica.vUlt, 2)} m/min`;
      case 'autopropelido':
        return `bombeamento · ${fmt(r.hidraulica.tempoFaixa, 2)} h/faixa · ${fmt(r.agua.tempoOperacionalH, 1)} h com ${r.hidraulica.numeroFaixas} faixas (${fmt(r.hidraulica.tempoMudanca, 1)} h de mudança cada)`;
      case 'aspersao':
        return `Vg ÷ Q · bloco ativo de ${fmtArea(r.areaHa)} ha`;
      default:
        return `Vg ÷ Q = ${fmt(r.agua.Vg, 1)} ÷ ${fmt(r.agua.Q, 2)}`;
    }
  }

  function detalheArea(r) {
    switch (r.sistemaId) {
      case 'pivo':
        return 'círculo irrigado (πR²/10 000)';
      case 'aspersao':
        return 'N × 18 × 18 m ÷ 10 000';
      case 'autopropelido':
        return `faixa ativa: ${fmtArea(r.areaAtivaHa)} ha`;
      case 'gotejamento':
        return 'área do exemplo: 1,0 ha';
      case 'microaspersao':
        return 'área do exemplo: 1,0 ha';
      default:
        return '';
    }
  }

  function formulasHTML(r) {
    const { agua: a, hidraulica: h, potencia: p, energia: e, valores: v, sistemaId } = r;
    const ex = r.exemploRelatorio;
    const bDiesel = e.diesel.b ?? CONSTANTES.dieselLkWh;
    const linhas = [];
    const l = (html) => linhas.push(`<p class="formula-linha">${html}</p>`);

    l(
      `<b>Base:</b> η_bomba = 0,72 · η_motor = 0,90 · η_d = 1,00 · C_HW = 140 · perdas localizadas = 15% das distribuídas · margem = 3,0 mca · diesel b = ${fmt(bDiesel, 2)} L/kWh de eixo.`,
    );
    l(
      `<b>Vento:</b> ${fmt(v.vento, 1)} m/s. ${escaparHtml(sim.sistema.controles.find((c) => c.id === 'vento')?.dica || '')}`,
    );
    l(
      `<b>H</b> = ${h.parcelas
        .map((parcela) => `${escaparHtml(parcela.rotulo)} <b>${fmt(parcela.valor, 2)}</b>`)
        .join(' + ')} = <b>${fmt(h.H, 2)} mca</b>`,
    );
    l(
      `<b>Hazen-Williams:</b> h_f = 10,67·L·Q^1,852 ÷ (C^1,852·D^4,87), com Q em m³/s, L e D em metros; fator de Christiansen F_N = 1/(m+1) + 1/(2N) + √(m−1)/(6N²), m = 1,852.`,
    );

    if (sistemaId === 'pivo') {
      l(
        `<b>A</b> = πR²/10 000 = π·${fmt(v.raio, 0)}²/10 000 = <b>${fmtArea(r.areaHa)} ha</b>; <b>Lg</b> = Ln/Ea = ${fmt(a.Ln, 2)}/${fmt(v.eficiencia, 2)} = ${fmt(a.Lg, 2)} mm; <b>Vg</b> = 10·A·Lg = ${fmt(a.Vg, 1)} m³`,
      );
      l(
        `<b>v_ult</b> = 48% × 2,778 = ${fmt(h.vUlt, 2)} m/min; <b>t_rev</b> = 2πR/(60·v_ult) = ${fmt(h.tRev, 2)} h; <b>Q</b> = Vg/t_rev = ${fmt(a.Q, 2)} m³/h`,
      );
      l(
        `<b>hf principal</b> = ${fmt(h.hfPrincipal, 3)} m (100 m, DN 200); <b>hf vãos</b> = ${fmt(h.hfVaos, 3)} m em ${h.trechos.length} trechos (Q_trecho = Q·(R²−r_in²)/R²); <b>localizada</b> = ${fmt(h.perdaLocal, 3)} m; <b>acessórios</b> = 2,00 m`,
      );
      l(
        `<b>Perdas + desnível</b> = Δz ${fmt(h.deltaZ, 1)} + tubos ${fmt(h.hfPrincipal + h.hfVaos, 3)} + localizada ${fmt(h.perdaLocal, 3)} + acessórios 2,00 = ${fmt(h.deltaZ + h.hfPrincipal + h.hfVaos + h.perdaLocal + h.acessorios, 2)} mca; <b>margem</b> = 3,00 mca`,
      );
    } else if (sistemaId === 'aspersao') {
      l(
        `<b>A</b> = N·18·18/10 000 = ${fmt(v.numeroAspersores, 0)}·324/10 000 = <b>${fmtArea(r.areaHa)} ha</b>; <b>Q</b> = N·q = ${fmt(v.numeroAspersores, 0)} × ${fmt(v.vazaoAspersor, 1)} = ${fmt(a.Q, 2)} m³/h`,
      );
      l(
        `<b>Lg</b> = ${fmt(a.Ln, 2)}/${fmt(v.eficiencia, 2)} = ${fmt(a.Lg, 2)} mm; <b>Vg</b> = 10·A·Lg = ${fmt(a.Vg, 2)} m³; <b>t</b> = Vg/Q = ${fmt(a.tempoH, 2)} h; <b>Ia</b> = 1 000·q/(18·18) = ${fmt(r.intensidade.valor, 2)} mm/h`,
      );
      l(
        `<b>hf principal</b> = ${fmt(h.hfPrincipal, 3)} m (60 m, DN 100); <b>hf lateral</b> = F₆ × hf_cheia = ${fmt(h.fatorF, 3)} × ${fmt(h.hfLateralCheia, 2)} = ${fmt(h.hfLateral, 2)} m (Q_lat = ${fmt(h.Qlat, 2)} m³/h); <b>localizada</b> = ${fmt(h.perdaLocal, 3)} m`,
      );
    } else if (sistemaId === 'gotejamento') {
      l(
        `<b>N</b> = 10 000·A/(Lr·Se) = 10 000·1/(${fmt(v.espacamentoLinhas, 1)}·0,4) = <b>${fmtInt(h.numeroEmissores)} gotejadores</b>; <b>Q</b> = N·qe/1 000 = <b>${fmt(a.Q, 2)} m³/h</b>`,
      );
      l(
        `<b>Lg</b> = ${fmt(a.Ln, 2)}/${fmt(v.eficiencia, 2)} = ${fmt(a.Lg, 2)} mm; <b>Vg</b> = 10·A·Lg = ${fmt(a.Vg, 2)} m³; <b>t</b> = Vg/Q = ${fmt(a.tempoH, 2)} h; <b>Ia</b> = qe/(Lr·Se) = ${fmt(r.intensidade.valor, 2)} mm/h`,
      );
      l(
        `<b>hf principal</b> = ${fmt(h.hfPrincipal, 3)} m (120 m, DN 100); <b>hf lateral</b> = F₂₅₀ × hf_cheia = ${fmt(h.fatorF, 3)} × ${fmt(h.hfLateralCheia, 2)} = ${fmt(h.hfLateral, 2)} m (Q_lat = ${fmt(h.Qlat, 2)} m³/h); <b>filtro</b> = 5,00 m; <b>localizada</b> = ${fmt(h.perdaLocal, 3)} m`,
      );
      l(
        `<b>Fração molhada</b> ≈ D_w/Lr = 0,5/${fmt(v.espacamentoLinhas, 1)} = ${fmt(h.fracaoMolhada * 100, 1)}%; lâmina sobre a área molhada = Lg/P_w = ${fmt(h.laminaAreaMolhada, 2)} mm`,
      );
    } else if (sistemaId === 'microaspersao') {
      l(
        `<b>N</b> = ${fmt(v.emissoresPorHa, 0)} emissores/ha; <b>Q</b> = N·qe/1 000 = ${fmt(v.emissoresPorHa, 0)} × ${fmt(v.vazaoEmissor, 0)}/1 000 = <b>${fmt(a.Q, 2)} m³/h</b>; <b>Lg</b> = ${fmt(a.Ln, 2)}/${fmt(v.eficiencia, 2)} = ${fmt(a.Lg, 2)} mm; <b>Vg</b> = ${fmt(a.Vg, 2)} m³; <b>t</b> = ${fmt(a.tempoH, 2)} h`,
      );
      l(
        `<b>Pw</b> = N·π·5²/4/(10 000·A) = ${fmt(h.fracaoMolhada * 100, 1)}%; <b>taxa no emissor</b> = qe/(π·5²/4) = ${fmt(r.intensidade.valor, 2)} mm/h; <b>média no lote</b> = Q/(10·A) = ${fmt(h.taxaMedia, 2)} mm/h`,
      );
      l(
        `<b>hf principal</b> = ${fmt(h.hfPrincipal, 3)} m (150 m, DN 75); <b>hf lateral</b> = F₁₇ × hf_cheia = ${fmt(h.fatorF, 3)} × ${fmt(h.hfLateralCheia, 2)} = ${fmt(h.hfLateral, 2)} m (Q_lat = ${fmt(h.Qlat, 2)} m³/h); <b>filtro</b> = 3,00 m; <b>localizada</b> = ${fmt(h.perdaLocal, 3)} m`,
      );
    } else if (sistemaId === 'autopropelido') {
      l(
        `<b>A_f</b> = 200·W/10 000 = ${fmtArea(h.areaFaixa)} ha; <b>N_f</b> = ⌈12/A_f⌉ = ${h.numeroFaixas} faixas; <b>Lg</b> = ${fmt(a.Ln, 2)}/${fmt(v.eficiencia, 2)} = ${fmt(a.Lg, 2)} mm; <b>Vg</b> = 10·12·Lg = ${fmt(a.Vg, 1)} m³`,
      );
      l(
        `<b>t</b> = Vg/Q = ${fmt(a.tempoH, 2)} h de bombeamento; <b>v_carro</b> = 1 000·Q/(W·Lg) = ${fmt(h.vCarro, 1)} m/h; <b>t_faixa</b> = 200/v_carro = ${fmt(h.tempoFaixa, 2)} h; <b>t_op</b> = N_f·(t_faixa + 1,0) = ${fmt(a.tempoOperacionalH, 1)} h com mudanças`,
      );
      l(
        `<b>hf principal</b> = ${fmt(h.hfPrincipal, 3)} m (80 m, DN 100); <b>hf mangueira</b> = ${fmt(h.hfMangueira, 3)} m (200 m, DN 110); <b>turbina</b> = 7,00 m; <b>localizada + conexão</b> = 0,15·(${fmt(h.hfPrincipal, 3)} + ${fmt(h.hfMangueira, 3)}) + 1,00 = ${fmt(h.perdaLocal, 3)} m`,
      );
    }

    l(
      `<b>Ph</b> = 9,81·Q·H/3 600 = 9,81·${fmt(a.Q, 2)}·${fmt(h.H, 2)}/3 600 = <b>${fmt(p.Ph, 2)} kW</b>; <b>Pac</b> = Ph/0,72 = <b>${fmt(p.Pac, 2)} kW</b> = ${fmt(p.Pcv, 2)} cv; <b>Pel</b> = Pac/(0,90·1,00) = <b>${fmt(p.Pel, 2)} kW</b>`,
    );
    l(
      `<b>E_evento</b> = Pel·t = ${fmt(p.Pel, 2)}·${fmt(a.tempoH, 2)} = <b>${fmt(e.eletrica.eventoKwh, 1)} kWh</b>; <b>E/ha</b> = E_evento/A = ${fmt(e.eletrica.haKwh, 2)} kWh/ha; <b>E/mm</b> = E_ha/Lg = ${fmt(e.eletrica.mmKwh, 2)} kWh/ha/mm; <b>E/m³</b> = Pel/Q = ${fmt(e.eletrica.m3Kwh, 3)} kWh/m³`,
    );
    l(
      `<b>Diesel</b>: F = Pac·${fmt(bDiesel, 2)} = ${fmt(p.Pac, 2)}·${fmt(bDiesel, 2)} = <b>${fmt(e.diesel.Lh, 2)} L/h</b>; <b>L/evento</b> = F·t = ${fmt(e.diesel.eventoL, 1)} L; <b>L/ha</b> = ${fmt(e.diesel.haL, 2)} L/ha; <b>L/mm</b> = ${fmt(e.diesel.mmL, 2)} L/mm`,
    );
    l(
      `<b>Água:</b> 1 mm sobre 1 ha = 10 m³ → m³/ha = 10·Lg = ${fmt(a.aguaPorHa, 1)} m³/ha; água por evento = Vg = ${fmt(a.aguaPorEvento, 1)} m³.`,
    );

    const comparacoes = [
      { nome: 'H (mca)', calc: h.H, ref: ex.H, casas: 2 },
      { nome: 'Q (m³/h)', calc: a.Q, ref: ex.Q, casas: 2 },
      { nome: 'Pac (kW)', calc: p.Pac, ref: ex.Pac, casas: 2 },
      { nome: 'Pel (kW)', calc: p.Pel, ref: ex.Pel, casas: 2 },
      { nome: 'E/evento (kWh)', calc: e.eletrica.eventoKwh, ref: ex.EEvento, casas: 1 },
      { nome: 'Diesel (L/h)', calc: e.diesel.Lh, ref: ex.dieselLh, casas: 2 },
    ];
    const linhasVerif = comparacoes
      .map(
        (c) =>
          `<tr><td>${c.nome}</td><td>${fmt(c.ref, c.casas)}</td><td>${fmt(c.calc, c.casas)}</td><td>${fmtDelta(c.calc, c.ref)}</td></tr>`,
      )
      .join('');
    const alterado =
      sim.sistema.controles.some((c) => Math.abs(sim.valores[c.id] - c.padrao) > 1e-9) ||
      Math.abs(bDiesel - CONSTANTES.dieselLkWh) > 1e-9;

    return `
      <div class="formula-bloco">${linhas.join('')}</div>
      <div class="formula-verif">
        <p class="formula-verif__titulo">Conferência com o exemplo do relatório</p>
        <p class="formula-verif__fonte">${escaparHtml(sim.sistema.fonteExemplo)}</p>
        <table class="verif">
          <thead><tr><th>Indicador</th><th>Relatório</th><th>Agora</th><th>Δ</th></tr></thead>
          <tbody>${linhasVerif}</tbody>
        </table>
        <p class="formula-verif__nota">${
          alterado
            ? 'Os controles ou o fator de diesel foram alterados em relação ao exemplo; a coluna Δ compara com o valor do relatório. '
            : 'Controles nos padrões do exemplo; as diferenças pequenas vêm de arredondamento e do número inteiro de emissores da microaspersão. '
        }</p>
        <p class="formula-verif__nota"><b>Simplificações:</b> ${escaparHtml(SIMPLIFICACOES[sistemaId] || '')}</p>
        <p class="formula-verif__nota"><b>Escala cenográfica:</b> talhão de 22 × 22 m para leitura visual; todos os números usam as dimensões reais dos controles, não a escala do cenário.</p>
      </div>
    `;
  }

  function pintarInfiltracao(r = sim.resultado) {
    if (!r || !refs.infiltracaoBasica || !refs.avisoInfiltracao) return;
    const infiltracao = Number(sim.infiltracaoBasica);
    const intensidade = Number(r.intensidade?.valor);
    if (document.activeElement !== refs.infiltracaoBasica) {
      refs.infiltracaoBasica.value = String(infiltracao);
    }
    const acima = Number.isFinite(intensidade) && intensidade > infiltracao + 1e-9;
    refs.blocoIntensidade?.classList.toggle('alerta--risco', acima);
    if (acima) {
      refs.avisoInfiltracao.hidden = false;
      refs.avisoInfiltracao.textContent = `Risco de empoçamento e escoamento: ${fmt(intensidade, 2)} mm/h acima da infiltração básica informada (${fmt(infiltracao, 1)} mm/h).`;
    } else {
      refs.avisoInfiltracao.hidden = true;
      refs.avisoInfiltracao.textContent = '';
    }
  }

  function atualizarPainel() {
    const r = sim.resultado;
    if (!r) return;
    pintarInfiltracao(r);
    const novoResultado = r !== ultimoResultado;
    const sistemamudou = sim.sistemaId !== sistemaPintado;

    if (novoResultado) {
      ultimoResultado = r;
      const { agua: a, hidraulica: h, potencia: p, energia: e } = r;
      const perdas = h.parcelas
        .filter((parcela) => !['deltaZ', 'pressao', 'margem'].includes(parcela.chave))
        .reduce((total, parcela) => total + parcela.valor, 0);
      const margem = h.parcelas.find((parcela) => parcela.chave === 'margem')?.valor ?? 3.0;

      refs.valorH.textContent = fmt(h.H, 2);
      refs.heroDetalheH.textContent = `Δz ${fmt(h.deltaZ, 1)} + pressão ${fmt(h.pressaoMca, 1)} + perdas ${fmt(perdas, 2)} + margem ${fmt(margem, 1)}`;
      refs.heroPh.textContent = `${fmt(p.Ph, 2)} kW`;
      refs.heroPac.textContent = `${fmt(p.Pac, 2)} kW`;
      refs.heroPacCv.textContent = `${fmt(p.Pcv, 2)} cv`;
      refs.heroPel.textContent = `${fmt(p.Pel, 2)} kW`;

      refs.intensidadeRotulo.textContent = r.intensidade.rotulo;
      refs.intensidadeValor.textContent = fmt(r.intensidade.valor, 2);
      refs.intensidadeUnidade.textContent = r.intensidade.unidade;
      refs.intensidadeDetalhe.textContent = r.intensidade.detalhe;
      refs.intensidadeCriterio.textContent = `${r.intensidade.nota || ''} ${r.intensidade.criterio}`.trim();

      if (r.alertas.length) {
        refs.alertasExtras.hidden = false;
        refs.alertasExtras.innerHTML = r.alertas
          .map((alerta) => `<p class="alerta-extra"><strong>Atenção:</strong> ${escaparHtml(alerta.texto)}</p>`)
          .join('');
      } else {
        refs.alertasExtras.hidden = true;
        refs.alertasExtras.innerHTML = '';
      }

      refs.infoArea.textContent =
        Math.abs(r.areaAtivaHa - r.areaHa) > 0.005
          ? `projeto ${fmtArea(r.areaHa)} ha · bloco ${fmtArea(r.areaAtivaHa)} ha`
          : `${fmtArea(r.areaHa)} ha`;

      refs.valorVazao.textContent = fmt(a.Q, 2);
      refs.detalheVazao.textContent = detalheVazao(r);
      refs.valorQha.textContent = fmt(a.QhaBloco, 2);
      refs.detalheQha.textContent =
        Math.abs(a.QhaProjeto - a.QhaBloco) > 0.005
          ? `projeto inteiro: ${fmt(a.QhaProjeto, 2)} m³/h/ha`
          : r.sistemaId === 'pivo'
            ? 'Q ÷ área do círculo irrigado'
            : 'Q ÷ área do bloco ativo';
      refs.valorLaminas.textContent = `${fmt(a.Ln, 2)} / ${fmt(a.Lg, 2)}`;
      refs.detalheLaminas.textContent = `líq. ${fmt(a.Ln, 2)} ÷ Ea ${fmt(r.valores.eficiencia, 2)} = bruta ${fmt(a.Lg, 2)} mm`;
      refs.valorVolume.textContent = fmt(a.Vg, 1);
      refs.valorTempo.textContent = fmt(a.tempoH, 2);
      refs.detalheTempo.textContent = detalheTempo(r);
      refs.valorAguaHa.textContent = fmt(a.aguaPorHa, 1);

      refs.valorPh.textContent = fmt(p.Ph, 2);
      refs.valorPac.textContent = fmt(p.Pac, 2);
      refs.detalhePac.textContent = `${fmt(p.Pcv, 2)} cv · Ph ÷ 0,72`;
      refs.valorPel.textContent = fmt(p.Pel, 2);

      const casasEvento = e.eletrica.eventoKwh >= 1000 ? 1 : 2;
      refs.valorEEvento.textContent = fmt(e.eletrica.eventoKwh, casasEvento);
      refs.valorEHa.textContent = fmt(e.eletrica.haKwh, 2);
      refs.valorEMm.textContent = fmt(e.eletrica.mmKwh, 2);
      refs.valorDieselH.textContent = fmt(e.diesel.Lh, 2);
      if (refs.detalheDieselH) {
        refs.detalheDieselH.textContent = `Pac × ${fmt(e.diesel.b ?? CONSTANTES.dieselLkWh, 2)} L/kWh de eixo`;
      }
      refs.valorDieselEvento.textContent = fmt(e.diesel.eventoL, 1);
      refs.valorDieselHa.textContent = fmt(e.diesel.haL, 2);
      refs.valorDieselMm.textContent = fmt(e.diesel.mmL, 2);
      refs.comparativoEnergia.textContent =
        sim.fonte === 'diesel'
          ? `Equivalente elétrico: ${fmt(p.Pel, 2)} kW · ${fmt(e.eletrica.eventoKwh, 1)} kWh/evento · ${fmt(e.eletrica.haKwh, 2)} kWh/ha`
          : `Se fosse diesel: ${fmt(e.diesel.Lh, 2)} L/h · ${fmt(e.diesel.eventoL, 1)} L/evento · ${fmt(e.diesel.haL, 2)} L/ha`;

      refs.valorPressao.textContent = fmt(h.pressaoMca, 1);
      refs.detalhePressao.textContent = `= ${fmt(h.pressaoBar, 2)} bar no emissor crítico`;
      refs.valorPerdas.textContent = fmt(h.deltaZ + perdas, 2);
      refs.detalhePerdas.textContent = `Δz ${fmt(h.deltaZ, 1)} + perdas ${fmt(perdas, 2)} + margem ${fmt(margem, 1)}`;

      refs.formulasCorpo.innerHTML = formulasHTML(r);
    }

    if (novoResultado || sistemamudou) {
      pintarFonte();
      sistemaPintado = sim.sistemaId;
    }
  }

  // --------------------------------------------------------------- estado
  function pintarTempo() {
    const texto = formatarTempo(sim.tempoSimulado);
    if (texto !== tempoPintado) {
      refs.tempoSimulacao.textContent = texto;
      tempoPintado = texto;
    }
  }

  function pintarEstado() {
    const pausado = !sim.tocando;
    const chave = `${pausado ? 'pausado' : 'rodando'}`;
    if (chave !== estadoPintado) {
      estadoPintado = chave;
      refs.estadoSimulacao.dataset.estado = pausado ? 'pausado' : 'rodando';
      refs.estadoTexto.textContent = pausado ? 'Pausado' : 'Em operação';
      refs.btnPausar.classList.toggle('is-paused', pausado);
      refs.btnPausar.setAttribute('aria-pressed', String(pausado));
      refs.txtPausar.textContent = pausado ? 'Continuar' : 'Pausar';
    }
    pintarTempo();
  }

  // -------------------------------------------------------------- câmeras
  function pintarCameras() {
    for (const botao of refs.botoesCamera) {
      const ativo = botao.dataset.camera === rig.modo;
      botao.classList.toggle('is-active', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    }
    refs.dicaCamera.textContent = DICAS_CAMERA[rig.modo] || DICAS_CAMERA.livre;
  }

  // ---------------------------------------------- painel recolhível (mobile)
  function definirRecolhido(recolhido) {
    refs.painelControles.classList.toggle('is-collapsed', recolhido);
    refs.btnRecolher.setAttribute('aria-expanded', String(!recolhido));
    refs.txtRecolher.textContent = recolhido ? 'Abrir ajustes' : 'Recolher';
    refs.btnRecolher.title = recolhido ? 'Abrir os ajustes do sistema' : 'Recolher os ajustes';
  }

  refs.btnRecolher.addEventListener('click', () => {
    const estaRecolhido = refs.painelControles.classList.contains('is-collapsed');
    definirRecolhido(!estaRecolhido);
  });

  const consultaMobile = window.matchMedia('(max-width: 900px)');
  function aplicarModoDeTela() {
    definirRecolhido(consultaMobile.matches);
  }
  if (typeof consultaMobile.addEventListener === 'function') {
    consultaMobile.addEventListener('change', aplicarModoDeTela);
  } else if (typeof consultaMobile.addListener === 'function') {
    consultaMobile.addListener(aplicarModoDeTela);
  }
  aplicarModoDeTela();

  // ------------------------------------------------------------- eventos
  refs.sistemaSelect.addEventListener('change', () => {
    const id = refs.sistemaSelect.value;
    sim.selecionarSistema(id);
    atualizarSistemaUI();
    ultimoResultado = null;
    atualizarPainel();
    pintarEstado();
  });

  for (const botao of refs.botoesFonte) {
    botao.addEventListener('click', () => {
      sim.definirFonte(botao.dataset.fonte);
      ultimoResultado = null;
      atualizarPainel();
    });
  }

  if (refs.ctrlDieselB) {
    refs.ctrlDieselB.addEventListener('input', () => {
      const valor = Number(refs.ctrlDieselB.value);
      sim.definirDieselB(valor);
      const b = Number.isFinite(sim.dieselB) ? sim.dieselB : 0.3;
      const pct = ((b - 0.27) / (0.41 - 0.27)) * 100;
      refs.ctrlDieselB.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
      refs.ctrlDieselB.setAttribute('aria-valuetext', `${fmt(b, 2)} litros por kWh de eixo`);
      if (refs.saidaDieselB) refs.saidaDieselB.textContent = `${fmt(b, 2)} L/kWh`;
      ultimoResultado = null;
      atualizarPainel();
    });
  }

  if (refs.infiltracaoBasica) {
    refs.infiltracaoBasica.value = String(sim.infiltracaoBasica);
    const aplicarInfiltracao = () => {
      if (refs.infiltracaoBasica.value === '') return;
      const valor = Number(refs.infiltracaoBasica.value);
      if (!Number.isFinite(valor)) return;
      sim.definirInfiltracao(valor);
      pintarInfiltracao(sim.resultado);
    };
    refs.infiltracaoBasica.addEventListener('input', aplicarInfiltracao);
    refs.infiltracaoBasica.addEventListener('change', () => {
      const valor = Number(refs.infiltracaoBasica.value);
      sim.definirInfiltracao(
        Number.isFinite(valor) && refs.infiltracaoBasica.value !== '' ? valor : 15,
      );
      refs.infiltracaoBasica.value = String(sim.infiltracaoBasica);
      pintarInfiltracao(sim.resultado);
    });
  }

  refs.btnPausar.addEventListener('click', () => {
    sim.alternarPausa();
    pintarEstado();
  });

  refs.btnReiniciar.addEventListener('click', () => {
    sim.reiniciar();
    pintarEstado();
    atualizarPainel();
  });

  for (const botao of refs.botoesCamera) {
    botao.addEventListener('click', () => {
      rig.setModo(botao.dataset.camera);
      pintarCameras();
    });
  }

  window.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const alvo = evento.target;
    const tag = alvo?.tagName;
    const editando = alvo?.isContentEditable || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';

    if (evento.code === 'Space' && !editando && tag !== 'BUTTON') {
      evento.preventDefault();
      sim.alternarPausa();
      pintarEstado();
      return;
    }
    if (evento.key === 'r' || evento.key === 'R') {
      if (editando) return;
      evento.preventDefault();
      sim.reiniciar();
      pintarEstado();
      atualizarPainel();
      return;
    }
    if (MODOS_POR_TECLA[evento.key] && !editando) {
      evento.preventDefault();
      rig.setModo(MODOS_POR_TECLA[evento.key]);
      pintarCameras();
    }
  });

  // -------------------------------------------------------------- inicial
  preencherSelect();
  rig.setDetalhe(sim.sistemaId);
  atualizarSistemaUI();
  pintarCameras();
  pintarEstado();
  atualizarPainel();

  function atualizar() {
    pintarTempo();
    const chave = sim.tocando ? 'rodando' : 'pausado';
    if (chave !== estadoPintado) pintarEstado();
    if (sim.resultado !== ultimoResultado || sim.sistemaId !== sistemaPintado) {
      atualizarPainel();
    }
  }

  return { atualizar, refs };
}

// Constantes reexportadas para o painel de fórmulas (evita número solto no HUD).
export const BASE_FORMULAS = CONSTANTES;
