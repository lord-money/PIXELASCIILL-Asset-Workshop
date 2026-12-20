// PIXELASCIILL Asset Workshop — Land Fauna: Red Fox (Vulpes vulpes) v3 TRUE-ANATOMY REBUILD
// 100% Watertight Continuous High-Density SDF Sculpture (EXACT Royal Stag / Graceful Hind Quality Recipe!)
// Calibrated millimeter-by-millimeter against European Red Fox photography (11215..11221.jpg):
//   * True athletic fox proportions: 0.415 m withers height, 0.50 m compact deep plush chest-to-rump body
//   * Short, thick, plush neck flowing seamlessly from deep furry chest into a full domed vulpine skull
//   * Graceful medium-slender snout (11.8 cm), rounded cheeks (zero detached lumps!), glossy black button nose
//   * Broad-based pointed triangular black-backed ears (9.6 cm) packed with soft creamy-white inner tufts
//   * Forward-set golden-amber vertical-slit almond eyes with crisp dark eyeliner & sleeping lash closure
//   * Silky combed fiery russet-orange pelage with smooth silvery-buff dorsal frost (ZERO polka dots!)
//   * Tall slender athletic legs with sleek jet-black "socks" & dainty 4-toed paws seated at y = 0.000
//   * Seamless plush white-tipped brush tail flowing naturally out of the sloping russet croup!

import {
  FOX_FSM_GRAPH,
  FOX_STATE_LABELS,
  FOX_STATE_LIST,
  RedFoxFSM,
  createNeutralFoxPose,
  solveFoxGroundedPose,
  type FoxAnimState,
  type FoxPose,
  type FoxRigLandmarks,
  type FoxTransitionEdge,
  type FoxTrigger,
} from './redFoxAnim';

export {
  FOX_FSM_GRAPH,
  FOX_STATE_LABELS,
  FOX_STATE_LIST,
  type FoxAnimState,
  type FoxTransitionEdge,
  type FoxTrigger,
};

export type RedFoxView = 'adult' | 'vixen' | 'kit' | 'den';
export type RedFoxBehavior = FoxAnimState | 'inspect';
export type RedFoxSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type RedFoxTimePreset = 'dawn' | 'noon' | 'golden' | 'dusk' | 'studio';
export type RedFoxCamPreset =
  | 'hero'
  | 'front'
  | 'side'
  | 'right'
  | 'rear'
  | 'rear34'
  | 'portrait'
  | 'tail'
  | 'socks'
  | 'dorsal';
export type RedFoxAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedFoxLabState {
  seed: number;
  view: RedFoxView;
  behavior: RedFoxBehavior;
  animState: FoxAnimState;
  autoMode: boolean;
  stillFreeze: boolean;
  lastTransition: string;
  availableTransitions: FoxTransitionEdge[];
  season: RedFoxSeason;
  timePreset: RedFoxTimePreset;
  camPreset: RedFoxCamPreset;
  asciiMode: RedFoxAsciiMode;
  pointCount: number;
  fps: number;
  dnaLabel: string;
}

export const RED_FOX_STRIDE = 15;
export const PURE_ASCII_GLYPHS = '@#WM%&H|*+~:INv^';

type Vec3 = [number, number, number];

function createRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function safePow(x: number, e: number): number { return x > 0.0 ? Math.pow(x, e) : 0.0; }
function clamp(x: number, lo: number, hi: number): number { return x < lo ? lo : x > hi ? hi : x; }
function mix(a: number, b: number, t: number): number { return a + (b - a) * t; }
function smoothstepJS(e0: number, e1: number, x: number): number {
  const denom = e1 - e0;
  if (Math.abs(denom) < 1e-8) return x >= e1 ? 1.0 : 0.0;
  const t = clamp((x - e0) / denom, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
function normalize3(x: number, y: number, z: number): Vec3 {
  const l = Math.hypot(x, y, z) || 1.0;
  return [x / l, y / l, z / l];
}
function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function hash3(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
  const x00 = mix(c000, c100, ux), x10 = mix(c010, c110, ux);
  const x01 = mix(c001, c101, ux), x11 = mix(c011, c111, ux);
  return mix(mix(x00, x10, uy), mix(x01, x11, uy), uz);
}
function fbm3(x: number, y: number, z: number): number {
  return 0.56 * vnoise3(x, y, z)
       + 0.30 * vnoise3(x * 2.13 + 1.9, y * 2.13 - 3.1, z * 2.13 + 2.7)
       + 0.14 * vnoise3(x * 4.37 - 2.5, y * 4.37 + 1.7, z * 4.37 - 1.3);
}
function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}
function scaleCol(a: Vec3, s: number): Vec3 {
  return [clamp(a[0] * s, 0.0, 1.0), clamp(a[1] * s, 0.0, 1.0), clamp(a[2] * s, 0.0, 1.0)];
}
function jitterCol(c: Vec3, rng: () => number, amp = 0.008): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
  ];
}
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function sdTaperedCapsule(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  rA: number, rB: number,
  xSquash = 1.0
): number {
  const pax = px - ax, pay = py - ay, paz = pz - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const baLen2 = bax * bax + bay * bay + baz * baz + 1e-8;
  const h = clamp((pax * bax + pay * bay + paz * baz) / baLen2, 0.0, 1.0);
  const dx = (pax - bax * h) * xSquash;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  const r = mix(rA, rB, h);
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
}
function sdOvalLimbCapsule(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  rxA: number, rzA: number,
  rxB: number, rzB: number
): number {
  const pax = px - ax, pay = py - ay, paz = pz - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const baLen2 = bax * bax + bay * bay + baz * baz + 1e-8;
  const h = clamp((pax * bax + pay * bay + paz * baz) / baLen2, 0.0, 1.0);
  const dx = pax - bax * h;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  const rx = mix(rxA, rxB, h);
  const rz = mix(rzA, rzB, h);
  const ratio = rz / Math.max(rx, 1e-4);
  const sx = dx * ratio;
  return (Math.sqrt(sx * sx + dy * dy + dz * dz) - rz) / Math.max(1.0, ratio * 0.85);
}
function sdEllipsoid(
  px: number, py: number, pz: number,
  cx: number, cy: number, cz: number,
  rx: number, ry: number, rz: number
): number {
  const dx = (px - cx) / rx, dy = (py - cy) / ry, dz = (pz - cz) / rz;
  const k0 = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const k1 = Math.sqrt((dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) + (dz / rz) * (dz / rz));
  return k0 * (k0 - 1.0) / Math.max(k1, 1e-6);
}
function evalCatmullRom(pts: Vec3[], tGlob: number): { p: Vec3; tan: Vec3 } {
  const n = pts.length - 1;
  const u = clamp(tGlob, 0.0, 1.0) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const f = u - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f, f3 = f2 * f;
  const p: Vec3 = [0, 0, 0];
  const d: Vec3 = [0, 0, 0];
  for (let k = 0; k < 3; ++k) {
    p[k] = 0.5 * (
      (2 * p1[k]) +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    );
    d[k] = 0.5 * (
      (-p0[k] + p2[k]) +
      2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f +
      3 * (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f2
    );
  }
  return { p, tan: normalize3(d[0], d[1], d[2]) };
}
function sampleScalarCurve(vals: number[], tGlob: number): number {
  const n = vals.length - 1;
  const u = clamp(tGlob, 0.0, 1.0) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const f = u - i;
  const s = f * f * (3.0 - 2.0 * f);
  return mix(vals[i], vals[i + 1], s);
}

export interface GeneratedRedFoxCloud {
  data: Float32Array;
  pointCount: number;
}

class PointCloudBuilder {
  private buf: number[] = [];

  push(
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    partKind: number, glyphId: number, size: number, rigParam: number,
    animSeed: number, subTag: number
  ): void {
    const [nnx, nny, nnz] = normalize3(nx, ny, nz);
    this.buf.push(
      x, y, z,
      nnx, nny, nnz,
      clamp(r, 0.0, 1.0), clamp(g, 0.0, 1.0), clamp(b, 0.0, 1.0),
      partKind, glyphId, size, rigParam,
      animSeed, subTag
    );
  }

  build(shuffleSeed = 0): GeneratedRedFoxCloud {
    const data = new Float32Array(this.buf);
    const count = Math.floor(data.length / RED_FOX_STRIDE);
    if (count > 1) {
      const rng = createRng((shuffleSeed ^ 0x9e3779b9) >>> 0);
      const tmp = new Float32Array(RED_FOX_STRIDE);
      for (let i = count - 1; i > 0; --i) {
        const j = Math.floor(rng() * (i + 1));
        if (i === j) continue;
        const oi = i * RED_FOX_STRIDE;
        const oj = j * RED_FOX_STRIDE;
        for (let k = 0; k < RED_FOX_STRIDE; ++k) {
          tmp[k] = data[oi + k];
          data[oi + k] = data[oj + k];
          data[oj + k] = tmp[k];
        }
      }
    }
    return { data, pointCount: count };
  }
}

// =============================================================================
// CALIBRATED NATURAL PHOTOGRAPHIC LINEAR-SPACE RED FOX PALETTES (11215..11221.jpg!)
// Smooth, rich, deep coppery-russet orange (ZERO yellow-mustard, ZERO polka-dots!)
// =============================================================================
const COL_FOX_NOSE: Vec3      = [0.010, 0.009, 0.011];
const COL_FOX_NOSTRIL: Vec3   = [0.002, 0.002, 0.003];
const COL_FOX_LIP_DARK: Vec3  = [0.016, 0.012, 0.011];
const COL_FOX_EAR_BACK: Vec3  = [0.012, 0.010, 0.011];
const COL_FOX_EAR_INNER: Vec3 = [0.220, 0.160, 0.130];
const COL_FOX_EAR_TUFT: Vec3  = [0.855, 0.825, 0.770];
const COL_FOX_CLAW: Vec3      = [0.018, 0.015, 0.014];
const COL_FOX_EYE_IRIS: Vec3  = [0.760, 0.420, 0.048];
const COL_FOX_EYE_OUTER: Vec3 = [0.380, 0.155, 0.018];

export interface RedFoxCoatPalette {
  name: string;
  coatDeep: Vec3;       // Deep rich burnt-copper shadow undercoat
  coatRich: Vec3;       // Iconic warm European Red Fox fiery russet-orange (11215, 11216)
  coatWarm: Vec3;       // Sunlit golden-orange outer shoulder/head highlight
  saddleFrost: Vec3;    // Soft silky silver-taupe grizzled back/rump frost (blended smoothly!)
  dorsalSpine: Vec3;    // Subtle darker dorsal ridge / Cross-Fox cross
  whiteBib: Vec3;       // Warm creamy-white cheeks, throat bib, chest ruff & belly
  whiteShadow: Vec3;    // Soft warm-ash inner chest ruff depth (smooth fur shading, never blotchy!)
  sockBlack: Vec3;      // Sleek charcoal-black stockings ("socks") on lower legs & paws
  sockBlend: Vec3;      // Rich dark-chestnut upper stocking feather
  tailBase: Vec3;       // Matching fiery russet upper tail root (100% seamless with rump!)
  tailDark: Vec3;       // Rich dark charcoal-umber mid-brush dorsal wash (11215, 11216)
  tailUnder: Vec3;      // Soft warm buff-russet brush underside
  tailWhite: Vec3;      // Fluffy creamy-white brush tip!
  tearDark: Vec3;       // Soft charcoal tear-mark from eye to upper lip
  crossStrength: number;
}

const FOX_COAT_MORPHS: RedFoxCoatPalette[] = [
  // 0: EUROPEAN RUSSET (Flagship matching 11215.jpg & 11216.jpg!)
  {
    name: 'EUROPEAN RUSSET',
    coatDeep:    [0.195, 0.045, 0.008],
    coatRich:    [0.485, 0.128, 0.018],
    coatWarm:    [0.685, 0.245, 0.036],
    saddleFrost: [0.435, 0.345, 0.245],
    dorsalSpine: [0.140, 0.038, 0.010],
    whiteBib:    [0.865, 0.835, 0.785],
    whiteShadow: [0.320, 0.285, 0.255],
    sockBlack:   [0.014, 0.012, 0.013],
    sockBlend:   [0.105, 0.042, 0.016],
    tailBase:    [0.465, 0.132, 0.020],
    tailDark:    [0.068, 0.048, 0.036],
    tailUnder:   [0.415, 0.260, 0.135],
    tailWhite:   [0.915, 0.895, 0.858],
    tearDark:    [0.032, 0.019, 0.013],
    crossStrength: 0.22,
  },
  // 1: AUTUMN EMBER (Vibrant blazing crimson-russet like 11219.jpg!)
  {
    name: 'AUTUMN EMBER',
    coatDeep:    [0.235, 0.040, 0.006],
    coatRich:    [0.585, 0.122, 0.014],
    coatWarm:    [0.790, 0.240, 0.028],
    saddleFrost: [0.485, 0.315, 0.195],
    dorsalSpine: [0.165, 0.032, 0.008],
    whiteBib:    [0.885, 0.852, 0.795],
    whiteShadow: [0.295, 0.255, 0.225],
    sockBlack:   [0.012, 0.010, 0.011],
    sockBlend:   [0.110, 0.038, 0.014],
    tailBase:    [0.545, 0.125, 0.016],
    tailDark:    [0.058, 0.038, 0.026],
    tailUnder:   [0.465, 0.265, 0.125],
    tailWhite:   [0.925, 0.905, 0.865],
    tearDark:    [0.028, 0.016, 0.011],
    crossStrength: 0.18,
  },
  // 2: SILVER FROST (Paler frosty winter highland fox like 11217.jpg!)
  {
    name: 'SILVER FROST',
    coatDeep:    [0.175, 0.088, 0.036],
    coatRich:    [0.395, 0.215, 0.088],
    coatWarm:    [0.575, 0.365, 0.175],
    saddleFrost: [0.585, 0.540, 0.475],
    dorsalSpine: [0.150, 0.110, 0.082],
    whiteBib:    [0.905, 0.895, 0.880],
    whiteShadow: [0.395, 0.388, 0.382],
    sockBlack:   [0.020, 0.019, 0.021],
    sockBlend:   [0.135, 0.105, 0.082],
    tailBase:    [0.395, 0.235, 0.115],
    tailDark:    [0.095, 0.088, 0.082],
    tailUnder:   [0.495, 0.415, 0.315],
    tailWhite:   [0.940, 0.935, 0.920],
    tearDark:    [0.044, 0.034, 0.028],
    crossStrength: 0.24,
  },
  // 3: CROSS FOX (Dramatic charcoal shoulder cross + fiery russet flanks!)
  {
    name: 'CROSS FOX',
    coatDeep:    [0.125, 0.034, 0.008],
    coatRich:    [0.435, 0.132, 0.020],
    coatWarm:    [0.645, 0.245, 0.042],
    saddleFrost: [0.345, 0.285, 0.225],
    dorsalSpine: [0.026, 0.020, 0.018],
    whiteBib:    [0.745, 0.710, 0.665],
    whiteShadow: [0.185, 0.165, 0.152],
    sockBlack:   [0.010, 0.009, 0.010],
    sockBlend:   [0.062, 0.028, 0.014],
    tailBase:    [0.340, 0.115, 0.022],
    tailDark:    [0.028, 0.022, 0.020],
    tailUnder:   [0.335, 0.215, 0.115],
    tailWhite:   [0.885, 0.870, 0.840],
    tearDark:    [0.018, 0.013, 0.011],
    crossStrength: 0.80,
  },
  // 4: AMBER MEADOW (Warm golden-copper pouncing fox like 11220.jpg!)
  {
    name: 'AMBER MEADOW',
    coatDeep:    [0.235, 0.074, 0.012],
    coatRich:    [0.545, 0.215, 0.032],
    coatWarm:    [0.755, 0.365, 0.068],
    saddleFrost: [0.520, 0.405, 0.265],
    dorsalSpine: [0.165, 0.068, 0.020],
    whiteBib:    [0.875, 0.845, 0.785],
    whiteShadow: [0.340, 0.305, 0.265],
    sockBlack:   [0.013, 0.012, 0.013],
    sockBlend:   [0.105, 0.048, 0.018],
    tailBase:    [0.515, 0.208, 0.038],
    tailDark:    [0.072, 0.052, 0.036],
    tailUnder:   [0.485, 0.335, 0.165],
    tailWhite:   [0.920, 0.902, 0.865],
    tearDark:    [0.032, 0.020, 0.014],
    crossStrength: 0.16,
  },
];

export type FoxArchetype = 'adult' | 'vixen' | 'kit';

export interface RedFoxDNA {
  archetype: FoxArchetype;
  dnaLabel: string;
  coat: RedFoxCoatPalette;
  bodyScale: number;
  torsoLenMul: number;
  fluffMul: number;
  skullLenMul: number;
  earScale: number;
  earDirL: Vec3;
  earDirR: Vec3;
  tailLenMul: number;
  tailBrushMul: number;
  whiteTipStart: number;
  sockHeightMul: number;
  fStrideL: number;
  fStrideR: number;
  bStrideL: number;
  bStrideR: number;
}

export function deriveRedFoxDNA(seed: number, archetype: FoxArchetype): RedFoxDNA {
  const isFlagship = (seed === 20261220);
  const r = createRng((seed ^ (archetype === 'adult' ? 0x51a7f091 : (archetype === 'vixen' ? 0x6b4e83a5 : 0x9e3779b1))) >>> 0);
  const range = (a: number, b: number) => a + r() * (b - a);

  if (isFlagship) {
    if (archetype === 'adult') {
      return {
        archetype,
        dnaLabel: 'HIGHLAND · EUROPEAN RUSSET',
        coat: FOX_COAT_MORPHS[0],
        bodyScale: 1.00,
        torsoLenMul: 1.00,
        fluffMul: 1.00,
        skullLenMul: 1.00,
        earScale: 1.00,
        earDirL: normalize3(-0.24, 0.94, 0.22),
        earDirR: normalize3( 0.24, 0.94, 0.22),
        tailLenMul: 1.00,
        tailBrushMul: 1.00,
        whiteTipStart: 0.77,
        sockHeightMul: 1.00,
        fStrideL:  0.020,
        fStrideR: -0.016,
        bStrideL: -0.018,
        bStrideR:  0.022,
      };
    }
    if (archetype === 'vixen') {
      return {
        archetype,
        dnaLabel: 'SILKEN · AUTUMN EMBER',
        coat: FOX_COAT_MORPHS[1],
        bodyScale: 0.92,
        torsoLenMul: 0.98,
        fluffMul: 0.98,
        skullLenMul: 0.96,
        earScale: 1.03,
        earDirL: normalize3(-0.26, 0.94, 0.22),
        earDirR: normalize3( 0.26, 0.94, 0.22),
        tailLenMul: 1.02,
        tailBrushMul: 1.02,
        whiteTipStart: 0.76,
        sockHeightMul: 1.00,
        fStrideL:  0.018,
        fStrideR: -0.014,
        bStrideL: -0.016,
        bStrideR:  0.018,
      };
    }
    return {
      archetype: 'kit',
      dnaLabel: 'CUB · EUROPEAN RUSSET',
      coat: FOX_COAT_MORPHS[0],
      bodyScale: 0.62,
      torsoLenMul: 0.88,
      fluffMul: 1.10,
      skullLenMul: 0.86,
      earScale: 1.18,
      earDirL: normalize3(-0.34, 0.92, 0.20),
      earDirR: normalize3( 0.34, 0.92, 0.20),
      tailLenMul: 0.86,
      tailBrushMul: 0.94,
      whiteTipStart: 0.78,
      sockHeightMul: 0.92,
      fStrideL:  0.015,
      fStrideR: -0.013,
      bStrideL: -0.013,
      bStrideR:  0.015,
    };
  }

  const coat = FOX_COAT_MORPHS[Math.floor(r() * FOX_COAT_MORPHS.length)];
  const baseScale = archetype === 'adult' ? range(0.96, 1.05) : (archetype === 'vixen' ? range(0.89, 0.95) : range(0.58, 0.66));
  const torsoLenMul = archetype === 'kit' ? range(0.84, 0.91) : range(0.96, 1.04);
  const fluffMul = archetype === 'kit' ? range(1.04, 1.15) : range(0.95, 1.08);
  const skullLenMul = archetype === 'kit' ? range(0.82, 0.90) : range(0.95, 1.05);
  const earScale = archetype === 'kit' ? range(1.12, 1.24) : range(0.95, 1.06);
  const tailBrushMul = range(0.94, 1.08);
  const buildTag = fluffMul > 1.04 ? 'PLUSH' : (tailBrushMul > 1.03 ? 'BRUSH' : (archetype === 'kit' ? 'CUB' : 'MEADOW'));

  return {
    archetype,
    dnaLabel: `${buildTag} · ${coat.name}`,
    coat,
    bodyScale: baseScale,
    torsoLenMul,
    fluffMul,
    skullLenMul,
    earScale,
    earDirL: normalize3(-range(0.20, 0.34), range(0.90, 0.96), range(0.16, 0.26)),
    earDirR: normalize3( range(0.20, 0.34), range(0.90, 0.96), range(0.16, 0.26)),
    tailLenMul: archetype === 'kit' ? range(0.80, 0.90) : range(0.96, 1.06),
    tailBrushMul,
    whiteTipStart: range(0.74, 0.81),
    sockHeightMul: range(0.94, 1.08),
    fStrideL:  range(0.010, 0.026),
    fStrideR: -range(0.010, 0.024),
    bStrideL: -range(0.010, 0.026),
    bStrideR:  range(0.010, 0.026),
  };
}

export function getFoxLandmarks(dna: RedFoxDNA): FoxRigLandmarks {
  const sc = dna.bodyScale;
  const tMul = dna.torsoLenMul;
  // Compact, athletic European Red Fox skeleton (0.415 m withers height, 0.50 m torso length!)
  const fzOff = 0.148 * tMul;
  const bzOff = -0.165 * tMul;
  const isKit = dna.archetype === 'kit';
  const pollPos: Vec3 = isKit
    ? [0.0, 0.455, fzOff + 0.132]
    : [0.0, 0.478, fzOff + 0.146];

  const fFootX = 0.044 * sc;
  const bFootX = 0.048 * sc;
  const fzPaw = (fzOff + 0.008) * sc;
  const bzPaw = (bzOff - 0.036) * sc;

  return {
    sc,
    bodyCenterY: 0.340 * sc,
    neckPivot: [0.0, 0.365 * sc, (fzOff + 0.012) * sc],
    headPivot: [pollPos[0] * sc, pollPos[1] * sc, pollPos[2] * sc],
    legPivotY: 0.335 * sc,
    legPivotYZ: [fzOff * sc, bzOff * sc],
    legKneeY: [0.185 * sc, 0.138 * sc],
    legKneeZ: [(fzOff - 0.008) * sc, (bzOff - 0.048) * sc],
    tailPivot: [0.0, 0.368 * sc, (bzOff - 0.072) * sc],
    pawRestPos: [
      [-fFootX, 0.0, fzPaw + dna.fStrideL * sc],
      [ fFootX, 0.0, fzPaw + dna.fStrideR * sc],
      [-bFootX, 0.0, bzPaw + dna.bStrideL * sc],
      [ bFootX, 0.0, bzPaw + dna.bStrideR * sc],
    ],
  };
}

// -----------------------------------------------------------------------------
// DAINTY COMPACT 4-TOED JET-BLACK VULPINE PAWS AT y = 0.000
// -----------------------------------------------------------------------------
function addFoxPaw(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3,
  yawRad: number,
  sc: number,
  partKind: number,
  seedTag: number,
  sockBlack: Vec3
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const toW = (dx: number, dy: number, dz: number): Vec3 => [
    footBase[0] + (dx * cy + dz * sy) * sc,
    footBase[1] + dy * sc,
    footBase[2] + (-dx * sy + dz * cy) * sc,
  ];
  const nW = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy, ny, -nx * sy + nz * cy,
  ];

  const toeSpecs = [
    { x: -0.0115, z: 0.012, r: 0.0056, len: 0.020 },
    { x: -0.0040, z: 0.018, r: 0.0062, len: 0.024 },
    { x:  0.0040, z: 0.018, r: 0.0062, len: 0.024 },
    { x:  0.0115, z: 0.012, r: 0.0056, len: 0.020 },
  ];

  for (const toe of toeSpecs) {
    for (let it = 0; it <= 9; ++it) {
      const f = it / 9;
      const rad = toe.r * Math.sin(clamp(0.16 + f * 0.80, 0.0, 1.0) * Math.PI);
      const ringN = 12;
      for (let k = 0; k < ringN; ++k) {
        const a = (k / ringN) * Math.PI * 2.0 + (it & 1) * 0.25;
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = toe.x + ca * rad;
        const dy = Math.max(0.000, 0.0078 + sa * rad * 0.85);
        const dz = (toe.z - toe.len * 0.5) + f * toe.len;
        const col = jitterCol(sockBlack, rng, 0.004);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, Math.max(-0.2, sa), 0.35 * f);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 7, 0.0064 * sc, 1.0, seedTag, 0.42);
      }
    }
    for (let ic = 0; ic <= 4; ++ic) {
      const fc = ic / 4;
      const [px, py, pz] = toW(toe.x, 0.005 - fc * 0.0038, toe.z + toe.len * 0.50 + fc * 0.0062);
      const [nx, ny, nz] = nW(0.0, 0.45 - fc * 0.5, 0.85);
      b.push(px, py, pz, nx, ny, nz, COL_FOX_CLAW[0], COL_FOX_CLAW[1], COL_FOX_CLAW[2], partKind, 0, 0.0034 * sc, 1.0, seedTag, 0.90);
    }
  }

  for (let iy = 0; iy <= 7; ++iy) {
    const fy = iy / 7;
    for (let k = 0; k < 18; ++k) {
      const a = (k / 18) * Math.PI * 2.0 + (iy & 1) * 0.18;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rx = mix(0.0160, 0.0128, fy);
      const rz = mix(0.0200, 0.0150, fy);
      const [px, py, pz] = toW(ca * rx, fy * 0.021, -0.003 + sa * rz);
      const [nx, ny, nz] = nW(ca, 0.25, sa);
      const col = jitterCol(sockBlack, rng, 0.004);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 7, 0.0070 * sc, 0.98, seedTag, 0.42);
    }
  }
}

