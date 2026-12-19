// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v19 Dense Surface-Projected Fawn Spots + Straight Grazing Herd Hind + 3D Grass-Pulling Animation
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.38 m crown, Hind ~1.09 m, Fawn ~0.75 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz (exact analytical smooth-SDF surface normals!)
//   loc 2: aColor (vec3) -> r, g, b (linear space calibrated for pow(1/2.2) gamma + analytical 2-tap SDF crease AO!)
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Watertight SDF Torso, Withers, Archetype-Specific Barrel/Trim Chest, Flank Tuck-Up,
//                                 Balanced Fusiform Croup, Heart-Shaped Golden-Cream Rump Mirror & Snug Fluffy Tail
//                             1 = Seamless SDF Archetype-Specific Neck (Thick Shaggy Stag Pillar / Long Slender Swan-Neck Hind /
//                                 Delicate Fawn Neck), Compact Noble Cervid Skull, Sculpted Brow Shelves, Deep-Set Liquid Almond
//                                 Eyes + Tear Glands, Broad Forward-Cupped Leaf Tulip Ears, Fleshy Tapered Muzzle & 12-Pt Antlers
//                             2 = Front-Left Athletic Leg (Shoulder -> Knee -> Slender Cannon -> Fetlock -> Cloven Hoof at y = 0)
//                             3 = Front-Right Athletic Leg + Sleek Wedge Cloven Hoof (y = 0)
//                             4 = Back-Left Muscular Thigh -> Clean Angled Hock -> Slender Cannon -> Fetlock -> Cloven Hoof (y = 0)
//                             5 = Back-Right Muscular Thigh -> Clean Angled Hock -> Slender Cannon -> Fetlock -> Cloven Hoof (y = 0)
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / fur flow), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-chestnut coat (shifts smoothly to cool grey-brown in Winter!)
//                           0.36..0.54 = sculpted shaggy dark smoky-brown stag rutting mane & dark chocolate lower legs
//                           0.56..0.76 = golden-cream rump mirror, inner ear hair, fawn spots, compact chin & antlers
//                           0.86..1.00 = deep-set liquid espresso-black almond eyes, wet black rhinarium & glossy hooves
//
// v6 Nature-Calibrated Anatomy & Proportion Overhaul (audited 1:1 against video_1.mp4 + 10964_2..10973_2.jpg):
//   1. COMPACT NOBLE STAG FACE & REALISTIC MUZZLE/MOUTH (fixes v5's elongated face & white snout ring!):
//      * Shortens Stag head from 0.345 m -> 0.295 m with proud level head carriage (0.15 rad vs 0.26 rad), broader cranium,
//        sculpted supraorbital brow shelves, fuller masseter cheeks, sculpted upper/lower lip cleft, compact velvety black
//        rhinarium with twin nostril contour, natural taupe-brown fur up to the nose & compact cream chin strictly under lip.
//   2. BROAD NATURAL FORWARD-CUPPED LEAF TULIP EARS (fixes v5's thin twisted stick ears!):
//      * Full oval-leaf pinna width (~60% of ear length) with gentle concave cup opening forward-outward, feathered cream
//        inner hair & velvety dark outer margin — scaled specifically per archetype (Stag 17.5 cm, Hind 20.5 cm, Fawn 21.5 cm).
//   3. CONTINUOUS SCULPTED SHAGGY STAG MANE (eliminates v5's beaded polka-dot chest locks!):
//      * Sculpted directly into the continuous neck/brisket SDF with multi-frequency vertical shaggy fur ridges + rich
//        smoky-umber to frosted-taupe hair streaking + tight dark-blended lower brisket fringe (zero dangling dots!).
//   4. TRUE BIOLOGICAL ARCHETYPE PROPORTIONS (Stag vs. Sleek Long-Necked Hind vs. Spindly Long-Legged Baby Fawn!):
//      * Royal Stag: deep athletic chest (40% of shoulder H), proud withers, straight muscular dark legs & regal crown.
//      * Graceful Hind: trim slender torso (32% depth), long graceful legs (64% free leg H), long slender swan-like S-neck,
//        smooth fusiform dorsal contour (eliminating pear-shaped hips!), delicate doe skull & large cupped ears.
//      * Spotted Fawn: compact slim short torso (28% depth), long spindly calf legs (68% free leg H), short baby skull (0.225 m),
//        domed charcoal crown cap, huge liquid eyes, big ears & vivid ivory spot rows flanking the dark dorsal stripe.
//      * Natural Meadow Grazing Pose in Herd: long arched neck reaching grass level (y ~ 0.06 m) with splayed front legs.

import {
  DEER_FSM_GRAPH,
  DEER_STATE_LABELS,
  DEER_STATE_LIST,
  RedDeerFSM,
  solveGroundedPose,
  type DeerAnimState,
  type DeerRigLandmarks,
  type DeerTransitionEdge,
  type DeerTrigger,
} from './redDeerAnim';

export {
  DEER_FSM_GRAPH,
  DEER_STATE_LABELS,
  DEER_STATE_LIST,
  RedDeerFSM,
  type DeerAnimState,
  type DeerTransitionEdge,
  type DeerTrigger,
};

export type RedDeerView = 'stag' | 'hind' | 'fawn' | 'herd';
export type RedDeerBehavior = DeerAnimState | 'inspect';
export type RedDeerSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type RedDeerTimePreset = 'dawn' | 'noon' | 'golden' | 'dusk' | 'studio';
export type RedDeerCamPreset =
  | 'hero'
  | 'front'
  | 'side'
  | 'right'
  | 'rear'
  | 'rear34'
  | 'portrait'
  | 'frontHoof'
  | 'rearHoof'
  | 'dorsal';
export type RedDeerAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedDeerLabState {
  seed: number;
  view: RedDeerView;
  behavior: RedDeerBehavior;
  animState: DeerAnimState;
  autoMode: boolean;
  stillFreeze: boolean;
  lastTransition: string;
  availableTransitions: DeerTransitionEdge[];
  season: RedDeerSeason;
  timePreset: RedDeerTimePreset;
  camPreset: RedDeerCamPreset;
  asciiMode: RedDeerAsciiMode;
  pointCount: number;
  fps: number;
  dnaLabel: string;
}

export const RED_DEER_STRIDE = 15;
export const PURE_ASCII_GLYPHS = '@#WM%&H|*+~:INv^';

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

function safePow(x: number, e: number): number {
  return x > 0.0 ? Math.pow(x, e) : 0.0;
}

function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstepJS(e0: number, e1: number, x: number): number {
  const denom = e1 - e0;
  if (Math.abs(denom) < 1e-8) return x >= e1 ? 1.0 : 0.0;
  const t = clamp((x - e0) / denom, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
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

type Vec3 = [number, number, number];

function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

function scaleCol(a: Vec3, s: number): Vec3 {
  return [clamp(a[0] * s, 0.0, 1.0), clamp(a[1] * s, 0.0, 1.0), clamp(a[2] * s, 0.0, 1.0)];
}

function jitterCol(c: Vec3, rng: () => number, amp = 0.011): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
  ];
}

// Polynomial smooth minimum for ZBrush-like organic muscle & joint blending
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

// Smooth tapered elliptical capsule SDF between A (radius rA) and B (radius rB)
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

export interface GeneratedRedDeerCloud {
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

  build(shuffleSeed = 0): GeneratedRedDeerCloud {
    const data = new Float32Array(this.buf);
    const count = Math.floor(data.length / RED_DEER_STRIDE);
    // Deterministic Fisher-Yates shuffle for smooth far LOD & zero draw-order bias
    if (count > 1) {
      const rng = createRng((shuffleSeed ^ 0x9e3779b9) >>> 0);
      const tmp = new Float32Array(RED_DEER_STRIDE);
      for (let i = count - 1; i > 0; --i) {
        const j = Math.floor(rng() * (i + 1));
        if (i === j) continue;
        const oi = i * RED_DEER_STRIDE;
        const oj = j * RED_DEER_STRIDE;
        for (let k = 0; k < RED_DEER_STRIDE; ++k) {
          tmp[k] = data[oi + k];
          data[oi + k] = data[oj + k];
          data[oj + k] = tmp[k];
        }
      }
    }
    return { data, pointCount: count };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v6 — 10964_2..10973_2.jpg!)
// -----------------------------------------------------------------------------
const COL_COAT_DEEP: Vec3     = [0.112, 0.040, 0.015]; // Rich mahogany-umber dorsal spine & shoulder depth
const COL_COAT_RUSSET: Vec3   = [0.295, 0.098, 0.028]; // Deep reddish-chestnut Red Deer summer pelage (10965_2, 10972_2)
const COL_COAT_WARM: Vec3     = [0.435, 0.192, 0.060]; // Sunlit russet-ochre flank coat (10964_2, 10968_2)
const COL_COAT_HIND: Vec3     = [0.355, 0.168, 0.062]; // Warm tawny-chestnut hind & fawn coat (10969, 10971, 10968_2)
const COL_COAT_FAWN: Vec3     = [0.320, 0.155, 0.058]; // Rich warm tawny-russet fawn upper coat (10970)
const COL_MANE_ROOT: Vec3     = [0.044, 0.029, 0.020]; // Deep dark-umber rutting mane base (10964_2, 10973_2)
const COL_MANE_DARK: Vec3     = [0.092, 0.060, 0.040]; // Thick smoky-brown stag neck mane (10964_2, 10965_2, 10973_2)
const COL_MANE_TIP: Vec3      = [0.168, 0.122, 0.084]; // Subtle natural frosted-brown outer mane guard hairs (zero bright dots!)
const COL_BELLY_DARK: Vec3    = [0.028, 0.018, 0.013]; // Deep espresso-black stag brisket & belly underline (10973_2, 10964_2)
const COL_BELLY_CREAM: Vec3   = [0.540, 0.438, 0.312]; // Warm sandy-cream hind & fawn underbelly (10969, 10970)
const COL_LEG_STAG: Vec3      = [0.036, 0.024, 0.018]; // Dark chocolate-umber stag lower legs (10965_2, 10973_2, 10964_2)
const COL_LEG_HIND: Vec3      = [0.172, 0.114, 0.074]; // Slender warm taupe-brown hind legs (10969, 10971)
const COL_LEG_FAWN: Vec3      = [0.275, 0.188, 0.115]; // Soft warm sandy-taupe fawn legs (10970)
const COL_RUMP_CREAM: Vec3    = [0.720, 0.550, 0.355]; // Iconic warm golden-cream/ochre Red Deer rump mirror (10964_2, 10971)
const COL_RUMP_EDGE: Vec3     = [0.050, 0.028, 0.016]; // Soft dark-umber lateral hamstring border (10964_2, 10971)
const COL_FACE_DARK: Vec3     = [0.125, 0.078, 0.052]; // Rich mahogany-umber stag forehead & crown (10965_2, 10973_2)
const COL_FACE_BRIDGE: Vec3   = [0.215, 0.158, 0.118]; // Natural warm brownish-taupe cheeks & nasal bridge (10964_2, 10973_2)
const COL_MUZZLE_TAUPE: Vec3  = [0.285, 0.232, 0.186]; // Soft natural grey-brown upper muzzle (zero clown white ring!)
const COL_MUZZLE_CHIN: Vec3   = [0.600, 0.535, 0.445]; // Compact natural pale-cream lower chin pad (10964_2, 10973_2)
const COL_EYELID_BUFF: Vec3   = [0.395, 0.305, 0.222]; // Subtle warm buff eyelid contour framing dark almond eyes
const COL_EAR_INNER: Vec3     = [0.680, 0.595, 0.480]; // Feathered cream-buff inner tulip ear hair (10964_2, 10968_2, 10970)
const COL_EAR_BACK: Vec3      = [0.165, 0.104, 0.066]; // Velvety warm brown outer ear back
const COL_ANTLER_BASE: Vec3   = [0.078, 0.052, 0.034]; // Dark gnarled pearled coronet burr & beam base (10973_2, 10965_2)
const COL_ANTLER_MID: Vec3    = [0.235, 0.178, 0.125]; // Weathered natural dark bone-brown fluted beam (10964_2, 10965_2)
const COL_ANTLER_TIP: Vec3    = [0.915, 0.880, 0.790]; // Sharp polished ivory-white tine tips
const COL_FAWN_SPOT: Vec3     = [0.910, 0.848, 0.715]; // Crisp bright ivory-cream Spring fawn spots (10970)
const COL_FAWN_STRIPE: Vec3   = [0.038, 0.025, 0.017]; // Bold charcoal-black fawn crown cap & dorsal stripe (10970)
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & wet rhinarium

// -----------------------------------------------------------------------------
// SMOOTH HELICAL SPLINE TUBE (USED FOR ROYAL ANTLERS & SNUG FLUFFY TAIL)
// -----------------------------------------------------------------------------
function addSmoothOrganicSplineTube(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  radXCurve: number[],
  radZCurve: number[],
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (t: number, ca: number, sa: number) => { col: Vec3; sub: number; glyph: number },
  stepDist: number,
  ptSizeBase: number,
  seedTag: number,
  fluteAmp = 0.0,
  sharpTip = false
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const steps = Math.max(24, Math.round(totalLen / Math.max(0.0018, stepDist)));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  const initRef: Vec3 = Math.abs(t0[1]) < 0.86 ? [0, 1, 0] : [1, 0, 0];
  let uAxis = normalize3(
    t0[1] * initRef[2] - t0[2] * initRef[1],
    t0[2] * initRef[0] - t0[0] * initRef[2],
    t0[0] * initRef[1] - t0[1] * initRef[0]
  );

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(
      tan[1] * uAxis[2] - tan[2] * uAxis[1],
      tan[2] * uAxis[0] - tan[0] * uAxis[2],
      tan[0] * uAxis[1] - tan[1] * uAxis[0]
    );

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.78) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(9, Math.round(circum / Math.max(0.0022, stepDist * 1.02)));
    const rigP = mix(rigStart, rigEnd, t);
    const angOff = (is & 1) * (Math.PI / ringN);

    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.14;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tJit = clamp(t + (rng() - 0.5) * (0.65 / steps), 0.0, 1.0);
      const flute = fluteAmp > 0.0
        ? (1.0 + Math.sin(a * 7.0 + t * 15.0) * fluteAmp + (vnoise3(p[0] * 52, p[1] * 52, p[2] * 52) - 0.5) * fluteAmp * 1.3)
        : 1.0;

      const ox = uAxis[0] * (ca * rx * flute) + vAxis[0] * (sa * rz * flute);
      const oy = uAxis[1] * (ca * rx * flute) + vAxis[1] * (sa * rz * flute);
      const oz = uAxis[2] * (ca * rx * flute) + vAxis[2] * (sa * rz * flute);
      const nx = uAxis[0] * ca + vAxis[0] * sa;
      const ny = uAxis[1] * ca + vAxis[1] * sa;
      const nz = uAxis[2] * ca + vAxis[2] * sa;

      const st = colorFn(tJit, ca, sa);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const sz = ptSizeBase * mix(1.06, sharpTip ? 0.44 : 0.90, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, partKind, st.glyph, sz, rigP, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 1.0);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], partKind, st.glyph, ptSizeBase * 0.36, rigEnd, seedTag, st.sub);
    }
  }
}

