// Câmeras do simulador:
//  - livre: OrbitControls (arrastar orbita, roda aproxima, botão direito move);
//  - detalhe: close no equipamento e no solo molhado, com enquadramento próprio
//    para cada um dos cinco sistemas;
//  - topo: visão geral do talhão, ajustada ao formato da tela (desktop ou celular).

import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/OrbitControls.js';
import { CAMERAS, PARCELO } from '../config.js';

const MODOS = ['livre', 'detalhe', 'topo'];

function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

export class CameraRig {
  constructor(camera, domElement, { aspecto = 1, sistemaId = 'pivo' } = {}) {
    this.camera = camera;
    this.aspecto = Math.max(0.3, Number(aspecto) || 1);
    this.modo = 'livre';
    this.detalheId = CAMERAS.detalhe[sistemaId] ? sistemaId : 'pivo';

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;
    this.controls.panSpeed = 0.8;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 90;
    this.controls.minPolarAngle = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.487;
    this.controls.target.set(0, 0.4, 0);

    const predefinicao = this._retrato() ? CAMERAS.livreRetrato : CAMERAS.livre;
    this.posicaoLivre = new THREE.Vector3(...predefinicao.posicao);
    this.alvoLivre = new THREE.Vector3(...predefinicao.alvo);
    if (this._retrato()) this.controls.maxDistance = 110;

    camera.fov = CAMERAS.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(this.posicaoLivre);
    this.controls.target.copy(this.alvoLivre);
    this.controls.update();

    this._posDesejada = new THREE.Vector3();
    this._alvoDesejado = new THREE.Vector3();
    this._alvoSuave = new THREE.Vector3().copy(this.alvoLivre);
  }

  _retrato() {
    return this.aspecto < 0.82;
  }

  setDetalhe(sistemaId) {
    if (CAMERAS.detalhe[sistemaId]) this.detalheId = sistemaId;
  }

  setModo(modo) {
    if (!MODOS.includes(modo) || modo === this.modo) return false;

    if (this.modo === 'livre') {
      this.posicaoLivre.copy(this.camera.position);
      this.alvoLivre.copy(this.controls.target);
    }

    this.modo = modo;

    if (modo === 'livre') {
      this.controls.enabled = true;
      this.camera.position.copy(this.posicaoLivre);
      this.controls.target.copy(this.alvoLivre);
      this.controls.update();
    } else {
      this.controls.enabled = false;
      // começa a transição suave a partir do ponto que a câmera olhava
      const direcao = new THREE.Vector3();
      this.camera.getWorldDirection(direcao);
      this._alvoSuave.copy(this.camera.position).addScaledVector(direcao, 12);
    }
    return true;
  }

  redimensionar(aspecto) {
    this.aspecto = Math.max(0.3, Number(aspecto) || 1);
    this.controls.maxDistance = this._retrato() ? 110 : 90;
  }

  atualizar(dt, foco = null) {
    if (this.modo === 'livre') {
      this.controls.update();
      return;
    }

    const passo = limitar(Number(dt) || 0, 0, 0.05);
    const fator = 1 - Math.exp(-4.2 * passo);

    if (this.modo === 'detalhe') {
      const conjunto = this._retrato() ? CAMERAS.detalheRetrato : CAMERAS.detalhe;
      const preset = conjunto[this.detalheId] || CAMERAS.detalhe.pivo;
      if (preset.seguir && foco) {
        this._posDesejada.set(
          foco.x + preset.offset[0],
          foco.y + preset.offset[1],
          foco.z + preset.offset[2],
        );
        this._alvoDesejado.set(
          foco.x + preset.alvoOffset[0],
          foco.y + preset.alvoOffset[1],
          foco.z + preset.alvoOffset[2],
        );
      } else {
        this._posDesejada.set(...preset.posicao);
        this._alvoDesejado.set(...preset.alvo);
      }
      this.camera.position.lerp(this._posDesejada, fator);
      this._alvoSuave.lerp(this._alvoDesejado, fator);
      this.camera.lookAt(this._alvoSuave);
      return;
    }

    if (this.modo === 'topo') {
      // O parcelo inclui a faixa de cabeceira; a margem extra dá respiro ao talhão.
      const meiaLargura = PARCELO.meiaLarguraM + 0.7;
      const meioComprimento = PARCELO.meioComprimentoM + 0.7;
      const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
      const alturaPorComprimento = meioComprimento / tanV;
      const alturaPorLargura = meiaLargura / (tanV * this.aspecto);
      const altura = Math.max(alturaPorComprimento, alturaPorLargura) * 1.03;

      this._posDesejada.set(0, altura, 0.001);
      this._alvoDesejado.set(0, 0, 0);
      this.camera.position.lerp(this._posDesejada, fator);
      this._alvoSuave.lerp(this._alvoDesejado, fator);
      this.camera.lookAt(this._alvoSuave);
    }
  }
}
