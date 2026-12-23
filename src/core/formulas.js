// Motor de cálculo do simulador de irrigação.
// Fontes: relatório 1 (irrigacao.md, seções 3–5) e relatório 2 (energia-agua.md, seções 2–6).
// O modelo é o mesmo para os cinco sistemas:
//   H = Δz + p_serviço + perdas distribuídas + perdas localizadas + órgãos especiais + margem
// com Hazen-Williams (C_HW = 140), fator de Christiansen para laterais com saídas
// distribuídas, perdas localizadas = 15% das distribuídas, η_bomba = 0,72,
// η_motor = 0,90, η_d = 1,00, margem = 3,0 mca e diesel b = 0,30 L/kWh de eixo.
//
// Simplificações por sistema (comprimentos, diâmetros e Δz fixos) estão declaradas
// no README e foram escolhidas para reproduzir os exemplos da seção 6 do relatório 2.

import { normalizarValores, obterSistema } from '../data/sistemas.js';

export const CONSTANTES = Object.freeze({
  rho: 1000,
  g: 9.81,
  cvPorKw: 1.3596,
  kwPorCv: 0.7355,
  cHW: 140,
  perdaLocalFrac: 0.15,
  margemMca: 3.0,
  etaBomba: 0.72,
  etaMotor: 0.9,
  etaTransmissao: 1.0,
  dieselLkWh: 0.3,
  mcaPorBar: 10.2,
});

// Hazen-Williams: Q em m³/h, L em m, D em mm → hf em m.
export function hazenWilliams(Q, L, D, C = CONSTANTES.cHW) {
  if (!(Q > 0) || !(L > 0) || !(D > 0)) return 0;
  const vazaoM3s = Q / 3600;
  const diametroM = D / 1000;
  return (
    (10.67 * L * Math.pow(vazaoM3s, 1.852)) /
    (Math.pow(C, 1.852) * Math.pow(diametroM, 4.87))
  );
}

// Fator de Christiansen para N saídas igualmente espaçadas (m = 1,852).
export function fatorChristiansen(N) {
  if (!(N > 0)) return 1;
  const m = 1.852;
  return 1 / (m + 1) + 1 / (2 * N) + Math.sqrt(m - 1) / (6 * N * N);
}

// Geometria do pivô: vãos de 60 m com diâmetros por trecho e lance em balanço.
// Em R = 500 m reproduz exatamente os trechos do exemplo 3 do relatório 2.
export function trechosPivo(R) {
  const fimLance = Math.min(80, Math.max(20, R * 0.16));
  const limite = R - fimLance;
  const cortes = [0];
  let r = 0;
  while (r + 60 < limite - 1e-6) {
    r += 60;
    cortes.push(r);
  }
  cortes.push(limite, R);
  for (const c of [300, 420]) {
    if (c > 0 && c < R) cortes.push(c);
  }
  const ordenados = cortes
    .sort((a, b) => a - b)
    .filter((v, i, arr) => i === 0 || v - arr[i - 1] > 0.01);

  const trechos = [];
  for (let i = 0; i < ordenados.length - 1; i += 1) {
    const a = ordenados[i];
    const b = ordenados[i + 1];
    if (b - a < 0.01) continue;
    const diametroMm = b <= 300 + 1e-6 ? 200 : b <= 420 + 1e-6 ? 150 : 125;
    trechos.push({ de: a, ate: b, comprimento: b - a, diametroMm });
  }
  return trechos;
}

function somaParcelas(parcelas) {
  return parcelas.reduce((total, parcela) => total + parcela.valor, 0);
}

function n(valor, casas = 2) {
  return Number(valor).toFixed(casas).replace('.', ',');
}