// -----------------------------------------------------------------------------
// GRACEFUL SILKY WHITE-TIPPED VULPINE BRUSH TAIL (EXACT 11215 & 11216 PROPORTIONS!)
// Seamless fiery russet root -> lush dark-dorsal grizzled brush -> feathery snowy-white tip!
// -----------------------------------------------------------------------------
function addFoxBrushTail(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  sc: number,
  brushMul: number,
  whiteTipStart: number,
  C: RedFoxCoatPalette,
  detailMul: number,
  seedTag: number
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const stepDist = (0.0042 / Math.max(0.72, detailMul)) * sc;
  const steps = Math.max(68, Math.round(totalLen / Math.max(0.0024, stepDist)));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  let uAxis = normalize3(1.0, 0.0, 0.0);
  const dot0 = uAxis[0] * t0[0] + uAxis[1] * t0[1] + uAxis[2] * t0[2];
  uAxis = normalize3(uAxis[0] - t0[0] * dot0, uAxis[1] - t0[1] * dot0, uAxis[2] - t0[2] * dot0);

  // Graceful plush cylindrical fox brush — sleek root tapering smoothly to full mid-brush & soft feathered tip!
  const radXCurve = [0.030, 0.042, 0.049, 0.049, 0.042, 0.024, 0.004];
  const radYCurve = [0.034, 0.046, 0.055, 0.055, 0.047, 0.027, 0.004];
  const ptBase = (0.0112 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(...cross3(tan, uAxis));

    const rx = sampleScalarCurve(radXCurve, t) * sc * brushMul;
    const ry = sampleScalarCurve(radYCurve, t) * sc * brushMul;
    const circum = Math.PI * 2.0 * Math.max(rx, ry);
    const ringN = Math.max(16, Math.round(circum / Math.max(0.0042, stepDist * 1.06)));
    const angOff = (is & 1) * (Math.PI / ringN);

    for (let layer = 0; layer < 2; ++layer) {
      const isOuter = layer === 1;
      const nCount = isOuter ? Math.round(ringN * 0.90) : ringN;
      for (let ic = 0; ic < nCount; ++ic) {
        const a = (ic / nCount) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.22;
        const ca = Math.cos(a), sa = Math.sin(a);
        const tJit = clamp(t + (rng() - 0.5) * (1.1 / steps), 0.0, 1.0);

        // Smooth directional fur-clump relief (soft plush edge, zero jagged blobs!)
        const furGrain = fbm3(ca * 5.2 + t * 14.0, sa * 5.2, t * 10.0 + layer * 1.7) - 0.5;
        const fluffR = isOuter ? (1.03 + furGrain * 0.18) : (0.86 + furGrain * 0.10);
        const backSweep = isOuter ? (0.010 * sc * smoothstepJS(0.04, 0.30, t)) : 0.0;

        const ox = uAxis[0] * (ca * rx * fluffR) + vAxis[0] * (sa * ry * fluffR) + tan[0] * backSweep;
        const oy = uAxis[1] * (ca * rx * fluffR) + vAxis[1] * (sa * ry * fluffR) + tan[1] * backSweep;
        const oz = uAxis[2] * (ca * rx * fluffR) + vAxis[2] * (sa * ry * fluffR) + tan[2] * backSweep;

        const nOut = normalize3(
          uAxis[0] * ca + vAxis[0] * sa + tan[0] * 0.30,
          uAxis[1] * ca + vAxis[1] * sa + tan[1] * 0.30,
          uAxis[2] * ca + vAxis[2] * sa + tan[2] * 0.30
        );

        // Seamless European Red Fox brush gradient (11215, 11216!):
        //   * Root (t = 0..0.24): glowing fiery russet matching the rump 1:1
        //   * Mid-brush (t = 0.20..whiteTipStart): warm russet under-brush + silky dark charcoal-brown dorsal shading
        //   * Tip (t > whiteTipStart): feathered creamy-white snowy brush tip!
        const featherT = tJit + furGrain * 0.09;
        const whiteTipM = smoothstepJS(whiteTipStart - 0.05, whiteTipStart + 0.07, featherT);
        const dorsalM = smoothstepJS(-0.45, 0.60, sa);
        const midDarkBand = smoothstepJS(0.16, 0.42, tJit) * (1.0 - smoothstepJS(whiteTipStart - 0.06, whiteTipStart + 0.05, featherT));

        let col = mixCol(C.tailUnder, C.tailBase, dorsalM * 0.80 + 0.20);
        col = mixCol(col, C.saddleFrost, smoothstepJS(0.12, 0.45, tJit) * (1.0 - whiteTipM) * clamp(0.18 + furGrain * 0.38, 0.0, 0.44));
        const darkWash = midDarkBand * (0.28 + dorsalM * 0.56) * clamp(0.55 + furGrain * 0.72, 0.15, 1.0);
        col = mixCol(col, C.tailDark, clamp(darkWash, 0.0, 0.86));
        col = mixCol(col, C.tailWhite, whiteTipM * 0.96);
        if (!isOuter) col = scaleCol(col, 0.80);

        const [r, g, bl] = jitterCol(col, rng, 0.008);
        const glyph = whiteTipM > 0.52 ? 10 : (darkWash > 0.48 ? 7 : 12);
        const sub = whiteTipM > 0.52 ? 0.64 : (darkWash > 0.48 ? 0.40 : 0.24);
        const sz = ptBase * mix(1.06, 0.68, t) * (isOuter ? 0.92 : 1.08);
        const rigP = mix(0.02, 1.00, tJit);
        b.push(p[0] + ox, p[1] + oy, p[2] + oz, nOut[0], nOut[1], nOut[2], r, g, bl, 0, glyph, sz, rigP, seedTag, sub);
      }
    }
  }
}

