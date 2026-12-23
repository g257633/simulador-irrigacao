// Utilitários compartilhados pelos cinco modelos de irrigação:
// ponteiros de água (Points com shader), textura de solo molhado, cilindros
// entre pontos, materiais e curvas de jato.

import * as THREE from 'three';

export const GEO_CILINDRO_6 = new THREE.CylinderGeometry(1, 1, 1, 6);
export const GEO_CILINDRO_10 = new THREE.CylinderGeometry(1, 1, 1, 10);
export const GEO_CILINDRO_16 = new THREE.CylinderGeometry(1, 1, 1, 16);

export const MATERIAIS = {
  aco: new THREE.MeshStandardMaterial({ color: '#9eabb1', metalness: 0.65, roughness: 0.38 }),
  acoClaro: new THREE.MeshStandardMaterial({ color: '#bcc6ca', metalness: 0.6, roughness: 0.35 }),
  acoEscuro: new THREE.MeshStandardMaterial({ color: '#56646b', metalness: 0.55, roughness: 0.5 }),
  latao: new THREE.MeshStandardMaterial({ color: '#b58d4d', metalness: 0.7, roughness: 0.35 }),
  ferro: new THREE.MeshStandardMaterial({ color: '#3a454b', metalness: 0.45, roughness: 0.6 }),
  borracha: new THREE.MeshStandardMaterial({ color: '#202729', roughness: 0.92, metalness: 0.05 }),
  plasticoPreto: new THREE.MeshStandardMaterial({ color: '#171c1e', roughness: 0.72, metalness: 0.05 }),
  plasticoAzul: new THREE.MeshStandardMaterial({ color: '#2d7090', roughness: 0.6, metalness: 0.1 }),
  mangueira: new THREE.MeshStandardMaterial({ color: '#1d2224', roughness: 0.82, metalness: 0.05 }),
  concreto: new THREE.MeshStandardMaterial({ color: '#b7b3a8', roughness: 0.95, metalness: 0 }),
  amarelo: new THREE.MeshStandardMaterial({ color: '#d39b32', roughness: 0.55, metalness: 0.2 }),
  vermelho: new THREE.MeshStandardMaterial({ color: '#b8473a', roughness: 0.55, metalness: 0.2 }),
  tanqueBranco: new THREE.MeshStandardMaterial({ color: '#e7e4da', roughness: 0.55, metalness: 0.05 }),
  tinta: new THREE.MeshStandardMaterial({ color: '#1f4d3f', roughness: 0.55, metalness: 0.2 }),
};

export function criarRng(semente = 0x5eed1234) {
  let estado = semente >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

export function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

export function suavizar(atual, alvo, taxa, dt) {
  return atual + (alvo - atual) * (1 - Math.exp(-taxa * dt));
}

// Cria um cilindro entre dois pontos, compartilhando a geometria unitária.
export function cilindroEntre(a, b, raio, material, { lados = 6, sombra = false } = {}) {
  const geo = lados >= 12 ? GEO_CILINDRO_16 : lados >= 8 ? GEO_CILINDRO_10 : GEO_CILINDRO_6;
  const malha = new THREE.Mesh(geo, material);
  posicionarCilindro(malha, a, b, raio);
  malha.castShadow = sombra;
  return malha;
}

const _dir = new THREE.Vector3();
const _meio = new THREE.Vector3();
const _cima = new THREE.Vector3(0, 1, 0);

export function posicionarCilindro(malha, a, b, raio) {
  _dir.subVectors(b, a);
  const comprimento = _dir.length();
  if (comprimento < 1e-6) return;
  _meio.copy(a).addScaledVector(_dir, 0.5);
  malha.position.copy(_meio);
  malha.quaternion.setFromUnitVectors(_cima, _dir.normalize());
  malha.scale.set(raio, comprimento, raio);
}

// Textura radial de solo molhado (centro escuro, borda suave).
let _texturaDiscoUmido = null;
export function texturaDiscoUmido() {
  if (_texturaDiscoUmido) return _texturaDiscoUmido;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0, 'rgba(26, 24, 22, 0.98)');
  grad.addColorStop(0.45, 'rgba(34, 29, 25, 0.92)');
  grad.addColorStop(0.78, 'rgba(42, 34, 27, 0.58)');
  grad.addColorStop(0.94, 'rgba(48, 38, 29, 0.2)');
  grad.addColorStop(1, 'rgba(58, 43, 31, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // leve brilho azulado de água no centro
  const brilho = ctx.createRadialGradient(116, 112, 2, 128, 128, 90);
  brilho.addColorStop(0, 'rgba(150, 194, 208, 0.2)');
  brilho.addColorStop(1, 'rgba(150, 194, 208, 0)');
  ctx.fillStyle = brilho;
  ctx.fillRect(0, 0, 256, 256);

  _texturaDiscoUmido = new THREE.CanvasTexture(canvas);
  _texturaDiscoUmido.colorSpace = THREE.SRGBColorSpace;
  return _texturaDiscoUmido;
}

export function criarMaterialDiscoUmido(opacidade = 0.66) {
  return new THREE.MeshBasicMaterial({
    map: texturaDiscoUmido(),
    color: '#a9c4cc',
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
    depthTest: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: true,
  });
}

// ------------------------------------------------------------------ água (Points)
const VERTEX_AGUA = /* glsl */ `
  attribute float aAlpha;
  attribute float aSize;
  uniform float uEscala;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uEscala / max(0.25, -mv.z), 1.0, 46.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT_AGUA = /* glsl */ `
  uniform vec3 uCor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    gl_FragColor = vec4(uCor, a);
    #include <colorspace_fragment>
  }
