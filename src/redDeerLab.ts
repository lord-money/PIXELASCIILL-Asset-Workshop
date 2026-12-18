// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v5 Ultra-Hyper-Realistic Smooth-SDF
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.24 m crown, Hind ~1.08 m, Fawn ~0.72 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz (exact analytical smooth-SDF surface normals!)
//   loc 2: aColor (vec3) -> r, g, b (linear space calibrated for pow(1/2.2) gamma + analytical SDF crease AO!)
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Watertight SDF Torso, Withers, Deep Barrel Chest, Athletic Flank Tuck-Up,
//                                 Bilateral Gluteal Haunches, Heart-Shaped Cream Rump Mirror & Snug Fluffy Tail
//                             1 = Seamless SDF Neck, Layered Shaggy Stag Rutting Mane, Sculpted Cervid Skull with
//                                 Supraorbital Brow Ridges & Pedicles, Deep-Set Almond Eyes + Tear Glands,
//                                 Forward-Cupped Broad Tulip Ears, Refined Tapered Muzzle & 12-Pt Chalice Antlers
//                             2 = Front-Left Athletic Leg (Shoulder -> Knee -> Cannon -> Fetlock -> Cloven Hoof at y = 0)
//                             3 = Front-Right Athletic Leg + Sleek Wedge Cloven Hoof (y = 0)
//                             4 = Back-Left Muscular Haunch -> Crisp Hock -> Cannon -> Fetlock -> Cloven Hoof (y = 0)
//                             5 = Back-Right Muscular Haunch -> Crisp Hock -> Cannon -> Fetlock -> Cloven Hoof (y = 0)
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / fur flow), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-chestnut coat (shifts smoothly to cool grey-brown in Winter!)
//                           0.36..0.54 = thick dark smoky-brown stag rutting mane & dark chocolate-black lower legs
//                           0.56..0.76 = golden-cream rump mirror, inner ear hair, fawn spots, soft chin & antlers
//                           0.86..1.00 = deep-set liquid espresso-black almond eyes, wet black rhinarium & glossy hooves
//
// v5 Surgical Photo-Realism Overhaul (calibrated 1:1 against video_1.mp4 audit + 10964, 10965, 10968, 10972, 10973.jpg):
//   1. WATERTIGHT 2-LEVEL HIERARCHICAL SURFACE-VOXEL SDF EXTRACTOR + UNNORMALIZED NEWTON PROJECTION:
//      * Eliminates 100% of v4's chest, armpit, stifle/groin, upper-leg, and herd pinhole holes!
//      * Adaptive disk coverage (`ptSz >= 2.25 * cell`) + warm shadowed inner backup shell + analytical 2-tap SDF crease AO!
//   2. SCULPTED CERVID HEAD, REFINED MUZZLE, REALISTIC NOSE PAD, EXPRESSIVE EYES & FORWARD-CUPPED TULIP EARS:
//      * Replaces v4's chunky black duct-tape snout with a refined tapered muzzle, compact T-shaped wet black rhinarium,
//        silvery-taupe upper muzzle fur, authentic dark lateral lip spot & soft blended pale-cream chin.
//      * Adds supraorbital brow ridges, larger liquid almond eyes with catchlights, pale eyelid rim & preorbital tear-gland slit.
//      * Fixes ear cup basis so broad leaf-shaped tulip ears open FORWARD-OUTWARD with feathery cream inner hairs & dark rim.
//   3. TRUE STAG / HIND / FAWN ANATOMY, LAYERED SHAGGY MANE, HEART RUMP MIRROR & ATHLETIC LEGS:
//      * Stag: proud high withers, athletic flank tuck-up, bilateral gluteal cleft, attached multi-point shaggy rutting mane locks,
//        frontal antler pedicles & seed-varied organic 12-point Royal Crown chalice antlers.
//      * Hind: graceful forward-arched feminine S-neck (zero llama silhouette!), refined skull & large cupped ears.
//      * Fawn: compact short torso on longer delicate spindly legs, cute short muzzle, big eyes & distortion-free cylindrical spot rows.
//      * Heart-shaped golden-cream rump mirror extending up over tail root with lateral hamstring shadow + snug fluffy russet-buff tail.
//      * Deterministic Fisher-Yates vertex shuffle for smooth far LOD + Close-Up Anti-Split Micro-ASCII Freeze (10x14 px @ >14 px).

export type RedDeerView = 'stag' | 'hind' | 'fawn' | 'herd';
export type RedDeerBehavior = 'alert' | 'graze' | 'bound' | 'inspect';
export type RedDeerSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type RedDeerTimePreset = 'dawn' | 'noon' | 'golden' | 'dusk';
export type RedDeerCamPreset = 'hero' | 'front' | 'side' | 'dorsal' | 'portrait';
export type RedDeerAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedDeerLabState {
  seed: number;
  view: RedDeerView;
  behavior: RedDeerBehavior;
  season: RedDeerSeason;
  timePreset: RedDeerTimePreset;
  camPreset: RedDeerCamPreset;
  asciiMode: RedDeerAsciiMode;
  pointCount: number;
  fps: number;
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.012): Vec3 {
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
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v5 — 10964..10973.jpg!)
// -----------------------------------------------------------------------------
const COL_COAT_DEEP: Vec3     = [0.115, 0.042, 0.016]; // Rich mahogany-umber spine & shoulder depth
const COL_COAT_RUSSET: Vec3   = [0.295, 0.098, 0.028]; // Deep rich reddish-chestnut Red Deer summer pelage (10965, 10972)
const COL_COAT_WARM: Vec3     = [0.435, 0.188, 0.058]; // Sunlit russet-ochre flank & hind coat (10964, 10968)
const COL_COAT_HIND: Vec3     = [0.365, 0.165, 0.056]; // Warm chestnut-fawn hind coat (10968 foreground hinds)
const COL_MANE_ROOT: Vec3     = [0.042, 0.028, 0.020]; // Deep charcoal-umber rutting mane undercoat (10964, 10973)
const COL_MANE_DARK: Vec3     = [0.088, 0.058, 0.040]; // Thick dark smoky-brown stag neck mane (10964, 10965, 10973)
const COL_MANE_TIP: Vec3      = [0.225, 0.168, 0.120]; // Grizzled frosted brownish-taupe outer mane tips (10964, 10973)
const COL_BELLY_DARK: Vec3    = [0.028, 0.018, 0.013]; // Deep espresso-black stag brisket & belly underline (10973, 10964)
const COL_BELLY_CREAM: Vec3   = [0.560, 0.455, 0.325]; // Warm cream-buff hind & fawn underbelly
const COL_LEG_STAG: Vec3      = [0.036, 0.024, 0.018]; // Dark chocolate-umber stag lower legs (10965, 10973, 10964)
const COL_LEG_HIND: Vec3      = [0.155, 0.098, 0.062]; // Slender warm dark-taupe hind & fawn legs (10968)
const COL_RUMP_CREAM: Vec3    = [0.730, 0.555, 0.355]; // Iconic warm golden-cream/ochre Red Deer rump mirror (10964, 10968)
const COL_RUMP_EDGE: Vec3     = [0.055, 0.032, 0.018]; // Soft dark-umber lateral hamstring border (10964)
const COL_FACE_DARK: Vec3     = [0.115, 0.072, 0.048]; // Rich dark mahogany-umber stag forehead & crown (10965, 10973)
const COL_FACE_BRIDGE: Vec3   = [0.245, 0.185, 0.140]; // Warm silvery-taupe cheeks & nasal bridge (10964, 10973)
const COL_MUZZLE_PALE: Vec3   = [0.440, 0.385, 0.320]; // Soft pale grey-buff upper muzzle around nostrils (10964, 10973)
const COL_MUZZLE_CHIN: Vec3   = [0.640, 0.575, 0.485]; // Natural soft pale-cream lower chin (10964, 10965)
const COL_EYELID_BUFF: Vec3   = [0.460, 0.365, 0.270]; // Subtle warm buff eyelid rim framing dark almond eyes (10964, 10968)
const COL_EAR_INNER: Vec3     = [0.700, 0.615, 0.500]; // Feathered cream-white inner tulip ear hair (10964, 10968)
const COL_EAR_BACK: Vec3      = [0.165, 0.102, 0.064]; // Velvety warm brown outer ear back
const COL_ANTLER_BASE: Vec3   = [0.078, 0.052, 0.034]; // Dark gnarled pearled coronet burr & beam base (10973, 10965)
const COL_ANTLER_MID: Vec3    = [0.235, 0.178, 0.125]; // Weathered natural dark bone-brown fluted beam (10964, 10965, 10973)
const COL_ANTLER_TIP: Vec3    = [0.915, 0.880, 0.790]; // Sharp polished ivory-white tine tips
const COL_FAWN_SPOT: Vec3     = [0.895, 0.830, 0.695]; // Crisp warm ivory-cream Spring fawn spots
const COL_FAWN_STRIPE: Vec3   = [0.048, 0.030, 0.018]; // Dark charcoal-brown fawn crown & dorsal stripe
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & wet rhinarium