// -----------------------------------------------------------------------------
// SLEEK TWIN-TOED WEDGE CLOVEN HOOF + SUBTLE REAR DEWCLAWS AT y = 0
// -----------------------------------------------------------------------------
function addClovenHoof(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3,
  yawRad: number,
  sc: number,
  hoofScale: number,
  partKind: number,
  seedTag: number
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const hs = sc * hoofScale;
  const toW = (dx: number, dy: number, dz: number): Vec3 => [
    footBase[0] + (dx * cy + dz * sy) * hs,
    footBase[1] + dy * hs,
    footBase[2] + (-dx * sy + dz * cy) * hs,
  ];
  const nW = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy, ny, -nx * sy + nz * cy,
  ];
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 9; ++iy) {
      const fy = iy / 9;
      const toeZLen = mix(0.056, 0.032, fy);
      const toeXWid = mix(0.015, 0.013, fy);
      const zOff = mix(0.016, -0.004, fy);
      const xCenter = toeSide * mix(0.010, 0.0088, fy);
      for (let k = 0; k < 14; ++k) {
        const a = (k / 14) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const flatInner = (ca * toeSide < 0) ? 0.65 : 1.0;
        const frontPoint = sa > 0 ? mix(1.0, 0.68, sa) : 1.0;
        const dx = xCenter + ca * toeXWid * 0.55 * flatInner * frontPoint;
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.052;
        const col = jitterCol(COL_HOOF_BLACK, rng, 0.005);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, 0.30, sa);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0102 * hs, 1.0, seedTag, 0.96);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(xCenter + sx * 0.004, 0.001, zOff + sz * 0.0095);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.014, 0.013, 0.015, partKind, 0, 0.0102 * hs, 1.0, seedTag, 0.94);
          }
        }
      }
    }
    // Subtle dark rear dewclaws just behind the fetlock/pastern
    for (let id = 0; id < 6; ++id) {
      const f = id / 5;
      const [px, py, pz] = toW(toeSide * 0.0115, 0.092 - f * 0.018, -0.024 - f * 0.010);
      const [nx, ny, nz] = nW(toeSide * 0.4, -0.2, -0.9);
      b.push(px, py, pz, nx, ny, nz, 0.018, 0.016, 0.018, partKind, 0, 0.0090 * hs, 0.95, seedTag, 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. WIDE SWEEPING CHALICE 12-POINT ROYAL STAG ANTLERS (WITH ORGANIC SEED VARIATION!)
//    Matched 1:1 to 10964_2, 10965_2, 10968_2, 10971, 10972_2, 10973_2.jpg
// -----------------------------------------------------------------------------
function addRoyalAntlerRack(
  b: PointCloudBuilder,
  rng: () => number,
  pedicleBase: Vec3,
  xfHead: (hx: number, hy: number, hz: number) => Vec3,
  sc: number,
  seedTag: number,
  detailMul: number
): void {
  const antlerColor = (t: number, ca: number): { col: Vec3; sub: number; glyph: number } => {
    const flute = Math.sin(ca * 7.0 + t * 15.0) * 0.065;
    const tipT = smoothstepJS(0.75, 0.97, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.06, 0.58, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0046 / Math.max(0.65, detailMul)) * sc;
  const ptScale = (1.0 / Math.sqrt(Math.max(0.62, detailMul))) * sc;
  const rackSpread = 0.96 + rng() * 0.10;
  const rackHeight = 0.96 + rng() * 0.10;

  for (const side of [-1, 1]) {
    const asymW = rackSpread * (0.97 + rng() * 0.06);
    const asymH = rackHeight * (0.97 + rng() * 0.06);
    const asymZ = (rng() - 0.5) * 0.024;

    const p0: Vec3 = [pedicleBase[0] + side * 0.044, pedicleBase[1] + 0.046, pedicleBase[2] - 0.004];
    const p1: Vec3 = [pedicleBase[0] + side * 0.178 * asymW, pedicleBase[1] + 0.118 * asymH, pedicleBase[2] - 0.072 + asymZ];
    const p2: Vec3 = [pedicleBase[0] + side * 0.350 * asymW, pedicleBase[1] + 0.248 * asymH, pedicleBase[2] - 0.175 + asymZ];
    const p3: Vec3 = [pedicleBase[0] + side * 0.458 * asymW, pedicleBase[1] + 0.430 * asymH, pedicleBase[2] - 0.222 + asymZ];
    const p4: Vec3 = [pedicleBase[0] + side * 0.424 * asymW, pedicleBase[1] + 0.568 * asymH, pedicleBase[2] - 0.168 + asymZ];

    // Thick gnarled pearled coronet burr seated directly on the skull's hairy frontal pedicle
    for (let ring = 0; ring < 2; ++ring) {
      const yOff = ring * 0.009;
      for (let k = 0; k < 38; ++k) {
        const a = (k / 38) * Math.PI * 2.0 + ring * 0.08;
        const rad = (0.028 - ring * 0.0025) + (k % 2 === 0 ? 0.005 : 0.0);
        const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + yOff, p0[2] + Math.sin(a) * rad);
        const col = jitterCol(COL_ANTLER_BASE, rng, 0.015);
        b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0120 * ptScale, 1.0, seedTag, 0.60);
      }
    }

    // Thick gnarled fluted main beam
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.0250 * sc, 0.0218 * sc, 0.0192 * sc, 0.0172 * sc, 0.0142 * sc],
      [0.0250 * sc, 0.0218 * sc, 0.0192 * sc, 0.0172 * sc, 0.0142 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.60, ca),
      stepA, 0.0126 * ptScale, seedTag, 0.10, false
    );

    // 1. BROW TINE: sweeps forward over the brow & hooks sharply upward
    const browPts: Vec3[] = [
      [p0[0] + side * 0.020, p0[1] + 0.020, p0[2] - 0.004],
      [p0[0] + side * 0.070 * asymW, p0[1] + 0.044, p0[2] + 0.130],
      [p0[0] + side * 0.060 * asymW, p0[1] + 0.186 * asymH, p0[2] + 0.208],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.0148 * sc, 0.0094 * sc, 0.0018 * sc],
      [0.0148 * sc, 0.0094 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0105 * ptScale, seedTag, 0.05, true
    );

    // 2. BEZ TINE: rises forward-outward above the brow tine
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.072 * asymW, p1[1] + 0.088 * asymH, p1[2] + 0.095],
      [p1[0] + side * 0.094 * asymW, p1[1] + 0.240 * asymH, p1[2] + 0.145],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.0140 * sc, 0.0088 * sc, 0.0018 * sc],
      [0.0140 * sc, 0.0088 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 3. TREZ TINE: graceful inward-forward sweep from mid-beam
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.014, p2[1] + 0.126 * asymH, p2[2] + 0.115],
      [p2[0] - side * 0.062, p2[1] + 0.272 * asymH, p2[2] + 0.165],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.0145 * sc, 0.0090 * sc, 0.0018 * sc],
      [0.0145 * sc, 0.0090 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 4-6. SWEEPING 3-POINT OPEN ROYAL CROWN CUP
    const crownSpecs: [Vec3, Vec3][] = [
      [[p4[0] - side * 0.076, p4[1] + 0.120 * asymH, p4[2] + 0.075], [p4[0] - side * 0.156, p4[1] + 0.242 * asymH, p4[2] + 0.104]],
      [[p4[0] + side * 0.016, p4[1] + 0.146 * asymH, p4[2] + 0.012], [p4[0] - side * 0.026, p4[1] + 0.292 * asymH, p4[2] + 0.036]],
      [[p4[0] + side * 0.066, p4[1] + 0.114 * asymH, p4[2] - 0.072], [p4[0] + side * 0.045, p4[1] + 0.230 * asymH, p4[2] - 0.120]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.0135 * sc, 0.0086 * sc, 0.0016 * sc],
        [0.0135 * sc, 0.0086 * sc, 0.0016 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0100 * ptScale, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. NATURE-CALIBRATED ARCHETYPE ANATOMY PROFILES (STAG / HIND / SPRING FAWN!)
//    Each archetype has true biological body-depth, leg-length, neck-curve, skull & ear geometry!
// -----------------------------------------------------------------------------
export type DeerArchetype = 'stag' | 'hind' | 'fawn';

interface ArchetypeSpec {
  sc: number;
  wMul: number;
  bodyZScale: number;
  // Torso vertical anatomy (true depth vs leg-length ratio!)
  withersY: number;
  ribsY: number;
  ribsRA: number;
  ribsRB: number;
  chestY: number;
  chestRx: number;
  chestRy: number;
  chestRz: number;
  bellyYFront: number;
  bellyYBack: number;
  bellyRA: number;
  bellyRB: number;
  croupY: number;
  croupRx: number;
  croupRy: number;
  buttX: number;
  buttY: number;
  buttRx: number;
  buttRy: number;
  // Neck pillar
  neckBaseY: number;
  neckBaseZOff: number;
  rNeckBase: number;
  rNeckMid: number;
  rNeckTop: number;
  // Head & facial structure
  headLen: number;
  headPitchAlert: number;
  cranRx: number;
  cranRy: number;
  cranRz: number;
  jawRx: number;
  jawRy: number;
  jawY: number;
  muzMidR: number;
  muzTipR: number;
  muzXSq: number;
  browX: number;
  browY: number;
  eyeR: number;
  eyeY: number;
  eyeZFrac: number;
  // Broad cupped tulip ears
  earLen: number;
  earMaxW: number;
  earRootX: number;
  earRootY: number;
  earDirY: number;
  // Legs & hooves
  fShldX: number;
  fFootX: number;
  bHipX: number;
  bFootX: number;
  shldRA: number;
  shldRB: number;
  fArmRB: number;
  fCannRA: number;
  fCannRB: number;
  haunchRA: number;
  haunchRB: number;
  gaskRB: number;
  bCannRA: number;
  bCannRB: number;
  hoofScale: number;
  bellyMinY: number;
}

function getArchetypeSpec(archetype: DeerArchetype): ArchetypeSpec {
  if (archetype === 'stag') {
    return {
      sc: 1.00,
      wMul: 1.00,
      bodyZScale: 1.00,
      // Heroic athletic Royal Stag: ~40% torso depth, ~58% free leg length (10964_2, 10965_2, 10973_2!)
      withersY: 1.068,
      ribsY: 1.024, ribsRA: 0.214, ribsRB: 0.198,
      chestY: 0.925, chestRx: 0.192, chestRy: 0.212, chestRz: 0.242,
      bellyYFront: 0.915, bellyYBack: 0.975, bellyRA: 0.192, bellyRB: 0.162,
      croupY: 1.030, croupRx: 0.178, croupRy: 0.188,
      buttX: 0.064, buttY: 0.950, buttRx: 0.132, buttRy: 0.184,
      neckBaseY: 0.985, neckBaseZOff: 0.04,
      rNeckBase: 0.192, rNeckMid: 0.142, rNeckTop: 0.090,
      // COMPACT noble stag head (0.295 m vs v5's 0.345 m — fixes elongated snout completely!)
      headLen: 0.295,
      headPitchAlert: 0.15,
      cranRx: 0.092, cranRy: 0.074, cranRz: 0.096,
      jawRx: 0.075, jawRy: 0.064, jawY: -0.046,
      muzMidR: 0.046, muzTipR: 0.0325, muzXSq: 0.95,
      browX: 0.062, browY: 0.035,
      eyeR: 0.0215, eyeY: 0.018, eyeZFrac: 0.28,
      // Broad cupped stag tulip ears (width = 62% of length!)
      earLen: 0.175, earMaxW: 0.108, earRootX: 0.066, earRootY: 0.044, earDirY: 0.44,
      // Strong athletic dark-chocolate stag legs
      fShldX: 0.146, fFootX: 0.118, bHipX: 0.150, bFootX: 0.122,
      shldRA: 0.108, shldRB: 0.058, fArmRB: 0.0265, fCannRA: 0.0215, fCannRB: 0.0175,
      haunchRA: 0.142, haunchRB: 0.094, gaskRB: 0.030, bCannRA: 0.0255, bCannRB: 0.0185,
      hoofScale: 1.00,
      bellyMinY: 0.68,
    };
  }
  if (archetype === 'hind') {
    return {
      sc: 0.90,
      wMul: 0.74,
      bodyZScale: 0.98,
      // Sleek graceful Red Deer Hind (10969, 10971, 10968_2): ~32% torso depth, ~64% long slender legs!
      withersY: 1.068,
      ribsY: 1.046, ribsRA: 0.176, ribsRB: 0.164,
      chestY: 0.965, chestRx: 0.142, chestRy: 0.166, chestRz: 0.220,
      bellyYFront: 0.968, bellyYBack: 1.015, bellyRA: 0.158, bellyRB: 0.136,
      croupY: 1.046, croupRx: 0.136, croupRy: 0.160,
      buttX: 0.044, buttY: 0.972, buttRx: 0.100, buttRy: 0.156,
      // Long slender graceful swan-like S-neck flowing seamlessly from withers & brisket!
      neckBaseY: 1.010, neckBaseZOff: 0.05,
      rNeckBase: 0.122, rNeckMid: 0.076, rNeckTop: 0.056,
      // Refined triangular doe skull (10968_2, 10969!)
      headLen: 0.285,
      headPitchAlert: 0.17,
      cranRx: 0.070, cranRy: 0.066, cranRz: 0.088,
      jawRx: 0.056, jawRy: 0.054, jawY: -0.040,
      muzMidR: 0.035, muzTipR: 0.025, muzXSq: 1.02,
      browX: 0.048, browY: 0.030,
      eyeR: 0.0225, eyeY: 0.016, eyeZFrac: 0.27,
      // Large expressive broad cupped hind ears (10968_2, 10969!)
      earLen: 0.205, earMaxW: 0.118, earRootX: 0.052, earRootY: 0.044, earDirY: 0.64,
      // Long super-slender athletic doe legs
      fShldX: 0.112, fFootX: 0.094, bHipX: 0.118, bFootX: 0.098,
      shldRA: 0.082, shldRB: 0.045, fArmRB: 0.022, fCannRA: 0.0178, fCannRB: 0.0145,
      haunchRA: 0.112, haunchRB: 0.074, gaskRB: 0.025, bCannRA: 0.0210, bCannRB: 0.0155,
      hoofScale: 0.88,
      bellyMinY: 0.74,
    };
  }
  // Spotted Spring Fawn (10970 + real standing calf proportions):
  // Compact slim short back (~28% depth) on LONG spindly stilt legs (~68% free leg H), short baby skull & big ears!
  return {
    sc: 0.62,
    wMul: 0.68,
    bodyZScale: 0.84,
    withersY: 1.062,
    ribsY: 1.048, ribsRA: 0.154, ribsRB: 0.144,
    chestY: 0.985, chestRx: 0.124, chestRy: 0.145, chestRz: 0.185,
    bellyYFront: 0.992, bellyYBack: 1.028, bellyRA: 0.138, bellyRB: 0.118,
    croupY: 1.046, croupRx: 0.120, croupRy: 0.140,
    buttX: 0.038, buttY: 0.985, buttRx: 0.088, buttRy: 0.136,
    // Slender upright delicate calf neck flowing cleanly from chest & shoulders
    neckBaseY: 1.015, neckBaseZOff: 0.04,
    rNeckBase: 0.104, rNeckMid: 0.066, rNeckTop: 0.052,
    // Short baby-proportioned fawn skull with domed forehead & cute short snout (10970!)
    headLen: 0.228,
    headPitchAlert: 0.18,
    cranRx: 0.070, cranRy: 0.070, cranRz: 0.084,
    jawRx: 0.054, jawRy: 0.050, jawY: -0.036,
    muzMidR: 0.034, muzTipR: 0.0235, muzXSq: 0.98,
    browX: 0.046, browY: 0.028,
    eyeR: 0.0250, eyeY: 0.016, eyeZFrac: 0.29,
    // Adorably oversized broad cupped fawn tulip ears (10970!)
    earLen: 0.215, earMaxW: 0.122, earRootX: 0.050, earRootY: 0.046, earDirY: 0.62,
    // Long delicate spindly stilt calf legs!
    fShldX: 0.102, fFootX: 0.088, bHipX: 0.106, bFootX: 0.092,
    shldRA: 0.072, shldRB: 0.040, fArmRB: 0.020, fCannRA: 0.0165, fCannRB: 0.0135,
    haunchRA: 0.098, haunchRB: 0.066, gaskRB: 0.023, bCannRA: 0.0195, bCannRB: 0.0145,
    hoofScale: 0.84,
    bellyMinY: 0.78,
  };
}

function getPollPos(archetype: DeerArchetype, grazingPose: boolean): Vec3 {
  if (grazingPose) return [0.0, 0.28, 1.08]; // Deep natural meadow-grass grazing reach (10969, 10971!)
  if (archetype === 'stag') return [0.0, 1.54, 0.74];
  if (archetype === 'hind') return [0.0, 1.56, 0.78]; // High graceful slender swan-like Hind neck!
  return [0.0, 1.48, 0.67]; // Tall delicate baby Fawn neck!
}

function getNeckMid(archetype: DeerArchetype, grazingPose: boolean): Vec3 {
  if (grazingPose) return [0.0, 0.66, 0.76];
  if (archetype === 'stag') return [0.0, 1.24, 0.59];
  if (archetype === 'hind') return [0.0, 1.26, 0.61];
  return [0.0, 1.22, 0.53];
}

export function appendRedDeer(
  b: PointCloudBuilder,
  seed: number,
  archetype: DeerArchetype,
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const isStag = archetype === 'stag';
  const isFawn = archetype === 'fawn';
  const sp = getArchetypeSpec(archetype);
  const rng = createRng(seed ^ (isStag ? 0x51a7c2e3 : (isFawn ? 0x72f9a31b : 0x3e84b9d1)));

  const sc = sp.sc;
  const wMul = sp.wMul;
  const bodyZScale = sp.bodyZScale;
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);

  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // =========================================================================
  // ANATOMICAL SKELETON LANDMARKS (CALIBRATED 1:1 TO 10964_2..10973_2.jpg!)
  // =========================================================================
  const pollPos: Vec3 = getPollPos(archetype, grazingPose);
  const neckMid: Vec3 = getNeckMid(archetype, grazingPose);
  const headPitch = grazingPose ? 1.32 : sp.headPitchAlert;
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
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp,
  ];

  // Compact sculpted cervid skull landmarks
  const hLen = sp.headLen;
  const pCranium = headToLocal(0.0,  0.015, 0.008);
  const pJaw     = headToLocal(0.0, sp.jawY, 0.032);
  const pBridge  = headToLocal(0.0, -0.002, hLen * 0.48);
  const pNose    = headToLocal(0.0, -0.012, hLen * 0.88);
  const pLipLow  = headToLocal(0.0, -0.030, hLen * 0.82); // Sculpted fleshy lower jaw & chin!
  const pBrowL   = headToLocal(-sp.browX, sp.browY, hLen * 0.25);
  const pCheekL  = headToLocal(-(sp.cranRx * 0.78), -0.006, hLen * 0.26); // Zygomatic cheekbone arch below eye!
  const pPedL    = headToLocal(-0.044, 0.064, -0.012);

  const bzOff = -0.43 * bodyZScale;
  const fzOff =  0.34 * bodyZScale;
  const fShldX = sp.fShldX, fFootX = sp.fFootX;
  const bHipX  = sp.bHipX,  bFootX = sp.bFootX;
  const fKneeX = mix(fShldX, fFootX, 0.50);
  const bHockX = mix(bHipX, bFootX, 0.56);
  // Natural wider stance stride (especially grazing Hind who splays front legs slightly to reach grass!)
  const fStrideMag = grazingPose ? 0.085 : 0.042;
  const bStrideMag = grazingPose ? 0.055 : 0.042;

  // Exact Lipschitz-safe region AABB bounds (skips distant SDF regions with zero error -> fast build!)
  const boxDist = (
    px: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const qx = px < x0 ? x0 - px : (px > x1 ? px - x1 : 0.0);
    const qy = py < y0 ? y0 - py : (py > y1 ? py - y1 : 0.0);
    const qz = pz < z0 ? z0 - pz : (pz > z1 ? pz - z1 : 0.0);
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };

  const neckX1 = Math.max(sp.rNeckBase, isStag ? 0.165 : 0.115) + 0.03;
  const neckY0 = Math.min(sp.neckBaseY - sp.rNeckBase, isStag ? 0.67 : 0.85, neckMid[1] - sp.rNeckMid, pollPos[1] - 0.025 - sp.rNeckTop) - 0.03;
  const neckY1 = Math.max(sp.neckBaseY + sp.rNeckBase, neckMid[1] + 0.15 + 0.08, pollPos[1] - 0.025 + sp.rNeckTop) + 0.03;
  const neckZ0 = Math.min(fzOff + sp.neckBaseZOff - sp.rNeckBase, neckMid[2] - sp.rNeckMid, pollPos[2] - 0.022 - sp.rNeckTop) - 0.03;
  const neckZ1 = Math.max(fzOff + 0.17 + 0.16, neckMid[2] + 0.11 + 0.085, pollPos[2] - 0.022 + sp.rNeckTop) + 0.03;

  const headX1 = Math.max(sp.cranRx, sp.browX + 0.025, Math.abs(pPedL[0]) + 0.028) + 0.03;
  const headY0 = Math.min(pCranium[1] - sp.cranRy, pJaw[1] - sp.jawRy, pBridge[1] - sp.muzMidR, pNose[1] - sp.muzTipR, pLipLow[1] - 0.028) - 0.03;
  const headY1 = Math.max(pCranium[1] + sp.cranRy, pBrowL[1] + 0.020, pPedL[1] + 0.030, pNose[1] + sp.muzTipR) + 0.03;
  const headZ0 = Math.min(pCranium[2] - sp.cranRz, pJaw[2] - 0.084, pPedL[2] - 0.026, pNose[2] - sp.muzTipR) - 0.03;
  const headZ1 = Math.max(pCranium[2] + sp.cranRz, pBridge[2] + sp.muzMidR, pNose[2] + sp.muzTipR + 0.01) + 0.03;

  const bodyX1 = Math.max(sp.ribsRA, sp.chestRx, sp.croupRx, sp.buttX + sp.buttRx) + 0.03;
  const bodyY0 = Math.min(sp.chestY - sp.chestRy, sp.bellyYFront - sp.bellyRA, sp.buttY - sp.buttRy) - 0.03;
  const bodyY1 = Math.max(sp.withersY + sp.ribsRA, sp.ribsY + sp.ribsRA, sp.croupY + sp.croupRy) + 0.03;
  const bodyZ0 = bzOff - 0.285;
  const bodyZ1 = fzOff + 0.30;

  const frontX1 = fShldX * 0.96 + sp.shldRA + 0.03;
  const frontY0 = 0.02;
  const frontY1 = 1.00 + sp.shldRA + 0.03;
  const frontZ0 = fzOff - 0.12 - fStrideMag;
  const frontZ1 = fzOff + 0.14 + fStrideMag;

  const backX1 = bHipX * 0.94 + sp.haunchRA + 0.03;
  const backY0 = 0.02;
  const backY1 = 1.02 + sp.haunchRA + 0.03;
  const backZ0 = bzOff - 0.27 - bStrideMag;
  const backZ1 = bzOff + 0.24 + bStrideMag;

  const evalDeerSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, bodyX1, bodyY0, bodyY1, bodyZ0, bodyZ1);
    const lbNeck  = boxDist(ax, py, pz, 0.0, neckX1, neckY0, neckY1, neckZ0, neckZ1);
    const lbHead  = boxDist(ax, py, pz, 0.0, headX1, headY0, headY1, headZ0, headZ1);
    const lbFront = boxDist(ax, py, pz, 0.0, frontX1, frontY0, frontY1, frontZ0, frontZ1);
    const lbBack  = boxDist(ax, py, pz, 0.0, backX1, backY0, backY1, backZ0, backZ1);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. ARCHETYPE-CALIBRATED TORSO (Heroic Stag / Trim Sleek Hind / Slim Short-Backed Fawn — smooth fusiform dorsal line!)
    if (lbBody <= lbMin + 0.22) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, sp.withersY, fzOff - 0.02, sp.chestRx * 0.94, sp.ribsRA * 0.96, 0.235 * bodyZScale);
      const ribXSq   = isStag ? 1.15 : 1.18;
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, sp.ribsY, fzOff, 0.0, sp.ribsY, bzOff + 0.04, sp.ribsRA, sp.ribsRB, ribXSq);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, sp.chestY, fzOff + 0.03, sp.chestRx, sp.chestRy, sp.chestRz * bodyZScale);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, sp.bellyYFront, fzOff, 0.0, sp.bellyYBack, bzOff + 0.16, sp.bellyRA, sp.bellyRB, isStag ? 1.16 : 1.20);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, sp.croupY, bzOff - 0.02, sp.croupRx, sp.croupRy, 0.225 * bodyZScale);
      const dButtock = sdEllipsoid(ax, py, pz, sp.buttX, sp.buttY, bzOff - 0.06, sp.buttRx, sp.buttRy, 0.195 * bodyZScale);

      let dBody = smin(dWithers, dRibs, 0.11);
      dBody = smin(dBody, dChest, 0.10);
      dBody = smin(dBody, dBelly, 0.095);
      dBody = smin(dBody, dCroup, 0.105);
      dBody = smin(dBody, dButtock, 0.085);
      d = dBody;
    }

    // 2. ARCHETYPE-CALIBRATED NECK & CONTINUOUS SCULPTED SHAGGY STAG MANE!
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.12) {
      const neckXSq = isStag ? 1.18 : 1.24;
      const dNeckLo = sdTaperedCapsule(px, py, pz, 0.0, sp.neckBaseY, fzOff + sp.neckBaseZOff, neckMid[0], neckMid[1], neckMid[2], sp.rNeckBase, sp.rNeckMid, neckXSq);
      const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.024, pollPos[2] - 0.020, sp.rNeckMid, sp.rNeckTop, neckXSq);
      let dNeck = smin(dNeckLo, dNeckHi, 0.08);
      if (isStag) {
        // Thick shaggy rutting mane keel sculpted CONTINUOUSLY into the SDF with organic vertical fur locks!
        const dMane = sdTaperedCapsule(px, py, pz, 0.0, 0.84, fzOff + 0.16, neckMid[0], neckMid[1] + 0.15, neckMid[2] + 0.095, 0.150, 0.078, 1.22);
        dNeck = smin(dNeck, dMane, 0.075);
        // Sculpted continuous multi-scale shaggy fur ridges on front/side mane (zero detached beads!)
        if (pz > fzOff + 0.05 && py > 0.68 && py < 1.46 && dNeck < 0.035 && dNeck > -0.045) {
          const maneFade = smoothstepJS(fzOff + 0.05, fzOff + 0.24, pz)
                         * smoothstepJS(0.68, 0.82, py)
                         * (1.0 - smoothstepJS(1.32, 1.46, py));
          const shaggyRidges = (vnoise3(px * 26.0, py * 11.0, pz * 24.0) - 0.42) * 0.019
                             + (vnoise3(px * 48.0, py * 20.0, pz * 48.0) - 0.50) * 0.008;
          dNeck -= shaggyRidges * maneFade;
        }
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, isStag ? 0.105 : 0.085);
    }

    // 3. COMPACT SCULPTED NOBLE CERVID SKULL (broad brow + cheek arches + crisp masseter jaw + realistic tapered muzzle & chin!)
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], sp.cranRx, sp.cranRy, sp.cranRz);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], sp.jawRx, sp.jawRy, 0.082);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.005, pCranium[2] + 0.018, pBridge[0], pBridge[1], pBridge[2], sp.cranRx * 0.72, sp.muzMidR, 1.12);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], sp.muzMidR * 0.96, sp.muzTipR, sp.muzXSq);
      // Fleshy sculpted lower jaw & chin meeting cleanly below the upper lip (creates natural deer mouth profile!)
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.008, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], sp.jawRx * 0.74, sp.muzTipR * 0.76, 1.08);
      // Supraorbital brow shelves & zygomatic cheekbone arches (classic wide noble Red Deer face!)
      const dBrow  = sdEllipsoid(ax, py, pz, Math.abs(pBrowL[0]), pBrowL[1], pBrowL[2], 0.025, 0.016, 0.034);
      const dCheek = sdEllipsoid(ax, py, pz, Math.abs(pCheekL[0]), pCheekL[1], pCheekL[2], 0.024, 0.022, 0.036);

      let dHead = smin(dCran, dJaw, 0.038);
      dHead = smin(dHead, dMuz1, 0.034);
      dHead = smin(dHead, dMuz2, 0.028);
      dHead = smin(dHead, dJawLn, 0.026);
      dHead = smin(dHead, dBrow, 0.024);
      dHead = smin(dHead, dCheek, 0.024);
      if (isStag) {
        // Hairy frontal skull pedicles anchoring the antler coronet burrs seamlessly
        const dPed = sdEllipsoid(ax, py, pz, Math.abs(pPedL[0]), pPedL[1], pPedL[2], 0.026, 0.028, 0.026);
        dHead = smin(dHead, dPed, 0.020);
      }
      d = d > 1e8 ? dHead : smin(d, dHead, isStag ? 0.050 : 0.038);
    }

    // 4. LONG SLENDER ATHLETIC FRONT LEGS (distinct Stag / slender Hind / spindly Fawn!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.09) {
      const fStride = px < 0 ? fStrideMag : -fStrideMag;
      const dShld  = sdTaperedCapsule(ax, py, pz, fShldX * 0.90, 0.99, fzOff, fShldX * 0.96, 0.69, fzOff + 0.025 + fStride * 0.25, sp.shldRA, sp.shldRB, 1.24);
      const dFArm  = sdTaperedCapsule(ax, py, pz, fShldX * 0.96, 0.69, fzOff + 0.025 + fStride * 0.25, fKneeX, 0.44, fzOff + 0.04 + fStride * 0.65, sp.shldRB * 0.96, sp.fArmRB, 1.15);
      const dFKnee = sdEllipsoid(ax, py, pz, fKneeX, 0.44, fzOff + 0.044 + fStride * 0.65, sp.fArmRB * 0.92, 0.030, sp.fArmRB * 1.04);
      const dFCann = sdTaperedCapsule(ax, py, pz, fKneeX, 0.44, fzOff + 0.04 + fStride * 0.65, fFootX, 0.135, fzOff + 0.032 + fStride * 0.86, sp.fCannRA, sp.fCannRB, 1.15);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.135, fzOff + 0.028 + fStride * 0.86, sp.fCannRB * 1.08, 0.021, sp.fCannRB * 1.22);
      const dFPast = sdTaperedCapsule(ax, py, pz, fFootX, 0.135, fzOff + 0.032 + fStride * 0.86, fFootX, 0.046, fzOff + 0.068 + fStride, sp.fCannRB * 1.05, sp.fCannRB * 1.12, 1.08);
      let dFront = smin(dShld, dFArm, 0.038);
      dFront = smin(dFront, dFKnee, 0.015);
      dFront = smin(dFront, dFCann, 0.020);
      dFront = smin(dFront, dFFet, 0.013);
      dFront = smin(dFront, dFPast, 0.015);
      d = d > 1e8 ? dFront : smin(d, dFront, isStag ? 0.078 : 0.064);
    }

    // 5. ATHLETIC HINDQUARTERS & HIND LEGS (muscular thigh -> clean stifle -> crisp calcaneal hock -> slender cannon!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.10) {
      const bStride = px < 0 ? -bStrideMag : bStrideMag;
      const dHaunch = sdTaperedCapsule(ax, py, pz, bHipX * 0.86, 1.01, bzOff, bHipX * 0.94, 0.74, bzOff - 0.015 + bStride * 0.20, sp.haunchRA, sp.haunchRB, 1.22);
      const dStifle = sdEllipsoid(ax, py, pz, bHipX * 0.82, 0.80, bzOff + 0.095, sp.haunchRB * 0.88, 0.102, 0.118);
      const dGaskin = sdTaperedCapsule(ax, py, pz, bHipX * 0.94, 0.74, bzOff - 0.015 + bStride * 0.20, bHockX, 0.465, bzOff - 0.165 + bStride * 0.55, sp.haunchRB * 0.84, sp.gaskRB, 1.24);
      const dBHock  = sdEllipsoid(ax, py, pz, bHockX, 0.47, bzOff - 0.175 + bStride * 0.55, sp.gaskRB * 0.78, 0.034, sp.gaskRB * 1.15);
      const dBCann  = sdTaperedCapsule(ax, py, pz, bHockX, 0.465, bzOff - 0.165 + bStride * 0.55, bFootX, 0.135, bzOff - 0.082 + bStride * 0.86, sp.bCannRA, sp.bCannRB, 1.16);
      const dBFet   = sdEllipsoid(ax, py, pz, bFootX, 0.135, bzOff - 0.088 + bStride * 0.86, sp.bCannRB * 1.08, 0.021, sp.bCannRB * 1.22);
      const dBPast  = sdTaperedCapsule(ax, py, pz, bFootX, 0.135, bzOff - 0.082 + bStride * 0.86, bFootX, 0.046, bzOff - 0.044 + bStride, sp.bCannRB * 1.05, sp.bCannRB * 1.12, 1.08);
      let dBack = smin(dHaunch, dStifle, 0.058);
      dBack = smin(dBack, dGaskin, 0.048);
      dBack = smin(dBack, dBHock, 0.016);
      dBack = smin(dBack, dBCann, 0.022);
      dBack = smin(dBack, dBFet, 0.013);
      dBack = smin(dBack, dBPast, 0.015);
      d = d > 1e8 ? dBack : smin(d, dBack, isStag ? 0.086 : 0.072);
    }

    return d;
  };

  // True Unnormalized 4-Tap Tetrahedron Gradient (exact Newton step length on squashed ellipsoids!)
  const evalDeerGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0024;
    const f1 = evalDeerSDF(x + e, y - e, z - e);
    const f2 = evalDeerSDF(x - e, y - e, z + e);
    const f3 = evalDeerSDF(x - e, y + e, z - e);
    const f4 = evalDeerSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  // Classify skeletal partKind & smooth rigParam for shader animation
  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const inNeckOrHead = isHead || (z > fzOff + 0.09 && y > 0.80) || (grazingPose && z > fzOff + 0.16);
    if (inNeckOrHead) {
      if (isHead) return [1, 1.0];
      const neckDist = Math.hypot(y - sp.neckBaseY, z - (fzOff + sp.neckBaseZOff));
      return [1, clamp(smoothstepJS(0.05, 0.56, neckDist) * 0.88, 0.0, 0.88)];
    }
    if (y < 0.86 && z > 0.05) {
      return [x < 0 ? 2 : 3, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    if (y < 0.86 && z < -0.12) {
      return [x < 0 ? 4 : 5, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL SURFACE-VOXEL EXTRACTOR (100% WATERTIGHT — ZERO HOLES!)
  // =========================================================================
  const xMin = -0.32, xMax = 0.32;
  const yMin =  0.04, yMax = grazingPose ? 1.32 : 1.72;
  const zMin = bzOff - 0.36, zMax = grazingPose ? 1.44 : 1.24;
  const B = 0.064;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 5 : 4; // 12.8 mm solo / 16.0 mm herd
  const subLeg  = isSolo ? 7 : 5; //  9.1 mm solo / 12.8 mm herd
  const subHead = isSolo ? 8 : 6; //  8.0 mm solo / 10.7 mm herd

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B;
    const cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B;
      const cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B;
        const cz = z0 + B * 0.5;

        const dBlock = evalDeerSDF(cx, cy0, cz);
        // Warm recessed inner backup shell (prevents any grazing-angle sky-bleed with zero dark smudges!)
        if (dBlock < -0.032 && dBlock > -0.076 && cy0 > 0.66) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = isStag && cz > fzOff + 0.08 ? COL_MANE_DARK : (cz < bzOff - 0.10 ? COL_RUMP_CREAM : (isFawn ? COL_COAT_FAWN : COL_COAT_RUSSET));
          const shaded = scaleCol(inCol, 0.52);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.040 * sc, rp, seedTag, 0.20);
        }

        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.20 && cy0 > (grazingPose ? 0.01 : 1.14));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.78);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;

              const d0 = evalDeerSDF(vx, vy, vz);
              if (Math.abs(d0) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalDeerSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalDeerGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx;
                y -= step * gy;
                z -= step * gz;
                dVal = evalDeerSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.044) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const n = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const isHeadRegion = (hCoord[2] > -0.092 && Math.hypot(hCoord[0], hCoord[1]) < 0.155 && y > (grazingPose ? 0.02 : 1.16));
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 2-tap analytical SDF crease ambient occlusion (natural musculature & orbit depth)
              const ao1 = clamp(evalDeerSDF(x + n[0] * 0.040, y + n[1] * 0.040, z + n[2] * 0.040) / 0.040, 0.0, 1.0);
              const ao2 = clamp(evalDeerSDF(x + n[0] * 0.100, y + n[1] * 0.100, z + n[2] * 0.100) / 0.100, 0.0, 1.0);
              const sdfAO = mix(0.44, 1.0, clamp(ao1 * 0.58 + ao2 * 0.42, 0.0, 1.0));

              // ===============================================================
              // PHOTOGRAPHIC ANISOTROPIC RED DEER PELAGE COLORING (10964_2..10973_2.jpg!)
              // ===============================================================
              const hairGrain = (fbm3(x * 26.0, y * 18.0, z * 9.5) - 0.5) * 0.36;
              const macroPatch = (fbm3(x * 4.2, y * 4.2, z * 4.2) - 0.5) * 0.24;
              const baseLow = isStag ? COL_COAT_RUSSET : (isFawn ? COL_COAT_FAWN : COL_COAT_HIND);
              let col = mixCol(baseLow, COL_COAT_WARM, clamp((isStag ? 0.34 : 0.56) + hairGrain + macroPatch, 0.0, 1.0));
              let sub = 0.24;
              let glyph = hairGrain > 0.05 ? 12 : (hairGrain < -0.06 ? 3 : (macroPatch > 0.02 ? 13 : 11));

              // 1. Dorsal mahogany-chestnut spine ridge & withers depth
              const dorsalM = smoothstepJS(0.50, 0.94, n[1]) * (1.0 - smoothstepJS(bzOff - 0.16, bzOff - 0.28, z));
              col = mixCol(col, COL_COAT_DEEP, dorsalM * (isStag ? 0.62 : 0.42));

              // 2. Dark chocolate-black lower legs on Stag / warm taupe on Hind / sandy-taupe on Fawn
              const legFadeTop = isStag ? 0.72 : (isFawn ? 0.80 : 0.76);
              if (y < legFadeTop) {
                const legDarkAmt = smoothstepJS(legFadeTop, 0.36, y);
                const legCol = isStag ? COL_LEG_STAG : (isFawn ? COL_LEG_FAWN : COL_LEG_HIND);
                col = mixCol(col, legCol, legDarkAmt * (isStag ? 0.94 : 0.82));
                if (legDarkAmt > 0.45 && isStag) sub = 0.44;
              }

              // 3. Guarded underbelly shading (strictly y > sp.bellyMinY -> zero knee/fetlock cream bleed!)
              if (y > sp.bellyMinY && y < sp.bellyYBack - 0.04 && n[1] < -0.22 && z > bzOff + 0.02 && z < fzOff + 0.18) {
                const bAmt = smoothstepJS(-0.22, -0.76, n[1]);
                col = mixCol(col, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, bAmt * 0.90);
                sub = isStag ? 0.42 : 0.62;
              }

              // 4. CONTINUOUS SCULPTED SHAGGY DARK SMOKY-BROWN STAG MANE (ZERO SPECKLED BEADS!)
              if (isStag && z > fzOff - 0.08 && !isHeadRegion) {
                const neckZone = smoothstepJS(fzOff - 0.08, fzOff + 0.17, z) * smoothstepJS(0.62, 0.82, y);
                const maneFront = smoothstepJS(0.45, -0.35, n[1]) * 0.42 + 0.58;
                // Coarse continuous downward-combed shaggy hair streaks (warm dark-umber -> soft frosted brown!)
                const mStrand = clamp(0.48 + (fbm3(x * 24.0, y * 9.5, z * 22.0) - 0.5) * 0.78, 0.0, 1.0);
                let maneCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, clamp(mStrand * 1.05, 0.0, 1.0));
                maneCol = mixCol(maneCol, COL_MANE_TIP, smoothstepJS(0.56, 0.94, mStrand) * 0.65);
                col = mixCol(col, maneCol, clamp(neckZone * maneFront * 0.96, 0.0, 0.96));
                if (neckZone > 0.38) {
                  sub = 0.42;
                  glyph = mStrand > 0.58 ? 7 : 3;
                }
              }

              // 5. AUTHENTIC HEART-SHAPED GOLDEN-CREAM RUMP MIRROR (10964_2, 10971, 10968_2!)
              if (z < bzOff - 0.03 && y > 0.70) {
                const rumpNoise = (fbm3(x * 14, y * 14, z * 14) - 0.5) * 0.018;
                const rearFacing = smoothstepJS(-0.20, -0.60, n[2]);
                const rumpBot = isStag ? 0.72 : (isFawn ? 0.82 : 0.78);
                const rumpTop = isStag ? 1.15 : 1.14;
                const yT = clamp((y - rumpBot) / (rumpTop - rumpBot), 0.0, 1.0);
                const shieldHalfW = (0.044 + Math.sin(safePow(yT, 0.78) * Math.PI) * 0.105) * wMul;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.82, shieldHalfW * 1.12, absX))
                               * smoothstepJS(rumpBot, rumpBot + 0.08, y)
                               * (1.0 - smoothstepJS(rumpTop - 0.05, rumpTop + 0.02, y))
                               * rearFacing;
                const latEdge = smoothstepJS(shieldHalfW * 0.92, shieldHalfW * 1.16, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.26, shieldHalfW * 1.62, absX))
                              * smoothstepJS(rumpBot - 0.02, rumpBot + 0.08, y)
                              * (1.0 - smoothstepJS(rumpTop - 0.14, rumpTop - 0.04, y))
                              * smoothstepJS(-0.08, -0.46, n[2]);
                if (latEdge > 0.08) col = mixCol(col, COL_RUMP_EDGE, latEdge * 0.78);
                if (inShield > 0.08) {
                  col = mixCol(col, COL_RUMP_CREAM, inShield * 0.94);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. SPRING SPOTTED FAWN COAT (BOLD DARK DORSAL STRIPE + VIVID IVORY SPOT ROWS — 10970.jpg!)
              if (isFawn && z > bzOff - 0.12 && z < fzOff + 0.14 && y > 0.86) {
                const spineM = smoothstepJS(0.76, 0.92, n[1]) * (1.0 - smoothstepJS(0.026, 0.052, Math.abs(x)));
                if (spineM > 0.15) {
                  col = mixCol(col, COL_FAWN_STRIPE, spineM * 0.92);
                } else {
                  const dyC = y - 1.02;
                  const theta = Math.atan2(Math.abs(x), Math.max(0.02, dyC));
                  if (theta > 0.18 && theta < 1.38) {
                    const sZ = (z - (bzOff - 0.12)) / ((fzOff + 0.14) - (bzOff - 0.12));
                    const rowV = (theta - 0.18) * 3.80; // ~4-5 rich longitudinal spot rows down the flanks!
                    const rIdx = Math.floor(rowV);
                    const rowU = sZ * 10.2 + (rIdx & 1) * 0.48;
                    const cU = Math.floor(rowU);
                    const fU = rowU - cU;
                    const fV = rowV - rIdx;
                    const jU = (hash3(cU, rIdx, 17) - 0.5) * 0.24;
                    const jV = (hash3(cU, rIdx, 53) - 0.5) * 0.20;
                    const dSp = Math.hypot((fU - 0.5 + jU) * 1.38, (fV - 0.5 + jV) * 1.48);
                    const spFade = smoothstepJS(0.18, 0.30, theta) * (1.0 - smoothstepJS(1.16, 1.36, theta))
                                 * smoothstepJS(0.03, 0.12, sZ) * (1.0 - smoothstepJS(0.88, 0.98, sZ));
                    const spM = (1.0 - smoothstepJS(0.24, 0.46, dSp)) * spFade;
                    if (spM > 0.14) {
                      col = mixCol(col, COL_FAWN_SPOT, spM * 0.96);
                      sub = 0.68;
                      glyph = 10;
                    }
                  }
                }
              }

              // 7. PHOTOREALISTIC COMPACT CERVID HEAD, NATURAL TAUPE MUZZLE, COMPACT T-NOSE & LIP/CHIN (10964_2, 10973_2, 10970!)
              if (isHeadRegion) {
                const uH = clamp((hCoord[2] + 0.082) / (hLen + 0.082), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                // Rich dark forehead/crown fading smoothly to warm brownish-taupe cheeks & muzzle (NO pale mask!)
                const faceBase = isStag ? COL_FACE_DARK : (isFawn ? COL_COAT_FAWN : COL_COAT_HIND);
                col = mixCol(faceBase, COL_FACE_BRIDGE, clamp(smoothstepJS(0.24, 0.72, uH) * 0.74 + hairGrain * 0.35, 0.0, 1.0));
                if (isFawn && uH < 0.46 && hy > 0.018) {
                  // Iconic dark charcoal fawn forehead cap (10970.jpg!)
                  const capM = smoothstepJS(0.018, 0.044, hy) * (1.0 - smoothstepJS(0.32, 0.48, uH));
                  col = mixCol(col, COL_FAWN_STRIPE, capM * 0.92);
                }

                // Subtle darker dorsal nasal bridge stripe
                if (hy > 0.005 && absHx < 0.028 && uH > 0.22 && uH < 0.86) {
                  col = mixCol(col, COL_COAT_DEEP, (1.0 - smoothstepJS(0.010, 0.028, absHx)) * 0.44);
                }

                // Natural warm grey-taupe upper muzzle fur around the nose pad (subtle, NOT bright white!)
                if (uH > 0.74) {
                  const muzTone = smoothstepJS(0.74, 0.90, uH) * (1.0 - smoothstepJS(0.012, 0.032, hy));
                  col = mixCol(col, COL_MUZZLE_TAUPE, muzTone * 0.65);
                }

                // Subtle warm buff eyelid rim around orbital sockets
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * sp.eyeZFrac) * 1.0, (hy - sp.eyeY) * 1.25);
                if (absHx > sp.cranRx * 0.46 && dEyeOrb < 0.036) {
                  const rimM = smoothstepJS(0.016, 0.024, dEyeOrb) * (1.0 - smoothstepJS(0.026, 0.036, dEyeOrb));
                  col = mixCol(col, COL_EYELID_BUFF, rimM * 0.56);
                }

                // Dark preorbital lacrimal tear-gland slit forward-downward of inner eye corner
                const dTear = Math.hypot((hCoord[2] - hLen * (sp.eyeZFrac + 0.13)) * 0.95, (hy - (sp.eyeY - 0.014)) * 2.4);
                if (absHx > sp.cranRx * 0.40 && dTear < 0.013) {
                  col = mixCol(col, COL_HOOF_BLACK, (1.0 - dTear / 0.013) * 0.74);
                }

                // SCULPTED COMPACT T/ANCHOR WET BLACK RHINARIUM & FLARED NOSTRIL ZONE (only at very nose tip!)
                const noseFront = smoothstepJS(0.922, 0.960, uH);
                const noseUpper = smoothstepJS(-0.020, -0.011, hy) * (1.0 - smoothstepJS(0.003, 0.012, hy));
                const noseW = (hy > -0.014 ? sp.muzTipR * 0.80 : sp.muzTipR * 0.42);
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.75, noseW * 1.15, absHx));
                if (noseMask > 0.28) {
                  col = mixCol(col, COL_HOOF_BLACK, clamp(noseMask * 1.15, 0.0, 1.0));
                  sub = 0.96;
                  glyph = 0;
                } else {
                  // Subtle dark horizontal mouth-cleft seam separating upper lip & compact lower chin!
                  const mouthSeam = smoothstepJS(0.76, 0.84, uH) * (1.0 - smoothstepJS(0.94, 0.98, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.009, Math.abs(hy - (-0.025))));
                  if (mouthSeam > 0.20) {
                    col = mixCol(col, COL_MANE_ROOT, mouthSeam * 0.72);
                  }
                  if (uH > 0.78 && hy < -0.024) {
                    // Compact natural pale-cream chin pad strictly underneath lower lip + dark lateral lip corner!
                    const chinM = smoothstepJS(0.81, 0.91, uH) * (1.0 - smoothstepJS(sp.muzTipR * 0.48, sp.muzTipR * 0.85, absHx));
                    const latLipDark = smoothstepJS(0.79, 0.87, uH) * (1.0 - smoothstepJS(0.92, 0.97, uH))
                                     * smoothstepJS(sp.muzTipR * 0.44, sp.muzTipR * 0.68, absHx)
                                     * (1.0 - smoothstepJS(sp.muzTipR * 0.82, sp.muzTipR * 1.15, absHx))
                                     * smoothstepJS(-0.038, -0.025, hy);
                    if (chinM > 0.14) {
                      col = mixCol(col, COL_MUZZLE_CHIN, chinM * 0.84);
                      sub = 0.62;
                      glyph = 10;
                    }
                    if (latLipDark > 0.14) {
                      col = mixCol(col, COL_MANE_ROOT, latLipDark * 0.80);
                      sub = 0.44;
                    }
                  }
                }
              }

              // Apply analytical SDF crease AO cleanly to fur albedo
              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              // Subtle continuous shaggy silhouette displacement on Stag lower mane/brisket (zero detached dots!)
              let sx = x, sy2 = y, sz = z;
              if (isStag && z > fzOff + 0.04 && !isHeadRegion && n[1] < 0.15 && y > 0.68 && y < 1.40) {
                const shag = fbm3(x * 22, y * 13, z * 22) * 0.015;
                sx += n[0] * shag;
                sy2 += (n[1] - 0.45) * shag;
                sz += n[2] * shag;
              }

              const [r, g, bl] = jitterCol(col, rng, 0.010);
              const [pxW, pyW, pzW] = xf(sx, sy2, sz);
              const [nxW, nyW, nzW] = xfn(n[0], n[1], n[2]);
              const ptSz = cell * (isHeadRegion ? 2.22 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // TIGHT CONTINUOUS SHAGGY BRISKET SILHOUETTE FRINGE (STAG ONLY — ZERO SPECKLES!)
  // Dark-blended dense vertical hair fringe strictly along the lower mane keel for authentic 10973_2/10968_2 silhouette!
  // =========================================================================
  if (isStag && !grazingPose) {
    const fringeCount = Math.round(280 * detailMul);
    const ptSc = (1.0 / Math.sqrt(Math.max(0.65, detailMul))) * sc;
    for (let il = 0; il < fringeCount; ++il) {
      const uNeck = rng();
      const ang = (rng() - 0.5) * Math.PI * 0.72; // Focused along front throat & brisket silhouette!
      const baseY = mix(0.75, 1.32, uNeck);
      const baseZ = mix(fzOff + 0.21, pollPos[2] - 0.08, uNeck) + Math.cos(ang) * mix(0.15, 0.085, uNeck);
      const baseX = Math.sin(ang) * mix(0.145, 0.080, uNeck);

      let rx = baseX, ry = baseY, rz = baseZ;
      for (let it = 0; it < 3; ++it) {
        const dv = evalDeerSDF(rx, ry, rz);
        const gr = evalDeerGradRaw(rx, ry, rz);
        const g2 = Math.max(gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2], 0.25);
        rx -= (dv / g2) * gr[0];
        ry -= (dv / g2) * gr[1];
        rz -= (dv / g2) * gr[2];
      }
      if (Math.abs(evalDeerSDF(rx, ry, rz)) > 0.014) continue;
      const rn = normalize3(...evalDeerGradRaw(rx, ry, rz));
      if (rn[1] > 0.10) continue;

      // Short, tightly attached continuous locks (2.2-3.8 cm) in rich dark-umber matching the mane (NO pale beads!)
      const lockLen = mix(0.036, 0.020, uNeck) * (0.75 + 0.45 * rng());
      const [pk, rp] = classifyRig(rx, ry, rz, false);
      const tipWarm = 0.25 + 0.40 * rng();
      for (let k = 0; k < 5; ++k) {
        const ft = k / 4;
        const lx = rx + rn[0] * lockLen * ft * 0.35;
        const ly = ry + (rn[1] * 0.25 - 0.88) * lockLen * (ft * 0.75 + ft * ft * 0.25);
        const lz = rz + (rn[2] * 0.45 + 0.12) * lockLen * ft;
        let lCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, clamp(0.35 + ft * 0.65, 0.0, 1.0));
        lCol = mixCol(lCol, COL_MANE_TIP, ft * tipWarm * 0.38);
        lCol = jitterCol(lCol, rng, 0.008);
        const [pxW, pyW, pzW] = xf(lx, ly, lz);
        const [nxW, nyW, nzW] = xfn(rn[0], rn[1] - 0.20 * ft, rn[2]);
        const sz = mix(0.019, 0.012, ft) * ptSc;
        b.push(pxW, pyW, pzW, nxW, nyW, nzW, lCol[0], lCol[1], lCol[2], pk, 7, sz, rp, seedTag, 0.42);
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED FLUSH ON THE SDF SURFACE
  // =========================================================================

  // 1. LARGE EXPRESSIVE LIQUID ALMOND DEER EYES NESTLED UNDER SCULPTED BROW SHELVES (10964_2, 10973_2, 10970!)
  const eyeZ = hLen * sp.eyeZFrac;
  for (const side of [-1, 1]) {
    let ex = side * (sp.cranRx * 0.88);
    const ey = sp.eyeY;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalDeerSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = sp.eyeR;
    const eYaw = side * 0.62;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.20, n: 12, col: [0.003, 0.003, 0.004] as Vec3, sub: 0.99, out: 0.0064 },
      { f: 0.54, n: 20, col: [0.011, 0.006, 0.004] as Vec3, sub: 0.98, out: 0.0054 },
      { f: 0.86, n: 26, col: [0.032, 0.016, 0.008] as Vec3, sub: 0.97, out: 0.0036 },
      { f: 1.08, n: 32, col: [0.014, 0.010, 0.008] as Vec3, sub: 0.30, out: 0.0014 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.84; // Fuller round-almond deer eye height (zero narrow slit!)
        const du = Math.cos(a) * eyeR * rg.f * 1.08;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.30);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0076 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Crisp wet corneal sky catchlight
    const cLoc = headToLocal(ex + side * 0.0070 * ec, ey + 0.0048, eyeZ + 0.0070 * es + 0.0026);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.94, 0.96, 1.00, 1, 0, 0.0054 * sc, 1.0, seedTag, 0.99);
  }

  // 2. BROAD FULL-LEAF FORWARD-CUPPED TULIP DEER EARS (10964_2, 10973_2, 10968_2, 10969, 10970!)
  const earLen  = sp.earLen;
  const earMaxW = sp.earMaxW;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * sp.earRootX, sp.earRootY, -0.028];
    const eDir = normalize3(side * (isStag ? 0.85 : 0.72), sp.earDirY, 0.24);
    // Clean forward-facing concave cup normal (+Z forward, slight upward tilt so front view shows broad open leaf!)
    const rawCup: Vec3 = [side * 0.14, -0.08, 0.98];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(34 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0135 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      // Full broad oval-tulip leaf silhouette (stays wide across mid-ear u=0.22..0.72, tapers cleanly to pointed tip!)
      const env = safePow(Math.sin(clamp(u, 0.02, 0.995) * Math.PI), 0.68);
      const halfW = earMaxW * 0.5 * Math.max(0.14, env);
      const arch = Math.sin(u * Math.PI) * 0.010;

      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = (iv / vSteps) * 2.0 - 1.0;
        // Natural gentle tulip concavity (0.018 m deep — lush open leaf from front, zero pinched stick!)
        const cupDepth = (1.0 - v * v) * 0.018 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0068, 0.0028, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.30),
            eCup[1] * surf + eWid[1] * (v * 0.30),
            eCup[2] * surf + eWid[2] * (v * 0.30)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.78, 1.0, u) * 0.72 + smoothstepJS(0.76, 0.98, Math.abs(v)) * 0.58;
          const innerShade = surf > 0 ? mix(0.72, 1.0, Math.abs(v) * 0.45 + u * 0.55) : 1.0;
          let col = surf > 0
            ? scaleCol(mixCol(COL_EAR_INNER, COL_COAT_DEEP, clamp(rimDark, 0.0, 0.88)), innerShade)
            : mixCol(COL_EAR_BACK, COL_COAT_DEEP, clamp(rimDark * 0.7 + 0.16, 0.0, 0.92));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // 3. WIDE SWEEPING CHALICE 12-POINT ROYAL ANTLERS (STAG ONLY!)
  if (isStag) {
    const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
      const hl = headToLocal(lx, ly, lz);
      return xf(hl[0], hl[1], hl[2]);
    };
    addRoyalAntlerRack(b, rng, [0.0, 0.028, -0.012], xfAntler, sc, seedTag, detailMul);
  }

  // 4. SNUG PLUMP FLUFFY RUSSET-BUFF TAIL NESTLED DOWN THE HEART RUMP MIRROR (10964_2, 10968_2, 10971!)
  const tailZ0 = bzOff - 0.185;
  const tailY0 = sp.croupY + 0.01;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, tailY0, tailZ0), xf(0.0, tailY0 - 0.085, tailZ0 - 0.052), xf(0.0, tailY0 - 0.170, tailZ0 - 0.044)],
    [0.044 * sc * wMul, 0.036 * sc * wMul, 0.013 * sc * wMul],
    [0.026 * sc, 0.022 * sc, 0.011 * sc],
    0, 0.0, 1.0,
    (t, _ca, sa) => {
      const dorsalWarm = mixCol(isStag ? COL_COAT_RUSSET : COL_COAT_HIND, COL_RUMP_CREAM, 0.18 + t * 0.28);
      return {
        col: sa > -0.15 ? dorsalWarm : COL_RUMP_CREAM,
        sub: sa > -0.15 ? 0.26 : 0.64,
        glyph: 12,
      };
    },
    0.007 * sc, (0.018 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 5. FOUR SLEEK TWIN-TOED WEDGE CLOVEN HOOVES + REAR DEWCLAWS AT y = 0!
  for (const side of [-1, 1]) {
    const fS = side < 0 ? fStrideMag : -fStrideMag;
    const bS = side < 0 ? -bStrideMag : bStrideMag;
    addClovenHoof(b, rng, xf(side * fFootX, 0.003, fzOff + 0.068 + fS), yawRad, sc, sp.hoofScale, side < 0 ? 2 : 3, seedTag);
    addClovenHoof(b, rng, xf(side * bFootX, 0.003, bzOff - 0.044 + bS), yawRad, sc, sp.hoofScale, side < 0 ? 4 : 5, seedTag);
  }
}