function potenciaEEnergia({ Q, H, tempoH, areaHa, Lg, dieselLkWh = CONSTANTES.dieselLkWh }) {
  const Ph = Q > 0 && H > 0 ? (CONSTANTES.g * Q * H) / 3600 : 0; // 9,81·Q·H/3600
  const Pac = Ph / CONSTANTES.etaBomba;
  const Pcv = Pac / CONSTANTES.kwPorCv;
  const Pel = Pac / (CONSTANTES.etaMotor * CONSTANTES.etaTransmissao);

  const EEvento = Pel * tempoH;
  const EHa = areaHa > 0 ? EEvento / areaHa : 0;
  const EMM = Lg > 0 ? EHa / Lg : 0;
  const EM3 = Q > 0 ? Pel / Q : 0;

  const b = Number.isFinite(dieselLkWh) ? dieselLkWh : CONSTANTES.dieselLkWh;
  const dieselLh = Pac * b;
  const dieselEvento = dieselLh * tempoH;
  const dieselHaL = areaHa > 0 ? dieselEvento / areaHa : 0;
  const dieselMML = Lg > 0 ? dieselHaL / Lg : 0;

  return {
    potencia: { Ph, Pac, Pcv, Pel },
    energia: {
      eletrica: { eventoKwh: EEvento, haKwh: EHa, mmKwh: EMM, m3Kwh: EM3 },
      diesel: { Lh: dieselLh, eventoL: dieselEvento, haL: dieselHaL, mmL: dieselMML, b },
    },
  };
}

const CRITERIO_INFILTRACAO =
  'Compare a intensidade com a infiltração básica do seu solo: acima dela há risco de empoçamento e escoamento. O relatório não fixa um valor único de infiltração.';

function montarResultado({ sistema, valores, fonte, dados }) {
  const {
    areaHa,
    areaAtivaHa,
    Ln,
    Lg,
    Q,
    Vg,
    tempoH,
    tempoOperacionalH = tempoH,
    parcelas,
    hidraulicaExtra = {},
    intensidade,
    alertas = [],
    dieselLkWh = CONSTANTES.dieselLkWh,
  } = dados;

  const H = somaParcelas(parcelas);
  const pressaoMca = parcelas.find((p) => p.chave === 'pressao')?.valor ?? 0;
  const deltaZ = parcelas.find((p) => p.chave === 'deltaZ')?.valor ?? 0;
  const aguaPorHa = 10 * Lg;
  const { potencia, energia } = potenciaEEnergia({ Q, H, tempoH, areaHa, Lg, dieselLkWh });
  const QhaBloco = areaAtivaHa > 0 ? Q / areaAtivaHa : 0;
  const QhaProjeto = areaHa > 0 ? Q / areaHa : 0;

  return Object.freeze({
    sistemaId: sistema.id,
    sistemaNome: sistema.nome,
    fonte,
    valores,
    areaHa,
    areaAtivaHa,
    agua: {
      Q,
      QhaBloco,
      QhaProjeto,
      Ln,
      Lg,
      Vg,
      aguaPorHa,
      aguaPorEvento: Vg,
      tempoH,
      tempoOperacionalH,
    },
    hidraulica: {
      H,
      deltaZ,
      pressaoMca,
      pressaoBar: pressaoMca / CONSTANTES.mcaPorBar,
      parcelas,
      ...hidraulicaExtra,
    },
    potencia,
    energia,
    intensidade: {
      ...intensidade,
      criterio: intensidade.criterio || CRITERIO_INFILTRACAO,
    },
    alertas,
    exemploRelatorio: sistema.exemploRelatorio,
  });
}

