// Ambiente 3D: renderer, câmera, céu, luzes, texturas procedurais, terreno,
// árvores, estrada, colinas e nuvens. O talhão e a cultura vêm de talhao.js.
// Tudo é gerado em runtime; os únicos arquivos externos são o three.js vendorizado.

import * as THREE from 'three';
import { CAMERAS, PARCELO } from '../config.js';
import { criarTalhao } from './talhao.js';

function criarRng(semente = 0x5eed1234) {
  let estado = semente >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

function pintarElipse(ctx, x, y, rx, ry, cor, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function criarTexturaCapim(renderer) {
  const rng = criarRng(0x6a55f00d);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#7b9464';
  ctx.fillRect(0, 0, 512, 512);

  const manchas = ['#6b8757', '#88a073', '#627e50', '#92a779', '#748f5c'];
  for (let i = 0; i < 80; i += 1) {
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      30 + rng() * 80,
      20 + rng() * 55,
      manchas[Math.floor(rng() * manchas.length)],
      0.16 + rng() * 0.14,
    );
  }

  const tons = ['#738e5b', '#859b6c', '#668253', '#8fa175', '#6c8a59', '#99aa7e'];
  for (let i = 0; i < 6200; i += 1) {
    const raio = 0.8 + rng() * 2.2;
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      raio,
      raio * (0.5 + rng() * 1.1),
      tons[Math.floor(rng() * tons.length)],
      0.2 + rng() * 0.4,
    );
  }

  ctx.lineCap = 'round';
  for (let i = 0; i < 760; i += 1) {
    const x = rng() * 512;
    const y = rng() * 512;
    const angulo = -Math.PI / 2 + (rng() - 0.5) * 0.9;
    const comprimento = 3 + rng() * 7;
    ctx.globalAlpha = 0.22 + rng() * 0.25;
    ctx.strokeStyle = rng() > 0.5 ? '#a3b184' : '#5d7a4d';
    ctx.lineWidth = 0.8 + rng();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angulo) * comprimento, y + Math.sin(angulo) * comprimento);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return textura;
}

function criarTexturaEstrada(renderer) {
  const rng = criarRng(0x0e57ada);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#b39b79';
  ctx.fillRect(0, 0, 256, 256);

  const manchas = ['#a68d6b', '#bda582', '#9d8462', '#c1aa88'];
  for (let i = 0; i < 70; i += 1) {
    pintarElipse(
      ctx,
      rng() * 256,
      rng() * 256,
      10 + rng() * 30,
      6 + rng() * 16,
      manchas[Math.floor(rng() * manchas.length)],
      0.15 + rng() * 0.15,
    );
  }
  const tons = ['#9b8261', '#c4ac8a', '#8e7656', '#b59d7b'];
  for (let i = 0; i < 2400; i += 1) {
    const raio = 0.6 + rng() * 1.8;
    pintarElipse(
      ctx,
      rng() * 256,
      rng() * 256,
      raio,
      raio * (0.5 + rng() * 0.6),
      tons[Math.floor(rng() * tons.length)],
      0.2 + rng() * 0.35,
    );
  }

  ctx.globalAlpha = 1;
  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return textura;
}

function criarMapaAmbiente(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const ceu = ctx.createLinearGradient(0, 0, 0, 128);
  ceu.addColorStop(0, '#5e9ad2');
  ceu.addColorStop(0.62, '#afd0e7');
  ceu.addColorStop(1, '#f2e7d3');
  ctx.fillStyle = ceu;
  ctx.fillRect(0, 0, 512, 128);

  const chao = ctx.createLinearGradient(0, 128, 0, 256);
  chao.addColorStop(0, '#9da88e');
  chao.addColorStop(0.35, '#829069');
  chao.addColorStop(1, '#5d503e');
  ctx.fillStyle = chao;
  ctx.fillRect(0, 128, 512, 128);

  // sol quente na abóbada, para reflexos suaves em metais e água
  const sol = ctx.createRadialGradient(360, 46, 0, 360, 46, 44);
  sol.addColorStop(0, 'rgba(255, 251, 234, 1)');
  sol.addColorStop(0.18, 'rgba(255, 240, 206, 0.85)');
  sol.addColorStop(1, 'rgba(255, 236, 198, 0)');
  ctx.fillStyle = sol;
  ctx.fillRect(304, 0, 112, 100);

  const textura = new THREE.CanvasTexture(canvas);
  textura.mapping = THREE.EquirectangularReflectionMapping;
  textura.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromEquirectangular(textura);
  textura.dispose();
  pmrem.dispose();
  return alvo.texture;
}