// =============================================================================
// 3. MASTER ANATOMICAL ROYAL STAG (Cervus elaphus) v11 — ULTRA-HYPER-REALISM & BIOLOGICAL DNA
//    * Polished directly from video_1.mp4 (v10 audit):
//      1. Graceful 4-point continuous sickle curves on Brow & Bez tines (zero sharp 90° elbows).
//      2. Richer directional neck & throat fur depth inside the continuous SDF + ultra-soft
//         embedded lower-throat micro-feathering (zero beads, zero collar seam).
//      3. Silky seamless undercarriage/belly fur-grain blending (eliminates close-up belly band).
//      4. Plumper, more distinct russet-crested deer tail arching cleanly over the buff rump mirror.
//      5. Richer dark chestnut forehead/bridge blaze, delicate pale eye rims & natural shadow-side
//         sky+meadow bounce fill so backlit views retain full muscular & fur depth.
//    * Full Biological Individual DNA System (`deriveRoyalStagDNA(seed)`):
//      Clicking "New DNA" generates a genuinely unique wild European Red Deer stag:
//      - 5 authentic antler architectures (Chalice, Cathedral, Monarch, Highland, Imperial)
//      - Natural 9-to-16 point configurations (independent L/R Bez presence & 2/3/4-point crowns,
//        beam sweep, spread, height, girth, curvature, bone patina & ivory polish length)
//      - 5 real Cervus elaphus summer coat/mane morphs (Highland Chestnut, Forest Mahogany,
//        Golden Russet, Grizzled Heather, Cinnamon Monarch)
//      - Individual body frame/muscularity, muzzle ratio, ear personality, head carriage & stance
//      - Default flagship seed (20261218) remains the classic 12-PT Royal Chalice Stag!
//    * Hind (2d777299cf3cc7eb) & Fawn (244b15456b911c77) remain 100% bit-for-bit untouched!
// =============================================================================
const COL_STAG_EAR_INNER: Vec3 = [0.315, 0.205, 0.152];
const COL_STAG_EAR_HAIR: Vec3  = [0.712, 0.640, 0.528];
const COL_STAG_NOSE: Vec3      = [0.015, 0.013, 0.014];
const COL_STAG_NOSTRIL: Vec3   = [0.003, 0.002, 0.003];
const COL_STAG_LIP_DARK: Vec3  = [0.036, 0.023, 0.017];
const COL_STAG_HOOF: Vec3      = [0.018, 0.015, 0.014];
const COL_STAG_HOOF_WEAR: Vec3 = [0.048, 0.038, 0.031];

export interface RoyalStagCoatPalette {
  name: string;
  coatDeep: Vec3;
  coatRich: Vec3;
  coatWarm: Vec3;
  maneRoot: Vec3;
  maneMid: Vec3;
  maneTip: Vec3;
  bellyDark: Vec3;
  flankBuff: Vec3;
  legDark: Vec3;
  legMid: Vec3;
  rumpBuff: Vec3;
  rumpCore: Vec3;
  rumpEdge: Vec3;
  faceCrown: Vec3;
  faceCheek: Vec3;
  muzzleFur: Vec3;
  chinCream: Vec3;
  earBack: Vec3;
}

const STAG_COAT_MORPHS: RoyalStagCoatPalette[] = [
  // 0: Classic Highland Chestnut (Flagship mature summer Red Deer!)
  {
    name: 'CHESTNUT',
    coatDeep:  [0.118, 0.040, 0.013],
    coatRich:  [0.275, 0.095, 0.026],
    coatWarm:  [0.432, 0.192, 0.060],
    maneRoot:  [0.060, 0.036, 0.021],
    maneMid:   [0.142, 0.090, 0.052],
    maneTip:   [0.292, 0.216, 0.142],
    bellyDark: [0.052, 0.030, 0.018],
    flankBuff: [0.432, 0.314, 0.190],
    legDark:   [0.056, 0.035, 0.021],
    legMid:    [0.150, 0.088, 0.046],
    rumpBuff:  [0.655, 0.495, 0.315],
    rumpCore:  [0.778, 0.652, 0.464],
    rumpEdge:  [0.054, 0.030, 0.017],
    faceCrown: [0.118, 0.064, 0.034],
    faceCheek: [0.242, 0.164, 0.104],
    muzzleFur: [0.205, 0.160, 0.122],
    chinCream: [0.642, 0.580, 0.486],
    earBack:   [0.135, 0.078, 0.042],
  },
  // 1: Deep Forest Mahogany (Dark mature woodland stag with heavy charcoal-umber neck & legs)
  {
    name: 'MAHOGANY',
    coatDeep:  [0.078, 0.026, 0.010],
    coatRich:  [0.198, 0.064, 0.019],
    coatWarm:  [0.335, 0.138, 0.044],
    maneRoot:  [0.034, 0.021, 0.014],
    maneMid:   [0.092, 0.058, 0.036],
    maneTip:   [0.220, 0.158, 0.106],
    bellyDark: [0.032, 0.019, 0.013],
    flankBuff: [0.345, 0.242, 0.145],
    legDark:   [0.034, 0.022, 0.015],
    legMid:    [0.102, 0.060, 0.034],
    rumpBuff:  [0.610, 0.455, 0.285],
    rumpCore:  [0.745, 0.620, 0.438],
    rumpEdge:  [0.036, 0.020, 0.012],
    faceCrown: [0.082, 0.044, 0.024],
    faceCheek: [0.188, 0.126, 0.082],
    muzzleFur: [0.172, 0.136, 0.106],
    chinCream: [0.605, 0.545, 0.455],
    earBack:   [0.095, 0.054, 0.030],
  },
  // 2: Sunlit Golden Russet (Vibrant coppery-red summer stag with sandy-taupe neck)
  {
    name: 'RUSSET',
    coatDeep:  [0.165, 0.056, 0.016],
    coatRich:  [0.365, 0.132, 0.032],
    coatWarm:  [0.545, 0.252, 0.076],
    maneRoot:  [0.096, 0.056, 0.028],
    maneMid:   [0.205, 0.128, 0.068],
    maneTip:   [0.375, 0.278, 0.175],
    bellyDark: [0.082, 0.048, 0.026],
    flankBuff: [0.515, 0.382, 0.232],
    legDark:   [0.082, 0.050, 0.028],
    legMid:    [0.198, 0.118, 0.058],
    rumpBuff:  [0.715, 0.558, 0.358],
    rumpCore:  [0.835, 0.715, 0.515],
    rumpEdge:  [0.080, 0.044, 0.022],
    faceCrown: [0.162, 0.086, 0.042],
    faceCheek: [0.298, 0.205, 0.128],
    muzzleFur: [0.242, 0.190, 0.142],
    chinCream: [0.688, 0.625, 0.525],
    earBack:   [0.180, 0.104, 0.052],
  },
  // 3: Grizzled Highland Heather (Cooler earthy-brown coat with frosty silver-taupe neck & dark mask)
  {
    name: 'HEATHER',
    coatDeep:  [0.102, 0.054, 0.028],
    coatRich:  [0.215, 0.124, 0.064],
    coatWarm:  [0.345, 0.222, 0.125],
    maneRoot:  [0.064, 0.048, 0.036],
    maneMid:   [0.148, 0.118, 0.090],
    maneTip:   [0.345, 0.295, 0.238],
    bellyDark: [0.048, 0.036, 0.026],
    flankBuff: [0.445, 0.365, 0.268],
    legDark:   [0.058, 0.044, 0.032],
    legMid:    [0.142, 0.104, 0.068],
    rumpBuff:  [0.648, 0.538, 0.392],
    rumpCore:  [0.790, 0.708, 0.568],
    rumpEdge:  [0.052, 0.038, 0.026],
    faceCrown: [0.096, 0.066, 0.044],
    faceCheek: [0.225, 0.178, 0.134],
    muzzleFur: [0.212, 0.184, 0.156],
    chinCream: [0.675, 0.628, 0.555],
    earBack:   [0.122, 0.088, 0.058],
  },
  // 4: Cinnamon Bay Monarch (Warm amber-bay flanks with deep espresso chest/legs & rich golden rump)
  {
    name: 'CINNAMON',
    coatDeep:  [0.110, 0.042, 0.015],
    coatRich:  [0.295, 0.122, 0.036],
    coatWarm:  [0.465, 0.235, 0.082],
    maneRoot:  [0.048, 0.028, 0.016],
    maneMid:   [0.122, 0.078, 0.044],
    maneTip:   [0.278, 0.205, 0.132],
    bellyDark: [0.040, 0.024, 0.014],
    flankBuff: [0.468, 0.348, 0.212],
    legDark:   [0.044, 0.027, 0.016],
    legMid:    [0.138, 0.082, 0.044],
    rumpBuff:  [0.695, 0.535, 0.335],
    rumpCore:  [0.815, 0.692, 0.495],
    rumpEdge:  [0.045, 0.025, 0.014],
    faceCrown: [0.112, 0.062, 0.032],
    faceCheek: [0.258, 0.182, 0.114],
    muzzleFur: [0.215, 0.172, 0.132],
    chinCream: [0.655, 0.592, 0.498],
    earBack:   [0.128, 0.074, 0.040],
  },
];

interface AntlerBonePatina {
  base: Vec3;
  mid: Vec3;
  groove: Vec3;
  tip: Vec3;
}

const ANTLER_PATINAS: AntlerBonePatina[] = [
  // 0: Classic Weathered Walnut-Oak
  { base: [0.075, 0.048, 0.028], mid: [0.205, 0.150, 0.098], groove: [0.090, 0.062, 0.038], tip: [0.905, 0.865, 0.768] },
  // 1: Dark Peat-Bog Timber (Deep espresso-charcoal heavy woodland antlers)
  { base: [0.042, 0.028, 0.018], mid: [0.122, 0.088, 0.058], groove: [0.046, 0.032, 0.020], tip: [0.875, 0.835, 0.740] },
  // 2: Sun-Bleached Highland Bone (Lighter weathered warm grey-tan antlers)
  { base: [0.118, 0.088, 0.062], mid: [0.305, 0.248, 0.188], groove: [0.145, 0.112, 0.082], tip: [0.945, 0.918, 0.845] },
  // 3: Warm Mahogany-Bark Rubbed (Rich reddish-brown pine-rubbed antlers)
  { base: [0.088, 0.044, 0.022], mid: [0.238, 0.142, 0.076], groove: [0.104, 0.056, 0.028], tip: [0.910, 0.858, 0.742] },
];

export interface RoyalStagDNA {
  archetypeName: string;
  totalPoints: number;
  dnaLabel: string;
  coat: RoyalStagCoatPalette;
  patina: AntlerBonePatina;
  // Body & proportion genome
  bodyScale: number;
  torsoLenMul: number;
  chestBulk: number;
  neckGirth: number;
  maneShag: number;
  skullLenMul: number;
  headPitch: number;
  // Stance & ear personality
  fStrideL: number;
  fStrideR: number;
  bStrideL: number;
  bStrideR: number;
  earScale: number;
  earDirL: Vec3;
  earDirR: Vec3;
  // Antler architecture genome
  rackSpread: number;
  rackHeight: number;
  rackSweepBack: number;
  beamGirth: number;
  fluteStrength: number;
  tipPolishStart: number;
  hasBezL: boolean;
  hasBezR: boolean;
  crownPtsL: number;
  crownPtsR: number;
  browLenL: number;
  browLenR: number;
  bezLenL: number;
  bezLenR: number;
  trezLenL: number;
  trezLenR: number;
  trezPosL: number;
  trezPosR: number;
  crownSpreadL: number;
  crownSpreadR: number;
  beamAsymW: [number, number];
  beamAsymH: [number, number];
  beamAsymZ: [number, number];
}

export function deriveRoyalStagDNA(seed: number): RoyalStagDNA {
  const isFlagship = (seed === 20261218);
  const r = createRng((seed ^ 0x9e3779b9) >>> 0);
  const range = (a: number, b: number) => a + r() * (b - a);

  if (isFlagship) {
    return {
      archetypeName: 'CHALICE',
      totalPoints: 12,
      dnaLabel: '12-PT CHALICE · CHESTNUT',
      coat: STAG_COAT_MORPHS[0],
      patina: ANTLER_PATINAS[0],
      bodyScale: 1.00,
      torsoLenMul: 1.00,
      chestBulk: 1.00,
      neckGirth: 1.00,
      maneShag: 1.00,
      skullLenMul: 1.00,
      headPitch: 0.14,
      fStrideL: 0.034,
      fStrideR: -0.026,
      bStrideL: 0.030,
      bStrideR: -0.046,
      earScale: 1.00,
      earDirL: normalize3(-0.82, 0.44, 0.36),
      earDirR: normalize3( 0.89, 0.36, 0.28),
      rackSpread: 1.00,
      rackHeight: 1.00,
      rackSweepBack: 1.00,
      beamGirth: 1.00,
      fluteStrength: 0.15,
      tipPolishStart: 0.67,
      hasBezL: true,
      hasBezR: true,
      crownPtsL: 3,
      crownPtsR: 3,
      browLenL: 1.02,
      browLenR: 0.96,
      bezLenL: 0.96,
      bezLenR: 1.04,
      trezLenL: 1.04,
      trezLenR: 0.97,
      trezPosL: 0.515,
      trezPosR: 0.550,
      crownSpreadL: 1.00,
      crownSpreadR: 1.00,
      beamAsymW: [1.03, 0.97],
      beamAsymH: [1.02, 0.98],
      beamAsymZ: [-0.014, 0.014],
    };
  }

  // Pick 1 of 5 authentic wild European Red Deer antler architectures
  const archIdx = Math.floor(r() * 5);
  const archNames = ['CHALICE', 'CATHEDRAL', 'MONARCH', 'HIGHLAND', 'IMPERIAL'];
  const archetypeName = archNames[archIdx];

  let rackSpread = 1.0, rackHeight = 1.0, rackSweepBack = 1.0, beamGirth = 1.0;
  let hasBezL = true, hasBezR = true;
  let crownPtsL = 3, crownPtsR = 3;

  if (archIdx === 0) {
    // Wide Graceful Chalice (10-14 pts)
    rackSpread = range(1.10, 1.25);
    rackHeight = range(0.94, 1.08);
    rackSweepBack = range(0.95, 1.12);
    beamGirth = range(0.94, 1.08);
    hasBezL = r() > 0.18;
    hasBezR = r() > 0.18;
    crownPtsL = r() > 0.30 ? 3 : 2;
    crownPtsR = r() > 0.28 ? 3 : (r() > 0.5 ? 4 : 2);
  } else if (archIdx === 1) {
    // Tall Narrow Carpathian Cathedral (11-14 pts)
    rackSpread = range(0.76, 0.92);
    rackHeight = range(1.12, 1.26);
    rackSweepBack = range(0.86, 1.05);
    beamGirth = range(0.96, 1.12);
    hasBezL = r() > 0.14;
    hasBezR = r() > 0.14;
    crownPtsL = r() > 0.45 ? 3 : 4;
    crownPtsR = r() > 0.45 ? 3 : 4;
  } else if (archIdx === 2) {
    // Heavy Swept-Back Forest Monarch (12-16 pts)
    rackSpread = range(1.02, 1.18);
    rackHeight = range(1.02, 1.16);
    rackSweepBack = range(1.16, 1.34);
    beamGirth = range(1.08, 1.22);
    hasBezL = true;
    hasBezR = true;
    crownPtsL = r() > 0.42 ? 4 : 3;
    crownPtsR = r() > 0.42 ? 4 : 3;
  } else if (archIdx === 3) {
    // Rugged Compact Wild Highland Stag (9-12 pts)
    rackSpread = range(0.86, 1.04);
    rackHeight = range(0.84, 0.98);
    rackSweepBack = range(0.90, 1.10);
    beamGirth = range(0.90, 1.10);
    hasBezL = r() > 0.45;
    hasBezR = r() > 0.45;
    crownPtsL = r() > 0.40 ? 2 : 3;
    crownPtsR = r() > 0.40 ? 2 : 3;
  } else {
    // Grand Multi-Point Imperial Crown Stag (13-16 pts)
    rackSpread = range(1.08, 1.24);
    rackHeight = range(1.08, 1.22);
    rackSweepBack = range(1.02, 1.20);
    beamGirth = range(1.04, 1.18);
    hasBezL = true;
    hasBezR = r() > 0.08;
    crownPtsL = 4;
    crownPtsR = r() > 0.35 ? 4 : 3;
  }

  const ptsL = 2 + (hasBezL ? 1 : 0) + crownPtsL; // Brow + (Bez?) + Trez + Crown
  const ptsR = 2 + (hasBezR ? 1 : 0) + crownPtsR;
  const totalPoints = ptsL + ptsR;

  const coat = STAG_COAT_MORPHS[Math.floor(r() * STAG_COAT_MORPHS.length)];
  const patina = ANTLER_PATINAS[Math.floor(r() * ANTLER_PATINAS.length)];

  const earDirL = normalize3(-range(0.74, 0.90), range(0.32, 0.54), range(0.24, 0.46));
  const earDirR = normalize3( range(0.74, 0.92), range(0.28, 0.50), range(0.18, 0.44));

  return {
    archetypeName,
    totalPoints,
    dnaLabel: `${totalPoints}-PT ${archetypeName} · ${coat.name}`,
    coat,
    patina,
    bodyScale: range(0.95, 1.05),
    torsoLenMul: range(0.96, 1.05),
    chestBulk: range(0.94, 1.08),
    neckGirth: range(0.93, 1.10),
    maneShag: range(0.75, 1.30),
    skullLenMul: range(0.94, 1.06),
    headPitch: range(0.10, 0.19),
    fStrideL: range(0.010, 0.055),
    fStrideR: -range(0.010, 0.050),
    bStrideL: range(0.008, 0.052),
    bStrideR: -range(0.018, 0.062),
    earScale: range(0.94, 1.06),
    earDirL,
    earDirR,
    rackSpread,
    rackHeight,
    rackSweepBack,
    beamGirth,
    fluteStrength: range(0.12, 0.19),
    tipPolishStart: range(0.60, 0.74),
    hasBezL,
    hasBezR,
    crownPtsL,
    crownPtsR,
    browLenL: range(0.80, 1.24),
    browLenR: range(0.80, 1.24),
    bezLenL: range(0.78, 1.22),
    bezLenR: range(0.78, 1.22),
    trezLenL: range(0.84, 1.22),
    trezLenR: range(0.84, 1.22),
    trezPosL: range(0.47, 0.57),
    trezPosR: range(0.47, 0.57),
    crownSpreadL: range(0.85, 1.20),
    crownSpreadR: range(0.85, 1.20),
    beamAsymW: [range(0.94, 1.07), range(0.94, 1.07)],
    beamAsymH: [range(0.94, 1.06), range(0.94, 1.06)],
    beamAsymZ: [range(-0.032, 0.022), range(-0.022, 0.032)],
  };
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

// Grooved natural bone spline tube for Royal Stag antlers
function addGroovedAntlerTube(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  radXCurve: number[],
  radZCurve: number[],
  colorFn: (t: number, ca: number, grooveVal: number) => { col: Vec3; sub: number; glyph: number },
  stepDist: number,
  ptSizeBase: number,
  seedTag: number,
  fluteAmp: number,
  sharpTip: boolean
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const steps = Math.max(26, Math.round(totalLen / Math.max(0.0018, stepDist)));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  const initRef: Vec3 = Math.abs(t0[1]) < 0.86 ? [0, 1, 0] : [1, 0, 0];
  let uAxis = normalize3(
    t0[1] * initRef[2] - t0[2] * initRef[1],
    t0[2] * initRef[0] - t0[0] * initRef[2],
    t0[0] * initRef[1] - t0[1] * initRef[0]
  );

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(
      tan[1] * uAxis[2] - tan[2] * uAxis[1],
      tan[2] * uAxis[0] - tan[0] * uAxis[2],
      tan[0] * uAxis[1] - tan[1] * uAxis[0]
    );

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.82) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(10, Math.round(circum / Math.max(0.0022, stepDist * 0.98)));
    const angOff = (is & 1) * (Math.PI / ringN);
    const grooveFade = 1.0 - smoothstepJS(0.60, 0.94, t);

    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.14;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tJit = clamp(t + (rng() - 0.5) * (0.65 / steps), 0.0, 1.0);

      const phase = a * 9.0 + t * 13.0;
      const gWave = Math.sin(phase) * 0.65 + Math.sin(a * 5.0 - t * 8.0) * 0.35;
      const gSlope = (Math.cos(phase) * 0.65 + Math.cos(a * 5.0 - t * 8.0) * 0.35) * grooveFade;
      const roughN = (vnoise3(p[0] * 56, p[1] * 56, p[2] * 56) - 0.5) * 1.4;
      const flute = 1.0 + (gWave * fluteAmp * grooveFade) + (roughN * fluteAmp * 0.72 * grooveFade);

      const ox = uAxis[0] * (ca * rx * flute) + vAxis[0] * (sa * rz * flute);
      const oy = uAxis[1] * (ca * rx * flute) + vAxis[1] * (sa * rz * flute);
      const oz = uAxis[2] * (ca * rx * flute) + vAxis[2] * (sa * rz * flute);

      const tangX = -uAxis[0] * sa + vAxis[0] * ca;
      const tangY = -uAxis[1] * sa + vAxis[1] * ca;
      const tangZ = -uAxis[2] * sa + vAxis[2] * ca;
      const nPert = gSlope * fluteAmp * 2.2;
      const nx = uAxis[0] * ca + vAxis[0] * sa - tangX * nPert;
      const ny = uAxis[1] * ca + vAxis[1] * sa - tangY * nPert;
      const nz = uAxis[2] * ca + vAxis[2] * sa - tangZ * nPert;

      const st = colorFn(tJit, ca, gWave * grooveFade);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const sz = ptSizeBase * mix(1.08, sharpTip ? 0.42 : 0.90, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, 1, st.glyph, sz, 1.0, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 0.5);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], 1, st.glyph, ptSizeBase * 0.34, 1.0, seedTag, st.sub);
    }
  }
}

// SOLID FULLER CLOVEN HOOVES MATCHING REAL ATHLETIC LOWER LEGS
function addRoyalStagClovenHoof(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3,
  yawRad: number,
  sc: number,
  partKind: number,
  seedTag: number,
  legDarkCol: Vec3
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

  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 13; ++iy) {
      const fyBase = iy / 13;
      const ringN = 22;
      for (let k = 0; k < ringN; ++k) {
        const fy = clamp(fyBase + (rng() - 0.5) * 0.055, 0.0, 1.0);
        const a = ((k + (iy & 1) * 0.5 + (rng() - 0.5) * 0.45) / ringN) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);

        const toeZLen = mix(0.078, 0.044, fy);
        const toeXWid = mix(0.0215, 0.0178, fy);
        const zOff = mix(0.025, -0.006, fy);
        const xCenter = toeSide * mix(0.0148, 0.0114, fy);

        const flatInner = (ca * toeSide < 0) ? 0.52 : 1.0;
        const frontPoint = sa > 0 ? mix(1.0, 0.52, sa * sa) : 1.0;
        const dx = xCenter + ca * toeXWid * 0.58 * flatInner * frontPoint;
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.062;

        const wearAmt = (1.0 - smoothstepJS(0.0, 0.24, fy)) * 0.48;
        const cleftAO = (ca * toeSide < -0.25) ? 0.40 : 1.0;
        let col = mixCol(COL_STAG_HOOF, COL_STAG_HOOF_WEAR, wearAmt);
        col = jitterCol(scaleCol(col, cleftAO), rng, 0.004);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, 0.30, sa);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0142 * sc, 1.0, seedTag, 0.90);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(toeSide * 0.0145 + sx * 0.0052, 0.000, 0.024 + sz * 0.011);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.016, 0.014, 0.013, partKind, 0, 0.0138 * sc, 1.0, seedTag, 0.87);
          }
        }
      }
    }

    // Dark furry coronet cuff wrapping seamlessly over hoof-to-pastern join
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0 + rng() * 0.25;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fy = 0.056 + rng() * 0.016;
      const [px, py, pz] = toW(toeSide * 0.011 + ca * 0.016, fy, -0.006 + sa * 0.026);
      const [nx, ny, nz] = nW(ca, 0.15, sa);
      const col = jitterCol(legDarkCol, rng, 0.006);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 7, 0.0150 * sc, 0.99, seedTag, 0.44);
    }

    // Clean keratin rear dewclaws on the BACK (-Z) behind fetlock/pastern
    for (let id = 0; id <= 6; ++id) {
      const f = id / 6;
      const dRad = mix(0.0072, 0.0024, f);
      for (let k = 0; k < 8; ++k) {
        const a = (k / 8) * Math.PI * 2.0;
        const [px, py, pz] = toW(
          toeSide * 0.0148 + Math.cos(a) * dRad,
          0.126 - f * 0.024,
          -0.042 - f * 0.014 + Math.sin(a) * dRad
        );
        const [nx, ny, nz] = nW(Math.cos(a) * 0.5 + toeSide * 0.25, -0.25, -0.82);
        const col = jitterCol(COL_STAG_HOOF, rng, 0.004);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0100 * sc, 0.96, seedTag, 0.90);
      }
    }
  }
}

// BIOLOGICALLY DIVERSE DNA-DRIVEN EUROPEAN RED DEER ANTLER RACK (9 TO 16 POINTS + 4-PT SICKLE CURVES!)
function addRoyalStagAntlerRack(
  b: PointCloudBuilder,
  rng: () => number,
  pedicleBase: Vec3,
  xfHead: (hx: number, hy: number, hz: number) => Vec3,
  sc: number,
  seedTag: number,
  detailMul: number,
  dna: RoyalStagDNA
): void {
  const pat = dna.patina;
  const antlerColor = (t: number, _ca: number, grooveVal: number, isBeam = false, beamJoinT = 0.0): { col: Vec3; sub: number; glyph: number } => {
    const grooveDepth = clamp(0.5 - grooveVal * 0.56, 0.0, 1.0) * (1.0 - smoothstepJS(0.56, 0.92, t));
    const tipT = isBeam ? smoothstepJS(0.84, 1.0, t) * 0.28 : smoothstepJS(dna.tipPolishStart, 0.96, t);
    const boneAge = isBeam ? t : mix(beamJoinT, 0.72, t);
    let c = mixCol(pat.base, pat.mid, smoothstepJS(0.04, 0.48, boneAge));
    c = mixCol(c, pat.groove, grooveDepth * 0.58);
    c = mixCol(c, pat.tip, tipT);
    return { col: c, sub: tipT > 0.42 ? 0.74 : 0.62, glyph: tipT > 0.48 ? 10 : (grooveDepth > 0.42 ? 7 : 3) };
  };

  const addForkWeb = (root: Vec3, tineNext: Vec3, beamTan: Vec3, rad: number, tAlongBeam: number, ptScale: number) => {
    const dir = normalize3(tineNext[0] - root[0], tineNext[1] - root[1], tineNext[2] - root[2]);
    const sideV = normalize3(...cross3(dir, beamTan));
    const webDir = normalize3(dir[0] + beamTan[0] * 0.55, dir[1] + beamTan[1] * 0.55, dir[2] + beamTan[2] * 0.55);
    const baseC = mixCol(pat.base, pat.mid, smoothstepJS(0.04, 0.48, tAlongBeam));
    for (let i = 0; i < 28; ++i) {
      const a = (i / 28) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const flare = 1.0 + Math.max(0.0, ca) * 0.40;
      const pxL = root[0] + (webDir[0] * ca * rad * flare + sideV[0] * sa * rad * 0.90);
      const pyL = root[1] + (webDir[1] * ca * rad * flare + sideV[1] * sa * rad * 0.90);
      const pzL = root[2] + (webDir[2] * ca * rad * flare + sideV[2] * sa * rad * 0.90);
      const pW = xfHead(pxL, pyL, pzL);
      const col = jitterCol(baseC, rng, 0.010);
      b.push(pW[0], pW[1], pW[2], webDir[0] * ca + sideV[0] * sa, webDir[1] * ca + sideV[1] * sa, webDir[2] * ca + sideV[2] * sa,
        col[0], col[1], col[2], 1, 3, 0.0110 * ptScale, 1.0, seedTag, 0.62);
    }
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0040 / Math.max(0.65, detailMul)) * sc;
  const ptScale = (1.0 / Math.sqrt(Math.max(0.62, detailMul))) * sc;
  const gMul = dna.beamGirth;

  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const sIdx = isLeft ? 0 : 1;
    const asymW = dna.rackSpread * dna.beamAsymW[sIdx];
    const asymH = dna.rackHeight * dna.beamAsymH[sIdx];
    const sweepB = dna.rackSweepBack;
    const asymZ = dna.beamAsymZ[sIdx];

    const beamLocal: Vec3[] = [
      [pedicleBase[0] + side * 0.040, pedicleBase[1] + 0.022, pedicleBase[2] - 0.002],
      [pedicleBase[0] + side * 0.132 * asymW, pedicleBase[1] + 0.086 * asymH, pedicleBase[2] - 0.044 * sweepB + asymZ * 0.3],
      [pedicleBase[0] + side * 0.292 * asymW, pedicleBase[1] + 0.172 * asymH, pedicleBase[2] - 0.128 * sweepB + asymZ * 0.6],
      [pedicleBase[0] + side * 0.445 * asymW, pedicleBase[1] + 0.312 * asymH, pedicleBase[2] - 0.208 * sweepB + asymZ],
      [pedicleBase[0] + side * 0.522 * asymW, pedicleBase[1] + 0.485 * asymH, pedicleBase[2] - 0.235 * sweepB + asymZ],
      [pedicleBase[0] + side * 0.484 * asymW, pedicleBase[1] + 0.620 * asymH, pedicleBase[2] - 0.174 * sweepB + asymZ * 0.8],
    ];

    // Gnarled pearled coronet burr gripping top of frontal pedicle
    const burrCenter = evalCatmullRom(beamLocal, 0.045).p;
    for (let ring = 0; ring < 3; ++ring) {
      const yOff = (ring - 1) * 0.0070;
      for (let k = 0; k < 46; ++k) {
        const a = (k / 46) * Math.PI * 2.0 + ring * 0.13;
        const pearl = (k % 2 === 0 ? 0.0065 : 0.0) + (rng() - 0.5) * 0.0028;
        const rad = (0.0290 * gMul - Math.abs(ring - 1) * 0.0035) + pearl;
        const bp = xfHead(burrCenter[0] + Math.cos(a) * rad, burrCenter[1] + yOff, burrCenter[2] + Math.sin(a) * rad);
        const col = jitterCol(pat.base, rng, 0.014);
        b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.28, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0112 * ptScale, 1.0, seedTag, 0.60);
      }
    }

    addGroovedAntlerTube(
      b, rng, xfArr(beamLocal),
      [0.0258 * sc * gMul, 0.0232 * sc * gMul, 0.0206 * sc * gMul, 0.0184 * sc * gMul, 0.0168 * sc * gMul, 0.0154 * sc * gMul],
      [0.0290 * sc * gMul, 0.0264 * sc * gMul, 0.0238 * sc * gMul, 0.0214 * sc * gMul, 0.0198 * sc * gMul, 0.0184 * sc * gMul],
      (t, ca, gv) => antlerColor(t, ca, gv, true, t),
      stepA, 0.0122 * ptScale, seedTag, dna.fluteStrength, false
    );

    // Organic bone pearling nodules along lower beam
    for (let ip = 0; ip < 54; ++ip) {
      const tp = 0.055 + rng() * 0.46;
      const { p } = evalCatmullRom(beamLocal, tp);
      const a = rng() * Math.PI * 2.0;
      const rP = mix(0.025, 0.0195, tp) * gMul * (0.98 + rng() * 0.12);
      const bp = xfHead(p[0] + Math.cos(a) * rP, p[1] + Math.sin(a) * rP * 0.5, p[2] + Math.sin(a) * rP);
      const col = jitterCol(mixCol(pat.base, pat.mid, tp * 1.3), rng, 0.012);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.2, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0082 * ptScale, 1.0, seedTag, 0.61);
    }

    // POINT 1 — BROW TINE (4-point smooth sickle arc — eliminates the sharp 90° bend!)
    const tBrow = isLeft ? 0.088 : 0.102;
    const { p: jBrow, tan: tanBrow } = evalCatmullRom(beamLocal, tBrow);
    const browLen = isLeft ? dna.browLenL : dna.browLenR;
    const browPts: Vec3[] = [
      jBrow,
      [jBrow[0] + side * 0.044 * asymW, jBrow[1] + 0.016 * browLen, jBrow[2] + 0.088 * browLen],
      [jBrow[0] + side * 0.062 * asymW, jBrow[1] + 0.095 * browLen, jBrow[2] + 0.168 * browLen],
      [jBrow[0] + side * 0.036 * asymW, jBrow[1] + 0.214 * browLen, jBrow[2] + 0.205 * browLen],
    ];
    addForkWeb(jBrow, browPts[1], tanBrow, 0.0184 * gMul, tBrow, ptScale);
    addGroovedAntlerTube(
      b, rng, xfArr(browPts),
      [0.0150 * sc * gMul, 0.0112 * sc * gMul, 0.0072 * sc * gMul, 0.0016 * sc],
      [0.0168 * sc * gMul, 0.0124 * sc * gMul, 0.0078 * sc * gMul, 0.0016 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, false, tBrow),
      stepA, 0.0100 * ptScale, seedTag, 0.09, true
    );

    // POINT 2 — BEZ TINE (present on 12+ pt stags, naturally omitted on 10-pt/asymmetric wild stags; 4-pt sickle arc!)
    const hasBez = isLeft ? dna.hasBezL : dna.hasBezR;
    if (hasBez) {
      const tBez = isLeft ? 0.215 : 0.235;
      const { p: jBez, tan: tanBez } = evalCatmullRom(beamLocal, tBez);
      const bezLen = isLeft ? dna.bezLenL : dna.bezLenR;
      const bezPts: Vec3[] = [
        jBez,
        [jBez[0] + side * 0.052 * asymW, jBez[1] + 0.046 * bezLen, jBez[2] + 0.068 * bezLen],
        [jBez[0] + side * 0.082 * asymW, jBez[1] + 0.138 * bezLen, jBez[2] + 0.124 * bezLen],
        [jBez[0] + side * 0.086 * asymW, jBez[1] + 0.248 * bezLen, jBez[2] + 0.146 * bezLen],
      ];
      addForkWeb(jBez, bezPts[1], tanBez, 0.0176 * gMul, tBez, ptScale);
      addGroovedAntlerTube(
        b, rng, xfArr(bezPts),
        [0.0145 * sc * gMul, 0.0108 * sc * gMul, 0.0068 * sc * gMul, 0.0016 * sc],
        [0.0162 * sc * gMul, 0.0120 * sc * gMul, 0.0075 * sc * gMul, 0.0016 * sc],
        (t, ca, gv) => antlerColor(t, ca, gv, false, tBez),
        stepA, 0.0098 * ptScale, seedTag, 0.09, true
      );
    }

    // POINT 3 — TREZ TINE (graceful forward-inward sweeping curve from mid-beam)
    const tTrez = isLeft ? dna.trezPosL : dna.trezPosR;
    const { p: jTrez, tan: tanTrez } = evalCatmullRom(beamLocal, tTrez);
    const trezLen = isLeft ? dna.trezLenL : dna.trezLenR;
    const trezPts: Vec3[] = [
      jTrez,
      [jTrez[0] + side * 0.022, jTrez[1] + 0.068 * trezLen, jTrez[2] + 0.072 * trezLen],
      [jTrez[0] - side * 0.018, jTrez[1] + 0.175 * trezLen, jTrez[2] + 0.138 * trezLen],
      [jTrez[0] - side * 0.074, jTrez[1] + 0.286 * trezLen, jTrez[2] + 0.172 * trezLen],
    ];
    addForkWeb(jTrez, trezPts[1], tanTrez, 0.0174 * gMul, tTrez, ptScale);
    addGroovedAntlerTube(
      b, rng, xfArr(trezPts),
      [0.0148 * sc * gMul, 0.0110 * sc * gMul, 0.0070 * sc * gMul, 0.0016 * sc],
      [0.0165 * sc * gMul, 0.0122 * sc * gMul, 0.0076 * sc * gMul, 0.0016 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, false, tTrez),
      stepA, 0.0098 * ptScale, seedTag, 0.09, true
    );

    // UPPER CROWN CUP (2-point Fork, classic 3-point Royal Crown, or 4-point Imperial Crown cup!)
    const crownN = isLeft ? dna.crownPtsL : dna.crownPtsR;
    const cSp = isLeft ? dna.crownSpreadL : dna.crownSpreadR;
    const { p: jCr1, tan: tanCr } = evalCatmullRom(beamLocal, 0.965);
    const jCr2 = evalCatmullRom(beamLocal, 1.000).p;
    const jCr3 = evalCatmullRom(beamLocal, 0.980).p;

    const crownSpecs: [Vec3, Vec3, Vec3][] = [];
    if (crownN === 2) {
      // Classic 2-point Highland fork crown
      crownSpecs.push(
        [
          jCr1,
          [jCr1[0] - side * 0.068 * cSp, jCr1[1] + 0.138 * asymH, jCr1[2] + 0.068 * cSp],
          [jCr1[0] - side * 0.148 * cSp, jCr1[1] + 0.278 * asymH, jCr1[2] + 0.098 * cSp],
        ],
        [
          jCr2,
          [jCr2[0] + side * 0.056 * cSp, jCr2[1] + 0.142 * asymH, jCr2[2] - 0.062 * cSp],
          [jCr2[0] + side * 0.042 * cSp, jCr2[1] + 0.285 * asymH, jCr2[2] - 0.105 * cSp],
        ]
      );
    } else if (crownN === 3) {
      // Traditional 3-point Royal Stag Crown cup!
      crownSpecs.push(
        [
          jCr1,
          [jCr1[0] - side * (isLeft ? 0.084 : 0.092) * cSp, jCr1[1] + 0.128 * asymH, jCr1[2] + (isLeft ? 0.082 : 0.068) * cSp],
          [jCr1[0] - side * (isLeft ? 0.172 : 0.184) * cSp, jCr1[1] + 0.258 * asymH, jCr1[2] + (isLeft ? 0.114 : 0.094) * cSp],
        ],
        [
          jCr2,
          [jCr2[0] + side * (isLeft ? 0.020 : 0.008) * cSp, jCr2[1] + 0.160 * asymH, jCr2[2] + (isLeft ? 0.010 : 0.022) * cSp],
          [jCr2[0] - side * (isLeft ? 0.026 : 0.044) * cSp, jCr2[1] + (isLeft ? 0.315 : 0.296) * asymH, jCr2[2] + (isLeft ? 0.030 : 0.048) * cSp],
        ],
        [
          jCr3,
          [jCr3[0] + side * (isLeft ? 0.078 : 0.064) * cSp, jCr3[1] + 0.120 * asymH, jCr3[2] - (isLeft ? 0.075 : 0.086) * cSp],
          [jCr3[0] + side * (isLeft ? 0.060 : 0.044) * cSp, jCr3[1] + (isLeft ? 0.248 : 0.262) * asymH, jCr3[2] - (isLeft ? 0.126 : 0.138) * cSp],
        ]
      );
    } else {
      // Grand 4-point Imperial Crown cup (front-inner, tall-inner, outer-mid, rear-outer!)
      crownSpecs.push(
        [
          jCr1,
          [jCr1[0] - side * 0.096 * cSp, jCr1[1] + 0.122 * asymH, jCr1[2] + 0.092 * cSp],
          [jCr1[0] - side * 0.188 * cSp, jCr1[1] + 0.248 * asymH, jCr1[2] + 0.132 * cSp],
        ],
        [
          jCr2,
          [jCr2[0] - side * 0.018 * cSp, jCr2[1] + 0.168 * asymH, jCr2[2] + 0.024 * cSp],
          [jCr2[0] - side * 0.062 * cSp, jCr2[1] + 0.326 * asymH, jCr2[2] + 0.042 * cSp],
        ],
        [
          jCr2,
          [jCr2[0] + side * 0.074 * cSp, jCr2[1] + 0.145 * asymH, jCr2[2] - 0.016 * cSp],
          [jCr2[0] + side * 0.102 * cSp, jCr2[1] + 0.285 * asymH, jCr2[2] - 0.032 * cSp],
        ],
        [
          jCr3,
          [jCr3[0] + side * 0.048 * cSp, jCr3[1] + 0.118 * asymH, jCr3[2] - 0.092 * cSp],
          [jCr3[0] + side * 0.012 * cSp, jCr3[1] + 0.244 * asymH, jCr3[2] - 0.155 * cSp],
        ]
      );
    }

    for (const [root, mid, tip] of crownSpecs) {
      addForkWeb(root, mid, tanCr, 0.0160 * gMul, 0.97, ptScale);
      addGroovedAntlerTube(
        b, rng, xfArr([root, mid, tip]),
        [0.0142 * sc * gMul, 0.0086 * sc * gMul, 0.0015 * sc],
        [0.0158 * sc * gMul, 0.0094 * sc * gMul, 0.0015 * sc],
        (t, ca, gv) => antlerColor(t, ca, gv, false, 0.97),
        stepA, 0.0096 * ptScale, seedTag, 0.08, true
      );
    }
  }
}