// ----------------------------------------------------------------- pivô central
function calcularPivo(sistema, valores, fonte, dieselLkWh = CONSTANTES.dieselLkWh) {
  const { raio: R, laminaLiquida: Ln, eficiencia: Ea, pressao, vento } = valores;
  const A = (Math.PI * R * R) / 10000;
  const Lg = Ln / Ea;
  const Vg = 10 * A * Lg;

  // Temporizador e velocidade máxima fixos (documentados no README):
  // 48% de 2,778 m/min = 1,33344 m/min → no exemplo R=500 m dá t_rev=39,27 h e Q=160 m³/h.
  const timerPct = 48;
  const vMax = 2.778; // m/min
  const vUlt = (timerPct / 100) * vMax;
  const tempoH = (2 * Math.PI * R) / (60 * vUlt);
  const Q = tempoH > 0 ? Vg / tempoH : 0;

  const hfPrincipal = hazenWilliams(Q, 100, 200);
  const trechos = trechosPivo(R);
  let hfVaos = 0;
  const trechosCalculados = trechos.map((trecho) => {
    const Qtrecho = Q * ((R * R - trecho.de * trecho.de) / (R * R));
    const perda = hazenWilliams(Qtrecho, trecho.comprimento, trecho.diametroMm);
    hfVaos += perda;
    return { ...trecho, vazaoM3h: Qtrecho, perdaMca: perda };
  });

  const perdaTubos = hfPrincipal + hfVaos;
  const perdaLocal = CONSTANTES.perdaLocalFrac * perdaTubos;
  const acessorios = 2.0;
  const deltaZ = 11.5;
  const parcelas = [
    { chave: 'deltaZ', rotulo: 'Desnível Δz (captação + bicos)', valor: deltaZ },
    { chave: 'pressao', rotulo: 'Pressão de serviço nos bicos', valor: pressao },
    { chave: 'principal', rotulo: 'Perda na principal (100 m, DN 200)', valor: hfPrincipal },
    { chave: 'lateral', rotulo: 'Perda nos vãos e no lance', valor: hfVaos },
    { chave: 'localizada', rotulo: 'Perdas localizadas (15% dos tubos)', valor: perdaLocal },
    { chave: 'acessorios', rotulo: 'Acessórios do pivô (anéis, reguladores)', valor: acessorios },
    { chave: 'margem', rotulo: 'Margem de projeto', valor: CONSTANTES.margemMca },
  ];

  const taxaMedia = A > 0 ? Q / (10 * A) : 0;
  const alertas = [];
  if (Q < 10 || Q > 300) {
    alertas.push({
      tipo: 'atencao',
      texto: `Vazão total de ${n(Q, 1)} m³/h está fora da faixa usual de 10–300 m³/h indicada no relatório 1.`,
    });
  }
  if (vento > 6) {
    alertas.push({
      tipo: 'vento',
      texto: `Vento de ${n(vento, 1)} m/s acima de 6 m/s: aumentam a evaporação e a deriva. Ajuste a eficiência (Ea) para baixo ou irrigue em condição mais calma.`,
    });
  }

  return montarResultado({
    sistema,
    valores,
    fonte,
    dados: {
      dieselLkWh,
      areaHa: A,
      areaAtivaHa: A,
      Ln,
      Lg,
      Q,
      Vg,
      tempoH,
      parcelas,
      hidraulicaExtra: {
        hfPrincipal,
        hfVaos,
        perdaLocal,
        acessorios,
        vento,
        timerPct,
        vMax,
        vUlt,
        tRev: tempoH,
        trechos: trechosCalculados,
        numeroVaos: trechosCalculados.length,
      },
      intensidade: {
        valor: taxaMedia,
        unidade: 'mm/h',
        rotulo: 'Taxa média no círculo',
        detalhe: `Lg ÷ t_rev = ${n(Lg, 2)} mm ÷ ${n(tempoH, 2)} h · equivale a ${n(taxaMedia * 24, 2)} mm/dia contínuos`,
        nota: 'O relatório usa a taxa média Q ÷ (10·A) para o círculo; a taxa instantânea sob os bicos é maior.',
      },
      alertas,
    },
  });
}

