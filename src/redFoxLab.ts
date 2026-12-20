// PIXELASCIILL Asset Workshop — Still Adult Red Fox (Vulpes vulpes) v5 CUTE PHOTOREALISTIC FACE REBUILD
// Laser-focused facial anatomy & expression overhaul calibrated directly to 11234_2.jpg, 11216_2.jpg & 11221_2.jpg:
//   * Broad, plush, heart/diamond-shaped fox face w/ wide fluffy white-frosted cheek ruffs (+/- 7.4 cm)
//   * Distinct rounded forehead dome + soft furry brow ridges + real canid "stop" stepping cleanly into a sleek muzzle
//   * Forward-facing recessed eye sockets (ex = +/- 2.55 cm, raymarched along +Z — NEVER on outer head edges!)
//   * Deep soulful warm honey-amber eyes w/ large glossy dark pupil, soft dark lids & crisp white sky catchlight
//   * Plump white whisker pads ("muzzle pillows") flanking a broad cute glossy black nose + delicate dark whiskers
//   * Plush russet-rimmed triangular ears seated on outer forehead corners w/ thick creamy-white inner tufts & black backs
//   * Clean chin/jaw overhang & natural non-bulging furry chest ruff (zero penguin chest!)

export type RedFoxTimePreset = 'studioGrey' | 'studioWhite' | 'golden' | 'noon' | 'dawn' | 'dusk';
export type RedFoxCamPreset =
  | 'faceFront'
  | 'face34'
  | 'faceSide'
  | 'leftOrtho'
  | 'rightOrtho'
  | 'frontOrtho'
  | 'rearOrtho'
  | 'frontLeft34'
  | 'rearLeft34'
  | 'hero';
export type RedFoxAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedFoxLabState {
  seed: number;
  timePreset: RedFoxTimePreset;
  camPreset: RedFoxCamPreset;
  isOrtho: boolean;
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
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k);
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
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE EUROPEAN RED FOX PALETTES (11234_2, 11216_2, 11221_2)
// =============================================================================
const COL_FOX_NOSE: Vec3      = [0.008, 0.008, 0.010];
const COL_FOX_NOSTRIL: Vec3   = [0.001, 0.001, 0.002];
const COL_FOX_LIP_DARK: Vec3  = [0.016, 0.012, 0.012];
const COL_FOX_EAR_BACK: Vec3  = [0.014, 0.012, 0.013]; // Velvety dark charcoal-black outer ear backs
const COL_FOX_EAR_RIM: Vec3   = [0.360, 0.175, 0.068]; // Soft warm russet-tan front ear edge (ZERO cartoon black outline!)
const COL_FOX_EAR_DEEP: Vec3  = [0.075, 0.055, 0.045]; // Soft recessed inner ear hollow shadow
const COL_FOX_EAR_TUFT: Vec3  = [0.815, 0.770, 0.695]; // Warm creamy-buff inner ear guard-hair tufts (11234_2!)
const COL_FOX_CLAW: Vec3      = [0.018, 0.015, 0.014];
// Deep soulful warm honey-chestnut real fox eyes (11234_2.jpg & 11216_2.jpg — NEVER bright neon yellow!)
const COL_FOX_EYE_RIM: Vec3   = [0.165, 0.062, 0.012];
const COL_FOX_EYE_MID: Vec3   = [0.465, 0.215, 0.032];
const COL_FOX_EYE_GLOW: Vec3  = [0.640, 0.345, 0.055];

export interface RedFoxCoatPalette {
  name: string;
  coatDeep: Vec3;       // Deep rich burnt-copper undercoat depth
  coatRich: Vec3;       // Classic glowing European Red Fox fiery russet-orange
  coatWarm: Vec3;       // Sunlit golden-orange forehead, nasal bridge & shoulder pelage
  cheekFrost: Vec3;     // Soft pale-apricot / cream frost around outer fluffy cheek ring (11234_2!)
  saddleSilver: Vec3;   // Soft grizzled silver-buff frosted back & rump sheen
  dorsalSpine: Vec3;    // Subtle warm-chestnut dorsal spine depth
  whiteBib: Vec3;       // Crisp snowy creamy-white muzzle pads, cheeks, throat & chest ruff
  whiteAsh: Vec3;       // Soft charcoal-ash underfur inside fluffy chest ruff (11234_2!)
  sockBlack: Vec3;      // Deep jet-black "socks" on front shins, ankles & paws
  sockBlend: Vec3;      // Rich dark-chestnut upper stocking feather
  tailRoot: Vec3;       // Matching fiery russet tail base
  tailGland: Vec3;      // Authentic dark smoky dorsal violet-gland smudge
  tailMidDark: Vec3;    // Dark charcoal-brown dorsal guard wash along mid-brush
  tailUnder: Vec3;      // Warm buff-ochre brush underside
  tailWhite: Vec3;      // Fluffy snowy-white brush flag tip
  tearDark: Vec3;       // Subtle warm dark-brown lacrimal eye shadow
}

const FOX_COAT_MORPHS: RedFoxCoatPalette[] = [
  // 0: CLASSIC EUROPEAN RUSSET (Flagship matching 11234_2.jpg & 11216_2.jpg!)
  {
    name: 'EUROPEAN RUSSET',
    coatDeep:     [0.185, 0.044, 0.008],
    coatRich:     [0.495, 0.135, 0.019],
    coatWarm:     [0.715, 0.275, 0.048],
    cheekFrost:   [0.645, 0.455, 0.285],
    saddleSilver: [0.525, 0.445, 0.345],
    dorsalSpine:  [0.145, 0.040, 0.010],
    whiteBib:     [0.895, 0.875, 0.840],
    whiteAsh:     [0.235, 0.215, 0.205],
    sockBlack:    [0.012, 0.011, 0.012],
    sockBlend:    [0.105, 0.042, 0.016],
    tailRoot:     [0.475, 0.142, 0.022],
    tailGland:    [0.040, 0.028, 0.022],
    tailMidDark:  [0.068, 0.048, 0.036],
    tailUnder:    [0.455, 0.300, 0.160],
    tailWhite:    [0.935, 0.922, 0.892],
    tearDark:     [0.055, 0.028, 0.016],
  },
  // 1: DEEP AUTUMN EMBER
  {
    name: 'AUTUMN EMBER',
    coatDeep:     [0.225, 0.038, 0.006],
    coatRich:     [0.595, 0.128, 0.014],
    coatWarm:     [0.805, 0.252, 0.032],
    cheekFrost:   [0.695, 0.445, 0.245],
    saddleSilver: [0.515, 0.375, 0.245],
    dorsalSpine:  [0.165, 0.034, 0.008],
    whiteBib:     [0.905, 0.880, 0.835],
    whiteAsh:     [0.215, 0.190, 0.175],
    sockBlack:    [0.010, 0.009, 0.010],
    sockBlend:    [0.110, 0.038, 0.013],
    tailRoot:     [0.550, 0.132, 0.018],
    tailGland:    [0.036, 0.022, 0.017],
    tailMidDark:  [0.058, 0.040, 0.026],
    tailUnder:    [0.485, 0.290, 0.140],
    tailWhite:    [0.945, 0.930, 0.895],
    tearDark:     [0.048, 0.024, 0.014],
  },
  // 2: FROSTED HIGHLAND
  {
    name: 'FROSTED HIGHLAND',
    coatDeep:     [0.170, 0.080, 0.030],
    coatRich:     [0.405, 0.218, 0.084],
    coatWarm:     [0.595, 0.370, 0.168],
    cheekFrost:   [0.725, 0.655, 0.575],
    saddleSilver: [0.640, 0.600, 0.540],
    dorsalSpine:  [0.148, 0.102, 0.072],
    whiteBib:     [0.920, 0.912, 0.898],
    whiteAsh:     [0.345, 0.340, 0.338],
    sockBlack:    [0.018, 0.017, 0.019],
    sockBlend:    [0.135, 0.105, 0.080],
    tailRoot:     [0.410, 0.235, 0.108],
    tailGland:    [0.052, 0.046, 0.042],
    tailMidDark:  [0.092, 0.082, 0.076],
    tailUnder:    [0.520, 0.435, 0.330],
    tailWhite:    [0.955, 0.952, 0.942],
    tearDark:     [0.068, 0.048, 0.036],
  },
];

export interface AdultRedFoxDNA {
  dnaLabel: string;
  coat: RedFoxCoatPalette;
  bodyScale: number;
  fluffMul: number;
  whiteTipStart: number;
  sockHeightL: number;
  sockHeightR: number;
  fStrideL: number;
  fStrideR: number;
  bStrideL: number;
  bStrideR: number;
}

