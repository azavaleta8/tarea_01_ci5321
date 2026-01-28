import { initWebGL2 } from './webgl2';
import { initTWGL } from './twgl';
import { initThreeJS } from './threejs';

export const CONFIG = {
  bgColor: [0.106, 0.118, 0.169, 1.0],
  vertices: [
    0.0, 0.577, 0.0,
    -0.5, -0.288, 0.0,
    0.5, -0.288, 0.0,
  ],
  colors: [
    1.0, 0.0, 0.0, 1.0,
    0.0, 1.0, 0.0, 1.0,
    0.0, 0.0, 1.0, 1.0,
  ]
};

declare global {
  interface Window { loadMode: (mode: string) => void; }
}

let currentCleanup: (() => void) | null = null;

window.loadMode = (mode: string) => {
  const buttons = document.querySelectorAll('nav button');
  buttons.forEach(btn => btn.classList.remove('active'));

  const activeBtn = document.getElementById(`btn-${mode}`);
  if (activeBtn) activeBtn.classList.add('active');

  const container = document.getElementById('canvas-container');
  if (!container) return;

  container.innerHTML = '';

  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

  switch (mode) {
    case 'webgl2':
      currentCleanup = initWebGL2(container);
      break;
    case 'twgl':
      currentCleanup = initTWGL(container);
      break;
    case 'three':
      currentCleanup = initThreeJS(container);
      break;
  }
};

window.loadMode('three');