// --------------------------------------------------------- aspersão convencional
function calcularAspersao(sistema, valores, fonte, dieselLkWh = CONSTANTES.dieselLkWh) {
  const { vazaoAspersor: q, numeroAspersores: N, laminaLiquida: Ln, eficiencia: Ea, vento } = valores;
  const espacamento = 18; // m (entre aspersores e entre laterais)
  const A = (N * espacamento * espacamento) / 10000;
  const Q = N * q;
  const Lg = Ln / Ea;
  const Vg = 10 * A * Lg;
  const tempoH = Q > 0 ? Vg / Q : 0;

  const porLateral = 6;
  const Qlat = porLateral * q;
  const F = fatorChristiansen(porLateral);
  const hfPrincipal = hazenWilliams(Q, 60, 100);
  const hfLateralCheia = hazenWilliams(Qlat, 90, 50);
  const hfLateral = F * hfLateralCheia;
  const perdaTubos = hfPrincipal + hfLateral;
  const perdaLocal = CONSTANTES.perdaLocalFrac * perdaTubos;

  const parcelas = [
    { chave: 'deltaZ', rotulo: 'Desnível Δz (captação + haste)', valor: 6.0 },
    { chave: 'pressao', rotulo: 'Pressão de serviço no aspersor crítico', valor: 30.0 },
    { chave: 'principal', rotulo: 'Perda na principal (60 m, DN 100)', valor: hfPrincipal },
    { chave: 'lateral', rotulo: 'Perda na lateral (90 m, DN 50, 6 aspersores)', valor: hfLateral },
    { chave: 'localizada', rotulo: 'Perdas localizadas (15% dos tubos)', valor: perdaLocal },
    { chave: 'margem', rotulo: 'Margem de projeto', valor: CONSTANTES.margemMca },
  ];

  const intensidade = (1000 * q) / (espacamento * espacamento);
  const alertas = [];
  if (vento > 6) {
    alertas.push({
      tipo: 'vento',
      texto: `Vento de ${n(vento, 1)} m/s acima de 6 m/s: a Embrapa recomenda outro método para aspersão convencional; há risco de deriva e baixa uniformidade.`,
    });
  }
  return montarResultado({
    sistema,
    valores,
    fonte,
    dados: {
      dieselLkWh,
      alertas,
      areaHa: A,
      areaAtivaHa: A,
      Ln,
      Lg,
      Q,
      Vg,
      tempoH,
      parcelas,
      hidraulicaExtra: {
        hfPrincipal,
        hfLateral,
        hfLateralCheia,
        perdaLocal,
        fatorF: F,
        emissoresPorLateral: porLateral,
        vento,
        Qlat,
        nLateraisEquivalentes: N / porLateral,
      },
      intensidade: {
        valor: intensidade,
        unidade: 'mm/h',
        rotulo: 'Intensidade de aplicação',
        detalhe: `q × 1 000 ÷ (18 × 18 m) · o exemplo do relatório assume solo com infiltração > 8,33 mm/h`,
        nota: 'Círculos de água se sobrepõem; o vento não altera o cálculo, mas acima de 6 m/s o painel alerta para deriva e recomenda outro método.',
      },
    },
  });
}