function getStagPollPos(grazingPose: boolean, torsoLenMul = 1.0): Vec3 {
  return grazingPose ? [0.0, 0.28, 1.14 * torsoLenMul] : [0.0, 1.54, 0.78 * torsoLenMul];
}

export function appendRoyalStag(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const dna = deriveRoyalStagDNA(seed);
  const C = dna.coat;
  const rng = createRng(seed ^ 0x51a7c2e3);
  const sc = dna.bodyScale;
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);

  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // =========================================================================
  // CALIBRATED REAL WILD ROYAL STAG SKELETON WITH INDIVIDUAL DNA VARIATION
  // =========================================================================
  const tMul = dna.torsoLenMul;
  const cBulk = dna.chestBulk;
  const nGirth = dna.neckGirth;
  const fzOff = 0.42 * tMul;
  const bzOff = -0.50 * tMul;
  const pollPos: Vec3 = getStagPollPos(grazingPose, tMul);
  const neckMid: Vec3 = grazingPose ? [0.0, 0.68, 0.78 * tMul] : [0.0, 1.25, 0.62 * tMul];
  const headPitch = grazingPose ? 1.28 : dna.headPitch;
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
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp,
  ];

  // Compact, cute, balanced real Red Deer skull (with subtle DNA skull length personality!)
  const hLen = 0.236 * dna.skullLenMul;
  const pCranium = headToLocal(0.0,   0.020, 0.008);
  const pFore    = headToLocal(0.0,   0.014, hLen * 0.34);
  const pBridge  = headToLocal(0.0,  -0.006, hLen * 0.65);
  const pNose    = headToLocal(0.0,  -0.016, hLen * 0.92);
  const pJaw     = headToLocal(0.0,  -0.044, 0.028);
  const pLipLow  = headToLocal(0.0,  -0.034, hLen * 0.84);
  const pPedL    = headToLocal(-0.040, 0.060, -0.012);

  // Poised, strong, realistic standing stance (DNA-varied left/right strides!)
  const fShldX = 0.146 * (0.96 + 0.04 * cBulk), fKneeX = 0.126, fFootX = 0.118;
  const bHipX  = 0.150 * (0.96 + 0.04 * cBulk), bHockX = 0.130, bFootX = 0.122;
  const fStrideL = grazingPose ?  0.080 : dna.fStrideL;
  const fStrideR = grazingPose ? -0.070 : dna.fStrideR;
  const bStrideL = grazingPose ? -0.050 : dna.bStrideL;
  const bStrideR = grazingPose ?  0.050 : dna.bStrideR;

  const boxDist = (
    px: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const qx = px < x0 ? x0 - px : (px > x1 ? px - x1 : 0.0);
    const qy = py < y0 ? y0 - py : (py > y1 ? py - y1 : 0.0);
    const qz = pz < z0 ? z0 - pz : (pz > z1 ? pz - z1 : 0.0);
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };

  const neckX1  = 0.23 * nGirth;
  const neckY0  = Math.min(0.70, neckMid[1] - 0.18, pollPos[1] - 0.12) - 0.03;
  const neckY1  = Math.max(1.24, neckMid[1] + 0.22, pollPos[1] + 0.12) + 0.03;
  const neckZ0  = Math.min(fzOff - 0.16, neckMid[2] - 0.18, pollPos[2] - 0.12) - 0.03;
  const neckZ1  = Math.max(fzOff + 0.36, neckMid[2] + 0.22, pollPos[2] + 0.12) + 0.03;

  const headX1  = 0.12;
  const headY0  = Math.min(pCranium[1] - 0.09, pJaw[1] - 0.08, pNose[1] - 0.05, pLipLow[1] - 0.04) - 0.03;
  const headY1  = Math.max(pCranium[1] + 0.09, pPedL[1] + 0.04) + 0.03;
  const headZ0  = Math.min(pCranium[2] - 0.11, pJaw[2] - 0.09, pPedL[2] - 0.04) - 0.03;
  const headZ1  = Math.max(pNose[2] + 0.06, pBridge[2] + 0.06, pCranium[2] + 0.11) + 0.03;

  const bodyX1  = 0.25 * cBulk;
  const bodyY0  = 0.65;
  const bodyY1  = 1.32;
  const bodyZ0  = bzOff - 0.30;
  const bodyZ1  = fzOff + 0.28;

  const frontX1 = 0.28;
  const frontY0 = 0.02;
  const frontY1 = 1.18;
  const frontZ0 = fzOff - 0.26;
  const frontZ1 = fzOff + 0.24;

  const backX1  = 0.31;
  const backY0  = 0.02;
  const backY1  = 1.20;
  const backZ0  = bzOff - 0.34;
  const backZ1  = bzOff + 0.34;

  const evalStagSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, bodyX1, bodyY0, bodyY1, bodyZ0, bodyZ1);
    const lbNeck  = boxDist(ax, py, pz, 0.0, neckX1, neckY0, neckY1, neckZ0, neckZ1);
    const lbHead  = boxDist(ax, py, pz, 0.0, headX1, headY0, headY1, headZ0, headZ1);
    const lbFront = boxDist(ax, py, pz, 0.0, frontX1, frontY0, frontY1, frontZ0, frontZ1);
    const lbBack  = boxDist(ax, py, pz, 0.0, backX1, backY0, backY1, backZ0, backZ1);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. ATHLETIC WATERTIGHT TORSO (smoother ventral/flank transitions for crisp close-up undercarriage!)
    if (lbBody <= lbMin + 0.20) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 1.078, fzOff - 0.06, 0.162 * cBulk, 0.178, 0.232);
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 1.036, fzOff - 0.02, 0.0, 1.036, bzOff + 0.04, 0.206 * cBulk, 0.194 * cBulk, 1.15);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.960, fzOff - 0.02, 0.176 * cBulk, 0.195 * cBulk, 0.204);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.932, fzOff - 0.04, 0.0, 0.984, bzOff + 0.16, 0.186 * cBulk, 0.158 * cBulk, 1.18);
      const dScapula = sdTaperedCapsule(ax, py, pz, 0.102 * cBulk, 1.125, fzOff - 0.12, 0.142 * cBulk, 0.955, fzOff + 0.01, 0.056, 0.072, 1.24);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 1.035, bzOff - 0.01, 0.176 * cBulk, 0.182, 0.228);
      const dButtock = sdEllipsoid(ax, py, pz, 0.062, 0.948, bzOff - 0.07, 0.132 * cBulk, 0.182, 0.195);

      let dBody = smin(dWithers, dRibs, 0.098);
      dBody = smin(dBody, dChest, 0.098);
      dBody = smin(dBody, dBelly, 0.096);
      dBody = smin(dBody, dScapula, 0.064);
      dBody = smin(dBody, dCroup, 0.090);
      dBody = smin(dBody, dButtock, 0.078);
      d = dBody;
    }

    // 2. SEAMLESS MUSCULAR NECK WITH CONTINUOUS DIRECTIONAL MANE FLUTING (ZERO BEADS, ZERO COLLAR SEAM!)
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.11) {
      const dNeckLo = sdTaperedCapsule(px, py, pz, 0.0, 0.985, fzOff - 0.01, neckMid[0], neckMid[1], neckMid[2], 0.180 * nGirth, 0.134 * nGirth, 1.15);
      const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.020, pollPos[2] - 0.018, 0.134 * nGirth, 0.084, 1.15);
      const dThroat = sdTaperedCapsule(px, py, pz, 0.0, 0.92, fzOff + 0.075, neckMid[0], neckMid[1] + 0.14, neckMid[2] + 0.062, 0.122 * nGirth, 0.068 * nGirth, 1.18);
      let dNeck = smin(dNeckLo, dNeckHi, 0.088);
      dNeck = smin(dNeck, dThroat, 0.086);
      // 2-harmonic anisotropic vertical fur-ridge relief directly inside continuous neck SDF!
      if (!grazingPose && pz > fzOff - 0.10 && py > 0.78 && py < 1.46 && dNeck < 0.025 && dNeck > -0.036) {
        const fFade = smoothstepJS(fzOff - 0.10, fzOff + 0.16, pz)
                    * smoothstepJS(0.78, 0.94, py)
                    * (1.0 - smoothstepJS(1.30, 1.46, py));
        const shaggyFlute = (vnoise3(px * 32.0, py * 8.5, pz * 32.0) - 0.46) * 0.0115
                          + (vnoise3(px * 64.0, py * 18.0, pz * 64.0) - 0.50) * 0.0045;
        dNeck -= shaggyFlute * fFade * dna.maneShag;
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.105);
    }

    // 3. COMPACT, BALANCED, CUTE REAL RED DEER SKULL
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], 0.084, 0.070, 0.088);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], 0.068, 0.058, 0.074);
      const dMuz0  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.002, pCranium[2] + 0.012, pFore[0], pFore[1], pFore[2], 0.070, 0.056, 1.06);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pFore[0], pFore[1] - 0.004, pFore[2], pBridge[0], pBridge[1], pBridge[2], 0.054, 0.041, 1.08);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], 0.040, 0.0315, 0.95);
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.005, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], 0.052, 0.0235, 1.08);
      const dPed   = sdEllipsoid(ax, py, pz, Math.abs(pPedL[0]), pPedL[1], pPedL[2], 0.025, 0.028, 0.025);

      let dHead = smin(dCran, dJaw, 0.038);
      dHead = smin(dHead, dMuz0, 0.034);
      dHead = smin(dHead, dMuz1, 0.030);
      dHead = smin(dHead, dMuz2, 0.026);
      dHead = smin(dHead, dJawLn, 0.026);
      dHead = smin(dHead, dPed, 0.020);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.064);
    }

    // 4. FULLER, STRONG, REALISTIC FRONT LEGS BELOW KNEE
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.08) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.01 + fS * 0.10;
      const eZ  = fzOff - 0.052 + fS * 0.24;
      const kZ  = fzOff - 0.008 + fS * 0.64;
      const fZ  = fzOff - 0.018 + fS * 0.88;
      const pZ  = fzOff + 0.028 + fS;

      const dShld  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.88, 1.00, shZ, fShldX * 0.94, 0.72, eZ, 0.078, 0.098, 0.052, 0.068);
      const dElbow = sdEllipsoid(ax, py, pz, fShldX * 0.94, 0.725, eZ - 0.014, 0.042, 0.046, 0.052);
      const dFArm  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.94, 0.72, eZ, fKneeX, 0.45, kZ, 0.052, 0.066, 0.0275, 0.0340);
      const dCarp  = sdEllipsoid(ax, py, pz, fKneeX, 0.45, kZ + 0.005, 0.0280, 0.0355, 0.0345);
      const dMeta  = sdOvalLimbCapsule(ax, py, pz, fKneeX, 0.45, kZ, fFootX, 0.15, fZ, 0.0228, 0.0288, 0.0198, 0.0252);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.15, fZ - 0.005, 0.0235, 0.0265, 0.0285);
      const dFPast = sdOvalLimbCapsule(ax, py, pz, fFootX, 0.15, fZ, fFootX, 0.050, pZ, 0.0218, 0.0256, 0.0235, 0.0275);

      let dFront = smin(dShld, dElbow, 0.026);
      dFront = smin(dFront, dFArm, 0.032);
      dFront = smin(dFront, dCarp, 0.016);
      dFront = smin(dFront, dMeta, 0.018);
      dFront = smin(dFront, dFFet, 0.014);
      dFront = smin(dFront, dFPast, 0.015);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.074);
    }

    // 5. FULLER, POWERFUL, REALISTIC HIND LEGS BELOW HOCK
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.09) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const stZ = bzOff + 0.13 + bS * 0.20;
      const hkZ = bzOff - 0.162 + bS * 0.56;
      const ftZ = bzOff - 0.086 + bS * 0.86;
      const psZ = bzOff - 0.038 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.86, 1.01, bzOff - 0.01, bHipX * 0.92, 0.75, bzOff + 0.02 + bS * 0.18, 0.120, 0.150, 0.082, 0.108);
      const dStif  = sdEllipsoid(ax, py, pz, bHipX * 0.86, 0.79, stZ, 0.074, 0.098, 0.108);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.92, 0.75, bzOff + 0.01 + bS * 0.18, bHockX, 0.485, hkZ + 0.008, 0.072, 0.096, 0.0290, 0.0405);
      const dAchil = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.86, 0.76, bzOff - 0.11 + bS * 0.24, bHockX, 0.50, hkZ - 0.018, 0.032, 0.044, 0.018, 0.028);
      const dHock  = sdEllipsoid(ax, py, pz, bHockX, 0.49, hkZ - 0.008, 0.0275, 0.0430, 0.0450);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, bHockX, 0.485, hkZ, bFootX, 0.15, ftZ, 0.0242, 0.0332, 0.0205, 0.0268);
      const dBFet  = sdEllipsoid(ax, py, pz, bFootX, 0.15, ftZ - 0.006, 0.0238, 0.0268, 0.0288);
      const dBPast = sdOvalLimbCapsule(ax, py, pz, bFootX, 0.15, ftZ, bFootX, 0.050, psZ, 0.0220, 0.0258, 0.0238, 0.0278);

      let dBack = smin(dThigh, dStif, 0.058);
      dBack = smin(dBack, dGask, 0.046);
      dBack = smin(dBack, dAchil, 0.024);
      dBack = smin(dBack, dHock, 0.018);
      dBack = smin(dBack, dMetat, 0.020);
      dBack = smin(dBack, dBFet, 0.014);
      dBack = smin(dBack, dBPast, 0.015);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.084);
    }

    return d;
  };

  const evalStagGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0022;
    const f1 = evalStagSDF(x + e, y - e, z - e);
    const f2 = evalStagSDF(x - e, y - e, z + e);
    const f3 = evalStagSDF(x - e, y + e, z - e);
    const f4 = evalStagSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  // Smooth continuous cervical rig gradient (0.00 -> 1.00, zero helmet shear!)
  const classifyRig = (x: number, y: number, z: number, _isHead: boolean): [number, number] => {
    const neckAxisT = clamp(((y - 0.96) * 0.84 + (z - (fzOff - 0.02)) * 0.54) / 0.68, 0.0, 1.0);
    const inNeckOrHead = (z > fzOff + 0.02 && y > 0.86) || (y > 1.24 && z > fzOff - 0.06) || (grazingPose && z > fzOff + 0.14);
    if (inNeckOrHead) {
      const smoothW = smoothstepJS(0.06, 0.94, neckAxisT);
      return [1, smoothW];
    }
    if (y < 0.86 && z > 0.06) {
      return [x < 0 ? 2 : 3, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    if (y < 0.86 && z < -0.14) {
      return [x < 0 ? 4 : 5, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL WATERTIGHT SURFACE-VOXEL EXTRACTOR
  // =========================================================================
  const xMin = -0.33, xMax = 0.33;
  const yMin =  0.04, yMax = grazingPose ? 1.32 : 1.74;
  const zMin = bzOff - 0.36, zMax = grazingPose ? 1.50 : (pollPos[2] + hLen + 0.12);
  const B = 0.064;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 5 : 4;
  const subLeg  = isSolo ? 7 : 5;
  const subHead = isSolo ? 9 : 6;

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B;
    const cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B;
      const cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B;
        const cz = z0 + B * 0.5;

        const dBlock = evalStagSDF(cx, cy0, cz);
        if (dBlock < -0.032 && dBlock > -0.076 && cy0 > 0.68) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = cz > fzOff + 0.08 ? C.maneMid : (cz < bzOff - 0.10 ? C.rumpBuff : C.coatRich);
          const shaded = scaleCol(inCol, 0.50);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.038 * sc, rp, seedTag, 0.20);
        }

        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.20 && cy0 > (grazingPose ? 0.01 : 1.18));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.78);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;

              const d0 = evalStagSDF(vx, vy, vz);
              if (Math.abs(d0) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalStagSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalStagGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx;
                y -= step * gy;
                z -= step * gz;
                dVal = evalStagSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.044) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const headMask = smoothstepJS(-0.088, -0.025, hCoord[2])
                             * (1.0 - smoothstepJS(0.115, 0.165, Math.hypot(hCoord[0], hCoord[1])))
                             * smoothstepJS(grazingPose ? 0.01 : 1.38, grazingPose ? 0.06 : 1.47, y);
              const isHeadRegion = headMask > 0.05;
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 3-tap analytical SDF crease AO
              const ao1 = clamp(evalStagSDF(x + nSurf[0] * 0.028, y + nSurf[1] * 0.028, z + nSurf[2] * 0.028) / 0.028, 0.0, 1.0);
              const ao2 = clamp(evalStagSDF(x + nSurf[0] * 0.072, y + nSurf[1] * 0.072, z + nSurf[2] * 0.072) / 0.072, 0.0, 1.0);
              const ao3 = clamp(evalStagSDF(x + nSurf[0] * 0.160, y + nSurf[1] * 0.160, z + nSurf[2] * 0.160) / 0.160, 0.0, 1.0);
              const sdfAO = mix(0.38, 1.0, clamp(ao1 * 0.48 + ao2 * 0.34 + ao3 * 0.18, 0.0, 1.0));

              // Biological directional fur-growth flow field
              let fDir: Vec3;
              if (headMask > 0.5) {
                fDir = hCoord[1] > -0.005 ? headNormLocal(Math.sign(x) * 0.18, -0.20, 0.96) : headNormLocal(Math.sign(x) * 0.25, -0.45, -0.85);
              } else if (y < 0.76) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff - 0.05) {
                fDir = normalize3(Math.sign(x) * 0.16, -0.84, -0.52);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              const strandFine  = fbm3(uAcross * 58.0, uAlong * 8.2, uDepth * 26.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 22.0 + 3.1, uAlong * 5.0 - 1.7, uDepth * 16.0) - 0.5;
              const macroPelage = fbm3(x * 4.2, y * 4.2, z * 4.2) - 0.5;
              const featherN    = (fbm3(x * 11.0, y * 11.0, z * 11.0) - 0.5) * 0.15;

              const normPerturb = headMask > 0.5 ? 0.16 : (y < 0.74 ? 0.19 : 0.33);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.62),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.62),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.62)
              );

              const coatTone = clamp(0.45 + strandFine * 0.70 + tuftClump * 0.46 + macroPelage * 0.34, 0.0, 1.0);
              let col = coatTone < 0.42
                ? mixCol(C.coatDeep, C.coatRich, coatTone / 0.42)
                : mixCol(C.coatRich, C.coatWarm, (coatTone - 0.42) / 0.58);
              col = scaleCol(col, 0.83 + (strandFine + 0.5) * 0.36);
              let sub = 0.24;
              let glyph = strandFine > 0.07 ? 12 : (strandFine < -0.07 ? 3 : (tuftClump > 0.03 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Rich dorsal back shading
              const dorsalM = smoothstepJS(0.55, 0.95, nSurf[1]) * (1.0 - smoothstepJS(bzOff - 0.18, bzOff - 0.28, z));
              col = mixCol(col, C.coatDeep, dorsalM * 0.52);

              // 2. Natural dark lower legs & knees
              if (y < 0.78) {
                const legUpper = smoothstepJS(0.78, 0.48, y);
                const legLower = smoothstepJS(0.56, 0.24, y);
                col = mixCol(col, C.legMid, legUpper * 0.74);
                col = mixCol(col, C.legDark, legLower * 0.88);
                if (legLower > 0.36) {
                  sub = 0.44;
                  glyph = 7;
                }
              }

              // 3. SILKY SEAMLESS UNDERCARRIAGE / BELLY BLEND (eliminates the 00:16 horizontal seam!)
              const bellyMaskY = smoothstepJS(0.98, 0.76, y + featherN * 0.45);
              const bellyMaskN = smoothstepJS(-0.08, -0.78, nSurf[1] + strandFine * 0.22);
              const bellyMaskZ = smoothstepJS(bzOff - 0.04, bzOff + 0.14, z) * (1.0 - smoothstepJS(fzOff + 0.06, fzOff + 0.22, z));
              const bellyW = clamp(bellyMaskY * bellyMaskN * bellyMaskZ, 0.0, 1.0);
              if (bellyW > 0.02) {
                // Smoothly grades from warm buff rear flank -> rich dark ventral midline with fur-grain feathering!
                const rearFlank = smoothstepJS(0.10, -0.34, z + featherN * 0.6) * smoothstepJS(0.04, 0.15, Math.abs(x));
                const ventralCore = smoothstepJS(-0.45, -0.88, nSurf[1]);
                let bellyCol = mixCol(C.flankBuff, C.bellyDark, clamp(ventralCore * 0.85 + (1.0 - rearFlank) * 0.55, 0.0, 0.92));
                bellyCol = scaleCol(bellyCol, 0.88 + (strandFine + 0.5) * 0.24);
                col = mixCol(col, bellyCol, bellyW * 0.86);
                sub = ventralCore > 0.5 ? 0.38 : 0.26;
              }

              // 4. RICH LAYERED DIRECTIONAL NECK & THROAT FUR (100% SEAMLESS, ZERO BEADS OR COLLAR!)
              const neckBlendZ = smoothstepJS(fzOff - 0.28, fzOff + 0.16, z + featherN);
              const neckBlendY = smoothstepJS(0.72, 0.94, y + featherN * 0.5) * (1.0 - headMask * 0.84);
              const neckWeight = clamp(neckBlendZ * neckBlendY, 0.0, 1.0);
              if (neckWeight > 0.02) {
                const frontBias = smoothstepJS(0.48, -0.35, nSurf[1]) * 0.38 + 0.62;
                const strandStr = clamp(0.46 + strandFine * 0.92 + tuftClump * 0.62, 0.0, 1.0);
                let neckCol = mixCol(C.maneRoot, C.maneMid, clamp(strandStr * 1.15, 0.0, 1.0));
                neckCol = mixCol(neckCol, C.maneTip, smoothstepJS(0.52, 0.92, strandStr) * 0.70);
                col = mixCol(col, neckCol, neckWeight * frontBias * 0.86);
                if (neckWeight > 0.40) {
                  sub = 0.38;
                  glyph = strandStr > 0.50 ? 7 : 3;
                }
              }

              // 5. Soft feathery golden-buff rump mirror with natural dark hamstring border
              if (z < bzOff - 0.03 && y > 0.70) {
                const rumpNoise = (fbm3(x * 16, y * 16, z * 16) - 0.5) * 0.028;
                const rearFacing = smoothstepJS(-0.20, -0.60, nSurf[2]);
                const yT = clamp((y - 0.72) / 0.42, 0.0, 1.0);
                const shieldHalfW = 0.038 + Math.sin(safePow(yT, 0.80) * Math.PI) * 0.098;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.68, shieldHalfW * 1.18, absX))
                               * smoothstepJS(0.72, 0.82, y)
                               * (1.0 - smoothstepJS(1.06, 1.16, y))
                               * rearFacing;
                const latEdge = smoothstepJS(shieldHalfW * 0.88, shieldHalfW * 1.16, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.28, shieldHalfW * 1.65, absX))
                              * smoothstepJS(0.70, 0.80, y)
                              * (1.0 - smoothstepJS(1.00, 1.10, y))
                              * smoothstepJS(-0.10, -0.48, nSurf[2]);
                if (latEdge > 0.08) col = mixCol(col, C.rumpEdge, latEdge * 0.78);
                if (inShield > 0.06) {
                  const rCol = mixCol(C.rumpBuff, C.rumpCore, smoothstepJS(0.25, 0.85, inShield) * 0.65);
                  col = mixCol(col, rCol, inShield * 0.92);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. CUTE COMPACT RED DEER FACE WITH RICH DARK FOREHEAD BLAZE & DELICATE EYE RIMS
              if (headMask > 0.02) {
                const uH = clamp((hCoord[2] + 0.080) / (hLen + 0.080), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                let hCol = mixCol(C.faceCrown, C.faceCheek, clamp(smoothstepJS(0.20, 0.58, uH) * 0.68 + strandFine * 0.42, 0.0, 1.0));
                if (uH > 0.48) {
                  hCol = mixCol(hCol, C.muzzleFur, smoothstepJS(0.48, 0.88, uH) * 0.82);
                }
                // Rich dark chestnut forehead-crown & upper nasal bridge blaze (11032, 10998_2!)
                if (hy > -0.002 && absHx < 0.036 && uH > 0.08 && uH < 0.88) {
                  hCol = mixCol(hCol, C.faceCrown, (1.0 - smoothstepJS(0.010, 0.036, absHx)) * 0.66);
                }
                // Delicate warm pale eyelid halo framing the expressive dark almond eyes
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * 0.34) * 1.0, (hy - 0.012) * 1.25);
                if (absHx > 0.044 && dEyeOrb < 0.035) {
                  const rimM = smoothstepJS(0.015, 0.023, dEyeOrb) * (1.0 - smoothstepJS(0.026, 0.035, dEyeOrb));
                  hCol = mixCol(hCol, C.maneTip, rimM * 0.54);
                }
                // Subtle dark preorbital tear-gland slit ahead of inner eye corner
                const dTear = Math.hypot((hCoord[2] - hLen * 0.47) * 0.92, (hy - 0.000) * 2.5);
                if (absHx > 0.036 && dTear < 0.012) {
                  hCol = mixCol(hCol, COL_STAG_NOSE, (1.0 - dTear / 0.012) * 0.74);
                }

                col = mixCol(col, hCol, headMask);

                // Compact rounded velvety moist BLACK nose pad + clean comma nostrils + philtrum cleft!
                const noseFront = smoothstepJS(0.895, 0.942, uH);
                const noseUpper = smoothstepJS(-0.025, -0.016, hy) * (1.0 - smoothstepJS(0.001, 0.011, hy));
                const noseW = hy > -0.017 ? 0.0260 : 0.012;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.76, noseW * 1.12, absHx)) * headMask;
                if (noseMask > 0.24) {
                  const dNostril = Math.hypot((absHx - 0.0125) * 1.15, (hy - (-0.0105)) * 1.45);
                  const philtrum = (absHx < 0.0030 && hy < -0.013 && uH > 0.928);
                  if ((dNostril < 0.0076 && uH > 0.918) || philtrum) {
                    col = COL_STAG_NOSTRIL;
                    sub = 0.84;
                  } else {
                    const peb = (vnoise3(x * 260.0, y * 260.0, z * 260.0) - 0.5) * 0.22;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_STAG_NOSE, clamp(noseMask * 1.18, 0.0, 1.0));
                    sub = 0.95;
                  }
                  glyph = 0;
                } else if (headMask > 0.4) {
                  const mouthSeam = smoothstepJS(0.70, 0.82, uH) * (1.0 - smoothstepJS(0.95, 0.99, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.008, Math.abs(hy - (-0.026))));
                  if (mouthSeam > 0.16) {
                    col = mixCol(col, COL_STAG_LIP_DARK, mouthSeam * 0.82);
                  }
                  if (uH > 0.74 && hy < -0.023) {
                    const chinM = smoothstepJS(0.78, 0.89, uH) * (1.0 - smoothstepJS(0.016, 0.027, absHx));
                    const latLipSpot = smoothstepJS(0.74, 0.84, uH) * (1.0 - smoothstepJS(0.91, 0.97, uH))
                                     * smoothstepJS(0.013, 0.020, absHx) * (1.0 - smoothstepJS(0.025, 0.035, absHx))
                                     * smoothstepJS(-0.042, -0.025, hy);
                    if (chinM > 0.14) {
                      col = mixCol(col, C.chinCream, chinM * 0.84);
                      sub = 0.62;
                      glyph = 10;
                    }
                    if (latLipSpot > 0.14) {
                      col = mixCol(col, COL_STAG_LIP_DARK, latLipSpot * 0.84);
                      sub = 0.44;
                    }
                  }
                }
              }

              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              const [r, g, bl] = jitterCol(col, rng, 0.010);
              const [pxW, pyW, pzW] = xf(x, y, z);
              const [nxW, nyW, nzW] = xfn(finalN[0], finalN[1], finalN[2]);
              const ptSz = cell * (isHeadRegion ? 2.22 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED CLEANLY ON THE COMPACT CUTE SKULL
  // =========================================================================

  // 1. EXPRESSIVE ALMOND-SHAPED GLOSSY DARK DEER EYES
  const eyeZ = hLen * 0.34;
  for (const side of [-1, 1]) {
    let ex = side * 0.072;
    const ey = 0.012;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalStagSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = 0.0205;
    const eYaw = side * 0.74;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { fx: 0.36, fy: 0.20, n: 14, col: [0.002, 0.002, 0.003] as Vec3, sub: 0.99, out: 0.0066 },
      { fx: 0.65, fy: 0.48, n: 22, col: [0.012, 0.006, 0.004] as Vec3, sub: 0.98, out: 0.0055 },
      { fx: 0.94, fy: 0.72, n: 30, col: [0.036, 0.018, 0.008] as Vec3, sub: 0.97, out: 0.0038 },
      { fx: 1.12, fy: 0.86, n: 36, col: [0.014, 0.009, 0.007] as Vec3, sub: 0.30, out: 0.0018 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.fy;
        const du = Math.cos(a) * eyeR * rg.fx;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.32);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0078 * sc, 1.0, seedTag, rg.sub);
      }
    }
    const cLoc = headToLocal(ex + side * 0.0072 * ec, ey + 0.0036, eyeZ + 0.0072 * es + 0.0026);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.96, 0.97, 1.00, 1, 0, 0.0048 * sc, 1.0, seedTag, 0.99);
  }

  // 2. NATURAL FURRY LEAF-SHAPED TULIP DEER EARS (DNA-VARIED INDEPENDENT ANGLES & SCALE!)
  const earLen = 0.188 * dna.earScale;
  const earMaxW = 0.096 * dna.earScale;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.062, 0.032, -0.038];
    const eDir = isLeft ? dna.earDirL : dna.earDirR;
    const rawCup: Vec3 = isLeft ? [-0.18, -0.05, 0.98] : [0.26, -0.09, 0.96];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(34 * Math.max(0.75, detailMul));
    const vSteps = Math.round(18 * Math.max(0.75, detailMul));
    const earPtSz = (0.0145 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      for (let iv = 0; iv <= vSteps; ++iv) {
        const u = clamp((iu + (rng() - 0.5) * 0.85) / uSteps, 0.0, 1.0);
        const v = clamp(((iv + (rng() - 0.5) * 0.85) / vSteps) * 2.0 - 1.0, -1.0, 1.0);
        const absV = Math.abs(v);
        const env = u < 0.26
          ? mix(0.32, 1.0, safePow(u / 0.26, 0.72))
          : safePow(Math.sin(clamp((1.0 - u) / 0.74, 0.0, 1.0) * Math.PI * 0.5), 0.78);
        const halfW = earMaxW * 0.5 * Math.max(0.05, env);
        const arch = Math.sin(u * Math.PI) * 0.010;
        const cupDepth = (1.0 - v * v) * 0.020 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI);

        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0072, 0.0030, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.34),
            eCup[1] * surf + eWid[1] * (v * 0.34),
            eCup[2] * surf + eWid[2] * (v * 0.34)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.76, 1.0, u) * 0.82 + smoothstepJS(0.78, 0.98, absV) * 0.76;
          const hairNoise = fbm3(u * 14.0, v * 12.0, side * 3.7);
          const creamTufts = clamp(
            ((1.0 - smoothstepJS(0.20, 0.76, u)) * 0.78 + smoothstepJS(0.36, 0.76, absV) * 0.65)
            * (0.65 + hairNoise * 0.70) * (1.0 - smoothstepJS(0.78, 0.94, absV)),
            0.0, 1.0
          );
          const innerDepthShade = surf > 0 ? mix(0.68, 1.0, absV * 0.45 + u * 0.55) : 1.0;

          let col: Vec3;
          if (surf > 0) {
            col = mixCol(COL_STAG_EAR_INNER, COL_STAG_EAR_HAIR, creamTufts * 0.90);
            col = scaleCol(mixCol(col, C.earBack, clamp(rimDark, 0.0, 0.92)), innerDepthShade);
          } else {
            col = mixCol(C.earBack, C.maneRoot, clamp(rimDark * 0.75 + 0.14, 0.0, 0.94));
          }
          col = jitterCol(col, rng, 0.011);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.60 : 0.28);
        }
      }
    }
  }

  // 3. BIOLOGICALLY UNIQUE DNA-DRIVEN ANTLER RACK (9 TO 16 POINTS!)
  const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
    const hl = headToLocal(lx, ly, lz);
    return xf(hl[0], hl[1], hl[2]);
  };
  addRoyalStagAntlerRack(b, rng, [0.0, 0.026, -0.012], xfAntler, sc, seedTag, detailMul, dna);

  // 4. DISTINCT PLUMP FLUFFY SHORT RUSSET-CRESTED DEER TAIL ARCHING CLEANLY OVER RUMP MIRROR (00:03, 00:12!)
  const tailZ0 = bzOff - 0.188;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.062, tailZ0), xf(0.0, 0.952, tailZ0 - 0.088), xf(0.0, 0.842, tailZ0 - 0.076)],
    [0.056 * sc, 0.048 * sc, 0.017 * sc],
    [0.040 * sc, 0.036 * sc, 0.015 * sc],
    0, 0.0, 1.0,
    (t, _ca, sa) => {
      const upperCol = mixCol(C.coatDeep, C.coatRich, 0.35 + t * 0.35);
      return {
        col: sa > -0.22 ? upperCol : C.rumpCore,
        sub: sa > -0.22 ? 0.24 : 0.64,
        glyph: 12,
      };
    },
    0.0065 * sc, (0.0200 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 5. FOUR SOLID FULLER DARK CHARCOAL-BLACK CLOVEN HOOVES + CORONET CUFFS + REAR DEWCLAWS AT y = 0.000!
  addRoyalStagClovenHoof(b, rng, xf(-fFootX, 0.000, fzOff + 0.028 + fStrideL), yawRad, sc, 2, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( fFootX, 0.000, fzOff + 0.028 + fStrideR), yawRad, sc, 3, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf(-bFootX, 0.000, bzOff - 0.038 + bStrideL), yawRad, sc, 4, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( bFootX, 0.000, bzOff - 0.038 + bStrideR), yawRad, sc, 5, seedTag, C.legDark);
}



