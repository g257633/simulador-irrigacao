// Os cinco sistemas de irrigação do relatório 1 (Nascente), com seus controles,
// faixas da tabela 4.2 e padrões que reproduzem os exemplos da seção 6 do relatório 2.
// Nenhum número aqui foi inventado: todos vêm dos relatórios em pesquisa/.

export const SISTEMAS = Object.freeze([
  Object.freeze({
    id: 'pivo',
    nome: 'Pivô central',
    curto: 'Pivô',
    descricao:
      'Braço em treliça com torres e rodas gira em torno do centro. Bicos pendentes fazem uma cortina de água e o rastro molhado avança em arco.',
    noSolo:
      'Faixa circular molhada atrás do braço; fora do círculo, solo e plantas ficam secos.',
    fonteExemplo: 'Exemplo 3 do relatório 2 (78,54 ha, R = 500 m)',
    notaEscala: 'Pivô cenográfico com raio visual de 10,2 m. Os números usam o raio real escolhido: 500 m → 78,54 ha.',
    controles: [
      { id: 'raio', rotulo: 'Raio molhado', unidade: 'm', min: 100, max: 600, passo: 10, padrao: 500, casas: 0, dica: 'Faixa usual 100–600 m; área = πR²/10 000.' },
      { id: 'laminaLiquida', rotulo: 'Lâmina líquida', unidade: 'mm', min: 4, max: 10, passo: 0.1, padrao: 6.8, casas: 1, dica: 'Lâmina por volta/dia; o exemplo usa 6,8 mm.' },
      { id: 'eficiencia', rotulo: 'Eficiência de aplicação', unidade: '', min: 0.75, max: 0.92, passo: 0.01, padrao: 0.85, casas: 2, dica: 'Faixa 0,75–0,92; padrão 0,85 (ANA/Embrapa).' },
      { id: 'pressao', rotulo: 'Pressão nos bicos', unidade: 'mca', min: 7, max: 35, passo: 1, padrao: 20, casas: 0, dica: 'Faixa 7–35 mca; o exemplo usa 20 mca.' },
      { id: 'vento', rotulo: 'Vento', unidade: 'm/s', min: 0, max: 8, passo: 0.5, padrao: 2, casas: 1, dica: '0 a 8 m/s (exemplo 2 m/s). Acima de 6 m/s o painel alerta para maior evaporação e deriva; o vento não altera as contas.' },
    ],
    exemploRelatorio: Object.freeze({
      areaHa: 78.54, Lg: 8.0, Q: 160.0, V: 6283.2, t: 39.27, H: 42.77, Ph: 18.65, Pac: 25.9, cv: 35.21,
      Pel: 28.78, EEvento: 1130.0, EHa: 14.39, EMM: 1.8, dieselLh: 7.77, dieselEvento: 305.1, dieselHaL: 3.88, dieselMML: 0.49,
    }),
  }),
  Object.freeze({
    id: 'aspersao',
    nome: 'Aspersão convencional',
    curto: 'Aspersão',
    descricao:
      'Grade de aspersores de impacto sobre hastes, ligados por tubos no solo. Os jatos giram e os círculos molhados se sobrepõem.',
    noSolo:
      'Círculos molhados sobrepostos sob cada aspersor ativo; tubos e hastes ficam fixos.',
    fonteExemplo: 'Exemplo 5 do relatório 2 (bloco ativo de 0,972 ha, 30 aspersores)',
    notaEscala: 'Malha cenográfica de 4 × 4 aspersores. Os números usam o bloco real: 30 aspersores em 18 × 18 m = 0,972 ha.',
    controles: [
      { id: 'vazaoAspersor', rotulo: 'Vazão por aspersor', unidade: 'm³/h', min: 0.5, max: 8, passo: 0.1, padrao: 2.7, casas: 1, dica: 'Faixa 0,5–8 m³/h; comum 1–6 m³/h.' },
      { id: 'numeroAspersores', rotulo: 'Aspersores ativos', unidade: '', min: 6, max: 60, passo: 1, padrao: 30, casas: 0, dica: 'Bloco de 6 a 60 aspersores; área = N × 18 × 18 m.' },
      { id: 'laminaLiquida', rotulo: 'Lâmina líquida', unidade: 'mm', min: 4, max: 10, passo: 0.1, padrao: 6.0, casas: 1, dica: 'Faixa 4–10 mm por evento; exemplo 6,0 mm.' },
      { id: 'eficiencia', rotulo: 'Eficiência de aplicação', unidade: '', min: 0.5, max: 0.9, passo: 0.01, padrao: 0.75, casas: 2, dica: 'Faixa 0,50–0,90; padrão 0,75 (FAO).' },
      { id: 'vento', rotulo: 'Vento', unidade: 'm/s', min: 0, max: 8, passo: 0.5, padrao: 1.5, casas: 1, dica: '0 a 8 m/s (exemplo 1,5 m/s). Acima de 6 m/s a Embrapa recomenda outro método; o painel alerta.' },
    ],
    exemploRelatorio: Object.freeze({
      areaHa: 0.972, Lg: 8.0, Q: 81.0, V: 77.76, t: 0.96, H: 49.15, Ph: 10.85, Pac: 15.07, cv: 20.49,
      Pel: 16.74, EEvento: 16.07, EHa: 16.53, EMM: 2.07, dieselLh: 4.52, dieselEvento: 4.3, dieselHaL: 4.46, dieselMML: 0.56,
      intensidade: 8.33,
    }),
  }),
  Object.freeze({
    id: 'gotejamento',
    nome: 'Gotejamento',
    curto: 'Gotejamento',
    descricao:
      'Linhas pretas ao longo das fileiras, com gotejadores e cabeça de filtragem. A água cai gota a gota e forma bulbos úmidos junto às plantas.',
    noSolo:
      'Bulbos úmidos crescem ao longo das linhas; a entrefileira fica seca.',
    fonteExemplo: 'Exemplo 1 do relatório 2 (1,0 ha de hortaliça em fileiras)',
    notaEscala: 'Fileiras cenográficas de 22 m. Os números usam 1,0 ha, linhas a 1,2 m e gotejadores a 0,4 m (20 833 emissores).',
    controles: [
      { id: 'vazaoGotejador', rotulo: 'Vazão por gotejador', unidade: 'L/h', min: 0.5, max: 8, passo: 0.1, padrao: 2.0, casas: 1, dica: 'Faixa 0,5–8 L/h; comum 1–4 L/h.' },
      { id: 'espacamentoLinhas', rotulo: 'Espaçamento entre linhas', unidade: 'm', min: 0.8, max: 2.0, passo: 0.1, padrao: 1.2, casas: 1, dica: 'Faixa 0,8–2,0 m; gotejadores a cada 0,4 m.' },
      { id: 'laminaLiquida', rotulo: 'Lâmina líquida', unidade: 'mm', min: 3, max: 10, passo: 0.1, padrao: 7.2, casas: 1, dica: 'Faixa 3–10 mm por evento; exemplo 7,2 mm.' },
      { id: 'eficiencia', rotulo: 'Eficiência de aplicação', unidade: '', min: 0.85, max: 0.95, passo: 0.01, padrao: 0.9, casas: 2, dica: 'Faixa 0,85–0,95; padrão 0,90 (FAO/ANA).' },
      { id: 'vento', rotulo: 'Vento', unidade: 'm/s', min: 0, max: 10, passo: 0.5, padrao: 2, casas: 1, dica: '0 a 10 m/s (exemplo 2 m/s). Praticamente sem efeito na distribuição; não entra nas contas.' },
    ],
    exemploRelatorio: Object.freeze({
      areaHa: 1.0, Lg: 8.0, Q: 41.67, V: 80.0, t: 1.92, H: 27.83, Ph: 3.16, Pac: 4.39, cv: 5.97,
      Pel: 4.88, EEvento: 9.36, EHa: 9.36, EMM: 1.17, dieselLh: 1.32, dieselEvento: 2.5, dieselHaL: 2.53, dieselMML: 0.32,
    }),
  }),
  Object.freeze({
    id: 'microaspersao',
    nome: 'Microaspersão',
    curto: 'Microaspersão',
    descricao:
      'Microemissores em hastes junto às plantas, com microtubos e laterais. Pequenos jatos formam discos molhados ao redor de cada emissor.',
    noSolo:
      'Discos molhados ao redor de cada microaspersor; o solo entre eles fica seco.',
    fonteExemplo: 'Exemplo 2 do relatório 2 (1,0 ha de pomar, 238 emissores)',
    notaEscala: 'Hastes cenográficas de 22 m. Os números usam 1,0 ha e 238 emissores/ha (um por planta em 6 × 7 m).',
    controles: [
      { id: 'vazaoEmissor', rotulo: 'Vazão por emissor', unidade: 'L/h', min: 20, max: 110, passo: 1, padrao: 70, casas: 0, dica: 'Faixa 20–110 L/h (catálogo Netafim SuperNet).' },
      { id: 'emissoresPorHa', rotulo: 'Emissores por hectare', unidade: '/ha', min: 150, max: 400, passo: 1, padrao: 238, casas: 0, dica: 'Exemplo: 238 plantas/ha (pomar 6 × 7 m), 1 emissor por planta.' },
      { id: 'laminaLiquida', rotulo: 'Lâmina líquida', unidade: 'mm', min: 3, max: 8, passo: 0.01, padrao: 5.28, casas: 2, dica: 'Faixa 3–8 mm por evento; exemplo 5,28 mm.' },
      { id: 'eficiencia', rotulo: 'Eficiência de aplicação', unidade: '', min: 0.78, max: 0.92, passo: 0.01, padrao: 0.88, casas: 2, dica: 'Faixa 0,78–0,92; padrão 0,88.' },
      { id: 'vento', rotulo: 'Vento', unidade: 'm/s', min: 0, max: 8, passo: 0.5, padrao: 2, casas: 1, dica: '0 a 8 m/s (exemplo 2 m/s). Acima de 6 m/s o painel alerta para risco de deriva das gotas.' },
    ],
    exemploRelatorio: Object.freeze({
      areaHa: 1.0, Lg: 6.0, Q: 16.67, V: 60.0, t: 3.6, H: 37.35, Ph: 1.7, Pac: 2.36, cv: 3.2,
      Pel: 2.62, EEvento: 9.42, EHa: 9.42, EMM: 1.57, dieselLh: 0.71, dieselEvento: 2.5, dieselHaL: 2.54, dieselMML: 0.42,
    }),
  }),
  Object.freeze({
    id: 'autopropelido',
    nome: 'Autopropelido com carretel',
    curto: 'Autopropelido',
    descricao:
      'Carretel com mangueira, carrinho de duas rodas e canhão único viajando pela faixa. O jato longo molha uma faixa e a mangueira encurta.',
    noSolo:
      'Faixa molhada cresce atrás do carrinho; carreador e bordas ficam secos.',
    fonteExemplo: 'Exemplo 4 do relatório 2 (12 ha, faixa de 200 × 60 m, 10 faixas)',
    notaEscala: 'Faixa cenográfica de 22 m. Os números usam 12 ha, faixa de 200 × 60 m e 10 faixas.',
    controles: [
      { id: 'vazaoCanhao', rotulo: 'Vazão do canhão', unidade: 'm³/h', min: 14, max: 120, passo: 1, padrao: 30, casas: 0, dica: 'Faixa 14–120 m³/h (catálogo Bauer Rainstar).' },
      { id: 'larguraFaixa', rotulo: 'Largura da faixa', unidade: 'm', min: 53, max: 115, passo: 1, padrao: 60, casas: 0, dica: 'Faixa 53–115 m; comprimento fixo de 200 m.' },
      { id: 'laminaLiquida', rotulo: 'Lâmina líquida', unidade: 'mm', min: 5, max: 20, passo: 0.1, padrao: 7.5, casas: 1, dica: 'Faixa 5–20 mm por evento; exemplo 7,5 mm.' },
      { id: 'eficiencia', rotulo: 'Eficiência de aplicação', unidade: '', min: 0.6, max: 0.85, passo: 0.01, padrao: 0.75, casas: 2, dica: 'Faixa 0,60–0,85; padrão 0,75.' },
      { id: 'vento', rotulo: 'Vento', unidade: 'm/s', min: 0, max: 8, passo: 0.5, padrao: 2, casas: 1, dica: '0 a 8 m/s (exemplo 2 m/s). Acima de 17 km/h (~4,7 m/s) a largura efetiva cai; o painel alerta.' },
    ],
    exemploRelatorio: Object.freeze({
      areaHa: 12.0, Lg: 10.0, Q: 30.0, V: 1200.0, t: 40.0, H: 80.3, Ph: 6.56, Pac: 9.12, cv: 12.4,
      Pel: 10.13, EEvento: 405.2, EHa: 33.77, EMM: 3.38, dieselLh: 2.74, dieselEvento: 109.4, dieselHaL: 9.12, dieselMML: 0.91,
    }),
  }),
]);

export const SISTEMA_PADRAO = 'pivo';
export const FONTE_PADRAO = 'eletrico';

export function listarSistemas() {
  return SISTEMAS;
}

export function obterSistema(id) {
  return SISTEMAS.find((sistema) => sistema.id === id) || SISTEMAS[0];
}

export function valoresPadraoDoSistema(sistemaId) {
  const sistema = obterSistema(sistemaId);
  const valores = {};
  for (const controle of sistema.controles) valores[controle.id] = controle.padrao;
  return valores;
}

export function limitarValorControle(controle, valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return controle.padrao;
  return Math.min(Math.max(numero, controle.min), controle.max);
}

export function normalizarValores(sistemaId, valores = {}) {
  const sistema = obterSistema(sistemaId);
  const normalizados = {};
  for (const controle of sistema.controles) {
    const bruto = valores[controle.id];
    const valor = bruto === undefined || bruto === null ? controle.padrao : bruto;
    normalizados[controle.id] = limitarValorControle(controle, valor);
  }
  return normalizados;
}
