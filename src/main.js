// Ponto de entrada: cria ambiente, simulador, câmeras e HUD; roda o loop.

import { SISTEMA_PADRAO, listarSistemas } from './data/sistemas.js';
import { criarAmbiente } from './scene/ambiente.js';
import { CameraRig } from './scene/camera.js';
import { Simulador } from './sim/Simulador.js';
import { criarHUD } from './ui/hud.js';

const viewport = document.getElementById('viewport');
const canvas = document.getElementById('cena3d');
const telaCarregando = document.getElementById('carregando');
const telaErro = document.getElementById('erroWebgl');
const erroMensagem = document.getElementById('erroMensagem');

function mostrarErro(erro) {
  if (telaCarregando) telaCarregando.hidden = true;
  if (telaErro) telaErro.hidden = false;
  if (erroMensagem) {
    erroMensagem.textContent = erro?.message
      ? `O navegador não conseguiu iniciar a cena: ${erro.message}`
      : 'O navegador não conseguiu iniciar o WebGL.';
  }
  document.documentElement.dataset.ready = 'erro';
}

try {
  const ambiente = criarAmbiente({ canvas, viewport });

  const sim = new Simulador({
    scene: ambiente.scene,
    ambiente,
    sistemas: listarSistemas(),
    sistemaInicial: SISTEMA_PADRAO,
  });

  const larguraInicial = viewport.clientWidth || window.innerWidth;
  const alturaInicial = viewport.clientHeight || window.innerHeight;
  const rig = new CameraRig(ambiente.camera, canvas, {
    aspecto: larguraInicial / Math.max(1, alturaInicial),
    sistemaId: sim.sistemaId,
  });

  const hud = criarHUD({ sim, rig });
  const { scene, camera, renderer } = ambiente;

  function redimensionar() {
    const largura = viewport.clientWidth || window.innerWidth;
    const altura = viewport.clientHeight || window.innerHeight;
    if (largura <= 0 || altura <= 0) return;
    ambiente.redimensionar(largura, altura);
    rig.redimensionar(largura / altura);
  }

  window.addEventListener('resize', redimensionar);
  window.addEventListener('orientationchange', () => {
    window.setTimeout(redimensionar, 140);
  });
  if (typeof ResizeObserver !== 'undefined') {
    const observador = new ResizeObserver(redimensionar);
    observador.observe(viewport);
  }
  redimensionar();

  let ultimoTempo = performance.now();
  let quadros = 0;

  renderer.setAnimationLoop((agora) => {
    const dt = Math.min(Math.max((agora - ultimoTempo) / 1000, 0), 0.05);
    ultimoTempo = agora;

    sim.atualizar(dt);
    rig.atualizar(dt, sim.focoDetalhe);

    // Na câmera de topo a câmera fica mais alta; afastar a névoa mantém o talhão nítido.
    if (scene.fog) {
      const topo = rig.modo === 'topo';
      scene.fog.near = topo ? 200 : 62;
      scene.fog.far = topo ? 560 : 240;
    }

    hud.atualizar(dt);
    renderer.render(scene, camera);

    quadros += 1;
    if (quadros === 3) {
      document.body.classList.add('is-ready');
      document.documentElement.dataset.ready = 'true';
      if (telaCarregando) telaCarregando.setAttribute('aria-hidden', 'true');
    }
  });

  // Acesso de depuração/inspeção para testes locais (não é usado pela interface).
  Object.defineProperty(window, 'simuladorIrrigacao', {
    value: Object.freeze({ sim, rig, hud, ambiente }),
    configurable: true,
  });
} catch (erro) {
  console.error('Falha ao iniciar o simulador de irrigação:', erro);
  mostrarErro(erro);
}
