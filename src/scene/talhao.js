// Talhão de demonstração: solo, faixas de plantio, milho jovem em linhas,
// estacas de canto e o balanço suave das folhas ao vento.
// Tudo é procedural (canvas + geometria), sem texturas ou modelos externos.

import * as THREE from 'three';
import { CULTURA, PARCELO, TALHAO } from '../config.js';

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

function criarTexturaSolo(renderer) {
  const rng = criarRng(0x501015);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#865c3a';
  ctx.fillRect(0, 0, 512, 512);

  // manchas amplas: variação natural de terra lavrada
  const manchas = ['#78502f', '#936640', '#6f492a', '#9a6d46', '#7f5635', '#8c603c'];
  for (let i = 0; i < 105; i += 1) {
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      20 + rng() * 74,
      14 + rng() * 48,
      manchas[Math.floor(rng() * manchas.length)],
      0.1 + rng() * 0.12,
    );
  }

  // grumos e torrões
  const tons = ['#996d47', '#7b5131', '#a2774f', '#6b4527', '#ad8359', '#815735', '#916340'];
  for (let i = 0; i < 8600; i += 1) {
    const raio = 0.7 + rng() * 2.7;
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      raio,
      raio * (0.55 + rng() * 0.7),
      tons[Math.floor(rng() * tons.length)],
      0.22 + rng() * 0.42,
    );
  }

  // palha curta e raízes secas
  ctx.lineCap = 'round';
  for (let i = 0; i < 170; i += 1) {
    const x = rng() * 512;
    const y = rng() * 512;
    const angulo = rng() * Math.PI;
    const comprimento = 3 + rng() * 8;
    ctx.globalAlpha = 0.18 + rng() * 0.24;
    ctx.strokeStyle = rng() > 0.45 ? '#d7b784' : '#c5a16d';
    ctx.lineWidth = 0.8 + rng() * 0.7;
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

// Folha em arco: nasce junto ao caule, sobe, arqueia e cai na ponta.
// O atributo aLen (0 na base, 1 na ponta) alimenta o balanço no shader.
function criarGeometriaFolha() {
  const segmentos = 7;
  const comprimento = 0.48;
  const posicoes = [];
  const comprimentos = [];
  const indices = [];

  for (let i = 0; i <= segmentos; i += 1) {
    const t = i / segmentos;
    const x = t * comprimento;
    const y = 0.05 + 0.30 * Math.sin(t * Math.PI * 0.92) - 0.2 * t * t;
    const largura = 0.012 + 0.058 * Math.sin(Math.PI * Math.pow(t, 0.72));
    const dobra = 0.01 * Math.sin(Math.PI * t);
    posicoes.push(x, y, -largura, x, y + dobra, largura);
    comprimentos.push(t, t);
  }

  for (let i = 0; i < segmentos; i += 1) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setAttribute('aLen', new THREE.Float32BufferAttribute(comprimentos, 1));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

// Vento leve nas folhas: desloca a ponta conforme o tempo de simulação.
// Pausar a simulação congela uTempo e as folhas param onde estão.
function aplicarVento(material, uniformes) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTempo = uniformes.uTempo;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTempo;
attribute float aLen;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  float faseVento = instanceMatrix[3].x * 0.55 + instanceMatrix[3].z * 0.8;
  float brisa = sin(uTempo * 1.55 + faseVento) * 0.62 + sin(uTempo * 2.7 + faseVento * 1.9) * 0.38;
  float dobra = aLen * aLen;
  transformed.x += brisa * dobra * 0.075;
  transformed.z += cos(uTempo * 1.2 + faseVento * 1.3) * dobra * 0.04;
  transformed.y += sin(uTempo * 2.1 + faseVento * 1.6) * dobra * 0.014;
#endif`,
      );
  };
  material.customProgramCacheKey = () => 'folha-vento-irrigacao';
}

function criarEstacas(materiais) {
  const grupo = new THREE.Group();
  grupo.name = 'estacas';
  const geoPoste = new THREE.CylinderGeometry(0.03, 0.042, 0.95, 8);
  const geoFita = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 8);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const estaca = new THREE.Group();
      const poste = new THREE.Mesh(geoPoste, materiais.madeira);
      poste.position.y = 0.475;
      poste.castShadow = true;
      const fita = new THREE.Mesh(geoFita, materiais.fita);
      fita.position.y = 0.88;
      fita.castShadow = true;
      estaca.add(poste, fita);
      estaca.position.set(
        sx * (TALHAO.meiaLarguraM + 0.25),
        0,
        sz * (TALHAO.meioComprimentoM + 0.25),
      );
      grupo.add(estaca);
    }
  }
  return grupo;
}