// ------------------------------------------------------------------ gotejamento
function calcularGotejamento(sistema, valores, fonte, dieselLkWh = CONSTANTES.dieselLkWh) {
  const { vazaoGotejador: qe, espacamentoLinhas: Lr, laminaLiquida: Ln, eficiencia: Ea, vento } =
    valores;
  const A = 1.0;
  const Se = 0.4; // espaçamento entre gotejadores (m), fixo no exemplo
  const N = (10000 * A) / (Lr * Se);
  const Q = (N * qe) / 1000;
  const Lg = Ln / Ea;
  const Vg = 10 * A * Lg;
  const tempoH = Q > 0 ? Vg / Q : 0;

  const gotejadoresPorLateral = 250;
  const Qlat = (gotejadoresPorLateral * qe) / 1000;
  const F = fatorChristiansen(gotejadoresPorLateral);
  const hfPrincipal = hazenWilliams(Q, 120, 100);
  const hfLateralCheia = hazenWilliams(Qlat, 100, 16);
  const hfLateral = F * hfLateralCheia;
  const perdaTubos = hfPrincipal + hfLateral;
  const perdaLocal = CONSTANTES.perdaLocalFrac * perdaTubos;

  const parcelas = [
    { chave: 'deltaZ', rotulo: 'Desnível Δz até o emissor crítico', valor: 5.0 },
    { chave: 'pressao', rotulo: 'Pressão de serviço no gotejador', valor: 10.0 },
    { chave: 'principal', rotulo: 'Perda na principal (120 m, DN 100)', valor: hfPrincipal },
    { chave: 'lateral', rotulo: 'Perda na lateral (100 m, DN 16, 250 gotejadores)', valor: hfLateral },
    { chave: 'filtro', rotulo: 'Filtro de gotejamento', valor: 5.0 },
    { chave: 'localizada', rotulo: 'Perdas localizadas (15% dos tubos)', valor: perdaLocal },
    { chave: 'margem', rotulo: 'Margem de projeto', valor: CONSTANTES.margemMca },
  ];

  const diametroMolhado = 0.5;
  const fracaoMolhada = Math.min(1, diametroMolhado / Lr);
  const intensidade = qe / (Lr * Se);
  const lateraisEquivalentes = (10000 * A) / (Lr * 100);

  return montarResultado({
    sistema,
    valores,
    fonte,
    dados: {
      dieselLkWh,
      areaHa: A,
      areaAtivaHa: A,
      Ln,
      Lg,
      Q,
      Vg,
      tempoH,
      parcelas,
      hidraulicaExtra: {
        hfPrincipal,
        hfLateral,
        hfLateralCheia,
        perdaLocal,
        fatorF: F,
        vento,
        numeroEmissores: N,
        gotejadoresPorLateral,
        Qlat,
        lateraisEquivalentes,
        diametroMolhado,
        fracaoMolhada,
        laminaAreaMolhada: Lg / fracaoMolhada,
        espacamentoGotejadores: Se,
      },
      intensidade: {
        valor: intensidade,
        unidade: 'mm/h',
        rotulo: 'Intensidade em linha',
        detalhe: `qe ÷ (Lr × 0,4 m) · fração molhada ~${n(fracaoMolhada * 100, 1)}% · lâmina na área molhada ${n(Lg / fracaoMolhada, 1)} mm`,
        nota: 'A água se concentra na faixa molhada; a entrefileira fica seca.',
      },
    },
  });
}