// =============================================================================
// TRUE-PROPORTION SILKY WATERTIGHT RED FOX SCULPTURE (v3 — ZERO POLKA DOTS!)
// =============================================================================
export function appendRedFox(
  b: PointCloudBuilder,
  seed: number,
  archetype: FoxArchetype = 'adult',
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  curledResting = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const dna = deriveRedFoxDNA(seed, archetype);
  const C = dna.coat;
  const isKit = archetype === 'kit';
  const rng = createRng((seed ^ 0x51f0c3a9) >>> 0);
  const sc = dna.bodyScale;
  const tMul = dna.torsoLenMul;
  const fl = dna.fluffMul;

  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);

  const xfLocal = (lx: number, ly: number, lz: number, nx: number, ny: number, nz: number): [Vec3, Vec3] => {
    let x = lx * sc, y = ly * sc, z = lz * sc;
    let rnx = nx, rny = ny, rnz = nz;
    if (curledResting) {
      const R = 0.145 * sc;
      const cz = -0.015 * sc;
      const kappa = 1.12 / R;
      const sRaw = z - cz;
      const sClamped = clamp(sRaw, -0.25 * sc, 0.22 * sc);
      const remZ = sRaw - sClamped;
      const phi = sClamped * kappa;
      const cP = Math.cos(phi), sP = Math.sin(phi);
      const dR = R - x;
      const bx = R - dR * cP;
      const bz = cz + dR * sP;
      x = bx + remZ * sP;
      z = bz + remZ * cP;
      const headDrop = smoothstepJS(0.08 * sc, 0.22 * sc, sRaw);
      y = Math.max(0.018 * sc, y - 0.250 * sc - headDrop * 0.105 * sc);
      const tnx = rnx * cP + rnz * sP;
      const tnz = -rnx * sP + rnz * cP;
      rnx = tnx; rnz = tnz;
    }
    const wx = ox + (x * cy + z * sy);
    const wy = oy + y;
    const wz = oz + (-x * sy + z * cy);
    const wnx = rnx * cy + rnz * sy;
    const wny = rny;
    const wnz = -rnx * sy + rnz * cy;
    return [[wx, wy, wz], [wnx, wny, wnz]];
  };

  // =========================================================================
  // CALIBRATED REAL EUROPEAN RED FOX PROPORTIONS (11215.jpg, 11216.jpg, 11217.jpg)
  //   * Shoulder/withers height: 0.415 m
  //   * Compact deep athletic torso: fzOff = +0.148, bzOff = -0.165 (50 cm chest-to-rump!)
  //   * Short, plush, proud neck sweeping forward-up so head sits naturally low & forward!
  // =========================================================================
  const fzOff = 0.148 * tMul;
  const bzOff = -0.165 * tMul;
  const pollPos: Vec3 = isKit
    ? [0.0, 0.455, fzOff + 0.132]
    : [0.0, 0.478, fzOff + 0.146];
  const neckMid: Vec3 = isKit
    ? [0.0, 0.402, fzOff + 0.068]
    : [0.0, 0.415, fzOff + 0.076];

  const headPitch = isKit ? 0.12 : 0.15;
  const chp = Math.cos(headPitch), shp = Math.sin(headPitch);
  const headToLocal = (hx: number, hy: number, hz: number): Vec3 => [
    pollPos[0] + hx,
    pollPos[1] + hy * chp - hz * shp,
    pollPos[2] + hy * shp + hz * chp,
  ];
  const localToHead = (lx: number, ly: number, lz: number): Vec3 => {
    const dy = ly - pollPos[1], dz = lz - pollPos[2];
    return [lx - pollPos[0], dy * chp + dz * shp, -dy * shp + dz * chp];
  };
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => normalize3(
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp
  );

  // Full, plush, natural European Red Fox head (11215, 11216, 11217, 11221!)
  // Shorter, fuller, balanced muzzle (11.8 cm from cranium — NEVER an anteater needle!)
  const hLen = (isKit ? 0.098 : 0.118) * dna.skullLenMul;
  const crMul = isKit ? 1.12 : 1.00;
  const pCranium = headToLocal(0.0,   0.008,  0.000);
  const pCheek   = headToLocal(0.036 * crMul, -0.015, 0.016); // Smoothly integrated plush cheeks (ZERO detached lumps!)
  const pFore    = headToLocal(0.0,   0.006,  hLen * 0.34);
  const pBridge  = headToLocal(0.0,  -0.010,  hLen * 0.66);
  const pNose    = headToLocal(0.0,  -0.018,  hLen * 0.96);
  const pJaw     = headToLocal(0.0,  -0.028,  0.020);
  const pChin    = headToLocal(0.0,  -0.028,  hLen * 0.86);

  const fShldX = 0.054 * fl, fKneeX = 0.046, fFootX = 0.044;
  const bHipX  = 0.058 * fl, bHockX = 0.049, bFootX = 0.048;
  const fStrideL = dna.fStrideL, fStrideR = dna.fStrideR;
  const bStrideL = dna.bStrideL, bStrideR = dna.bStrideR;

  const boxDist = (
    ax: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const dx = Math.max(x0 - ax, 0.0, ax - x1);
    const dy = Math.max(y0 - py, 0.0, py - y1);
    const dz = Math.max(z0 - pz, 0.0, pz - z1);
    return Math.hypot(dx, dy, dz);
  };

  const evalFoxSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, 0.14, 0.19, 0.49, bzOff - 0.16, fzOff + 0.16);
    const lbNeck  = boxDist(ax, py, pz, 0.0, 0.13, 0.24, 0.56, fzOff - 0.08, pollPos[2] + 0.09);
    const lbHead  = boxDist(ax, py, pz, 0.0, 0.11, 0.36, 0.58, pollPos[2] - 0.08, pollPos[2] + hLen + 0.05);
    const lbFront = boxDist(ax, py, pz, 0.0, 0.11, 0.01, 0.42, fzOff - 0.12, fzOff + 0.12);
    const lbBack  = boxDist(ax, py, pz, 0.0, 0.13, 0.01, 0.43, bzOff - 0.15, bzOff + 0.15);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. DEEP, PLUSH, ATHLETIC, UNIFORM-WIDTH TORSO (NO ferret tube, NO peanut butt! — 11215, 11216!)
    if (lbBody <= lbMin + 0.11) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 0.362, fzOff - 0.02, 0.072 * fl, 0.074 * fl, 0.105);
      // Deep warm furry ribcage (~18 cm deep from spine to lower chest fur!)
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 0.342, fzOff, 0.0, 0.348, bzOff + 0.02, 0.088 * fl, 0.080 * fl, 1.14);
      // Plush full rounded chest tapering smoothly into V-brisket (11217.jpg!)
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.312, fzOff + 0.024, 0.076 * fl, 0.092 * fl, 0.098);
      // Soft natural belly underline with gentle flank tuck-up before hind leg
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.292, fzOff - 0.01, 0.0, 0.324, bzOff + 0.04, 0.078 * fl, 0.064 * fl, 1.18);
      // Smooth continuous sloping croup (matches width of ribs so top view is a sleek teardrop, ZERO bulbous hips!)
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 0.348, bzOff - 0.01, 0.075 * fl, 0.078 * fl, 0.106);
      const dHaunch  = sdEllipsoid(ax, py, pz, 0.026, 0.315, bzOff - 0.028, 0.046 * fl, 0.074 * fl, 0.084);

      let dBody = smin(dWithers, dRibs, 0.056);
      dBody = smin(dBody, dChest, 0.056);
      dBody = smin(dBody, dBelly, 0.052);
      dBody = smin(dBody, dCroup, 0.056);
      dBody = smin(dBody, dHaunch, 0.048);
      d = dBody;
    }

    // 2. SHORT, THICK, PLUSH FOX NECK & FLUFFY COLLAR RUFF FLOWING SEAMLESSLY INTO SKULL (11215, 11216, 11217!)
    if (lbNeck <= Math.min(d, lbMin + 0.11) + 0.06) {
      const dNeckLo = sdOvalLimbCapsule(px, py, pz, 0.0, 0.340, fzOff + 0.005, neckMid[0], neckMid[1], neckMid[2], 0.076 * fl, 0.086 * fl, 0.064 * fl, 0.072 * fl);
      const dNeckHi = sdOvalLimbCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.016, pollPos[2] - 0.016, 0.064 * fl, 0.072 * fl, 0.052 * fl, 0.056 * fl);
      // Soft plush white throat/chest ruff blending forward-down smoothly
      const dBib    = sdTaperedCapsule(px, py, pz, 0.0, 0.295, fzOff + 0.056, neckMid[0], neckMid[1] + 0.015, neckMid[2] + 0.044, 0.066 * fl, 0.048 * fl, 1.06);
      let dNeck = smin(dNeckLo, dNeckHi, 0.050);
      dNeck = smin(dNeck, dBib, 0.052);
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.066);
    }

    // 3. PLUSH DOMED VULPINE CRANIUM, SMOOTHLY BLENDED FLUFFY CHEEKS & BALANCED TAPERED SNOUT!
    if (lbHead <= Math.min(d, lbMin + 0.10) + 0.04) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], 0.056 * crMul, 0.050 * crMul, 0.060 * crMul);
      // Softly merged lower-cheek fullness (creates the iconic round-to-wedge fox face with ZERO detached side pillows!)
      const dCheek = sdEllipsoid(ax, py, pz, pCheek[0], pCheek[1], pCheek[2], 0.036 * fl, 0.032 * fl, 0.044 * fl);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], 0.042 * crMul, 0.030, 0.046);
      // Natural medium-slender snout with soft forehead stop & rounded nose tip!
      const dMuz0  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.004, pCranium[2] + 0.010, pFore[0], pFore[1], pFore[2], 0.044 * crMul, 0.033 * crMul, 1.05);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pFore[0], pFore[1] - 0.004, pFore[2], pBridge[0], pBridge[1], pBridge[2], 0.031, 0.022, 1.06);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], 0.021, 0.0138, 1.02);
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1], pJaw[2], pChin[0], pChin[1], pChin[2], 0.028, 0.0122, 1.06);

      let dHead = smin(dCran, dCheek, 0.038);
      dHead = smin(dHead, dJaw, 0.030);
      dHead = smin(dHead, dMuz0, 0.026);
      dHead = smin(dHead, dMuz1, 0.020);
      dHead = smin(dHead, dMuz2, 0.016);
      dHead = smin(dHead, dJawLn, 0.018);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.048);
    }

    // 4. TALL, STRAIGHT, SLENDER ATHLETIC FRONT LEGS (11215, 11216, 11217!)
    if (lbFront <= Math.min(d, lbMin + 0.10) + 0.05) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.004 + fS * 0.12;
      const eZ  = fzOff - 0.022 + fS * 0.24;
      const cZ  = fzOff - 0.004 + fS * 0.68;
      const pZ  = fzOff + 0.008 + fS;

      const dShld  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.88, 0.340, shZ, fShldX * 0.94, 0.235, eZ, 0.036, 0.044, 0.024, 0.030);
      const dElbow = sdEllipsoid(ax, py, pz, fShldX * 0.94, 0.236, eZ - 0.005, 0.020, 0.023, 0.025);
      const dFArm  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.94, 0.235, eZ, fKneeX, 0.098, cZ, 0.0225, 0.0275, 0.0138, 0.0165);
      const dCarp  = sdEllipsoid(ax, py, pz, fKneeX, 0.098, cZ + 0.002, 0.0140, 0.0162, 0.0162);
      const dMeta  = sdOvalLimbCapsule(ax, py, pz, fKneeX, 0.098, cZ, fFootX, 0.016, pZ, 0.0130, 0.0154, 0.0132, 0.0156);

      let dFront = smin(dShld, dElbow, 0.016);
      dFront = smin(dFront, dFArm, 0.018);
      dFront = smin(dFront, dCarp, 0.010);
      dFront = smin(dFront, dMeta, 0.012);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.046);
    }

    // 5. POISED, GRACEFULLY ANGULATED HIND LEGS (NO exaggerated crouch! — 11215, 11216!)
    if (lbBack <= Math.min(d, lbMin + 0.10) + 0.05) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const stZ = bzOff + 0.038 + bS * 0.16;
      const hkZ = bzOff - 0.048 + bS * 0.56;
      const psZ = bzOff - 0.036 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.86, 0.340, bzOff, bHipX * 0.92, 0.245, stZ, 0.048 * fl, 0.062 * fl, 0.034, 0.044);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.92, 0.245, stZ, bHockX, 0.135, hkZ + 0.004, 0.031, 0.040, 0.0150, 0.0205);
      const dHock  = sdEllipsoid(ax, py, pz, bHockX, 0.137, hkZ - 0.004, 0.0148, 0.0198, 0.0218);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, bHockX, 0.135, hkZ, bFootX, 0.016, psZ, 0.0136, 0.0172, 0.0134, 0.0158);

      let dBack = smin(dThigh, dGask, 0.026);
      dBack = smin(dBack, dHock, 0.012);
      dBack = smin(dBack, dMetat, 0.012);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.048);
    }

    return d;
  };

  const evalFoxGradRaw = (x: number, y: number, z: number): Vec3 => {
    const e = 0.0014;
    const f1 = evalFoxSDF(x + e, y - e, z - e);
    const f2 = evalFoxSDF(x - e, y - e, z + e);
    const f3 = evalFoxSDF(x - e, y + e, z - e);
    const f4 = evalFoxSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const neckAxisT = clamp(((y - 0.340) * 0.65 + (z - (fzOff - 0.01)) * 0.76) / 0.24, 0.0, 1.0);
    const inNeckOrHead = isHead || (z > fzOff + 0.02 && y > 0.315) || (y > 0.42 && z > fzOff - 0.03);
    if (inNeckOrHead) {
      return [1, isHead ? 1.0 : smoothstepJS(0.06, 0.94, neckAxisT)];
    }
    if (y < 0.300 && z > 0.00) {
      return [x < 0 ? 2 : 3, clamp((0.300 - y) / 0.285, 0.0, 1.0)];
    }
    if (y < 0.310 && z < -0.04) {
      return [x < 0 ? 4 : 5, clamp((0.310 - y) / 0.295, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // ULTRA-DENSE CONTINUOUS WATERTIGHT SURFACE EXTRACTOR (EXACT ROYAL STAG / HIND RECIPE!)
  // ZERO random floating dots, ZERO polka-dots — pure silky combed fur at 0.0040 m resolution!
  // =========================================================================
  const xMin = -0.15, xMax = 0.15;
  const yMin =  0.014, yMax = 0.58;
  const zMin = bzOff - 0.16, zMax = pollPos[2] + hLen + 0.04;
  const B = 0.024;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 6 : 4;
  const subLeg  = isSolo ? 7 : 5;
  const subHead = isSolo ? 9 : 6;

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 1.0) / cell) & 1023;
    const iy = Math.floor((y + 0.5) / cell) & 1023;
    const iz = Math.floor((z + 1.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B, cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B, cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B, cz = z0 + B * 0.5;

        const dBlock = evalFoxSDF(cx, cy0, cz);
        if (dBlock < -0.015 && dBlock > -0.042 && cy0 > 0.22) {
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          const [[iwX, iwY, iwZ]] = xfLocal(cx, cy0, cz, 0, 1, 0);
          const shaded = scaleCol(C.coatRich, 0.48);
          b.push(iwX, iwY, iwZ, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.018 * sc, rp, seedTag, 0.20);
        }
        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.07 && hcB[2] < hLen + 0.05 && Math.hypot(hcB[0], hcB[1]) < 0.11 && cy0 > 0.37);
        const blockLowerLeg = (!blockNearHead && cy0 < 0.25);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;
              if (Math.abs(evalFoxSDF(vx, vy, vz)) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalFoxSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalFoxGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0005) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx; y -= step * gy; z -= step * gz;
                dVal = evalFoxSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.005 || y < 0.015) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const headMask = smoothstepJS(-0.056, -0.012, hCoord[2])
                             * (1.0 - smoothstepJS(0.072, 0.106, Math.hypot(hCoord[0], hCoord[1])))
                             * smoothstepJS(0.385, 0.425, y);
              const isHeadRegion = headMask > 0.05;
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 3-tap analytical SDF crease AO
              const ao1 = clamp(evalFoxSDF(x + nSurf[0] * 0.014, y + nSurf[1] * 0.014, z + nSurf[2] * 0.014) / 0.014, 0.0, 1.0);
              const ao2 = clamp(evalFoxSDF(x + nSurf[0] * 0.036, y + nSurf[1] * 0.036, z + nSurf[2] * 0.036) / 0.036, 0.0, 1.0);
              const ao3 = clamp(evalFoxSDF(x + nSurf[0] * 0.082, y + nSurf[1] * 0.082, z + nSurf[2] * 0.082) / 0.082, 0.0, 1.0);
              const sdfAO = mix(0.40, 1.0, clamp(ao1 * 0.48 + ao2 * 0.34 + ao3 * 0.18, 0.0, 1.0));

              // Biological combed directional fur-growth flow field (EXACT Stag/Hind quality!)
              let fDir: Vec3;
              if (headMask > 0.5) {
                fDir = hCoord[1] > -0.005 ? headNormLocal(Math.sign(x) * 0.28, -0.10, -0.94) : headNormLocal(Math.sign(x) * 0.55, -0.35, -0.74);
              } else if (y < 0.25) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff - 0.02) {
                fDir = normalize3(Math.sign(x) * 0.18, -0.82, -0.54);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              const strandFine  = fbm3(uAcross * 112.0, uAlong * 16.0, uDepth * 44.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 38.0 + 3.1, uAlong * 10.0 - 1.7, uDepth * 26.0) - 0.5;
              const macroPelage = fbm3(x * 8.0, y * 8.0, z * 8.0) - 0.5;
              const featherN    = (fbm3(x * 22.0, y * 22.0, z * 22.0) - 0.5) * 0.065;

              const normPerturb = headMask > 0.5 ? 0.16 : (y < 0.24 ? 0.18 : 0.32);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.60),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.60),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.60)
              );

              // Silky glowing coppery-russet European Red Fox pelage (ZERO spots, pure combed strand depth!)
              const coatTone = clamp(0.46 + strandFine * 0.68 + tuftClump * 0.44 + macroPelage * 0.34, 0.0, 1.0);
              let col = coatTone < 0.40
                ? mixCol(C.coatDeep, C.coatRich, coatTone / 0.40)
                : mixCol(C.coatRich, C.coatWarm, (coatTone - 0.40) / 0.60);
              col = scaleCol(col, 0.84 + (strandFine + 0.5) * 0.34);
              let sub = 0.24;
              let glyph = strandFine > 0.07 ? 12 : (strandFine < -0.07 ? 3 : (tuftClump > 0.03 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Soft, silky silvery-taupe grizzled back & flank frost (EXACT 11215 & 11216 sheen, ZERO dots!)
              const frostZ = smoothstepJS(fzOff - 0.03, bzOff + 0.03, z + featherN * 0.8);
              const frostY = smoothstepJS(0.27, 0.40, y);
              const frostGrain = clamp(0.32 + strandFine * 0.72 + tuftClump * 0.36, 0.0, 0.82);
              if (frostZ > 0.04 && frostY > 0.04) {
                col = mixCol(col, C.saddleFrost, frostZ * frostY * frostGrain * 0.52);
              }

              // 2. Subtle dark dorsal spine & Cross-Fox shoulder-cross wash
              const dorsalM = smoothstepJS(0.56, 0.94, nSurf[1]) * (1.0 - smoothstepJS(0.028, 0.068, Math.abs(x)));
              const shldCross = smoothstepJS(0.02, 0.12, 0.12 - Math.abs(z - (fzOff - 0.01))) * smoothstepJS(0.28, 0.40, y);
              col = mixCol(col, C.dorsalSpine, clamp((dorsalM + shldCross * 0.70) * C.crossStrength, 0.0, 0.85));

              // 3. PLUSH CREAMY-WHITE THROAT BIB, CHEST RUFF & VENTRAL BELLY (soft fur-feathered transitions!)
              const bibFront = smoothstepJS(fzOff - 0.04, fzOff + 0.10, z + featherN * 0.70)
                             * smoothstepJS(0.08, 0.60, nSurf[2] - nSurf[1] * 0.45)
                             * (1.0 - smoothstepJS(0.044, 0.084, Math.abs(x) + featherN * 0.25))
                             * smoothstepJS(0.22, 0.30, y)
                             * (1.0 - smoothstepJS(0.42, 0.47, y));
              const bellyW = clamp(
                smoothstepJS(0.32, 0.23, y + featherN * 0.35)
                * smoothstepJS(-0.08, -0.74, nSurf[1] + strandFine * 0.20)
                * smoothstepJS(bzOff - 0.02, bzOff + 0.08, z)
                * (1.0 - smoothstepJS(fzOff + 0.04, fzOff + 0.14, z)),
                0.0, 1.0
              );
              const whiteUnderM = clamp(Math.max(bibFront * 0.96, bellyW * 0.90), 0.0, 1.0);
              if (whiteUnderM > 0.04) {
                const softRuffShade = clamp(0.24 - strandFine * 0.45 - tuftClump * 0.35, 0.0, 0.55);
                const wCol = mixCol(C.whiteBib, C.whiteShadow, softRuffShade * (0.35 + bibFront * 0.45));
                col = mixCol(col, wCol, whiteUnderM * 0.94);
                sub = 0.60;
                glyph = strandFine > 0.0 ? 10 : 12;
              }

              // 4. SLEEK DEEP JET-BLACK "SOCKS" (STOCKINGS) + CREAMY INNER HIND HOCKS (11215, 11216!)
              if (y < 0.265) {
                const isFrontLeg = z > 0.0;
                const innerSide = (x * nSurf[0] < -0.15) ? smoothstepJS(-0.15, -0.65, x * nSurf[0] / Math.max(Math.abs(x), 0.01)) : 0.0;
                if (!isFrontLeg && innerSide > 0.15 && y > 0.075) {
                  col = mixCol(col, C.whiteBib, innerSide * smoothstepJS(0.075, 0.19, y) * 0.80);
                }
                const frontShinBias = smoothstepJS(-0.10, 0.65, nSurf[2]) * 0.052;
                const sockTop = (isFrontLeg ? 0.195 : 0.140) * dna.sockHeightMul + frontShinBias + featherN * 0.34;
                const sockBlendM = smoothstepJS(sockTop + 0.040, sockTop - 0.010, y);
                const sockCoreM  = smoothstepJS(sockTop + 0.008, sockTop - 0.042, y);
                if (sockBlendM > 0.04) {
                  col = mixCol(col, C.sockBlend, sockBlendM * 0.80);
                  col = mixCol(col, C.sockBlack, sockCoreM * 0.96);
                  if (sockCoreM > 0.40) { sub = 0.42; glyph = 7; }
                }
              }

              // 5. BEAUTIFUL SCULPTED VULPINE FACE: GLOWING RUSSET FOREHEAD/BRIDGE, SOFT WHITE CHEEKS & BLACK NOSE!
              if (headMask > 0.02) {
                const uH = clamp((hCoord[2] + 0.054) / (hLen + 0.054), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                let hCol = mixCol(C.coatRich, C.coatWarm, clamp(0.50 + strandFine * 0.42 - uH * 0.24, 0.0, 1.0));
                if (uH < 0.36 && hy > 0.018) {
                  hCol = mixCol(hCol, C.coatDeep, (1.0 - uH / 0.36) * 0.26);
                }

                // Crisp creamy-white cheeks, upper lip & lower chin curving naturally up around cheek ruffs (11215, 11216!)
                const cheekLineY = mix(-0.002, -0.018, smoothstepJS(0.18, 0.86, uH)) + featherN * 0.07;
                const whiteFaceM = smoothstepJS(cheekLineY + 0.009, cheekLineY - 0.007, hy)
                                 * smoothstepJS(0.08, 0.24, uH)
                                 * (1.0 - smoothstepJS(0.90, 0.97, uH));
                if (whiteFaceM > 0.04) {
                  const ruffCol = mixCol(C.whiteBib, C.whiteShadow, clamp(0.10 - strandFine * 0.28, 0.0, 0.30));
                  hCol = mixCol(hCol, ruffCol, whiteFaceM * 0.95);
                }

                // Soft dark lacrimal tear-marks from inner eye corners toward upper lip
                const tearLineY = mix(0.004, -0.018, clamp((uH - 0.42) / 0.46, 0.0, 1.0));
                const tearLineX = mix(0.026, 0.012, clamp((uH - 0.42) / 0.46, 0.0, 1.0));
                const dTear = Math.hypot((hy - tearLineY) * 1.45, (absHx - tearLineX) * 1.15);
                if (uH > 0.40 && uH < 0.88 && dTear < 0.0095) {
                  hCol = mixCol(hCol, C.tearDark, (1.0 - smoothstepJS(0.003, 0.0095, dTear)) * 0.72);
                }

                col = mixCol(col, hCol, headMask);
                if (whiteFaceM * headMask > 0.45) { sub = 0.60; glyph = 10; }

                // Glossy wet jet-black button nose + nostrils + philtrum!
                const noseFront = smoothstepJS(0.892, 0.942, uH);
                const noseUpper = smoothstepJS(-0.026, -0.014, hy) * (1.0 - smoothstepJS(-0.001, 0.008, hy));
                const noseW = hy > -0.016 ? 0.0135 : 0.0070;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.74, noseW * 1.12, absHx)) * headMask;
                if (noseMask > 0.22) {
                  const dNostril = Math.hypot((absHx - 0.0054) * 1.2, (hy - (-0.0145)) * 1.45);
                  const philtrum = (absHx < 0.0016 && hy < -0.015 && uH > 0.93);
                  if ((dNostril < 0.0035 && uH > 0.920) || philtrum) {
                    col = COL_FOX_NOSTRIL; sub = 0.84;
                  } else {
                    const peb = (vnoise3(x * 420.0, y * 420.0, z * 420.0) - 0.5) * 0.20;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_FOX_NOSE, clamp(noseMask * 1.22, 0.0, 1.0));
                    sub = 0.96;
                  }
                  glyph = 0;
                } else if (headMask > 0.4) {
                  const mouthSeam = smoothstepJS(0.56, 0.72, uH) * (1.0 - smoothstepJS(0.94, 0.98, uH))
                                  * (1.0 - smoothstepJS(0.0015, 0.0046, Math.abs(hy - (-0.024))));
                  if (mouthSeam > 0.16) col = mixCol(col, COL_FOX_LIP_DARK, mouthSeam * 0.84);
                }
              }

              if (sub < 0.85) col = scaleCol(col, sdfAO);

              const [r, g, bl] = jitterCol(col, rng, 0.008);
              const [[pxW, pyW, pzW], [nxW, nyW, nzW]] = xfLocal(x, y, z, finalN[0], finalN[1], finalN[2]);
              const ptSz = cell * (isHeadRegion ? 2.24 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED VULPINE FEATURES (AMBER EYES, BROAD TRIANGULAR EARS, BRUSH TAIL, PAWS)
  // =========================================================================

  // 1. EXPRESSIVE FORWARD-SET GOLDEN-AMBER VERTICAL-SLIT VULPINE EYES (11216, 11217!)
  const eyeZ = hLen * 0.34;
  for (const side of [-1, 1]) {
    let ex = side * (isKit ? 0.032 : 0.031);
    const ey = 0.011;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      ex -= side * evalFoxSDF(loc[0], loc[1], loc[2]) * 0.85;
    }
    const eyeR = isKit ? 0.0148 : 0.0132;
    const eYaw = side * 0.38;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));

    for (let k = 0; k < 36; ++k) {
      const a = (k / 36) * Math.PI * 2.0;
      const slant = 0.24 * Math.cos(a) * side;
      const dy = Math.sin(a) * eyeR * 0.72 + slant * eyeR * 0.40;
      const du = Math.cos(a) * eyeR * 1.15;
      const dx = side * (0.0018 * ec) - side * du * es;
      const dz = 0.0018 * es + du * ec;
      const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
      const nLoc = headNormLocal(side * ec * 0.7, dy * 18.0, es + 0.55);
      const [[px, py, pz], [nx, ny, nz]] = xfLocal(loc[0], loc[1], loc[2], nLoc[0], nLoc[1], nLoc[2]);
      b.push(px, py, pz, nx, ny, nz, 0.012, 0.009, 0.008, 1, 0, 0.0046 * sc, 1.0, seedTag, 0.30);
    }

    const irisLayers = [
      { fx: 0.92, fy: 0.66, n: 28, col: COL_FOX_EYE_OUTER, out: 0.0024, sub: 0.985 },
      { fx: 0.68, fy: 0.52, n: 24, col: COL_FOX_EYE_IRIS,  out: 0.0032, sub: 0.985 },
      { fx: 0.42, fy: 0.36, n: 18, col: COL_FOX_EYE_IRIS,  out: 0.0038, sub: 0.985 },
      { fx: 0.14, fy: 0.48, n: 16, col: [0.002, 0.002, 0.003] as Vec3, out: 0.0044, sub: 0.988 },
    ];
    for (const rg of irisLayers) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const slant = 0.20 * Math.cos(a) * side;
        const dy = Math.sin(a) * eyeR * rg.fy + slant * eyeR * 0.30;
        const du = Math.cos(a) * eyeR * rg.fx;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 18.0, es + 0.55);
        const [[px, py, pz], [nx, ny, nz]] = xfLocal(loc[0], loc[1], loc[2], nLoc[0], nLoc[1], nLoc[2]);
        const col = curledResting ? [0.012, 0.009, 0.008] : rg.col;
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, 0, 0.0046 * sc, 1.0, seedTag, curledResting ? 0.30 : rg.sub);
      }
    }

    if (!curledResting) {
      const c1 = headToLocal(ex + side * 0.0048 * ec - side * 0.0020 * es, ey + 0.0028, eyeZ + 0.0048 * es + 0.0024);
      const [[c1x, c1y, c1z]] = xfLocal(c1[0], c1[1], c1[2], side * 0.45, 0.50, 0.74);
      b.push(c1x, c1y, c1z, side * 0.45, 0.50, 0.74, 0.99, 0.99, 1.00, 1, 0, 0.0034 * sc, 1.0, seedTag, 0.992);
    }
  }

  // 2. BROAD-BASED PLUSH POINTED TRIANGULAR BLACK-BACKED EUROPEAN FOX EARS (9.6 cm — 11215, 11216, 11217!)
  const earLen = 0.096 * dna.earScale;
  const earMaxW = 0.066 * dna.earScale;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.032 * crMul, 0.036 * crMul, -0.006];
    const eDir = isLeft ? dna.earDirL : dna.earDirR;
    const rawCup: Vec3 = isLeft ? [-0.14, 0.05, 0.99] : [0.14, 0.05, 0.99];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(32 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0082 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      for (let iv = 0; iv <= vSteps; ++iv) {
        const u = clamp((iu + (rng() - 0.5) * 0.85) / uSteps, 0.0, 1.0);
        const v = clamp(((iv + (rng() - 0.5) * 0.85) / vSteps) * 2.0 - 1.0, -1.0, 1.0);
        const absV = Math.abs(v);
        // Classic broad plush fox ear triangle (wide seated base tapering smoothly to a crisp pointed tip!)
        const env = u < 0.24
          ? mix(0.74, 1.0, safePow(u / 0.24, 0.72))
          : safePow(clamp(1.0 - (u - 0.24) / 0.76, 0.0, 1.0), 0.80);
        const halfW = earMaxW * 0.5 * Math.max(0.05, env);
        const cupDepth = (1.0 - v * v) * 0.011 * Math.sin(clamp(0.08 + u * 0.92, 0.0, 1.0) * Math.PI);

        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * cupDepth;
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * cupDepth;
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * cupDepth;

        for (const surf of [1, -1]) {
          const innerFluff = (surf > 0 && u < 0.80 && absV < 0.82) ? (0.0042 * (1.0 - u) * (0.6 + rng() * 0.8)) : 0.0;
          const thk = surf * mix(0.0056, 0.0022, u) + innerFluff;
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.34),
            eCup[1] * surf + eWid[1] * (v * 0.34),
            eCup[2] * surf + eWid[2] * (v * 0.34)
          );
          const [[px, py, pz], [nx, ny, nz]] = xfLocal(loc[0], loc[1], loc[2], nLoc[0], nLoc[1], nLoc[2]);

          const rimBlack = smoothstepJS(0.74, 0.97, u) * 0.94 + smoothstepJS(0.76, 0.98, absV) * 0.88;
          const hairNoise = fbm3(u * 16.0, v * 14.0, side * 3.7);
          const whiteTufts = clamp(
            ((1.0 - smoothstepJS(0.20, 0.88, u)) * 0.92 + smoothstepJS(0.22, 0.74, absV) * 0.78)
            * (0.72 + hairNoise * 0.62) * (1.0 - smoothstepJS(0.76, 0.94, absV)),
            0.0, 1.0
          );
          const innerShade = surf > 0 ? mix(0.76, 1.0, absV * 0.40 + u * 0.60) : 1.0;

          let col: Vec3;
          if (surf > 0) {
            col = mixCol(COL_FOX_EAR_INNER, COL_FOX_EAR_TUFT, whiteTufts * 0.95);
            col = scaleCol(mixCol(col, COL_FOX_EAR_BACK, clamp(rimBlack, 0.0, 0.95)), innerShade);
          } else {
            const blackBackM = smoothstepJS(0.16, 0.42, u + (hairNoise - 0.5) * 0.10);
            col = mixCol(C.coatRich, COL_FOX_EAR_BACK, clamp(blackBackM * 0.95 + rimBlack * 0.5, 0.0, 0.98));
          }
          col = jitterCol(col, rng, 0.007);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 7, earPtSz, 1.0, seedTag, surf > 0 ? 0.60 : 0.42);
        }
      }
    }
  }

  // 3. SEAMLESS PLUSH WHITE-TIPPED BRUSH TAIL (42 cm long — flows directly out of the sloping russet croup!)
  const tLen = 0.42 * dna.tailLenMul;
  const tailZ0 = bzOff - 0.072;
  const tailCtrlLocal: Vec3[] = [
    [0.0, 0.368, tailZ0],
    [0.0, 0.315, tailZ0 - tLen * 0.24],
    [0.0, 0.225, tailZ0 - tLen * 0.52],
    [0.0, 0.138, tailZ0 - tLen * 0.78],
    [0.0, 0.094, tailZ0 - tLen * 1.00],
  ];
  if (curledResting) {
    const wrapPts: Vec3[] = [];
    const R = 0.145 * sc;
    const cz = -0.015 * sc;
    const kappa = 1.12 / R;
    const phi0 = (tailZ0 * sc - cz) * kappa;
    for (let k = 0; k < 7; ++k) {
      const f = k / 6;
      const phi = phi0 - f * 2.75;
      const rad = R + (0.044 + Math.sin(f * Math.PI) * 0.026) * sc;
      const x = R - rad * Math.cos(phi);
      const z = cz + rad * Math.sin(phi);
      const y = (0.072 + Math.sin(f * Math.PI) * 0.022) * sc;
      wrapPts.push([ox + (x * cy + z * sy), oy + y, oz + (-x * sy + z * cy)]);
    }
    addFoxBrushTail(b, rng, wrapPts, sc, dna.tailBrushMul, dna.whiteTipStart, C, detailMul, seedTag);
  } else {
    const worldTailCtrl = tailCtrlLocal.map((q): Vec3 => [
      ox + (q[0] * cy + q[2] * sy) * sc,
      oy + q[1] * sc,
      oz + (-q[0] * sy + q[2] * cy) * sc,
    ]);
    addFoxBrushTail(b, rng, worldTailCtrl, sc, dna.tailBrushMul, dna.whiteTipStart, C, detailMul, seedTag);
  }

  // 4. FOUR DAINTY JET-BLACK 4-TOED FOX PAWS AT y = 0.000
  if (!curledResting) {
    const xfPaw = (lx: number, ly: number, lz: number): Vec3 => [
      ox + (lx * cy + lz * sy) * sc,
      oy + ly * sc,
      oz + (-lx * sy + lz * cy) * sc,
    ];
    addFoxPaw(b, rng, xfPaw(-fFootX, 0.000, fzOff + 0.008 + fStrideL), yawRad, sc, 2, seedTag, C.sockBlack);
    addFoxPaw(b, rng, xfPaw( fFootX, 0.000, fzOff + 0.008 + fStrideR), yawRad, sc, 3, seedTag, C.sockBlack);
    addFoxPaw(b, rng, xfPaw(-bFootX, 0.000, bzOff - 0.036 + bStrideL), yawRad, sc, 4, seedTag, C.sockBlack);
    addFoxPaw(b, rng, xfPaw( bFootX, 0.000, bzOff - 0.036 + bStrideR), yawRad, sc, 5, seedTag, C.sockBlack);
  }
}

