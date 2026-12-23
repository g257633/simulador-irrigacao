// Microaspersão: linhas laterais pretas ao longo de quatro fileiras, hastes com
// microemissores junto às plantas, microtubos, pequenos jatos giratórios e
// discos molhados separados ao redor de cada emissor. Cabeça de filtragem
// compacta na borda do talhão.

import * as THREE from 'three';
import {
  MATERIAIS,
  AguaPontos,
  cilindroEntre,
  criarTuboJato,
  criarMaterialDiscoUmido,
  limitar,
} from './comum.js';

const Z_GRID = [-8.25, -2.75, 2.75, 8.25];
const ALTURA_EMISSOR = 0.84;
const ALCANCE_JATO = 1.78;
const TEMPO_VOO = 0.5;

export function criarMicroaspersao({ info, renderer }) {
  const root = new THREE.Group();
  root.name = 'sistema-microaspersao';

  const linhas = info?.linhasX || [-8.1, -2.7, 2.7, 8.1];
  const xs = [linhas[2] ?? -8.1, linhas[8] ?? -2.7, linhas[14] ?? 2.7, linhas[20] ?? 8.1];
  const topoLombada = info?.topoLombada ?? 0.075;
  const yLinha = topoLombada + 0.022;
  const zInicio = -10.85;
  const zFim = 10.55;

  // ------------------------------------------------------------ laterais
  for (const x of xs) {
    root.add(
      cilindroEntre(
        new THREE.Vector3(x, yLinha, zInicio),
        new THREE.Vector3(x, yLinha, zFim),
        0.022,
        MATERIAIS.plasticoPreto,
        { lados: 6, sombra: true },
      ),
    );
    const tampao = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 8), MATERIAIS.ferro);
    tampao.rotation.x = Math.PI / 2;
    tampao.position.set(x, yLinha, zFim + 0.03);
    root.add(tampao);
  }
  root.add(
    cilindroEntre(
      new THREE.Vector3(-11.25, yLinha + 0.01, zInicio),
      new THREE.Vector3(10.4, yLinha + 0.01, zInicio),
      0.055,
      MATERIAIS.plasticoAzul,
      { lados: 8, sombra: true },
    ),
  );
  for (const x of xs) {
    root.add(
      cilindroEntre(
        new THREE.Vector3(x, yLinha - 0.01, zInicio),
        new THREE.Vector3(x, yLinha + 0.09, zInicio + 0.05),
        0.028,
        MATERIAIS.ferro,
      ),
    );
  }

  // ------------------------------------------------------ cabeça compacta
  const cabeca = new THREE.Group();
  cabeca.name = 'microaspersao-cabeca';
  cabeca.position.set(-11.95, 0, zInicio);

  const laje = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 1.9), MATERIAIS.concreto);
  laje.position.y = 0.06;
  laje.receiveShadow = true;
  laje.castShadow = true;
  cabeca.add(laje);

  // filtro de disco menor
  const filtro = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.56, 16), MATERIAIS.plasticoAzul);
  filtro.position.set(-0.05, 0.46, 0.38);
  filtro.castShadow = true;
  cabeca.add(filtro);
  for (const yy of [0.2, 0.72]) {
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.075, 16), MATERIAIS.plasticoPreto);
    tampa.position.set(-0.05, yy, 0.38);
    cabeca.add(tampa);
  }
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.014, 6, 18), MATERIAIS.acoClaro);
  cinta.rotation.x = Math.PI / 2;
  cinta.position.set(-0.05, 0.46, 0.38);
  cabeca.add(cinta);

  // tanque de fertirrigação esguio
  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.5, 16), MATERIAIS.tanqueBranco);
  tanque.position.set(0.02, 0.37, -0.55);
  tanque.castShadow = true;
  cabeca.add(tanque);
  const tampaTanque = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.06, 16), MATERIAIS.plasticoAzul);
  tampaTanque.position.set(0.02, 0.65, -0.55);
  cabeca.add(tampaTanque);
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(0.02, 0.31, -0.35),
      new THREE.Vector3(0.02, 0.55, 0.38),
      0.011,
      MATERIAIS.plasticoPreto,
    ),
  );

  // saída para o coletor
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.05, 0.18, 0.38),
      new THREE.Vector3(-0.05, 0.12, 0.38),
      0.04,
      MATERIAIS.aco,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(-0.05, 0.12, 0.38),
      new THREE.Vector3(0.62, 0.12, 0.38),
      0.04,
      MATERIAIS.aco,
    ),
  );
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(0.62, 0.12, 0.38),
      new THREE.Vector3(0.62, yLinha + 0.02, 0),
      0.04,
      MATERIAIS.aco,
    ),
  );
  // manômetro pequeno
  cabeca.add(
    cilindroEntre(
      new THREE.Vector3(0.28, 0.12, 0.22),
      new THREE.Vector3(0.28, 0.82, 0.22),
      0.022,
      MATERIAIS.aco,
    ),
  );
  const mostrador = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.045, 16), MATERIAIS.acoEscuro);
  mostrador.rotation.x = Math.PI / 2;
  mostrador.position.set(0.28, 0.89, 0.22);
  cabeca.add(mostrador);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), new THREE.MeshBasicMaterial({ color: '#f6f2e6' }));
  face.position.set(0.28, 0.89, 0.245);
  cabeca.add(face);
  const agulha = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.07, 0.004), new THREE.MeshBasicMaterial({ color: '#b44636' }));
  agulha.position.set(0.3, 0.92, 0.25);
  agulha.rotation.z = -0.6;
  cabeca.add(agulha);
  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 16), MATERIAIS.vermelho);
  volante.rotation.x = Math.PI / 2;
  volante.position.set(0.28, 0.3, 0.22);
  cabeca.add(volante);

  root.add(cabeca);

  // ------------------------------------------------- emissores e discos
  const emissores = [];
  const geoStake = new THREE.CylinderGeometry(0.02, 0.028, 0.82, 7);
  const geoCorpo = new THREE.CylinderGeometry(0.05, 0.06, 0.13, 9);
  const geoTampa = new THREE.CylinderGeometry(0.045, 0.045, 0.035, 9);
  const geoDisco = new THREE.CircleGeometry(1, 48);
  geoDisco.rotateX(-Math.PI / 2);
  const materialDisco = criarMaterialDiscoUmido(0.66);

  const curvaJato = (yFimLocal) =>
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.07, 0.01, 0),
      new THREE.Vector3(0.95, 0.32, 0),
      new THREE.Vector3(ALCANCE_JATO, yFimLocal, 0),
    );

  let indice = 0;
  for (let ix = 0; ix < 4; ix += 1) {
    for (let iz = 0; iz < 4; iz += 1) {
      const x = xs[ix];
      const z = Z_GRID[iz];
      const emissor = {
        x,
        z,
        indice,
        rotor: null,
        discos: null,
        jatos: [],
        dir: indice % 2 === 0 ? 1 : -1,
        periodo: 3.2 + (indice % 4) * 0.45,
        fase: indice * 0.97,
        delay: indice * 0.2,
      };

      const estaca = new THREE.Mesh(geoStake, MATERIAIS.ferro);
      estaca.position.set(x, 0.42, z);
      estaca.castShadow = true;
      root.add(estaca);
      // microtube ao lado da estaca
      root.add(
        cilindroEntre(
          new THREE.Vector3(x + 0.045, yLinha, z + 0.02),
          new THREE.Vector3(x + 0.045, 0.76, z + 0.02),
          0.012,
          MATERIAIS.plasticoPreto,
        ),
      );

      const cabecaEm = new THREE.Group();
      cabecaEm.position.set(x, ALTURA_EMISSOR, z);
      const corpo = new THREE.Mesh(geoCorpo, MATERIAIS.plasticoPreto);
      corpo.castShadow = true;
      cabecaEm.add(corpo);
      const tampa = new THREE.Mesh(geoTampa, MATERIAIS.plasticoAzul);
      tampa.position.y = 0.075;
      cabecaEm.add(tampa);

      const rotor = new THREE.Group();
      const jatos = [];
      for (let k = 0; k < 3; k += 1) {
        const angulo = (k * Math.PI * 2) / 3;
        const jato = criarTuboJato(curvaJato(0.23 - ALTURA_EMISSOR), { raio: 0.032, opacidade: 0.44 });
        jato.rotation.y = angulo;
        rotor.add(jato);
        jatos.push(jato);
        const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.06, 6), MATERIAIS.plasticoAzul);
        bico.rotation.z = Math.PI / 2;
        bico.position.set(0.075 * Math.cos(angulo), 0.01, -0.075 * Math.sin(angulo));
        bico.rotation.y = angulo;
        rotor.add(bico);
      }
      cabecaEm.add(rotor);
      root.add(cabecaEm);

      const disco = new THREE.Mesh(geoDisco, materialDisco);
      disco.position.set(x, topoLombada + 0.012, z);
      disco.renderOrder = 3;
      root.add(disco);

      emissor.rotor = rotor;
      emissor.discos = disco;
      emissor.jatos = jatos;
      emissores.push(emissor);
      indice += 1;
    }
  }

  const pontos = new AguaPontos(1600, { cor: '#e6f7ff', tamanho: 0.1 });
  root.add(pontos.pontos);

  function atualizar(valores, _resultado, tempo) {
    const qe = valores.vazaoEmissor;
    const escalaVazao = limitar(Math.sqrt(qe / 70), 0.78, 1.26);
    const raioDisco = 2.25 * escalaVazao;
    const raioJato = ALCANCE_JATO * escalaVazao;

    for (const emissor of emissores) {
      const progresso = limitar((tempo - emissor.delay) / 12, 0, 1);
      const suave = 1 - Math.pow(1 - progresso, 3);
      const escala = Math.max(0.001, raioDisco * (0.05 + 0.95 * suave));
      emissor.discos.scale.setScalar(escala);
      emissor.rotor.rotation.y =
        emissor.dir * (Math.PI * 2 * tempo) / emissor.periodo + emissor.fase;
      emissor.rotor.scale.set(escalaVazao, 1, escalaVazao);
    }

    pontos.iniciar();
    pontos.definirEscala(renderer?.domElement?.clientHeight || 720, 42);

    const ciclo = 0.62;
    const fluxos = 3;
    const passos = 4;
    const y0 = ALTURA_EMISSOR + 0.03;
    const yFim = 0.24;
    const v0 = (yFim - y0 + 4.905 * TEMPO_VOO * TEMPO_VOO) / TEMPO_VOO;
    const vh = raioJato / TEMPO_VOO;

    for (const emissor of emissores) {
      const velAngular = (emissor.dir * Math.PI * 2) / emissor.periodo;
      for (let fluxo = 0; fluxo < fluxos; fluxo += 1) {
        const base = (tempo + (fluxo / fluxos) * ciclo) % ciclo;
        for (let k = 0; k < passos; k += 1) {
          const idade = base + (k / passos) * (TEMPO_VOO / 1.1);
          if (idade > TEMPO_VOO) continue;
          const rotBase = velAngular * (tempo - idade) + emissor.fase;
          for (let bico = 0; bico < 3; bico += 1) {
            const angulo = rotBase + (bico * Math.PI * 2) / 3;
            const r = 0.08 + vh * idade;
            const x = emissor.x + Math.cos(angulo) * r;
            const z = emissor.z - Math.sin(angulo) * r;
            const y = y0 + v0 * idade - 4.905 * idade * idade;
            const alpha = 0.8 * (1 - (idade / TEMPO_VOO) * 0.7);
            pontos.adicionar(x, y, z, alpha, 0.085 + 0.05 * (idade / TEMPO_VOO));
          }
        }
      }
    }

    pontos.finalizar();
  }

  return { root, atualizar, nome: 'microaspersao' };
}
