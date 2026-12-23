// Pivô central: base de concreto, torre central, braço em treliça com torres,
// rodas, bicos pendentes e canhão na ponta. O braço gira em torno do centro e
// deixa um rastro circular de solo molhado; os cantos do talhão ficam secos.

import * as THREE from 'three';
import { MATERIAIS, AguaPontos, cilindroEntre, criarTuboJato, criarConeJato, limitar } from './comum.js';

const R_BASE = 10.2; // raio cenográfico quando R = 500 m
const ALTURA_PIPE = 2.55;
const ALTURA_TOP = 3.1;
const RAIO_RODA = 0.44;
const TORRES = [2.4, 4.9, 7.4, 9.95];
const BICOS = [1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 7.7, 8.8, 9.7];
const OMEGA = (Math.PI * 2) / 26; // volta cenográfica em 26 s

function criarRoda(xt, z) {
  const roda = new THREE.Group();
  const pneu = new THREE.Mesh(new THREE.CylinderGeometry(RAIO_RODA, RAIO_RODA, 0.22, 18), MATERIAIS.borracha);
  pneu.rotation.x = Math.PI / 2;
  pneu.castShadow = true;
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.23, 12), MATERIAIS.acoClaro);
  aro.rotation.x = Math.PI / 2;
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.27, 8), MATERIAIS.amarelo);
  cubo.rotation.x = Math.PI / 2;
  roda.add(pneu, aro, cubo);
  roda.position.set(xt, RAIO_RODA, z);
  return roda;
}