`;

export class AguaPontos {
  constructor(maximo = 1400, { cor = '#e4f6ff', tamanho = 0.12 } = {}) {
    this.maximo = maximo;
    this.tamanho = tamanho;
    this.contador = 0;
    this.posicoes = new Float32Array(maximo * 3);
    this.alphas = new Float32Array(maximo);
    this.tamanhos = new Float32Array(maximo);

    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(this.posicoes, 3));
    geometria.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1));
    geometria.setAttribute('aSize', new THREE.BufferAttribute(this.tamanhos, 1));
    geometria.setDrawRange(0, 0);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uCor: { value: new THREE.Color(cor) },
        uEscala: { value: 900 },
      },
      vertexShader: VERTEX_AGUA,
      fragmentShader: FRAGMENT_AGUA,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    this.pontos = new THREE.Points(geometria, this.material);
    this.pontos.name = 'agua-particulas';
    this.pontos.frustumCulled = false;
    this.pontos.renderOrder = 6;
  }

  iniciar() {
    this.contador = 0;
  }

  adicionar(x, y, z, alpha = 1, tamanho = this.tamanho) {
    if (this.contador >= this.maximo || alpha <= 0.01) return;
    const i = this.contador;
    this.posicoes[i * 3] = x;
    this.posicoes[i * 3 + 1] = y;
    this.posicoes[i * 3 + 2] = z;
    this.alphas[i] = Math.min(1, alpha);
    this.tamanhos[i] = tamanho;
    this.contador += 1;
  }

  definirEscala(alturaPx = 720, fovGraus = 42) {
    const fovRad = (fovGraus * Math.PI) / 180;
    this.material.uniforms.uEscala.value = alturaPx / (2 * Math.tan(fovRad / 2));
  }

  finalizar() {
    const geo = this.pontos.geometry;
    geo.setDrawRange(0, this.contador);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
  }
}

// Tubo translúcido para um jato contínuo (curva em coordenadas locais).
export function criarTuboJato(curva, { raio = 0.035, cor = '#d6f2ff', opacidade = 0.4 } = {}) {
  const geo = new THREE.TubeGeometry(curva, 20, raio, 4, false);
  const mat = new THREE.MeshBasicMaterial({
    color: cor,
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 5;
  return mesh;
}

// Cone translúcido de jato (ápice na origem, apontando para -Y local).
export function criarConeJato(raioBase = 0.4, altura = 1.2, { cor = '#d6f2ff', opacidade = 0.24 } = {}) {
  const geo = new THREE.ConeGeometry(raioBase, altura, 16, 1, true);
  geo.translate(0, -altura / 2, 0); // ápice em y=0, base em y=-altura
  const mat = new THREE.MeshBasicMaterial({
    color: cor,
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 5;
  return mesh;
}

export function vetorNoCirculo(raio, angulo) {
  return new THREE.Vector3(Math.cos(angulo) * raio, 0, -Math.sin(angulo) * raio);
}