export function generateRedFoxScene(seed: number, view: RedFoxView): GeneratedRedFoxCloud {
  const b = new PointCloudBuilder();
  if (view === 'adult') {
    appendRedFox(b, seed, 'adult', 0, 0, 0, 0, false, 1.0, 0.12);
  } else if (view === 'vixen') {
    appendRedFox(b, seed, 'vixen', 0, 0, 0, 0, false, 1.0, 0.36);
  } else if (view === 'kit') {
    appendRedFox(b, seed, 'kit', 0, 0, 0, 0, false, 1.0, 0.68);
  } else {
    appendRedFox(b, seed,       'adult', -0.44, 0.0,  0.14,  0.34, false, 0.80, 0.12);
    appendRedFox(b, seed + 17,  'vixen',  0.38, 0.0, -0.06, -0.78, true,  0.80, 0.42);
    appendRedFox(b, seed + 43,  'kit',    0.04, 0.0,  0.48, -0.28, false, 0.82, 0.74);
  }
  return b.build(seed);
}

// =============================================================================
// WEBGL2 SHADERS — SKY, GROUND SHADOW / MOSS BED, ZERO-TEAR RED FOX RIG, MEADOW REED FX
// =============================================================================
const SKY_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uGroundCol;
uniform vec3 uSunCol;
uniform float uStudioMode;
out vec4 outColor;
void main() {
  if (uStudioMode > 0.5) {
    float vig = 1.0 - smoothstep(0.35, 1.05, length(vUv - vec2(0.5, 0.48)) * 1.15);
    vec3 studio = mix(vec3(0.84, 0.86, 0.89), vec3(0.96, 0.97, 0.98), vig * 0.8 + vUv.y * 0.2);
    outColor = vec4(studio, 1.0);
    return;
  }
  float h = clamp((vUv.y - 0.34) / 0.66, 0.0, 1.0);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, pow(h, 0.62));
  float haze = exp(-abs(vUv.y - 0.36) * 14.0);
  sky = mix(sky, uSkyHorizon * 1.06 + uSunCol * 0.14, haze * 0.48);
  vec3 ground = mix(uGroundCol * 0.55, uGroundCol, smoothstep(0.0, 0.36, vUv.y));
  vec3 col = mix(ground, sky, smoothstep(0.33, 0.37, vUv.y));
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const SHADOW_VS = `#version 300 es
precision highp float;
uniform mat4 uViewProj;
uniform vec2 uCenterXZ;
uniform float uHalfExtent;
out vec2 vWorldXZ;
void main() {
  const vec2 c[6] = vec2[6](
    vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
    vec2(-1.0, -1.0), vec2(1.0, 1.0), vec2(-1.0, 1.0)
  );
  vec2 xz = uCenterXZ + c[gl_VertexID] * uHalfExtent;
  vWorldXZ = xz;
  gl_Position = uViewProj * vec4(xz.x, 0.001, xz.y, 1.0);
}
`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vWorldXZ;
uniform vec2 uPawFL;
uniform vec2 uPawFR;
uniform vec2 uPawBL;
uniform vec2 uPawBR;
uniform vec4 uPawAlpha;
uniform vec2 uBodyXZ;
uniform vec2 uSunShift;
uniform float uLiftFade;
uniform float uRestBlend;
uniform float uBedMossAmt;
uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform float uStudioMode;
uniform float uIsDen;
out vec4 outColor;