export function criarPivo({ renderer }) {
  const root = new THREE.Group();
  root.name = 'sistema-pivo';

  const estrutura = new THREE.Group();
  estrutura.name = 'pivo-estrutura';
  root.add(estrutura);

  // ------------------------------------------------------------ base central
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.86, 0.18, 22), MATERIAIS.concreto);
  base.position.y = 0.09;
  base.receiveShadow = true;
  base.castShadow = true;
  estrutura.add(base);

  estrutura.add(
    cilindroEntre(
      new THREE.Vector3(0, 0.14, 0),
      new THREE.Vector3(0, ALTURA_PIPE + 0.2, 0),
      0.12,
      MATERIAIS.acoClaro,
      { lados: 10, sombra: true },
    ),
  );
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.065, 8, 20), MATERIAIS.amarelo);
  anel.rotation.x = Math.PI / 2;
  anel.position.y = 1.0;
  estrutura.add(anel);

  // painel de comando na base
  const postePainel = cilindroEntre(
    new THREE.Vector3(0.66, 0.12, 0.62),
    new THREE.Vector3(0.66, 1.15, 0.62),
    0.045,
    MATERIAIS.acoEscuro,
  );
  estrutura.add(postePainel);
  const painel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.5, 0.2), MATERIAIS.tanqueBranco);
  painel.position.set(0.66, 1.42, 0.62);
  painel.rotation.y = 0.35;
  painel.castShadow = true;
  estrutura.add(painel);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.02), MATERIAIS.plasticoPreto);
  visor.position.set(0.72, 1.5, 0.73);
  visor.rotation.y = 0.35;
  estrutura.add(visor);
  const luz = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#7fe0a1', emissive: '#2d9b5a', emissiveIntensity: 0.8 }),
  );
  luz.position.set(0.81, 1.29, 0.75);
  estrutura.add(luz);

  // ------------------------------------------------------- braço em treliça
  const braco = new THREE.Group();
  braco.name = 'pivo-braco';
  estrutura.add(braco);

  braco.add(
    cilindroEntre(
      new THREE.Vector3(0.04, ALTURA_PIPE, 0),
      new THREE.Vector3(R_BASE, ALTURA_PIPE, 0),
      0.085,
      MATERIAIS.acoClaro,
      { lados: 10, sombra: true },
    ),
  );
  braco.add(
    cilindroEntre(
      new THREE.Vector3(0.2, ALTURA_TOP, 0),
      new THREE.Vector3(R_BASE, ALTURA_TOP, 0),
      0.032,
      MATERIAIS.aco,
    ),
  );

  // treliça em A: montantes inclinados alternados entre o tubo e a corda superior
  let sobe = true;
  for (let x = 0.45; x < R_BASE - 0.35; x += 0.62) {
    const x2 = Math.min(x + 0.62, R_BASE - 0.12);
    if (sobe) {
      braco.add(
        cilindroEntre(
          new THREE.Vector3(x, ALTURA_PIPE + 0.04, 0),
          new THREE.Vector3(x2, ALTURA_TOP, 0),
          0.022,
          MATERIAIS.aco,
        ),
      );
    } else {
      braco.add(
        cilindroEntre(
          new THREE.Vector3(x, ALTURA_TOP, 0),
          new THREE.Vector3(x2, ALTURA_PIPE + 0.04, 0),
          0.022,
          MATERIAIS.aco,
        ),
      );
    }
    sobe = !sobe;
  }

  // torres com rodas e motores
  const rodas = [];
  for (const xt of TORRES) {
    const zAxle = 0.78;
    for (const sz of [-1, 1]) {
      braco.add(
        cilindroEntre(
          new THREE.Vector3(xt, ALTURA_TOP - 0.05, 0),
          new THREE.Vector3(xt, RAIO_RODA, sz * zAxle),
          0.045,
          MATERIAIS.acoClaro,
          { sombra: true },
        ),
      );
      braco.add(
        cilindroEntre(
          new THREE.Vector3(xt, ALTURA_PIPE, sz * 0.12),
          new THREE.Vector3(xt, RAIO_RODA + 0.25, sz * (zAxle - 0.08)),
          0.03,
          MATERIAIS.acoClaro,
        ),
      );
      const roda = criarRoda(xt, sz * zAxle);
      braco.add(roda);
      rodas.push(roda);
    }
    // travessa e caixa de redução
    braco.add(
      cilindroEntre(
        new THREE.Vector3(xt, 1.1, -zAxle + 0.12),
        new THREE.Vector3(xt, 1.1, zAxle - 0.12),
        0.038,
        MATERIAIS.acoClaro,
      ),
    );
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.34), MATERIAIS.ferro);
    caixa.position.set(xt, 1.5, 0);
    caixa.castShadow = true;
    braco.add(caixa);
    const tampa = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12),
      MATERIAIS.amarelo,
    );
    tampa.rotation.x = Math.PI / 2;
    tampa.position.set(xt, 1.5, 0);
    braco.add(tampa);
  }

  // bicos pendentes sob a linha
  for (let i = 0; i < BICOS.length; i += 1) {
    const r = BICOS[i];
    const zoff = i % 2 === 0 ? 0.13 : -0.13;
    braco.add(
      cilindroEntre(
        new THREE.Vector3(r, ALTURA_PIPE - 0.02, zoff),
        new THREE.Vector3(r, ALTURA_PIPE - 0.58, zoff),
        0.026,
        MATERIAIS.acoClaro,
      ),
    );
    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.17, 10), MATERIAIS.plasticoAzul);
    bico.rotation.x = Math.PI;
    bico.position.set(r, ALTURA_PIPE - 0.64, zoff);
    braco.add(bico);
    const cortina = criarConeJato(0.3, ALTURA_PIPE - 0.72, { opacidade: 0.12 });
    cortina.position.set(r, ALTURA_PIPE - 0.68, zoff);
    braco.add(cortina);
  }

  // canhão na ponta do braço
  const canhao = new THREE.Group();
  canhao.position.set(R_BASE, ALTURA_PIPE + 0.18, 0);
  const tuboCanhao = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.4, 12), MATERIAIS.latao);
  tuboCanhao.rotation.z = -Math.PI / 2;
  tuboCanhao.position.x = 0.12;
  tuboCanhao.castShadow = true;
  canhao.add(tuboCanhao);
  braco.add(canhao);

  // jato curvo do canhão (local ao braço, gira junto)
  const curvaCanhao = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(R_BASE + 0.26, ALTURA_PIPE + 0.18, 0),
    new THREE.Vector3(R_BASE + 1.0, ALTURA_PIPE + 0.9, 0),
    new THREE.Vector3(R_BASE + 1.85, 0.68, 0),
  );
  braco.add(criarTuboJato(curvaCanhao, { raio: 0.05, opacidade: 0.4 }));

  // -------------------------------------------------- solo molhado (shader)
  const materialUmido = new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uAngulo: { value: 0 },
      uCor: { value: new THREE.Color('#1b1a18') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform float uAngulo;
      uniform vec3 uCor;
      varying vec2 vPos;
      const float PI = 3.141592653589793;
      const float TWO_PI = 6.283185307179586;
      void main() {
        float rn = length(vPos) / ${R_BASE.toFixed(2)};
        if (rn > 1.0) discard;
        float phi = atan(vPos.y, vPos.x);
        if (phi < 0.0) phi += TWO_PI;
        float phiN = phi / TWO_PI;
        float cobertura = uProgress >= 0.999 ? 1.0 : smoothstep(0.0, 0.022, uProgress - phiN);
        float atras = mod(uAngulo - phi, TWO_PI);
        float banda = 1.0 - smoothstep(0.08, 0.55, atras);
        float borda = 1.0 - smoothstep(0.955, 1.0, rn);
        float mancha = 0.9 + 0.1 * sin(phi * 37.0 + rn * 14.0);
        float alpha = cobertura * borda * (0.52 + 0.26 * banda) * mancha;
        vec3 cor = mix(uCor, vec3(0.15, 0.27, 0.32), banda * 0.5);
        gl_FragColor = vec4(cor, alpha);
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
  const discoUmido = new THREE.Mesh(new THREE.CircleGeometry(R_BASE, 96), materialUmido);
  discoUmido.rotation.x = -Math.PI / 2;
  discoUmido.position.y = 0.089;
  discoUmido.renderOrder = 3;
  discoUmido.name = 'pivo-solo-molhado';
  estrutura.add(discoUmido);

  const aroLimite = new THREE.Mesh(
    new THREE.RingGeometry(R_BASE - 0.045, R_BASE + 0.01, 96),
    new THREE.MeshBasicMaterial({
      color: '#f5e8cb',
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  aroLimite.rotation.x = -Math.PI / 2;
  aroLimite.position.y = 0.091;
  aroLimite.renderOrder = 4;
  estrutura.add(aroLimite);

  // ------------------------------------------------------------- partículas
  const pontos = new AguaPontos(1800, { cor: '#e6f7ff', tamanho: 0.16 });
  root.add(pontos.pontos);

  function atualizar(valores, _resultado, tempo) {
    const escala = limitar(valores.raio / 500, 0.55, 1.02);
    estrutura.scale.setScalar(escala);

    const theta = tempo * OMEGA;
    braco.rotation.y = theta;
    for (const roda of rodas) {
      roda.rotation.z = -(R_BASE * theta) / RAIO_RODA;
    }

    materialUmido.uniforms.uProgress.value = Math.min(theta / (Math.PI * 2), 1);
    materialUmido.uniforms.uAngulo.value = theta;

    pontos.iniciar();
    pontos.definirEscala(renderer?.domElement?.clientHeight || 720, 42);

    const yBico = (ALTURA_PIPE - 0.66) * escala;
    const ySolo = 0.36 * escala;
    const porBico = 26;
    for (let j = 0; j < BICOS.length; j += 1) {
      const rBase = BICOS[j];
      for (let k = 0; k < porBico; k += 1) {
        const fase = (tempo * 1.75 + k / porBico + j * 0.37) % 1;
        const idade = fase * 0.62;
        const thetaEmissao = theta - idade * OMEGA;
        const r = (rBase + fase * 0.22 + ((j * 13 + k * 7) % 10) * 0.008) * escala;
        const x = r * Math.cos(thetaEmissao);
        const z = -r * Math.sin(thetaEmissao) + (j % 2 === 0 ? 0.13 : -0.13) * escala + (((k * 11) % 7) - 3) * 0.012 * escala;
        const y = yBico - (yBico - ySolo) * Math.pow(fase, 1.25);
        const alpha = 0.9 * (1 - 0.42 * fase);
        pontos.adicionar(x, y, z, alpha, 0.11 + fase * 0.07);
      }
    }

    // canhão da ponta: jato mais longo
    for (let k = 0; k < 26; k += 1) {
      const fase = (tempo * 1.5 + k / 26) % 1;
      const idade = fase * 0.8;
      const thetaEmissao = theta - idade * OMEGA;
      const r = (R_BASE + 0.3 + fase * 1.75) * escala;
      const x = r * Math.cos(thetaEmissao);
      const z = -r * Math.sin(thetaEmissao);
      const y = (ALTURA_PIPE + 0.25 + 1.0 * fase - 1.6 * fase * fase) * escala;
      pontos.adicionar(x, y, z, 0.8 * (1 - 0.35 * fase), 0.15);
    }

    pontos.finalizar();
  }

  return { root, atualizar, nome: 'pivo' };
}
