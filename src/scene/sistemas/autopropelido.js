// Autopropelido com carretel enrolador: carretel grande com mangueira, chassi
// de duas rodas, turbina, engate e hidrante; carrinho de duas rodas com canhão
// único que se desloca pela faixa, com mangueira encurtando e faixa molhada
// crescendo atrás. Ao fim da passada, o conjunto reposiciona para a próxima
// (a simulação repete a mesma faixa, em ciclo).

import * as THREE from 'three';
import {
  MATERIAIS,
  AguaPontos,
  GEO_CILINDRO_10,
  cilindroEntre,
  posicionarCilindro,
  criarTuboJato,
  limitar,
} from './comum.js';

const LANE_X = 0.45;
const Z_REEL = -11.9;
const Z_START = 8.8;
const Z_END = -8.4;
const Z_MID = (Z_START + Z_END) / 2;
const STRIP_LEN = Z_START - Z_END;
const RAIO_RODA_CARRINHO = 0.42;
const RAIO_TAMBOR = 0.6;
const ALTURA_CANHAO = 1.1;
const ALCANCE_JET = 2.7;
const TEMPO_VOO = 0.65;

function criarRodaX(raio, largura) {
  const roda = new THREE.Group();
  const pneu = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, largura, 18), MATERIAIS.borracha);
  pneu.rotation.z = Math.PI / 2;
  pneu.castShadow = true;
  const aro = new THREE.Mesh(
    new THREE.CylinderGeometry(raio * 0.58, raio * 0.58, largura * 1.04, 14),
    MATERIAIS.acoClaro,
  );
  aro.rotation.z = Math.PI / 2;
  const cubo = new THREE.Mesh(
    new THREE.CylinderGeometry(raio * 0.18, raio * 0.18, largura * 1.25, 10),
    MATERIAIS.amarelo,
  );
  cubo.rotation.z = Math.PI / 2;
  roda.add(pneu, aro, cubo);
  return roda;
}