export function deriveAdultRedFoxDNA(seed: number): AdultRedFoxDNA {
  if (seed === 20261220) {
    return {
      dnaLabel: 'ADULT · EUROPEAN RUSSET',
      coat: FOX_COAT_MORPHS[0],
      bodyScale: 1.00,
      fluffMul: 1.00,
      whiteTipStart: 0.76,
      sockHeightL: 1.00,
      sockHeightR: 1.05,
      fStrideL:  0.016,
      fStrideR: -0.016,
      bStrideL: -0.014,
      bStrideR:  0.018,
    };
  }
  const r = createRng((seed ^ 0x51a7f091) >>> 0);
  const coat = FOX_COAT_MORPHS[Math.floor(r() * FOX_COAT_MORPHS.length)];
  return {
    dnaLabel: `ADULT · ${coat.name}`,
    coat,
    bodyScale: 0.97 + r() * 0.06,
    fluffMul: 0.96 + r() * 0.08,
    whiteTipStart: 0.72 + r() * 0.08,
    sockHeightL: 0.94 + r() * 0.12,
    sockHeightR: 0.94 + r() * 0.12,
    fStrideL:  0.010 + r() * 0.018,
    fStrideR: -(0.010 + r() * 0.018),
    bStrideL: -(0.010 + r() * 0.018),
    bStrideR:  0.010 + r() * 0.020,
  };
}

function addFoxDigitigradePaw(
  b: PointCloudBuilder,
  rng: () => number,
  anklePos: Vec3,
  sc: number,
  partKind: number,
  seedTag: number,
  sockBlack: Vec3,
  toeFrost: Vec3
): void {
  const toW = (dx: number, dy: number, dz: number): Vec3 => [
    anklePos[0] + dx * sc,
    anklePos[1] + dy * sc,
    anklePos[2] + dz * sc,
  ];
  for (let i = 0; i <= 8; ++i) {
    const f = i / 8;
    const cy = mix(0.024, 0.011, f);
    const cz = mix(0.000, 0.020, f);
    const rx = mix(0.0128, 0.0162, f);
    const ry = mix(0.0125, 0.0100, f);
    for (let k = 0; k < 18; ++k) {
      const a = (k / 18) * Math.PI * 2.0 + (i & 1) * 0.18;
      const ca = Math.cos(a), sa = Math.sin(a);
      const [px, py, pz] = toW(ca * rx, Math.max(0.000, cy + sa * ry), cz + sa * 0.004);
      const col = jitterCol(sockBlack, rng, 0.004);
      b.push(px, py, pz, ca, Math.max(-0.2, sa), 0.32, col[0], col[1], col[2], partKind, 7, 0.0056 * sc, 1.0, seedTag, 0.42);
    }
  }
  const toeSpecs = [
    { x: -0.0120, z0: 0.014, r: 0.0056, len: 0.022 },
    { x: -0.0042, z0: 0.018, r: 0.0062, len: 0.028 },
    { x:  0.0042, z0: 0.018, r: 0.0062, len: 0.028 },
    { x:  0.0120, z0: 0.014, r: 0.0056, len: 0.022 },
  ];
  for (const toe of toeSpecs) {
    for (let it = 0; it <= 10; ++it) {
      const f = it / 10;
      const rad = toe.r * Math.sin(clamp(0.14 + f * 0.82, 0.0, 1.0) * Math.PI);
      for (let k = 0; k < 12; ++k) {
        const a = (k / 12) * Math.PI * 2.0 + (it & 1) * 0.25;
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = toe.x + ca * rad;
        const dy = Math.max(0.000, 0.0072 + sa * rad * 0.82);
        const dz = toe.z0 + f * toe.len;
        const tinyFrost = smoothstepJS(0.84, 1.0, f) * smoothstepJS(0.2, 0.8, sa) * 0.08;
        const col = jitterCol(mixCol(sockBlack, toeFrost, tinyFrost), rng, 0.004);
        const [px, py, pz] = toW(dx, dy, dz);
        b.push(px, py, pz, ca, Math.max(-0.2, sa), 0.35 * f, col[0], col[1], col[2], partKind, 7, 0.0054 * sc, 1.0, seedTag, 0.42);
      }
    }
    for (let ic = 0; ic <= 4; ++ic) {
      const fc = ic / 4;
      const [px, py, pz] = toW(toe.x, Math.max(0.0005, 0.0048 - fc * 0.0040), toe.z0 + toe.len + fc * 0.0062);
      b.push(px, py, pz, 0.0, 0.4 - fc * 0.5, 0.88, COL_FOX_CLAW[0], COL_FOX_CLAW[1], COL_FOX_CLAW[2], partKind, 0, 0.0030 * sc, 1.0, seedTag, 0.90);
    }
  }
}

function addAdultFoxBrushTail(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  sc: number,
  whiteTipStart: number,
  C: RedFoxCoatPalette,
  seedTag: number
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const stepDist = 0.0036 * sc;
  const steps = Math.max(88, Math.round(totalLen / stepDist));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  let uAxis = normalize3(1.0, 0.0, 0.0);
  const dot0 = uAxis[0] * t0[0] + uAxis[1] * t0[1] + uAxis[2] * t0[2];
  uAxis = normalize3(uAxis[0] - t0[0] * dot0, uAxis[1] - t0[1] * dot0, uAxis[2] - t0[2] * dot0);

  const radXCurve = [0.028, 0.044, 0.054, 0.056, 0.050, 0.030, 0.005];
  const radYCurve = [0.032, 0.048, 0.060, 0.062, 0.055, 0.033, 0.005];
  const ptBase = 0.0094 * sc;

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(...cross3(tan, uAxis));

    const rx = sampleScalarCurve(radXCurve, t) * sc;
    const ry = sampleScalarCurve(radYCurve, t) * sc;
    const circum = Math.PI * 2.0 * Math.max(rx, ry);
    const ringN = Math.max(18, Math.round(circum / (stepDist * 1.05)));
    const angOff = (is & 1) * (Math.PI / ringN);

    for (let layer = 0; layer < 2; ++layer) {
      const isOuter = layer === 1;
      const nCount = isOuter ? Math.round(ringN * 0.92) : ringN;
      for (let ic = 0; ic < nCount; ++ic) {
        const a = (ic / nCount) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.20;
        const ca = Math.cos(a), sa = Math.sin(a);
        const tJit = clamp(t + (rng() - 0.5) * (1.0 / steps), 0.0, 1.0);

        const furFlow = fbm3(ca * 6.5 + t * 15.0 + 1.3, sa * 6.5 - 0.7, t * 11.0 + layer * 1.8) - 0.5;
        const fluffR = isOuter ? (1.04 + furFlow * 0.16) : (0.86 + furFlow * 0.09);
        const backSweep = isOuter ? (0.011 * sc * smoothstepJS(0.05, 0.30, t)) : 0.0;

        const ox = uAxis[0] * (ca * rx * fluffR) + vAxis[0] * (sa * ry * fluffR) + tan[0] * backSweep;
        const oy = uAxis[1] * (ca * rx * fluffR) + vAxis[1] * (sa * ry * fluffR) + tan[1] * backSweep;
        const oz = uAxis[2] * (ca * rx * fluffR) + vAxis[2] * (sa * ry * fluffR) + tan[2] * backSweep;

        const nOut = normalize3(
          uAxis[0] * ca + vAxis[0] * sa + tan[0] * 0.28,
          uAxis[1] * ca + vAxis[1] * sa + tan[1] * 0.28,
          uAxis[2] * ca + vAxis[2] * sa + tan[2] * 0.28
        );

        const asym = (vnoise3(p[0] * 8.0 + 4.1, p[1] * 8.0, p[2] * 8.0) - 0.5) * 0.05;
        const featherT = tJit + furFlow * 0.10 + asym;
        const whiteTipM = smoothstepJS(whiteTipStart - 0.05, whiteTipStart + 0.08, featherT);
        const dorsalM = smoothstepJS(-0.45, 0.62, sa);
        const glandM = smoothstepJS(0.08, 0.16, tJit) * (1.0 - smoothstepJS(0.22, 0.34, tJit))
                     * smoothstepJS(0.32, 0.85, sa) * (1.0 - smoothstepJS(0.42, 0.85, Math.abs(ca)));
        const midGuardM = smoothstepJS(0.20, 0.46, tJit) * (1.0 - smoothstepJS(whiteTipStart - 0.06, whiteTipStart + 0.05, featherT));

        let col = mixCol(C.tailUnder, C.tailRoot, dorsalM * 0.82 + 0.18);
        col = mixCol(col, C.saddleSilver, smoothstepJS(0.02, 0.24, tJit) * (1.0 - smoothstepJS(0.45, 0.72, tJit)) * clamp(0.22 + furFlow * 0.42, 0.0, 0.48));
        const darkWash = midGuardM * (0.24 + dorsalM * 0.54) * clamp(0.55 + furFlow * 0.68, 0.18, 1.0);
        col = mixCol(col, C.tailMidDark, clamp(darkWash, 0.0, 0.82));
        col = mixCol(col, C.tailGland, glandM * 0.72);
        col = mixCol(col, C.tailWhite, whiteTipM * 0.96);
        if (!isOuter) col = scaleCol(col, 0.78);

        const [r, g, bl] = jitterCol(col, rng, 0.008);
        const glyph = whiteTipM > 0.50 ? 10 : (darkWash > 0.46 || glandM > 0.4 ? 7 : 12);
        const sub = whiteTipM > 0.50 ? 0.64 : (darkWash > 0.46 ? 0.40 : 0.24);
        const sz = ptBase * mix(1.06, 0.68, t) * (isOuter ? 0.90 : 1.08);
        b.push(p[0] + ox, p[1] + oy, p[2] + oz, nOut[0], nOut[1], nOut[2], r, g, bl, 0, glyph, sz, mix(0.02, 1.0, tJit), seedTag, sub);
      }
    }
  }
}