function criarCeu() {
  const geometria = new THREE.SphereGeometry(280, 32, 18);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTopo: { value: new THREE.Color('#3d82c5') },
      uHorizonte: { value: new THREE.Color('#f4e9d5') },
      uBase: { value: new THREE.Color('#c1cfb5') },
      uExpoente: { value: 0.57 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vMundo;
      void main() {
        vec4 mundo = modelMatrix * vec4(position, 1.0);
        vMundo = mundo.xyz;
        gl_Position = projectionMatrix * viewMatrix * mundo;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopo;
      uniform vec3 uHorizonte;
      uniform vec3 uBase;
      uniform float uExpoente;
      varying vec3 vMundo;
      void main() {
        float h = normalize(vMundo + vec3(0.0, 40.0, 0.0)).y;
        vec3 cor = mix(uHorizonte, uTopo, pow(clamp(h, 0.0, 1.0), uExpoente));
        cor = mix(cor, uBase, clamp(-h * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(cor, 1.0);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const ceu = new THREE.Mesh(geometria, material);
  ceu.name = 'ceu';
  ceu.renderOrder = -10;
  ceu.frustumCulled = false;
  return ceu;
}

function criarTerreno(renderer) {
  const grupo = new THREE.Group();
  grupo.name = 'terreno';

  // --------------------------------------------------------- campo de capim
  const texturaCapim = criarTexturaCapim(renderer);
  texturaCapim.repeat.set(26, 26);
  const materialCapim = new THREE.MeshStandardMaterial({
    map: texturaCapim,
    roughness: 1,
    metalness: 0,
  });
  const grama = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), materialCapim);
  grama.rotation.x = -Math.PI / 2;
  grama.position.y = -PARCELO.alturaM - 0.002;
  grama.receiveShadow = true;
  grama.name = 'campo-de-capim';
  grupo.add(grama);

  // ----------------------------------------------------- estrada de terra
  const texturaEstrada = criarTexturaEstrada(renderer);
  texturaEstrada.repeat.set(26, 1);
  const estrada = new THREE.Mesh(
    new THREE.PlaneGeometry(170, 3.1),
    new THREE.MeshStandardMaterial({ map: texturaEstrada, roughness: 1, metalness: 0 }),
  );
  estrada.rotation.x = -Math.PI / 2;
  estrada.position.set(0, -PARCELO.alturaM + 0.006, 16.3);
  estrada.receiveShadow = true;
  estrada.name = 'estrada';
  grupo.add(estrada);

  const materialMarca = new THREE.MeshBasicMaterial({
    color: '#8b7456',
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  for (const z of [16.02, 16.58]) {
    const sulco = new THREE.Mesh(new THREE.PlaneGeometry(170, 0.22), materialMarca);
    sulco.rotation.x = -Math.PI / 2;
    sulco.position.set(0, -PARCELO.alturaM + 0.012, z);
    sulco.renderOrder = 1;
    grupo.add(sulco);
  }

  // ----------------------------------------------------- árvores ao redor
  // Ficam atrás e nas laterais do talhão, deixando livre a câmera livre (frente-direita).
  const posicoesArvores = [
    [-26.0, -19.0, 1.2, 0],
    [-21.5, -21.0, 1.08, 1],
    [-16.5, -22.5, 1.22, 2],
    [-11.5, -21.0, 1.05, 3],
    [-6.5, -23.0, 1.18, 0],
    [-1.0, -21.5, 1.1, 1],
    [4.5, -23.0, 1.2, 2],
    [9.5, -21.2, 1.06, 3],
    [14.5, -22.5, 1.16, 0],
    [19.5, -20.5, 1.08, 1],
    [24.5, -18.5, 1.15, 2],
    [-27.0, -12.5, 1.08, 1],
    [-28.0, -6.5, 1.16, 2],
    [-26.5, -0.5, 1.04, 3],
    [-27.5, 5.5, 1.1, 0],
    [-26.0, 11.0, 1.08, 3],
    [28.0, -12.0, 1.12, 1],
    [29.0, -6.0, 1.05, 2],
    [27.5, -0.5, 1.1, 3],
    [28.5, 5.0, 1.06, 0],
  ];

  const geoVinco = new THREE.CylinderGeometry(0.15, 0.25, 2.3, 7);
  geoVinco.translate(0, 1.15, 0);
  const geoCopa = new THREE.IcosahedronGeometry(1, 1);
  const materialTronco = new THREE.MeshStandardMaterial({ color: '#5b4532', roughness: 1 });
  const materialCopa = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    flatShading: true,
  });
  const coresCopa = ['#456a3f', '#52784b', '#3f643b', '#5d8250'].map((cor) => new THREE.Color(cor));

  const troncos = new THREE.InstancedMesh(geoVinco, materialTronco, posicoesArvores.length);
  troncos.name = 'troncos';
  troncos.castShadow = true;
  troncos.receiveShadow = true;

  const copas = new THREE.InstancedMesh(geoCopa, materialCopa, posicoesArvores.length * 3);
  copas.name = 'copas';
  copas.castShadow = true;
  copas.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let indiceCopa = 0;
  for (let i = 0; i < posicoesArvores.length; i += 1) {
    const [x, z, escala, variacao] = posicoesArvores[i];
    const baseY = -PARCELO.alturaM;

    dummy.position.set(x, baseY, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(escala);
    dummy.updateMatrix();
    troncos.setMatrixAt(i, dummy.matrix);

    const blobs = [
      { p: [0, 3.3, 0], s: [1.55, 1.65, 1.55], r: [0.3, x * 0.37 + z, 0.1], cor: variacao },
      { p: [-0.8, 2.75, 0.3], s: [1.0, 0.95, 1.0], r: [0.8, z * 0.51, 0.2], cor: variacao + 1 },
      { p: [0.85, 2.95, -0.25], s: [1.05, 1.0, 1.05], r: [0.2, x * 0.23 + 1.1, 0.6], cor: variacao + 2 },
    ];
    for (const blob of blobs) {
      dummy.position.set(x + blob.p[0] * escala, baseY + blob.p[1] * escala, z + blob.p[2] * escala);
      dummy.rotation.set(blob.r[0], blob.r[1], blob.r[2]);
      dummy.scale.set(blob.s[0] * escala, blob.s[1] * escala, blob.s[2] * escala);
      dummy.updateMatrix();
      copas.setMatrixAt(indiceCopa, dummy.matrix);
      copas.setColorAt(indiceCopa, coresCopa[blob.cor % coresCopa.length]);
      indiceCopa += 1;
    }
  }
  troncos.instanceMatrix.needsUpdate = true;
  copas.instanceMatrix.needsUpdate = true;
  if (copas.instanceColor) copas.instanceColor.needsUpdate = true;
  troncos.computeBoundingSphere();
  copas.computeBoundingSphere();
  grupo.add(troncos, copas);

  // ------------------------------------------- colinas distantes em anel
  const geoColina = new THREE.SphereGeometry(1, 20, 12);
  const colinas = [
    [-100, -78, 46, 12, 27, '#7f9c84'],
    [-40, -108, 54, 15, 32, '#88a48e'],
    [30, -118, 50, 13, 29, '#7c9983'],
    [92, -88, 42, 11, 25, '#8ea991'],
    [126, -20, 36, 9, 23, '#839f88'],
    [114, 60, 44, 11, 27, '#8ca890'],
    [58, 114, 48, 12, 29, '#809d86'],
    [-24, 124, 52, 13, 31, '#8aa68f'],
    [-98, 88, 46, 12, 27, '#7e9b85'],
    [-128, 22, 38, 10, 25, '#8ba790'],
    [-122, -40, 40, 10, 25, '#849f89'],
  ];
  for (const [x, z, sx, sy, sz, cor] of colinas) {
    const colina = new THREE.Mesh(
      geoColina,
      new THREE.MeshStandardMaterial({ color: cor, roughness: 1, metalness: 0 }),
    );
    colina.position.set(x, -3.5, z);
    colina.scale.set(sx, sy, sz);
    grupo.add(colina);
  }

  return grupo;
}

function criarLuzes(scene, { sombraTamanho = 2048 } = {}) {
  const hemisferio = new THREE.HemisphereLight('#e2efff', '#6e5f49', 0.95);
  scene.add(hemisferio);

  const sol = new THREE.DirectionalLight('#fff1d8', 2.55);
  sol.position.set(24, 36, 18);
  sol.target.position.set(0, 0, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(sombraTamanho, sombraTamanho);
  sol.shadow.camera.left = -23;
  sol.shadow.camera.right = 23;
  sol.shadow.camera.top = 23;
  sol.shadow.camera.bottom = -23;
  sol.shadow.camera.near = 2;
  sol.shadow.camera.far = 95;
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.00035;
  sol.shadow.normalBias = 0.035;
  sol.shadow.radius = 2.2;
  scene.add(sol);
  scene.add(sol.target);

  const preenchimento = new THREE.DirectionalLight('#c8dcff', 0.42);
  preenchimento.position.set(-20, 16, -16);
  scene.add(preenchimento);

  return { hemisferio, sol, preenchimento };
}

// Nuvens low-poly que derivam devagar; pausar a simulação congela o movimento.
function criarNuvens() {
  const rng = criarRng(0xc10d5);
  const root = new THREE.Group();
  root.name = 'nuvens';

  const geoCumulo = new THREE.IcosahedronGeometry(1, 1);
  const materialNuvem = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 1,
    metalness: 0,
    flatShading: true,
    emissive: '#dfe9f3',
    emissiveIntensity: 0.12,
  });

  const posicoes = [
    [-100, 48, -88, 1.15],
    [-24, 54, -128, 1.35],
    [76, 46, -98, 1.05],
    [124, 52, -14, 1.25],
    [-118, 50, 28, 1.1],
    [32, 58, 122, 1.3],
    [-58, 46, 112, 1.0],
  ];
  const nuvens = [];
  const blobs = [
    { p: [-3.6, 0, 0.4], s: [3.4, 1.5, 2.2] },
    { p: [0.4, 0.6, -0.3], s: [4.6, 2.0, 2.6] },
    { p: [4.0, 0.1, 0.2], s: [3.2, 1.3, 2.0] },
    { p: [1.4, -0.35, 0.9], s: [2.5, 1.1, 1.8] },
  ];

  for (const [x, y, z, escala] of posicoes) {
    const nuvem = new THREE.Group();
    for (const blob of blobs) {
      const pedaco = new THREE.Mesh(geoCumulo, materialNuvem);
      pedaco.position.set(blob.p[0] * escala, blob.p[1] * escala, blob.p[2] * escala);
      pedaco.scale.set(blob.s[0] * escala, blob.s[1] * escala, blob.s[2] * escala);
      pedaco.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.3);
      nuvem.add(pedaco);
    }
    nuvem.position.set(x, y, z);
    nuvem.userData.velocidade = 0.22 + rng() * 0.26;
    root.add(nuvem);
    nuvens.push(nuvem);
  }

  function atualizar(dt) {
    const passo = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    for (const nuvem of nuvens) {
      nuvem.position.x += nuvem.userData.velocidade * passo;
      if (nuvem.position.x > 170) nuvem.position.x = -170;
    }
  }

  return { root, atualizar };
}

export function criarAmbiente({ canvas, viewport }) {
  const telaPequena = Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 700;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telaPequena ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b6d2e6');
  scene.fog = new THREE.Fog('#dce8e1', 62, 240);

  const larguraInicial = viewport?.clientWidth || window.innerWidth;
  const alturaInicial = viewport?.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(
    CAMERAS.fov,
    Math.max(0.3, larguraInicial / Math.max(1, alturaInicial)),
    0.1,
    620,
  );
  camera.position.set(...CAMERAS.livre.posicao);

  // ambiente metálico suave, pintado à mão em equiretangular
  scene.environment = criarMapaAmbiente(renderer);
  scene.environmentIntensity = 0.5;

  scene.add(criarCeu());
  scene.add(criarTerreno(renderer));

  const talhao = criarTalhao(renderer);
  scene.add(talhao.root);

  const nuvens = criarNuvens();
  scene.add(nuvens.root);

  const luzes = criarLuzes(scene, { sombraTamanho: telaPequena ? 1024 : 2048 });

  function redimensionar(largura, altura) {
    const l = Math.max(1, Math.floor(largura));
    const a = Math.max(1, Math.floor(altura));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telaPequena ? 1.75 : 2));
    renderer.setSize(l, a, false);
    camera.aspect = l / a;
    camera.updateProjectionMatrix();
  }

  redimensionar(larguraInicial, alturaInicial);

  return {
    renderer,
    scene,
    camera,
    luzes,
    talhao,
    nuvens,
    redimensionar,
  };
}