// ----------------------------------------------------------------- microaspersão
function calcularMicroaspersao(sistema, valores, fonte, dieselLkWh = CONSTANTES.dieselLkWh) {
  const { vazaoEmissor: qe, emissoresPorHa: N, laminaLiquida: Ln, eficiencia: Ea, vento } = valores;
  const A = 1.0;
  const diametroMolhado = 5.0;
  const emissoresPorLateral = 17;
  const Q = (N * qe) / 1000;
  const Lg = Ln / Ea;
  const Vg = 10 * A * Lg;
  const tempoH = Q > 0 ? Vg / Q : 0;

  const Qlat = (emissoresPorLateral * qe) / 1000;
  const F = fatorChristiansen(emissoresPorLateral);
  const hfPrincipal = hazenWilliams(Q, 150, 75);
  const hfLateralCheia = hazenWilliams(Qlat, 100, 18);
  const hfLateral = F * hfLateralCheia;
  const perdaTubos = hfPrincipal + hfLateral;
  const perdaLocal = CONSTANTES.perdaLocalFrac * perdaTubos;

  const parcelas = [
    { chave: 'deltaZ', rotulo: 'Desnível Δz até o emissor crítico', valor: 8.0 },
    { chave: 'pressao', rotulo: 'Pressão de serviço no microaspersor', valor: 15.0 },
    { chave: 'principal', rotulo: 'Perda na principal (150 m, DN 75)', valor: hfPrincipal },
    { chave: 'lateral', rotulo: 'Perda na lateral (100 m, DN 18, 17 emissores)', valor: hfLateral },
    { chave: 'filtro', rotulo: 'Filtro de microaspersão', valor: 3.0 },
    { chave: 'localizada', rotulo: 'Perdas localizadas (15% dos tubos)', valor: perdaLocal },
    { chave: 'margem', rotulo: 'Margem de projeto', valor: CONSTANTES.margemMca },
  ];

  const areaMolhadaEmissor = (Math.PI * diametroMolhado * diametroMolhado) / 4;
  const fracaoMolhada = Math.min(1, (N * areaMolhadaEmissor) / (10000 * A));
  const taxaEmissor = qe / areaMolhadaEmissor;
  const taxaMedia = Q / (10 * A);
  const alertas = [];
  if (vento > 6) {
    alertas.push({
      tipo: 'vento',
      texto: `Vento de ${n(vento, 1)} m/s acima de 6 m/s: gotas pequenas são facilmente arrastadas pelo vento; o umedecimento piora e pode exigir ajuste de manejo.`,
    });
  }

  return montarResultado({
    sistema,
    valores,
    fonte,
    dados: {
      dieselLkWh,
      alertas,
      areaHa: A,
      areaAtivaHa: A,
      Ln,
      Lg,
      Q,
      Vg,
      tempoH,
      parcelas,
      hidraulicaExtra: {
        hfPrincipal,
        hfLateral,
        hfLateralCheia,
        perdaLocal,
        fatorF: F,
        vento,
        numeroEmissores: N,
        emissoresPorLateral,
        Qlat,
        diametroMolhado,
        areaMolhadaEmissor,
        fracaoMolhada,
        laminaAreaMolhada: Lg / fracaoMolhada,
        taxaMedia,
      },
      intensidade: {
        valor: taxaEmissor,
        unidade: 'mm/h',
        rotulo: 'Taxa sobre a área molhada',
        detalhe: `qe ÷ (π·D_w²/4), D_w = 5,0 m · média no lote ${n(taxaMedia, 2)} mm/h · fração molhada ${n(fracaoMolhada * 100, 1)}%`,
        nota: 'O relatório usa a taxa sobre a área molhada e a taxa média Q ÷ (10·A).',
      },
    },
  });
}