// =============================================================================
// STILL ADULT EUROPEAN RED FOX GENERATOR — v5 CUTE PHOTOREALISTIC FACE!
// =============================================================================
export function generateStillAdultRedFox(seed: number): GeneratedRedFoxCloud {
  const b = new PointCloudBuilder();
  const dna = deriveAdultRedFoxDNA(seed);
  const C = dna.coat;
  const rng = createRng((seed ^ 0x51f0c3a9) >>> 0);
  const sc = dna.bodyScale;
  const fl = dna.fluffMul;
  const seedTag = 0.15;

  const xf = (lx: number, ly: number, lz: number): Vec3 => [lx * sc, ly * sc, lz * sc];

  const fzOff = 0.165;
  const bzOff = -0.205;
  // Natural alert level head carriage (11234_2.jpg & 11216_2.jpg — muzzle horizontal, NOT pointing down!)
  const pollPos: Vec3 = [0.0, 0.456, 0.268];
  const neckMid: Vec3 = [0.0, 0.382, 0.214];
  const headPitch = 0.06;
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

  // Cute calibrated fox head SDF in exact head-local coordinates (verified in 2D front & side cross-sections!):
  //   * Broad rounded forehead + furry brow ridges + wide plush heart-shaped cheek ruffs (+/- 7.4 cm!)
  //   * Crisp, cute forehead-to-muzzle "stop" at hz = +0.044 -> slender graceful muzzle to hz = +0.118!
  //   * Plump white whisker pads ("muzzle pillows") on sides of upper lip + neat tucked chin!
  //   * Carved forward-facing eye sockets at hx = +/- 0.0255, hy = +0.010, hz = +0.048!
  const evalHeadLocalSDF = (hx: number, hy: number, hz: number): number => {
    const ax = Math.abs(hx);
    const dCran   = sdEllipsoid(hx, hy, hz, 0.0, 0.014, -0.002, 0.056, 0.046, 0.058);
    const dBrow   = sdEllipsoid(ax, hy, hz, 0.024, 0.026, 0.034, 0.026, 0.018, 0.026);
    const dCheekU = sdEllipsoid(ax, hy, hz, 0.045 * fl, -0.006, 0.002, 0.035 * fl, 0.028 * fl, 0.042);
    const dCheekL = sdEllipsoid(ax, hy, hz, 0.034 * fl, -0.024, 0.014, 0.030 * fl, 0.022 * fl, 0.036);
    const dBridge = sdTaperedCapsule(hx, hy, hz, 0.0, -0.002, 0.040, 0.0, -0.014, 0.116, 0.0235, 0.0135, 1.06);
    const dPad    = sdEllipsoid(ax, hy, hz, 0.0128, -0.020, 0.094, 0.0138, 0.0115, 0.022);
    const dJaw    = sdTaperedCapsule(hx, hy, hz, 0.0, -0.028, 0.012, 0.0, -0.030, 0.102, 0.028, 0.0110, 1.08);

    let d = smin(dCran, dBrow, 0.022);
    d = smin(d, dCheekU, 0.028);
    d = smin(d, dCheekL, 0.026);
    d = smin(d, dBridge, 0.015);
    d = smin(d, dPad, 0.012);
    d = smin(d, dJaw, 0.018);

    // Subtle organic radial fur-tuft fluting around the outer cheek ruff rim (breaks plastic silhouette cleanly!)
    if (ax > 0.038 && hz > -0.035 && hz < 0.055 && d < 0.012 && d > -0.015) {
      const ruffFade = smoothstepJS(0.038, 0.062, ax) * (1.0 - smoothstepJS(0.022, 0.042, hy));
      const ang = Math.atan2(hy + 0.008, ax);
      const furWaves = (Math.sin(ang * 14.0 + hz * 40.0) * 0.5 + (vnoise3(hx * 90.0, hy * 90.0, hz * 90.0) - 0.5)) * 0.0038;
      d -= furWaves * ruffFade;
    }

    // Gently carve forward-facing recessed eye sockets under the furry brow ridges!
    const dSocket = sdEllipsoid(ax, hy, hz, 0.0255, 0.010, 0.050, 0.0148, 0.0115, 0.014);
    d = smax(d, -dSocket, 0.008);
    return d;
  };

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

    const lbBody  = boxDist(ax, py, pz, 0.0, 0.14, 0.19, 0.45, bzOff - 0.15, fzOff + 0.14);
    const lbNeck  = boxDist(ax, py, pz, 0.0, 0.12, 0.22, 0.52, fzOff - 0.07, pollPos[2] + 0.07);
    const lbHead  = boxDist(ax, py, pz, 0.0, 0.12, 0.36, 0.55, pollPos[2] - 0.08, pollPos[2] + 0.16);
    const lbFront = boxDist(ax, py, pz, 0.0, 0.11, 0.01, 0.39, fzOff - 0.10, fzOff + 0.10);
    const lbBack  = boxDist(ax, py, pz, 0.0, 0.13, 0.01, 0.40, bzOff - 0.15, bzOff + 0.14);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. SLEEK ATHLETIC TORSO (NO penguin chest bulge — sits cleanly over the front legs like 11216_2 & 11234_2!)
    if (lbBody <= lbMin + 0.10) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 0.340, fzOff - 0.015, 0.066 * fl, 0.062 * fl, 0.102);
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 0.312, fzOff, 0.0, 0.326, bzOff + 0.02, 0.084 * fl, 0.072 * fl, 1.22);
      // Natural trim athletic chest aligned right above the forelegs (zero bulging pigeon-breast!)
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.292, fzOff + 0.012, 0.064 * fl, 0.076 * fl, 0.082);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.278, fzOff, 0.0, 0.310, bzOff + 0.05, 0.068 * fl, 0.054 * fl, 1.26);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 0.334, bzOff - 0.010, 0.066 * fl, 0.066 * fl, 0.098);
      const dHaunch  = sdEllipsoid(ax, py, pz, 0.024, 0.292, bzOff - 0.025, 0.044 * fl, 0.070 * fl, 0.080);

      let dBody = smin(dWithers, dRibs, 0.054);
      dBody = smin(dBody, dChest, 0.048);
      dBody = smin(dBody, dBelly, 0.046);
      dBody = smin(dBody, dCroup, 0.054);
      dBody = smin(dBody, dHaunch, 0.046);
      d = dBody;
    }

    // 2. NATURAL SLEEK FURRY NECK & SOFT VERTICAL CHEST RUFF (narrower than cheek ruffs so face stands out!)
    if (lbNeck <= Math.min(d, lbMin + 0.10) + 0.06) {
      const dNeckLo = sdOvalLimbCapsule(px, py, pz, 0.0, 0.322, fzOff + 0.002, neckMid[0], neckMid[1], neckMid[2], 0.062 * fl, 0.070 * fl, 0.052 * fl, 0.058 * fl);
      const dNeckHi = sdOvalLimbCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.018, pollPos[2] - 0.016, 0.052 * fl, 0.058 * fl, 0.045 * fl, 0.048 * fl);
      const dBib    = sdTaperedCapsule(px, py, pz, 0.0, 0.278, fzOff + 0.036, neckMid[0], neckMid[1] + 0.006, neckMid[2] + 0.022, 0.052 * fl, 0.036 * fl, 1.06);
      let dNeck = smin(dNeckLo, dNeckHi, 0.042);
      dNeck = smin(dNeck, dBib, 0.042);
      // Soft vertical chest-ruff fur fluting directly inside the front neck SDF
      if (pz > fzOff + 0.01 && py > 0.22 && py < 0.42 && dNeck < 0.014 && dNeck > -0.018) {
        const flute = (vnoise3(px * 75.0, py * 20.0, pz * 75.0) - 0.48) * 0.0048;
        dNeck -= flute * fl;
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.054);
    }

    // 3. CUTE SCULPTED VULPINE HEAD (crisp jawline overhang over throat -> tighter 0.026 neck-head join!)
    if (lbHead <= Math.min(d, lbMin + 0.09) + 0.04) {
      const hc = localToHead(px, py, pz);
      const dHead = evalHeadLocalSDF(hc[0], hc[1], hc[2]);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.026);
    }

    // 4. TALL, STRAIGHT, SLENDER BLACK-SOCKED FRONT LEGS (11234_2.jpg & 11216_2.jpg!)
    if (lbFront <= Math.min(d, lbMin + 0.09) + 0.05) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.002 + fS * 0.10;
      const eZ  = fzOff - 0.018 + fS * 0.22;
      const cZ  = fzOff - 0.006 + fS * 0.70;
      const pZ  = fzOff + 0.004 + fS;

      const dShld  = sdOvalLimbCapsule(ax, py, pz, 0.046, 0.318, shZ, 0.044, 0.215, eZ, 0.032, 0.040, 0.021, 0.026);
      const dFArm  = sdOvalLimbCapsule(ax, py, pz, 0.044, 0.215, eZ, 0.040, 0.075, cZ, 0.0195, 0.024, 0.0122, 0.0148);
      const dCarp  = sdEllipsoid(ax, py, pz, 0.040, 0.076, cZ + 0.002, 0.0125, 0.0142, 0.0145);
      const dMeta  = sdOvalLimbCapsule(ax, py, pz, 0.040, 0.075, cZ, 0.038, 0.018, pZ, 0.0118, 0.0142, 0.0120, 0.0144);

      let dFront = smin(dShld, dFArm, 0.016);
      dFront = smin(dFront, dCarp, 0.009);
      dFront = smin(dFront, dMeta, 0.010);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.040);
    }

    // 5. POISED DIGITIGRADE HIND LEGS
    if (lbBack <= Math.min(d, lbMin + 0.09) + 0.05) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const stZ = bzOff + 0.042 + bS * 0.15;
      const hkZ = bzOff - 0.068 + bS * 0.55;
      const psZ = bzOff - 0.056 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, 0.048, 0.316, bzOff, 0.050, 0.228, stZ, 0.044, 0.058, 0.031, 0.041);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, 0.050, 0.228, stZ, 0.045, 0.128, hkZ, 0.028, 0.037, 0.0140, 0.0195);
      const dHock  = sdEllipsoid(ax, py, pz, 0.045, 0.130, hkZ - 0.004, 0.0138, 0.0185, 0.0205);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, 0.045, 0.128, hkZ, 0.044, 0.018, psZ, 0.0130, 0.0165, 0.0125, 0.0148);

      let dBack = smin(dThigh, dGask, 0.024);
      dBack = smin(dBack, dHock, 0.010);
      dBack = smin(dBack, dMetat, 0.010);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.044);
    }

    return d;
  };

  const evalFoxGradRaw = (x: number, y: number, z: number): Vec3 => {
    const e = 0.0012;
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

  // =========================================================================
  // ULTRA-HIGH-DENSITY CONTINUOUS WATERTIGHT EXTRACTOR (subHead = 10 -> 2.2 mm FACE DETAIL!)
  // =========================================================================
  const xMin = -0.14, xMax = 0.14;
  const yMin =  0.016, yMax = 0.54;
  const zMin = bzOff - 0.15, zMax = pollPos[2] + 0.15;
  const B = 0.022;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const subBody = 6;
  const subLeg  = 7;
  const subHead = 10; // 2.2 mm razor-crisp facial fur, muzzle pillows & eye rims!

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
        if (dBlock < -0.014 && dBlock > -0.040 && cy0 > 0.21) {
          const [iwX, iwY, iwZ] = xf(cx, cy0, cz);
          const shaded = scaleCol(C.coatRich, 0.45);
          b.push(iwX, iwY, iwZ, 0, 1, 0, shaded[0], shaded[1], shaded[2], 0, 0, 0.016 * sc, 0.0, seedTag, 0.20);
        }
        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.075 && hcB[2] < 0.145 && Math.hypot(hcB[0], hcB[1]) < 0.115 && cy0 > 0.36);
        const blockLowerLeg = (!blockNearHead && cy0 < 0.23);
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
                if (Math.abs(dVal) < 0.0004) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx; y -= step * gy; z -= step * gz;
                dVal = evalFoxSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.0045 || y < 0.017) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const headMask = smoothstepJS(-0.062, -0.014, hCoord[2])
                             * (1.0 - smoothstepJS(0.082, 0.112, Math.hypot(hCoord[0], hCoord[1])))
                             * smoothstepJS(0.390, 0.422, y);
              const isHeadRegion = headMask > 0.05;

              const ao1 = clamp(evalFoxSDF(x + nSurf[0] * 0.012, y + nSurf[1] * 0.012, z + nSurf[2] * 0.012) / 0.012, 0.0, 1.0);
              const ao2 = clamp(evalFoxSDF(x + nSurf[0] * 0.032, y + nSurf[1] * 0.032, z + nSurf[2] * 0.032) / 0.032, 0.0, 1.0);
              const ao3 = clamp(evalFoxSDF(x + nSurf[0] * 0.072, y + nSurf[1] * 0.072, z + nSurf[2] * 0.072) / 0.072, 0.0, 1.0);
              const sdfAO = mix(0.38, 1.0, clamp(ao1 * 0.48 + ao2 * 0.34 + ao3 * 0.18, 0.0, 1.0));

              // Radial facial fur flow radiating outward from nose & brows into wide cheek ruffs (11234_2, 11235!)
              let fDir: Vec3;
              if (headMask > 0.5) {
                const radX = hCoord[0];
                const radY = hCoord[1] + 0.010;
                fDir = headNormLocal(radX * 8.5, radY * 4.5 - 0.18, -0.78);
              } else if (y < 0.23) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff - 0.01) {
                fDir = normalize3(Math.sign(x) * 0.18, -0.86, -0.46);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              const strandFine  = fbm3(uAcross * 135.0 + 1.7, uAlong * 20.0 - 0.9, uDepth * 52.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 46.0 + 3.4, uAlong * 12.0 - 2.1, uDepth * 30.0) - 0.5;
              const macroPelage = fbm3(x * 7.8 + 2.3, y * 7.8, z * 7.8 - 1.4) - 0.5;
              const featherN    = (fbm3(x * 24.0 + 1.1, y * 24.0, z * 24.0) - 0.5) * 0.050;

              // Rich visible hair-strand normal relief so face & chest look like silky real fur, NEVER plastic!
              const normPerturb = headMask > 0.5 ? 0.24 : (y < 0.22 ? 0.18 : 0.34);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.65),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.65),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.65)
              );

              const coatTone = clamp(0.46 + strandFine * 0.78 + tuftClump * 0.48 + macroPelage * 0.34, 0.0, 1.0);
              let col = coatTone < 0.40
                ? mixCol(C.coatDeep, C.coatRich, coatTone / 0.40)
                : mixCol(C.coatRich, C.coatWarm, (coatTone - 0.40) / 0.60);
              col = scaleCol(col, 0.80 + (strandFine + 0.5) * 0.42);
              let sub = 0.24;
              let glyph = strandFine > 0.06 ? 12 : (strandFine < -0.06 ? 3 : (tuftClump > 0.02 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Silky silver-buff frosted back & rump saddle
              const frostZ = smoothstepJS(fzOff - 0.04, bzOff + 0.02, z + featherN * 0.9);
              const frostY = smoothstepJS(0.26, 0.39, y + featherN * 0.3);
              const frostAmt = clamp(0.38 + strandFine * 0.68 + tuftClump * 0.36 + macroPelage * 0.24, 0.0, 0.88);
              if (frostZ > 0.04 && frostY > 0.04) {
                col = mixCol(col, C.saddleSilver, frostZ * frostY * frostAmt * 0.60);
              }

              // 2. Subtle warm dorsal spine depth
              const dorsalM = smoothstepJS(0.58, 0.95, nSurf[1]) * (1.0 - smoothstepJS(0.026, 0.064, Math.abs(x)));
              col = mixCol(col, C.dorsalSpine, dorsalM * 0.24);

              // 3. FLUFFY LAYERED WHITE-OVER-CHARCOAL CHEST RUFF & THROAT BIB (EXACT 11234_2.jpg texture!)
              const bibFront = smoothstepJS(fzOff - 0.02, fzOff + 0.09, z + featherN * 0.65)
                             * smoothstepJS(0.06, 0.56, nSurf[2] - nSurf[1] * 0.42)
                             * (1.0 - smoothstepJS(0.040, 0.072, Math.abs(x) + featherN * 0.22))
                             * smoothstepJS(0.20, 0.27, y)
                             * (1.0 - smoothstepJS(0.41, 0.45, y));
              const bellyW = clamp(
                smoothstepJS(0.285, 0.215, y + featherN * 0.30)
                * smoothstepJS(-0.08, -0.74, nSurf[1] + strandFine * 0.20)
                * smoothstepJS(bzOff - 0.02, bzOff + 0.08, z)
                * (1.0 - smoothstepJS(fzOff + 0.04, fzOff + 0.14, z)),
                0.0, 1.0
              );
              const whiteUnderM = clamp(Math.max(bibFront * 0.96, bellyW * 0.88), 0.0, 1.0);
              if (whiteUnderM > 0.04) {
                // Fine vertical charcoal-ash fur parting streaks inside the snowy chest ruff (11234_2.jpg!)
                const ruffParting = clamp(0.34 - strandFine * 0.78 - tuftClump * 0.52, 0.0, 0.74);
                const wCol = mixCol(C.whiteBib, C.whiteAsh, ruffParting * (0.35 + bibFront * 0.55));
                col = mixCol(col, wCol, whiteUnderM * 0.94);
                sub = 0.60;
                glyph = strandFine > 0.02 ? 10 : 7;
              }

              // 4. SLEEK JET-BLACK "SOCKS" + CREAMY INNER HIND LEGS
              if (y < 0.245) {
                const isFrontLeg = z > 0.0;
                const sockMul = (x < 0) ? dna.sockHeightL : dna.sockHeightR;
                const innerSide = (x * nSurf[0] < -0.14) ? smoothstepJS(-0.14, -0.64, x * nSurf[0] / Math.max(Math.abs(x), 0.01)) : 0.0;
                if (!isFrontLeg && innerSide > 0.15 && y > 0.068) {
                  col = mixCol(col, C.whiteBib, innerSide * smoothstepJS(0.068, 0.185, y) * 0.84);
                }
                const frontShinBias = smoothstepJS(-0.12, 0.68, nSurf[2]) * 0.068;
                const sockTop = (isFrontLeg ? 0.152 : 0.105) * sockMul + frontShinBias + featherN * 0.30;
                const sockBlendM = smoothstepJS(sockTop + 0.038, sockTop - 0.010, y);
                const sockCoreM  = smoothstepJS(sockTop + 0.006, sockTop - 0.042, y);
                if (sockBlendM > 0.04) {
                  col = mixCol(col, C.sockBlend, sockBlendM * 0.82);
                  col = mixCol(col, C.sockBlack, sockCoreM * 0.96);
                  if (sockCoreM > 0.40) { sub = 0.42; glyph = 7; }
                }
              }

              // 5. CUTE PHOTOREALISTIC VULPINE FACE (EXACT 11234_2.jpg, 11216_2.jpg & 11221_2.jpg!)
              if (headMask > 0.02) {
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];
                const hz = hCoord[2];
                const uH = clamp((hz + 0.056) / 0.180, 0.0, 1.0);

                // Warm vibrant fiery russet forehead, nasal bridge & brow ridges
                let hCol = mixCol(C.coatRich, C.coatWarm, clamp(0.52 + strandFine * 0.56 + tuftClump * 0.28, 0.0, 1.0));
                // Subtle deeper warm-russet shadow along center of forehead & between ears
                if (hz < 0.030 && hy > 0.026 && absHx < 0.028) {
                  hCol = mixCol(hCol, C.coatDeep, (1.0 - absHx / 0.028) * 0.24);
                }
                // Soft pale-apricot / frosted cream halo around outer plush cheek ruffs (signature 11234_2.jpg softness!)
                const outerCheekHalo = smoothstepJS(0.038, 0.068, absHx) * smoothstepJS(-0.028, 0.018, hy) * (1.0 - smoothstepJS(0.025, 0.055, hz));
                if (outerCheekHalo > 0.05) {
                  hCol = mixCol(hCol, C.cheekFrost, outerCheekHalo * clamp(0.45 + strandFine * 0.65, 0.15, 0.85));
                }

                // Crisp, cute snowy-white whisker pads, lower cheeks & chin!
                // Sweeps smoothly UP around the fluffy cheeks (hy = -0.008) & hugs close around the nose sides!
                const cheekEdgeY = mix(-0.006, -0.014, smoothstepJS(0.010, 0.105, hz))
                                 + smoothstepJS(0.028, 0.062, absHx) * 0.008
                                 + featherN * 0.10;
                const onMuzzleBridge = (hz > 0.045 && absHx < 0.014 && hy > -0.016);
                const whiteFaceM = smoothstepJS(cheekEdgeY + 0.007, cheekEdgeY - 0.006, hy)
                                 * smoothstepJS(-0.035, 0.010, hz)
                                 * (1.0 - smoothstepJS(0.106, 0.122, hz))
                                 * (onMuzzleBridge ? 0.0 : 1.0);
                if (whiteFaceM > 0.04) {
                  const ruffCol = mixCol(C.whiteBib, C.whiteAsh, clamp(0.10 - strandFine * 0.34, 0.0, 0.28));
                  hCol = mixCol(hCol, ruffCol, whiteFaceM * 0.96);
                }

                // Soft warm dark-chestnut shadow inside eye socket & delicate tear-line toward upper lip!
                const dEyeOrb = Math.hypot((absHx - 0.0255) * 1.0, (hy - 0.0105) * 1.25);
                if (hz > 0.022 && hz < 0.056 && dEyeOrb < 0.021) {
                  const sockShade = (1.0 - smoothstepJS(0.009, 0.021, dEyeOrb)) * 0.42;
                  hCol = mixCol(hCol, C.tearDark, sockShade);
                }
                const tearY = mix(0.004, -0.018, clamp((hz - 0.042) / 0.056, 0.0, 1.0));
                const tearX = mix(0.021, 0.011, clamp((hz - 0.042) / 0.056, 0.0, 1.0));
                const dTear = Math.hypot((hy - tearY) * 1.6, (absHx - tearX) * 1.3);
                if (hz > 0.042 && hz < 0.098 && dTear < 0.0075) {
                  hCol = mixCol(hCol, C.tearDark, (1.0 - smoothstepJS(0.0022, 0.0075, dTear)) * 0.62);
                }

                // Tiny natural dark whisker-follicle pores on the plump white whisker pillows (11234_2.jpg!)
                if (hz > 0.072 && hz < 0.106 && hy < -0.013 && hy > -0.027 && absHx > 0.009 && absHx < 0.022) {
                  const wDot = smoothstepJS(0.68, 0.86, vnoise3(hCoord[0] * 360, hCoord[1] * 360, hCoord[2] * 360));
                  hCol = mixCol(hCol, COL_FOX_LIP_DARK, wDot * 0.44);
                }

                col = mixCol(col, hCol, headMask);
                if (whiteFaceM * headMask > 0.45) { sub = 0.60; glyph = 10; }

                // Cute broad heart-shaped glossy wet jet-black button nose + nostrils + philtrum!
                const noseFront = smoothstepJS(0.104, 0.114, hz);
                const noseUpper = smoothstepJS(-0.025, -0.016, hy) * (1.0 - smoothstepJS(-0.005, 0.002, hy));
                const noseW = hy > -0.017 ? 0.0128 : 0.0068;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.72, noseW * 1.10, absHx)) * headMask;
                if (noseMask > 0.22) {
                  const dNostril = Math.hypot((absHx - 0.0052) * 1.2, (hy - (-0.0155)) * 1.45);
                  const philtrum = (absHx < 0.0014 && hy < -0.016 && hz > 0.110);
                  if ((dNostril < 0.0032 && hz > 0.108) || philtrum) {
                    col = COL_FOX_NOSTRIL; sub = 0.84;
                  } else {
                    const peb = (vnoise3(x * 460.0, y * 460.0, z * 460.0) - 0.5) * 0.18;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_FOX_NOSE, clamp(noseMask * 1.25, 0.0, 1.0));
                    sub = 0.96;
                  }
                  glyph = 0;
                } else if (headMask > 0.4 && uH > 0.58) {
                  // Soft gentle cute fox smile seam tucked neatly under the white whisker pads!
                  const smileY = -0.0268 + smoothstepJS(0.008, 0.022, absHx) * 0.0022;
                  const mouthSeam = smoothstepJS(0.056, 0.072, hz) * (1.0 - smoothstepJS(0.106, 0.114, hz))
                                  * (1.0 - smoothstepJS(0.0012, 0.0038, Math.abs(hy - smileY)));
                  if (mouthSeam > 0.16) col = mixCol(col, COL_FOX_LIP_DARK, mouthSeam * 0.86);
                }
              }

              if (sub < 0.85) col = scaleCol(col, sdfAO);

              const [r, g, bl] = jitterCol(col, rng, 0.008);
              const [pxW, pyW, pzW] = xf(x, y, z);
              const ptSz = cell * (isHeadRegion ? 2.26 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, finalN[0], finalN[1], finalN[2], r, g, bl, isHeadRegion ? 1 : 0, glyph, ptSz * sc, 0.0, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED VULPINE FACIAL FEATURES (FORWARD-PROJECTED SOULFUL EYES, PLUSH EARS, WHISKERS)
  // =========================================================================

  // 1. FORWARD-SET SOULFUL HONEY-AMBER EYES RAYMARCHED ALONG +Z INTO RECESSED BROW SOCKETS!
  //    (GUARANTEED INSIDE THE FRONT FACE AT x = +/- 2.55 cm — NEVER ON THE OUTER HEAD EDGES!!)
  for (const side of [-1, 1]) {
    const ex = side * 0.0255;
    const ey = 0.0105;
    // Raymarch inward along -Z from front of skull until flush with the carved eye socket!
    let ez = 0.078;
    for (let it = 0; it < 12; ++it) {
      const dv = evalHeadLocalSDF(ex, ey, ez);
      ez -= dv * 0.85;
    }

    const eyeR = 0.0112;
    // Gentle ~16 deg outward binocular cant (facing forward toward viewer just like 11234_2.jpg!)
    const eYaw = side * 0.28;
    const ec = Math.cos(eYaw), es = Math.sin(eYaw); // tangent-X = (ec, 0, -es), normal-Z = (es, 0, ec)

    // A. Soft dark-brown slanted almond upper & lower eyelids (11234_2.jpg & 11216_2.jpg!)
    for (let k = 0; k < 40; ++k) {
      const a = (k / 40) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Natural upward fox eye slant at outer corner!
      const slant = 0.22 * ca * side;
      const du = ca * eyeR * 1.14;
      const dv = sa * eyeR * 0.72 + slant * eyeR * 0.45;
      const out = 0.0018 + (sa > 0 ? 0.0008 : 0.0002); // Slightly fuller upper lash line
      const dx = du * ec + out * es;
      const dz = -du * es + out * ec;
      const loc = headToLocal(ex + dx, ey + dv, ez + dz);
      const nLoc = headNormLocal(es, dv * 14.0, ec);
      const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
      b.push(px, py, pz, nLoc[0], nLoc[1], nLoc[2], 0.014, 0.009, 0.008, 1, 0, 0.0036 * sc, 1.0, seedTag, 0.32);
    }

    // B. Deep soulful warm honey-chestnut iris + large glossy dark pupil (curved spherical cornea!)
    const irisLayers = [
      { fx: 0.92, fy: 0.66, n: 32, col: COL_FOX_EYE_RIM,  out: 0.0024, sub: 0.98 },
      { fx: 0.74, fy: 0.56, n: 28, col: COL_FOX_EYE_MID,  out: 0.0034, sub: 0.985 },
      { fx: 0.54, fy: 0.44, n: 24, col: COL_FOX_EYE_GLOW, out: 0.0042, sub: 0.985 },
      // Large soulful glossy dark pupil (gives the gentle cute alive look in 11234_2.jpg!)
      { fx: 0.34, fy: 0.42, n: 20, col: [0.004, 0.003, 0.004] as Vec3, out: 0.0049, sub: 0.992 },
      { fx: 0.16, fy: 0.24, n: 12, col: [0.001, 0.001, 0.002] as Vec3, out: 0.0052, sub: 0.992 },
    ];
    for (const rg of irisLayers) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const slant = 0.18 * ca * side;
        const du = ca * eyeR * rg.fx;
        const dv = sa * eyeR * rg.fy + slant * eyeR * 0.30;
        const dx = du * ec + rg.out * es;
        const dz = -du * es + rg.out * ec;
        const loc = headToLocal(ex + dx, ey + dv, ez + dz);
        const nLoc = headNormLocal(es + du * 18.0, dv * 18.0, ec);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        b.push(px, py, pz, nLoc[0], nLoc[1], nLoc[2], rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0038 * sc, 1.0, seedTag, rg.sub);
      }
    }

    // C. Crisp dual white sky catchlights (upper-left & tiny lower-right rim reflection -> instant life!)
    const c1 = headToLocal(ex + (-0.0022) * ec + 0.0056 * es, ey + 0.0026, ez - (-0.0022) * es + 0.0056 * ec);
    const [c1x, c1y, c1z] = xf(c1[0], c1[1], c1[2]);
    b.push(c1x, c1y, c1z, es, 0.35, ec, 0.99, 0.99, 1.00, 1, 0, 0.0028 * sc, 1.0, seedTag, 0.995);

    const c2 = headToLocal(ex + (0.0026) * ec + 0.0050 * es, ey - 0.0020, ez - (0.0026) * es + 0.0050 * ec);
    const [c2x, c2y, c2z] = xf(c2[0], c2[1], c2[2]);
    b.push(c2x, c2y, c2z, es, -0.25, ec, 0.85, 0.90, 0.96, 1, 0, 0.0018 * sc, 1.0, seedTag, 0.995);
  }

  // 2. PLUSH, SOFT-TIPPED TRIANGULAR EUROPEAN FOX EARS (11234_2.jpg & 11216_2.jpg!)
  //    * Seated on outer corners of the broad forehead (+/- 3.8 cm) with furry orange crown between them
  //    * Soft warm russet-tan front rim (ZERO harsh cartoon black front border!)
  //    * Densely packed creamy-buff inner tufts + velvety jet-black outer backs!
  const earLen = 0.098;
  const earMaxW = 0.072;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.038, 0.034, -0.008];
    const eDir = normalize3(side * 0.44, 0.88, 0.14);
    const rawCup: Vec3 = [side * 0.06, 0.04, 0.995];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = 38;
    const vSteps = 24;
    const earPtSz = 0.0072 * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      for (let iv = 0; iv <= vSteps; ++iv) {
        const u = clamp((iu + (rng() - 0.5) * 0.85) / uSteps, 0.0, 1.0);
        const v = clamp(((iv + (rng() - 0.5) * 0.85) / vSteps) * 2.0 - 1.0, -1.0, 1.0);
        const absV = Math.abs(v);
        // Natural softly-rounded tip triangle (EXACT 11234_2.jpg ear outline!)
        const env = u < 0.28
          ? mix(0.76, 1.0, safePow(u / 0.28, 0.72))
          : safePow(Math.sin(clamp((1.0 - u) / 0.72, 0.0, 1.0) * Math.PI * 0.5), 0.74);
        const halfW = earMaxW * 0.5 * Math.max(0.06, env);
        const cupDepth = (1.0 - v * v) * 0.011 * Math.sin(clamp(0.08 + u * 0.92, 0.0, 1.0) * Math.PI);

        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * cupDepth;
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * cupDepth;
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * cupDepth;

        for (const surf of [1, -1]) {
          const innerFluff = (surf > 0 && u < 0.78 && absV < 0.86) ? (0.0046 * (1.0 - u * 0.75) * (0.55 + rng() * 0.80)) : 0.0;
          const thk = surf * mix(0.0058, 0.0022, u) + innerFluff;
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.34),
            eCup[1] * surf + eWid[1] * (v * 0.34),
            eCup[2] * surf + eWid[2] * (v * 0.34)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);

          const hairNoise = fbm3(u * 18.0 + (isLeft ? 0.0 : 2.3), v * 15.0, side * 3.7);
          let col: Vec3;
          if (surf > 0) {
            // Front inner face: fluffy creamy-buff guard hairs sweeping inward + warm russet edge + tiny dark tip!
            const hollowShadow = (1.0 - smoothstepJS(0.18, 0.62, absV)) * smoothstepJS(0.14, 0.42, u) * (1.0 - smoothstepJS(0.62, 0.86, u));
            const warmRim = smoothstepJS(0.76, 0.98, absV) * 0.85 + smoothstepJS(0.78, 0.96, u) * 0.72;
            const darkTip = smoothstepJS(0.88, 1.00, u) * 0.65;
            const tuftM = clamp(0.65 + (hairNoise - 0.5) * 0.65 - hollowShadow * 0.62, 0.10, 1.0);
            col = mixCol(COL_FOX_EAR_DEEP, COL_FOX_EAR_TUFT, tuftM);
            col = mixCol(col, COL_FOX_EAR_RIM, clamp(warmRim, 0.0, 0.88));
            col = mixCol(col, COL_FOX_EAR_BACK, darkTip);
          } else {
            // Back of ear: glowing russet base transitioning smoothly into velvety jet-black upper back!
            const blackBackM = smoothstepJS(0.20, 0.48, u + (hairNoise - 0.5) * 0.10);
            col = mixCol(C.coatRich, COL_FOX_EAR_BACK, clamp(blackBackM * 0.96, 0.0, 0.98));
          }
          col = jitterCol(col, rng, 0.007);
          b.push(px, py, pz, nLoc[0], nLoc[1], nLoc[2], col[0], col[1], col[2], 1, surf > 0 ? 10 : 7, earPtSz, 1.0, seedTag, surf > 0 ? 0.60 : 0.42);
        }
      }
    }
  }

  // 3. ULTRA-DELICATE FINE CURVED DARK WHISKERS FANNING FROM WHITE MUZZLE PADS (11234_2.jpg, 11221_2.jpg!)
  for (const side of [-1, 1]) {
    for (let iw = 0; iw < 6; ++iw) {
      const f = iw / 5;
      const rootH: Vec3 = [side * (0.015 + (iw % 2) * 0.003), -0.0185 - (iw % 3) * 0.0022, 0.086 + (iw % 2) * 0.009];
      const wLen = 0.036 + (iw % 3) * 0.009;
      for (let s = 1; s <= 9; ++s) {
        const t = s / 9;
        const loc = headToLocal(
          rootH[0] + side * t * wLen,
          rootH[1] - t * t * 0.008 + (f - 0.45) * 0.008 * t,
          rootH[2] - t * 0.016
        );
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        b.push(px, py, pz, side * 0.4, 0.3, 0.85, 0.04, 0.035, 0.035, 1, 11, 0.0017 * sc, 1.0, seedTag, 0.40);
      }
    }
  }

  // 4. LUSH FULL-LENGTH WHITE-TIPPED BRUSH TAIL
  const tailZ0 = bzOff - 0.072;
  const tailCtrl: Vec3[] = [
    xf(0.0, 0.348, tailZ0),
    xf(0.0, 0.285, tailZ0 - 0.105),
    xf(0.0, 0.190, tailZ0 - 0.215),
    xf(0.0, 0.105, tailZ0 - 0.320),
    xf(0.0, 0.078, tailZ0 - 0.425),
  ];
  addAdultFoxBrushTail(b, rng, tailCtrl, sc, dna.whiteTipStart, C, seedTag);

  // 5. FOUR DIGITIGRADE JET-BLACK 4-TOED FOX PAWS AT y = 0.000
  addFoxDigitigradePaw(b, rng, xf(-0.038, 0.000, fzOff + 0.004 + fStrideL), sc, 2, seedTag, C.sockBlack, C.whiteBib);
  addFoxDigitigradePaw(b, rng, xf( 0.038, 0.000, fzOff + 0.004 + fStrideR), sc, 3, seedTag, C.sockBlack, C.whiteBib);
  addFoxDigitigradePaw(b, rng, xf(-0.044, 0.000, bzOff - 0.056 + bStrideL), sc, 4, seedTag, C.sockBlack, C.whiteBib);
  addFoxDigitigradePaw(b, rng, xf( 0.044, 0.000, bzOff - 0.056 + bStrideR), sc, 5, seedTag, C.sockBlack, C.whiteBib);

  return b.build(seed);
}