float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  if (uIsDen > 0.5) {
    float r = length(vWorldXZ - vec2(0.0, 0.14));
    float s = exp(-r * r * 1.45) * 0.42;
    outColor = vec4(0.03, 0.04, 0.03, s);
    return;
  }

  float sh = 0.0;
  vec2 bRel = (vWorldXZ - (uBodyXZ + uSunShift * 0.18));
  float bEll = length(vec2(bRel.x / 0.22, bRel.y / 0.40));
  sh = max(sh, exp(-bEll * bEll * 2.2) * 0.42 * uLiftFade * (1.0 - uRestBlend * 0.72));

  sh = max(sh, exp(-dot(vWorldXZ - uPawFL, vWorldXZ - uPawFL) * 280.0) * 0.56 * uPawAlpha.x);
  sh = max(sh, exp(-dot(vWorldXZ - uPawFR, vWorldXZ - uPawFR) * 280.0) * 0.56 * uPawAlpha.y);
  sh = max(sh, exp(-dot(vWorldXZ - uPawBL, vWorldXZ - uPawBL) * 280.0) * 0.56 * uPawAlpha.z);
  sh = max(sh, exp(-dot(vWorldXZ - uPawBR, vWorldXZ - uPawBR) * 280.0) * 0.56 * uPawAlpha.w);

  vec2 restRel = vWorldXZ - vec2(0.14, -0.02);
  float rRest = length(restRel);
  sh = max(sh, exp(-rRest * rRest * 14.0) * 0.64 * uRestBlend);

  vec3 baseCol = uStudioMode > 0.5 ? vec3(0.08, 0.09, 0.11) : vec3(0.03, 0.04, 0.02);
  float alpha = sh;

  if (uBedMossAmt > 0.02 && uStudioMode < 0.5) {
    float bedMask = (1.0 - smoothstep(0.24, 0.58, rRest)) * uBedMossAmt;
    float leafN = hash2(floor(vWorldXZ * 48.0));
    vec3 mossCol = mix(vec3(0.10, 0.18, 0.05), vec3(0.25, 0.13, 0.05), smoothstep(0.42, 0.78, leafN));
    mossCol = mix(mossCol, vec3(0.32, 0.18, 0.06), uAutumnAmt * 0.6);
    mossCol = mix(mossCol, vec3(0.55, 0.58, 0.62), uWinterAmt * 0.65);
    mossCol *= (1.0 - sh * 0.72);
    baseCol = mix(baseCol, mossCol, bedMask * 0.85);
    alpha = max(alpha, bedMask * 0.78);
  }

  if (alpha < 0.008) discard;
  outColor = vec4(baseCol, clamp(alpha, 0.0, 0.85));
}
`;

const RED_FOX_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr;
layout(location = 4) in vec2 aLife;

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform float uScale;
uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform float uBodyCenterY;
uniform float uSpineFlex;
uniform float uBreath;
uniform float uCurlAmt;
uniform float uEyeClose;
uniform vec3 uNeckPivot;
uniform vec3 uHeadPivot;
uniform vec3 uNeckAngles;
uniform float uNeckStretch;
uniform vec3 uHeadAngles;
uniform vec2 uEarParams;
uniform vec2 uLegPivotYZ;
uniform float uLegPivotY;
uniform vec2 uLegKneeY;
uniform vec2 uLegKneeZ;
uniform vec4 uLegUpper;
uniform vec4 uLegLower;
uniform vec2 uLegSplay;
uniform float uLegFold;
uniform vec3 uTailPivot;
uniform vec4 uTailParams;
uniform float uIsDen;
uniform float uStillFreeze;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vSubTag;

float safePow(float x, float e) { return x > 0.0 ? pow(x, e) : 0.0; }
vec3 safePow3(vec3 v, vec3 e) { return vec3(safePow(v.x, e.x), safePow(v.y, e.y), safePow(v.z, e.z)); }
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
vec3 rotZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }

void main() {
  float part = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float rig = aAttr.w;
  float animSeed = aLife.x;
  float subTag = aLife.y;

  vSubTag = subTag;
  vec3 pos = aPos;
  vec3 N = normalize(aNormal);
  vec3 albedo = aColor;
  float activeM = 1.0 - uStillFreeze;

  float isMainCoat = 1.0 - smoothstep(0.32, 0.38, subTag);
  if (isMainCoat > 0.08) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 autumnRich = albedo * vec3(1.06, 0.90, 0.78);
    vec3 winterPlush = mix(albedo * vec3(0.92, 0.94, 0.96), vec3(luma * 1.06, luma * 0.98, luma * 0.90), 0.28);
    vec3 seasonal = mix(albedo, autumnRich, uAutumnAmt);
    seasonal = mix(seasonal, winterPlush, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }

  float isOpenEye = smoothstep(0.975, 0.986, subTag);
  if (isOpenEye > 0.5 && uEyeClose > 0.02 && activeM > 0.5 && uIsDen < 0.5) {
    albedo = mix(albedo, vec3(0.012, 0.009, 0.008), smoothstep(0.15, 0.85, uEyeClose));
    subTag = mix(subTag, 0.30, smoothstep(0.15, 0.85, uEyeClose));
  }

  if (uIsDen > 0.5) {
    float phase = animSeed * 6.283185;
    float breath = sin(uTime * 1.9 + phase) * 0.004 * activeM;
    pos.y += breath * smoothstep(0.08, 0.38, pos.y);
    if (part > 0.5 && part < 1.5 && activeM > 0.5 && abs(animSeed - 0.42) > 0.08) {
      float w = clamp(rig, 0.0, 1.0);
      pos.y += sin(uTime * 1.3 + phase * 1.7) * 0.005 * w;
      pos.x += sin(uTime * 0.65 + phase) * 0.007 * w;
    }
  } else if (activeM > 0.001) {
    float sc = max(uScale, 0.1);
    float zNorm = pos.z / sc;
    bool isTail = (part < 0.5 && rig > 0.001);

    // 1. CONTINUOUS RIB BREATHING
    if (!isTail) {
      float torsoYMask = smoothstep(0.22 * sc, 0.33 * sc, pos.y);
      float ribMask = smoothstep(-0.20, 0.04, zNorm) * (1.0 - smoothstep(0.10, 0.22, zNorm)) * torsoYMask;
      pos.x *= 1.0 + uBreath * 1.25 * ribMask;
      pos.y += uBreath * 0.35 * sc * ribMask;
    }

    if (isTail) {
      // 2. ARTICULATED BRUSH TAIL + SNUG 180-DEG SLEEPING WRAP (Photo 7: 11221.jpg!)
      float t = clamp(rig, 0.0, 1.0);
      vec3 tp = pos - uTailPivot;
      float bendW = smoothstep(0.02, 0.95, t);
      float pitchLocal = uTailParams.x * (0.45 + 0.55 * bendW);
      float yawLocal = uTailParams.y * bendW + uTailParams.z * sin(t * 2.8 - uTime * 3.2) * bendW;
      vec3 freePos = rotY(rotX(tp, pitchLocal), yawLocal) + uTailPivot;
      vec3 freeN = rotY(rotX(N, pitchLocal), yawLocal);

      if (uTailParams.w > 0.001) {
        float restY = mix(uTailPivot.y, 0.094 * sc, t);
        float restZ = mix(uTailPivot.z, uTailPivot.z - 0.42 * sc, t);
        vec3 rOff = pos - vec3(0.0, restY, restZ);

        float R = 0.145 * sc;
        float cz = -0.015 * sc;
        float kappa = 1.12 / R;
        float phi0 = (uTailPivot.z - cz) * kappa;
        float phi = phi0 - t * 2.75;
        float wrapR = R + (0.044 + sin(t * 3.14159) * 0.026) * sc;
        vec3 wrapCenter = vec3(
          R - wrapR * cos(phi),
          (0.322 + sin(t * 3.14159) * 0.022) * sc,
          cz + wrapR * sin(phi)
        );
        vec3 rWrap = rotY(vec3(rOff.x, rOff.y, rOff.z * 0.32), phi + 1.5708);
        vec3 wrapPos = wrapCenter + rWrap;
        vec3 wrapN = normalize(rotY(N, phi + 1.5708));

        pos = mix(freePos, wrapPos, uTailParams.w);
        N = normalize(mix(freeN, wrapN, uTailParams.w));
      } else {
        pos = freePos;
        N = freeN;
      }
    } else if (part < 1.5) {
      // 3. ZERO-TEAR C2-CONTINUOUS CERVICAL ARC + CURIOUS HEAD-TILT ROLL + RADAR EARS
      vec3 neckVec = uHeadPivot - uNeckPivot;
      float L = max(length(neckVec), 0.06);
      vec3 U = neckVec / L;
      vec3 Vdown = vec3(0.0, -U.z, U.y);

      vec3 rel0 = pos - uNeckPivot;
      float u0Axis = dot(rel0, U) / L;
      float uStart = -0.26;
      float uEnd = 0.56;

      if (u0Axis > uStart) {
        vec3 rPerp0 = rel0 - (u0Axis * L) * U;
        float vOff = dot(rPerp0, Vdown);
        float entryEase = smoothstep(uStart, uStart + 0.30, u0Axis);
        float chestAnchor = mix(1.0, 1.0 - smoothstep(0.070 * sc, 0.150 * sc, vOff), 1.0 - smoothstep(-0.08, 0.28, u0Axis));
        float neckMask = entryEase * chestAnchor;

        float wHead = smoothstep(0.60, 0.96, u0Axis) * step(0.5, part);
        if (part > 0.5 && pos.y > uHeadPivot.y + 0.012 * sc) {
          wHead = 1.0;
        }
        if (wHead > 0.001) {
          vec3 hp = pos - uHeadPivot;
          if (abs(hp.x) > 0.022 * sc && hp.y > 0.024 * sc && hp.z < 0.028 * sc) {
            float ew = smoothstep(0.022 * sc, 0.048 * sc, abs(hp.x)) * smoothstep(0.024 * sc, 0.046 * sc, hp.y);
            float sideSign = (hp.x >= 0.0) ? 1.0 : -1.0;
            float earYaw = (-uEarParams.x * 0.24 * sideSign + uEarParams.y * 0.34) * ew;
            float earPitch = (-uEarParams.x * 0.16 + uEarParams.y * 0.08 * sideSign) * ew;
            hp = rotY(rotX(hp, earPitch), earYaw);
            N = rotY(rotX(N, earPitch), earYaw);
          }
          hp = rotY(rotZ(rotX(hp, uHeadAngles.x * wHead), uHeadAngles.z * wHead), uHeadAngles.y * wHead);
          N = rotY(rotZ(rotX(N, uHeadAngles.x * wHead), uHeadAngles.z * wHead), uHeadAngles.y * wHead);
          pos = hp + uHeadPivot;
        }

        vec3 rel2 = pos - uNeckPivot;
        float u2 = dot(rel2, U) / L;
        if (u2 > uStart) {
          vec3 r2 = rel2 - (u2 * L) * U;
          float Lb = (uEnd - uStart) * L;
          vec3 Pstart = uNeckPivot + (uStart * L) * U;

          float theta = uNeckAngles.x * neckMask;
          float yaw = uNeckAngles.y * neckMask;
          float roll = uNeckAngles.z * neckMask;
          float stretch = uNeckStretch * neckMask;

          vec3 center;
          float phi;
          float yawLocal;
          float rollLocal;

          if (u2 < uEnd) {
            float tRaw = (u2 - uStart) / (uEnd - uStart);
            float t = tRaw * tRaw * (3.0 - 2.0 * tRaw);
            phi = t * theta;
            yawLocal = t * yaw;
            rollLocal = t * roll;
            float sU = tRaw * Lb * (1.0 + stretch * 0.65);
            float sV = 0.0;
            if (abs(theta) > 0.0005) {
              float R = (Lb * (1.0 + stretch * 0.65)) / theta;
              sU = R * sin(phi);
              sV = R * (1.0 - cos(phi));
            }
            center = Pstart + sU * U + sV * Vdown;
          } else {
            phi = theta;
            yawLocal = yaw;
            rollLocal = roll;
            float endU = Lb * (1.0 + stretch * 0.65);
            float endV = 0.0;
            if (abs(theta) > 0.0005) {
              float R = (Lb * (1.0 + stretch * 0.65)) / theta;
              endU = R * sin(theta);
              endV = R * (1.0 - cos(theta));
            }
            vec3 Urot = rotX(U, theta);
            float neckRem = min(u2 - uEnd, 1.0 - uEnd) * L * (1.0 + stretch);
            float headRem = max(0.0, u2 - 1.0) * L;
            float rem = neckRem + headRem;
            center = Pstart + endU * U + endV * Vdown + rem * Urot;
          }

          pos = center + rotX(r2, phi);
          N = rotX(N, phi);

          if (abs(yawLocal) > 0.0002 || abs(rollLocal) > 0.0002) {
            vec3 nRel = pos - Pstart;
            nRel = rotZ(rotY(nRel, yawLocal), rollLocal);
            pos = nRel + Pstart;
            N = rotZ(rotY(N, yawLocal), rollLocal);
          }
        }
      }
    } else {
      // 4. ZERO-TEAR 2-BONE LEG ARTICULATION
      bool isFront = (part < 3.5);
      float upperAng = (part < 2.5) ? uLegUpper.x : ((part < 3.5) ? uLegUpper.y : ((part < 4.5) ? uLegUpper.z : uLegUpper.w));
      float lowerAng = (part < 2.5) ? uLegLower.x : ((part < 3.5) ? uLegLower.y : ((part < 4.5) ? uLegLower.z : uLegLower.w));
      float kneeY = isFront ? uLegKneeY.x : uLegKneeY.y;
      float kneeZ = isFront ? uLegKneeZ.x : uLegKneeZ.y;
      float hipZ  = isFront ? uLegPivotYZ.x : uLegPivotYZ.y;

      float wLow = smoothstep(kneeY + 0.022 * sc, kneeY - 0.018 * sc, pos.y);
      if (wLow > 0.001) {
        vec3 kp = pos - vec3(pos.x, kneeY, kneeZ);
        kp = rotX(kp, lowerAng * wLow);
        N = rotX(N, lowerAng * wLow);
        pos = kp + vec3(pos.x, kneeY, kneeZ);
      }

      float wUp = smoothstep(0.22, 0.56, rig);
      vec3 lp = pos - vec3(pos.x, uLegPivotY, hipZ);
      lp = rotX(lp, upperAng * wUp);
      N = rotX(N, upperAng * wUp);
      pos = lp + vec3(pos.x, uLegPivotY, hipZ);

      float splay = isFront ? uLegSplay.x : uLegSplay.y;
      if (abs(splay) > 0.0002) {
        float side = (pos.x >= 0.0) ? 1.0 : -1.0;
        float sx = side * 0.046 * sc;
        vec3 sp = vec3(pos.x - sx, pos.y - uLegPivotY, 0.0);
        sp = rotZ(sp, side * splay * wUp);
        pos.x = sp.x + sx;
        pos.y = sp.y + uLegPivotY;
        N = rotZ(N, side * splay * wUp);
      }

      if (uLegFold > 0.001) {
        pos.x *= mix(1.0, 0.80, uLegFold * wUp);
        pos.y += uLegFold * (isFront ? 0.105 : 0.130) * sc * wUp;
        pos.z += uLegFold * (isFront ? -0.056 : 0.052) * sc * wUp;
      }
    }

    // 5. CONTINUOUS WHOLE-BODY PARABOLIC RAINBOW ARCH (Photo 6: 11220.jpg mousing pounce!)
    if (abs(uSpineFlex) > 0.001) {
      float zA = clamp((pos.z / sc + 0.015) / 0.27, -1.25, 1.25);
      float archY = uSpineFlex * (0.068 - 0.052 * zA * zA) * sc;
      float archSlope = -uSpineFlex * 0.32 * clamp(zA, -1.0, 1.0);
      pos.y += archY;
      N = normalize(rotX(N, -archSlope));
    }

    // 6. VOLUME-PRESERVING CYLINDRICAL SPINE C-CURL (Photo 7: 11221.jpg!)
    if (uCurlAmt > 0.001 && !isTail) {
      float R = 0.145 * sc;
      float cz = -0.015 * sc;
      float kappa = (uCurlAmt * 1.12) / R;
      if (kappa > 0.0005) {
        float Rcur = 1.0 / kappa;
        float sRaw = pos.z - cz;
        float sClamped = clamp(sRaw, -0.25 * sc, 0.22 * sc);
        float remZ = sRaw - sClamped;
        float phi = sClamped * kappa;
        float cP = cos(phi), sP = sin(phi);
        float dR = Rcur - pos.x;
        float bx = Rcur - dR * cP;
        float bz = cz + dR * sP;
        pos.x = bx + remZ * sP;
        pos.z = bz + remZ * cP;
        N = rotY(N, phi);
        float headDrop = smoothstep(0.08 * sc, 0.22 * sc, sRaw) * uCurlAmt;
        pos.y -= headDrop * 0.105 * sc;
      }
    }

    // 7. Whole-body COM pitch, roll & yaw + exact FK grounded vertical offset
    vec3 bp = pos - vec3(0.0, uBodyCenterY, 0.0);
    bp = rotY(rotZ(rotX(bp, uBodyAngles.y), uBodyAngles.z), uBodyAngles.x);
    N = normalize(rotY(rotZ(rotX(N, uBodyAngles.y), uBodyAngles.z), uBodyAngles.x));
    pos = bp + vec3(0.0, uBodyCenterY, 0.0) + uBodyOffset;
  }

  // Photographic calibrated vulpine fur lighting w/ golden backlight rim (EXACT Stag/Hind quality!)
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.48) / 1.48, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);
  float fresnel = safePow(1.0 - ndv, 2.4);

  float isGloss   = smoothstep(0.93, 0.97, subTag);
  float isKeratin = smoothstep(0.86, 0.91, subTag) * (1.0 - isGloss);
  float isFur     = (1.0 - isGloss) * (1.0 - isKeratin);

  vec3 flowRef = (part > 1.5) ? vec3(0.0, -0.98, -0.18) : vec3(0.0, -0.40, -0.92);
  vec3 furT = flowRef - N * dot(flowRef, N);
  float tLen = length(furT);
  furT = (tLen > 0.001) ? (furT / tLen) : vec3(0.0, 0.0, -1.0);
  vec3 shiftedT = normalize(furT + N * 0.15);
  float tdh = clamp(dot(shiftedT, H), -1.0, 1.0);
  float sinTH = sqrt(max(1.0 - tdh * tdh, 0.0));
  float anisoSheen = isFur * safePow(sinTH, 16.0) * 0.115 * smoothstep(-0.08, 0.58, rawNdl);

  float spec = (isGloss * 1.35 + isKeratin * 0.44) * safePow(ndh, mix(28.0, 136.0, isGloss));
  float furRim = isFur * fresnel * 0.24 * max(L.y + 0.35, 0.0) * smoothstep(-0.28, 0.65, rawNdl);
  float furScatter = isFur * smoothstep(-0.35, 0.22, rawNdl) * (1.0 - smoothstep(0.22, 0.78, rawNdl)) * 0.11;
  float groundAO = mix(0.78, 1.0, smoothstep(0.0, 0.22, pos.y));

  vec3 bounceDir = normalize(vec3(-L.x, 0.35, -L.z));
  float skyBounce = max(dot(N, bounceDir), 0.0) * 0.16;
  vec3 hemi = (mix(vec3(0.10, 0.09, 0.065), uSkyCol * 0.52 + vec3(0.055, 0.065, 0.085), N.y * 0.5 + 0.5) * 0.60
            + uSkyCol * skyBounce) * groundAO;
  vec3 direct = uSunCol * (ndl * 0.96 + wrapNdl * 0.17);
  vec3 lit = albedo * (hemi + direct)
           + albedo * vec3(1.22, 0.86, 0.52) * furScatter * uSunCol
           + mix(albedo * 1.38 + vec3(0.02), vec3(1.0, 0.96, 0.88), 0.24) * anisoSheen * uSunCol
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.16, 1.00, 0.80) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.62));
  vColor = safePow3(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.06);
  float solidBoost = mix(1.30, 1.0, smoothstep(0.28, 1.35, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const RED_FOX_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vSubTag;

out vec4 outColor;

void main() {
  if (vPointSize < 1.0) discard;

  vec2 c = gl_PointCoord - 0.5;
  float r2 = dot(c, c);
  if (r2 > 0.244) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    vec2 cellUv = clamp(gl_PointCoord, 0.04, 0.96);
    float cellTone = 1.0;
    float glyphMask = 1.0;

    if (vPointSize > 14.0) {
      vec2 subPos = ((gl_PointCoord - 0.5) * vPointSize) / vec2(10.0, 14.0) + 0.5;
      vec2 subCell = floor(subPos);
      vec2 localUv = fract(subPos);
      if (localUv.x < 0.08 || localUv.x > 0.92 || localUv.y < 0.07 || localUv.y > 0.93) {
        glyphMask = 0.0;
      }
      cellUv = clamp((localUv - vec2(0.08, 0.07)) / vec2(0.84, 0.86), 0.01, 0.99);
      if (abs(subCell.x) > 0.5 || abs(subCell.y) > 0.5) {
        vec3 p3 = fract(vec3(subCell.xyx + vec3(g * 3.17, g * 7.13, g * 5.29)) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        float cellHash = fract((p3.x + p3.y) * p3.z);
        if (g < 7.0) {
          g = mod(g + floor(cellHash * 4.0), 7.0);
        } else if (cellHash > 0.45) {
          g = mod(g + floor(cellHash * 3.0), 7.0);
        }
        cellTone = 0.96 + 0.08 * cellHash;
      }
    }

    float u = (g + cellUv.x) / uGlyphCount;
    float v = cellUv.y;
    float ink = textureLod(uAtlas, vec2(u, v), 0.0).r * glyphMask;
    float edgeShade = 1.0 - smoothstep(0.15, 0.244, r2) * 0.05;
    vec3 col = mix(vColor * 0.91, min(vColor * 1.09 + vec3(0.008), vec3(1.0)), smoothstep(0.24, 0.74, ink));
    outColor = vec4(clamp(col * cellTone * edgeShade, 0.0, 1.0), 1.0);
  } else {
    outColor = vec4(vColor, 1.0);
  }
}
`;