// ------------------------------------------------------------ autopropelido / carretel
function calcularAutopropelido(sistema, valores, fonte, dieselLkWh = CONSTANTES.dieselLkWh) {
  const { vazaoCanhao: Q, larguraFaixa: W, laminaLiquida: Ln, eficiencia: Ea, vento } = valores;
  const A = 12.0; // área total do exemplo (12 ha)
  const Lf = 200; // comprimento da faixa (m)
  const mudancaH = 1.0; // tempo de mudança de faixa por faixa (h)
  const Lg = Ln / Ea;
  const Vg = 10 * A * Lg;
  const Af = (Lf * W) / 10000;
  const Nf = Math.ceil(A / Af - 1e-9);
  const tempoH = Q > 0 ? Vg / Q : 0;
  const vCarro = (1000 * Q) / (W * Lg); // m/h
  const tFaixa = vCarro > 0 ? Lf / vCarro : 0;
  const tempoOperacionalH = Nf * (tFaixa + mudancaH);

  const hfPrincipal = hazenWilliams(Q, 80, 100);
  const hfMangueira = hazenWilliams(Q, 200, 110);
  const perdaTubos = hfPrincipal + hfMangueira;
  const perdaLocalTubos = CONSTANTES.perdaLocalFrac * perdaTubos;
  const conexao = 1.0;
  const perdaLocal = perdaLocalTubos + conexao;

  const parcelas = [
    { chave: 'deltaZ', rotulo: 'Desnível Δz (captação + canhão)', valor: 6.5 },
    { chave: 'pressao', rotulo: 'Pressão de serviço no canhão', valor: 60.0 },
    { chave: 'principal', rotulo: 'Perda na principal (80 m, DN 100)', valor: hfPrincipal },
    { chave: 'lateral', rotulo: 'Perda na mangueira (200 m, DN 110)', valor: hfMangueira },
    { chave: 'turbina', rotulo: 'Turbina do carretel', valor: 7.0 },
    { chave: 'localizada', rotulo: 'Perdas localizadas (15%) + conexão', valor: perdaLocal },
    { chave: 'margem', rotulo: 'Margem de projeto', valor: CONSTANTES.margemMca },
  ];

  const alertas = [];
  if (vCarro < 5 || vCarro > 80) {
    alertas.push({
      tipo: 'atencao',
      texto: `Velocidade do carrinho de ${n(vCarro, 1)} m/h está fora da faixa usual de 5–80 m/h do relatório 1.`,
    });
  }
  if (Q < 14 || Q > 120) {
    alertas.push({
      tipo: 'atencao',
      texto: `Vazão do canhão de ${n(Q, 0)} m³/h está fora da faixa usual de 14–120 m³/h.`,
    });
  }
  if (vento > 17 / 3.6) {
    alertas.push({
      tipo: 'vento',
      texto: `Vento de ${n(vento, 1)} m/s (${n(vento * 3.6, 0)} km/h): acima de 17 km/h a largura efetiva do jato cai para 50–60% do diâmetro molhado. O cálculo usa a largura informada; reduza-a ou irrigue em condição mais calma.`,
    });
  }

  const taxaMediaFaixa = Q / (10 * Af);
  return montarResultado({
    sistema,
    valores,
    fonte,
    dados: {
      dieselLkWh,
      areaHa: A,
      areaAtivaHa: Af,
      Ln,
      Lg,
      Q,
      Vg,
      tempoH,
      tempoOperacionalH,
      parcelas,
      hidraulicaExtra: {
        hfPrincipal,
        hfMangueira,
        hfLateral: hfMangueira,
        perdaLocal,
        vento,
        hfTurbina: 7.0,
        comprimentoFaixa: Lf,
        larguraFaixa: W,
        areaFaixa: Af,
        numeroFaixas: Nf,
        comprimentoMangueira: 200,
        diametroMangueira: 110,
        tempoFaixa: tFaixa,
        tempoMudanca: mudancaH,
        vCarro,
        laminaPorPassagem: (1000 * Q) / (W * vCarro),
      },
      intensidade: {
        valor: taxaMediaFaixa,
        unidade: 'mm/h',
        rotulo: 'Taxa média na faixa ativa',
        detalhe: `Q ÷ (10·A_f), A_f = 200 × ${n(W, 0)} m = ${n(Af, 2)} ha · carrinho a ${n(vCarro, 1)} m/h`,
        nota: 'É uma média na faixa ativa; o canhão aplica gotas grandes com taxa instantânea maior.',
      },
      alertas,
    },
  });
}

const CALCULADORES = {
  pivo: calcularPivo,
  aspersao: calcularAspersao,
  gotejamento: calcularGotejamento,
  microaspersao: calcularMicroaspersao,
  autopropelido: calcularAutopropelido,
};

export function calcularSistema(sistemaId, valoresBrutos = {}, fonte = 'eletrico', opcoes = {}) {
  const sistema = obterSistema(sistemaId);
  const valores = normalizarValores(sistema.id, valoresBrutos);
  const calculador = CALCULADORES[sistema.id];
  const bruto = Number(opcoes?.dieselLkWh);
  const dieselLkWh = Number.isFinite(bruto)
    ? Math.min(Math.max(bruto, 0.27), 0.41)
    : CONSTANTES.dieselLkWh;
  return calculador(sistema, valores, fonte === 'diesel' ? 'diesel' : 'eletrico', dieselLkWh);
}

// Compatibilidade com a base anterior: mantém o nome exportado antes.
export function calcularIndicadores(sistemaId = 'pivo', valores = {}, fonte = 'eletrico') {
  return calcularSistema(sistemaId, valores, fonte);
}
