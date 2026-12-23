// Aspersão convencional: linha principal na borda, quatro laterais com
// aspersores de impacto sobre hastes, jatos giratórios e círculos molhados
// sobrepostos. Uma motobomba com manômetro e registro alimenta a malha.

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
const ORDEM_ATIVACAO = [5, 6, 9, 10, 1, 2, 13, 14, 4, 7, 8, 11, 0, 3, 12, 15];
const ALTURA_BICO = 1.36;
const ALCANCE_JATO = 3.0;
const TEMPO_VOO = 0.86;

export function criarAspersao({ info, renderer }) {
  const root = new THREE.Group();
  root.name = 'sistema-aspersao';

  const linhas = info?.linhasX || [-8.1, -2.7, 2.7, 8.1];
  const xs = [linhas[2] ?? -8.1, linhas[8] ?? -2.7, linhas[14] ?? 2.7, linhas[20] ?? 8.1];
  const zMain = 10.35;

  // ------------------------------------------------------------ tubulações
  const yPipe = 0.1;
  root.add(
    cilindroEntre(
      new THREE.Vector3(xs[0] - 0.9, yPipe + 0.02, zMain),
      new THREE.Vector3(10.85, yPipe + 0.02, zMain),
      0.075,
      MATERIAIS.aco,
      { lados: 10, sombra: true },
    ),
  );

  for (const x of xs) {
    // curva de ligação com a principal
    const curva = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 6, 10, Math.PI / 2), MATERIAIS.aco);
    curva.position.set(x, yPipe + 0.02, zMain - 0.18);
    curva.rotation.y = Math.PI / 2;
    root.add(curva);
    root.add(
      cilindroEntre(
        new THREE.Vector3(x, yPipe, zMain),
        new THREE.Vector3(x, yPipe, -9.6),
        0.052,
        MATERIAIS.acoClaro,
        { lados: 8, sombra: true },
      ),
    );
    // tampão no fim da lateral
    const tampao = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 8), MATERIAIS.ferro);
    tampao.rotation.x = Math.PI / 2;
    tampao.position.set(x, yPipe, -9.66);
    root.add(tampao);
  }

  // ----------------------------------------------------- motobomba e registro
  const bomba = new THREE.Group();
  bomba.name = 'aspersao-motobomba';
  bomba.position.set(10.85, 0, zMain);

  const laje = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.15), MATERIAIS.concreto);
  laje.position.set(-0.4, 0.06, 0);
  laje.receiveShadow = true;
  laje.castShadow = true;
  bomba.add(laje);

  const voluta = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.42, 16), MATERIAIS.plasticoAzul);
  voluta.rotation.z = Math.PI / 2;
  voluta.position.set(-0.65, 0.42, 0);
  voluta.castShadow = true;
  bomba.add(voluta);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.62, 14), MATERIAIS.ferro);
  motor.rotation.z = Math.PI / 2;
  motor.position.set(-0.08, 0.42, 0);
  motor.castShadow = true;
  bomba.add(motor);
  for (let i = 0; i < 4; i += 1) {
    const aleta = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 5, 14), MATERIAIS.acoEscuro);
    aleta.rotation.y = Math.PI / 2;
    aleta.position.set(-0.26 + i * 0.12, 0.42, 0);
    bomba.add(aleta);
  }
  const caixaMotor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), MATERIAIS.amarelo);
  caixaMotor.position.set(-0.08, 0.64, 0);
  bomba.add(caixaMotor);

  // saída vertical, manômetro e registro
  bomba.add(
    cilindroEntre(
      new THREE.Vector3(-0.65, 0.5, 0),
      new THREE.Vector3(-0.65, 1.18, 0),
      0.052,
      MATERIAIS.aco,
      { lados: 8, sombra: true },
    ),
  );
  bomba.add(
    cilindroEntre(
      new THREE.Vector3(-0.65, 1.1, 0),
      new THREE.Vector3(-0.65, 1.1, -0.42),
      0.052,
      MATERIAIS.aco,
    ),
  );
  bomba.add(
    cilindroEntre(
      new THREE.Vector3(-0.65, 1.1, -0.42),
      new THREE.Vector3(-0.65, 0.14, -0.42),
      0.052,
      MATERIAIS.aco,
    ),
  );
  // registro (volante vermelho)
  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 16), MATERIAIS.vermelho);
  volante.rotation.x = Math.PI / 2;
  volante.position.set(-0.65, 1.02, 0.26);
  bomba.add(volante);
  bomba.add(
    cilindroEntre(
      new THREE.Vector3(-0.65, 1.02, 0.08),
      new THREE.Vector3(-0.65, 1.02, 0.3),
      0.022,
      MATERIAIS.acoEscuro,
    ),
  );
  // manômetro
  const mostrador = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 18), MATERIAIS.acoEscuro);
  mostrador.rotation.x = Math.PI / 2;
  mostrador.position.set(-0.32, 1.2, 0.22);
  bomba.add(mostrador);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.102, 18), new THREE.MeshBasicMaterial({ color: '#f6f2e6' }));
  face.position.set(-0.32, 1.2, 0.249);
  bomba.add(face);
  const agulha = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.004), new THREE.MeshBasicMaterial({ color: '#b44636' }));
  agulha.position.set(-0.3, 1.235, 0.254);
  agulha.rotation.z = -0.7;
  bomba.add(agulha);
  const haste = cilindroEntre(
    new THREE.Vector3(-0.32, 1.05, 0.24),
    new THREE.Vector3(-0.32, 1.09, 0.24),
    0.018,
    MATERIAIS.acoEscuro,
  );
  bomba.add(haste);
  root.add(bomba);

  // ---------------------------------------------------------- aspersores
  const cabecas = [];
  const discos = [];
  const materialDisco = criarMaterialDiscoUmido(0.66);
  const geoDisco = new THREE.CircleGeometry(1, 48);
  geoDisco.rotateX(-Math.PI / 2);

  const geoCorpo = new THREE.CylinderGeometry(0.062, 0.075, 0.16, 10);
  const geoBocal = new THREE.CylinderGeometry(0.028, 0.04, 0.15, 8);
  const geoHaste = new THREE.CylinderGeometry(0.034, 0.04, 1.3, 8);

  let indice = 0;
  for (let iz = 0; iz < 4; iz += 1) {
    for (let ix = 0; ix < 4; ix += 1) {
      const x = xs[ix];
      const z = Z_GRID[iz];
      const head = { x, z, indice, cabeca: null, jato: null, ativo: false, dir: indice % 2 === 0 ? 1 : -1, periodo: 5.4 + (indice % 5) * 0.55, fase: indice * 1.31 };

      // haste (riser) e colar
      const haste = new THREE.Mesh(geoHaste, MATERIAIS.acoClaro);
      haste.position.set(x, 0.72, z);
      haste.castShadow = true;
      root.add(haste);
      const colar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.13, 8), MATERIAIS.acoEscuro);
      colar.position.set(x, 0.16, z);
      root.add(colar);

      // cabeça de impacto
      const cabeca = new THREE.Group();
      cabeca.position.set(x, ALTURA_BICO, z);
      const corpo = new THREE.Mesh(geoCorpo, MATERIAIS.plasticoPreto);
      corpo.castShadow = true;
      cabeca.add(corpo);
      const bocal = new THREE.Mesh(geoBocal, MATERIAIS.latao);
      bocal.rotation.z = -Math.PI / 2;
      bocal.position.set(0.1, 0.02, 0);
      cabeca.add(bocal);
      // braço oscilante de impacto
      cabeca.add(
        cilindroEntre(
          new THREE.Vector3(0.06, 0.05, 0.06),
          new THREE.Vector3(0.26, -0.02, 0.1),
          0.016,
          MATERIAIS.aco,
        ),
      );
      const martelo = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), MATERIAIS.acoEscuro);
      martelo.position.set(0.27, -0.03, 0.11);
      cabeca.add(martelo);
      const mola = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 6), MATERIAIS.ferro);
      mola.rotation.z = Math.PI / 2;
      mola.position.set(0.03, 0.08, 0.08);
      cabeca.add(mola);

      // jato translúcido (curva local +x)
      const curva = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0.19, 0.02, 0),
        new THREE.Vector3(1.35, 0.66, 0),
        new THREE.Vector3(ALCANCE_JATO, 0.26 - ALTURA_BICO, 0),
      );
      const jato = criarTuboJato(curva, { raio: 0.042, opacidade: 0.46 });
      jato.visible = false;
      cabeca.add(jato);
      root.add(cabeca);

      // disco de solo molhado
      const disco = new THREE.Mesh(geoDisco, materialDisco);
      disco.position.set(x, 0.086, z);
      disco.renderOrder = 3;
      disco.visible = false;
      root.add(disco);

      head.cabeca = cabeca;
      head.jato = jato;
      head.disco = disco;
      head.delay = indice * 0.16;
      cabecas.push(head);
      discos.push(disco);
      indice += 1;
    }
  }

  // ordina as cabeças pela ordem de ativação (centro → bordas)
  const cabecasPorOrdem = ORDEM_ATIVACAO.map((i) => cabecas[i]);

  const pontos = new AguaPontos(1800, { cor: '#e6f7ff', tamanho: 0.13 });
  root.add(pontos.pontos);

  function atualizar(valores, _resultado, tempo) {
    const q = valores.vazaoAspersor;
    const N = valores.numeroAspersores;
    const nAtivos = limitar(Math.round((N / 30) * 16), 4, 16);
    const escalaVazao = limitar(Math.sqrt(q / 2.7), 0.72, 1.28);
    const raioDisco = 2.95 * escalaVazao;
    const raioJato = ALCANCE_JATO * escalaVazao;

    for (let i = 0; i < cabecas.length; i += 1) {
      const head = cabecas[i];
      const posicaoOrdem = ORDEM_ATIVACAO.indexOf(i);
      head.ativo = posicaoOrdem < nAtivos;
      head.jato.visible = head.ativo;
      head.jato.scale.set(escalaVazao, 1, escalaVazao);
      head.disco.visible = head.ativo;

      if (head.ativo) {
        const progresso = limitar((tempo - head.delay) / 14, 0, 1);
        const suave = 1 - Math.pow(1 - progresso, 3);
        const escala = Math.max(0.001, raioDisco * (0.05 + 0.95 * suave));
        head.disco.scale.setScalar(escala);
        head.cabeca.rotation.y = head.dir * (Math.PI * 2 * tempo) / head.periodo + head.fase;
      } else {
        head.disco.scale.setScalar(0.001);
      }
    }

    pontos.iniciar();
    pontos.definirEscala(renderer?.domElement?.clientHeight || 720, 42);

    const ciclo = 0.9;
    const fluxo = 3;
    const passos = 5;
    const y0 = ALTURA_BICO + 0.02;
    const yFim = 0.27;
    const v0 = (yFim - y0 + 4.905 * TEMPO_VOO * TEMPO_VOO) / TEMPO_VOO;
    const vh = raioJato / TEMPO_VOO;

    for (const head of cabecas) {
      if (!head.ativo) continue;
      const velAngular = (head.dir * Math.PI * 2) / head.periodo;
      for (let s = 0; s < fluxo; s += 1) {
        const base = (tempo + (s / fluxo) * ciclo) % ciclo;
        for (let k = 0; k < passos; k += 1) {
          const idade = base + (k / passos) * (TEMPO_VOO / 1.05);
          if (idade > TEMPO_VOO) continue;
          const thetaEmissao = velAngular * (tempo - idade) + head.fase;
          const px = head.x + 0.19 * Math.cos(thetaEmissao);
          const pz = head.z - 0.19 * Math.sin(thetaEmissao);
          const x = px + Math.cos(thetaEmissao) * vh * idade;
          const z = pz - Math.sin(thetaEmissao) * vh * idade;
          const y = y0 + v0 * idade - 4.905 * idade * idade;
          const alpha = 0.92 * (1 - (idade / TEMPO_VOO) * 0.6);
          pontos.adicionar(x, y, z, alpha, 0.115 + 0.065 * (idade / TEMPO_VOO));
        }
      }
    }

    pontos.finalizar();
  }

  return { root, atualizar, nome: 'aspersao' };
}
