// Fábrica dos cinco modelos de irrigação. Todos são construídos uma vez e
// apenas o sistema ativo fica visível; a troca de sistema é instantânea.

import { criarPivo } from './pivo.js';
import { criarAspersao } from './aspersao.js';
import { criarGotejamento } from './gotejamento.js';
import { criarMicroaspersao } from './microaspersao.js';
import { criarAutopropelido } from './autopropelido.js';

export const FABRICAS = {
  pivo: criarPivo,
  aspersao: criarAspersao,
  gotejamento: criarGotejamento,
  microaspersao: criarMicroaspersao,
  autopropelido: criarAutopropelido,
};

export function criarSistemas({ info, renderer, sistemaInicial = 'pivo' }) {
  const grupos = {};
  const controladores = {};
  for (const [id, fabrica] of Object.entries(FABRICAS)) {
    const controlador = fabrica({ info, renderer });
    controlador.root.visible = id === sistemaInicial;
    grupos[id] = controlador.root;
    controladores[id] = controlador;
  }
  return { grupos, controladores };
}