// =============================================================================
// 4. MASTER ANATOMICAL GRACEFUL HIND (Cervus elaphus) v17 — PHOTOREALISTIC CUTE DOE + DNA
//    * Built to Royal Stag v11+ craftsmanship standard with user-directed proportions:
//      1. Fuller, plush, well-fed athletic legs & velvety rounded doe neck (zero skinny sticks!).
//      2. Cute compact short muzzle (hLen = 0.212 m), soft rounded cheeks, big warm inset almond
//         eyes with bright catchlight, dark smoky nasal bridge blaze, wet black nose & furry tulip ears.
//      3. Recessed smooth inguinal stifle & clean flank tuck-up (eliminates v6 protruding ball lump).
//      4. Cool ash-taupe / soft grey-tan neck blending organically into warm russet shoulders,
//         feathered warm-cream belly, dark smoky lower shins, compact dark-bordered buff rump mirror
//         and plump fluffy russet-crested deer tail (1,300+ isolated tail points).
//      5. High-density combed fur-flow surface (~60K points, 3-tap SDF crease AO, zero speckles)
//         and 5 wild biological coat/build DNA morphs wired 1:1 to all 8 v15 animations.
// =============================================================================

export interface GracefulHindCoatPalette {
  morphName: string;
  coatDeep: Vec3;
  coatRich: Vec3;
  coatWarm: Vec3;
  dorsalSpine: Vec3;
  neckRoot: Vec3;      // Soft smoky ash-taupe neck & brisket transitioning into russet shoulders
  neckMid: Vec3;
  neckTip: Vec3;
  flankBuff: Vec3;
  bellyCream: Vec3;
  legMid: Vec3;
  legDark: Vec3;
  rumpBuff: Vec3;
  rumpCore: Vec3;
  rumpEdge: Vec3;      // Dark chocolate-charcoal lateral frame around rump mirror
  faceCrown: Vec3;     // Dark smoky forehead & nasal bridge blaze
  faceCheek: Vec3;
  muzzleFur: Vec3;
  chinCream: Vec3;
  earBack: Vec3;
}

const COL_HIND_NOSE: Vec3      = [0.016, 0.014, 0.015];
const COL_HIND_NOSTRIL: Vec3   = [0.005, 0.004, 0.005];
const COL_HIND_LIP_DARK: Vec3  = [0.022, 0.016, 0.014];
const COL_HIND_EAR_INNER: Vec3 = [0.225, 0.168, 0.138];
const COL_HIND_EAR_HAIR: Vec3  = [0.545, 0.480, 0.400];

const HIND_COAT_MORPHS: GracefulHindCoatPalette[] = [
  {
    morphName: 'RUSSET',
    coatDeep:    [0.122, 0.056, 0.024],
    coatRich:    [0.248, 0.115, 0.045],
    coatWarm:    [0.348, 0.174, 0.072],
    dorsalSpine: [0.088, 0.045, 0.024],
    neckRoot:    [0.108, 0.080, 0.062],
    neckMid:     [0.198, 0.150, 0.116],
    neckTip:     [0.320, 0.262, 0.212],
    flankBuff:   [0.325, 0.228, 0.148],
    bellyCream:  [0.425, 0.340, 0.248],
    legMid:      [0.152, 0.098, 0.064],
    legDark:     [0.068, 0.047, 0.034],
    rumpBuff:    [0.505, 0.370, 0.228],
    rumpCore:    [0.655, 0.530, 0.368],
    rumpEdge:    [0.064, 0.038, 0.024],
    faceCrown:   [0.084, 0.057, 0.040],
    faceCheek:   [0.220, 0.152, 0.104],
    muzzleFur:   [0.180, 0.136, 0.102],
    chinCream:   [0.490, 0.410, 0.308],
    earBack:     [0.068, 0.048, 0.036],
  },
  {
    morphName: 'CHESTNUT',
    coatDeep:    [0.100, 0.044, 0.019],
    coatRich:    [0.208, 0.088, 0.035],
    coatWarm:    [0.304, 0.140, 0.056],
    dorsalSpine: [0.072, 0.035, 0.019],
    neckRoot:    [0.090, 0.066, 0.050],
    neckMid:     [0.170, 0.125, 0.096],
    neckTip:     [0.286, 0.228, 0.184],
    flankBuff:   [0.290, 0.198, 0.126],
    bellyCream:  [0.390, 0.304, 0.218],
    legMid:      [0.132, 0.082, 0.052],
    legDark:     [0.056, 0.039, 0.028],
    rumpBuff:    [0.475, 0.344, 0.208],
    rumpCore:    [0.615, 0.490, 0.338],
    rumpEdge:    [0.056, 0.033, 0.020],
    faceCrown:   [0.074, 0.049, 0.034],
    faceCheek:   [0.192, 0.128, 0.086],
    muzzleFur:   [0.158, 0.115, 0.086],
    chinCream:   [0.460, 0.380, 0.284],
    earBack:     [0.058, 0.040, 0.030],
  },
  {
    morphName: 'TAWNY',
    coatDeep:    [0.140, 0.078, 0.036],
    coatRich:    [0.272, 0.148, 0.066],
    coatWarm:    [0.376, 0.215, 0.100],
    dorsalSpine: [0.102, 0.059, 0.032],
    neckRoot:    [0.124, 0.096, 0.075],
    neckMid:     [0.226, 0.176, 0.140],
    neckTip:     [0.352, 0.294, 0.240],
    flankBuff:   [0.358, 0.265, 0.178],
    bellyCream:  [0.458, 0.376, 0.280],
    legMid:      [0.170, 0.116, 0.078],
    legDark:     [0.080, 0.055, 0.040],
    rumpBuff:    [0.540, 0.410, 0.260],
    rumpCore:    [0.685, 0.565, 0.404],
    rumpEdge:    [0.078, 0.048, 0.030],
    faceCrown:   [0.096, 0.069, 0.048],
    faceCheek:   [0.246, 0.175, 0.120],
    muzzleFur:   [0.202, 0.155, 0.116],
    chinCream:   [0.515, 0.435, 0.334],
    earBack:     [0.078, 0.056, 0.042],
  },
  {
    morphName: 'HEATHER',
    coatDeep:    [0.098, 0.062, 0.039],
    coatRich:    [0.188, 0.112, 0.068],
    coatWarm:    [0.272, 0.162, 0.098],
    dorsalSpine: [0.072, 0.047, 0.033],
    neckRoot:    [0.098, 0.080, 0.067],
    neckMid:     [0.184, 0.150, 0.128],
    neckTip:     [0.302, 0.260, 0.226],
    flankBuff:   [0.298, 0.230, 0.174],
    bellyCream:  [0.398, 0.336, 0.270],
    legMid:      [0.135, 0.096, 0.072],
    legDark:     [0.060, 0.045, 0.036],
    rumpBuff:    [0.460, 0.360, 0.256],
    rumpCore:    [0.600, 0.500, 0.386],
    rumpEdge:    [0.056, 0.040, 0.029],
    faceCrown:   [0.074, 0.055, 0.043],
    faceCheek:   [0.192, 0.145, 0.108],
    muzzleFur:   [0.162, 0.128, 0.104],
    chinCream:   [0.450, 0.386, 0.316],
    earBack:     [0.058, 0.044, 0.036],
  },
  {
    morphName: 'CINNAMON',
    coatDeep:    [0.130, 0.064, 0.028],
    coatRich:    [0.258, 0.124, 0.052],
    coatWarm:    [0.362, 0.184, 0.080],
    dorsalSpine: [0.092, 0.049, 0.026],
    neckRoot:    [0.114, 0.084, 0.064],
    neckMid:     [0.208, 0.156, 0.122],
    neckTip:     [0.330, 0.270, 0.218],
    flankBuff:   [0.340, 0.244, 0.160],
    bellyCream:  [0.440, 0.354, 0.264],
    legMid:      [0.160, 0.104, 0.066],
    legDark:     [0.072, 0.049, 0.034],
    rumpBuff:    [0.520, 0.384, 0.240],
    rumpCore:    [0.670, 0.545, 0.384],
    rumpEdge:    [0.070, 0.042, 0.026],
    faceCrown:   [0.088, 0.059, 0.040],
    faceCheek:   [0.232, 0.158, 0.106],
    muzzleFur:   [0.188, 0.140, 0.106],
    chinCream:   [0.500, 0.420, 0.318],
    earBack:     [0.072, 0.050, 0.036],
  },
];

export interface GracefulHindDNA {
  bodyScale: number;
  torsoLenMul: number;
  bodyPlush: number;
  neckFullness: number;
  skullLenMul: number;
  earScale: number;
  earDirL: Vec3;
  earDirR: Vec3;
  headPitchAlert: number;
  fStrideL: number;
  fStrideR: number;
  bStrideL: number;
  bStrideR: number;
  coat: GracefulHindCoatPalette;
  dnaLabel: string;
}

export function deriveGracefulHindDNA(seed: number): GracefulHindDNA {
  if (seed === 20261218) {
    return {
      bodyScale: 0.91,
      torsoLenMul: 1.00,
      bodyPlush: 1.00,
      neckFullness: 1.00,
      skullLenMul: 1.00,
      earScale: 1.00,
      earDirL: normalize3(-0.62, 0.76, -0.09),
      earDirR: normalize3( 0.62, 0.76, -0.09),
      headPitchAlert: 0.18,
      fStrideL:  0.044,
      fStrideR: -0.044,
      bStrideL: -0.046,
      bStrideR:  0.046,
      coat: HIND_COAT_MORPHS[0],
      dnaLabel: 'HIGHLAND · RUSSET',
    };
  }

  const r = createRng((seed ^ 0x6b4e92a7) >>> 0);
  const coat = HIND_COAT_MORPHS[Math.floor(r() * HIND_COAT_MORPHS.length)];
  const bodyScale = 0.88 + r() * 0.06;
  const torsoLenMul = 0.96 + r() * 0.08;
  const bodyPlush = 0.96 + r() * 0.10;
  const neckFullness = 0.95 + r() * 0.11;
  const skullLenMul = 0.96 + r() * 0.07;
  const earScale = 0.95 + r() * 0.12;
  const earDirL = normalize3(-0.56 - r() * 0.14, 0.70 + r() * 0.12, -0.04 - r() * 0.10);
  const earDirR = normalize3( 0.56 + r() * 0.14, 0.70 + r() * 0.12, -0.04 - r() * 0.10);
  const headPitchAlert = 0.15 + r() * 0.06;
  const sgn = r() > 0.5 ? 1 : -1;
  const fS = (0.030 + r() * 0.028) * sgn;
  const bS = (0.032 + r() * 0.030) * -sgn;

  const buildTag =
    neckFullness > 1.02 ? 'PLUSH' :
    (torsoLenMul > 1.02 ? 'HIGHLAND' : (bodyPlush > 1.01 ? 'MEADOW' : 'WOODLAND'));

  return {
    bodyScale,
    torsoLenMul,
    bodyPlush,
    neckFullness,
    skullLenMul,
    earScale,
    earDirL,
    earDirR,
    headPitchAlert,
    fStrideL:  fS,
    fStrideR: -fS,
    bStrideL:  bS,
    bStrideR: -bS,
    coat,
    dnaLabel: `${buildTag} · ${coat.morphName}`,
  };
}

function getHindPollPos(grazingPose: boolean, torsoLenMul = 1.0): Vec3 {
  if (grazingPose) return [0.0, 0.31, 0.37 * torsoLenMul + 0.65];
  return [0.0, 1.54, 0.37 * torsoLenMul + 0.35];
}

export function appendGracefulHind(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0,
  oy = 0.0,
  oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const dna = deriveGracefulHindDNA(seed);
  const C = dna.coat;
  const rng = createRng((seed ^ 0x41d8c5e9) >>> 0);

  const sc = dna.bodyScale;
  const tMul = dna.torsoLenMul;
  const plush = dna.bodyPlush;
  const nFull = dna.neckFullness;

  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // Anatomical landmarks (matched 1:1 with v15 8-state animation rig!)
  const fzOff = 0.37 * tMul;
  const bzOff = -0.45 * tMul;
  const pollPos: Vec3 = getHindPollPos(grazingPose, tMul);
  // Smooth straight-diagonal grazing cervical line (ZERO kink, ZERO V-notch!)
  const neckMid: Vec3 = grazingPose
    ? [0.0, 0.64, fzOff + 0.34]
    : [0.0, 1.27, fzOff + 0.20];

  const headPitch = grazingPose ? 0.84 : dna.headPitchAlert;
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

  // Cute compact short doe skull & muzzle (hLen = 0.212 m -> adorable soft face, never long/pointy!)
  const hLen = 0.212 * dna.skullLenMul;
  const pCranium = headToLocal(0.0,   0.010,  0.004);
  const pJaw     = headToLocal(0.0,  -0.042,  0.036);
  const pFore    = headToLocal(0.0,   0.012,  hLen * 0.34);
  const pBridge  = headToLocal(0.0,  -0.005,  hLen * 0.65);
  const pNose    = headToLocal(0.0,  -0.014,  hLen * 0.93);
  const pLipLow  = headToLocal(0.0,  -0.032,  hLen * 0.85);
  const pBrowL   = headToLocal(0.050, 0.030,  hLen * 0.31);

  const fShldX = 0.118 * plush, fKneeX = 0.104 * plush, fFootX = 0.098;
  const bHipX  = 0.124 * plush, bHockX = 0.108 * plush, bFootX = 0.102;
  const fStrideL = grazingPose ?  0.13 : dna.fStrideL;
  const fStrideR = grazingPose ? -0.09 : dna.fStrideR;
  const bStrideL = grazingPose ? -0.03 : dna.bStrideL;
  const bStrideR = grazingPose ?  0.03 : dna.bStrideR;

  const boxDist = (
    ax: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const dx = Math.max(x0 - ax, 0.0, ax - x1);
    const dy = Math.max(y0 - py, 0.0, py - y1);
    const dz = Math.max(z0 - pz, 0.0, pz - z1);
    return Math.hypot(dx, dy, dz);
  };

  const evalHindSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, 0.28, 0.66, 1.26, bzOff - 0.32, fzOff + 0.28);
    const lbNeck  = boxDist(ax, py, pz, 0.0, 0.23, grazingPose ? 0.14 : 0.76, 1.66, fzOff - 0.18, grazingPose ? 1.32 : pollPos[2] + 0.16);
    const lbHead  = boxDist(ax, py, pz, 0.0, 0.17, grazingPose ? 0.00 : 1.24, grazingPose ? 0.56 : 1.72, pollPos[2] - 0.16, pollPos[2] + hLen + 0.10);
    const lbFront = boxDist(ax, py, pz, 0.0, 0.25, 0.02, 1.16, fzOff - 0.24, fzOff + 0.26);
    const lbBack  = boxDist(ax, py, pz, 0.0, 0.28, 0.02, 1.20, bzOff - 0.34, bzOff + 0.32);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. HEALTHY, WELL-FED, SOFTLY ROUNDED DOE TORSO (plush ribs, rounded chest, smooth flank tuck-up)
    if (lbBody <= lbMin + 0.20) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 1.072, fzOff - 0.05, 0.144 * plush, 0.158, 0.218);
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 1.040, fzOff - 0.01, 0.0, 1.044, bzOff + 0.05, 0.184 * plush, 0.172 * plush, 1.14);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.960, fzOff + 0.00, 0.148 * plush, 0.176, 0.204);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.944, fzOff - 0.02, 0.0, 0.998, bzOff + 0.15, 0.164 * plush, 0.138 * plush, 1.18);
      const dScapula = sdTaperedCapsule(ax, py, pz, 0.088 * plush, 1.102, fzOff - 0.10, 0.116 * plush, 0.955, fzOff + 0.02, 0.050, 0.064, 1.22);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 1.044, bzOff - 0.01, 0.154 * plush, 0.166, 0.222);
      const dButtock = sdEllipsoid(ax, py, pz, 0.048, 0.966, bzOff - 0.075, 0.108 * plush, 0.160, 0.178);

      let dBody = smin(dWithers, dRibs, 0.094);
      dBody = smin(dBody, dChest, 0.092);
      dBody = smin(dBody, dBelly, 0.092);
      dBody = smin(dBody, dScapula, 0.060);
      dBody = smin(dBody, dCroup, 0.088);
      dBody = smin(dBody, dButtock, 0.076);
      d = dBody;
    }

    // 2. PLUSH, FULL, VELVETY CURVED DOE NECK ("a little bit fatty in neck", graceful S-sweep!)
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.10) {
      const rLo  = 0.146 * nFull;
      const rMid = 0.104 * nFull;
      const rTop = 0.074 * nFull;
      const dNeckLo = sdOvalLimbCapsule(px, py, pz, 0.0, 0.992, fzOff + 0.00, neckMid[0], neckMid[1], neckMid[2], rLo * 0.88, rLo * 1.10, rMid * 0.88, rMid * 1.10);
      const dNeckHi = sdOvalLimbCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.018, pollPos[2] - 0.015, rMid * 0.88, rMid * 1.10, rTop * 0.90, rTop * 1.06);
      // Soft rounded anterior brisket-to-throat curve (follows sleek ventral underside when grazing -> ZERO hump!)
      const dThroat = grazingPose
        ? sdTaperedCapsule(px, py, pz, 0.0, 0.875, fzOff + 0.055, neckMid[0], neckMid[1] - 0.055, neckMid[2] - 0.030, 0.092 * nFull, 0.060 * nFull, 1.12)
        : sdTaperedCapsule(px, py, pz, 0.0, 0.930, fzOff + 0.096, neckMid[0], neckMid[1] + 0.09, neckMid[2] + 0.046, 0.108 * nFull, 0.066 * nFull, 1.15);
      let dNeck = smin(dNeckLo, dNeckHi, 0.082);
      dNeck = smin(dNeck, dThroat, 0.084);
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.100);
    }

    // 3. CUTE COMPACT SHORT DOE SKULL & SOFT CHEEKS ("shorten the length of mouth to make it cuteipie!")
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], 0.078, 0.068, 0.084);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], 0.064, 0.056, 0.068);
      const dMuz0  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.002, pCranium[2] + 0.010, pFore[0], pFore[1], pFore[2], 0.065, 0.053, 1.04);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pFore[0], pFore[1] - 0.003, pFore[2], pBridge[0], pBridge[1], pBridge[2], 0.051, 0.039, 1.06);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], 0.038, 0.0295, 0.96);
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.004, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], 0.049, 0.0225, 1.06);
      const dBrow  = sdEllipsoid(ax, py, pz, pBrowL[0], pBrowL[1], pBrowL[2], 0.024, 0.016, 0.030);

      let dHead = smin(dCran, dJaw, 0.038);
      dHead = smin(dHead, dMuz0, 0.034);
      dHead = smin(dHead, dMuz1, 0.030);
      dHead = smin(dHead, dMuz2, 0.025);
      dHead = smin(dHead, dJawLn, 0.025);
      dHead = smin(dHead, dBrow, 0.020);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.058);
    }

    // 4. FULL, SOLID, SLIGHTLY PLUSH FRONT LEGS (healthy Royal-Stag-caliber athletic limbs, zero toothpicks!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.08) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.014 + fS * 0.12;
      const eZ  = fzOff - 0.042 + fS * 0.25;
      const kZ  = fzOff + 0.002 + fS * 0.64;
      const fZ  = fzOff - 0.006 + fS * 0.86;
      const pZ  = fzOff + 0.036 + fS;

      const dShld  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.86, 0.99, shZ, fShldX * 0.92, 0.72, eZ, 0.074, 0.094, 0.050, 0.066);
      const dElbow = sdEllipsoid(ax, py, pz, fShldX * 0.92, 0.725, eZ - 0.012, 0.040, 0.044, 0.050);
      const dFArm  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.92, 0.72, eZ, fKneeX, 0.445, kZ, 0.050, 0.064, 0.0275, 0.0345);
      const dCarp  = sdEllipsoid(ax, py, pz, fKneeX, 0.445, kZ + 0.004, 0.0275, 0.034, 0.033);
      const dMeta  = sdOvalLimbCapsule(ax, py, pz, fKneeX, 0.445, kZ, fFootX, 0.148, fZ, 0.0232, 0.0292, 0.0204, 0.0258);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.148, fZ - 0.004, 0.0232, 0.0260, 0.0280);
      const dFPast = sdOvalLimbCapsule(ax, py, pz, fFootX, 0.148, fZ, fFootX, 0.048, pZ, 0.0218, 0.0258, 0.0228, 0.0270);

      let dFront = smin(dShld, dElbow, 0.026);
      dFront = smin(dFront, dFArm, 0.032);
      dFront = smin(dFront, dCarp, 0.016);
      dFront = smin(dFront, dMeta, 0.018);
      dFront = smin(dFront, dFFet, 0.014);
      dFront = smin(dFront, dFPast, 0.015);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.072);
    }

    // 5. FULL PLUSH HINDQUARTERS + RECESSED STIFLE (strong athletic hind legs, zero hanging stifle ball!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.09) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const hkZ = bzOff - 0.166 + bS * 0.56;
      const ftZ = bzOff - 0.088 + bS * 0.86;
      const psZ = bzOff - 0.040 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.84, 1.01, bzOff - 0.01, bHipX * 0.90, 0.75, bzOff + 0.012 + bS * 0.18, 0.114, 0.144, 0.078, 0.102);
      // Recessed inguinal flank-to-stifle contour (blends cleanly into belly — zero protruding ball!)
      const dStif  = sdEllipsoid(ax, py, pz, bHipX * 0.76, 0.876, bzOff + 0.068 + bS * 0.12, 0.052, 0.068, 0.074);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.90, 0.75, bzOff + 0.004 + bS * 0.18, bHockX, 0.475, hkZ + 0.008, 0.070, 0.092, 0.0290, 0.0405);
      const dAchil = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.84, 0.77, bzOff - 0.108 + bS * 0.24, bHockX, 0.488, hkZ - 0.018, 0.030, 0.042, 0.018, 0.028);
      const dHock  = sdEllipsoid(ax, py, pz, bHockX, 0.478, hkZ - 0.008, 0.0275, 0.040, 0.043);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, bHockX, 0.475, hkZ, bFootX, 0.148, ftZ, 0.0246, 0.0334, 0.0208, 0.0272);
      const dBFet  = sdEllipsoid(ax, py, pz, bFootX, 0.148, ftZ - 0.005, 0.0234, 0.0262, 0.0282);
      const dBPast = sdOvalLimbCapsule(ax, py, pz, bFootX, 0.148, ftZ, bFootX, 0.048, psZ, 0.0220, 0.0260, 0.0230, 0.0272);

      let dBack = smin(dThigh, dStif, 0.058);
      dBack = smin(dBack, dGask, 0.046);
      dBack = smin(dBack, dAchil, 0.024);
      dBack = smin(dBack, dHock, 0.016);
      dBack = smin(dBack, dMetat, 0.020);
      dBack = smin(dBack, dBFet, 0.014);
      dBack = smin(dBack, dBPast, 0.015);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.078);
    }

    return d;
  };

  const evalHindGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0022;
    const f1 = evalHindSDF(x + e, y - e, z - e);
    const f2 = evalHindSDF(x - e, y - e, z + e);
    const f3 = evalHindSDF(x - e, y + e, z - e);
    const f4 = evalHindSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  // Smooth continuous cervical & limb classification (exact parity with v15 RED_DEER_VS)
  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const neckAxisT = clamp(((y - 0.98) * 0.84 + (z - (fzOff - 0.02)) * 0.54) / 0.66, 0.0, 1.0);
    const inNeckOrHead = isHead || (z > fzOff + 0.02 && y > 0.85) || (y > 1.24 && z > fzOff - 0.06) || (grazingPose && z > fzOff + 0.14);
    if (inNeckOrHead) {
      return [1, isHead ? 1.0 : smoothstepJS(0.06, 0.94, neckAxisT)];
    }
    if (y < 0.86 && z > 0.04) {
      return [x < 0 ? 2 : 3, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    if (y < 0.86 && z < -0.12) {
      return [x < 0 ? 4 : 5, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL WATERTIGHT SURFACE-VOXEL EXTRACTOR (~60K PTS, STAG PARITY!)
  // =========================================================================
  const xMin = -0.28, xMax = 0.28;
  const yMin =  0.04, yMax = grazingPose ? 1.32 : 1.72;
  const zMin = bzOff - 0.36, zMax = grazingPose ? 1.44 : (pollPos[2] + hLen + 0.10);
  const B = 0.056;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 6 : 4;
  const subLeg  = isSolo ? 7 : 5;
  const subHead = isSolo ? 9 : 6;

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B, cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B, cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B, cz = z0 + B * 0.5;

        const dBlock = evalHindSDF(cx, cy0, cz);
        if (dBlock < -0.028 && dBlock > -0.072 && cy0 > 0.70) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = cz > fzOff + 0.08 ? C.neckMid : (cz < bzOff - 0.10 ? C.rumpBuff : C.coatRich);
          const shaded = scaleCol(inCol, 0.50);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.036 * sc, rp, seedTag, 0.20);
        }

        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.18 && cy0 > (grazingPose ? 0.01 : 1.24));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.78);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;

              const d0 = evalHindSDF(vx, vy, vz);
              if (Math.abs(d0) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalHindSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalHindGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx; y -= step * gy; z -= step * gz;
                dVal = evalHindSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.044) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const headMask = smoothstepJS(-0.085, -0.022, hCoord[2])
                             * (1.0 - smoothstepJS(0.115, 0.165, Math.hypot(hCoord[0], hCoord[1])))
                             * smoothstepJS(grazingPose ? 0.01 : 1.38, grazingPose ? 0.06 : 1.47, y);
              const isHeadRegion = headMask > 0.05;
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 3-tap analytical SDF crease AO
              const ao1 = clamp(evalHindSDF(x + nSurf[0] * 0.026, y + nSurf[1] * 0.026, z + nSurf[2] * 0.026) / 0.026, 0.0, 1.0);
              const ao2 = clamp(evalHindSDF(x + nSurf[0] * 0.068, y + nSurf[1] * 0.068, z + nSurf[2] * 0.068) / 0.068, 0.0, 1.0);
              const ao3 = clamp(evalHindSDF(x + nSurf[0] * 0.150, y + nSurf[1] * 0.150, z + nSurf[2] * 0.150) / 0.150, 0.0, 1.0);
              const sdfAO = mix(0.40, 1.0, clamp(ao1 * 0.48 + ao2 * 0.34 + ao3 * 0.18, 0.0, 1.0));

              // Biological directional combed fur-growth flow field (exact Royal Stag richness!)
              let fDir: Vec3;
              if (headMask > 0.5) {
                fDir = hCoord[1] > -0.005 ? headNormLocal(Math.sign(x) * 0.18, -0.20, 0.96) : headNormLocal(Math.sign(x) * 0.25, -0.45, -0.85);
              } else if (y < 0.76) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff - 0.04) {
                fDir = normalize3(Math.sign(x) * 0.14, -0.86, -0.48);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              const strandFine  = fbm3(uAcross * 56.0, uAlong * 8.4, uDepth * 26.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 22.0 + 3.1, uAlong * 5.2 - 1.7, uDepth * 16.0) - 0.5;
              const macroPelage = fbm3(x * 4.4, y * 4.4, z * 4.4) - 0.5;
              const featherN    = (fbm3(x * 11.5, y * 11.5, z * 11.5) - 0.5) * 0.15;

              const normPerturb = headMask > 0.5 ? 0.15 : (y < 0.74 ? 0.18 : 0.28);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.58),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.58),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.58)
              );

              const coatTone = clamp(0.46 + strandFine * 0.66 + tuftClump * 0.44 + macroPelage * 0.34, 0.0, 1.0);
              let col = coatTone < 0.42
                ? mixCol(C.coatDeep, C.coatRich, coatTone / 0.42)
                : mixCol(C.coatRich, C.coatWarm, (coatTone - 0.42) / 0.58);
              col = scaleCol(col, 0.85 + (strandFine + 0.5) * 0.32);
              let sub = 0.24;
              let glyph = strandFine > 0.07 ? 12 : (strandFine < -0.07 ? 3 : (tuftClump > 0.03 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Subtle dark dorsal back stripe & warm shoulder shading
              const dorsalM = smoothstepJS(0.56, 0.94, nSurf[1]) * (1.0 - smoothstepJS(bzOff - 0.16, bzOff - 0.26, z));
              col = mixCol(col, C.dorsalSpine, dorsalM * (0.44 + (tuftClump + 0.5) * 0.20));

              // 2. Smoky dark-brown athletic lower legs, knees & hocks
              if (y < 0.80) {
                const legUpper = smoothstepJS(0.80, 0.48, y);
                const legLower = smoothstepJS(0.56, 0.22, y);
                const shinFront = smoothstepJS(0.12, 0.72, nSurf[2]) * 0.22 * legUpper;
                col = mixCol(col, C.legMid, legUpper * 0.70);
                col = mixCol(col, C.legDark, clamp(legLower * 0.86 + shinFront, 0.0, 0.92));
                if (legLower > 0.36) {
                  sub = 0.44;
                  glyph = 7;
                }
              }

              // 3. Silky fur-feathered warm-cream belly (zero flat underside stripe!)
              const bellyMaskY = smoothstepJS(1.00, 0.76, y + featherN * 0.42);
              const bellyMaskN = smoothstepJS(-0.10, -0.78, nSurf[1] + strandFine * 0.22);
              const bellyMaskZ = smoothstepJS(bzOff - 0.02, bzOff + 0.14, z) * (1.0 - smoothstepJS(fzOff + 0.05, fzOff + 0.20, z));
              const bellyW = clamp(bellyMaskY * bellyMaskN * bellyMaskZ, 0.0, 1.0);
              if (bellyW > 0.02) {
                const ventralCore = smoothstepJS(-0.42, -0.86, nSurf[1]);
                let bellyCol = mixCol(C.flankBuff, C.bellyCream, clamp(ventralCore * 0.82 + 0.18, 0.0, 0.94));
                bellyCol = scaleCol(bellyCol, 0.90 + (strandFine + 0.5) * 0.20);
                col = mixCol(col, bellyCol, bellyW * 0.86);
                sub = 0.28;
              }

              // 4. Signature soft smoky ash-taupe neck & anterior brisket blending into warm shoulders
              const neckBlendZ = smoothstepJS(fzOff - 0.22, fzOff + 0.14, z + featherN);
              const neckBlendY = smoothstepJS(0.72, 0.95, y + featherN * 0.45) * (1.0 - headMask * 0.85);
              const neckWeight = clamp(neckBlendZ * neckBlendY, 0.0, 1.0);
              if (neckWeight > 0.02) {
                const frontBias = smoothstepJS(-0.35, 0.65, nSurf[2]) * 0.34 + 0.66;
                const strandStr = clamp(0.48 + strandFine * 0.84 + tuftClump * 0.54, 0.0, 1.0);
                let neckCol = mixCol(C.neckRoot, C.neckMid, clamp(strandStr * 1.12, 0.0, 1.0));
                neckCol = mixCol(neckCol, C.neckTip, smoothstepJS(0.50, 0.92, strandStr) * 0.68);
                col = mixCol(col, neckCol, neckWeight * frontBias * 0.86);
                if (neckWeight > 0.45) {
                  sub = 0.34;
                }
              }

              // 5. Compact golden-buff rump mirror framed by a dark chocolate-charcoal border
              if (z < bzOff - 0.03 && y > 0.72) {
                const rumpNoise = (fbm3(x * 16, y * 16, z * 16) - 0.5) * 0.022;
                const rearFacing = smoothstepJS(-0.22, -0.64, nSurf[2]);
                const yT = clamp((y - 0.75) / 0.39, 0.0, 1.0);
                const shieldHalfW = 0.032 + Math.sin(safePow(yT, 0.82) * Math.PI) * 0.082;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.66, shieldHalfW * 1.14, absX))
                               * smoothstepJS(0.75, 0.84, y)
                               * (1.0 - smoothstepJS(1.06, 1.15, y))
                               * rearFacing;
                const latEdge = smoothstepJS(shieldHalfW * 0.84, shieldHalfW * 1.14, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.24, shieldHalfW * 1.62, absX))
                              * smoothstepJS(0.74, 0.84, y)
                              * (1.0 - smoothstepJS(1.02, 1.12, y))
                              * smoothstepJS(-0.12, -0.50, nSurf[2]);
                if (latEdge > 0.06) col = mixCol(col, C.rumpEdge, latEdge * 0.84);
                if (inShield > 0.06) {
                  const rCol = mixCol(C.rumpBuff, C.rumpCore, smoothstepJS(0.25, 0.85, inShield) * 0.68);
                  col = mixCol(col, rCol, inShield * 0.94);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. Cute compact doe face: smoky bridge blaze, soft pale eye halo, wet black nose & cream chin
              if (headMask > 0.02) {
                const uH = clamp((hCoord[2] + 0.076) / (hLen + 0.076), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                let hCol = mixCol(C.faceCrown, C.faceCheek, clamp(smoothstepJS(0.18, 0.56, uH) * 0.72 + strandFine * 0.38, 0.0, 1.0));
                if (uH > 0.48) {
                  hCol = mixCol(hCol, C.muzzleFur, smoothstepJS(0.48, 0.88, uH) * 0.82);
                }
                if (hy > -0.002 && absHx < 0.032 && uH > 0.06 && uH < 0.88) {
                  hCol = mixCol(hCol, C.faceCrown, (1.0 - smoothstepJS(0.009, 0.032, absHx)) * 0.70);
                }
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * 0.34) * 1.0, (hy - 0.014) * 1.25);
                if (absHx > 0.042 && dEyeOrb < 0.038) {
                  const rimM = smoothstepJS(0.017, 0.025, dEyeOrb) * (1.0 - smoothstepJS(0.028, 0.038, dEyeOrb));
                  hCol = mixCol(hCol, C.neckTip, rimM * 0.58);
                }
                const dTear = Math.hypot((hCoord[2] - hLen * 0.48) * 0.92, (hy - 0.001) * 2.5);
                if (absHx > 0.034 && dTear < 0.012) {
                  hCol = mixCol(hCol, COL_HIND_NOSE, (1.0 - dTear / 0.012) * 0.70);
                }

                col = mixCol(col, hCol, headMask);

                const noseFront = smoothstepJS(0.888, 0.938, uH);
                const noseUpper = smoothstepJS(-0.024, -0.014, hy) * (1.0 - smoothstepJS(0.002, 0.012, hy));
                const noseW = hy > -0.016 ? 0.0245 : 0.0115;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.76, noseW * 1.12, absHx)) * headMask;
                if (noseMask > 0.24) {
                  const dNostril = Math.hypot((absHx - 0.0115) * 1.15, (hy - (-0.0095)) * 1.45);
                  const philtrum = (absHx < 0.0028 && hy < -0.012 && uH > 0.924);
                  if ((dNostril < 0.0072 && uH > 0.914) || philtrum) {
                    col = COL_HIND_NOSTRIL;
                    sub = 0.84;
                  } else {
                    const peb = (vnoise3(x * 260.0, y * 260.0, z * 260.0) - 0.5) * 0.22;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_HIND_NOSE, clamp(noseMask * 1.18, 0.0, 1.0));
                    sub = 0.95;
                  }
                  glyph = 0;
                } else if (headMask > 0.4) {
                  const mouthSeam = smoothstepJS(0.68, 0.81, uH) * (1.0 - smoothstepJS(0.95, 0.99, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.008, Math.abs(hy - (-0.024))));
                  if (mouthSeam > 0.16) {
                    col = mixCol(col, COL_HIND_LIP_DARK, mouthSeam * 0.82);
                  }
                  if (uH > 0.72 && hy < -0.021) {
                    const chinM = smoothstepJS(0.76, 0.88, uH) * (1.0 - smoothstepJS(0.016, 0.027, absHx));
                    const latLipSpot = smoothstepJS(0.72, 0.83, uH) * (1.0 - smoothstepJS(0.91, 0.97, uH))
                                     * smoothstepJS(0.012, 0.019, absHx) * (1.0 - smoothstepJS(0.024, 0.034, absHx))
                                     * smoothstepJS(-0.040, -0.023, hy);
                    if (chinM > 0.14) {
                      col = mixCol(col, C.chinCream, chinM * 0.86);
                      sub = 0.62;
                      glyph = 10;
                    }
                    if (latLipSpot > 0.14) {
                      col = mixCol(col, COL_HIND_LIP_DARK, latLipSpot * 0.84);
                      sub = 0.44;
                    }
                  }
                }
              }

              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              const [r, g, bl] = jitterCol(col, rng, 0.009);
              const [pxW, pyW, pzW] = xf(x, y, z);
              const [nxW, nyW, nzW] = xfn(finalN[0], finalN[1], finalN[2]);
              const ptSz = cell * (isHeadRegion ? 2.24 : (blockLowerLeg ? 2.28 : 2.36));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED CLEANLY ON THE CUTE DOE SKULL
  // =========================================================================

  // 1. BIG EXPRESSIVE WARM ALMOND DOE EYES (SDF-projected flush inside brow socket — cute, zero bug-eyes!)
  const eyeZ = hLen * 0.34;
  for (const side of [-1, 1]) {
    let ex = side * 0.064;
    const ey = 0.014;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalHindSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = 0.0235;
    const eYaw = side * 0.72;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { fx: 0.38, fy: 0.24, n: 16, col: [0.002, 0.002, 0.003] as Vec3, sub: 0.99, out: 0.0062 },
      { fx: 0.68, fy: 0.52, n: 24, col: [0.012, 0.006, 0.004] as Vec3, sub: 0.98, out: 0.0052 },
      { fx: 0.95, fy: 0.76, n: 32, col: [0.036, 0.018, 0.008] as Vec3, sub: 0.97, out: 0.0036 },
      { fx: 1.12, fy: 0.90, n: 38, col: [0.014, 0.009, 0.007] as Vec3, sub: 0.30, out: 0.0016 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.fy;
        const du = Math.cos(a) * eyeR * rg.fx;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.32);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0078 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Bright lively specular catchlight for adorable doe expression
    const cLoc = headToLocal(ex + side * 0.0068 * ec, ey + 0.0044, eyeZ + 0.0068 * es + 0.0028);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.98, 0.98, 1.00, 1, 0, 0.0052 * sc, 1.0, seedTag, 0.99);
  }

  // 2. LARGE SOFT FURRY CONCAVE CUPPED TULIP DOE EARS (~19.8 cm, feathered cream interior + charcoal rim!)
  const earLen = 0.198 * dna.earScale;
  const earMaxW = 0.110 * dna.earScale;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.056, 0.036, -0.030];
    const eDir = isLeft ? dna.earDirL : dna.earDirR;
    const rawCup: Vec3 = isLeft ? [-0.14, -0.04, 0.99] : [0.14, -0.04, 0.99];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(36 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0142 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      for (let iv = 0; iv <= vSteps; ++iv) {
        const u = clamp((iu + (rng() - 0.5) * 0.85) / uSteps, 0.0, 1.0);
        const v = clamp(((iv + (rng() - 0.5) * 0.85) / vSteps) * 2.0 - 1.0, -1.0, 1.0);
        const absV = Math.abs(v);
        const env = u < 0.28
          ? mix(0.32, 1.0, safePow(u / 0.28, 0.72))
          : safePow(Math.sin(clamp((1.0 - u) / 0.72, 0.0, 1.0) * Math.PI * 0.5), 0.76);
        const halfW = earMaxW * 0.5 * Math.max(0.05, env);
        const arch = Math.sin(u * Math.PI) * 0.011;
        const cupDepth = (1.0 - v * v) * 0.024 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI);

        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0068, 0.0029, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.34),
            eCup[1] * surf + eWid[1] * (v * 0.34),
            eCup[2] * surf + eWid[2] * (v * 0.34)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.78, 1.0, u) * 0.86 + smoothstepJS(0.78, 0.98, absV) * 0.82;
          const hairNoise = fbm3(u * 14.0, v * 12.0, side * 3.7);
          const creamTufts = clamp(
            ((1.0 - smoothstepJS(0.18, 0.78, u)) * 0.80 + smoothstepJS(0.32, 0.76, absV) * 0.66)
            * (0.64 + hairNoise * 0.72) * (1.0 - smoothstepJS(0.78, 0.94, absV)),
            0.0, 1.0
          );
          const innerDepthShade = surf > 0 ? mix(0.64, 1.0, absV * 0.45 + u * 0.55) : 1.0;

          let col: Vec3;
          if (surf > 0) {
            col = mixCol(COL_HIND_EAR_INNER, COL_HIND_EAR_HAIR, creamTufts * 0.92);
            col = scaleCol(mixCol(col, C.earBack, clamp(rimDark, 0.0, 0.94)), innerDepthShade);
          } else {
            col = mixCol(C.faceCheek, C.earBack, clamp(rimDark * 0.78 + 0.34, 0.0, 0.95));
          }
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.60 : 0.28);
        }
      }
    }
  }

  // 3. PLUMP FLUFFY RUSSET-CRESTED HIND TAIL ARCHING CLEANLY OVER RUMP MIRROR (isolated rig 0 -> 1!)
  const tailZ0 = bzOff - 0.182;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.058, tailZ0), xf(0.0, 0.954, tailZ0 - 0.082), xf(0.0, 0.850, tailZ0 - 0.068)],
    [0.052 * sc, 0.044 * sc, 0.016 * sc],
    [0.036 * sc, 0.032 * sc, 0.014 * sc],
    0, 0.0, 1.0,
    (t, _ca, sa) => {
      const upperCol = mixCol(C.coatDeep, C.coatRich, 0.34 + t * 0.40);
      return {
        col: sa > -0.22 ? upperCol : C.rumpCore,
        sub: sa > -0.22 ? 0.24 : 0.64,
        glyph: 12,
      };
    },
    0.0062 * sc, (0.0192 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 4. FOUR SOLID DARK CHARCOAL CLOVEN HOOVES + CORONET CUFFS + REAR DEWCLAWS AT y = 0.000!
  addRoyalStagClovenHoof(b, rng, xf(-fFootX, 0.000, fzOff + 0.036 + fStrideL), yawRad, sc * 0.95, 2, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( fFootX, 0.000, fzOff + 0.036 + fStrideR), yawRad, sc * 0.95, 3, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf(-bFootX, 0.000, bzOff - 0.040 + bStrideL), yawRad, sc * 0.95, 4, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( bFootX, 0.000, bzOff - 0.040 + bStrideR), yawRad, sc * 0.95, 5, seedTag, C.legDark);
}



