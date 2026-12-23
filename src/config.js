// Dimensões, câmeras e constantes visuais da cena.
// Unidades em metros e segundos. O talhão de demonstração tem 22 × 22 m e serve
// de cenário para os cinco sistemas; os números do painel são calculados para as
// dimensões reais escolhidas nos controles (1 ha, 12 ha, 78,54 ha etc.), não para
// a escala cenográfica.

export const TALHAO = Object.freeze({
  larguraM: 22,
  comprimentoM: 22,
  meiaLarguraM: 11,
  meioComprimentoM: 11,
  areaM2: 22 * 22,
});

// Cultura de demonstração: milho jovem em linhas retas.
export const CULTURA = Object.freeze({
  nome: 'Milho em linhas (demonstração)',
  espacamentoLinhasM: 1.0,
  espacamentoPlantasM: 0.6,
  margemLinhasM: 1.0,
  margemPlantasM: 0.6,
  folhasPorPlanta: 4,
});

// O terreno ao redor inclui uma faixa de cabeceira de 2 m em cada lado.
export const PARCELO = Object.freeze({
  meiaLarguraM: 13,
  meioComprimentoM: 13,
  alturaM: 0.36,
});

export const CAMERAS = Object.freeze({
  fov: 42,
  livre: {
    posicao: [22.0, 13.5, 26.0],
    alvo: [0.0, 0.4, -0.3],
  },
  livreRetrato: {
    posicao: [35.0, 25.0, 48.0],
    alvo: [0.0, 0.2, -0.3],
  },
  // Câmera de detalhe: um enquadramento por sistema, com o equipamento e o solo molhado.
  detalhe: {
    pivo: { posicao: [13.5, 4.8, 15.5], alvo: [1.6, 1.5, 1.0] },
    aspersao: { posicao: [8.0, 3.0, 10.5], alvo: [-1.0, 0.85, 0.6] },
    gotejamento: { posicao: [-1.0, 2.5, 4.0], alvo: [-10.4, 0.7, -9.0] },
    microaspersao: { posicao: [7.2, 2.6, 11.0], alvo: [-2.0, 0.62, 0.6] },
    autopropelido: { seguir: true, offset: [7.2, 2.5, 2.8], alvoOffset: [0.0, 0.1, -0.3] },
  },
  detalheRetrato: {
    pivo: { posicao: [22.0, 10.0, 26.5], alvo: [0.8, 1.1, 0.3] },
    aspersao: { posicao: [13.5, 6.2, 19.0], alvo: [-0.5, 0.7, 0.3] },
    gotejamento: { posicao: [3.5, 5.6, 12.0], alvo: [-8.5, 0.55, -7.5] },
    microaspersao: { posicao: [12.5, 6.0, 18.5], alvo: [-1.2, 0.5, 0.4] },
    autopropelido: { seguir: true, offset: [12.5, 5.2, 6.5], alvoOffset: [0.0, 0.05, -0.2] },
  },
});