export function criarAutopropelido({ renderer }) {
  const root = new THREE.Group();
  root.name = 'sistema-autopropelido';

  // ------------------------------------------------------------- carretel
  const carretel = new THREE.Group();
  carretel.name = 'autopropelido-carretel';
  carretel.position.set(LANE_X, 0, Z_REEL);
  root.add(carretel);

  // chassi
  const chassi = new THREE.Group();
  carretel.add(chassi);
  for (const sx of [-0.72, 0.72]) {
    const viga = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 1.5), MATERIAIS.ferro);
    viga.position.set(sx, 0.62, 0);
    viga.castShadow = true;
    chassi.add(viga);
  }
  for (const sz of [-0.64, 0.64]) {
    const travessa = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.1), MATERIAIS.ferro);
    travessa.position.set(0, 0.62, sz);
    travessa.castShadow = true;
    chassi.add(travessa);
  }
  // apoio do eixo e lança de engate
  for (const sx of [-0.78, 0.78]) {
    const apoio = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.26), MATERIAIS.acoEscuro);
    apoio.position.set(sx, 0.86, 0);
    chassi.add(apoio);
  }
  chassi.add(
    cilindroEntre(
      new THREE.Vector3(-0.76, 0.56, 0.66),
      new THREE.Vector3(0, 0.45, 1.02),
      0.05,
      MATERIAIS.ferro,
      { lados: 8 },
    ),
  );
  chassi.add(
    cilindroEntre(
      new THREE.Vector3(0.76, 0.56, 0.66),
      new THREE.Vector3(0, 0.45, 1.02),
      0.05,
      MATERIAIS.ferro,
      { lados: 8 },
    ),
  );
  const engate = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 6, 14), MATERIAIS.ferro);
  engate.rotation.x = Math.PI / 2;
  engate.position.set(0, 0.45, 1.08);
  chassi.add(engate);
  // pé de apoio
  chassi.add(
    cilindroEntre(
      new THREE.Vector3(0.55, 0.55, -0.55),
      new THREE.Vector3(0.55, 0.07, -0.55),
      0.035,
      MATERIAIS.acoEscuro,
    ),
  );

  // rodas do carretel
  for (const sx of [-1.0, 1.0]) {
    const roda = criarRodaX(0.52, 0.26);
    roda.position.set(sx, 0.52, -0.04);
    chassi.add(roda);
  }
  // eixo do tambor
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.85, 10), MATERIAIS.aco);
  eixo.rotation.z = Math.PI / 2;
  eixo.position.set(0, 1.17, 0);
  chassi.add(eixo);

  // tambor giratório
  const tambor = new THREE.Group();
  tambor.name = 'autopropelido-tambor';
  tambor.position.set(0, 1.17, 0);
  carretel.add(tambor);
  const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.26, 26), MATERIAIS.mangueira);
  rolo.rotation.z = Math.PI / 2;
  rolo.castShadow = true;
  tambor.add(rolo);
  for (const sx of [-0.68, 0.68]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.07, 28), MATERIAIS.aco);
    flange.rotation.z = Math.PI / 2;
    flange.position.x = sx;
    flange.castShadow = true;
    tambor.add(flange);
  }
  for (const sx of [-0.42, -0.14, 0.14, 0.42]) {
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.034, 5, 22), MATERIAIS.plasticoPreto);
    anel.rotation.y = Math.PI / 2;
    anel.position.x = sx;
    tambor.add(anel);
  }
  // faixa azul e marca no flange para a rotação ficar visível
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.09), MATERIAIS.plasticoAzul);
  faixa.position.set(0, 0.585, 0);
  tambor.add(faixa);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.14), MATERIAIS.amarelo);
  marca.position.set(0.725, 0.5, 0);
  tambor.add(marca);

  // turbina, caixa de comando e tubulações
  const turbina = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.42), MATERIAIS.tinta);
  turbina.position.set(0.86, 0.95, 0.52);
  turbina.castShadow = true;
  carretel.add(turbina);
  const tampaTurbina = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 12), MATERIAIS.amarelo);
  tampaTurbina.rotation.x = Math.PI / 2;
  tampaTurbina.position.set(0.86, 0.95, 0.52);
  carretel.add(tampaTurbina);
  const painel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.12), MATERIAIS.tanqueBranco);
  painel.position.set(-0.68, 1.3, 0.72);
  painel.castShadow = true;
  carretel.add(painel);
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-0.68, 0.66, 0.72),
      new THREE.Vector3(-0.68, 1.2, 0.72),
      0.03,
      MATERIAIS.acoEscuro,
    ),
  );
  // tubulação de alimentação do carretel
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-0.38, 0.1, 0.78),
      new THREE.Vector3(-0.38, 1.17, 0.78),
      0.05,
      MATERIAIS.aco,
      { lados: 8 },
    ),
  );
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-0.38, 1.17, 0.78),
      new THREE.Vector3(-0.38, 1.17, 0.5),
      0.05,
      MATERIAIS.aco,
      { lados: 8 },
    ),
  );

  // hidrante ao lado do carretel
  const blocoHidrante = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.55), MATERIAIS.concreto);
  blocoHidrante.position.set(-1.35, 0.06, 0.66);
  blocoHidrante.receiveShadow = true;
  carretel.add(blocoHidrante);
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-1.35, 0.12, 0.66),
      new THREE.Vector3(-1.35, 0.72, 0.66),
      0.075,
      MATERIAIS.plasticoAzul,
      { lados: 10, sombra: true },
    ),
  );
  const volanteHidrante = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 6, 16), MATERIAIS.vermelho);
  volanteHidrante.position.set(-1.35, 0.82, 0.66);
  volanteHidrante.rotation.x = Math.PI / 2;
  carretel.add(volanteHidrante);
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-1.35, 0.72, 0.66),
      new THREE.Vector3(-0.38, 0.72, 0.66),
      0.055,
      MATERIAIS.plasticoAzul,
      { lados: 8 },
    ),
  );
  carretel.add(
    cilindroEntre(
      new THREE.Vector3(-0.38, 0.72, 0.66),
      new THREE.Vector3(-0.38, 1.17, 0.78),
      0.05,
      MATERIAIS.aco,
    ),
  );

  // ------------------------------------------------------------- carrinho
  const carrinho = new THREE.Group();
  carrinho.name = 'autopropelido-carrinho';
  root.add(carrinho);

  const rodasCarrinho = [];
  for (const sx of [-0.6, 0.6]) {
    const roda = criarRodaX(RAIO_RODA_CARRINHO, 0.16);
    roda.position.set(sx, RAIO_RODA_CARRINHO, 0);
    carrinho.add(roda);
    rodasCarrinho.push(roda);
  }
  const eixoCarrinho = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8), MATERIAIS.acoEscuro);
  eixoCarrinho.rotation.z = Math.PI / 2;
  eixoCarrinho.position.y = RAIO_RODA_CARRINHO;
  carrinho.add(eixoCarrinho);
  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.58), MATERIAIS.aco);
  plataforma.position.set(0, 0.62, 0);
  plataforma.castShadow = true;
  carrinho.add(plataforma);
  // suporte e tubo de subida até o canhão
  carrinho.add(
    cilindroEntre(
      new THREE.Vector3(0, 0.62, -0.2),
      new THREE.Vector3(0, ALTURA_CANHAO, 0),
      0.05,
      MATERIAIS.aco,
      { lados: 8, sombra: true },
    ),
  );
  carrinho.add(
    cilindroEntre(
      new THREE.Vector3(-0.34, 0.68, -0.34),
      new THREE.Vector3(0, 0.68, -0.2),
      0.04,
      MATERIAIS.aco,
    ),
  );
  // conexão da mangueira no carrinho
  const conexao = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 10), MATERIAIS.acoEscuro);
  conexao.rotation.x = Math.PI / 2;
  conexao.position.set(-0.34, 0.68, -0.44);
  carrinho.add(conexao);

  // canhão giratório
  const canhao = new THREE.Group();
  canhao.position.set(0, ALTURA_CANHAO, 0);
  carrinho.add(canhao);
  const suporte = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.24), MATERIAIS.acoEscuro);
  suporte.position.set(0, -0.06, 0);
  canhao.add(suporte);

  const canhaoPivot = new THREE.Group();
  canhaoPivot.rotation.z = 0.26; // leve inclinação para cima
  canhao.add(canhaoPivot);
  const corpoCanhao = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 14), MATERIAIS.acoEscuro);
  corpoCanhao.rotation.z = -Math.PI / 2;
  corpoCanhao.position.set(0.06, 0.02, 0);
  corpoCanhao.castShadow = true;
  canhaoPivot.add(corpoCanhao);
  const tuboCanhao = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.48, 14), MATERIAIS.latao);
  tuboCanhao.rotation.z = -Math.PI / 2;
  tuboCanhao.position.set(0.44, 0.02, 0);
  tuboCanhao.castShadow = true;
  canhaoPivot.add(tuboCanhao);
  const bocal = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.14, 14), MATERIAIS.aco);
  bocal.rotation.z = -Math.PI / 2;
  bocal.position.set(0.72, 0.02, 0);
  canhaoPivot.add(bocal);
  const caixaComando = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.2), MATERIAIS.plasticoAzul);
  caixaComando.position.set(0.12, 0.75, 0.32);
  caixaComando.castShadow = true;
  carrinho.add(caixaComando);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), MATERIAIS.aco);
  alca.position.set(0.02, 0.16, 0);
  alca.rotation.x = Math.PI / 2;
  canhao.add(alca);

  // jato curvo do canhão (local ao grupo que gira em y)
  const curvaJato = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.64, 0.2, 0),
    new THREE.Vector3(1.6, 0.82, 0),
    new THREE.Vector3(ALCANCE_JET, 0.22 - ALTURA_CANHAO, 0),
  );
  const jato = criarTuboJato(curvaJato, { raio: 0.055, opacidade: 0.46 });
  canhao.add(jato);

  // ------------------------------------------------- mangueira (cilindro dinâmico)
  const mangueira = new THREE.Mesh(GEO_CILINDRO_10, MATERIAIS.mangueira);
  mangueira.castShadow = true;
  mangueira.name = 'autopropelido-mangueira';
  root.add(mangueira);
  const _a = new THREE.Vector3();
  const _b = new THREE.Vector3();

  // ------------------------------------------------------ faixa molhada (shader)
  const materialFaixa = new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uCor: { value: new THREE.Color('#233539') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform vec3 uCor;
      varying vec2 vUv;
      void main() {
        if (uProgress <= 0.001) discard;
        float naFrente = 1.0 - smoothstep(uProgress - 0.012, uProgress + 0.01, vUv.y);
        float lateral = smoothstep(0.0, 0.05, vUv.x) * (1.0 - smoothstep(0.95, 1.0, vUv.x));
        float banda = 1.0 - smoothstep(0.0, 0.06, uProgress - vUv.y);
        float textura = 0.92 + 0.08 * sin(vUv.x * 46.0 + vUv.y * 120.0);
        float alpha = naFrente * lateral * (0.66 + 0.16 * banda) * textura;
        gl_FragColor = vec4(uCor, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faixaMolhada = new THREE.Mesh(new THREE.PlaneGeometry(1, STRIP_LEN), materialFaixa);
  faixaMolhada.rotation.x = -Math.PI / 2;
  faixaMolhada.position.set(LANE_X, 0.088, Z_MID);
  faixaMolhada.renderOrder = 3;
  faixaMolhada.name = 'autopropelido-faixa-molhada';
  root.add(faixaMolhada);

  // ------------------------------------------------------------- partículas
  const pontos = new AguaPontos(1400, { cor: '#e6f7ff', tamanho: 0.14 });
  root.add(pontos.pontos);
  const foco = new THREE.Vector3(LANE_X, 0.85, Z_START);

  function atualizar(valores, resultado, tempo) {
    const W = valores.larguraFaixa;
    const demoW = 5.0 + ((W - 53) / (115 - 53)) * 3.6;
    faixaMolhada.scale.x = demoW;

    const vCarroReal = resultado?.hidraulica?.vCarro || 50;
    const fatorVelocidade = limitar(vCarroReal / 50, 0.55, 1.7);
    const duracaoPassada = 20 / fatorVelocidade;
    const duracaoTransicao = 1.5;
    const cicloTotal = duracaoPassada + duracaoTransicao;
    const local = tempo % cicloTotal;
    const emTransicao = local >= duracaoPassada;
    const progresso = emTransicao ? 1 : local / duracaoPassada;

    const zCarrinho = Z_START + (Z_END - Z_START) * progresso;
    carrinho.position.set(LANE_X, 0, zCarrinho);
    carrinho.visible = true;
    foco.set(LANE_X, 0.85, zCarrinho);

    // mangueira do carretel até o carrinho
    const xHose = LANE_X;
    _a.set(xHose, 0.86, Z_REEL + 0.52);
    _b.set(xHose - 0.34, 0.68, zCarrinho - 0.44);
    posicionarCilindro(mangueira, _a, _b, 0.045);

    // enrolamento do tambor e giro das rodas
    const enrolado = Z_START - zCarrinho;
    tambor.rotation.x = -enrolado / RAIO_TAMBOR;
    const giroRoda = -enrolado / RAIO_RODA_CARRINHO;
    for (const roda of rodasCarrinho) roda.rotation.x = giroRoda;

    // canhão oscilando
    const thetaCanhao = 0.15 + Math.sin(tempo * 1.0) * 0.65;
    canhao.rotation.y = thetaCanhao;
    jato.visible = !emTransicao;

    materialFaixa.uniforms.uProgress.value = emTransicao ? 1 : progresso;

    // partículas do jato
    pontos.iniciar();
    pontos.definirEscala(renderer?.domElement?.clientHeight || 720, 42);

    if (!emTransicao) {
      const ciclo = 0.7;
      const fluxos = 3;
      const passos = 6;
      const y0 = ALTURA_CANHAO + 0.2;
      const yFim = 0.23;
      const v0 = (yFim - y0 + 4.905 * TEMPO_VOO * TEMPO_VOO) / TEMPO_VOO;
      const vh = ALCANCE_JET / TEMPO_VOO;

      for (let s = 0; s < fluxos; s += 1) {
        const base = (tempo + (s / fluxos) * ciclo) % ciclo;
        for (let k = 0; k < passos; k += 1) {
          const idade = base + (k / passos) * (TEMPO_VOO / 1.1);
          if (idade > TEMPO_VOO) continue;
          const thetaEmissao = 0.15 + Math.sin((tempo - idade) * 1.0) * 0.65;
          const cos = Math.cos(thetaEmissao);
          const sin = Math.sin(thetaEmissao);
          const px = LANE_X + 0.62 * cos;
          const pz = zCarrinho - 0.62 * sin;
          const x = px + cos * vh * idade;
          const z = pz - sin * vh * idade;
          const y = y0 + v0 * idade - 4.905 * idade * idade;
          const alpha = 0.92 * (1 - (idade / TEMPO_VOO) * 0.55);
          pontos.adicionar(x, y, z, alpha, 0.13 + 0.07 * (idade / TEMPO_VOO));
        }
      }
    }

    pontos.finalizar();
  }

  return { root, atualizar, nome: 'autopropelido', foco };
}