const FOX_GRASS_VS = `#version 300 es
precision highp float;

uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform float uTargetZ;
uniform float uGrassAmt;
uniform float uPounceBurst;
uniform float uScale;
uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vAlpha;

float safePow(float x, float e) { return x > 0.0 ? pow(x, e) : 0.0; }
float hash1(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453123); }

void main() {
  int id = gl_VertexID;
  float sc = max(uScale, 0.55);
  vec3 worldPos = vec3(0.0, -10.0, 0.0);
  vec3 col = vec3(0.22, 0.34, 0.11);
  float ptSize = 0.011 * sc;
  float glyph = 11.0;
  float alpha = uGrassAmt;

  vec3 colRoot = vec3(0.08, 0.14, 0.04);
  vec3 colMid  = vec3(0.18, 0.33, 0.09);
  vec3 colTip  = vec3(0.44, 0.46, 0.18);
  vec3 colDry  = vec3(0.56, 0.48, 0.32);
  colRoot = mix(colRoot, vec3(0.22, 0.17, 0.08), uAutumnAmt * 0.78);
  colMid  = mix(colMid,  vec3(0.48, 0.37, 0.17), uAutumnAmt * 0.80);
  colTip  = mix(colTip,  vec3(0.72, 0.58, 0.32), uAutumnAmt * 0.82);
  colRoot = mix(colRoot, vec3(0.28, 0.30, 0.28), uWinterAmt * 0.80);
  colMid  = mix(colMid,  vec3(0.52, 0.54, 0.50), uWinterAmt * 0.82);
  colTip  = mix(colTip,  vec3(0.78, 0.78, 0.74), uWinterAmt * 0.82);

  if (id < 2400) {
    int bladeId = id / 24;
    int segId = id - bladeId * 24;
    float s = float(segId) / 23.0;
    float fb = float(bladeId);
    float r1 = hash1(fb * 1.37 + 2.9);
    float r2 = hash1(fb * 2.81 + 8.3);
    float r3 = hash1(fb * 4.27 + 1.5);
    float r4 = hash1(fb * 6.11 + 7.1);
    float r5 = hash1(fb * 9.13 + 3.4);

    float ang = r1 * 6.283185;
    float rad = (0.02 + sqrt(r2) * 0.42) * sc;
    vec2 center = vec2(0.0, uTargetZ * sc);
    vec2 rootXZ = center + vec2(cos(ang), sin(ang)) * rad;

    float hBase = (0.12 + r3 * 0.18) * sc;
    float leanAng = r5 * 6.283185;
    float archAmt = (0.04 + r4 * 0.10) * sc;
    float wind = sin(uTime * 2.2 + fb * 0.7 + rootXZ.x * 11.0) * 0.015 * sc * s * s;

    float shock = uPounceBurst * exp(-rad / (0.22 * sc)) * 0.15 * sc * s;
    float flatten = uPounceBurst * exp(-rad / (0.18 * sc)) * 0.38;

    worldPos = vec3(
      rootXZ.x + cos(leanAng) * archAmt * s * s + cos(ang) * shock + wind,
      hBase * s * (1.0 - 0.16 * s * s) * (1.0 - flatten),
      rootXZ.y + sin(leanAng) * archAmt * s * s + sin(ang) * shock + wind * 0.5
    );

    vec3 baseCol = mix(colRoot, mix(colMid, colTip, smoothstep(0.28, 1.0, s)), smoothstep(0.0, 0.80, s));
    if (r5 > 0.62) baseCol = mix(baseCol, colDry * (0.65 + 0.50 * s), 0.78);
    baseCol *= (0.78 + r4 * 0.38);
    vec3 nBlade = normalize(vec3(cos(leanAng) * 0.35, 0.86, sin(leanAng) * 0.35));
    float ndl = max(dot(nBlade, normalize(uSunDir)), 0.0);
    float trans = safePow(clamp(dot(-normalize(uSunDir), nBlade) * 0.5 + 0.5, 0.0, 1.0), 2.0) * s * 0.32;
    col = baseCol * (uSkyCol * 0.54 + uSunCol * (0.34 + ndl * 0.72 + trans));
    ptSize = mix(0.0125, 0.0068, s) * sc;
    glyph = (s > 0.74) ? 13.0 : 11.0;
    alpha = uGrassAmt * (0.96 - s * 0.12);
  } else {
    float fp = float(id - 2400);
    float p1 = hash1(fp * 1.73 + 5.1);
    float p2 = hash1(fp * 3.19 + 9.7);
    float p3 = hash1(fp * 5.51 + 2.3);
    float p4 = hash1(fp * 7.23 + 6.9);

    float life = clamp(uPounceBurst * 1.15 - p1 * 0.25, 0.0, 1.0);
    float burstMask = smoothstep(0.02, 0.15, life) * (1.0 - smoothstep(0.55, 1.0, life));
    float ang = p2 * 6.283185;
    float spd = (0.14 + p3 * 0.26) * sc;
    float liftV = (0.24 + p4 * 0.28) * sc;
    float grav = 0.58 * sc;

    worldPos = vec3(
      (p1 - 0.5) * 0.09 * sc + cos(ang) * spd * life,
      max(0.01, 0.04 * sc + liftV * life - 0.5 * grav * life * life),
      uTargetZ * sc + (p3 - 0.5) * 0.09 * sc + sin(ang) * spd * life
    );
    col = mix(colMid, colDry, p4) * (uSkyCol * 0.52 + uSunCol * 0.80);
    ptSize = (0.0058 + p3 * 0.0042) * sc * (1.0 - life * 0.3);
    glyph = (p2 > 0.5) ? 13.0 : 10.0;
    alpha = uGrassAmt * burstMask * smoothstep(0.05, 0.25, uPounceBurst);
  }

  vec4 clip = uViewProj * vec4(worldPos, 1.0);
  gl_Position = clip;
  float invW = 1.0 / max(clip.w, 0.06);
  float pPx = clamp(ptSize * uProjScale * invW, 1.8, 32.0);
  gl_PointSize = pPx;
  vPointSize = pPx;
  vColor = col;
  vGlyphId = glyph;
  vAlpha = alpha;
}
`;