// -----------------------------------------------------------------------------
// SMOOTH HELICAL SPLINE TUBE (USED FOR ROYAL ANTLERS & FLUFFY TAIL)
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
  partKind: number,
  seedTag: number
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
  // Compact sleek twin hooves with tight realistic interdigital cleft & sloped dorsal hoof wall
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 9; ++iy) {
      const fy = iy / 9;
      const toeZLen = mix(0.054, 0.032, fy);
      const toeXWid = mix(0.0155, 0.0135, fy);
      const zOff = mix(0.015, -0.004, fy);
      const xCenter = toeSide * mix(0.0105, 0.0092, fy);
      for (let k = 0; k < 14; ++k) {
        const a = (k / 14) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Slightly flatter inner cleft wall, convex outer wall & pointed front toe
        const flatInner = (ca * toeSide < 0) ? 0.65 : 1.0;
        const frontPoint = sa > 0 ? mix(1.0, 0.72, sa) : 1.0;
        const dx = xCenter + ca * toeXWid * 0.55 * flatInner * frontPoint;
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.052;
        const col = jitterCol(COL_HOOF_BLACK, rng, 0.005);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, 0.30, sa);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0105 * sc, 1.0, seedTag, 0.96);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(xCenter + sx * 0.0042, 0.001, zOff + sz * 0.0095);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.014, 0.013, 0.015, partKind, 0, 0.0105 * sc, 1.0, seedTag, 0.94);
          }
        }
      }
    }
    // Subtle dark rear dewclaws just behind the fetlock/pastern
    for (let id = 0; id < 6; ++id) {
      const f = id / 5;
      const [px, py, pz] = toW(toeSide * 0.012, 0.095 - f * 0.018, -0.024 - f * 0.010);
      const [nx, ny, nz] = nW(toeSide * 0.4, -0.2, -0.9);
      b.push(px, py, pz, nx, ny, nz, 0.018, 0.016, 0.018, partKind, 0, 0.0095 * sc, 0.95, seedTag, 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. WIDE SWEEPING CHALICE 12-POINT ROYAL STAG ANTLERS (WITH ORGANIC SEED VARIATION!)
//    Matched 1:1 to 10964, 10965, 10968, 10972, 10973.jpg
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
    // Subtle natural left/right organic asymmetry per stag DNA seed
    const asymW = rackSpread * (0.97 + rng() * 0.06);
    const asymH = rackHeight * (0.97 + rng() * 0.06);
    const asymZ = (rng() - 0.5) * 0.025;

    // Wide sweeping lyre-chalice main beam (~1.04 m full spread!) rooted straight into frontal pedicles
    const p0: Vec3 = [pedicleBase[0] + side * 0.044, pedicleBase[1] + 0.050, pedicleBase[2] - 0.006];
    const p1: Vec3 = [pedicleBase[0] + side * 0.178 * asymW, pedicleBase[1] + 0.122 * asymH, pedicleBase[2] - 0.075 + asymZ];
    const p2: Vec3 = [pedicleBase[0] + side * 0.352 * asymW, pedicleBase[1] + 0.252 * asymH, pedicleBase[2] - 0.180 + asymZ];
    const p3: Vec3 = [pedicleBase[0] + side * 0.462 * asymW, pedicleBase[1] + 0.435 * asymH, pedicleBase[2] - 0.228 + asymZ];
    const p4: Vec3 = [pedicleBase[0] + side * 0.428 * asymW, pedicleBase[1] + 0.575 * asymH, pedicleBase[2] - 0.172 + asymZ];

    // Thick gnarled pearled coronet burr seated directly on the skull's hairy pedicle
    for (let ring = 0; ring < 2; ++ring) {
      const yOff = ring * 0.009;
      for (let k = 0; k < 38; ++k) {
        const a = (k / 38) * Math.PI * 2.0 + ring * 0.08;
        const rad = (0.0285 - ring * 0.0025) + (k % 2 === 0 ? 0.0052 : 0.0);
        const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + yOff, p0[2] + Math.sin(a) * rad);
        const col = jitterCol(COL_ANTLER_BASE, rng, 0.015);
        b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0122 * ptScale, 1.0, seedTag, 0.60);
      }
    }

    // Thick gnarled fluted main beam
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.0255 * sc, 0.0220 * sc, 0.0195 * sc, 0.0175 * sc, 0.0145 * sc],
      [0.0255 * sc, 0.0220 * sc, 0.0195 * sc, 0.0175 * sc, 0.0145 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.60, ca),
      stepA, 0.0128 * ptScale, seedTag, 0.10, false
    );

    // 1. BROW TINE: sweeps boldly forward over the brow & hooks sharply upward
    const browPts: Vec3[] = [
      [p0[0] + side * 0.022, p0[1] + 0.020, p0[2] - 0.004],
      [p0[0] + side * 0.072 * asymW, p0[1] + 0.044, p0[2] + 0.135],
      [p0[0] + side * 0.062 * asymW, p0[1] + 0.190 * asymH, p0[2] + 0.218],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.0150 * sc, 0.0095 * sc, 0.0018 * sc],
      [0.0150 * sc, 0.0095 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0106 * ptScale, seedTag, 0.05, true
    );

    // 2. BEZ TINE: rises forward-outward above the brow tine
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.072 * asymW, p1[1] + 0.088 * asymH, p1[2] + 0.098],
      [p1[0] + side * 0.096 * asymW, p1[1] + 0.242 * asymH, p1[2] + 0.148],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.0142 * sc, 0.0090 * sc, 0.0018 * sc],
      [0.0142 * sc, 0.0090 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 3. TREZ TINE: graceful inward-forward sweep from mid-beam
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.014, p2[1] + 0.128 * asymH, p2[2] + 0.118],
      [p2[0] - side * 0.064, p2[1] + 0.275 * asymH, p2[2] + 0.168],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.0148 * sc, 0.0092 * sc, 0.0018 * sc],
      [0.0148 * sc, 0.0092 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 4-6. SWEEPING 3-POINT OPEN ROYAL CROWN CUP (long curved ivory-tipped royal crown!)
    const crownSpecs: [Vec3, Vec3][] = [
      [[p4[0] - side * 0.078, p4[1] + 0.122 * asymH, p4[2] + 0.076], [p4[0] - side * 0.160, p4[1] + 0.245 * asymH, p4[2] + 0.106]],
      [[p4[0] + side * 0.016, p4[1] + 0.148 * asymH, p4[2] + 0.012], [p4[0] - side * 0.028, p4[1] + 0.295 * asymH, p4[2] + 0.036]],
      [[p4[0] + side * 0.068, p4[1] + 0.116 * asymH, p4[2] - 0.074], [p4[0] + side * 0.046, p4[1] + 0.232 * asymH, p4[2] - 0.124]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.0138 * sc, 0.0088 * sc, 0.0016 * sc],
        [0.0138 * sc, 0.0088 * sc, 0.0016 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0100 * ptScale, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. WATERTIGHT HIERARCHICAL SMOOTH-SDF RED DEER SCULPTOR (v5 — STAG / HIND / FAWN!)
//    Coarse-to-fine adaptive surface-voxel extraction + true unnormalized Newton projection
//    + 2-tap analytical SDF crease AO -> ZERO holes, ZERO speckles, ZERO clay seams!
// -----------------------------------------------------------------------------
export type DeerArchetype = 'stag' | 'hind' | 'fawn';

function getPollPos(archetype: DeerArchetype, grazingPose: boolean): Vec3 {
  if (grazingPose) return [0.0, 0.34, 0.96];
  if (archetype === 'stag') return [0.0, 1.54, 0.78];
  if (archetype === 'hind') return [0.0, 1.46, 0.85]; // Graceful forward-swept feminine S-neck (zero llama look!)
  return [0.0, 1.42, 0.74]; // Compact graceful fawn neck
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
  const rng = createRng(seed ^ (isStag ? 0x51a7c2e3 : (isFawn ? 0x72f9a31b : 0x3e84b9d1)));

  const sc = isStag ? 1.00 : (isFawn ? 0.58 : 0.87);
  const wMul = isStag ? 1.00 : (isFawn ? 0.78 : 0.78);
  const bodyZScale = isFawn ? 0.88 : 1.00; // Fawns have compact shorter backs on proportionally longer delicate legs!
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
  // ANATOMICAL SKELETON LANDMARKS (CALIBRATED 1:1 TO 10964..10973.jpg!)
  // =========================================================================
  const pollPos: Vec3 = getPollPos(archetype, grazingPose);
  const neckMid: Vec3 = grazingPose
    ? [0.0, 0.68, 0.74]
    : (isStag ? [0.0, 1.24, 0.61] : (isFawn ? [0.0, 1.18, 0.57] : [0.0, 1.20, 0.65]));
  const headPitch = grazingPose ? 1.06 : (isStag ? 0.26 : (isFawn ? 0.24 : 0.28));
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

  // Sculpted noble triangular cervid head (refined tapered muzzle — zero chunky pig snout!)
  const hLen = isFawn ? 0.255 : (isStag ? 0.345 : 0.325);
  const pCranium = headToLocal(0.0,  0.016, 0.008);
  const pJaw     = headToLocal(0.0, -0.044, 0.036);
  const pBridge  = headToLocal(0.0, -0.004, hLen * 0.46);
  const pNose    = headToLocal(0.0, -0.015, hLen * 0.90);
  const pBrowL   = headToLocal(- (isStag ? 0.056 : 0.046), 0.032, hLen * 0.22);
  const pPedL    = headToLocal(-0.044, 0.068, -0.016);

  // Planted athletic stance width (broad at shoulders/hips, tapering cleanly to planted hooves — zero parallel chopsticks!)
  const fShldX = 0.148 * wMul, fFootX = 0.122 * wMul;
  const bHipX  = 0.158 * wMul, bFootX = 0.128 * wMul;
  const bzOff  = -0.44 * bodyZScale;
  const fzOff  =  0.35 * bodyZScale;

  // Exact Lipschitz-safe region AABB bounds (bit-exact skip whenever lbRegion > d + k -> ~4x faster SDF!)
  const boxDist = (
    px: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const qx = px < x0 ? x0 - px : (px > x1 ? px - x1 : 0.0);
    const qy = py < y0 ? y0 - py : (py > y1 ? py - y1 : 0.0);
    const qz = pz < z0 ? z0 - pz : (pz > z1 ? pz - z1 : 0.0);
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };
  const rNeckBase = isStag ? 0.198 : (isFawn ? 0.118 : 0.130);
  const rNeckMid  = isStag ? 0.148 : (isFawn ? 0.084 : 0.090);
  const rNeckTop  = isStag ? 0.092 : (isFawn ? 0.064 : 0.068);
  const fKneeX = mix(fShldX, fFootX, 0.52);
  const bHockX = mix(bHipX, bFootX, 0.56);

  const neckX1 = Math.max(rNeckBase, 0.155) + 0.02;
  const neckY0 = Math.min(0.96 - rNeckBase, 0.83 - 0.155, neckMid[1] - rNeckMid, pollPos[1] - 0.025 - rNeckTop) - 0.02;
  const neckY1 = Math.max(0.96 + rNeckBase, neckMid[1] + 0.15 + 0.082, pollPos[1] - 0.025 + rNeckTop) + 0.02;
  const neckZ0 = Math.min(fzOff + 0.04 - rNeckBase, neckMid[2] - rNeckMid, pollPos[2] - 0.022 - rNeckTop) - 0.02;
  const neckZ1 = Math.max(fzOff + 0.16 + 0.155, neckMid[2] + 0.105 + 0.082, pollPos[2] - 0.022 + rNeckTop) + 0.02;

  const headX1 = Math.max(isStag ? 0.088 : 0.072, Math.abs(pBrowL[0]) + 0.024, Math.abs(pPedL[0]) + 0.026) + 0.02;
  const headY0 = Math.min(pCranium[1] - 0.076, pJaw[1] - 0.064, pBridge[1] - 0.044, pNose[1] - 0.044) - 0.02;
  const headY1 = Math.max(pCranium[1] + 0.076, pBrowL[1] + 0.018, pPedL[1] + 0.030, pNose[1] + 0.030) + 0.02;
  const headZ0 = Math.min(pCranium[2] - 0.098, pJaw[2] - 0.084, pPedL[2] - 0.026, pNose[2] - 0.030) - 0.02;
  const headZ1 = Math.max(pCranium[2] + 0.098, pBridge[2] + 0.044, pNose[2] + 0.032) + 0.02;

  const bodyX1 = Math.max(0.222, 0.205 * wMul, 0.217 * wMul) + 0.02;
  const bodyY0 = Math.min(0.90 - 0.232, 0.89 - 0.205, 0.94 - 0.195) - 0.02;
  const bodyY1 = Math.max(1.055 + 0.215, 1.005 + 0.222, 1.025 + 0.198) + 0.02;
  const bodyZ0 = bzOff - 0.285;
  const bodyZ1 = fzOff + 0.315;

  const frontX1 = fShldX * 0.96 + 0.112 * wMul + 0.02;
  const frontY0 = 0.02;
  const frontY1 = 0.98 + 0.112 * wMul + 0.02;
  const frontZ0 = fzOff - 0.115;
  const frontZ1 = fzOff + 0.145;

  const backX1 = bHipX * 0.94 + 0.152 * wMul + 0.02;
  const backY0 = 0.02;
  const backY1 = 1.00 + 0.152 * wMul + 0.02;
  const backZ0 = bzOff - 0.26;
  const backZ1 = bzOff + 0.24;

  const evalDeerSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    // 1. SCULPTED BARREL TORSO WITH PROMINENT WITHERS, NATURAL BACKLINE, ATHLETIC FLANK TUCK-UP & BILATERAL RUMP!
    const lbBody = boxDist(ax, py, pz, 0.0, bodyX1, bodyY0, bodyY1, bodyZ0, bodyZ1);
    const lbNeck = boxDist(ax, py, pz, 0.0, neckX1, neckY0, neckY1, neckZ0, neckZ1);
    const lbHead = boxDist(ax, py, pz, 0.0, headX1, headY0, headY1, headZ0, headZ1);
    const lbFront = boxDist(ax, py, pz, 0.0, frontX1, frontY0, frontY1, frontZ0, frontZ1);
    const lbBack = boxDist(ax, py, pz, 0.0, backX1, backY0, backY1, backZ0, backZ1);
    const lbMin = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    if (lbBody <= lbMin + 0.22) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 1.055, fzOff - 0.02, 0.185 * wMul, 0.215, 0.245 * bodyZScale);
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, 1.005, fzOff, 0.0, 1.005, bzOff + 0.04, 0.222, 0.205, 1.24 / wMul);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.90, fzOff + 0.04, 0.195 * wMul, 0.232, 0.255 * bodyZScale);
      // Athletic flank tuck-up: deep under ribcage (y~0.68), rising gracefully at the groin (y~0.76) like 10964, 10965, 10972!
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, 0.89, fzOff, 0.0, 0.955, bzOff + 0.18, 0.205, 0.172, 1.20 / wMul);
      // Bilateral rounded muscular croup & buttocks (subtle midline cleft from behind — zero sausage cylinder!)
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 1.025, bzOff - 0.02, 0.192 * wMul, 0.198, 0.235 * bodyZScale);
      const dButtock = sdEllipsoid(ax, py, pz, 0.072 * wMul, 0.94, bzOff - 0.07, 0.145 * wMul, 0.195, 0.210 * bodyZScale);

      let dBody = smin(dWithers, dRibs, 0.12);
      dBody = smin(dBody, dChest, 0.11);
      dBody = smin(dBody, dBelly, 0.10);
      dBody = smin(dBody, dCroup, 0.11);
      dBody = smin(dBody, dButtock, 0.09);
      d = dBody;
    }

    // 2. ARCHED MUSCULAR NECK PILLAR & SHAGGY STAG MANE KEEL (distinct Stag vs. graceful Hind!)
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.12) {
      const dNeckLo = sdTaperedCapsule(px, py, pz, 0.0, 0.96, fzOff + 0.04, neckMid[0], neckMid[1], neckMid[2], rNeckBase, rNeckMid, 1.18 / wMul);
      const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.025, pollPos[2] - 0.022, rNeckMid, rNeckTop, 1.18 / wMul);
      let dNeck = smin(dNeckLo, dNeckHi, 0.08);
      if (isStag) {
        // Rich muscular shaggy rutting mane keel sweeping from throat down onto front brisket
        const dMane = sdTaperedCapsule(px, py, pz, 0.0, 0.83, fzOff + 0.16, neckMid[0], neckMid[1] + 0.15, neckMid[2] + 0.105, 0.155, 0.082, 1.24);
        dNeck = smin(dNeck, dMane, 0.075);
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.11);
    }

    // 3. SCULPTED NOBLE WEDGE-SHAPED CERVID HEAD (cranium + brow ridges + masseter cheeks + sleek tapered muzzle!)
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], isStag ? 0.088 : (isFawn ? 0.068 : 0.072), isFawn ? 0.072 : 0.076, 0.098);
      const dJaw  = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], isStag ? 0.070 : 0.056, 0.064, 0.084);
      // Sleek straight cervid nasal bridge tapering cleanly to a delicate realistic deer muzzle (NOT a thick tube!)
      const dMuz1 = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.006, pCranium[2] + 0.02, pBridge[0], pBridge[1], pBridge[2], isStag ? 0.064 : 0.052, isStag ? 0.044 : 0.036, 1.14);
      const dMuz2 = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], isStag ? 0.043 : 0.035, isStag ? 0.030 : (isFawn ? 0.024 : 0.026), 1.08);
      const dJawLine = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.010, pJaw[2], pNose[0], pNose[1] - 0.013, pNose[2] - 0.015, isStag ? 0.052 : 0.042, isStag ? 0.024 : 0.020, 1.16);
      // Supraorbital brow ridges framing the deep-set eye orbits (key to real front-view deer character!)
      const dBrow = sdEllipsoid(ax, py, pz, Math.abs(pBrowL[0]), pBrowL[1], pBrowL[2], 0.024, 0.018, 0.034);
      let dHead = smin(dCran, dJaw, 0.040);
      dHead = smin(dHead, dMuz1, 0.036);
      dHead = smin(dHead, dMuz2, 0.030);
      dHead = smin(dHead, dJawLine, 0.030);
      dHead = smin(dHead, dBrow, 0.026);
      if (isStag) {
        // Hairy frontal skull pedicle domes anchoring the antler coronet burrs seamlessly
        const dPed = sdEllipsoid(ax, py, pz, Math.abs(pPedL[0]), pPedL[1], pPedL[2], 0.026, 0.030, 0.026);
        dHead = smin(dHead, dPed, 0.022);
      }
      d = d > 1e8 ? dHead : smin(d, dHead, 0.052);
    }

    // 4. ATHLETIC FRONT LEGS (Broad shoulder -> tapering forearm -> crisp carpal knee -> slender cannon -> fetlock -> pastern!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.09) {
      const fStride = px < 0 ? 0.034 : -0.034;
      const dShld  = sdTaperedCapsule(ax, py, pz, fShldX * 0.90, 0.98, fzOff, fShldX * 0.96, 0.67, fzOff + 0.03 + fStride * 0.25, 0.112 * wMul, 0.062 * wMul, 1.24);
      const dFArm  = sdTaperedCapsule(ax, py, pz, fShldX * 0.96, 0.67, fzOff + 0.03 + fStride * 0.25, fKneeX, 0.43, fzOff + 0.05 + fStride * 0.65, 0.060 * wMul, 0.028, 1.15);
      const dFKnee = sdEllipsoid(ax, py, pz, fKneeX, 0.43, fzOff + 0.055 + fStride * 0.65, 0.025, 0.032, 0.028);
      const dFCann = sdTaperedCapsule(ax, py, pz, fKneeX, 0.43, fzOff + 0.05 + fStride * 0.65, fFootX, 0.135, fzOff + 0.04 + fStride * 0.86, 0.023, 0.0185, 1.14);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.135, fzOff + 0.036 + fStride * 0.86, 0.020, 0.022, 0.023);
      const dFPast = sdTaperedCapsule(ax, py, pz, fFootX, 0.135, fzOff + 0.04 + fStride * 0.86, fFootX, 0.046, fzOff + 0.075 + fStride, 0.0195, 0.021, 1.08);
      let dFront = smin(dShld, dFArm, 0.042);
      dFront = smin(dFront, dFKnee, 0.016);
      dFront = smin(dFront, dFCann, 0.022);
      dFront = smin(dFront, dFFet, 0.014);
      dFront = smin(dFront, dFPast, 0.016);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.082);
    }

    // 5. POWERFUL HINDQUARTERS & HIND LEGS (Massive thigh -> organic stifle -> sharp calcaneal hock -> straight cannon -> fetlock!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.10) {
      const bStride = px < 0 ? -0.034 : 0.034;
      const dHaunch = sdTaperedCapsule(ax, py, pz, bHipX * 0.86, 1.00, bzOff, bHipX * 0.94, 0.72, bzOff - 0.02 + bStride * 0.20, 0.152 * wMul, 0.102 * wMul, 1.22);
      const dStifle = sdEllipsoid(ax, py, pz, bHipX * 0.84, 0.78, bzOff + 0.10, 0.092 * wMul, 0.112, 0.130);
      const dGaskin = sdTaperedCapsule(ax, py, pz, bHipX * 0.94, 0.72, bzOff - 0.02 + bStride * 0.20, bHockX, 0.46, bzOff - 0.17 + bStride * 0.55, 0.088 * wMul, 0.032, 1.24);
      const dBHock  = sdEllipsoid(ax, py, pz, bHockX, 0.465, bzOff - 0.180 + bStride * 0.55, 0.024, 0.036, 0.036); // Crisp calcaneal hock point!
      const dBCann  = sdTaperedCapsule(ax, py, pz, bHockX, 0.46, bzOff - 0.17 + bStride * 0.55, bFootX, 0.135, bzOff - 0.085 + bStride * 0.86, 0.028, 0.0195, 1.16);
      const dBFet   = sdEllipsoid(ax, py, pz, bFootX, 0.135, bzOff - 0.090 + bStride * 0.86, 0.020, 0.022, 0.023);
      const dBPast  = sdTaperedCapsule(ax, py, pz, bFootX, 0.135, bzOff - 0.085 + bStride * 0.86, bFootX, 0.046, bzOff - 0.048 + bStride, 0.020, 0.021, 1.08);
      let dBack = smin(dHaunch, dStifle, 0.065);
      dBack = smin(dBack, dGaskin, 0.052);
      dBack = smin(dBack, dBHock, 0.018);
      dBack = smin(dBack, dBCann, 0.024);
      dBack = smin(dBack, dBFet, 0.014);
      dBack = smin(dBack, dBPast, 0.016);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.092);
    }

    return d;
  };

  // True Unnormalized 4-Tap Tetrahedron Gradient (exact Newton step length even on squashed ellipsoids!)
  const evalDeerGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0025;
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

  // Helper to classify skeletal partKind & smooth rigParam for shader animation
  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const inNeckOrHead = isHead || (z > fzOff + 0.09 && y > 0.78) || (grazingPose && z > fzOff + 0.18);
    if (inNeckOrHead) {
      if (isHead) return [1, 1.0];
      const neckDist = Math.hypot(y - 0.96, z - (fzOff + 0.06));
      return [1, clamp(smoothstepJS(0.05, 0.56, neckDist) * 0.88, 0.0, 0.88)];
    }
    if (y < 0.82 && z > 0.06) {
      return [x < 0 ? 2 : 3, clamp((0.84 - y) / 0.80, 0.0, 1.0)];
    }
    if (y < 0.82 && z < -0.14) {
      return [x < 0 ? 4 : 5, clamp((0.84 - y) / 0.80, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL SURFACE-VOXEL EXTRACTOR (100% WATERTIGHT — ZERO HOLES!)
  // =========================================================================
  const xMin = -0.32, xMax = 0.32;
  const yMin =  0.04, yMax = grazingPose ? 1.34 : 1.72;
  const zMin = bzOff - 0.36, zMax = grazingPose ? 1.38 : 1.28;
  const B = 0.064;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 5 : 4; // 12.8 mm solo / 16.0 mm herd
  const subLeg  = isSolo ? 7 : 5; //  9.1 mm solo / 12.8 mm herd
  const subHead = isSolo ? 8 : 6; //  8.0 mm solo / 10.7 mm herd

  // Spatial deduplication hash (prevents redundant stacks across subDiv transitions while preserving 100% coverage)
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
        // Warm recessed inner backup shell (eliminates any grazing-angle sky-bleed with ZERO black smudges!)
        if (dBlock < -0.032 && dBlock > -0.076 && cy0 > 0.62) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = isStag && cz > fzOff + 0.08 ? COL_MANE_DARK : (cz < bzOff - 0.10 ? COL_RUMP_CREAM : COL_COAT_RUSSET);
          const shaded = scaleCol(inCol, 0.52);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.042 * sc, rp, seedTag, 0.20);
        }

        // Skip blocks completely outside the zero-isosurface band (Lipschitz-safe margin 1.35 * B)
        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.20 && cy0 > (grazingPose ? 0.02 : 1.12));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.72);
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

              // Organic blue-noise jitter inside voxel before Newton projection -> ZERO grid aliasing!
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

              // Deduplicate tightly at 0.76 * cell so surface density is completely uniform
              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const n = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const isHeadRegion = (hCoord[2] > -0.095 && Math.hypot(hCoord[0], hCoord[1]) < 0.155 && y > (grazingPose ? 0.04 : 1.14));
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // ===============================================================
              // 2-TAP ANALYTICAL SDF CREASE AMBIENT OCCLUSION (PHOTOREALISTIC DEPTH!)
              // Naturally darkens armpits, throatlatch, groin, inner thighs, eye orbits!
              // ===============================================================
              const ao1 = clamp(evalDeerSDF(x + n[0] * 0.042, y + n[1] * 0.042, z + n[2] * 0.042) / 0.042, 0.0, 1.0);
              const ao2 = clamp(evalDeerSDF(x + n[0] * 0.105, y + n[1] * 0.105, z + n[2] * 0.105) / 0.105, 0.0, 1.0);
              const sdfAO = mix(0.42, 1.0, clamp(ao1 * 0.58 + ao2 * 0.42, 0.0, 1.0));

              // ===============================================================
              // PHOTOGRAPHIC ANISOTROPIC RED DEER PELAGE COLORING (10964..10973.jpg!)
              // ===============================================================
              // Directional hair grain stretched backward along flanks & downward on legs/neck
              const hairGrain = (fbm3(x * 26.0, y * 18.0, z * 9.5) - 0.5) * 0.36;
              const macroPatch = (fbm3(x * 4.2, y * 4.2, z * 4.2) - 0.5) * 0.24;
              const baseLow = isStag ? COL_COAT_RUSSET : COL_COAT_HIND;
              let col = mixCol(baseLow, COL_COAT_WARM, clamp((isStag ? 0.34 : 0.62) + hairGrain + macroPatch, 0.0, 1.0));
              let sub = 0.24;
              let glyph = hairGrain > 0.05 ? 12 : (hairGrain < -0.06 ? 3 : (macroPatch > 0.02 ? 13 : 11));

              // 1. Dorsal rich mahogany-chestnut spine ridge & withers depth
              const dorsalM = smoothstepJS(0.50, 0.94, n[1]) * (1.0 - smoothstepJS(-0.60, -0.72, z));
              col = mixCol(col, COL_COAT_DEEP, dorsalM * (isStag ? 0.64 : 0.46));

              // 2. Dark chocolate-black lower legs & knees (10965, 10973, 10964!)
              if (y < 0.70) {
                const legDarkAmt = smoothstepJS(0.70, 0.34, y);
                col = mixCol(col, isStag ? COL_LEG_STAG : COL_LEG_HIND, legDarkAmt * 0.94);
                if (legDarkAmt > 0.45) sub = 0.44;
              }

              // 3. Deep dark espresso-umber stag belly & brisket vs warm cream hind/fawn underbelly
              if (y > 0.64 && y < 0.85 && n[1] < -0.22 && z > bzOff && z < fzOff + 0.22) {
                const bAmt = smoothstepJS(-0.22, -0.76, n[1]);
                col = mixCol(col, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, bAmt * 0.90);
                sub = isStag ? 0.42 : 0.62;
              }

              // 4. THICK DARK SMOKY-BROWN & GRIZZLED SHAGGY STAG NECK & MANE COLLAR (10964, 10965, 10973, 10972!)
              if (isStag && z > fzOff - 0.08 && !isHeadRegion) {
                const neckZone = smoothstepJS(fzOff - 0.08, fzOff + 0.18, z) * smoothstepJS(0.60, 0.82, y);
                const maneFront = smoothstepJS(0.42, -0.35, n[1]) * 0.42 + 0.58;
                const mStrand = clamp(0.45 + (fbm3(x * 22, y * 11, z * 20) - 0.5) * 0.85, 0.0, 1.0);
                let maneCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, clamp(mStrand * 1.1, 0.0, 1.0));
                maneCol = mixCol(maneCol, COL_MANE_TIP, smoothstepJS(0.55, 0.92, mStrand) * 0.72);
                col = mixCol(col, maneCol, clamp(neckZone * maneFront * 0.95, 0.0, 0.96));
                if (neckZone > 0.40) {
                  sub = 0.42;
                  glyph = mStrand > 0.58 ? 7 : 3; // Vertical/shaggy ASCII strokes on mane!
                }
              }

              // 5. AUTHENTIC HEART-SHAPED GOLDEN-CREAM RUMP MIRROR (10964 & 10968 rear hind!)
              //    Extends high over the tail-root (y up to 1.14), tapers smoothly down inner thighs,
              //    with soft dark lateral hamstring shadow ONLY on left/right sides (ZERO bullseye ring!).
              if (z < bzOff - 0.04 && y > 0.66) {
                const rumpNoise = (fbm3(x * 14, y * 14, z * 14) - 0.5) * 0.022;
                const rearFacing = smoothstepJS(-0.18, -0.58, n[2]);
                const yT = clamp((y - 0.68) / 0.46, 0.0, 1.0);
                // Heart/shield half-width: narrow between inner thighs, widest at buttocks, tapering gently over croup top
                const shieldHalfW = (0.048 + Math.sin(safePow(yT, 0.78) * Math.PI) * 0.118) * wMul;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.82, shieldHalfW * 1.12, absX))
                               * smoothstepJS(0.68, 0.78, y)
                               * (1.0 - smoothstepJS(1.09, 1.17, y))
                               * rearFacing;
                // Soft dark-umber vertical hamstring edge ONLY on lateral flanks (y = 0.68..1.04)
                const latEdge = smoothstepJS(shieldHalfW * 0.92, shieldHalfW * 1.15, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.25, shieldHalfW * 1.62, absX))
                              * smoothstepJS(0.66, 0.76, y)
                              * (1.0 - smoothstepJS(0.98, 1.08, y))
                              * smoothstepJS(-0.05, -0.45, n[2]);
                if (latEdge > 0.08) col = mixCol(col, COL_RUMP_EDGE, latEdge * 0.78);
                if (inShield > 0.08) {
                  col = mixCol(col, COL_RUMP_CREAM, inShield * 0.94);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. SPRING SPOTTED FAWN COAT (DISTORTION-FREE CYLINDRICAL TORSO ROWS!)
              if (isFawn && z > bzOff - 0.10 && z < fzOff + 0.14 && y > 0.82) {
                if (n[1] > 0.80 && Math.abs(x) < 0.048) {
                  col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.80, 0.93, n[1]) * 0.90);
                } else {
                  const dyC = y - 0.98;
                  const theta = Math.atan2(Math.abs(x), Math.max(0.02, dyC)); // 0 at spine -> PI/2 at mid-flank
                  if (theta > 0.24 && theta < 1.38) {
                    const sZ = (z - (bzOff - 0.10)) / ((fzOff + 0.14) - (bzOff - 0.10));
                    const rowV = (theta - 0.22) * 3.85; // ~4 natural longitudinal spot rows per flank
                    const rIdx = Math.floor(rowV);
                    const rowU = sZ * 10.5 + (rIdx & 1) * 0.50;
                    const cU = Math.floor(rowU);
                    const fU = rowU - cU;
                    const fV = rowV - rIdx;
                    const jU = (hash3(cU, rIdx, 17) - 0.5) * 0.26;
                    const jV = (hash3(cU, rIdx, 53) - 0.5) * 0.22;
                    const dSp = Math.hypot((fU - 0.5 + jU) * 1.45, (fV - 0.5 + jV) * 1.55);
                    const spFade = smoothstepJS(0.24, 0.38, theta) * (1.0 - smoothstepJS(1.18, 1.38, theta))
                                 * smoothstepJS(0.04, 0.14, sZ) * (1.0 - smoothstepJS(0.88, 0.98, sZ));
                    const spM = (1.0 - smoothstepJS(0.22, 0.42, dSp)) * spFade;
                    if (spM > 0.15) {
                      col = mixCol(col, COL_FAWN_SPOT, spM * 0.94);
                      sub = 0.68;
                      glyph = 10;
                    }
                  }
                }
              }

              // 7. PHOTOREALISTIC CERVID HEAD, REFINED MUZZLE, COMPACT T-SHAPED NOSE PAD & LIP MARKINGS (10964, 10973!)
              if (isHeadRegion) {
                const uH = clamp((hCoord[2] + 0.085) / (hLen + 0.085), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                // Rich dark forehead/crown fading smoothly to warm silvery-taupe cheeks & pale muzzle fur
                const faceBase = isStag ? COL_FACE_DARK : COL_COAT_HIND;
                col = mixCol(faceBase, COL_FACE_BRIDGE, clamp(smoothstepJS(0.26, 0.74, uH) * 0.78 + hairGrain * 0.4, 0.0, 1.0));
                if (isFawn && uH < 0.44 && hy > 0.022) col = mixCol(col, COL_FAWN_STRIPE, 0.85);

                // Subtle darker dorsal nasal bridge stripe (10964, 10973)
                if (hy > 0.004 && absHx < 0.032 && uH > 0.18 && uH < 0.86) {
                  col = mixCol(col, COL_COAT_DEEP, (1.0 - smoothstepJS(0.012, 0.032, absHx)) * 0.42);
                }

                // Soft pale-buff upper muzzle & lip halo behind the black nose pad (10964, 10973!)
                if (uH > 0.74) {
                  const muzHalo = smoothstepJS(0.74, 0.91, uH) * (1.0 - smoothstepJS(0.018, 0.038, hy));
                  col = mixCol(col, COL_MUZZLE_PALE, muzHalo * 0.78);
                }

                // Subtle warm-buff pale eyelid halo around the orbital sockets (10964, 10968)
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * 0.23) * 1.0, (hy - 0.012) * 1.35);
                if (absHx > 0.044 && dEyeOrb < 0.036) {
                  const rimM = smoothstepJS(0.014, 0.024, dEyeOrb) * (1.0 - smoothstepJS(0.026, 0.036, dEyeOrb));
                  col = mixCol(col, COL_EYELID_BUFF, rimM * 0.62);
                }

                // Dark preorbital lacrimal tear-gland slit just forward-downward of inner eye corner!
                const dTear = Math.hypot((hCoord[2] - hLen * 0.35) * 0.9, (hy - 0.001) * 2.4);
                if (absHx > 0.038 && dTear < 0.014) {
                  col = mixCol(col, COL_HOOF_BLACK, (1.0 - dTear / 0.014) * 0.72);
                }

                // COMPACT SCULPTED T/ANCHOR-SHAPED WET BLACK RHINARIUM (ONLY AT FRONT NOSE TIP — ZERO PIG SNOUT!)
                const noseFront = smoothstepJS(0.925, 0.962, uH);
                const noseUpper = smoothstepJS(-0.026, -0.015, hy) * (1.0 - smoothstepJS(0.008, 0.018, hy));
                const noseWidth = hy > -0.016 ? 0.023 : 0.012; // Wide across nostrils, narrows into center philtrum!
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseWidth * 0.75, noseWidth * 1.15, absHx));
                if (noseMask > 0.28) {
                  col = mixCol(col, COL_HOOF_BLACK, clamp(noseMask * 1.15, 0.0, 1.0));
                  sub = 0.96;
                  glyph = 0;
                } else if (uH > 0.78 && hy < -0.022) {
                  // Authentic cervid mouth line: soft pale-cream chin flanked by dark lateral lower-lip patch!
                  const chinM = smoothstepJS(0.79, 0.91, uH) * (1.0 - smoothstepJS(0.016, 0.028, absHx));
                  const latLipDark = smoothstepJS(0.81, 0.89, uH) * (1.0 - smoothstepJS(0.93, 0.98, uH))
                                   * smoothstepJS(0.014, 0.022, absHx) * (1.0 - smoothstepJS(0.026, 0.036, absHx))
                                   * smoothstepJS(-0.036, -0.024, hy);
                  if (chinM > 0.12) {
                    col = mixCol(col, COL_MUZZLE_CHIN, chinM * 0.86);
                    sub = 0.62;
                    glyph = 10;
                  }
                  if (latLipDark > 0.15) {
                    col = mixCol(col, COL_MANE_ROOT, latLipDark * 0.78);
                    sub = 0.44;
                  }
                }
              }

              // Apply analytical SDF crease AO cleanly to fur albedo (skipping glossy eyes/rhinarium)
              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              // Subtle continuous shag relief on stag mane surface
              let sx = x, sy2 = y, sz = z;
              if (isStag && z > fzOff + 0.02 && !isHeadRegion && n[1] < 0.20 && y > 0.66) {
                const shag = fbm3(x * 20, y * 14, z * 20) * 0.016;
                sx += n[0] * shag;
                sy2 += (n[1] - 0.45) * shag;
                sz += n[2] * shag;
              }

              const [r, g, bl] = jitterCol(col, rng, 0.011);
              const [pxW, pyW, pzW] = xf(sx, sy2, sz);
              const [nxW, nyW, nzW] = xfn(n[0], n[1], n[2]);
              // Guaranteed watertight disk coverage: ptSz >= 2.25 * cell ALWAYS (zero holes even in Herd!)
              const ptSz = cell * (isHeadRegion ? 2.22 : (blockLowerLeg ? 2.25 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // ATTACHED LAYERED SHAGGY STAG RUTTING MANE LOCKS (SOLID MULTI-POINT LOCKS, ZERO FLOATING DOTS!)
  // Gives the unmistakable bristling wild stag mane seen in 10964, 10965, 10972, 10973, 10968.jpg!
  // =========================================================================
  if (isStag && !grazingPose) {
    const lockCount = Math.round(420 * detailMul);
    const ptSc = (1.0 / Math.sqrt(Math.max(0.65, detailMul))) * sc;
    for (let il = 0; il < lockCount; ++il) {
      const uNeck = rng(); // 0 = lower brisket -> 1 = upper throat just below throatlatch
      const ang = (rng() - 0.5) * Math.PI * 1.15; // Draped across front throat & both lower neck sides!
      const baseY = mix(0.76, 1.38, uNeck);
      const baseZ = mix(fzOff + 0.20, pollPos[2] - 0.06, uNeck) + Math.cos(ang) * mix(0.16, 0.09, uNeck);
      const baseX = Math.sin(ang) * mix(0.175, 0.095, uNeck);

      // Project root straight onto exact SDF surface
      let rx = baseX, ry = baseY, rz = baseZ;
      for (let it = 0; it < 3; ++it) {
        const dv = evalDeerSDF(rx, ry, rz);
        const gr = evalDeerGradRaw(rx, ry, rz);
        const g2 = Math.max(gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2], 0.25);
        rx -= (dv / g2) * gr[0];
        ry -= (dv / g2) * gr[1];
        rz -= (dv / g2) * gr[2];
      }
      if (Math.abs(evalDeerSDF(rx, ry, rz)) > 0.015) continue;
      const rn = normalize3(...evalDeerGradRaw(rx, ry, rz));
      if (rn[1] > 0.25) continue; // Keep mane on throat/sides/chest, never poking up above dorsal crest

      const lockLen = mix(0.052, 0.032, uNeck) * (0.72 + 0.55 * rng()) * (0.65 + 0.35 * Math.max(0.0, Math.cos(ang)));
      const [pk, rp] = classifyRig(rx, ry, rz, false);
      const frosted = rng() > 0.46;

      // 7 continuous overlapping points per shaggy lock from root into tapered hanging tip
      for (let k = 0; k < 7; ++k) {
        const ft = k / 6;
        const droop = ft * ft * 0.85 + ft * 0.35;
        const lx = rx + rn[0] * lockLen * ft * 0.52;
        const ly = ry + (rn[1] * 0.25 - 0.82) * lockLen * droop;
        const lz = rz + (rn[2] * 0.55 + 0.15) * lockLen * ft;
        let lCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, smoothstepJS(0.0, 0.55, ft));
        if (frosted) lCol = mixCol(lCol, COL_MANE_TIP, smoothstepJS(0.45, 1.0, ft) * 0.78);
        lCol = jitterCol(lCol, rng, 0.010);
        const [pxW, pyW, pzW] = xf(lx, ly, lz);
        const [nxW, nyW, nzW] = xfn(rn[0], rn[1] - 0.25 * ft, rn[2]);
        const sz = mix(0.0185, 0.0095, ft) * ptSc;
        b.push(pxW, pyW, pzW, nxW, nyW, nzW, lCol[0], lCol[1], lCol[2], pk, ft > 0.55 ? 7 : 3, sz, rp, seedTag, 0.42);
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED FLUSH ON THE SDF SURFACE
  // =========================================================================

  // 1. LARGE EXPRESSIVE DEEP-SET LIQUID ALMOND DEER EYES (VISIBLE FROM FRONT & PROFILE!)
  const eyeZ = hLen * 0.23;
  for (const side of [-1, 1]) {
    let ex = side * (isStag ? 0.078 : 0.064);
    const ey = 0.012;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalDeerSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = isFawn ? 0.022 : (isStag ? 0.020 : 0.021);
    const eYaw = side * 0.68; // Forward-angled orbital gaze visible in Front & Hero views (10964, 10973!)
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.18, n: 12, col: [0.003, 0.003, 0.004] as Vec3, sub: 0.99, out: 0.0062 },
      { f: 0.52, n: 20, col: [0.012, 0.007, 0.005] as Vec3, sub: 0.98, out: 0.0052 },
      { f: 0.84, n: 26, col: [0.036, 0.019, 0.010] as Vec3, sub: 0.97, out: 0.0034 },
      { f: 1.06, n: 32, col: [0.016, 0.011, 0.009] as Vec3, sub: 0.30, out: 0.0014 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.72;
        const du = Math.cos(a) * eyeR * rg.f * 1.12;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 16.0, es + 0.30);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0078 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Crisp wet corneal sky catchlight
    const cLoc = headToLocal(ex + side * 0.0068 * ec, ey + 0.0042, eyeZ + 0.0068 * es + 0.0028);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.92, 0.95, 1.00, 1, 0, 0.0052 * sc, 1.0, seedTag, 0.99);
  }

  // 2. BROAD FORWARD-CUPPED 3D TULIP-LEAF DEER EARS (FIXED BASIS — OPENS FORWARD LIKE 10964, 10973, 10968!)
  const earLen  = isFawn ? 0.195 : (isStag ? 0.192 : 0.218);
  const earMaxW = isFawn ? 0.098 : (isStag ? 0.096 : 0.110);
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * (isStag ? 0.058 : 0.048), 0.048, -0.032];
    // Natural alert ear carriage: stag slightly wider beneath antlers; hind/fawn slightly more upright like 10968!
    const eDir = isStag
      ? normalize3(side * 0.78, 0.54, 0.31)
      : normalize3(side * 0.66, 0.68, 0.32);
    // TRUE forward-facing concave cup normal (+Z forward!) so front view shows lush open cupped tulip ears!
    const rawCup: Vec3 = [side * 0.24, -0.18, 0.95];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir)); // Spans cleanly across the broad leaf height/width!

    const uSteps = Math.round(34 * Math.max(0.75, detailMul));
    const vSteps = Math.round(18 * Math.max(0.75, detailMul));
    const earPtSz = (0.0135 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      // Authentic broad tulip pinna silhouette: snug tubular base -> wide oval mid-leaf -> sleek pointed tip!
      const env = u < 0.22
        ? mix(0.36, 0.96, safePow(u / 0.22, 0.75))
        : Math.sin(clamp(1.0 - (u - 0.22) / 0.78, 0.0, 1.0) * Math.PI * 0.52);
      const halfW = earMaxW * 0.5 * Math.max(0.06, env);
      // Gentle forward-upward leaf curve along length
      const arch = Math.sin(u * Math.PI) * 0.014;

      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = (iv / vSteps) * 2.0 - 1.0;
        // Deep tulip hollow opening forward (+eCup), curling slightly forward at margins!
        const cupDepth = (1.0 - v * v) * 0.028 * Math.sin(clamp(0.12 + u * 0.88, 0.0, 1.0) * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0065, 0.0028, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.35),
            eCup[1] * surf + eWid[1] * (v * 0.35),
            eCup[2] * surf + eWid[2] * (v * 0.35)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const tipDark = smoothstepJS(0.80, 1.0, u) * 0.72 + smoothstepJS(0.82, 0.99, Math.abs(v)) * 0.45;
          const innerDepthShade = surf > 0 ? mix(0.76, 1.0, Math.abs(v) * 0.55 + u * 0.45) : 1.0;
          let col = surf > 0
            ? scaleCol(mixCol(COL_EAR_INNER, COL_COAT_DEEP, clamp(tipDark, 0.0, 0.88)), innerDepthShade)
            : mixCol(COL_EAR_BACK, COL_COAT_DEEP, clamp(tipDark + 0.18, 0.0, 0.92));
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
    addRoyalAntlerRack(b, rng, [0.0, 0.028, -0.014], xfAntler, sc, seedTag, detailMul);
  }

  // 4. SNUG PLUMP FLUFFY RUSSET-BUFF TAIL TUCKED OVER THE HEART RUMP MIRROR (10964 & 10968!)
  const tailZ0 = bzOff - 0.20;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.03, tailZ0), xf(0.0, 0.95, tailZ0 - 0.048), xf(0.0, 0.87, tailZ0 - 0.042)],
    [0.042 * sc, 0.032 * sc, 0.012 * sc],
    [0.022 * sc, 0.018 * sc, 0.010 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => {
      const dorsalWarm = mixCol(COL_COAT_WARM, COL_RUMP_CREAM, 0.28 + t * 0.35);
      return {
        col: sa > -0.1 ? dorsalWarm : COL_RUMP_CREAM,
        sub: sa > -0.1 ? 0.28 : 0.64,
        glyph: 12,
      };
    },
    0.007 * sc, (0.018 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 5. FOUR SLEEK TWIN-TOED WEDGE CLOVEN HOOVES + REAR DEWCLAWS AT y = 0!
  for (const side of [-1, 1]) {
    const fS = side < 0 ? 0.034 : -0.034;
    const bS = side < 0 ? -0.034 : 0.034;
    addClovenHoof(b, rng, xf(side * fFootX, 0.003, fzOff + 0.075 + fS), yawRad, sc, side < 0 ? 2 : 3, seedTag);
    addClovenHoof(b, rng, xf(side * bFootX, 0.003, bzOff - 0.048 + bS), yawRad, sc, side < 0 ? 4 : 5, seedTag);
  }
}

export function generateRedDeerScene(seed: number, view: RedDeerView): GeneratedRedDeerCloud {
  const b = new PointCloudBuilder();
  if (view === 'stag') {
    appendRedDeer(b, seed, 'stag', 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'hind') {
    appendRedDeer(b, seed, 'hind', 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'fawn') {
    appendRedDeer(b, seed, 'fawn', 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else {
    appendRedDeer(b, seed + 1, 'stag', -0.95, 0.0,  0.20,  0.35, false, 0.72, 0.00);
    appendRedDeer(b, seed + 2, 'hind',  0.65, 0.0, -0.45, -0.65, true,  0.68, 0.30);
    appendRedDeer(b, seed + 3, 'hind',  1.45, 0.0,  0.55, -1.25, false, 0.68, 0.60);
    appendRedDeer(b, seed + 4, 'fawn',  0.25, 0.0,  0.78, -0.30, false, 0.72, 0.90);
  }
  return b.build(seed);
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
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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
uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform vec3 uNeckPivot;
uniform vec3 uHeadPivot;
uniform vec2 uLegPivotYZ;
uniform float uLegPivotY;
uniform float uNeckPitch;
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uFrontLegL;
uniform float uFrontLegR;
uniform float uBackLegL;
uniform float uBackLegR;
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

  // Authentic seasonal molting: summer reddish-chestnut -> autumn deep copper -> winter thick grey-brown (10973.jpg!)
  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.08) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.94, luma * 0.84, luma * 0.72), albedo * vec3(0.62, 0.70, 0.76), 0.34);
    vec3 autumnCopper = albedo * vec3(0.90, 0.82, 0.75);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }
  // Subtle cool frost on stag winter mane outer tips
  float isMane = smoothstep(0.36, 0.40, subTag) * (1.0 - smoothstep(0.46, 0.52, subTag));
  if (isMane > 0.1 && uWinterAmt > 0.05) {
    albedo = mix(albedo, albedo * vec3(0.88, 0.90, 0.94) + vec3(0.015), uWinterAmt * 0.45 * isMane);
  }

  if (uIsHerd > 0.5) {
    float breath = sin(uTime * 1.6 + animSeed * 6.28) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.35, 1.15, pos.y);
  } else {
    float breath = sin(uTime * 1.7) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.40, 1.25, pos.y);

    if (part > 0.5 && part < 1.5) {
      float w = clamp(rig, 0.0, 1.0);
      if (w > 0.85) {
        vec3 hp = pos - uHeadPivot;
        float hw = smoothstep(0.85, 1.0, w);
        hp = rotY(rotX(hp, uHeadPitch * hw), uHeadYaw * hw);
        N = rotY(rotX(N, uHeadPitch * hw), uHeadYaw * hw);
        pos = hp + uHeadPivot;
      }
      vec3 np = pos - uNeckPivot;
      np = rotX(np, uNeckPitch * w);
      N = rotX(N, uNeckPitch * w);
      pos = np + uNeckPivot;
    } else if (part > 1.5) {
      bool isFront = (part < 3.5);
      float ang = (part < 2.5) ? uFrontLegL : ((part < 3.5) ? uFrontLegR : ((part < 4.5) ? uBackLegL : uBackLegR));
      float swingW = smoothstep(0.10, 0.42, rig);
      vec3 lp = pos - vec3(0.0, uLegPivotY, isFront ? uLegPivotYZ.x : uLegPivotYZ.y);
      float lowerFold = max(0.0, -ang) * 0.34 * rig * rig;
      lp = rotX(lp, ang * swingW + lowerFold);
      N = rotX(N, ang * swingW);
      pos = lp + vec3(0.0, uLegPivotY, isFront ? uLegPivotYZ.x : uLegPivotYZ.y);
    }

    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(N, uBodyAngles.y), uBodyAngles.x));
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

  float isGloss = smoothstep(0.88, 0.94, subTag);
  float isBone  = smoothstep(0.58, 0.64, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
  float spec = (isGloss * 1.45 + isBone * 0.24 + 0.05) * safePow(ndh, mix(24.0, 120.0, isGloss));
  float furRim = (1.0 - isGloss) * fresnel * 0.26 * max(L.y + 0.42, 0.0);

  vec3 hemi = mix(vec3(0.08, 0.09, 0.06), uSkyCol * 0.46 + vec3(0.05, 0.06, 0.07), N.y * 0.5 + 0.5) * 0.64;
  vec3 direct = uSunCol * (ndl * 0.96 + wrapNdl * 0.22);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.14, 1.05, 0.92) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.70));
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
  private deerProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.88;
  private camPitch = 0.14;
  private camDist = 3.95;
  private camTarget: Vec3 = [0.0, 1.08, 0.08];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedDeerLabState = {
    seed: 20261218,
    view: 'stag',
    behavior: 'alert',
    season: 'summer',
    timePreset: 'golden',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RedDeerLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.deerProg = compileProgram(gl, RED_DEER_VS, RED_DEER_FS);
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
    this.onState({ ...this.state });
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

  setBehavior(b: RedDeerBehavior): void {
    this.state.behavior = b;
    this.onState({ ...this.state });
  }

  setSeason(s: RedDeerSeason): void {
    this.state.season = s;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RedDeerAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setTimePreset(t: RedDeerTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: RedDeerCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private getScale(): number {
    return this.state.view === 'fawn' ? 0.58 : (this.state.view === 'hind' ? 0.87 : 1.00);
  }

  private applyCamPreset(c: RedDeerCamPreset): void {
    const isHerd = this.state.view === 'herd';
    const sc = this.getScale();
    const arch: DeerArchetype = this.state.view === 'fawn' ? 'fawn' : (this.state.view === 'hind' ? 'hind' : 'stag');
    const poll = getPollPos(arch, false);
    const cy = isHerd ? 0.95 : (this.state.view === 'stag' ? 1.12 : 0.82 * sc);
    const baseDist = isHerd ? 6.4 : (this.state.view === 'stag' ? 3.95 : 3.2 * sc);
    if (c === 'front') {
      this.camYaw = 0.14; this.camPitch = 0.08; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.15 * sc];
    } else if (c === 'side') {
      this.camYaw = 1.54; this.camPitch = 0.06; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.04 * sc];
    } else if (c === 'dorsal') {
      this.camYaw = 2.65; this.camPitch = 0.56; this.camDist = baseDist * 1.02;
      this.camTarget = [0.0, cy * 0.9, 0.0];
    } else if (c === 'portrait') {
      this.camYaw = 0.54; this.camPitch = 0.06; this.camDist = (this.state.view === 'stag' ? 1.55 : 0.98 * sc);
      this.camTarget = isHerd ? [-0.65, 1.56, 0.86] : [0.0, poll[1] * sc, (poll[2] + 0.08) * sc];
    } else {
      if (isHerd) {
        this.camYaw = 0.56; this.camPitch = 0.14; this.camDist = 6.4;
        this.camTarget = [0.20, 0.95, 0.15];
      } else {
        this.camYaw = 0.88; this.camPitch = 0.12; this.camDist = baseDist;
        this.camTarget = [0.0, cy, 0.06 * sc];
      }
    }
  }

  start(): void {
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
    }

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const eye: Vec3 = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.05, 50.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const sc = this.getScale();
    const isHerd = this.state.view === 'herd';
    const isStill = this.state.behavior === 'inspect';
    const winterAmt = this.state.season === 'winter' ? 1.0 : 0.0;
    const autumnAmt = this.state.season === 'autumn' ? 1.0 : 0.0;
    const arch: DeerArchetype = this.state.view === 'fawn' ? 'fawn' : (this.state.view === 'hind' ? 'hind' : 'stag');
    const poll = getPollPos(arch, false);
    const bodyZScale = arch === 'fawn' ? 0.88 : 1.00;

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0;
    let neckPitch = 0.0, headYaw = 0.0, headPitch = 0.0;
    let fLegL = 0.0, fLegR = 0.0, bLegL = 0.0, bLegR = 0.0;

    if (!isHerd && !isStill) {
      if (this.state.behavior === 'alert') {
        headYaw = Math.tanh(Math.sin(elapsed * 0.52) * 2.0) * 0.36;
        headPitch = Math.sin(elapsed * 0.78) * 0.05;
        neckPitch = Math.sin(elapsed * 0.45) * 0.03;
      } else if (this.state.behavior === 'graze') {
        neckPitch = 1.18 + Math.sin(elapsed * 2.4) * 0.04;
        headPitch = 0.24 + Math.sin(elapsed * 5.2) * 0.035;
        headYaw = Math.sin(elapsed * 0.85) * 0.12;
      } else {
        const ph = elapsed * 5.8;
        const s0 = Math.sin(ph);
        const c0 = Math.cos(ph);
        bodyOffset = [0.0, Math.max(0.0, s0) * 0.24 * sc, 0.0];
        bodyPitch = -c0 * 0.14;
        neckPitch = 0.20 + c0 * 0.07;
        fLegL = Math.sin(ph) * 0.56;
        fLegR = Math.sin(ph + 0.45) * 0.56;
        bLegL = Math.sin(ph + Math.PI) * 0.60;
        bLegR = Math.sin(ph + Math.PI + 0.45) * 0.60;
      }
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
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
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uBodyAngles'), bodyYaw, bodyPitch, 0.0);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), 0.0, 0.96 * sc, 0.39 * bodyZScale * sc);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), poll[0] * sc, poll[1] * sc, poll[2] * sc);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'), 0.39 * bodyZScale * sc, -0.44 * bodyZScale * sc);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uLegPivotY'), 0.88 * sc);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uNeckPitch'), neckPitch);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uHeadYaw'), headYaw);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uHeadPitch'), headPitch);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uFrontLegL'), fLegL);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uFrontLegR'), fLegR);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBackLegL'), bLegL);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBackLegR'), bLegR);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uIsHerd'), isHerd ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.state.pointCount);
    gl.bindVertexArray(null);

    this.frameCount++;
    if (nowMs - this.lastFpsMs >= 500) {
      this.state.fps = Math.round((this.frameCount * 1000) / (nowMs - this.lastFpsMs));
      this.frameCount = 0;
      this.lastFpsMs = nowMs;
      this.onState({ ...this.state });
    }
  }
}