// =============================================================================
// WEBGL2 SHADERS — STUDIO / NATURAL SKY, GROUND SHADOW, STILL ADULT FOX v5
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
    float vig = 1.0 - smoothstep(0.30, 1.08, length(vUv - vec2(0.5, 0.50)) * 1.12);
    vec3 lo = (uStudioMode > 1.5) ? vec3(0.90, 0.91, 0.92) : vec3(0.75, 0.77, 0.79);
    vec3 hi = (uStudioMode > 1.5) ? vec3(0.98, 0.985, 0.99) : vec3(0.85, 0.86, 0.88);
    vec3 studio = mix(lo, hi, vig * 0.75 + vUv.y * 0.25);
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
uniform float uHalfExtent;
out vec2 vWorldXZ;
void main() {
  const vec2 c[6] = vec2[6](
    vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
    vec2(-1.0, -1.0), vec2(1.0, 1.0), vec2(-1.0, 1.0)
  );
  vec2 xz = vec2(0.0, -0.04) + c[gl_VertexID] * uHalfExtent;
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
uniform float uStudioMode;
out vec4 outColor;

void main() {
  float sh = 0.0;
  vec2 bRel = vWorldXZ - vec2(0.0, -0.05);
  float bEll = length(vec2(bRel.x / 0.18, bRel.y / 0.46));
  sh = max(sh, exp(-bEll * bEll * 2.4) * (uStudioMode > 0.5 ? 0.22 : 0.38));

  sh = max(sh, exp(-dot(vWorldXZ - uPawFL, vWorldXZ - uPawFL) * 340.0) * 0.45);
  sh = max(sh, exp(-dot(vWorldXZ - uPawFR, vWorldXZ - uPawFR) * 340.0) * 0.45);
  sh = max(sh, exp(-dot(vWorldXZ - uPawBL, vWorldXZ - uPawBL) * 340.0) * 0.45);
  sh = max(sh, exp(-dot(vWorldXZ - uPawBR, vWorldXZ - uPawBR) * 340.0) * 0.45);

  if (sh < 0.008) discard;
  vec3 col = uStudioMode > 0.5 ? vec3(0.10, 0.11, 0.13) : vec3(0.03, 0.04, 0.02);
  outColor = vec4(col, clamp(sh, 0.0, 0.65));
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
uniform float uIsOrtho;
uniform float uOrthoDist;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vSubTag;

float safePow(float x, float e) { return x > 0.0 ? pow(x, e) : 0.0; }
vec3 safePow3(vec3 v, vec3 e) { return vec3(safePow(v.x, e.x), safePow(v.y, e.y), safePow(v.z, e.z)); }

void main() {
  float part = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float subTag = aLife.y;

  vSubTag = subTag;
  vec3 pos = aPos;
  vec3 N = normalize(aNormal);
  vec3 albedo = aColor;

  // Sculpted telephoto fur lighting (rich micro-contrast on cheek ruffs, brows, eye sockets & muzzle!)
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.44) / 1.44, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);
  float fresnel = safePow(1.0 - ndv, 2.3);

  float isGloss   = smoothstep(0.93, 0.97, subTag);
  float isKeratin = smoothstep(0.86, 0.91, subTag) * (1.0 - isGloss);
  float isFur     = (1.0 - isGloss) * (1.0 - isKeratin);

  vec3 flowRef = (part > 1.5) ? vec3(0.0, -0.98, -0.18) : vec3(0.0, -0.40, -0.92);
  vec3 furT = flowRef - N * dot(flowRef, N);
  float tLen = length(furT);
  furT = (tLen > 0.001) ? (furT / tLen) : vec3(0.0, 0.0, -1.0);
  vec3 shiftedT = normalize(furT + N * 0.16);
  float tdh = clamp(dot(shiftedT, H), -1.0, 1.0);
  float sinTH = sqrt(max(1.0 - tdh * tdh, 0.0));
  float anisoSheen = isFur * safePow(sinTH, 16.0) * 0.125 * smoothstep(-0.08, 0.58, rawNdl);

  float spec = (isGloss * 1.45 + isKeratin * 0.44) * safePow(ndh, mix(28.0, 148.0, isGloss));
  float furRim = isFur * fresnel * 0.25 * max(L.y + 0.35, 0.0) * smoothstep(-0.28, 0.65, rawNdl);
  float furScatter = isFur * smoothstep(-0.35, 0.22, rawNdl) * (1.0 - smoothstep(0.22, 0.78, rawNdl)) * 0.11;
  float groundAO = mix(0.78, 1.0, smoothstep(0.0, 0.20, pos.y));

  vec3 bounceDir = normalize(vec3(-L.x, 0.35, -L.z));
  float skyBounce = max(dot(N, bounceDir), 0.0) * 0.16;
  vec3 hemi = (mix(vec3(0.11, 0.10, 0.09), uSkyCol * 0.52 + vec3(0.05, 0.06, 0.08), N.y * 0.5 + 0.5) * 0.58
            + uSkyCol * skyBounce) * groundAO;
  vec3 direct = uSunCol * (ndl * 0.98 + wrapNdl * 0.16);
  vec3 lit = albedo * (hemi + direct)
           + albedo * vec3(1.22, 0.86, 0.52) * furScatter * uSunCol
           + mix(albedo * 1.38 + vec3(0.02), vec3(1.0, 0.96, 0.90), 0.24) * anisoSheen * uSunCol
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.16, 1.02, 0.84) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.60));
  vColor = safePow3(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float effDist = mix(max(clip.w, 0.06), max(uOrthoDist, 0.10), uIsOrtho);
  float solidBoost = mix(1.28, 1.0, smoothstep(0.22, 1.25, effDist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / effDist, 1.8, 128.0);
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

function orthoMat(halfW: number, halfH: number, near: number, far: number): Float32Array {
  const nf = 1.0 / (near - far);
  return new Float32Array([
    1.0 / halfW, 0, 0, 0,
    0, 1.0 / halfH, 0, 0,
    0, 0, 2.0 * nf, 0,
    0, 0, (far + near) * nf, 1,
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
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;
  private emptyVao: WebGLVertexArrayObject;

  private camYaw = 0.0;
  private camPitch = 0.04;
  private camDist = 0.42;
  private camTarget: Vec3 = [0.0, 0.465, 0.30];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedFoxLabState = {
    seed: 20261220,
    timePreset: 'studioGrey',
    camPreset: 'faceFront',
    isOrtho: false,
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
    dnaLabel: 'ADULT · EUROPEAN RUSSET',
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
    this.applyCamPreset('faceFront');
  }

  private emitState(): void { this.onState({ ...this.state }); }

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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.20, 5.5);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.20, 5.5);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateStillAdultRedFox(this.state.seed);
    this.state.pointCount = cloud.pointCount;
    this.state.dnaLabel = deriveAdultRedFoxDNA(this.state.seed).dnaLabel;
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

  setTimePreset(preset: RedFoxTimePreset): void { this.state.timePreset = preset; this.emitState(); }
  setAsciiMode(mode: RedFoxAsciiMode): void { this.state.asciiMode = mode; this.emitState(); }
  setCamPreset(preset: RedFoxCamPreset): void { this.state.camPreset = preset; this.applyCamPreset(preset); this.emitState(); }

  private applyCamPreset(p: RedFoxCamPreset): void {
    const sc = deriveAdultRedFoxDNA(this.state.seed).bodyScale;
    switch (p) {
      case 'faceFront':   // Snug telephoto front face portrait (like 11234_2.jpg!)
        this.state.isOrtho = false;
        this.camYaw = 0.0; this.camPitch = 0.04; this.camDist = 0.44 * sc; this.camTarget = [0.0, 0.468 * sc, 0.30 * sc]; break;
      case 'face34':      // Cute 3/4 face close-up (like 11216_2.jpg!)
        this.state.isOrtho = false;
        this.camYaw = 0.56; this.camPitch = 0.04; this.camDist = 0.48 * sc; this.camTarget = [0.0, 0.464 * sc, 0.29 * sc]; break;
      case 'faceSide':    // Clean side face profile showing forehead stop, eye socket, ears & snout!
        this.state.isOrtho = false;
        this.camYaw = Math.PI * 0.5; this.camPitch = 0.02; this.camDist = 0.50 * sc; this.camTarget = [0.0, 0.458 * sc, 0.28 * sc]; break;
      case 'leftOrtho':
        this.state.isOrtho = true;
        this.camYaw = Math.PI * 0.5; this.camPitch = 0.0; this.camDist = 1.60 * sc; this.camTarget = [0.0, 0.28 * sc, -0.09 * sc]; break;
      case 'rightOrtho':
        this.state.isOrtho = true;
        this.camYaw = -Math.PI * 0.5; this.camPitch = 0.0; this.camDist = 1.60 * sc; this.camTarget = [0.0, 0.28 * sc, -0.09 * sc]; break;
      case 'frontOrtho':
        this.state.isOrtho = true;
        this.camYaw = 0.0; this.camPitch = 0.0; this.camDist = 1.15 * sc; this.camTarget = [0.0, 0.29 * sc, 0.05 * sc]; break;
      case 'rearOrtho':
        this.state.isOrtho = true;
        this.camYaw = Math.PI; this.camPitch = 0.0; this.camDist = 1.15 * sc; this.camTarget = [0.0, 0.29 * sc, -0.15 * sc]; break;
      case 'frontLeft34':
        this.state.isOrtho = false;
        this.camYaw = 0.78; this.camPitch = 0.14; this.camDist = 1.54 * sc; this.camTarget = [0.0, 0.28 * sc, -0.04 * sc]; break;
      case 'rearLeft34':
        this.state.isOrtho = false;
        this.camYaw = 2.36; this.camPitch = 0.16; this.camDist = 1.56 * sc; this.camTarget = [0.0, 0.28 * sc, -0.12 * sc]; break;
      case 'hero':
        this.state.isOrtho = false;
        this.camYaw = 0.90; this.camPitch = 0.12; this.camDist = 1.52 * sc; this.camTarget = [0.0, 0.28 * sc, -0.05 * sc]; break;
    }
  }

  private getLighting(): { sunDir: Vec3; sunCol: Vec3; skyCol: Vec3; zenith: Vec3; horizon: Vec3; ground: Vec3; studioMode: number } {
    switch (this.state.timePreset) {
      case 'studioGrey':
        return { sunDir: normalize3(0.46, 0.72, 0.52), sunCol: [1.14, 1.09, 1.04], skyCol: [0.56, 0.59, 0.64], zenith: [0.85, 0.86, 0.88], horizon: [0.80, 0.82, 0.84], ground: [0.75, 0.77, 0.79], studioMode: 1.0 };
      case 'studioWhite':
        return { sunDir: normalize3(0.46, 0.72, 0.52), sunCol: [1.14, 1.10, 1.06], skyCol: [0.62, 0.65, 0.70], zenith: [0.96, 0.97, 0.98], horizon: [0.92, 0.93, 0.94], ground: [0.90, 0.91, 0.92], studioMode: 2.0 };
      case 'dawn':
        return { sunDir: normalize3(0.75, 0.34, 0.56), sunCol: [1.18, 0.84, 0.62], skyCol: [0.46, 0.52, 0.68], zenith: [0.16, 0.24, 0.42], horizon: [0.76, 0.52, 0.42], ground: [0.14, 0.17, 0.12], studioMode: 0.0 };
      case 'noon':
        return { sunDir: normalize3(0.36, 0.88, 0.30), sunCol: [1.12, 1.08, 1.02], skyCol: [0.52, 0.68, 0.92], zenith: [0.20, 0.44, 0.78], horizon: [0.64, 0.78, 0.92], ground: [0.18, 0.24, 0.13], studioMode: 0.0 };
      case 'dusk':
        return { sunDir: normalize3(-0.74, 0.30, 0.60), sunCol: [1.15, 0.70, 0.46], skyCol: [0.36, 0.40, 0.62], zenith: [0.10, 0.14, 0.30], horizon: [0.64, 0.38, 0.32], ground: [0.10, 0.12, 0.10], studioMode: 0.0 };
      default:
        return { sunDir: normalize3(0.68, 0.46, 0.56), sunCol: [1.24, 0.96, 0.68], skyCol: [0.48, 0.60, 0.78], zenith: [0.18, 0.32, 0.56], horizon: [0.78, 0.62, 0.44], ground: [0.18, 0.21, 0.11], studioMode: 0.0 };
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    const gl = this.gl;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.80, 0.82, 0.84, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const dna = deriveAdultRedFoxDNA(this.state.seed);
    const sc = dna.bodyScale;
    const target = this.camTarget;
    const cosP = Math.cos(this.camPitch);
    const eye: Vec3 = [
      target[0] + Math.sin(this.camYaw) * cosP * this.camDist,
      Math.max(0.03, target[1] + Math.sin(this.camPitch) * this.camDist),
      target[2] + Math.cos(this.camYaw) * cosP * this.camDist,
    ];

    // Natural telephoto portrait FOV (0.58 rad) on face close-ups so face fills portrait mobile screens with zero wide-angle distortion!
    const isFaceView = (this.state.camPreset === 'faceFront' || this.state.camPreset === 'face34' || this.state.camPreset === 'faceSide');
    const fovY = isFaceView ? 0.56 : 0.72;
    const aspect = w / h;
    const halfH = this.camDist * Math.tan(fovY * 0.5);
    const minHalfW = this.state.isOrtho ? 0.64 * sc : 0.0;
    const effHalfH = (aspect < 1.0 && halfH * aspect < minHalfW) ? (minHalfW / aspect) : halfH;
    const proj = this.state.isOrtho
      ? orthoMat(effHalfH * aspect, effHalfH, 0.03, 40.0)
      : perspectiveMat(fovY, aspect, 0.03, 40.0);
    const vp = mulMat4(proj, lookAtMat(eye, target));

    const asciiScaleMul = this.state.asciiMode === 'ultra' ? 0.86 : (this.state.asciiMode === 'cinema' ? 1.18 : 1.0);
    const projScale = (h * 0.5 / Math.tan(fovY * 0.5)) * asciiScaleMul;
    const orthoDist = effHalfH / Math.tan(fovY * 0.5);

    const { sunDir, sunCol, skyCol, zenith, horizon, ground, studioMode } = this.getLighting();

    // 1. Background
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.skyProg);
    gl.bindVertexArray(this.emptyVao);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyZenith'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyHorizon'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uGroundCol'), ground);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStudioMode'), studioMode);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. Ground shadow
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shadowProg, 'uViewProj'), false, vp);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uHalfExtent'), 0.95 * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawFL'), -0.038 * sc, (0.165 + 0.022 + dna.fStrideL) * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawFR'),  0.038 * sc, (0.165 + 0.022 + dna.fStrideR) * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawBL'), -0.044 * sc, (-0.205 - 0.036 + dna.bStrideL) * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uPawBR'),  0.044 * sc, (-0.205 - 0.036 + dna.bStrideR) * sc);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uStudioMode'), studioMode);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
    gl.depthMask(true);

    // 3. Draw Still Adult Red Fox Pure 3D ASCII Point Cloud
    gl.useProgram(this.foxProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.foxProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.foxProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uIsOrtho'), this.state.isOrtho ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.foxProg, 'uOrthoDist'), orthoDist);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.foxProg, 'uSkyCol'), skyCol);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.state.pointCount);
    gl.bindVertexArray(null);

    this.frameCount++;
    if (nowMs - this.lastFpsMs >= 500) {
      this.state.fps = Math.round((this.frameCount * 1000) / (nowMs - this.lastFpsMs));
      this.frameCount = 0;
      this.lastFpsMs = nowMs;
      this.emitState();
    }
  }
}