const FOX_GRASS_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vAlpha;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
out vec4 outColor;
void main() {
  if (vAlpha < 0.02 || vPointSize < 1.0) discard;
  vec2 d = gl_PointCoord - vec2(0.5);
  if (dot(d, d) > 0.244) discard;
  float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
  vec2 cellUv = clamp(gl_PointCoord, 0.04, 0.96);
  float glyphMask = 1.0;
  if (vPointSize > 14.0) {
    vec2 subPos = ((gl_PointCoord - 0.5) * vPointSize) / vec2(10.0, 14.0) + 0.5;
    vec2 localUv = fract(subPos);
    if (localUv.x < 0.08 || localUv.x > 0.92 || localUv.y < 0.07 || localUv.y > 0.93) glyphMask = 0.0;
    cellUv = clamp((localUv - vec2(0.08, 0.07)) / vec2(0.84, 0.86), 0.01, 0.99);
  }
  vec2 atlasUv = vec2((g + cellUv.x) / uGlyphCount, cellUv.y);
  float ink = textureLod(uAtlas, atlasUv, 0.0).r * glyphMask;
  vec3 c = vColor * mix(0.80, 1.08, ink);
  c = c / (vec3(1.0) + c * 0.55);
  c = pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  outColor = vec4(c, vAlpha);
}
`;

const GLYPH_BITMAPS: Record<string, string[]> = {
  '@': ['01110', '10001', '10111', '10101', '10110', '10000', '01110'],
  '#': ['01010', '11111', '01010', '01010', '11111', '01010', '00000'],
  'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  '%': ['11001', '11010', '00100', '01000', '10110', '00110', '00000'],
  '&': ['01100', '10010', '01100', '10101', '10010', '10010', '01101'],
  'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100'],
  '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '~': ['00000', '00000', '01001', '10110', '00000', '00000', '00000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  'I': ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'v': ['00000', '00000', '10001', '10001', '01010', '01010', '00100'],
  '^': ['00100', '01010', '10001', '00000', '00000', '00000', '00000'],
};

function buildPureAsciiAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const count = PURE_ASCII_GLYPHS.length;
  const cw = 8, ch = 10;
  const w = count * cw, h = ch;
  const rgba = new Uint8Array(w * h * 4);
  for (let gi = 0; gi < count; ++gi) {
    const bmp = GLYPH_BITMAPS[PURE_ASCII_GLYPHS[gi]] ?? GLYPH_BITMAPS['@'];
    for (let y = 0; y < 7; ++y) {
      const row = bmp[y];
      for (let x = 0; x < 5; ++x) {
        if (row[x] === '1') {
          const px = gi * cw + x + 1;
          const py = y + 1;
          const idx = (py * w + px) * 4;
          rgba[idx] = rgba[idx + 1] = rgba[idx + 2] = rgba[idx + 3] = 255;
        }
      }
    }
  }
  const tex = gl.createTexture();
  if (!tex) throw new Error('Atlas texture creation failed');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  return tex;
}

function compileProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const compile = (type: number, src: string): WebGLShader => {
    const s = gl.createShader(type);
    if (!s) throw new Error('Shader creation failed');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) ?? 'unknown shader error';
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Program creation failed');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) ?? 'unknown link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function perspectiveMat(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function lookAtMat(eye: Vec3, target: Vec3): Float32Array {
  const f = normalize3(target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]);
  const r = normalize3(...cross3(f, [0, 1, 0]));
  const u = cross3(r, f);
  return new Float32Array([
    r[0], u[0], -f[0], 0,
    r[1], u[1], -f[1], 0,
    r[2], u[2], -f[2], 0,
    -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]),
    -(u[0] * eye[0] + u[1] * eye[1] + u[2] * eye[2]),
    (f[0] * eye[0] + f[1] * eye[1] + f[2] * eye[2]),
    1,
  ]);
}

function mulMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; ++c) {
    for (let r = 0; r < 4; ++r) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

export class RedFoxLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RedFoxLabState) => void;
  private skyProg: WebGLProgram;
  private shadowProg: WebGLProgram;
  private foxProg: WebGLProgram;
  private grassProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;
  private emptyVao: WebGLVertexArrayObject;

  private fsm = new RedFoxFSM();
  private camYaw = 0.86;
  private camPitch = 0.14;
  private camDist = 1.48;
  private camTarget: Vec3 = [0.0, 0.30, -0.02];
  private smoothCamDropY = 0.0;
  private smoothCamLiftY = 0.0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFrameMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedFoxLabState = {
    seed: 20261220,
    view: 'adult',
    behavior: 'idle',
    animState: 'idle',
    autoMode: true,
    stillFreeze: false,
    lastTransition: 'Spawn → Idle',
    availableTransitions: FOX_FSM_GRAPH.idle,
    season: 'summer',
    timePreset: 'golden',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
    dnaLabel: 'HIGHLAND · EUROPEAN RUSSET',
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RedFoxLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.shadowProg = compileProgram(gl, SHADOW_VS, SHADOW_FS);
    this.foxProg = compileProgram(gl, RED_FOX_VS, RED_FOX_FS);
    this.grassProg = compileProgram(gl, FOX_GRASS_VS, FOX_GRASS_FS);
    this.atlasTex = buildPureAsciiAtlas(gl);

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    const emptyVao = gl.createVertexArray();
    if (!vao || !vbo || !emptyVao) throw new Error('VAO/VBO creation failed');
    this.vao = vao;
    this.vbo = vbo;
    this.emptyVao = emptyVao;

    this.bindInput();
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  private getArchetype(): FoxArchetype {
    return this.state.view === 'vixen' ? 'vixen' : (this.state.view === 'kit' ? 'kit' : 'adult');
  }

  private syncFsmState(): void {
    this.state.animState = this.fsm.current;
    this.state.autoMode = this.fsm.autoMode;
    this.state.stillFreeze = this.fsm.stillFreeze;
    this.state.behavior = this.fsm.stillFreeze ? 'inspect' : this.fsm.current;
    this.state.lastTransition = this.fsm.stillFreeze ? 'Still Inspect' : this.fsm.lastTransitionLabel;
    this.state.availableTransitions = this.fsm.getAvailableTransitions();
  }

  private emitState(): void {
    this.syncFsmState();
    this.onState({
      ...this.state,
      availableTransitions: [...this.state.availableTransitions],
    });
  }

  private bindInput(): void {
    const pointers = new Map<number, { x: number; y: number }>();
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      } else if (pointers.size === 2) {
        this.dragging = false;
        const pts = Array.from(pointers.values());
        this.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchDist > 1) {
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.24, 5.5);
        }
        this.pinchDist = d;
      } else if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.camYaw -= dx * 0.0065;
        this.camPitch = clamp(this.camPitch + dy * 0.0065, -1.42, 1.42);
      }
    });
    const endPtr = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) this.pinchDist = 0;
      if (pointers.size === 0) this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.24, 5.5);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRedFoxScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    this.state.dnaLabel = this.state.view === 'den'
      ? 'MEADOW TRIO'
      : deriveRedFoxDNA(this.state.seed, this.getArchetype()).dnaLabel;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = RED_FOX_STRIDE * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 36);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 2, gl.FLOAT, false, stride, 52);
    gl.bindVertexArray(null);
    this.emitState();
  }

  shuffleDNA(): void {
    this.state.seed = ((this.state.seed * 1664525 + 1013904223) >>> 0) || 1;
    this.rebuildGeometry();
  }

  setView(view: RedFoxView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setAnimState(target: FoxAnimState, disableAuto = true): void {
    if (disableAuto) this.fsm.autoMode = false;
    this.fsm.setStateDirect(target);
    this.emitState();
  }

  triggerTransition(triggerName: FoxTrigger): boolean {
    const ok = this.fsm.trigger(triggerName);
    if (ok) this.emitState();
    return ok;
  }

  toggleAutoMode(): void {
    this.fsm.autoMode = !this.fsm.autoMode;
    if (this.fsm.autoMode) this.fsm.stillFreeze = false;
    this.emitState();
  }

  toggleStillFreeze(): void {
    this.fsm.stillFreeze = !this.fsm.stillFreeze;
    if (this.fsm.stillFreeze) this.fsm.autoMode = false;
    this.emitState();
  }

  setSeason(season: RedFoxSeason): void { this.state.season = season; this.emitState(); }
  setTimePreset(preset: RedFoxTimePreset): void { this.state.timePreset = preset; this.emitState(); }
  setAsciiMode(mode: RedFoxAsciiMode): void { this.state.asciiMode = mode; this.emitState(); }
  setCamPreset(preset: RedFoxCamPreset): void { this.state.camPreset = preset; this.applyCamPreset(preset); this.emitState(); }

  private applyCamPreset(p: RedFoxCamPreset): void {
    const isDen = this.state.view === 'den';
    const sc = isDen ? 1.0 : deriveRedFoxDNA(this.state.seed, this.getArchetype()).bodyScale;
    const midY = 0.30 * sc;
    if (isDen && p === 'hero') {
      this.camYaw = 0.62; this.camPitch = 0.26; this.camDist = 2.05; this.camTarget = [0.0, 0.26, 0.14]; return;
    }
    switch (p) {
      case 'hero':     this.camYaw = 0.86; this.camPitch = 0.14; this.camDist = 1.48 * sc; this.camTarget = [0.0, midY, -0.02 * sc]; break;
      case 'front':    this.camYaw = 0.08; this.camPitch = 0.14; this.camDist = 1.12 * sc; this.camTarget = [0.0, 0.34 * sc, 0.16 * sc]; break;
      case 'side':     this.camYaw = 1.57; this.camPitch = 0.08; this.camDist = 1.50 * sc; this.camTarget = [0.0, midY, -0.05 * sc]; break;
      case 'right':    this.camYaw = -1.57; this.camPitch = 0.08; this.camDist = 1.50 * sc; this.camTarget = [0.0, midY, -0.05 * sc]; break;
      case 'rear':     this.camYaw = 3.14; this.camPitch = 0.16; this.camDist = 1.38 * sc; this.camTarget = [0.0, midY, -0.24 * sc]; break;
      case 'rear34':   this.camYaw = 2.35; this.camPitch = 0.18; this.camDist = 1.46 * sc; this.camTarget = [0.0, midY, -0.14 * sc]; break;
      case 'portrait': this.camYaw = 0.42; this.camPitch = 0.10; this.camDist = 0.54 * sc; this.camTarget = [0.0, 0.46 * sc, 0.30 * sc]; break;
      case 'tail':     this.camYaw = 2.05; this.camPitch = 0.14; this.camDist = 0.92 * sc; this.camTarget = [0.0, 0.24 * sc, -0.40 * sc]; break;
      case 'socks':    this.camYaw = 0.72; this.camPitch = 0.06; this.camDist = 0.56 * sc; this.camTarget = [0.0, 0.12 * sc, 0.14 * sc]; break;
      case 'dorsal':   this.camYaw = 0.78; this.camPitch = 1.18; this.camDist = 1.40 * sc; this.camTarget = [0.0, 0.28 * sc, -0.04 * sc]; break;
    }
  }

  private getLighting(): { sunDir: Vec3; sunCol: Vec3; skyCol: Vec3; zenith: Vec3; horizon: Vec3; ground: Vec3 } {
    switch (this.state.timePreset) {
      case 'dawn':
        return { sunDir: normalize3(0.75, 0.34, 0.56), sunCol: [1.18, 0.84, 0.62], skyCol: [0.46, 0.52, 0.68], zenith: [0.16, 0.24, 0.42], horizon: [0.76, 0.52, 0.42], ground: [0.14, 0.17, 0.12] };
      case 'noon':
        return { sunDir: normalize3(0.36, 0.88, 0.30), sunCol: [1.12, 1.08, 1.02], skyCol: [0.52, 0.68, 0.92], zenith: [0.20, 0.44, 0.78], horizon: [0.64, 0.78, 0.92], ground: [0.18, 0.24, 0.13] };
      case 'dusk':
        return { sunDir: normalize3(-0.74, 0.30, 0.60), sunCol: [1.15, 0.70, 0.46], skyCol: [0.36, 0.40, 0.62], zenith: [0.10, 0.14, 0.30], horizon: [0.64, 0.38, 0.32], ground: [0.10, 0.12, 0.10] };
      case 'studio':
        return { sunDir: normalize3(0.48, 0.76, 0.44), sunCol: [1.08, 1.06, 1.04], skyCol: [0.78, 0.80, 0.84], zenith: [0.92, 0.94, 0.96], horizon: [0.88, 0.90, 0.92], ground: [0.82, 0.84, 0.86] };
      default:
        return { sunDir: normalize3(0.68, 0.46, 0.56), sunCol: [1.26, 0.96, 0.68], skyCol: [0.46, 0.58, 0.76], zenith: [0.18, 0.32, 0.56], horizon: [0.78, 0.62, 0.44], ground: [0.18, 0.21, 0.11] };
    }
  }

  start(): void {
    const loop = (nowMs: number) => {
      this.rafId = requestAnimationFrame(loop);
      this.renderFrame(nowMs);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void { cancelAnimationFrame(this.rafId); }

  private renderFrame(nowMs: number): void {
    const dt = clamp((nowMs - this.lastFrameMs) / 1000, 0.0, 0.05);
    this.lastFrameMs = nowMs;
    const elapsed = (nowMs - this.startMs) / 1000;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    const gl = this.gl;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.05, 0.06, 0.09, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const isDen = this.state.view === 'den';
    const dna = deriveRedFoxDNA(this.state.seed, this.getArchetype());
    const lm = getFoxLandmarks(dna);
    const sc = lm.sc;
    const isStill = this.fsm.stillFreeze;
    const winterAmt = this.state.season === 'winter' ? 1.0 : 0.0;
    const autumnAmt = this.state.season === 'autumn' ? 1.0 : 0.0;

    const { pose: rawPose, transitioned } = this.fsm.update(dt, sc);
    if (transitioned) this.emitState();
    const { pose, pawWorld, pawAlpha } = isStill
      ? { pose: createNeutralFoxPose(), pawWorld: lm.pawRestPos, pawAlpha: [1, 1, 1, 1] as [number, number, number, number] }
      : solveFoxGroundedPose(rawPose, lm);

    const tgtDropY = isDen ? 0.0 : (-0.14 * sc * pose.curlAmt);
    const tgtLiftY = isDen ? 0.0 : (0.42 * pose.flightLift);
    const camSmooth = 1.0 - Math.exp(-dt * 7.5);
    this.smoothCamDropY += (tgtDropY - this.smoothCamDropY) * camSmooth;
    this.smoothCamLiftY += (tgtLiftY - this.smoothCamLiftY) * camSmooth;

    const target: Vec3 = [
      this.camTarget[0] + (isDen ? 0.0 : 0.14 * sc * pose.curlAmt),
      Math.max(0.08, this.camTarget[1] + this.smoothCamDropY + this.smoothCamLiftY),
      this.camTarget[2],
    ];
    const cosP = Math.cos(this.camPitch);
    const eye: Vec3 = [
      target[0] + Math.sin(this.camYaw) * cosP * this.camDist,
      Math.max(0.04, target[1] + Math.sin(this.camPitch) * this.camDist),
      target[2] + Math.cos(this.camYaw) * cosP * this.camDist,
    ];

    const fovY = 0.72;
    const aspect = w / h;
    const vp = mulMat4(perspectiveMat(fovY, aspect, 0.03, 40.0), lookAtMat(eye, target));
    const asciiScaleMul = this.state.asciiMode === 'ultra' ? 0.86 : (this.state.asciiMode === 'cinema' ? 1.18 : 1.0);
    const projScale = (h * 0.5 / Math.tan(fovY * 0.5)) * asciiScaleMul;

    const { sunDir, sunCol, skyCol, zenith, horizon, ground } = this.getLighting();

    // 1. Sky
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.skyProg);
    gl.bindVertexArray(this.emptyVao);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyZenith'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyHorizon'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uGroundCol'), ground);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. Shadow + Mossy Bed
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shadowProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uCenterXZ'), isDen ? 0.0 : pose.bodyOffset[0], isDen ? 0.14 : pose.bodyOffset[2]);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uHalfExtent'), isDen ? 1.55 : 1.05 * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawFL'), pawWorld[0][0], pawWorld[0][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawFR'), pawWorld[1][0], pawWorld[1][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawBL'), pawWorld[2][0], pawWorld[2][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawBR'), pawWorld[3][0], pawWorld[3][2]);
    gl.uniform4f(gl.getUniformLocation(this.shadowProg, 'uPawAlpha'), pawAlpha[0], pawAlpha[1], pawAlpha[2], pawAlpha[3]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uBodyXZ'), pose.bodyOffset[0], pose.bodyOffset[2]);
    const sunInvY = 1.0 / Math.max(sunDir[1], 0.36);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uSunShift'), -sunDir[0] * sunInvY * 0.25, -sunDir[2] * sunInvY * 0.25);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uLiftFade'), clamp(1.0 - Math.max(0.0, pose.flightLift) * 1.35, 0.20, 1.0));
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uRestBlend'), isStill ? 0.0 : pose.curlAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uBedMossAmt'), isStill ? 0.0 : pose.bedMossAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uWinterAmt'), winterAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uAutumnAmt'), autumnAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uIsDen'), isDen ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
    gl.depthMask(true);

    // 3. Draw Red Fox Pure 3D ASCII Point Cloud
    gl.useProgram(this.foxProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.foxProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.foxProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uTime'), elapsed);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSkyCol'), skyCol);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uWinterAmt'), winterAmt);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uAutumnAmt'), autumnAmt);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uScale'), sc);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uBodyOffset'), pose.bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.foxProg, 'uBodyAngles'), pose.bodyYaw, pose.bodyPitch, pose.bodyRoll);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uBodyCenterY'), lm.bodyCenterY);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uSpineFlex'), pose.spineFlex);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uBreath'), pose.breath);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uCurlAmt'), pose.curlAmt);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uEyeClose'), pose.eyeClose);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uNeckPivot'), lm.neckPivot);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uHeadPivot'), lm.headPivot);
    gl.uniform3f(gl.getUniformLocation(this.foxProg, 'uNeckAngles'), pose.neckPitch, pose.neckYaw, pose.neckRoll);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uNeckStretch'), pose.neckStretch);
    gl.uniform3f(gl.getUniformLocation(this.foxProg, 'uHeadAngles'), pose.headPitch, pose.headYaw, pose.headRoll);
    gl.uniform2f(gl.getUniformLocation(this.foxProg, 'uEarParams'), pose.earAlert, pose.earSwivel);
    gl.uniform2f(gl.getUniformLocation(this.foxProg, 'uLegPivotYZ'), lm.legPivotYZ[0], lm.legPivotYZ[1]);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uLegPivotY'), lm.legPivotY);
    gl.uniform2f(gl.getUniformLocation(this.foxProg, 'uLegKneeY'), lm.legKneeY[0], lm.legKneeY[1]);
    gl.uniform2f(gl.getUniformLocation(this.foxProg, 'uLegKneeZ'), lm.legKneeZ[0], lm.legKneeZ[1]);
    gl.uniform4f(gl.getUniformLocation(this.foxProg, 'uLegUpper'), pose.legUpper[0], pose.legUpper[1], pose.legUpper[2], pose.legUpper[3]);
    gl.uniform4f(gl.getUniformLocation(this.foxProg, 'uLegLower'), pose.legLower[0], pose.legLower[1], pose.legLower[2], pose.legLower[3]);
    gl.uniform2f(gl.getUniformLocation(this.foxProg, 'uLegSplay'), pose.frontSplay, pose.hindSplay);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uLegFold'), pose.legFold);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uTailPivot'), lm.tailPivot);
    gl.uniform4f(gl.getUniformLocation(this.foxProg, 'uTailParams'), pose.tailPitch, pose.tailYaw, pose.tailWag, pose.tailCurl);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uIsDen'), isDen ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.state.pointCount);
    gl.bindVertexArray(null);

    // 4. Dense Continuous 3D Meadow Reeds & Pounce Burst FX (2,800 pts)
    if (!isDen && !isStill && pose.pounceGrassAmt > 0.02) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.grassProg);
      gl.bindVertexArray(this.emptyVao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
      gl.uniform1i(gl.getUniformLocation(this.grassProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.grassProg, 'uViewProj'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uProjScale'), projScale);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uTargetZ'), pose.pounceTargetZ);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uGrassAmt'), pose.pounceGrassAmt);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uPounceBurst'), pose.pounceBurst);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uScale'), sc);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uWinterAmt'), winterAmt);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uAutumnAmt'), autumnAmt);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSunDir'), sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSunCol'), sunCol);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSkyCol'), skyCol);
      gl.drawArrays(gl.POINTS, 0, 2800);
      gl.disable(gl.BLEND);
    }

    this.frameCount++;
    if (nowMs - this.lastFpsMs >= 500) {
      this.state.fps = Math.round((this.frameCount * 1000) / (nowMs - this.lastFpsMs));
      this.frameCount = 0;
      this.lastFpsMs = nowMs;
      this.emitState();
    }
  }
}