export function criarTalhao(renderer) {
  const rng = criarRng(0x7a1a0);
  const grupo = new THREE.Group();
  grupo.name = 'talhao';

  // ---------------------------------------------------------------- solo
  const texturaSolo = criarTexturaSolo(renderer);
  texturaSolo.repeat.set(5.5, 4);

  const materialSoloLado = new THREE.MeshStandardMaterial({
    color: '#5f422b',
    roughness: 1,
    metalness: 0,
  });
  const materialSoloTopo = new THREE.MeshStandardMaterial({
    map: texturaSolo,
    roughness: 0.98,
    metalness: 0,
  });
  const parcelo = new THREE.Mesh(
    new THREE.BoxGeometry(PARCELO.meiaLarguraM * 2, PARCELO.alturaM, PARCELO.meioComprimentoM * 2),
    [
      materialSoloLado,
      materialSoloLado,
      materialSoloTopo,
      materialSoloLado,
      materialSoloLado,
      materialSoloLado,
    ],
  );
  parcelo.position.y = -PARCELO.alturaM / 2;
  parcelo.receiveShadow = true;
  parcelo.name = 'parcelo';
  grupo.add(parcelo);

  // leve tonalidade na área útil, para destacar o talhão da cabeceira
  const areaUtil = new THREE.Mesh(
    new THREE.PlaneGeometry(TALHAO.larguraM, TALHAO.comprimentoM),
    new THREE.MeshBasicMaterial({
      color: '#f4d3a0',
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
      toneMapped: true,
    }),
  );
  areaUtil.rotation.x = -Math.PI / 2;
  areaUtil.position.y = 0.002;
  areaUtil.renderOrder = 1;
  areaUtil.name = 'area-util';
  grupo.add(areaUtil);

  // ------------------------------------------------------- linhas e cultura
  const nLinhas =
    Math.floor(
      (TALHAO.larguraM - 2 * CULTURA.margemLinhasM) / CULTURA.espacamentoLinhasM + 1e-6,
    ) + 1;
  const nPlantas =
    Math.floor(
      (TALHAO.comprimentoM - 2 * CULTURA.margemPlantasM) / CULTURA.espacamentoPlantasM + 1e-6,
    ) + 1;
  const x0 = -((nLinhas - 1) * CULTURA.espacamentoLinhasM) / 2;
  const z0 = -((nPlantas - 1) * CULTURA.espacamentoPlantasM) / 2;
  const linhasX = Array.from(
    { length: nLinhas },
    (_, indice) => x0 + indice * CULTURA.espacamentoLinhasM,
  );
  const plantasZ = Array.from(
    { length: nPlantas },
    (_, indice) => z0 + indice * CULTURA.espacamentoPlantasM,
  );

  // Lombadas baixas de terra ao longo de cada linha de plantio
  const comprimentoLombada = TALHAO.comprimentoM - 0.7;
  const texturaLombada = texturaSolo.clone();
  texturaLombada.needsUpdate = true;
  texturaLombada.repeat.set(1, 4.5);
  const geometriaLombada = new THREE.CylinderGeometry(0.19, 0.19, comprimentoLombada, 7, 1);
  const materialLombada = new THREE.MeshStandardMaterial({
    map: texturaLombada,
    color: '#c9b196',
    roughness: 1,
    metalness: 0,
  });
  const lombadas = new THREE.InstancedMesh(geometriaLombada, materialLombada, nLinhas);
  lombadas.name = 'lombadas';
  lombadas.castShadow = true;
  lombadas.receiveShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < nLinhas; i += 1) {
    const x = x0 + i * CULTURA.espacamentoLinhasM;
    dummy.position.set(x, 0.014, 0);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 0.32);
    dummy.updateMatrix();
    lombadas.setMatrixAt(i, dummy.matrix);
  }
  lombadas.instanceMatrix.needsUpdate = true;
  lombadas.computeBoundingSphere();
  grupo.add(lombadas);

  // Plantas: caule + folhas em arco (InstancedMesh para caber quite no celular)
  const totalPlantas = nLinhas * nPlantas;
  const folhasPorPlanta = CULTURA.folhasPorPlanta;
  const totalFolhas = totalPlantas * folhasPorPlanta;

  const geometriaFolha = criarGeometriaFolha();
  const geometriaCaule = new THREE.CylinderGeometry(0.017, 0.026, 0.64, 5);
  geometriaCaule.translate(0, 0.32, 0);

  const uniformes = { uTempo: { value: 0 } };
  const materialFolha = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.82,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  aplicarVento(materialFolha, uniformes);
  const materialCaule = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.9,
    metalness: 0,
  });

  const caules = new THREE.InstancedMesh(geometriaCaule, materialCaule, totalPlantas);
  caules.name = 'caules';
  caules.castShadow = true;
  caules.receiveShadow = true;

  const folhas = new THREE.InstancedMesh(geometriaFolha, materialFolha, totalFolhas);
  folhas.name = 'folhas';
  folhas.castShadow = true;
  folhas.receiveShadow = true;

  const coresFolha = [
    '#4c893a',
    '#589940',
    '#66a64a',
    '#76b256',
    '#52903d',
    '#80ba5e',
    '#5d9e45',
  ].map((cor) => new THREE.Color(cor));
  const coresCaule = ['#68964b', '#76a456', '#5c8b41', '#83ad5f'].map((cor) => new THREE.Color(cor));
  const alturasFolhas = [0.15, 0.24, 0.33, 0.42];

  let indicePlanta = 0;
  let indiceFolha = 0;
  for (let i = 0; i < nLinhas; i += 1) {
    const rowX = x0 + i * CULTURA.espacamentoLinhasM;
    const faseLinha = i * 0.37;
    for (let j = 0; j < nPlantas; j += 1) {
      const baseX = rowX + (rng() - 0.5) * 0.05;
      const baseZ = z0 + j * CULTURA.espacamentoPlantasM + (rng() - 0.5) * 0.11;
      const escala = 0.86 + rng() * 0.28;
      const escalaY = escala * (0.92 + rng() * 0.16);
      const rotacao = rng() * Math.PI * 2;

      dummy.position.set(baseX, 0.025, baseZ);
      dummy.rotation.set(0, rotacao, 0);
      dummy.scale.set(escala, escalaY, escala);
      dummy.updateMatrix();
      caules.setMatrixAt(indicePlanta, dummy.matrix);
      caules.setColorAt(indicePlanta, coresCaule[Math.floor(rng() * coresCaule.length)]);
      indicePlanta += 1;

      for (let k = 0; k < folhasPorPlanta; k += 1) {
        const angulo = rotacao + k * (Math.PI * 0.5) + faseLinha + (rng() - 0.5) * 0.5;
        const alturaFolha = alturasFolhas[k] * escalaY;
        const escalaFolha = escala * (0.98 - k * 0.07) * (0.9 + rng() * 0.24);

        dummy.position.set(baseX, 0.02 + alturaFolha, baseZ);
        dummy.rotation.set(0, angulo, 0);
        dummy.scale.set(escalaFolha, escalaFolha, escalaFolha);
        dummy.updateMatrix();
        folhas.setMatrixAt(indiceFolha, dummy.matrix);
        folhas.setColorAt(
          indiceFolha,
          coresFolha[Math.floor((rng() * 0.999 + k * 0.04) * coresFolha.length) % coresFolha.length],
        );
        indiceFolha += 1;
      }
    }
  }
  caules.instanceMatrix.needsUpdate = true;
  if (caules.instanceColor) caules.instanceColor.needsUpdate = true;
  caules.computeBoundingSphere();
  folhas.instanceMatrix.needsUpdate = true;
  if (folhas.instanceColor) folhas.instanceColor.needsUpdate = true;
  folhas.computeBoundingSphere();
  grupo.add(caules, folhas);

  // ------------------------------------------------------------ estacas
  grupo.add(
    criarEstacas({
      madeira: new THREE.MeshStandardMaterial({ color: '#775639', roughness: 0.9 }),
      fita: new THREE.MeshStandardMaterial({
        color: '#e8a43d',
        roughness: 0.6,
        emissive: '#6b3d08',
        emissiveIntensity: 0.25,
      }),
    }),
  );

  function definirTempo(tempoSimulado) {
    uniformes.uTempo.value = Math.max(0, Number(tempoSimulado) || 0);
  }

  return {
    root: grupo,
    uniforms: uniformes,
    definirTempo,
    info: {
      nLinhas,
      nPlantas,
      totalPlantas,
      linhasX,
      plantasZ,
      topoLombada: 0.014 + 0.19 * 0.32,
    },
  };
}
