import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildPhotoTree, type PhotoTreeGrid } from './photoTree';
import { createHyperTree } from './hyperTree';
import './workshop.css';

type MaterialName = 'bark' | 'heartwood' | 'leaf-dark' | 'leaf' | 'leaf-light';
interface TreeVoxel { x: number; y: number; z: number; material: MaterialName }
interface TreeAsset {
  dimensions: { x: number; y: number; z: number };
  materials: Record<MaterialName, { label: string; color: string }>;
  voxels: TreeVoxel[];
}

type AssetKey = 'hyper-tree' | 'photo-tree' | 'photo-oak';

const params = new URLSearchParams(window.location.search);
const requested = params.get('asset');
const initialAsset: AssetKey =
  requested === 'photo-tree' || requested === 'photo-oak' || requested === 'hyper-tree'
    ? requested
    : 'hyper-tree';

const TREE_UNIT = 0.13;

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

// Compact asset switcher bar so you can compare Hyper Tree vs older assets on mobile
const assetBar = document.createElement('div');
assetBar.id = 'assetBar';
const ASSET_OPTIONS: { key: AssetKey; label: string }[] = [
  { key: 'hyper-tree', label: 'Hyper' },
  { key: 'photo-tree', label: 'Photo' },
  { key: 'photo-oak', label: 'Oak' },
];
const assetButtons = new Map<AssetKey, HTMLButtonElement>();
for (const opt of ASSET_OPTIONS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'assetBtn';
  btn.textContent = opt.label;
  btn.addEventListener('click', () => {
    void loadAsset(opt.key, true);
  });
  assetBar.appendChild(btn);
  assetButtons.set(opt.key, btn);
}
document.body.appendChild(assetBar);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

// Legacy point-cloud ASCII shader (for photo-tree & photo-oak)
const vertexShader = `
attribute vec3 aColor;
attribute float aGlyph;
uniform float uPointScale;
varying vec3 vColor;
flat varying int vGlyph;
void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = clamp(uPointScale / max(1.0, -viewPosition.z), 1.8, 30.0);
  vColor = aColor;
  vGlyph = int(aGlyph + 0.5);
}
`;

const fragmentShader = `
precision highp float;
varying vec3 vColor;
flat varying int vGlyph;
int glyphBits(int g, int r) {
  if (g == 2) { int a[7]=int[7](0,4,0,0,4,0,0); return a[r]; }
  if (g == 5) { int a[7]=int[7](10,21,10,21,10,21,10); return a[r]; }
  if (g == 9) { int a[7]=int[7](0,0,0,31,0,0,0); return a[r]; }
  if (g == 10) { int a[7]=int[7](4,4,4,4,4,4,4); return a[r]; }
  return 0;
}
void main() {
  int x = clamp(int(gl_PointCoord.x * 5.0), 0, 4);
  int y = clamp(int((1.0 - gl_PointCoord.y) * 7.0), 0, 6);
  if (((glyphBits(vGlyph, y) >> (4 - x)) & 1) == 0) discard;
  gl_FragColor = vec4(vColor, 1.0);
}
`;

const pointMaterial = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: { uPointScale: { value: 500.0 } },
  transparent: true,
  depthTest: true,
  depthWrite: true,
});

function hash(x: number, y: number, z: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}

let activeRoot: THREE.Object3D | null = null;
let loadToken = 0;

function clearActiveAsset(): void {
  if (!activeRoot) return;
  scene.remove(activeRoot);
  activeRoot.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      obj.geometry.dispose();
    }
  });
  activeRoot = null;
}

function addPoints(
  positions: ArrayLike<number>,
  colors: ArrayLike<number>,
  glyphs: ArrayLike<number>
): void {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('aGlyph', new THREE.Float32BufferAttribute(glyphs, 1));
  geometry.computeBoundingSphere();
  const tree = new THREE.Points(geometry, pointMaterial);
  tree.frustumCulled = true;
  activeRoot = tree;
  scene.add(tree);
}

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

