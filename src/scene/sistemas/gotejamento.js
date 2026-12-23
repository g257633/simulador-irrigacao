// Gotejamento: linhas pretas de polietileno ao longo das fileiras, gotejadores
// espaçados, cabeça de filtragem com filtro de disco, tanque de fertirrigação,
// injetor, manômetro e registro. Sem jatos: gotas lentas e bulbos úmidos que
// crescem ao longo das linhas, deixando a entrefileira seca.

import * as THREE from 'three';
import {
  MATERIAIS,
  AguaPontos,
  cilindroEntre,
  criarMaterialDiscoUmido,
  limitar,
  criarRng,
} from './comum.js';

export function criarGotejamento({ info, renderer }) {
  const root = new THREE.Group();
  root.name = 'sistema-gotejamento';

  const linhas = info?.linhasX || [];
  const topoLombada = info?.topoLombada ?? 0.075;
  const yLinha = topoLombada + 0.026;
  const zInicio = -10.85;
  const zFim = 10.65;
  const comprimentoLinha = zFim - zInicio;
  const zMeio = (zInicio + zFim) / 2;

  const rng = criarRng(0x60e1a);

  // ------------------------------------------------------ linhas de polietileno
  const geoLinha = new THREE.CylinderGeometry(1, 1, 1, 6);
  const materialLinha = MATERIAIS.plasticoPreto;
  const linhasMesh = new THREE.InstancedMesh(geoLinha, materialLinha, linhas.length);
  linhasMesh.name = 'gotejamento-linhas';
  linhasMesh.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < linhas.length; i += 1) {
    dummy.position.set(linhas[i], yLinha, zMeio);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.scale.set(0.03, comprimentoLinha, 0.03);
    dummy.updateMatrix();
    linhasMesh.setMatrixAt(i, dummy.matrix);
  }
  linhasMesh.instanceMatrix.needsUpdate = true;
  linhasMesh.computeBoundingSphere();
  root.add(linhasMesh);

  // ------------------------------------------------------------- gotejadores
  const passoEmissor = 0.95;
  const zEmissores = [];
  for (let z = -9.5; z <= 9.7; z += passoEmissor) zEmissores.push(z);
  const totalEmissores = linhas.length * zEmissores.length;
  const geoEmissor = new THREE.CylinderGeometry(0.044, 0.044, 0.13, 8);
  const materialEmissor = new THREE.MeshStandardMaterial({
    color: '#3a5b68',
    roughness: 0.42,
    metalness: 0.2,
  });
  const emissores = new THREE.InstancedMesh(geoEmissor, materialEmissor, totalEmissores);
  emissores.name = 'gotejamento-emissores';
  let indiceEmissor = 0;
  for (let i = 0; i < linhas.length; i += 1) {
    for (let j = 0; j < zEmissores.length; j += 1) {
      dummy.position.set(linhas[i], yLinha, zEmissores[j]);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      emissores.setMatrixAt(indiceEmissor, dummy.matrix);
      indiceEmissor += 1;
    }
  }
  emissores.instanceMatrix.needsUpdate = true;
  emissores.computeBoundingSphere();
  root.add(emissores);

  // ------------------------------------------------------------ coletor e cabeça
  root.add(
    cilindroEntre(
      new THREE.Vector3(-11.25, yLinha + 0.01, zInicio),
      new THREE.Vector3(10.55, yLinha + 0.01, zInicio),
      0.06,
      MATERIAIS.plasticoAzul,
      { lados: 8, sombra: true },
    ),
  );
  // conexões de cada linha ao coletor
  for (const x of linhas) {
    root.add(
      cilindroEntre(
        new THREE.Vector3(x, yLinha - 0.02, zInicio),
        new THREE.Vector3(x, yLinha + 0.1, zInicio + 0.05),
        0.03,
        MATERIAIS.ferro,
      ),
    );
  }

  const cabeca = new THREE.Group();
  cabeca.name = 'gotejamento-cabeca';
  cabeca.position.set(-11.95, 0, zInicio);

  const laje = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 2.2), MATERIAIS.concreto);
  laje.position.y = 0.06;
  laje.receiveShadow = true;
  laje.castShadow = true;
  cabeca.add(laje);

  // filtro de disco (cilindro azul com abraçadeiras)
  const filtro = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.72, 18), MATERIAIS.plasticoAzul);
  filtro.position.set(-0.08, 0.55, 0.55);
  filtro.castShadow = true;
  cabeca.add(filtro);
  for (const yy of [0.24, 0.86]) {
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.09, 18), MATERIAIS.plasticoPreto);
    tampa.position.set(-0.08, yy, 0.55);
    cabeca.add(tampa);
  }
  for (const yy of [0.42, 0.55, 0.68]) {
    const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.016, 6, 20), MATERIAIS.acoClaro);
    cinta.rotation.x = Math.PI / 2;
    cinta.position.set(-0.08, yy, 0.55);
    cabeca.add(cinta);
  }

  // segundo filtro menor (tela)
  const filtroTela = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 14), MATERIAIS.aco);
  filtroTela.position.set(-0.22, 0.42, -0.35);
  filtroTela.castShadow = true;
  cabeca.add(filtroTela);
  const topoTela = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 14), MATERIAIS.ferro);
  topoTela.position.set(-0.22, 0.7, -0.35);
  cabeca.add(topoTela);

  // tanque de fertirrigação branco com tampa azul
  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.56, 18), MATERIAIS.tanqueBranco);
  tanque.position.set(0.02, 0.4, -0.68);
  tanque.castShadow = true;
  cabeca.add(tanque);
  const tampaTanque = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.07, 18), MATERIAIS.plasticoAzul);
  tampaTanque.position.set(0.02, 0.71, -0.68);
  cabeca.add(tampaTanque);
  const pescante = cilindroEntre(
    new THREE.Vector3(0.02, 0.28, -0.45),
    new THREE.Vector3(0.02, 0.28, -0.68),
    0.012,
    MATERIAIS.plasticoPreto,
  );
  cabeca.add(pescante);
  // injetor Venturi (tubo fino em paralelo ao coletor)
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.22, 0.78, -0.35),
      new THREE.Vector3(-0.22, 0.78, 0.55),
      0.022,
      MATERIAIS.latao,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.22, 0.78, -0.35),
      new THREE.Vector3(-0.22, 0.28, -0.42),
      0.012,
      MATERIAIS.plasticoPreto,
    ),
  );

  // tubulação de saída até o coletor e de entrada
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.08, 0.22, 0.55),
      new THREE.Vector3(-0.08, 0.13, 0.55),
      0.045,
      MATERIAIS.aco,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.08, 0.13, 0.55),
      new THREE.Vector3(0.62, 0.13, 0.55),
      0.045,
      MATERIAIS.aco,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(0.62, 0.13, 0.55),
      new THREE.Vector3(0.62, yLinha + 0.02, 0),
      0.045,
      MATERIAIS.aco,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.08, 0.2, 0.55),
      new THREE.Vector3(-0.08, 0.2, -0.35),
      0.04,
      MATERIAIS.aco,
    ),
  );

  // manômetro
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(0.28, 0.13, 0.32),
      new THREE.Vector3(0.28, 0.95, 0.32),
      0.026,
      MATERIAIS.aco,
    ),
  );
  const mostrador = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 18), MATERIAIS.acoEscuro);
  mostrador.rotation.x = Math.PI / 2;
  mostrador.position.set(0.28, 1.02, 0.32);
  cabeca.add(mostrador);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.098, 18), new THREE.MeshBasicMaterial({ color: '#f6f2e6' }));
  face.position.set(0.28, 1.02, 0.348);
  cabeca.add(face);
  const agulha = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.08, 0.004), new THREE.MeshBasicMaterial({ color: '#b44636' }));
  agulha.position.set(0.3, 1.055, 0.353);
  agulha.rotation.z = -0.6;
  cabeca.add(agulha);
  // registro vermelho no coletor
  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 6, 16), MATERIAIS.vermelho);
  volante.rotation.x = Math.PI / 2;
  volante.position.set(0.28, 0.34, 0.32);
  cabeca.add(volante);

  root.add(cabeca);

  // ------------------------------------------------------ bulbos úmidos (instâncias)
  const geoBulbo = new THREE.CircleGeometry(1, 18);
  geoBulbo.rotateX(-Math.PI / 2);
  const materialBulbo = criarMaterialDiscoUmido(0.66);
  const bulbos = new THREE.InstancedMesh(geoBulbo, materialBulbo, totalEmissores);
  bulbos.name = 'gotejamento-bulbos';
  bulbos.renderOrder = 3;
  bulbos.frustumCulled = false;
  bulbos.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const infoBulbos = [];
  let idxB = 0;
  for (let i = 0; i < linhas.length; i += 1) {
    for (let j = 0; j < zEmissores.length; j += 1) {
      infoBulbos.push({
        x: linhas[i],
        z: zEmissores[j],
        delay: i * 0.28 + ((zEmissores[j] + 10) / 20) * 1.8,
      });
      dummy.position.set(linhas[i], topoLombada + 0.01, zEmissores[j]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.0001, 1, 0.0001);
      dummy.updateMatrix();
      bulbos.setMatrixAt(idxB, dummy.matrix);
      idxB += 1;
    }
  }
  bulbos.instanceMatrix.needsUpdate = true;
  root.add(bulbos);

  // ------------------------------------------------------------------ gotas
  const pontos = new AguaPontos(1100, { cor: '#e6f7ff', tamanho: 0.1 });
  root.add(pontos.pontos);

  const gotas = [];
  for (let i = 0; i < linhas.length; i += 1) {
    for (let j = 0; j < zEmissores.length; j += 1) {
      if ((i + j) % 2 !== 0) continue;
      gotas.push({
        x: linhas[i],
        z: zEmissores[j],
        periodo: 0.85 + rng() * 0.6,
        fase: rng(),
        glint: 0.5 + rng() * 0.5,
      });
    }
  }

  const _matriz = new THREE.Matrix4();
  const _dummy = new THREE.Object3D();

  function atualizar(_valores, _resultado, tempo) {
    // crescimento dos bulbos ao longo do tempo de simulação
    let mudou = false;
    for (let k = 0; k < infoBulbos.length; k += 1) {
      const b = infoBulbos[k];
      const p = limitar((tempo - b.delay) / 11, 0, 1);
      const suave = 1 - Math.pow(1 - p, 2);
      const sx = p > 0 ? 0.3 * suave : 0.0001;
      const sz = p > 0 ? 0.62 * suave : 0.0001;
      _dummy.position.set(b.x, topoLombada + 0.01, b.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(sx, 1, sz);
      _dummy.updateMatrix();
      bulbos.setMatrixAt(k, _dummy.matrix);
    }
    bulbos.instanceMatrix.needsUpdate = true;
    mudou = true;

    pontos.iniciar();
    pontos.definirEscala(renderer?.domElement?.clientHeight || 720, 42);

    for (const g of gotas) {
      const ciclo = (tempo / g.periodo + g.fase) % 1;
      // gota caindo do gotejador até o bulbo (0,12 → 0,06 m)
      if (ciclo < 0.45) {
        const tt = ciclo / 0.45;
        pontos.adicionar(
          g.x,
          yLinha - 0.04 - tt * 0.17,
          g.z + 0.03,
          0.9 * (1 - tt * 0.35),
          0.085 + tt * 0.035,
        );
      }
      // brilho no bocal do gotejador
      const brilho = 0.28 + 0.34 * g.glint * (0.5 + 0.5 * Math.sin(tempo * 3.2 + g.fase * 12));
      pontos.adicionar(g.x, yLinha + 0.005, g.z, brilho, 0.07);
    }

    pontos.finalizar();
    return mudou;
  }

  return { root, atualizar, nome: 'gotejamento' };
}
