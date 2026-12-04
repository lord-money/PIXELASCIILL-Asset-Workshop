import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createHyperTree } from './hyperTree';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#preview');
if (!canvas) throw new Error('Missing preview canvas');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.08, 400);

// Black / white background switch (remembered between visits)
type Theme = 'dark' | 'light';
const BACKGROUNDS: Record<Theme, number> = { dark: 0x080d12, light: 0xffffff };
let theme: Theme = 'dark';
try {
  if (window.localStorage.getItem('pixelasciill-bg') === 'light') theme = 'light';
} catch { /* storage unavailable */ }

const themeButton = document.createElement('button');
themeButton.id = 'themeToggle';
themeButton.type = 'button';
document.body.appendChild(themeButton);

function applyTheme(): void {
  const color = new THREE.Color(BACKGROUNDS[theme]);
  scene.background = color;
  renderer.setClearColor(color, 1);
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? 'White bg' : 'Black bg';
  themeButton.setAttribute(
    'aria-label',
    theme === 'dark' ? 'Switch to white background' : 'Switch to black background'
  );
  try { window.localStorage.setItem('pixelasciill-bg', theme); } catch { /* storage unavailable */ }
}
themeButton.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  applyTheme();
});
applyTheme();

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

function frameHyperTree(): void {
  const height = 10.0;
  const width = 12.6;
  controls.target.set(0, height * 0.49, 0);
  const aspect = Math.max(0.35, window.innerWidth / Math.max(1, window.innerHeight));
  const halfFov = THREE.MathUtils.degToRad(21);
  const fitHeight = (height * 1.18) / (2 * Math.tan(halfFov));
  const fitWidth = (width * 1.16) / (2 * Math.tan(halfFov) * aspect);
  const distance = Math.max(fitHeight, fitWidth);
  const direction = new THREE.Vector3(0.18, 0.14, 1.0).normalize();
  controls.minDistance = 1.1;
  controls.maxDistance = Math.max(48, distance * 2.2);
  controls.maxPolarAngle = Math.PI * 0.65;
  camera.position.copy(direction.multiplyScalar(distance)).add(controls.target);
  controls.update();
}

function resize(): void {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener('resize', resize, { passive: true });
resize();

const tree = createHyperTree();
scene.add(tree);
frameHyperTree();

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