// =============================================================================
// 5. MASTER ANATOMICAL SPOTTED FAWN (Cervus elaphus) v18 — PHOTOREALISTIC CUTIEPIE + DNA
//    * Built to Royal Stag & Graceful Hind v17 craftsmanship standard:
//      1. Round fluffy baby dome cranium, ultra-short cute button muzzle (hLen = 0.186 m),
//         big soulful SDF-inset dark eyes with dual specular catchlights, crisp cream nose halo
//         & gentle smiling lip, plus oversized furry tulip ears overflowing with snowy inner tufts.
//      2. Soft narrow feathered dark chestnut dorsal midline flanked by twin paravertebral spot rows
//         and cascading organic creamy-white flank & upper-haunch spots (zero belly spot bleed!).
//      3. Recessed smooth inguinal stifle (zero hanging ball lump), compact baby torso,
//         plush smoky-taupe fuzzy neck, sturdy softly rounded baby legs & delicate cloven hooves.
//      4. Soft compact fuzzy tawny-buff baby rump + plump fluffy russet-crested tail (isolated rig 0->1).
//      5. High-density combed baby fur-flow surface (~52K+ pts, 3-tap SDF crease AO, zero speckles)
//         and 5 wild biological coat/build DNA morphs wired 1:1 to all 8 v15 animations.
// =============================================================================

export interface SpottedFawnCoatPalette {
  morphName: string;
  coatDeep: Vec3;
  coatRich: Vec3;
  coatWarm: Vec3;
  dorsalSpine: Vec3;
  spotCore: Vec3;
  spotHalo: Vec3;
  neckTaupe: Vec3;
  neckLight: Vec3;
  bellyCream: Vec3;
  legMid: Vec3;
  legDark: Vec3;
  rumpBuff: Vec3;
  rumpCore: Vec3;
  faceCrown: Vec3;
  faceCheek: Vec3;
  muzzleHalo: Vec3;
  earBack: Vec3;
}

const COL_FAWN_NOSE: Vec3      = [0.015, 0.013, 0.014];
const COL_FAWN_NOSTRIL: Vec3   = [0.004, 0.004, 0.005];
const COL_FAWN_LIP_DARK: Vec3  = [0.020, 0.015, 0.014];
const COL_FAWN_EAR_INNER: Vec3 = [0.215, 0.165, 0.140];
const COL_FAWN_EAR_TUFT: Vec3  = [0.640, 0.595, 0.530];

const FAWN_COAT_MORPHS: SpottedFawnCoatPalette[] = [
  {
    morphName: 'MEADOW',
    coatDeep:    [0.125, 0.068, 0.036],
    coatRich:    [0.242, 0.132, 0.068],
    coatWarm:    [0.345, 0.200, 0.105],
    dorsalSpine: [0.072, 0.040, 0.022],
    spotCore:    [0.740, 0.675, 0.560],
    spotHalo:    [0.520, 0.425, 0.305],
    neckTaupe:   [0.210, 0.165, 0.132],
    neckLight:   [0.355, 0.298, 0.242],
    bellyCream:  [0.495, 0.425, 0.335],
    legMid:      [0.175, 0.122, 0.086],
    legDark:     [0.078, 0.056, 0.042],
    rumpBuff:    [0.420, 0.315, 0.215],
    rumpCore:    [0.575, 0.475, 0.355],
    faceCrown:   [0.245, 0.155, 0.088],
    faceCheek:   [0.285, 0.215, 0.155],
    muzzleHalo:  [0.585, 0.515, 0.425],
    earBack:     [0.095, 0.072, 0.056],
  },
  {
    morphName: 'CHESTNUT',
    coatDeep:    [0.102, 0.046, 0.022],
    coatRich:    [0.212, 0.098, 0.044],
    coatWarm:    [0.312, 0.154, 0.070],
    dorsalSpine: [0.058, 0.028, 0.015],
    spotCore:    [0.725, 0.650, 0.525],
    spotHalo:    [0.485, 0.380, 0.260],
    neckTaupe:   [0.185, 0.138, 0.106],
    neckLight:   [0.320, 0.262, 0.208],
    bellyCream:  [0.460, 0.388, 0.298],
    legMid:      [0.155, 0.102, 0.068],
    legDark:     [0.066, 0.046, 0.034],
    rumpBuff:    [0.395, 0.285, 0.185],
    rumpCore:    [0.545, 0.440, 0.320],
    faceCrown:   [0.215, 0.122, 0.062],
    faceCheek:   [0.255, 0.185, 0.128],
    muzzleHalo:  [0.555, 0.480, 0.390],
    earBack:     [0.080, 0.058, 0.044],
  },
  {
    morphName: 'COCOA',
    coatDeep:    [0.105, 0.068, 0.046],
    coatRich:    [0.195, 0.130, 0.088],
    coatWarm:    [0.285, 0.195, 0.132],
    dorsalSpine: [0.062, 0.042, 0.028],
    spotCore:    [0.765, 0.720, 0.640],
    spotHalo:    [0.515, 0.455, 0.375],
    neckTaupe:   [0.215, 0.182, 0.156],
    neckLight:   [0.365, 0.322, 0.278],
    bellyCream:  [0.480, 0.425, 0.358],
    legMid:      [0.165, 0.128, 0.100],
    legDark:     [0.072, 0.056, 0.045],
    rumpBuff:    [0.395, 0.325, 0.255],
    rumpCore:    [0.555, 0.485, 0.400],
    faceCrown:   [0.205, 0.148, 0.105],
    faceCheek:   [0.268, 0.218, 0.175],
    muzzleHalo:  [0.595, 0.545, 0.475],
    earBack:     [0.085, 0.068, 0.056],
  },
  {
    morphName: 'HONEY',
    coatDeep:    [0.148, 0.086, 0.042],
    coatRich:    [0.282, 0.168, 0.082],
    coatWarm:    [0.392, 0.244, 0.124],
    dorsalSpine: [0.088, 0.052, 0.026],
    spotCore:    [0.775, 0.715, 0.595],
    spotHalo:    [0.560, 0.470, 0.340],
    neckTaupe:   [0.242, 0.192, 0.146],
    neckLight:   [0.395, 0.335, 0.268],
    bellyCream:  [0.530, 0.462, 0.365],
    legMid:      [0.198, 0.140, 0.094],
    legDark:     [0.088, 0.064, 0.046],
    rumpBuff:    [0.460, 0.355, 0.242],
    rumpCore:    [0.615, 0.515, 0.388],
    faceCrown:   [0.285, 0.188, 0.105],
    faceCheek:   [0.325, 0.248, 0.175],
    muzzleHalo:  [0.615, 0.550, 0.455],
    earBack:     [0.105, 0.080, 0.060],
  },
  {
    morphName: 'CINNAMON',
    coatDeep:    [0.136, 0.064, 0.030],
    coatRich:    [0.264, 0.128, 0.058],
    coatWarm:    [0.372, 0.192, 0.090],
    dorsalSpine: [0.078, 0.040, 0.020],
    spotCore:    [0.755, 0.685, 0.565],
    spotHalo:    [0.530, 0.430, 0.305],
    neckTaupe:   [0.218, 0.165, 0.126],
    neckLight:   [0.365, 0.302, 0.240],
    bellyCream:  [0.505, 0.432, 0.338],
    legMid:      [0.180, 0.122, 0.082],
    legDark:     [0.080, 0.055, 0.040],
    rumpBuff:    [0.438, 0.328, 0.220],
    rumpCore:    [0.592, 0.488, 0.362],
    faceCrown:   [0.262, 0.158, 0.085],
    faceCheek:   [0.298, 0.218, 0.152],
    muzzleHalo:  [0.595, 0.522, 0.430],
    earBack:     [0.096, 0.070, 0.052],
  },
];

export interface SpottedFawnDNA {
  bodyScale: number;
  torsoLenMul: number;
  bodyFluff: number;
  skullCute: number;
  earScale: number;
  earDirL: Vec3;
  earDirR: Vec3;
  spotSeed: number;
  spotDensity: number;
  headPitchAlert: number;
  fStrideL: number;
  fStrideR: number;
  bStrideL: number;
  bStrideR: number;
  coat: SpottedFawnCoatPalette;
  dnaLabel: string;
}

export function deriveSpottedFawnDNA(seed: number): SpottedFawnDNA {
  if (seed === 20261218) {
    return {
      bodyScale: 0.64,
      torsoLenMul: 0.85,
      bodyFluff: 1.00,
      skullCute: 1.00,
      earScale: 1.06,
      earDirL: normalize3(-0.68, 0.72, -0.06),
      earDirR: normalize3( 0.68, 0.72, -0.06),
      spotSeed: 1.37,
      spotDensity: 1.00,
      headPitchAlert: 0.14,
      fStrideL:  0.036,
      fStrideR: -0.036,
      bStrideL: -0.038,
      bStrideR:  0.038,
      coat: FAWN_COAT_MORPHS[0],
      dnaLabel: 'CUTIEPIE · MEADOW',
    };
  }

  const r = createRng((seed ^ 0x9e3779b1) >>> 0);
  const coat = FAWN_COAT_MORPHS[Math.floor(r() * FAWN_COAT_MORPHS.length)];
  const bodyScale = 0.60 + r() * 0.07;
  const torsoLenMul = 0.81 + r() * 0.08;
  const bodyFluff = 0.96 + r() * 0.10;
  const skullCute = 0.95 + r() * 0.08;
  const earScale = 1.00 + r() * 0.14;
  const earDirL = normalize3(-0.62 - r() * 0.14, 0.66 + r() * 0.12, -0.03 - r() * 0.08);
  const earDirR = normalize3( 0.62 + r() * 0.14, 0.66 + r() * 0.12, -0.03 - r() * 0.08);
  const spotSeed = r() * 37.0;
  const spotDensity = 0.88 + r() * 0.24;
  const headPitchAlert = 0.11 + r() * 0.07;
  const sgn = r() > 0.5 ? 1 : -1;
  const fS = (0.026 + r() * 0.026) * sgn;
  const bS = (0.028 + r() * 0.028) * -sgn;

  const buildTag =
    earScale > 1.08 ? 'BIG-EAR' :
    (bodyFluff > 1.02 ? 'FLUFFY' : (spotDensity > 1.04 ? 'STARRY' : 'CUTIEPIE'));

  return {
    bodyScale,
    torsoLenMul,
    bodyFluff,
    skullCute,
    earScale,
    earDirL,
    earDirR,
    spotSeed,
    spotDensity,
    headPitchAlert,
    fStrideL:  fS,
    fStrideR: -fS,
    bStrideL:  bS,
    bStrideR: -bS,
    coat,
    dnaLabel: `${buildTag} · ${coat.morphName}`,
  };
}

function getFawnPollPos(grazingPose: boolean, torsoLenMul = 0.85): Vec3 {
  if (grazingPose) return [0.0, 0.30, 0.96 * torsoLenMul];
  return [0.0, 1.46, 0.36 * torsoLenMul + 0.31];
}

export function appendSpottedFawn(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0,
  oy = 0.0,
  oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const dna = deriveSpottedFawnDNA(seed);
  const C = dna.coat;
  const rng = createRng((seed ^ 0x52c1b7a3) >>> 0);

  const sc = dna.bodyScale;
  const tMul = dna.torsoLenMul;
  const fluff = dna.bodyFluff;

  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // Compact cute baby landmarks (matched 1:1 with v15 8-state animation rig!)
  const fzOff = 0.36 * tMul;
  const bzOff = -0.43 * tMul;
  const pollPos: Vec3 = getFawnPollPos(grazingPose, tMul);
  const neckMid: Vec3 = grazingPose
    ? [0.0, 0.72, fzOff + 0.38]
    : [0.0, 1.22, fzOff + 0.17];

  const headPitch = grazingPose ? 1.28 : dna.headPitchAlert;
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

  // Adorable baby-fawn dome cranium & ultra-short cute button muzzle (hLen = 0.186 m!)
  const hLen = 0.186 * dna.skullCute;
  const pCranium = headToLocal(0.0,   0.015,  0.002);
  const pJaw     = headToLocal(0.0,  -0.038,  0.032);
  const pFore    = headToLocal(0.0,   0.014,  hLen * 0.34);
  const pBridge  = headToLocal(0.0,  -0.004,  hLen * 0.64);
  const pNose    = headToLocal(0.0,  -0.012,  hLen * 0.92);
  const pLipLow  = headToLocal(0.0,  -0.030,  hLen * 0.84);
  const pBrowL   = headToLocal(0.056, 0.034,  hLen * 0.30);

  const fShldX = 0.114 * fluff, fKneeX = 0.100 * fluff, fFootX = 0.094;
  const bHipX  = 0.120 * fluff, bHockX = 0.104 * fluff, bFootX = 0.098;
  const fStrideL = grazingPose ?  0.08 : dna.fStrideL;
  const fStrideR = grazingPose ? -0.08 : dna.fStrideR;
  const bStrideL = grazingPose ? -0.03 : dna.bStrideL;
  const bStrideR = grazingPose ?  0.03 : dna.bStrideR;



  const boxDist = (
    ax: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const dx = Math.max(x0 - ax, 0.0, ax - x1);
    const dy = Math.max(y0 - py, 0.0, py - y1);
    const dz = Math.max(z0 - pz, 0.0, pz - z1);
    return Math.hypot(dx, dy, dz);
  };

  const evalFawnSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, 0.26, 0.66, 1.24, bzOff - 0.30, fzOff + 0.26);
    const lbNeck  = boxDist(ax, py, pz, 0.0, 0.22, grazingPose ? 0.14 : 0.76, 1.60, fzOff - 0.16, grazingPose ? 1.20 : pollPos[2] + 0.16);
    const lbHead  = boxDist(ax, py, pz, 0.0, 0.18, grazingPose ? 0.00 : 1.22, grazingPose ? 0.56 : 1.66, pollPos[2] - 0.16, pollPos[2] + hLen + 0.10);
    const lbFront = boxDist(ax, py, pz, 0.0, 0.24, 0.02, 1.15, fzOff - 0.22, fzOff + 0.24);
    const lbBack  = boxDist(ax, py, pz, 0.0, 0.27, 0.02, 1.18, bzOff - 0.32, bzOff + 0.30);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. COMPACT SOFTLY ROUNDED FLUFFY BABY TORSO (short-backed, cozy, zero protruding stifle!)
    if (lbBody <= lbMin + 0.20) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 1.058, fzOff - 0.04, 0.136 * fluff, 0.150, 0.195);
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 1.032, fzOff - 0.01, 0.0, 1.040, bzOff + 0.04, 0.174 * fluff, 0.168 * fluff, 1.13);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.958, fzOff + 0.00, 0.140 * fluff, 0.166, 0.190);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.942, fzOff - 0.01, 0.0, 0.992, bzOff + 0.13, 0.156 * fluff, 0.132 * fluff, 1.16);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 1.044, bzOff - 0.01, 0.148 * fluff, 0.158, 0.204);
      const dButtock = sdEllipsoid(ax, py, pz, 0.046, 0.968, bzOff - 0.070, 0.104 * fluff, 0.152, 0.168);

      let dBody = smin(dWithers, dRibs, 0.090);
      dBody = smin(dBody, dChest, 0.088);
      dBody = smin(dBody, dBelly, 0.088);
      dBody = smin(dBody, dCroup, 0.084);
      dBody = smin(dBody, dButtock, 0.072);
      d = dBody;
    }

    // 2. PLUSH, FUZZY, GENTLY CURVED BABY NECK (never a skinny stick!)
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.10) {
      const dNeckLo = sdOvalLimbCapsule(px, py, pz, 0.0, 0.988, fzOff + 0.00, neckMid[0], neckMid[1], neckMid[2], 0.118 * fluff, 0.140 * fluff, 0.086 * fluff, 0.104 * fluff);
      const dNeckHi = sdOvalLimbCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.018, pollPos[2] - 0.014, 0.086 * fluff, 0.104 * fluff, 0.068, 0.078);
      const dThroat = sdTaperedCapsule(px, py, pz, 0.0, 0.930, fzOff + 0.086, neckMid[0], neckMid[1] + 0.08, neckMid[2] + 0.040, 0.098 * fluff, 0.060, 1.15);
      let dNeck = smin(dNeckLo, dNeckHi, 0.076);
      dNeck = smin(dNeck, dThroat, 0.078);
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.096);
    }

    // 3. ADORABLE ROUND BABY DOME CRANIUM + ULTRA-SHORT SOFT BUTTON MUZZLE
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], 0.084, 0.075, 0.084);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], 0.068, 0.058, 0.066);
      const dMuz0  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.002, pCranium[2] + 0.008, pFore[0], pFore[1], pFore[2], 0.068, 0.056, 1.03);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pFore[0], pFore[1] - 0.003, pFore[2], pBridge[0], pBridge[1], pBridge[2], 0.053, 0.041, 1.05);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], 0.040, 0.0315, 0.95);
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.004, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], 0.052, 0.0245, 1.05);
      const dBrow  = sdEllipsoid(ax, py, pz, pBrowL[0], pBrowL[1], pBrowL[2], 0.025, 0.017, 0.030);

      let dHead = smin(dCran, dJaw, 0.040);
      dHead = smin(dHead, dMuz0, 0.036);
      dHead = smin(dHead, dMuz1, 0.030);
      dHead = smin(dHead, dMuz2, 0.026);
      dHead = smin(dHead, dJawLn, 0.026);
      dHead = smin(dHead, dBrow, 0.022);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.058);
    }

    // 4. STURDY FUZZY BABY FRONT LEGS (plush forearms & cute rounded baby knees!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.08) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.014 + fS * 0.12;
      const eZ  = fzOff - 0.038 + fS * 0.24;
      const kZ  = fzOff + 0.006 + fS * 0.64;
      const fZ  = fzOff - 0.004 + fS * 0.86;
      const pZ  = fzOff + 0.036 + fS;

      const dShld  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.86, 0.98, shZ, fShldX * 0.92, 0.72, eZ, 0.070, 0.088, 0.048, 0.062);
      const dElbow = sdEllipsoid(ax, py, pz, fShldX * 0.92, 0.725, eZ - 0.010, 0.038, 0.042, 0.048);
      const dFArm  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.92, 0.72, eZ, fKneeX, 0.445, kZ, 0.048, 0.060, 0.0285, 0.0355);
      const dCarp  = sdEllipsoid(ax, py, pz, fKneeX, 0.445, kZ + 0.004, 0.0295, 0.036, 0.035);
      const dMeta  = sdOvalLimbCapsule(ax, py, pz, fKneeX, 0.445, kZ, fFootX, 0.148, fZ, 0.0242, 0.0300, 0.0215, 0.0268);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.148, fZ - 0.004, 0.0242, 0.0270, 0.0290);
      const dFPast = sdOvalLimbCapsule(ax, py, pz, fFootX, 0.148, fZ, fFootX, 0.048, pZ, 0.0228, 0.0268, 0.0238, 0.0280);

      let dFront = smin(dShld, dElbow, 0.026);
      dFront = smin(dFront, dFArm, 0.032);
      dFront = smin(dFront, dCarp, 0.016);
      dFront = smin(dFront, dMeta, 0.018);
      dFront = smin(dFront, dFFet, 0.014);
      dFront = smin(dFront, dFPast, 0.015);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.072);
    }

    // 5. STURDY FUZZY BABY HIND LEGS + RECESSED STIFLE (zero hanging ball lump!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.09) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const hkZ = bzOff - 0.158 + bS * 0.56;
      const ftZ = bzOff - 0.084 + bS * 0.86;
      const psZ = bzOff - 0.038 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.84, 1.00, bzOff - 0.01, bHipX * 0.90, 0.75, bzOff + 0.010 + bS * 0.16, 0.108, 0.136, 0.074, 0.096);
      const dStif  = sdEllipsoid(ax, py, pz, bHipX * 0.74, 0.880, bzOff + 0.056 + bS * 0.10, 0.046, 0.060, 0.064);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.90, 0.75, bzOff + 0.002 + bS * 0.16, bHockX, 0.470, hkZ + 0.008, 0.066, 0.086, 0.0295, 0.0405);
      const dAchil = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.84, 0.77, bzOff - 0.102 + bS * 0.22, bHockX, 0.484, hkZ - 0.016, 0.029, 0.040, 0.018, 0.028);
      const dHock  = sdEllipsoid(ax, py, pz, bHockX, 0.474, hkZ - 0.008, 0.0285, 0.040, 0.043);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, bHockX, 0.470, hkZ, bFootX, 0.148, ftZ, 0.0252, 0.0340, 0.0218, 0.0280);
      const dBFet  = sdEllipsoid(ax, py, pz, bFootX, 0.148, ftZ - 0.005, 0.0244, 0.0272, 0.0292);
      const dBPast = sdOvalLimbCapsule(ax, py, pz, bFootX, 0.148, ftZ, bFootX, 0.048, psZ, 0.0230, 0.0270, 0.0240, 0.0282);

      let dBack = smin(dThigh, dStif, 0.056);
      dBack = smin(dBack, dGask, 0.044);
      dBack = smin(dBack, dAchil, 0.024);
      dBack = smin(dBack, dHock, 0.016);
      dBack = smin(dBack, dMetat, 0.020);
      dBack = smin(dBack, dBFet, 0.014);
      dBack = smin(dBack, dBPast, 0.015);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.076);
    }

    return d;
  };

  const evalFawnGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0022;
    const f1 = evalFawnSDF(x + e, y - e, z - e);
    const f2 = evalFawnSDF(x - e, y - e, z + e);
    const f3 = evalFawnSDF(x - e, y + e, z - e);
    const f4 = evalFawnSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  // SDF-SURFACE-PROJECTED ABUNDANT STARRY BABY SPOTS (~140 crisp creamy-white spots!)
  // Every spot center is ray-marched directly onto evalFawnSDF == 0 so 100% of spots render vividly on the skin!
  interface FawnSpot { x: number; y: number; z: number; rx: number; ry: number; rz: number; bright: number; }
  const spots: FawnSpot[] = [];
  const sRng = createRng((seed ^ 0x71f4a21d) >>> 0);
  const projectSpot = (side: number, xInit: number, yInit: number, zInit: number, rx: number, ry: number, rz: number, bright: number): void => {
    let sx = xInit, sy = yInit, sz = zInit;
    for (let it = 0; it < 6; ++it) {
      const dv = evalFawnSDF(sx, sy, sz);
      if (Math.abs(dv) < 0.0012) break;
      const gr = evalFawnGradRaw(sx, sy, sz);
      const g2 = Math.max(gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2], 0.25);
      const step = dv / g2;
      sx -= step * gr[0];
      sy -= step * gr[1];
      sz -= step * gr[2];
    }
    if (Math.abs(evalFawnSDF(sx, sy, sz)) > 0.010) return;
    if (sx * side < 0.022 || sy < 0.84) return;
    const gr = evalFawnGradRaw(sx, sy, sz);
    const nS = normalize3(gr[0], gr[1], gr[2]);
    if (nS[1] < 0.02) return; // Strictly keep spots off the cream belly!
    spots.push({ x: sx, y: sy, z: sz, rx, ry, rz, bright });
  };

  // Row A: Twin crisp paravertebral dorsal rows framing the narrow dark chestnut spine (16 per side = 32)
  const nRowA = Math.round(16 * dna.spotDensity);
  for (let i = 0; i < nRowA; ++i) {
    const t = i / Math.max(1, nRowA - 1);
    const zBase = mix(bzOff - 0.14, fzOff + 0.07, t);
    for (const side of [-1, 1]) {
      const r = 0.021 + sRng() * 0.008;
      projectSpot(
        side,
        side * (0.062 + (sRng() - 0.5) * 0.016),
        1.175 + (sRng() - 0.5) * 0.018,
        zBase + (sRng() - 0.5) * 0.024,
        r * 1.15, r * 1.05, r * 1.28,
        0.92 + sRng() * 0.08
      );
    }
  }

  // Row B: Secondary upper-flank neat speckled rows (14 per side = 28)
  const nRowB = Math.round(14 * dna.spotDensity);
  for (let i = 0; i < nRowB; ++i) {
    const t = (i + 0.35) / Math.max(1, nRowB);
    const zBase = mix(bzOff - 0.17, fzOff + 0.09, t);
    for (const side of [-1, 1]) {
      const r = 0.020 + sRng() * 0.009;
      projectSpot(
        side,
        side * 0.155,
        1.105 + (sRng() - 0.5) * 0.032,
        zBase + (sRng() - 0.5) * 0.028,
        r * 1.12, r * 1.02, r * 1.24,
        0.88 + sRng() * 0.12
      );
    }
  }

  // Cluster C: Abundant organic starry mid-flank, shoulder & upper-haunch spots (42 per side = 84!)
  const nCluster = Math.round(84 * dna.spotDensity);
  for (let i = 0; i < nCluster; ++i) {
    const side = (i & 1) ? 1 : -1;
    const zPos = mix(bzOff - 0.19, fzOff + 0.10, sRng());
    const inHaunch = zPos < bzOff + 0.05;
    const yPos = inHaunch ? mix(0.86, 1.13, sRng()) : mix(0.91, 1.14, sRng());
    const rad = (0.017 + sRng() * 0.012) * (inHaunch ? 0.94 : 1.02);
    projectSpot(
      side,
      side * 0.195,
      yPos,
      zPos,
      rad * 1.15, rad * 1.00, rad * (1.16 + sRng() * 0.22),
      0.82 + sRng() * 0.18
    );
  }

  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const neckAxisT = clamp(((y - 0.96) * 0.84 + (z - (fzOff - 0.02)) * 0.54) / 0.62, 0.0, 1.0);
    const inNeckOrHead = isHead || (z > fzOff + 0.02 && y > 0.85) || (y > 1.22 && z > fzOff - 0.05) || (grazingPose && z > fzOff + 0.14);
    if (inNeckOrHead) {
      return [1, isHead ? 1.0 : smoothstepJS(0.06, 0.94, neckAxisT)];
    }
    if (y < 0.86 && z > 0.03) {
      return [x < 0 ? 2 : 3, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    if (y < 0.86 && z < -0.10) {
      return [x < 0 ? 4 : 5, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // High-density 2-level watertight extractor (~54K pts solo, matching Stag & Hind v17!)
  const xMin = -0.26, xMax = 0.26;
  const yMin =  0.04, yMax = grazingPose ? 1.28 : 1.66;
  const zMin = bzOff - 0.34, zMax = grazingPose ? 1.32 : (pollPos[2] + hLen + 0.10);
  const B = 0.054;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 6 : 4;
  const subLeg  = isSolo ? 7 : 5;
  const subHead = isSolo ? 9 : 6;

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B, cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B, cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B, cz = z0 + B * 0.5;

        const dBlock = evalFawnSDF(cx, cy0, cz);
        if (dBlock < -0.026 && dBlock > -0.068 && cy0 > 0.70) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = cz > fzOff + 0.06 ? C.neckTaupe : C.coatRich;
          const shaded = scaleCol(inCol, 0.50);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.036 * sc, rp, seedTag, 0.20);
        }
        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.18 && cy0 > (grazingPose ? 0.01 : 1.18));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.78);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;
              if (Math.abs(evalFawnSDF(vx, vy, vz)) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalFawnSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalFawnGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx; y -= step * gy; z -= step * gz;
                dVal = evalFawnSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.044) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const headMask = smoothstepJS(-0.085, -0.020, hCoord[2])
                             * (1.0 - smoothstepJS(0.115, 0.165, Math.hypot(hCoord[0], hCoord[1])))
                             * smoothstepJS(grazingPose ? 0.01 : 1.30, grazingPose ? 0.06 : 1.39, y);
              const isHeadRegion = headMask > 0.05;
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 3-tap analytical SDF crease AO
              const ao1 = clamp(evalFawnSDF(x + nSurf[0] * 0.024, y + nSurf[1] * 0.024, z + nSurf[2] * 0.024) / 0.024, 0.0, 1.0);
              const ao2 = clamp(evalFawnSDF(x + nSurf[0] * 0.064, y + nSurf[1] * 0.064, z + nSurf[2] * 0.064) / 0.064, 0.0, 1.0);
              const ao3 = clamp(evalFawnSDF(x + nSurf[0] * 0.140, y + nSurf[1] * 0.140, z + nSurf[2] * 0.140) / 0.140, 0.0, 1.0);
              const sdfAO = mix(0.42, 1.0, clamp(ao1 * 0.48 + ao2 * 0.34 + ao3 * 0.18, 0.0, 1.0));

              // Soft fuzzy baby fur-flow field
              let fDir: Vec3;
              if (headMask > 0.5) {
                fDir = hCoord[1] > -0.004 ? headNormLocal(Math.sign(x) * 0.18, 0.12, 0.96) : headNormLocal(Math.sign(x) * 0.24, -0.45, -0.85);
              } else if (y < 0.76) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff - 0.04) {
                fDir = normalize3(Math.sign(x) * 0.14, -0.86, -0.48);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              const strandFine  = fbm3(uAcross * 52.0, uAlong * 9.0, uDepth * 24.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 20.0 + 2.7, uAlong * 5.8 - 1.3, uDepth * 15.0) - 0.5;
              const macroPelage = fbm3(x * 4.6, y * 4.6, z * 4.6) - 0.5;
              const featherN    = (fbm3(x * 12.0, y * 12.0, z * 12.0) - 0.5) * 0.14;

              const normPerturb = headMask > 0.5 ? 0.18 : (y < 0.74 ? 0.20 : 0.34);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.65),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.65),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.65)
              );

              const coatTone = clamp(0.47 + strandFine * 0.64 + tuftClump * 0.44 + macroPelage * 0.32, 0.0, 1.0);
              let col = coatTone < 0.42
                ? mixCol(C.coatDeep, C.coatRich, coatTone / 0.42)
                : mixCol(C.coatRich, C.coatWarm, (coatTone - 0.42) / 0.58);
              col = scaleCol(col, 0.86 + (strandFine + 0.5) * 0.30);
              let sub = 0.24;
              let glyph = strandFine > 0.07 ? 12 : (strandFine < -0.07 ? 3 : (tuftClump > 0.03 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Soft narrow feathered dark-chestnut dorsal spine streak
              const spineX = Math.abs(x) + featherN * 0.08;
              const spineM = (1.0 - smoothstepJS(0.010, 0.038, spineX))
                           * smoothstepJS(0.55, 0.92, nSurf[1])
                           * smoothstepJS(bzOff - 0.12, bzOff + 0.02, z)
                           * (1.0 - smoothstepJS(fzOff + 0.02, fzOff + 0.18, z));
              col = mixCol(col, C.dorsalSpine, spineM * (0.62 + (tuftClump + 0.5) * 0.22));

              // 2. Signature fuzzy warm-taupe baby neck & chest
              const neckBlendZ = smoothstepJS(fzOff - 0.16, fzOff + 0.14, z + featherN);
              const neckBlendY = smoothstepJS(0.72, 0.96, y + featherN * 0.45) * (1.0 - headMask * 0.86);
              const neckW = clamp(neckBlendZ * neckBlendY, 0.0, 1.0);
              if (neckW > 0.02) {
                const strandStr = clamp(0.48 + strandFine * 0.80 + tuftClump * 0.50, 0.0, 1.0);
                const nCol = mixCol(C.neckTaupe, C.neckLight, smoothstepJS(0.32, 0.88, strandStr) * 0.72);
                col = mixCol(col, nCol, neckW * 0.82);
              }

              // 3. Soft cocoa-taupe fuzzy baby legs darkening gently toward ankles
              if (y < 0.80) {
                const legUp = smoothstepJS(0.80, 0.48, y);
                const legLo = smoothstepJS(0.54, 0.20, y);
                col = mixCol(col, C.legMid, legUp * 0.68);
                col = mixCol(col, C.legDark, legLo * 0.80);
                if (legLo > 0.36) {
                  sub = 0.42;
                  glyph = 7;
                }
              }

              // 4. Silky feathered warm-cream belly (zero spots allowed underneath!)
              const bellyW = clamp(
                smoothstepJS(0.98, 0.76, y + featherN * 0.40)
                * smoothstepJS(-0.10, -0.78, nSurf[1] + strandFine * 0.22)
                * smoothstepJS(bzOff - 0.02, bzOff + 0.12, z)
                * (1.0 - smoothstepJS(fzOff + 0.04, fzOff + 0.18, z)),
                0.0, 1.0
              );
              if (bellyW > 0.02) {
                const bCol = scaleCol(C.bellyCream, 0.90 + (strandFine + 0.5) * 0.20);
                col = mixCol(col, bCol, bellyW * 0.86);
              }

              // 5. ABUNDANT CRISP SURFACE-PROJECTED CREAMY-WHITE FAWN SPOTS (her true starry identity!)
              if (y > 0.83 && z > bzOff - 0.21 && z < fzOff + 0.13 && nSurf[1] > -0.06 && headMask < 0.1) {
                const spotJitter = (fbm3(x * 36.0 + dna.spotSeed, y * 36.0, z * 36.0) - 0.5) * 0.22;
                let maxSpot = 0.0;
                for (let s = 0; s < spots.length; ++s) {
                  const sp = spots[s];
                  const dzS = (z - sp.z) / sp.rz;
                  if (Math.abs(dzS) > 1.45) continue;
                  const dyS = (y - sp.y) / sp.ry;
                  if (Math.abs(dyS) > 1.45) continue;
                  const dxS = (x - sp.x) / sp.rx;
                  const d2 = dxS * dxS + dyS * dyS + dzS * dzS;
                  if (d2 < 1.95) {
                    const dist = Math.sqrt(d2) + spotJitter;
                    const m = (1.0 - smoothstepJS(0.46, 1.12, dist)) * sp.bright;
                    if (m > maxSpot) maxSpot = m;
                  }
                }
                const spotZoneMask = smoothstepJS(-0.04, 0.16, nSurf[1]) * (1.0 - spineM * 0.82) * (1.0 - bellyW);
                const sAmt = clamp(maxSpot * spotZoneMask, 0.0, 1.0);
                if (sAmt > 0.03) {
                  const sCol = mixCol(C.spotHalo, C.spotCore, smoothstepJS(0.22, 0.78, sAmt));
                  col = mixCol(col, sCol, sAmt * 0.96);
                  sub = mix(sub, 0.66, sAmt);
                  glyph = 10;
                }
              }

              // 6. Soft, compact, fuzzy tawny-buff baby rump (replaces adult white egg!)
              if (z < bzOff - 0.03 && y > 0.74) {
                const rumpNoise = (fbm3(x * 16, y * 16, z * 16) - 0.5) * 0.020;
                const rearFacing = smoothstepJS(-0.28, -0.70, nSurf[2]);
                const yT = clamp((y - 0.76) / 0.34, 0.0, 1.0);
                const shieldHalfW = 0.022 + Math.sin(safePow(yT, 0.84) * Math.PI) * 0.056;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.64, shieldHalfW * 1.15, Math.abs(x) + rumpNoise))
                               * smoothstepJS(0.76, 0.85, y)
                               * (1.0 - smoothstepJS(1.03, 1.11, y))
                               * rearFacing;
                if (inShield > 0.05) {
                  const rCol = mixCol(C.rumpBuff, C.rumpCore, smoothstepJS(0.25, 0.85, inShield) * 0.62);
                  col = mixCol(col, rCol, inShield * 0.86);
                  sub = 0.60;
                }
              }

              // 7. ADORABLE CUTIEPIE BABY FACE (golden fuzz dome, cream eye rings, cream nose halo & smiling lip!)
              if (headMask > 0.02) {
                const uH = clamp((hCoord[2] + 0.072) / (hLen + 0.072), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                let hCol = mixCol(C.faceCrown, C.faceCheek, clamp(smoothstepJS(0.18, 0.58, uH) * 0.76 + strandFine * 0.34, 0.0, 1.0));
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * 0.34) * 1.0, (hy - 0.015) * 1.20);
                if (absHx > 0.044 && dEyeOrb < 0.044) {
                  const rimM = smoothstepJS(0.018, 0.028, dEyeOrb) * (1.0 - smoothstepJS(0.032, 0.044, dEyeOrb));
                  hCol = mixCol(hCol, C.muzzleHalo, rimM * 0.68);
                }
                const haloM = smoothstepJS(0.76, 0.90, uH) * (1.0 - smoothstepJS(0.024, 0.044, absHx)) * smoothstepJS(-0.042, -0.020, hy);
                hCol = mixCol(hCol, C.muzzleHalo, haloM * 0.78);

                col = mixCol(col, hCol, headMask);

                const noseFront = smoothstepJS(0.880, 0.935, uH);
                const noseUpper = smoothstepJS(-0.023, -0.013, hy) * (1.0 - smoothstepJS(0.004, 0.014, hy));
                const noseW = hy > -0.015 ? 0.0265 : 0.0125;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.76, noseW * 1.12, absHx)) * headMask;
                if (noseMask > 0.24) {
                  const dNostril = Math.hypot((absHx - 0.0122) * 1.15, (hy - (-0.0085)) * 1.45);
                  const philtrum = (absHx < 0.0030 && hy < -0.011 && uH > 0.920);
                  if ((dNostril < 0.0076 && uH > 0.910) || philtrum) {
                    col = COL_FAWN_NOSTRIL;
                    sub = 0.84;
                  } else {
                    const peb = (vnoise3(x * 260.0, y * 260.0, z * 260.0) - 0.5) * 0.22;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_FAWN_NOSE, clamp(noseMask * 1.18, 0.0, 1.0));
                    sub = 0.95;
                  }
                  glyph = 0;
                } else if (headMask > 0.4) {
                  const smileY = -0.023 + smoothstepJS(0.012, 0.026, absHx) * 0.003;
                  const mouthSeam = smoothstepJS(0.68, 0.82, uH) * (1.0 - smoothstepJS(0.95, 0.99, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.008, Math.abs(hy - smileY)));
                  if (mouthSeam > 0.16) col = mixCol(col, COL_FAWN_LIP_DARK, mouthSeam * 0.80);
                  if (uH > 0.72 && hy < -0.021) {
                    const chinM = smoothstepJS(0.75, 0.88, uH) * (1.0 - smoothstepJS(0.018, 0.030, absHx));
                    if (chinM > 0.14) {
                      col = mixCol(col, C.muzzleHalo, chinM * 0.90);
                      sub = 0.62;
                      glyph = 10;
                    }
                  }
                }
              }

              if (sub < 0.85) col = scaleCol(col, sdfAO);

              const [r, g, bl] = jitterCol(col, rng, 0.009);
              const [pxW, pyW, pzW] = xf(x, y, z);
              const [nxW, nyW, nzW] = xfn(finalN[0], finalN[1], finalN[2]);
              const ptSz = cell * (isHeadRegion ? 2.24 : (blockLowerLeg ? 2.28 : 2.38));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // 1. BIG SOULFUL INSET GLOSSY BABY EYES (SDF-projected flush under furry brows — zero bug-eyes!)
  const eyeZ = hLen * 0.34;
  for (const side of [-1, 1]) {
    let ex = side * 0.068;
    const ey = 0.015;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      ex -= side * evalFawnSDF(loc[0], loc[1], loc[2]) * 0.85;
    }
    const eyeR = 0.0265;
    const eYaw = side * 0.64;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { fx: 0.40, fy: 0.28, n: 16, col: [0.002, 0.002, 0.003] as Vec3, sub: 0.99, out: 0.0064 },
      { fx: 0.70, fy: 0.56, n: 24, col: [0.011, 0.006, 0.004] as Vec3, sub: 0.98, out: 0.0054 },
      { fx: 0.96, fy: 0.80, n: 32, col: [0.032, 0.016, 0.008] as Vec3, sub: 0.97, out: 0.0038 },
      { fx: 1.12, fy: 0.94, n: 38, col: [0.014, 0.009, 0.007] as Vec3, sub: 0.30, out: 0.0016 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.fy;
        const du = Math.cos(a) * eyeR * rg.fx;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.34);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0078 * sc, 1.0, seedTag, rg.sub);
      }
    }
    const c1 = headToLocal(ex + side * 0.0072 * ec, ey + 0.0056, eyeZ + 0.0072 * es + 0.0032);
    const [c1x, c1y, c1z] = xf(c1[0], c1[1], c1[2]);
    b.push(c1x, c1y, c1z, side * 0.55, 0.55, 0.62, 0.99, 0.99, 1.00, 1, 0, 0.0056 * sc, 1.0, seedTag, 0.99);
    const c2 = headToLocal(ex + side * 0.0068 * ec, ey - 0.0042, eyeZ + 0.0068 * es - 0.0028);
    const [c2x, c2y, c2z] = xf(c2[0], c2[1], c2[2]);
    b.push(c2x, c2y, c2z, side * 0.55, 0.55, 0.62, 0.92, 0.94, 0.98, 1, 0, 0.0034 * sc, 1.0, seedTag, 0.99);
  }

  // 2. OVERSIZED FLUFFY FEATHERED BABY TULIP EARS (snowy-white inner tufts + dark rims!)
  const earLen = 0.228 * dna.earScale;
  const earMaxW = 0.124 * dna.earScale;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.062, 0.040, -0.026];
    const eDir = isLeft ? dna.earDirL : dna.earDirR;
    const rawCup: Vec3 = isLeft ? [-0.14, -0.03, 0.99] : [0.14, -0.03, 0.99];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(36 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0145 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      for (let iv = 0; iv <= vSteps; ++iv) {
        const u = clamp((iu + (rng() - 0.5) * 0.85) / uSteps, 0.0, 1.0);
        const v = clamp(((iv + (rng() - 0.5) * 0.85) / vSteps) * 2.0 - 1.0, -1.0, 1.0);
        const absV = Math.abs(v);
        const env = u < 0.28
          ? mix(0.32, 1.0, safePow(u / 0.28, 0.70))
          : safePow(Math.sin(clamp((1.0 - u) / 0.72, 0.0, 1.0) * Math.PI * 0.5), 0.74);
        const halfW = earMaxW * 0.5 * Math.max(0.05, env);
        const arch = Math.sin(u * Math.PI) * 0.012;
        const cupDepth = (1.0 - v * v) * 0.026 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI);

        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0072, 0.0030, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.34),
            eCup[1] * surf + eWid[1] * (v * 0.34),
            eCup[2] * surf + eWid[2] * (v * 0.34)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.80, 1.0, u) * 0.85 + smoothstepJS(0.80, 0.98, absV) * 0.78;
          const hairNoise = fbm3(u * 15.0, v * 13.0, side * 4.1);
          const whiteTufts = clamp(
            ((1.0 - smoothstepJS(0.15, 0.82, u)) * 0.88 + smoothstepJS(0.28, 0.78, absV) * 0.72)
            * (0.68 + hairNoise * 0.68) * (1.0 - smoothstepJS(0.80, 0.95, absV)),
            0.0, 1.0
          );
          const innerShade = surf > 0 ? mix(0.66, 1.0, absV * 0.45 + u * 0.55) : 1.0;

          let col: Vec3;
          if (surf > 0) {
            col = mixCol(COL_FAWN_EAR_INNER, COL_FAWN_EAR_TUFT, whiteTufts * 0.95);
            col = scaleCol(mixCol(col, C.earBack, clamp(rimDark, 0.0, 0.90)), innerShade);
          } else {
            col = mixCol(C.faceCheek, C.earBack, clamp(rimDark * 0.78 + 0.32, 0.0, 0.94));
          }
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // 3. PLUMP FLUFFY RUSSET-CRESTED BABY TAIL (isolated rig 0 -> 1 for zero-crack animation!)
  const tailZ0 = bzOff - 0.168;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.052, tailZ0), xf(0.0, 0.962, tailZ0 - 0.072), xf(0.0, 0.876, tailZ0 - 0.056)],
    [0.050 * sc, 0.044 * sc, 0.018 * sc],
    [0.036 * sc, 0.032 * sc, 0.015 * sc],
    0, 0.0, 1.0,
    (t, _ca, sa) => {
      const upperCol = mixCol(C.coatDeep, C.coatRich, 0.36 + t * 0.38);
      return {
        col: sa > -0.24 ? upperCol : C.rumpCore,
        sub: sa > -0.24 ? 0.24 : 0.62,
        glyph: 12,
      };
    },
    0.0062 * sc, (0.0190 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 4. FOUR CUTE DELICATE DARK CLOVEN BABY HOOVES + CORONET CUFFS + REAR DEWCLAWS AT y = 0.000!
  addRoyalStagClovenHoof(b, rng, xf(-fFootX, 0.000, fzOff + 0.036 + fStrideL), yawRad, sc * 0.92, 2, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( fFootX, 0.000, fzOff + 0.036 + fStrideR), yawRad, sc * 0.92, 3, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf(-bFootX, 0.000, bzOff - 0.038 + bStrideL), yawRad, sc * 0.92, 4, seedTag, C.legDark);
  addRoyalStagClovenHoof(b, rng, xf( bFootX, 0.000, bzOff - 0.038 + bStrideR), yawRad, sc * 0.92, 5, seedTag, C.legDark);
}

