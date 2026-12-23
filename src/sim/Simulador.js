// Motor da simulação: guarda o sistema selecionado, os valores dos controles,
// a fonte de energia, o relógio da simulação, pausa e reinício. Calcula os
// indicadores com o motor de fórmulas e atualiza o modelo 3D ativo (água, solo
// molhado, rotação do pivô, deslocamento do autopropelido etc.).
// Não conhece DOM nem câmera; o HUD lê o estado daqui.

import {
  FONTE_PADRAO,
  SISTEMAS,
  SISTEMA_PADRAO,
  limitarValorControle,
  obterSistema,
  valoresPadraoDoSistema,
} from '../data/sistemas.js';
import { calcularSistema } from '../core/formulas.js';
import { criarSistemas } from '../scene/sistemas/index.js';

function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

export class Simulador {
  constructor({
    scene,
    ambiente,
    sistemas = SISTEMAS,
    sistemaInicial = SISTEMA_PADRAO,
    fonteInicial = FONTE_PADRAO,
  }) {
    this.scene = scene;
    this.ambiente = ambiente;
    this.sistemas = sistemas;
    this.sistemaId = obterSistema(sistemaInicial).id;
    this.sistema = obterSistema(this.sistemaId);
    this.fonte = fonteInicial === 'diesel' ? 'diesel' : 'eletrico';
    this.dieselB = 0.3;
    this.infiltracaoBasica = 15;

    this.valoresPorSistema = {};
    for (const sistema of sistemas) {
      this.valoresPorSistema[sistema.id] = valoresPadraoDoSistema(sistema.id);
    }

    this.tempoSimulado = 0;
    this.tocando = true;
    this.resultado = this._calcular();

    this.modelos = criarSistemas({
      info: ambiente?.talhao?.info,
      renderer: ambiente?.renderer,
      sistemaInicial: this.sistemaId,
    });
    for (const sistema of sistemas) {
      const grupo = this.modelos.grupos[sistema.id];
      if (grupo) scene.add(grupo);
    }
    this._aplicarVisibilidade();

    this._versao = 0;
    this._ultimaChaveVisual = '';
    this.focoDetalhe = null;
    this._atualizarModelo(true);
    this._aplicarVento();
  }

  get valores() {
    return this.valoresPorSistema[this.sistemaId];
  }

  _calcular() {
    return calcularSistema(
      this.sistemaId,
      this.valoresPorSistema[this.sistemaId],
      this.fonte,
      { dieselLkWh: this.dieselB },
    );
  }

  _aplicarVisibilidade() {
    for (const [id, grupo] of Object.entries(this.modelos.grupos)) {
      if (grupo) grupo.visible = id === this.sistemaId;
    }
  }

  _aplicarVento() {
    if (this.ambiente?.talhao?.definirTempo) {
      this.ambiente.talhao.definirTempo(this.tempoSimulado);
    }
  }

  selecionarSistema(id) {
    const sistema = obterSistema(id);
    if (!sistema || sistema.id === this.sistemaId) return false;
    this.sistemaId = sistema.id;
    this.sistema = sistema;
    this._versao += 1;
    this._aplicarVisibilidade();
    this.reiniciar();
    return true;
  }

  definirValor(controleId, valor) {
    const controle = this.sistema.controles.find((item) => item.id === controleId);
    if (!controle) return false;
    const limitado = limitarValorControle(controle, valor);
    this.valoresPorSistema[this.sistemaId][controleId] = limitado;
    this.resultado = this._calcular();
    this._versao += 1;
    return true;
  }

  definirFonte(fonte) {
    const normalizada = fonte === 'diesel' ? 'diesel' : 'eletrico';
    if (normalizada === this.fonte) return false;
    this.fonte = normalizada;
    this.resultado = this._calcular();
    this._versao += 1;
    return true;
  }

  definirDieselB(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return false;
    const limitado = limitar(numero, 0.27, 0.41);
    if (Math.abs(limitado - this.dieselB) < 1e-9) return false;
    this.dieselB = limitado;
    this.resultado = this._calcular();
    this._versao += 1;
    return true;
  }

  definirInfiltracao(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return false;
    this.infiltracaoBasica = limitar(numero, 0.1, 60);
    return true;
  }

  pausar() {
    this.tocando = false;
  }

  continuar() {
    this.tocando = true;
  }

  alternarPausa() {
    this.tocando = !this.tocando;
    return this.tocando;
  }

  reiniciar() {
    this.tempoSimulado = 0;
    this.tocando = true;
    this.resultado = this._calcular();
    this._versao += 1;
    this._aplicarVento();
    this._atualizarModelo(true);
  }

  _atualizarModelo(forcar = false) {
    const controlador = this.modelos.controladores[this.sistemaId];
    if (!controlador) return;
    const chave = `${this.sistemaId}|${this.tempoSimulado.toFixed(4)}|${this._versao}`;
    if (!forcar && chave === this._ultimaChaveVisual) return;
    this._ultimaChaveVisual = chave;
    controlador.atualizar(this.valores, this.resultado, this.tempoSimulado);
    this.focoDetalhe = controlador.foco || null;
  }

  atualizar(dt) {
    const passo = limitar(Number(dt) || 0, 0, 0.05);
    if (this.tocando && passo > 0) {
      this.tempoSimulado += passo;
      if (this.ambiente?.nuvens?.atualizar) {
        this.ambiente.nuvens.atualizar(passo);
      }
    }
    this._aplicarVento();
    this._atualizarModelo();
  }
}