function loadHyperTree(): void {
  const group = createHyperTree();
  activeRoot = group;
  scene.add(group);
  frameHyperTree();
}

async function loadPhotoTree(token: number): Promise<void> {
  const response = await fetch('./assets/trees/photo-tree.json');
  if (!response.ok) throw new Error('Photo tree asset could not be loaded');
  const grid = (await response.json()) as PhotoTreeGrid;
  if (token !== loadToken) return;
  const built = buildPhotoTree(grid);

  const scaled = new Float32Array(built.positions.length);
  for (let i = 0; i < scaled.length; i++) scaled[i] = built.positions[i] * TREE_UNIT;

  pointMaterial.uniforms.uPointScale.value = 500.0 * TREE_UNIT * 1.25;
  const height = built.dims.y * TREE_UNIT;
  controls.target.set(0, height * 0.5, 0);
  const width = built.dims.x * TREE_UNIT;
  const aspect = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
  const fitWidth = (width * 1.15) / (2 * Math.tan(THREE.MathUtils.degToRad(21)) * aspect);
  const distance = Math.max(height * 1.9, fitWidth);
  const direction = new THREE.Vector3(1.1, 0.55, 1.35).normalize();
  controls.minDistance = 2.5;
  controls.maxDistance = Math.max(80, distance * 1.6);
  controls.maxPolarAngle = Math.PI * 0.49;
  camera.position.copy(direction.multiplyScalar(distance)).add(controls.target);
  controls.update();
  addPoints(scaled, built.colors, built.glyphs);
}

async function loadPhotoOak(token: number): Promise<void> {
  const response = await fetch('./assets/trees/photo-oak.json');
  if (!response.ok) throw new Error('Photo oak asset could not be loaded');
  const asset = (await response.json()) as TreeAsset;
  if (token !== loadToken) return;

  const positions: number[] = [];
  const colors: number[] = [];
  const glyphs: number[] = [];

  for (const voxel of asset.voxels) {
    const color = new THREE.Color(asset.materials[voxel.material].color);
    positions.push(voxel.x, voxel.y, voxel.z);
    colors.push(color.r, color.g, color.b);

    const variation = hash(voxel.x, voxel.y, voxel.z);
    let glyph = 5;
    if (voxel.material === 'leaf-dark') glyph = variation % 4 === 0 ? 2 : 5;
    else if (voxel.material === 'leaf-light') glyph = 5;
    else if (voxel.material === 'bark') glyph = variation % 3 === 0 ? 10 : 5;
    else if (voxel.material === 'heartwood') glyph = variation % 2 === 0 ? 10 : 9;
    glyphs.push(glyph);
  }
  pointMaterial.uniforms.uPointScale.value = 500.0;
  controls.target.set(0, 11, 0);
  controls.minDistance = 8;
  controls.maxDistance = 70;
  controls.maxPolarAngle = Math.PI * 0.49;
  camera.position.set(26, 18, 28);
  controls.update();
  addPoints(positions, colors, glyphs);
}

async function loadAsset(key: AssetKey, updateUrl: boolean): Promise<void> {
  const token = ++loadToken;
  clearActiveAsset();
  delete document.body.dataset.error;

  for (const [k, btn] of assetButtons) {
    btn.classList.toggle('active', k === key);
  }

  if (updateUrl) {
    const nextUrl = new URL(window.location.href);
    if (key === 'hyper-tree') nextUrl.searchParams.delete('asset');
    else nextUrl.searchParams.set('asset', key);
    window.history.replaceState({}, '', nextUrl.toString());
  }

  try {
    if (key === 'hyper-tree') loadHyperTree();
    else if (key === 'photo-tree') await loadPhotoTree(token);
    else await loadPhotoOak(token);
  } catch (error) {
    console.error(error);
    document.body.dataset.error = 'asset-load-failed';
  }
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

void loadAsset(initialAsset, false);

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