export function generateRedDeerScene(seed: number, view: RedDeerView): GeneratedRedDeerCloud {
  const b = new PointCloudBuilder();
  if (view === 'stag') {
    appendRoyalStag(b, seed, 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'hind') {
    appendGracefulHind(b, seed, 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'fawn') {
    appendSpottedFawn(b, seed, 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else {
    appendRoyalStag(b, seed + 1, -0.95, 0.0,  0.20,  0.35, false, 0.72, 0.00);
    appendGracefulHind(b, seed + 2,  0.65, 0.0, -0.45, -0.65, true,  0.68, 0.30);
    appendGracefulHind(b, seed + 3,  1.45, 0.0,  0.55, -1.25, false, 0.68, 0.60);
    appendSpottedFawn(b, seed + 4,  0.25, 0.0,  0.78, -0.30, false, 0.72, 0.90);
  }
  return b.build(seed);
}

/** Exact world-space nose/mouth coordinates of the Grazing Hind in Meadow Herd (for grass-pulling FX). */
function getHerdGrazingMuzzleWorld(seed: number): Vec3 {
  const dna = deriveGracefulHindDNA(seed + 2);
  const sc = dna.bodyScale, tMul = dna.torsoLenMul;
  const poll = getHindPollPos(true, tMul);
  const headPitch = 0.84;
  const hLen = 0.212 * dna.skullLenMul;
  const chp = Math.cos(headPitch), shp = Math.sin(headPitch);
  const lx = 0.0;
  const ly = poll[1] + (-0.018) * chp - (hLen * 0.94) * shp;
  const lz = poll[2] + (-0.018) * shp + (hLen * 0.94) * chp;
  const yaw = -0.65;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  return [
    0.65 + (lx * cy + lz * sy) * sc,
    Math.max(0.06, ly * sc),
    -0.45 + (-lx * sy + lz * cy) * sc,
  ];
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SEASONAL MOLTING + ARTICULATED RIG + 128 PX CLOSE-UP FREEZE!)
// -----------------------------------------------------------------------------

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
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform float uTime;
uniform float uStudioMode;
out vec4 outColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
void main() {
  float h = clamp(vUv.y, 0.0, 1.0);
  vec3 col = mix(uHorizonCol, uZenithCol, pow(max(h, 0.0001), 0.62));
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.010, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.014, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.40), cMask * 0.24);
  float sunGlow = pow(max(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0001), 14.0);
  col += uSunCol * sunGlow * 0.16;
  col = mix(col, vec3(1.0, 1.0, 1.0), uStudioMode);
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
  vec2 corners[6] = vec2[6](
    vec2(-1.0, -1.0), vec2( 1.0, -1.0), vec2( 1.0,  1.0),
    vec2(-1.0, -1.0), vec2( 1.0,  1.0), vec2(-1.0,  1.0)
  );
  vec2 xz = uCenterXZ + corners[gl_VertexID] * uHalfExtent;
  vWorldXZ = xz;
  gl_Position = uViewProj * vec4(xz.x, 0.001, xz.y, 1.0);
}
`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vWorldXZ;
uniform vec2 uHoofFL;
uniform vec2 uHoofFR;
uniform vec2 uHoofBL;
uniform vec2 uHoofBR;
uniform vec4 uHoofAlpha;   // Per-hoof height-faded contact shadow opacity [FL, FR, BL, BR]
uniform vec2 uBodyXZ;
uniform vec2 uSunShift;
uniform float uLiftFade;
uniform float uRestBlend;
uniform vec2 uDrinkPos;
uniform float uDrinkRipple;
uniform vec2 uGrazePos;
uniform float uGrazeAmt;
uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform float uTime;
uniform float uStudioMode;
uniform float uIsHerd;
out vec4 outColor;

float hoofShadow(vec2 p, vec2 c, float alpha) {
  if (alpha < 0.02) return 0.0;
  vec2 d = (p - c) / vec2(0.068, 0.090);
  float r2 = dot(d, d);
  float core = exp(-r2 * 2.4) * 0.56;
  vec2 ds = (p - (c + uSunShift * 0.07)) / vec2(0.118, 0.155);
  float penumbra = exp(-dot(ds, ds) * 1.45) * 0.20;
  return (core + penumbra) * alpha;
}

void main() {
  float s = 0.0;
  if (uIsHerd > 0.5) {
    vec2 c0 = (vWorldXZ - vec2(-0.95,  0.20)) / vec2(0.55, 0.85);
    vec2 c1 = (vWorldXZ - vec2( 0.65, -0.45)) / vec2(0.52, 0.72);
    vec2 c2 = (vWorldXZ - vec2( 1.45,  0.55)) / vec2(0.52, 0.72);
    vec2 c3 = (vWorldXZ - vec2( 0.25,  0.78)) / vec2(0.36, 0.48);
    s = exp(-dot(c0, c0) * 1.8) * 0.34
      + exp(-dot(c1, c1) * 1.8) * 0.30
      + exp(-dot(c2, c2) * 1.8) * 0.30
      + exp(-dot(c3, c3) * 1.8) * 0.26;
  } else {
    float h = max(max(hoofShadow(vWorldXZ, uHoofFL, uHoofAlpha.x), hoofShadow(vWorldXZ, uHoofFR, uHoofAlpha.y)),
                  max(hoofShadow(vWorldXZ, uHoofBL, uHoofAlpha.z), hoofShadow(vWorldXZ, uHoofBR, uHoofAlpha.w)));
    vec2 bodyRad = mix(vec2(0.34, 0.76), vec2(0.42, 0.86), uRestBlend);
    vec2 bp = (vWorldXZ - (uBodyXZ + uSunShift * mix(0.50, 0.18, uRestBlend))) / bodyRad;
    float bodyS = exp(-dot(bp, bp) * mix(1.45, 1.90, uRestBlend)) * mix(0.22, 0.52, uRestBlend);
    vec2 bedP = (vWorldXZ - uBodyXZ) / vec2(0.28, 0.60);
    float bedContact = exp(-dot(bedP, bedP) * 2.5) * 0.38 * uRestBlend;
    float standingS = h * (1.0 - uRestBlend * 0.85) + bodyS * mix(0.50, 1.0, uLiftFade);
    s = clamp(max(standingS, bodyS + bedContact), 0.0, 0.72);
  }

  // Subtle translucent riverbank water surface + concentric sipping ripples under muzzle while Drinking
  float waterMask = 0.0;
  float rippleRing = 0.0;
  if (uIsHerd < 0.5 && uDrinkRipple > 0.01) {
    vec2 wd = vWorldXZ - uDrinkPos;
    float dist = length(wd);
    // Gentle shoreline water pool extending forward from muzzle
    vec2 poolCoord = (vWorldXZ - (uDrinkPos + vec2(0.0, 0.14))) / vec2(0.58, 0.38);
    float poolEnv = exp(-dot(poolCoord, poolCoord) * 1.65);
    waterMask = poolEnv * 0.34 * uDrinkRipple;
    // Two expanding concentric sipping ripples radiating from muzzle contact point
    float r1 = fract(uTime * 0.58);
    float r2 = fract(uTime * 0.58 + 0.5);
    float ring1 = exp(-pow((dist - r1 * 0.44) / 0.022, 2.0)) * (1.0 - r1);
    float ring2 = exp(-pow((dist - r2 * 0.44) / 0.022, 2.0)) * (1.0 - r2);
    rippleRing = (ring1 + ring2) * 0.48 * uDrinkRipple * smoothstep(0.52, 0.05, dist);
  }

  // Soft organic emerald meadow grass-tuft turf footprint beneath grazing muzzle (solo Grazing & Meadow Herd!)
  float grassMask = 0.0;
  float grassRing = 0.0;
  if (uGrazeAmt > 0.01) {
    vec2 gd = vWorldXZ - uGrazePos;
    float gDist = length(gd);
    float ang = atan(gd.y, gd.x);
    float tuftWave = 1.0 + 0.18 * sin(ang * 5.0 + 1.2) + 0.12 * sin(ang * 9.0 - 0.6);
    float rEff = gDist / max(0.05, 0.34 * tuftWave);
    grassMask = exp(-rEff * rEff * 2.10) * 0.42 * uGrazeAmt;
    float pBeat = fract(uTime * 0.56 + 0.62);
    grassRing = exp(-pow((gDist - pBeat * 0.34) / 0.034, 2.0)) * (1.0 - pBeat) * 0.28 * uGrazeAmt * smoothstep(0.42, 0.04, gDist);
  }

  float fxAlpha = max(waterMask + rippleRing, grassMask + grassRing);
  float totalAlpha = max(s * mix(0.68, 0.48, uStudioMode), fxAlpha);
  if (totalAlpha < 0.008) discard;

  vec3 shadowTint = mix(vec3(0.06, 0.08, 0.11), vec3(0.08, 0.08, 0.10), uStudioMode);
  vec3 waterTint = mix(vec3(0.18, 0.36, 0.52), vec3(0.32, 0.52, 0.68), uStudioMode);
  vec3 rippleCol = mix(vec3(0.72, 0.88, 0.98), vec3(0.45, 0.68, 0.85), uStudioMode);
  vec3 meadowBase = vec3(0.14, 0.34, 0.11);
  meadowBase = mix(meadowBase, vec3(0.34, 0.28, 0.10), uAutumnAmt * 0.72);
  meadowBase = mix(meadowBase, vec3(0.34, 0.38, 0.34), uWinterAmt * 0.75);
  vec3 meadowTip = mix(meadowBase * 1.45 + vec3(0.06, 0.12, 0.02), vec3(0.55, 0.62, 0.48), uWinterAmt * 0.55);

  float wBlend = clamp((waterMask + rippleRing) / max(totalAlpha, 0.001), 0.0, 1.0);
  float gBlend = clamp((grassMask + grassRing) / max(totalAlpha, 0.001), 0.0, 1.0);
  vec3 col = mix(shadowTint, mix(waterTint, rippleCol, clamp(rippleRing * 2.2, 0.0, 1.0)), wBlend);
  col = mix(col, mix(meadowBase, meadowTip, clamp(grassRing * 2.4, 0.0, 1.0)), gBlend);
  outColor = vec4(col, clamp(totalAlpha, 0.0, 0.80));
}
`;

const RED_DEER_VS = `#version 300 es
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
uniform vec3 uBodyAngles;   // x: bodyYaw, y: bodyPitch, z: bodyRoll
uniform float uBodyCenterY;
uniform float uSpineFlex;
uniform float uBreath;
uniform vec3 uNeckPivot;
uniform vec3 uHeadPivot;
uniform vec3 uNeckAngles;   // x: neckPitch, y: neckYaw, z: neckRoll
uniform float uNeckStretch; // Natural cervical reach extension (Grazing/Drinking)
uniform vec3 uHeadAngles;   // x: headPitch, y: headYaw, z: earAlert
uniform vec2 uLegPivotYZ;   // x: frontShoulderZ, y: backHipZ
uniform float uLegPivotY;
uniform vec2 uLegKneeY;     // x: frontKneeY, y: backHockY
uniform vec2 uLegKneeZ;     // x: frontKneeZ, y: backHockZ
uniform vec4 uLegUpper;     // [FL, FR, BL, BR] upper limb swing (rad)
uniform vec4 uLegLower;     // [FL, FR, BL, BR] lower knee/hock bend (rad)
uniform vec2 uLegSplay;     // x: frontSplay (rad), y: hindSplay (rad)
uniform float uLegFold;     // 0 = standing/moving, 1 = bedded down (Resting)
uniform vec3 uTailPivot;
uniform vec2 uTailAngles;   // x: tailLift, y: tailWag
uniform float uIsHerd;
uniform float uStillFreeze;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vSubTag;

float safePow(float x, float e) {
  return x > 0.0 ? pow(x, e) : 0.0;
}
vec3 safePow3(vec3 v, vec3 e) {
  return vec3(safePow(v.x, e.x), safePow(v.y, e.y), safePow(v.z, e.z));
}
vec3 rotX(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}
vec3 rotZ(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
}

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

  // Authentic seasonal molting: summer reddish-chestnut -> autumn deep copper -> winter thick grey-brown
  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.08) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.94, luma * 0.84, luma * 0.72), albedo * vec3(0.62, 0.70, 0.76), 0.34);
    vec3 autumnCopper = albedo * vec3(0.90, 0.82, 0.75);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }
  float isMane = smoothstep(0.36, 0.40, subTag) * (1.0 - smoothstep(0.46, 0.52, subTag));
  if (isMane > 0.1 && uWinterAmt > 0.05) {
    albedo = mix(albedo, albedo * vec3(0.88, 0.90, 0.94) + vec3(0.015), uWinterAmt * 0.45 * isMane);
  }

  if (uIsHerd > 0.5) {
    float phase = animSeed * 6.283185;
    float breath = sin(uTime * 1.65 + phase) * 0.006 * activeM;
    pos.y += breath * smoothstep(0.30, 1.15, pos.y);
    if (part > 0.5 && part < 1.5 && activeM > 0.5) {
      float w = clamp(rig, 0.0, 1.0);
      if (abs(animSeed - 0.30) < 0.06) {
        // Grazing Hind in Meadow Herd: rhythmic Bite -> Pull/Tug -> Chew motion synced to 3D grass blades!
        float cyc = fract(uTime * 0.56);
        float dip  = smoothstep(0.02, 0.18, cyc) * (1.0 - smoothstep(0.28, 0.42, cyc));
        float pull = smoothstep(0.32, 0.46, cyc) * (1.0 - smoothstep(0.56, 0.72, cyc));
        float chew = smoothstep(0.54, 0.66, cyc) * (1.0 - smoothstep(0.92, 1.00, cyc));
        pos.y += (-dip * 0.032 + pull * 0.044 + sin(uTime * 8.4) * 0.010 * chew) * w;
        pos.x += sin(uTime * 0.85) * 0.016 * w;
      } else {
        pos.y += sin(uTime * 1.15 + phase * 1.7) * 0.014 * w;
        pos.x += sin(uTime * 0.55 + phase) * 0.018 * w;
      }
    }
  } else if (activeM > 0.001) {
    float sc = max(uScale, 0.1);
    float zNorm = pos.z / sc;

    // 1. CONTINUOUS TORSO BREATHING & GALLOP FLEX (zero flank/rib seam)
    float torsoYMask = smoothstep(0.68 * sc, 0.92 * sc, pos.y);
    float ribMask = smoothstep(-0.42, 0.08, zNorm) * (1.0 - smoothstep(0.24, 0.48, zNorm)) * torsoYMask;
    pos.x *= 1.0 + uBreath * 1.10 * ribMask;
    pos.y += uBreath * 0.45 * sc * ribMask;
    float archMask = max(0.0, 1.0 - abs(zNorm + 0.06) * 2.0) * torsoYMask;
    pos.y += uSpineFlex * 0.042 * sc * archMask;

    if (part < 1.5) {
      // 2. ISOLATED WELDED TAIL PLUME (part == 0 && rig > 0 exclusively)
      if (part < 0.5 && rig > 0.001) {
        float tw = smoothstep(0.04, 0.85, rig);
        vec3 tp = pos - uTailPivot;
        tp = rotY(rotX(tp, uTailAngles.x * tw), uTailAngles.y * tw);
        N = rotY(rotX(N, uTailAngles.x * tw), uTailAngles.y * tw);
        pos = tp + uTailPivot;
      } else {
        // 3. VOLUME-PRESERVING CERVICAL ARC TRANSPORT (ZERO zigzag, ZERO dorsal hump, ZERO throat bulge!)
        vec3 neckVec = uHeadPivot - uNeckPivot;
        float L = max(length(neckVec), 0.1);
        vec3 U = neckVec / L;
        // rotX(U, +pi/2) = (0, -U.z, U.y) -> perpendicular forward-down normal in YZ plane
        vec3 Vdown = vec3(0.0, -U.z, U.y);

        vec3 rel0 = pos - uNeckPivot;
        float u0Axis = dot(rel0, U) / L;
        float uStart = -0.16;
        float uEnd = 0.48;

        if (u0Axis > uStart) {
          vec3 rPerp0 = rel0 - (u0Axis * L) * U;
          float vOff = dot(rPerp0, Vdown);
          float chestAnchor = 1.0 - smoothstep(0.15 * sc, 0.29 * sc, vOff) * (1.0 - smoothstep(-0.06, 0.24, u0Axis));

          // Step A: Gentle poll alignment distributed smoothly across upper neck -> cranium (u=0.62..0.98, ZERO V-notch!)
          float wHead = smoothstep(0.62, 0.98, u0Axis) * step(0.5, part);
          if (part > 0.5 && pos.y > uHeadPivot.y + 0.02 * sc) {
            wHead = 1.0;
          }
          if (wHead > 0.001) {
            vec3 hp = pos - uHeadPivot;
            float isAntlerBone = smoothstep(0.56, 0.62, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
            if (abs(hp.x) > 0.055 * sc && hp.z < -0.022 * sc && hp.y > -0.015 * sc && hp.y < 0.115 * sc && isAntlerBone < 0.15) {
              float ew = smoothstep(0.055 * sc, 0.110 * sc, abs(hp.x))
                       * smoothstep(-0.022 * sc, -0.055 * sc, hp.z)
                       * (1.0 - smoothstep(0.085 * sc, 0.115 * sc, hp.y));
              float sideSign = (hp.x >= 0.0) ? 1.0 : -1.0;
              float earYaw = -uHeadAngles.z * 0.22 * sideSign * ew;
              float earPitch = -uHeadAngles.z * 0.13 * ew;
              hp = rotY(rotX(hp, earPitch), earYaw);
              N = rotY(rotX(N, earPitch), earYaw);
            }
            hp = rotY(rotX(hp, uHeadAngles.x * wHead), uHeadAngles.y * wHead);
            N = rotY(rotX(N, uHeadAngles.x * wHead), uHeadAngles.y * wHead);
            pos = hp + uHeadPivot;
          }

          // Step B: Parallel-transport cross-sections rigidly along thoracic-inlet cervical arc (uStart..uEnd),
          // then extend straight & seamlessly through upper neck into skull (ZERO V-notch, ZERO throat bulge!)
          vec3 rel2 = pos - uNeckPivot;
          float u2 = dot(rel2, U) / L;
          if (u2 > uStart) {
            vec3 r2 = rel2 - (u2 * L) * U;
            float Lb = (uEnd - uStart) * L;
            vec3 Pstart = uNeckPivot + (uStart * L) * U;

            float theta = uNeckAngles.x * chestAnchor;
            float yaw = uNeckAngles.y * chestAnchor;
            float roll = uNeckAngles.z * chestAnchor;
            float stretch = uNeckStretch * chestAnchor;

            vec3 center;
            float phi;
            float yawLocal;
            float rollLocal;

            if (u2 < uEnd) {
              float t = (u2 - uStart) / (uEnd - uStart);
              phi = t * theta;
              yawLocal = t * yaw;
              rollLocal = t * roll;
              float sU = t * Lb * (1.0 + stretch * 0.65);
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
      }
    } else {
      // 4. HIERARCHICAL 2-BONE LEG ARTICULATION + LATERAL SPLAY + FULL-3D ROUND RESTING TUCK
      bool isFront = (part < 3.5);
      float upperAng = (part < 2.5) ? uLegUpper.x : ((part < 3.5) ? uLegUpper.y : ((part < 4.5) ? uLegUpper.z : uLegUpper.w));
      float lowerAng = (part < 2.5) ? uLegLower.x : ((part < 3.5) ? uLegLower.y : ((part < 4.5) ? uLegLower.z : uLegLower.w));
      float kneeY = isFront ? uLegKneeY.x : uLegKneeY.y;
      float kneeZ = isFront ? uLegKneeZ.x : uLegKneeZ.y;
      float hipZ  = isFront ? uLegPivotYZ.x : uLegPivotYZ.y;

      // Step A: Lower-limb bend around carpal knee / calcaneal hock (crisp localized joint preserves round cannons!)
      float wLow = smoothstep(kneeY + 0.038 * sc, kneeY - 0.032 * sc, pos.y);
      if (wLow > 0.001) {
        vec3 kp = pos - vec3(pos.x, kneeY, kneeZ);
        kp = rotX(kp, lowerAng * wLow);
        N = rotX(N, lowerAng * wLow);
        pos = kp + vec3(pos.x, kneeY, kneeZ);
      }

      // Step B: Upper-limb swing around shoulder / hip socket
      float wUp = smoothstep(0.12, 0.44, rig);
      vec3 lp = pos - vec3(pos.x, uLegPivotY, hipZ);
      lp = rotX(lp, upperAng * wUp);
      N = rotX(N, upperAng * wUp);
      pos = lp + vec3(pos.x, uLegPivotY, hipZ);

      // Step C: Outward Z-splay around shoulder/hip socket (for Drinking bank stance & Resting hip clearance)
      float splay = isFront ? uLegSplay.x : uLegSplay.y;
      if (abs(splay) > 0.0002) {
        float side = (pos.x >= 0.0) ? 1.0 : -1.0;
        float sx = side * 0.13 * sc;
        vec3 sp = vec3(pos.x - sx, pos.y - uLegPivotY, 0.0);
        sp = rotZ(sp, side * splay * wUp);
        pos.x = sp.x + sx;
        pos.y = sp.y + uLegPivotY;
        N = rotZ(N, side * splay * wUp);
      }

      // Step D: Pure rigid-volume 3D Resting tuck (ZERO vertical floor-squashing -> 100% round 3D legs!)
      if (uLegFold > 0.001) {
        if (isFront) {
          pos.x *= mix(1.0, 0.88, uLegFold * wLow);
          pos.y += uLegFold * 0.14 * sc * wUp;
          pos.z -= uLegFold * 0.16 * sc * wUp;
        } else {
          float splayOut = mix(1.0, 1.15, uLegFold * wUp * (1.0 - wLow));
          float tuckIn = mix(1.0, 0.86, uLegFold * wLow);
          pos.x *= splayOut * tuckIn;
          pos.y += uLegFold * 0.24 * sc * wUp;
        }
      }
    }

    // 5. Whole-body COM pitch, roll & yaw + exact FK grounded vertical offset
    vec3 bp = pos - vec3(0.0, uBodyCenterY, 0.0);
    bp = rotY(rotZ(rotX(bp, uBodyAngles.y), uBodyAngles.z), uBodyAngles.x);
    N = normalize(rotY(rotZ(rotX(N, uBodyAngles.y), uBodyAngles.z), uBodyAngles.x));
    pos = bp + vec3(0.0, uBodyCenterY, 0.0) + uBodyOffset;
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.48) / 1.48, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);
  float fresnel = safePow(1.0 - ndv, 2.5);

  float isGloss   = smoothstep(0.93, 0.97, subTag);
  float isKeratin = smoothstep(0.86, 0.91, subTag) * (1.0 - isGloss);
  float isBone    = smoothstep(0.58, 0.64, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
  float isFur     = (1.0 - isGloss) * (1.0 - isKeratin) * (1.0 - isBone);

  vec3 flowRef = (part > 1.5) ? vec3(0.0, -0.98, -0.18) : vec3(0.0, -0.44, -0.90);
  vec3 furT = flowRef - N * dot(flowRef, N);
  float tLen = length(furT);
  furT = (tLen > 0.001) ? (furT / tLen) : vec3(0.0, 0.0, -1.0);
  vec3 shiftedT = normalize(furT + N * 0.14);
  float tdh = clamp(dot(shiftedT, H), -1.0, 1.0);
  float sinTH = sqrt(max(1.0 - tdh * tdh, 0.0));
  float anisoSheen = isFur * safePow(sinTH, 18.0) * 0.095 * smoothstep(-0.08, 0.58, rawNdl);

  float spec = (isGloss * 1.22 + isKeratin * 0.44 + isBone * 0.15) * safePow(ndh, mix(28.0, 132.0, isGloss));
  float furRim = isFur * fresnel * 0.19 * max(L.y + 0.35, 0.0) * smoothstep(-0.25, 0.65, rawNdl);
  float furScatter = isFur * smoothstep(-0.35, 0.20, rawNdl) * (1.0 - smoothstep(0.20, 0.75, rawNdl)) * 0.095;
  float groundAO = mix(0.80, 1.0, smoothstep(0.0, 0.44, pos.y));

  vec3 bounceDir = normalize(vec3(-L.x, 0.35, -L.z));
  float skyBounce = max(dot(N, bounceDir), 0.0) * 0.18;
  vec3 hemi = (mix(vec3(0.115, 0.105, 0.075), uSkyCol * 0.52 + vec3(0.06, 0.07, 0.09), N.y * 0.5 + 0.5) * 0.62
            + uSkyCol * skyBounce) * groundAO;
  vec3 direct = uSunCol * (ndl * 0.96 + wrapNdl * 0.17);
  vec3 lit = albedo * (hemi + direct)
           + albedo * vec3(1.18, 0.86, 0.58) * furScatter * uSunCol
           + mix(albedo * 1.38 + vec3(0.02), vec3(1.0, 0.96, 0.90), 0.24) * anisoSheen * uSunCol
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.10, 1.00, 0.86) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.64));
  vColor = safePow3(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.08);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.28, 1.0, smoothstep(0.55, 2.20, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const RED_DEER_FS = `#version 300 es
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
      // CLOSE-UP ANTI-SPLIT FREEZE (exact 1:1 with main-game 10x14 px anchored micro-ASCII tiling!):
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

// -----------------------------------------------------------------------------
// PROCEDURAL 3D ANIMATED MEADOW GRASS-PULLING & CHEWING FX (PURE ASCII POINTS!)
// Renders 2,400 zero-VBO procedural ASCII points around the grazing mouth:
//   * 112 lush curved emerald meadow grass blades rooted around the grazing spot
//   *  24 active mouth-pulled blades that stretch & tug upward directly into the lips
//   * 224 flying nibbled emerald grass wisps & flecks bursting gently while chewing
// -----------------------------------------------------------------------------
const GRASS_VS = `#version 300 es
precision highp float;

uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform vec3 uMuzzlePos;
uniform vec2 uGrazePos;
uniform float uGrazeAmt;
uniform float uGrazePull;
uniform float uScale;
uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vAlpha;

float hash1(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453123);
}

void main() {
  int id = gl_VertexID;
  float sc = max(uScale, 0.55);
  vec3 worldPos = vec3(0.0, -10.0, 0.0);
  vec3 col = vec3(0.18, 0.48, 0.14);
  float ptSize = 0.018 * sc;
  float glyph = 11.0;
  float alpha = uGrazeAmt;

  // Seasonal emerald meadow palette (Spring/Summer lush green -> Autumn golden -> Winter frosted sage)
  vec3 colRoot = vec3(0.08, 0.24, 0.06);
  vec3 colMid  = vec3(0.16, 0.48, 0.12);
  vec3 colTip  = vec3(0.36, 0.68, 0.18);
  colRoot = mix(colRoot, vec3(0.24, 0.19, 0.07), uAutumnAmt * 0.72);
  colMid  = mix(colMid,  vec3(0.46, 0.36, 0.12), uAutumnAmt * 0.74);
  colTip  = mix(colTip,  vec3(0.66, 0.52, 0.18), uAutumnAmt * 0.74);
  colRoot = mix(colRoot, vec3(0.24, 0.28, 0.25), uWinterAmt * 0.76);
  colMid  = mix(colMid,  vec3(0.38, 0.44, 0.39), uWinterAmt * 0.76);
  colTip  = mix(colTip,  vec3(0.62, 0.68, 0.64), uWinterAmt * 0.76);

  if (id < 2176) {
    // 136 grass blades x 16 segments each (blades 0..23 are actively pulled into the deer's mouth!)
    int bladeId = id / 16;
    int segId = id - bladeId * 16;
    float s = float(segId) / 15.0;
    float fb = float(bladeId);
    float r1 = hash1(fb * 1.31 + 3.7);
    float r2 = hash1(fb * 2.73 + 9.1);
    float r3 = hash1(fb * 4.19 + 1.9);
    float r4 = hash1(fb * 5.87 + 7.3);

    bool isPulled = bladeId < 24;
    float ang = r1 * 6.283185;
    float rad = isPulled
      ? (0.008 + sqrt(r2) * 0.085) * sc
      : (0.045 + sqrt(r2) * 0.300) * sc;
    vec2 rootXZ = uGrazePos + vec2(cos(ang), sin(ang)) * rad;

    float hBase = (isPulled ? (0.14 + r3 * 0.11) : (0.08 + r3 * 0.15)) * sc;
    float archAmt = (0.03 + r4 * 0.075) * sc;
    float wind = sin(uTime * 2.6 + fb * 0.75 + rootXZ.x * 9.0) * 0.018 * sc * s * s;

    vec3 pNat = vec3(
      rootXZ.x + cos(ang) * archAmt * s * s + wind,
      hBase * s * (1.0 - 0.12 * s * s),
      rootXZ.y + sin(ang) * archAmt * s * s + wind * 0.5
    );

    if (isPulled) {
      // Active mouth-pulled blades: stretch taut & lift straight into the lips on every tug/chew beat!
      float cyc = fract(uTime * 0.56);
      float tugPulse = max(uGrazePull, smoothstep(0.30, 0.46, cyc) * (1.0 - smoothstep(0.56, 0.74, cyc)));
      float chewWave = smoothstep(0.52, 0.64, cyc) * (1.0 - smoothstep(0.92, 1.00, cyc));
      float mouthY = clamp(uMuzzlePos.y, 0.07 * sc, 0.30 * sc);
      vec3 lipTarget = vec3(
        uMuzzlePos.x + (r1 - 0.5) * 0.042 * sc + sin(uTime * 9.5 + fb) * 0.008 * sc * chewWave,
        mouthY + (r4 - 0.45) * 0.028 * sc,
        uMuzzlePos.z + (r2 - 0.5) * 0.042 * sc
      );
      float pullW = smoothstep(0.12, 0.92, s) * clamp(tugPulse * 1.15 + 0.25, 0.0, 1.0);
      vec3 shiver = vec3(sin(uTime * 24.0 + fb * 3.1), 0.0, cos(uTime * 22.0 + fb * 2.3)) * 0.0055 * sc * tugPulse * s;
      if (bladeId < 8 && chewWave > 0.05) {
        float retract = smoothstep(0.55, 0.95, cyc);
        vec3 strandEnd = lipTarget + vec3(
          cos(ang) * 0.055 * (1.0 - retract * 0.65) * sc,
          -0.045 * (1.0 - s) * sc + sin(uTime * 10.0 + fb) * 0.012 * sc,
          sin(ang) * 0.055 * (1.0 - retract * 0.65) * sc
        );
        worldPos = mix(strandEnd, lipTarget, s);
      } else {
        worldPos = mix(pNat, mix(vec3(rootXZ.x, 0.0, rootXZ.y), lipTarget, s), pullW) + shiver;
      }
      ptSize = mix(0.016, 0.011, s) * sc;
      glyph = (s > 0.65) ? 13.0 : 11.0;
    } else {
      float rustle = uGrazePull * exp(-rad / (0.18 * sc)) * 0.022 * sc * s;
      pNat.xz += vec2(cos(ang), sin(ang)) * rustle;
      worldPos = pNat;
      ptSize = mix(0.019, 0.011, s) * sc;
      glyph = (s > 0.72) ? 13.0 : (s > 0.35 ? 11.0 : 12.0);
    }

    vec3 baseCol = mix(colRoot, mix(colMid, colTip, smoothstep(0.32, 1.0, s)), smoothstep(0.0, 0.85, s));
    baseCol *= (0.84 + r4 * 0.34);
    vec3 nBlade = normalize(vec3(cos(ang) * 0.35, 0.86, sin(ang) * 0.35));
    float ndl = max(dot(nBlade, normalize(uSunDir)), 0.0);
    float trans = pow(clamp(dot(-normalize(uSunDir), nBlade) * 0.5 + 0.5, 0.0, 1.0), 2.0) * s * 0.38;
    col = baseCol * (uSkyCol * 0.56 + uSunCol * (0.34 + ndl * 0.72 + trans));
    alpha = uGrazeAmt * (0.94 - s * 0.14);
  } else {
    // 224 flying nibbled/cut emerald grass wisps & flecks popping off during tug & chew!
    float fp = float(id - 2176);
    float p1 = hash1(fp * 1.71 + 4.3);
    float p2 = hash1(fp * 3.13 + 8.9);
    float p3 = hash1(fp * 5.47 + 2.1);
    float p4 = hash1(fp * 7.19 + 6.7);

    float life = fract(uTime * 0.56 + p1 * 0.62);
    float burstMask = smoothstep(0.02, 0.14, life) * (1.0 - smoothstep(0.55, 0.96, life));
    float ang = p2 * 6.283185;
    float spd = (0.045 + p3 * 0.115) * sc;
    float liftV = (0.095 + p4 * 0.120) * sc;
    float grav = 0.24 * sc;

    float mouthY = clamp(uMuzzlePos.y, 0.08 * sc, 0.28 * sc);
    vec3 origin = vec3(
      uMuzzlePos.x + (p1 - 0.5) * 0.055 * sc,
      mouthY - 0.015 * sc + (p4 - 0.5) * 0.030 * sc,
      uMuzzlePos.z + (p3 - 0.5) * 0.055 * sc
    );
    worldPos = origin + vec3(
      cos(ang) * spd * life + sin(uTime * 6.0 + fp) * 0.012 * sc * life,
      max(-origin.y + 0.01, liftV * life - 0.5 * grav * life * life),
      sin(ang) * spd * life + cos(uTime * 5.2 + fp) * 0.012 * sc * life
    );
    col = mix(colMid, colTip * 1.15, p4) * (uSkyCol * 0.52 + uSunCol * 0.78);
    ptSize = (0.0085 + p3 * 0.0065) * sc * (1.0 - life * 0.35);
    glyph = (p2 > 0.5) ? 13.0 : 10.0;
    alpha = uGrazeAmt * burstMask * (0.45 + 0.55 * clamp(uGrazePull + 0.35, 0.0, 1.0));
  }

  vec4 clip = uViewProj * vec4(worldPos, 1.0);
  gl_Position = clip;
  float invW = 1.0 / max(clip.w, 0.08);
  gl_PointSize = clamp(ptSize * uProjScale * invW, 1.8, 42.0);
  vColor = col;
  vGlyphId = glyph;
  vAlpha = alpha;
}
`;

const GRASS_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vGlyphId;
in float vAlpha;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
out vec4 outColor;

void main() {
  if (vAlpha < 0.02) discard;
  vec2 uv = gl_PointCoord;
  vec2 d = uv - vec2(0.5);
  if (dot(d, d) > 0.25) discard;
  float colIdx = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
  vec2 atlasUv = vec2((colIdx + uv.x) / uGlyphCount, uv.y);
  float glyphMask = textureLod(uAtlas, atlasUv, 0.0).r;
  float ink = mix(0.76, 1.08, glyphMask);
  vec3 c = vColor * ink;
  c = c / (vec3(1.0) + c * 0.55);
  c = pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  outColor = vec4(c, vAlpha);
}
`;


function buildPureAsciiAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cellW = 32;
  const cellH = 44;
  const count = PURE_ASCII_GLYPHS.length;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * count;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 31px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; ++i) {
    ctx.fillText(PURE_ASCII_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
  }
  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create ASCII atlas texture');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function compileProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const compile = (type: number, src: string): WebGLShader => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error('Shader creation failed');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'unknown';
      gl.deleteShader(sh);
      throw new Error(`Shader compile error: ${log}`);
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Program creation failed');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'unknown';
    throw new Error(`Program link error: ${log}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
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
  const [zx, zy, zz] = normalize3(eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]);
  const [xx, xy, xz] = normalize3(zz, 0, -zx);
  const [yx, yy, yz] = [zy * xz - zz * xy, zz * xx - zx * xz, zx * xy - zy * xx];
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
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

export class RedDeerLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RedDeerLabState) => void;
  private skyProg: WebGLProgram;
  private shadowProg: WebGLProgram;
  private deerProg: WebGLProgram;
  private grassProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private fsm = new RedDeerFSM();
  private camYaw = 0.88;
  private camPitch = 0.14;
  private camDist = 3.95;
  private camTarget: Vec3 = [0.0, 1.08, 0.08];
  private smoothCamDropY = 0.0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFrameMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedDeerLabState = {
    seed: 20261218,
    view: 'stag',
    behavior: 'idle',
    animState: 'idle',
    autoMode: true,
    stillFreeze: false,
    lastTransition: 'Spawn → Idle',
    availableTransitions: DEER_FSM_GRAPH.idle,
    season: 'summer',
    timePreset: 'golden',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
    dnaLabel: '12-PT CHALICE · CHESTNUT',
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RedDeerLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.shadowProg = compileProgram(gl, SHADOW_VS, SHADOW_FS);
    this.deerProg = compileProgram(gl, RED_DEER_VS, RED_DEER_FS);
    this.grassProg = compileProgram(gl, GRASS_VS, GRASS_FS);
    this.atlasTex = buildPureAsciiAtlas(gl);

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) throw new Error('VAO/VBO creation failed');
    this.vao = vao;
    this.vbo = vbo;

    this.bindInput();
    this.rebuildGeometry();
    this.applyCamPreset('hero');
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.45, 11.0);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.45, 11.0);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRedDeerScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    this.state.dnaLabel = this.state.view === 'stag'
      ? deriveRoyalStagDNA(this.state.seed).dnaLabel
      : (this.state.view === 'hind'
        ? deriveGracefulHindDNA(this.state.seed).dnaLabel
        : (this.state.view === 'fawn' ? deriveSpottedFawnDNA(this.state.seed).dnaLabel : ''));
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = RED_DEER_STRIDE * 4;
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

  setView(view: RedDeerView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setAnimState(target: DeerAnimState, disableAuto = true): void {
    if (disableAuto) this.fsm.autoMode = false;
    this.fsm.setStateDirect(target);
    this.emitState();
  }

  triggerTransition(triggerName: DeerTrigger): boolean {
    const ok = this.fsm.trigger(triggerName);
    if (ok) this.emitState();
    return ok;
  }

  setAutoMode(enabled: boolean): void {
    this.fsm.autoMode = enabled;
    if (enabled) this.fsm.stillFreeze = false;
    this.emitState();
  }

  toggleAutoMode(): void {
    this.setAutoMode(!this.fsm.autoMode);
  }

  setStillFreeze(frozen: boolean): void {
    this.fsm.stillFreeze = frozen;
    if (frozen) this.fsm.autoMode = false;
    this.emitState();
  }

  toggleStillFreeze(): void {
    this.setStillFreeze(!this.fsm.stillFreeze);
  }

  setBehavior(b: RedDeerBehavior): void {
    if (b === 'inspect') {
      this.setStillFreeze(true);
    } else {
      this.setAnimState(b, true);
    }
  }

  setSeason(s: RedDeerSeason): void {
    this.state.season = s;
    this.emitState();
  }

  setAsciiMode(mode: RedDeerAsciiMode): void {
    this.state.asciiMode = mode;
    this.emitState();
  }

  setTimePreset(t: RedDeerTimePreset): void {
    this.state.timePreset = t;
    this.emitState();
  }

  setCamPreset(c: RedDeerCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.emitState();
  }

  private getArchetype(): DeerArchetype {
    return this.state.view === 'fawn' ? 'fawn' : (this.state.view === 'hind' ? 'hind' : 'stag');
  }

  private applyCamPreset(c: RedDeerCamPreset): void {
    const isHerd = this.state.view === 'herd';
    const isStag = this.state.view === 'stag';
    const isHind = this.state.view === 'hind';
    const isFawn = this.state.view === 'fawn';
    const arch = this.getArchetype();
    const hindDnaCam = isHind ? deriveGracefulHindDNA(this.state.seed) : null;
    const fawnDnaCam = isFawn ? deriveSpottedFawnDNA(this.state.seed) : null;
    const sc = hindDnaCam ? hindDnaCam.bodyScale : (fawnDnaCam ? fawnDnaCam.bodyScale : getArchetypeSpec(arch).sc);
    const poll = isStag
      ? getStagPollPos(false)
      : (hindDnaCam
        ? getHindPollPos(false, hindDnaCam.torsoLenMul)
        : (fawnDnaCam ? getFawnPollPos(false, fawnDnaCam.torsoLenMul) : getPollPos(arch, false)));
    const cy = isHerd ? 0.95 : (isStag ? 1.15 : 0.86 * sc);
    const baseDist = isHerd ? 6.4 : (isStag ? 4.15 : 3.25 * sc);
    if (c === 'front') {
      this.camYaw = 0.00; this.camPitch = 0.05; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.14 * sc];
    } else if (c === 'side') {
      this.camYaw = -Math.PI * 0.5; this.camPitch = 0.04; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.02 * sc];
    } else if (c === 'right') {
      this.camYaw = Math.PI * 0.5; this.camPitch = 0.04; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.02 * sc];
    } else if (c === 'rear') {
      this.camYaw = Math.PI; this.camPitch = 0.05; this.camDist = baseDist * 0.98;
      this.camTarget = [0.0, cy, -0.10 * sc];
    } else if (c === 'rear34') {
      this.camYaw = 2.42; this.camPitch = 0.10; this.camDist = baseDist * 1.02;
      this.camTarget = [0.0, cy, -0.05 * sc];
    } else if (c === 'dorsal') {
      this.camYaw = 2.65; this.camPitch = 0.62; this.camDist = baseDist * 1.04;
      this.camTarget = [0.0, cy * 0.92, 0.0];
    } else if (c === 'portrait') {
      this.camYaw = 0.44; this.camPitch = 0.06; this.camDist = (isStag ? 1.72 : 0.96 * sc);
      this.camTarget = isHerd ? [-0.65, 1.68, 0.86] : [0.0, (isStag ? 1.70 : poll[1] * sc), (poll[2] + 0.06) * sc];
    } else if (c === 'frontHoof') {
      this.camYaw = 0.72; this.camPitch = 0.06; this.camDist = 1.18 * sc;
      this.camTarget = [0.0, 0.34 * sc, (isStag ? 0.43 : 0.36) * sc];
    } else if (c === 'rearHoof') {
      this.camYaw = 2.15; this.camPitch = 0.06; this.camDist = 1.24 * sc;
      this.camTarget = [0.0, 0.36 * sc, (isStag ? -0.60 : -0.48) * sc];
    } else {
      if (isHerd) {
        this.camYaw = 0.56; this.camPitch = 0.14; this.camDist = 6.4;
        this.camTarget = [0.20, 0.95, 0.15];
      } else {
        this.camYaw = 0.78; this.camPitch = 0.10; this.camDist = baseDist;
        this.camTarget = [0.0, cy, 0.06 * sc];
      }
    }
  }

  start(): void {
    this.lastFrameMs = performance.now();
    const loop = (now: number) => {
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private renderFrame(nowMs: number): void {
    const gl = this.gl;
    const dt = clamp((nowMs - this.lastFrameMs) * 0.001, 0.0, 0.05);
    this.lastFrameMs = nowMs;
    const elapsed = (nowMs - this.startMs) * 0.001;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.03, 0.04, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.54, 0.62, 0.56];
    let sunCol: Vec3 = [1.34, 1.26, 1.14];
    let skyCol: Vec3 = [0.58, 0.76, 0.92];
    let zenith: Vec3 = [0.22, 0.44, 0.78];
    let horizon: Vec3 = [0.64, 0.76, 0.88];

    if (this.state.season === 'winter') {
      zenith = [0.44, 0.52, 0.62]; horizon = [0.78, 0.82, 0.88];
      skyCol = [0.72, 0.78, 0.85]; sunCol = [1.22, 1.24, 1.28];
    }
    if (this.state.timePreset === 'golden') {
      sunDir = [0.68, 0.34, 0.65]; sunCol = [1.46, 1.08, 0.74];
      zenith = [0.18, 0.36, 0.68]; horizon = [0.82, 0.70, 0.58];
      skyCol = [0.74, 0.70, 0.66];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.22, 0.52]; sunCol = [1.38, 0.88, 0.58];
      zenith = [0.14, 0.26, 0.52]; horizon = [0.84, 0.58, 0.46];
      skyCol = [0.74, 0.62, 0.58];
    } else if (this.state.timePreset === 'dusk') {
      sunDir = [-0.58, 0.24, 0.76]; sunCol = [1.14, 0.78, 0.62];
      zenith = [0.08, 0.14, 0.34]; horizon = [0.46, 0.38, 0.48];
      skyCol = [0.44, 0.48, 0.64];
    } else if (this.state.timePreset === 'studio') {
      sunDir = [0.45, 0.68, 0.58]; sunCol = [1.18, 1.18, 1.18];
      zenith = [1.0, 1.0, 1.0]; horizon = [1.0, 1.0, 1.0];
      skyCol = [0.92, 0.92, 0.94];
    }

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const arch = this.getArchetype();
    const isStagView = this.state.view === 'stag';
    const isHindView = this.state.view === 'hind';
    const isFawnView = this.state.view === 'fawn';
    const stagDna = isStagView ? deriveRoyalStagDNA(this.state.seed) : null;
    const hindDna = isHindView ? deriveGracefulHindDNA(this.state.seed) : null;
    const fawnDna = isFawnView ? deriveSpottedFawnDNA(this.state.seed) : null;
    const sp = getArchetypeSpec(arch);
    const sc = stagDna ? stagDna.bodyScale : (hindDna ? hindDna.bodyScale : (fawnDna ? fawnDna.bodyScale : sp.sc));
    const isHerd = this.state.view === 'herd';
    const isStill = this.fsm.stillFreeze;
    const winterAmt = this.state.season === 'winter' ? 1.0 : 0.0;
    const autumnAmt = this.state.season === 'autumn' ? 1.0 : 0.0;
    const poll = stagDna
      ? getStagPollPos(false, stagDna.torsoLenMul)
      : (hindDna
        ? getHindPollPos(false, hindDna.torsoLenMul)
        : (fawnDna ? getFawnPollPos(false, fawnDna.torsoLenMul) : getPollPos(arch, false)));

    // Build archetype-exact skeletal landmarks first so CPU FK matches RED_DEER_VS 1:1
    const tMul = stagDna ? stagDna.torsoLenMul : (hindDna ? hindDna.torsoLenMul : (fawnDna ? fawnDna.torsoLenMul : 1.0));
    const fzBase = stagDna ? 0.42 * tMul : (hindDna ? 0.37 * tMul : (fawnDna ? 0.36 * tMul : 0.34 * sp.bodyZScale));
    const bzBase = stagDna ? -0.50 * tMul : (hindDna ? -0.45 * tMul : (fawnDna ? -0.43 * tMul : -0.43 * sp.bodyZScale));
    const bodyCenterY = (isStagView ? 1.00 : 0.98) * sc;
    const neckPivot: Vec3 = [
      0.0,
      1.02 * sc,
      (stagDna ? 0.36 * tMul : (hindDna ? 0.34 * tMul : (fawnDna ? 0.33 * tMul : (fzBase + 0.02)))) * sc,
    ];
    const headPivot: Vec3 = [poll[0] * sc, poll[1] * sc, poll[2] * sc];
    const legPivotY = (isStagView ? 0.92 : 0.90) * sc;
    const legPivotYZ: [number, number] = [
      (stagDna ? fzBase : (hindDna ? fzBase : (fawnDna ? fzBase : 0.36 * sp.bodyZScale))) * sc,
      bzBase * sc,
    ];
    const legKneeY: [number, number] = [
      (isStagView ? 0.45 : ((hindDna || fawnDna) ? 0.445 : 0.44)) * sc,
      (isStagView ? 0.485 : (hindDna ? 0.475 : (fawnDna ? 0.470 : 0.465))) * sc,
    ];
    const legKneeZ: [number, number] = [
      (stagDna ? fzBase - 0.008 : (hindDna ? fzBase + 0.002 : (fawnDna ? fzBase + 0.006 : fzBase + 0.04))) * sc,
      (stagDna ? bzBase - 0.162 : (hindDna ? bzBase - 0.166 : (fawnDna ? bzBase - 0.158 : bzBase - 0.165))) * sc,
    ];
    const tailPivot: Vec3 = [
      0.0,
      (isStagView ? 1.062 : (hindDna ? 1.058 : (fawnDna ? 1.052 : (sp.croupY + 0.01)))) * sc,
      (stagDna ? bzBase - 0.188 : (hindDna ? bzBase - 0.182 : (fawnDna ? bzBase - 0.168 : bzBase - 0.185))) * sc,
    ];

    const fzHoof = stagDna ? (fzBase + 0.028) * sc : ((hindDna || fawnDna) ? (fzBase + 0.036) * sc : (fzBase + 0.068) * sc);
    const bzHoof = stagDna ? (bzBase - 0.038) * sc : (hindDna ? (bzBase - 0.040) * sc : (fawnDna ? (bzBase - 0.038) * sc : (bzBase - 0.044) * sc));
    const fxHoof = stagDna ? 0.118 * sc : (hindDna ? 0.098 * sc : (fawnDna ? 0.094 * sc : sp.fFootX * sc));
    const bxHoof = stagDna ? 0.122 * sc : (hindDna ? 0.102 * sc : (fawnDna ? 0.098 * sc : sp.bFootX * sc));
    const fStrL = stagDna ? stagDna.fStrideL : (hindDna ? hindDna.fStrideL : (fawnDna ? fawnDna.fStrideL :  0.042));
    const fStrR = stagDna ? stagDna.fStrideR : (hindDna ? hindDna.fStrideR : (fawnDna ? fawnDna.fStrideR : -0.042));
    const bStrL = stagDna ? stagDna.bStrideL : (hindDna ? hindDna.bStrideL : (fawnDna ? fawnDna.bStrideL : -0.042));
    const bStrR = stagDna ? stagDna.bStrideR : (hindDna ? hindDna.bStrideR : (fawnDna ? fawnDna.bStrideR :  0.042));
    const landmarks: DeerRigLandmarks = {
      sc,
      bodyCenterY,
      neckPivot,
      headPivot,
      legPivotY,
      legPivotYZ,
      legKneeY,
      legKneeZ,
      kneeRestPos: [
        [-fxHoof, legKneeY[0], legKneeZ[0]],
        [ fxHoof, legKneeY[0], legKneeZ[0]],
      ],
      hoofRestPos: [
        [-fxHoof, 0.0, fzHoof + fStrL * sc],
        [ fxHoof, 0.0, fzHoof + fStrR * sc],
        [-bxHoof, 0.0, bzHoof + bStrL * sc],
        [ bxHoof, 0.0, bzHoof + bStrR * sc],
      ],
    };

    // Advance 7-State Animation Engine & solve exact 2-bone FK ground-lock + per-hoof shadow tracking
    const { pose: rawPose, transitioned } = this.fsm.update(dt, sc, isStagView);
    if (transitioned) {
      this.emitState();
    }
    const { pose, hoofWorld, hoofAlpha, muzzleWorld, muzzleWorldXZ } = isStill
      ? {
          pose: rawPose,
          hoofWorld: landmarks.hoofRestPos,
          hoofAlpha: [1.0, 1.0, 1.0, 1.0] as [number, number, number, number],
          muzzleWorld: [0.0, 0.16 * sc, 1.0 * sc] as [number, number, number],
          muzzleWorldXZ: [0.0, 1.0 * sc] as [number, number],
        }
      : solveGroundedPose(rawPose, landmarks);

    // Active grazing grass-pulling coordinates (solo Grazing state OR Grazing Hind in Meadow Herd!)
    const herdMuzzle = isHerd ? getHerdGrazingMuzzleWorld(this.state.seed) : muzzleWorld;
    const activeGrazeMuzzle: Vec3 = isHerd ? herdMuzzle : muzzleWorld;
    const activeGrazeAmt = isHerd ? 1.0 : (isStill ? 0.0 : pose.grazeAmt);
    const herdCyc = ((elapsed * 0.56) % 1.0 + 1.0) % 1.0;
    const herdPull = smoothstepJS(0.32, 0.46, herdCyc) * (1.0 - smoothstepJS(0.56, 0.72, herdCyc));
    const activeGrazePull = isHerd ? (isStill ? 0.15 : herdPull) : (isStill ? 0.0 : pose.grazePull);
    const activeGrazeScale = isHerd ? 0.90 : sc;

    const desiredCamDrop = (!isHerd && !isStill) ? (pose.legFold * -0.34 * sc) : 0.0;
    this.smoothCamDropY += (desiredCamDrop - this.smoothCamDropY) * Math.min(1.0, dt * 4.5);
    const activeTarget: Vec3 = [
      this.camTarget[0],
      Math.max(0.22 * sc, this.camTarget[1] + this.smoothCamDropY),
      this.camTarget[2],
    ];

    const eye: Vec3 = [
      activeTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      activeTarget[1] + Math.sin(this.camPitch) * this.camDist,
      activeTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.05, 50.0);
    const viewM = lookAtMat(eye, activeTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    // Grounded 4-hoof FK contact shadows (height-faded individually!) + body cast shadow / resting bed pool
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shadowProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uCenterXZ'), isHerd ? 0.25 : pose.bodyOffset[0], isHerd ? 0.20 : pose.bodyOffset[2]);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uHalfExtent'), isHerd ? 3.2 : 2.35 * sc);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofFL'), hoofWorld[0][0], hoofWorld[0][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofFR'), hoofWorld[1][0], hoofWorld[1][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofBL'), hoofWorld[2][0], hoofWorld[2][2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofBR'), hoofWorld[3][0], hoofWorld[3][2]);
    gl.uniform4f(gl.getUniformLocation(this.shadowProg, 'uHoofAlpha'), hoofAlpha[0], hoofAlpha[1], hoofAlpha[2], hoofAlpha[3]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uBodyXZ'), pose.bodyOffset[0], pose.bodyOffset[2] - 0.03 * sc);
    const sunInvY = 1.0 / Math.max(sunDir[1], 0.36);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uSunShift'), -sunDir[0] * sunInvY * 0.35, -sunDir[2] * sunInvY * 0.35);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uLiftFade'), clamp(1.0 - Math.max(0.0, pose.bodyOffset[1]) * 3.0, 0.28, 1.0));
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uRestBlend'), isStill ? 0.0 : pose.legFold);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uDrinkPos'), muzzleWorldXZ[0], muzzleWorldXZ[1]);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uDrinkRipple'), isStill ? 0.0 : pose.drinkRipple);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uGrazePos'), activeGrazeMuzzle[0], activeGrazeMuzzle[2]);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uGrazeAmt'), activeGrazeAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uWinterAmt'), winterAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uAutumnAmt'), autumnAmt);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uIsHerd'), isHerd ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
    gl.depthMask(true);

    // Draw Red Deer Pure 3D ASCII Point Cloud with 2-Bone Articulated GPU Rig
    gl.useProgram(this.deerProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.deerProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.deerProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uTime'), elapsed);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSkyCol'), skyCol);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uWinterAmt'), winterAmt);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uAutumnAmt'), autumnAmt);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uScale'), sc);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uBodyOffset'), pose.bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uBodyAngles'), pose.bodyYaw, pose.bodyPitch, pose.bodyRoll);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBodyCenterY'), bodyCenterY);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uSpineFlex'), pose.spineFlex);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBreath'), pose.breath);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), neckPivot);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), headPivot);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckAngles'), pose.neckPitch, pose.neckYaw, pose.neckRoll);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uNeckStretch'), pose.neckStretch);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadAngles'), pose.headPitch, pose.headYaw, pose.earAlert);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'), legPivotYZ[0], legPivotYZ[1]);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uLegPivotY'), legPivotY);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegKneeY'), legKneeY[0], legKneeY[1]);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegKneeZ'), legKneeZ[0], legKneeZ[1]);
    gl.uniform4f(gl.getUniformLocation(this.deerProg, 'uLegUpper'), pose.legUpper[0], pose.legUpper[1], pose.legUpper[2], pose.legUpper[3]);
    gl.uniform4f(gl.getUniformLocation(this.deerProg, 'uLegLower'), pose.legLower[0], pose.legLower[1], pose.legLower[2], pose.legLower[3]);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegSplay'), pose.frontSplay, pose.hindSplay);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uLegFold'), pose.legFold);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uTailPivot'), tailPivot);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uTailAngles'), pose.tailLift, pose.tailWag);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uIsHerd'), isHerd ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.state.pointCount);
    gl.bindVertexArray(null);

    // 3D Animated Grazing Grass-Pulling & Chewing Pass (emerald meadow tuft + mouth-pulled blades + flying wisps!)
    if (activeGrazeAmt > 0.01) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.grassProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
      gl.uniform1i(gl.getUniformLocation(this.grassProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.grassProg, 'uViewProj'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uProjScale'), projScale);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uTime'), isStill ? 0.85 : elapsed);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uMuzzlePos'), activeGrazeMuzzle);
      gl.uniform2f(gl.getUniformLocation(this.grassProg, 'uGrazePos'), activeGrazeMuzzle[0], activeGrazeMuzzle[2]);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uGrazeAmt'), activeGrazeAmt);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uGrazePull'), activeGrazePull);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uScale'), activeGrazeScale);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uWinterAmt'), winterAmt);
      gl.uniform1f(gl.getUniformLocation(this.grassProg, 'uAutumnAmt'), autumnAmt);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSunDir'), sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSunCol'), sunCol);
      gl.uniform3fv(gl.getUniformLocation(this.grassProg, 'uSkyCol'), skyCol);
      gl.drawArrays(gl.POINTS, 0, 2400);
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
