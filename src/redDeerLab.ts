// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v2 Ultra-Hyper-Realistic (Animal Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.25 m shoulder / ~2.18 m antler tip, Hind ~1.09 m, Fawn ~0.68 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Torso, Withers, Deep Keel Brisket, Flank Tuck, Haunches, Stifle Web, Cream Rump & Tail
//                             1 = Seamless Neck, Shaggy Hanging Stag Mane, Sculpted Cervid Head, Prominent Brow & Visible Eyes,
//                                 Tulip-Cupped Ears, Square Velvety Muzzle & Lyre-Swept 12-Point Royal Crown Antlers
//                             2 = Front-Left Blended Scapula + Forearm + Knee + Cannon + Fetlock + Cloven Hoof
//                             3 = Front-Right Blended Scapula + Forearm + Knee + Cannon + Fetlock + Cloven Hoof
//                             4 = Back-Left Blended Muscular Haunch + Stifle + Angled Hock + Cannon + Fetlock + Cloven Hoof
//                             5 = Back-Right Blended Muscular Haunch + Stifle + Angled Hock + Cannon + Fetlock + Cloven Hoof
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / anisotropic fur grain), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-brown pelage (shifts dynamically to cool grey-brown in Winter!)
//                           0.36..0.54 = shaggy dark grey-brown stag rutting mane & dark chocolate lower legs
//                           0.56..0.76 = cream-buff rump mirror, inner ear fluff, fawn spots, muzzle chin & fluted ivory-tipped antlers
//                           0.86..1.00 = large visible liquid dark deer eyes + catchlight, wet black rhinarium & glossy cloven hooves
//
// v2 Ultra-Hyper-Realism Sculpting Overhaul (audited frame-by-frame against video_1.mp4 & photos 10964..10973.jpg):
//   1. ZERO DETACHED TABLE-LEGS & ZERO ZEBRA RING GAPS:
//      * Front legs begin with broad sculpted scapula/shoulder blades blending seamlessly inside the upper ribcage/withers
//        (y = 1.10 m down through muscular forearm, carpal knee, slim cannon, angled fetlock, dewclaws & cloven hoof at y=0).
//      * Hind legs begin with massive rounded gluteal haunches & stifle flank-webs blending flush into rump & belly
//        (y = 1.14 m down through curved gaskin, crisp backward-angled calcaneus hock, slim cannon, fetlock & cloven hoof).
//      * Continuous Catmull-Rom spline + staggered helical dense fur sampling (~7-8 mm spacing) eliminates ALL striped leg/antler rings!
//   2. ZERO SAUSAGE TORSO, ZERO CHEST NIPPLE, ZERO NECK SEAM:
//      * Anatomically deep laterally-compressed ungulate ribcage (deeper than wide!), prominent muscular withers hump,
//        saddle dip, rounded croup, tucked lean flanks & seamless chest-to-neck-to-throat muscle bridge.
//      * Shaggy hanging stag rutting mane built from real multi-layered drooping fur-tuft strands (zero striped ladder!).
//   3. SCULPTED NOBLE CERVID HEAD & VISIBLE SOULFUL EYES (10964, 10965, 10966, 10969, 10973.jpg):
//      * True deer skull geometry: domed cranium, frontal antler pedicle bosses, raised orbital brow ridges, defined
//        facial stop, noble straight nasal bridge, broad square-ish velvety muzzle (ZERO anteater point!), sculpted nostrils,
//        wet glossy black nose, natural soft cream chin, full masseter cheeks, large VISIBLE liquid dark eyes w/ preorbital
//        tear-duct slit & sky catchlight, and large 3D tulip-cupped ears rooted high behind the pedicles!
//   4. MAJESTIC LYRE-SWEPT 12-POINT ROYAL CROWN ANTLERS:
//      * Organic S-curved lyre sweep (outward -> backward -> curving gracefully inward & upward into the royal crown cup)
//        with ultra-dense continuous Bezier sampling (ZERO stacked coin rings!) & polished ivory tine tips!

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
  const t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z) || 1.0;
  return [x / l, y / l, z / l];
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.011): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

// Smooth Catmull-Rom spline evaluator for organic curved legs, hooves & lyre-swept antlers!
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

  build(): GeneratedRedDeerCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / RED_DEER_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v2 — 10964..10973.jpg!)
// Rich warm reddish-chestnut summer coat, deep umber dorsal/belly shadows,
// shaggy dark-charcoal-brown stag mane, crisp cream rump mirror & weathered ivory-tipped antlers!
// -----------------------------------------------------------------------------
const COL_COAT_RUSSET: Vec3   = [0.340, 0.115, 0.032]; // Rich deep reddish-chestnut Red Deer summer pelage (10965, 10972!)
const COL_COAT_WARM: Vec3     = [0.460, 0.195, 0.062]; // Sunlit tawny-ochre upper flanks & hind coat (10969, 10971!)
const COL_COAT_DORSAL: Vec3   = [0.165, 0.064, 0.024]; // Deep russet-umber dorsal spine ridge & shoulder shadow
const COL_MANE_DARK: Vec3     = [0.088, 0.052, 0.032]; // Thick shaggy dark charcoal-brown stag rutting mane (10964, 10966, 10973!)
const COL_MANE_TIP: Vec3      = [0.195, 0.132, 0.082]; // Frosted tawny-grey coarse outer mane tips (10966, 10973!)
const COL_BELLY_DARK: Vec3    = [0.058, 0.036, 0.022]; // Deep dark-brown stag brisket & lower belly (10964, 10973!)
const COL_BELLY_CREAM: Vec3   = [0.640, 0.530, 0.390]; // Soft pale cream-buff hind/fawn underbelly & inner thighs
const COL_LEG_DARK: Vec3      = [0.052, 0.034, 0.024]; // Dark chocolate-brown front & hind lower cannon bones (10965, 10973!)
const COL_LEG_HIND: Vec3      = [0.220, 0.145, 0.092]; // Slender warm taupe-brown hind & fawn lower legs (10969!)
const COL_RUMP_CREAM: Vec3    = [0.760, 0.605, 0.410]; // Iconic warm cream-buff Red Deer rump mirror (10964, 10965, 10971!)
const COL_RUMP_EDGE: Vec3     = [0.042, 0.025, 0.016]; // Bold dark-umber border framing the rump patch!
const COL_FACE_BRIDGE: Vec3   = [0.215, 0.155, 0.115]; // Soft warm ash-taupe nasal bridge & cheeks (10964, 10973!)
const COL_MUZZLE_CHIN: Vec3   = [0.680, 0.610, 0.515]; // Soft natural pale-cream lower lip & chin (NOT a sharp white painted ring!)
const COL_EAR_INNER: Vec3     = [0.720, 0.615, 0.485]; // Fluffy cream-buff inner ear hair
const COL_ANTLER_BASE: Vec3   = [0.125, 0.088, 0.058]; // Rough fluted dark-brown pearled coronet burr & lower beam
const COL_ANTLER_MID: Vec3    = [0.295, 0.228, 0.160]; // Weathered natural antler bone beam (10964, 10965, 10966!)
const COL_ANTLER_TIP: Vec3    = [0.910, 0.875, 0.785]; // Polished ivory-white sharp tine tips!
const COL_FAWN_SPOT: Vec3     = [0.890, 0.825, 0.690]; // Crisp cream-white Spring fawn dappled spots (10970!)
const COL_FAWN_STRIPE: Vec3   = [0.052, 0.036, 0.025]; // Dark charcoal-brown fawn crown & spine stripe (10970!)
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & moist rhinarium

// -----------------------------------------------------------------------------
// ULTRA-DENSE STAGGERED HELICAL SPLINE TUBE GENERATOR (ZERO ZEBRA RINGS, ZERO SLATS!)
// Evaluates smooth Catmull-Rom spline with micro-step spacing & helical angular stagger!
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
  capEnds = false
): void {
  // Measure approximate spline arc length so longitudinal spacing is uniform everywhere!
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const steps = Math.max(18, Math.round(totalLen / Math.max(0.0025, stepDist)));

  // Parallel-transport frame along the spline so there is ZERO twisting pinch!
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
    // Project previous uAxis perpendicular to new tangent (smooth Bishop/parallel-transport frame!)
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(
      tan[1] * uAxis[2] - tan[2] * uAxis[1],
      tan[2] * uAxis[0] - tan[0] * uAxis[2],
      tan[0] * uAxis[1] - tan[1] * uAxis[0]
    );

    const rx = sampleScalarCurve(radXCurve, t);
    const rz = sampleScalarCurve(radZCurve, t);
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(10, Math.round(circum / Math.max(0.003, stepDist * 1.15)));
    const rigP = mix(rigStart, rigEnd, t);

    // Helical half-step angular offset on alternating slices -> ZERO vertical/horizontal grid stripes!
    const angOff = (is & 1) * (Math.PI / ringN);

    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.14;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tJit = clamp(t + (rng() - 0.5) * (0.65 / steps), 0.0, 1.0);
      const flute = fluteAmp > 0.0
        ? (1.0 + Math.sin(a * 7.0 + t * 14.0) * fluteAmp + (vnoise3(p[0] * 48, p[1] * 48, p[2] * 48) - 0.5) * fluteAmp * 1.2)
        : 1.0;

      const ox = uAxis[0] * (ca * rx * flute) + vAxis[0] * (sa * rz * flute);
      const oy = uAxis[1] * (ca * rx * flute) + vAxis[1] * (sa * rz * flute);
      const oz = uAxis[2] * (ca * rx * flute) + vAxis[2] * (sa * rz * flute);
      const nx = uAxis[0] * ca + vAxis[0] * sa;
      const ny = uAxis[1] * ca + vAxis[1] * sa;
      const nz = uAxis[2] * ca + vAxis[2] * sa;

      const st = colorFn(tJit, ca, sa);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const sz = ptSizeBase * mix(1.06, 0.86, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, partKind, st.glyph, sz, rigP, seedTag, st.sub);
    }

    // Optional rounded tip cap at t=1 (for polished antler tips & hooves!)
    if (capEnds && is === steps) {
      const st = colorFn(1.0, 0.0, 1.0);
      b.push(p[0] + tan[0] * rx * 0.6, p[1] + tan[1] * rx * 0.6, p[2] + tan[2] * rx * 0.6,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], partKind, st.glyph, ptSizeBase * 0.82, rigEnd, seedTag, st.sub);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. MAJESTIC LYRE-SWEPT 12-POINT ROYAL RED DEER CROWN ANTLERS (v2 — ZERO STACKED COINS!)
//    Sweeps outward -> gracefully backward -> curving inward & upward into the iconic Royal Crown!
//    Matched directly to 10964, 10965, 10966, 10967, 10973.jpg!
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
    const flute = Math.sin(ca * 7.0 + t * 14.0) * 0.07;
    const tipT = smoothstepJS(0.72, 0.98, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.06, 0.62, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0082 / Math.max(0.65, detailMul)) * sc;

  for (const side of [-1, 1]) {
    // Pedicle root right atop the broad frontal bone behind the brow ridges!
    const p0: Vec3 = [pedicleBase[0] + side * 0.048, pedicleBase[1] + 0.062, pedicleBase[2] - 0.004];
    const p1: Vec3 = [pedicleBase[0] + side * 0.140, pedicleBase[1] + 0.145, pedicleBase[2] - 0.075];
    const p2: Vec3 = [pedicleBase[0] + side * 0.275, pedicleBase[1] + 0.275, pedicleBase[2] - 0.180];
    const p3: Vec3 = [pedicleBase[0] + side * 0.370, pedicleBase[1] + 0.445, pedicleBase[2] - 0.220];
    const p4: Vec3 = [pedicleBase[0] + side * 0.355, pedicleBase[1] + 0.585, pedicleBase[2] - 0.185]; // Graceful inward lyre sweep!

    // Rough pearled coronet burr ring hugging the pedicle
    for (let k = 0; k < 32; ++k) {
      const a = (k / 32) * Math.PI * 2.0;
      const rad = 0.028 + (k % 2 === 0 ? 0.005 : 0.0);
      const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + 0.008, p0[2] + Math.sin(a) * rad);
      const col = jitterCol(COL_ANTLER_BASE, rng, 0.015);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.013 * sc, 1.0, seedTag, 0.60);
    }

    // Main curved fluted lyre-swept antler beam (ZERO ring slices!)
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.025 * sc, 0.022 * sc, 0.020 * sc, 0.018 * sc, 0.015 * sc],
      [0.025 * sc, 0.022 * sc, 0.020 * sc, 0.018 * sc, 0.015 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.68, ca),
      stepA, 0.0145 * sc, seedTag, 0.09, false
    );

    // 1. BROW TINE: sweeps dramatically forward right over the brow & hooks gracefully upward! (10964, 10965, 10973!)
    const browPts: Vec3[] = [
      [p0[0] + side * 0.020, p0[1] + 0.028, p0[2] - 0.006],
      [p0[0] + side * 0.095, p0[1] + 0.065, p0[2] + 0.135],
      [p0[0] + side * 0.110, p0[1] + 0.185, p0[2] + 0.245],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.016 * sc, 0.011 * sc, 0.0038 * sc],
      [0.016 * sc, 0.011 * sc, 0.0038 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0125 * sc, seedTag, 0.06, true
    );

    // 2. BEZ TINE: curves forward & upward just above the brow tine
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.068, p1[1] + 0.088, p1[2] + 0.105],
      [p1[0] + side * 0.065, p1[1] + 0.215, p1[2] + 0.175],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.015 * sc, 0.010 * sc, 0.0036 * sc],
      [0.015 * sc, 0.010 * sc, 0.0036 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0120 * sc, seedTag, 0.05, true
    );

    // 3. TREZ TINE: long graceful mid-beam tine curving forward & upward!
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.052, p2[1] + 0.115, p2[2] + 0.115],
      [p2[0] + side * 0.030, p2[1] + 0.255, p2[2] + 0.185],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.015 * sc, 0.010 * sc, 0.0036 * sc],
      [0.015 * sc, 0.010 * sc, 0.0036 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0120 * sc, seedTag, 0.05, true
    );

    // 4-6. 3-POINT ROYAL CROWN CUP (iconic graceful inward-curving Red Deer crown! 10964, 10965, 10973!)
    const crownSpecs: [Vec3, Vec3][] = [
      // Inner-forward royal tine curving inward
      [[p4[0] - side * 0.055, p4[1] + 0.110, p4[2] + 0.075], [p4[0] - side * 0.115, p4[1] + 0.215, p4[2] + 0.115]],
      // Tallest graceful peak royal tine
      [[p4[0] + side * 0.018, p4[1] + 0.135, p4[2] + 0.008], [p4[0] - side * 0.022, p4[1] + 0.255, p4[2] + 0.032]],
      // Rear-outer cup tine
      [[p4[0] + side * 0.052, p4[1] + 0.105, p4[2] - 0.075], [p4[0] + side * 0.045, p4[1] + 0.210, p4[2] - 0.125]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.014 * sc, 0.0095 * sc, 0.0034 * sc],
        [0.014 * sc, 0.0095 * sc, 0.0034 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0115 * sc, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. COMPLETE ULTRA-HYPER-REALISTIC RED DEER SCULPTOR (v2 — STAG / HIND / SPRING FAWN!)
//    * Deep laterally-compressed athletic ungulate ribcage (NO hot-dog sausage!)
//    * Seamless brisket -> withers -> neck -> throatlatch (NO front nipple or neck seam!)
//    * Blended muscular scapula shoulders & rounded gluteal haunches + stifle flank web (NO detached stilts!)
//    * Noble sculpted deer head w/ prominent brow ridges, VISIBLE liquid eyes, square muzzle & tulip ears!
//    * Ultra-dense staggered fur (~44K Stag / ~36K Hind / ~33K Fawn) -> ZERO ring-banding from any angle!
// -----------------------------------------------------------------------------
export type DeerArchetype = 'stag' | 'hind' | 'fawn';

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

  const sc = isStag ? 1.00 : (isFawn ? 0.56 : 0.87);
  const wMul = isStag ? 1.00 : (isFawn ? 0.80 : 0.82);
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
  // A. ATHLETIC DEEP-CHESTED TORSO (WITHERS -> SADDLE -> CROUP -> HAUNCHES -> CREAM RUMP)
  //    Spine runs smoothly from z = -0.66 m (rounded rump) to z = +0.58 m (seamless shoulder/brisket merge!)
  // =========================================================================
  const torsoProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.66, 0.58, s);
    // Broad rounded posterior rump + open muscular anterior chest seamlessly meeting the neck root (NO front nipple pinch!)
    const backCap = s < 0.16 ? Math.sin(safePow(clamp(s / 0.16, 0.0, 1.0), 0.65) * Math.PI * 0.5) : 1.0;
    const frontBlend = s > 0.82 ? mix(1.0, 0.72, safePow((s - 0.82) / 0.18, 1.35)) : 1.0;
    const baseEnv = backCap * frontBlend;

    // Real Cervus elaphus silhouette (10964, 10965, 10969, 10973):
    //   * Prominent muscular withers peak at s ≈ 0.78 (top reaches y ≈ 1.24 m!)
    //   * Gentle athletic back saddle dip at s ≈ 0.48
    //   * Rounded muscular croup/sacrum at s ≈ 0.22
    //   * Deep laterally-compressed keel brisket at s ≈ 0.72 (belly drops to y ≈ 0.66 m!)
    //   * Distinct athletic greyhound-like flank tuck-up at s ≈ 0.28 (belly rises to y ≈ 0.78 m!)
    const withers = Math.exp(-Math.pow((s - 0.78) / 0.18, 2.0)) * (isStag ? 0.095 : 0.055);
    const saddle  = -Math.exp(-Math.pow((s - 0.48) / 0.18, 2.0)) * 0.026;
    const croup   = Math.exp(-Math.pow((s - 0.20) / 0.18, 2.0)) * 0.048;
    const brisket = Math.exp(-Math.pow((s - 0.74) / 0.24, 2.0)) * (isStag ? 0.110 : 0.072);
    const flankUp = -Math.exp(-Math.pow((s - 0.28) / 0.16, 2.0)) * 0.078;

    // Laterally compressed ungulate ribcage: narrower X (~0.185 m), deep Y (~0.27 m)!
    const rx = Math.max(0.045, (0.188 * baseEnv + croup * 0.55 + withers * 0.22 - Math.abs(flankUp) * 0.25) * wMul);
    const ryTop = Math.max(0.045, 0.200 * baseEnv + withers + saddle + croup);
    const ryBot = Math.max(0.045, 0.210 * baseEnv + brisket + flankUp);
    const yC = 0.96 + Math.sin(s * Math.PI) * 0.015;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Torso Core (zero sky bleed at macro zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const pr = torsoProfile(s);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.78;
      const [px, py, pz] = xf(ca * pr.rx * 0.78, pr.yC + sa * ry, pr.z);
      const [nx, ny, nz] = xfn(ca, sa, 0.0);
      b.push(px, py, pz, nx, ny, nz, COL_COAT_DORSAL[0], COL_COAT_DORSAL[1], COL_COAT_DORSAL[2],
             0, 0, 0.044 * sc, 0.0, seedTag, 0.16);
    }
  }

  // A1) Ultra-Dense Staggered-Fur Torso with Anisotropic Hair Texture, Cream Rump Mirror & Spring Fawn Spots!
  const tSteps = Math.round(138 * detailMul);
  const cSteps = Math.round(88 * detailMul);
  for (let is = 0; is <= tSteps; ++is) {
    const s = is / tSteps;
    const pr = torsoProfile(s);
    const angOff = (is & 1) * (Math.PI / cSteps);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.09;
      const ca = Math.cos(a), sa = Math.sin(a);
      const absCa = Math.abs(ca);
      // Slight subtle flat-sided ungulate ribcage cross-section + keel breastbone below!
      const keel = sa < -0.5 ? (1.0 - smoothstepJS(-0.5, -1.0, sa) * 0.14) : 1.0;
      const ry = sa >= 0 ? pr.ryTop : pr.ryBot;
      const furDisp = (fbm3(ca * 8.0, sa * 8.0, s * 16.0) - 0.5) * 0.014;
      const lx = ca * (pr.rx * keel + furDisp);
      const ly = pr.yC + sa * (ry + furDisp);
      const lz = pr.z + (rng() - 0.5) * 0.006;

      // Directional anisotropic coat hair streaking (higher frequency vertically than along hair flow!)
      const hairStreak = (fbm3(lx * 14.0, ly * 24.0, lz * 9.0) - 0.5) * 0.34;
      const patchShade = (fbm3(lx * 4.5, ly * 4.5, lz * 4.5) - 0.5) * 0.22;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.32 : 0.68) + hairStreak + patchShade, 0.0, 1.0));
      let sub = 0.24;
      let glyph = (hairStreak > 0.05) ? 12 : ((hairStreak < -0.06) ? 3 : 13);

      // Darker russet-umber dorsal spine ridge & shoulder/withers shading (10964, 10965, 10973!)
      const spineMask = smoothstepJS(0.60, 0.96, sa);
      col = mixCol(col, COL_COAT_DORSAL, spineMask * 0.68);
      if (isStag && s > 0.62 && sa > -0.20) {
        // Stag dark smoky shoulder-blade shading
        const shDark = smoothstepJS(0.62, 0.88, s) * 0.42;
        col = mixCol(col, COL_MANE_DARK, shDark);
      }

      // Belly & brisket shading: deep dark charcoal-brown on Stag (10964, 10973!), pale warm cream on Hind & Fawn (10969!)
      const bellyMask = smoothstepJS(-0.46, -0.88, sa);
      if (bellyMask > 0.05) {
        const bellyCol = isStag ? COL_BELLY_DARK : COL_BELLY_CREAM;
        col = mixCol(col, bellyCol, bellyMask * 0.88);
        sub = isStag ? 0.42 : 0.62;
      }

      // Stag shaggy dark brisket chest apron bridging cleanly into the hanging neck mane!
      if (isStag && s > 0.72 && sa < 0.20) {
        const maneAmt = smoothstepJS(0.72, 0.94, s) * (1.0 - smoothstepJS(-0.12, 0.24, sa));
        col = mixCol(col, mixCol(COL_MANE_DARK, COL_MANE_TIP, clamp(hairStreak + 0.45, 0.0, 1.0) * 0.45), maneAmt * 0.90);
        sub = maneAmt > 0.4 ? 0.42 : sub;
      }

      // ICONIC PALE CREAM-BUFF RED DEER RUMP MIRROR FRAMED BY CRISP DARK UMBER EDGE (10964, 10965, 10971!)
      const rumpInner = (1.0 - smoothstepJS(0.04, 0.115, s)) * (1.0 - smoothstepJS(0.56, 0.80, absCa)) * smoothstepJS(-0.62, -0.15, sa);
      const rumpRim   = smoothstepJS(0.055, 0.115, s) * (1.0 - smoothstepJS(0.115, 0.175, s)) * smoothstepJS(-0.50, 0.48, sa);
      if (rumpRim > 0.12) col = mixCol(col, COL_RUMP_EDGE, rumpRim * 0.78);
      if (rumpInner > 0.18) {
        col = mixCol(col, COL_RUMP_CREAM, rumpInner * 0.95);
        sub = 0.64;
        glyph = 10;
      }

      // SPRING SPOTTED FAWN COAT (10970.jpg): bold dark dorsal stripe + organic cream-white dappled spots!
      if (isFawn && s > 0.08 && s < 0.88 && sa > -0.15) {
        if (sa > 0.84 && absCa < 0.24) {
          col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.84, 0.95, sa) * 0.90);
        } else {
          const rowU = s * 11.2;
          const rowV = Math.acos(clamp(sa, -1.0, 1.0)) * 5.4;
          const rIdx = Math.floor(rowV);
          const fU = (rowU + (rIdx & 1) * 0.48) % 1.0;
          const fV = rowV % 1.0;
          const spotJit = (vnoise3(s * 18, ca * 12, 3.3) - 0.5) * 0.24;
          const dSpot = Math.hypot((fU - 0.50 + spotJit) * 1.45, (fV - 0.50) * 1.65);
          const spotMask = (1.0 - smoothstepJS(0.24, 0.46, dSpot)) * smoothstepJS(-0.08, 0.22, sa) * (1.0 - smoothstepJS(0.80, 0.92, sa));
          if (spotMask > 0.20) {
            col = mixCol(col, COL_FAWN_SPOT, spotMask * 0.94);
            sub = 0.68;
            glyph = 10;
          }
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.011);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(ca / Math.max(pr.rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.25);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0175 * sc, 0.0, seedTag, sub);
    }
  }

  // A2) Rounded Posterior Rump Cap + Short Tapered Red Deer Tail (~16 cm over cream rump patch!)
  const tailPts: Vec3[] = [
    xf(0.0, 1.06, -0.63),
    xf(0.0, 0.97, -0.69),
    xf(0.0, 0.87, -0.70),
  ];
  addSmoothOrganicSplineTube(
    b, rng, tailPts,
    [0.038 * sc, 0.026 * sc, 0.011 * sc],
    [0.030 * sc, 0.022 * sc, 0.010 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => ({
      col: sa > 0 ? mixCol(COL_COAT_RUSSET, COL_RUMP_CREAM, 0.35 + t * 0.25) : COL_RUMP_CREAM,
      sub: sa > 0 ? 0.28 : 0.64,
      glyph: 12,
    }),
    0.008 * sc, 0.015 * sc, seedTag, 0.0, true
  );

  // =========================================================================
  // B. SEAMLESS MUSCULAR NECK, SHAGGY DROOPING STAG MANE, SCULPTED HEAD,
  //    VISIBLE LIQUID EYES, TULIP-CUPPED EARS & LYRE-SWEPT ROYAL ANTLERS!
  //    Starts DEEP inside the anterior ribcage (z=+0.38 m) so there is ZERO neck gap!
  // =========================================================================
  const neckP0: Vec3 = [0.0, 0.96, 0.38]; // Anchored deep inside chest/withers (ZERO seam!)
  const neckP1: Vec3 = grazingPose ? [0.0, 0.72, 0.74] : [0.0, 1.24, 0.66];
  const neckP2: Vec3 = grazingPose ? [0.0, 0.36, 0.98] : [0.0, 1.50, 0.82];

  const evalNeckPos = (t: number): Vec3 => {
    const it = 1.0 - t;
    return [
      it * it * neckP0[0] + 2 * it * t * neckP1[0] + t * t * neckP2[0],
      it * it * neckP0[1] + 2 * it * t * neckP1[1] + t * t * neckP2[1],
      it * it * neckP0[2] + 2 * it * t * neckP1[2] + t * t * neckP2[2],
    ];
  };
  const evalNeckTan = (t: number): Vec3 => normalize3(
    2 * (1 - t) * (neckP1[0] - neckP0[0]) + 2 * t * (neckP2[0] - neckP1[0]),
    2 * (1 - t) * (neckP1[1] - neckP0[1]) + 2 * t * (neckP2[1] - neckP1[1]),
    2 * (1 - t) * (neckP1[2] - neckP0[2]) + 2 * t * (neckP2[2] - neckP1[2])
  );

  // B1) Seamless Tapered Muscular Neck (with solid inner core + staggered dense fur!)
  const nSteps = Math.round(78 * detailMul);
  const nCirc  = Math.round(56 * detailMul);
  for (let is = 0; is <= nSteps; ++is) {
    const t = is / nSteps;
    const ctr = evalNeckPos(t);
    const tan = evalNeckTan(t);
    const upDir = normalize3(0.0, tan[2], -tan[1]);
    // Smooth wide chest-collar base (t=0) tapering gracefully to a lean muscular throatlatch (t=1)!
    const rx = mix(isStag ? 0.175 : 0.132, isStag ? 0.088 : 0.068, safePow(t, 0.78)) * wMul;
    const ryUp = mix(isStag ? 0.215 : 0.165, isStag ? 0.096 : 0.078, safePow(t, 0.78));
    const maneBulge = isStag ? (Math.sin(clamp((t - 0.04) / 0.94, 0.0, 1.0) * Math.PI) * 0.075) : 0.0;
    const ryDn = ryUp + maneBulge;
    const rigW = smoothstepJS(0.14, 0.86, t);
    const angOff = (is & 1) * (Math.PI / nCirc);

    for (let ic = 0; ic < nCirc; ++ic) {
      const a = (ic / nCirc) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.10;
      const ca = Math.cos(a), sa = Math.sin(a);
      const isMane = isStag && sa < -0.10 && t > 0.08;
      const furJit = (fbm3(ca * 9.0, t * 18.0, 3.2) - 0.5) * (isMane ? 0.022 : 0.010);
      const radY = (sa >= 0 ? ryUp : ryDn) + furJit;
      const lx = ca * (rx + furJit * 0.5);
      const ly = ctr[1] + upDir[1] * (sa * radY);
      const lz = ctr[2] + upDir[2] * (sa * radY);

      const hairVar = (fbm3(lx * 15, ly * 22, lz * 12) - 0.5) * 0.30;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.22 : 0.65) + hairVar, 0.0, 1.0));
      let sub = 0.24;
      if (isStag) {
        const mBlend = smoothstepJS(0.30, -0.50, sa) * smoothstepJS(0.05, 0.24, t);
        const maneCol = mixCol(COL_MANE_DARK, COL_MANE_TIP, clamp(hairVar + 0.48, 0.0, 1.0) * 0.55);
        col = mixCol(col, maneCol, mBlend * 0.92);
        if (mBlend > 0.40) sub = 0.42;
      } else if (isFawn && sa > 0.72) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.72, 0.95, sa) * 0.85);
      }
      const [r, g, bl] = jitterCol(col, rng, 0.011);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(ca, upDir[1] * sa, upDir[2] * sa);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, isMane ? 13 : 12, (isMane ? 0.019 : 0.0165) * sc, rigW, seedTag, sub);
    }
  }

  // B1b) REAL SHAGGY DROOPING STAG RUTTING MANE HAIR TUFTS (10964, 10966, 10973.jpg — ZERO LADDER RINGS!)
  if (isStag) {
    const tuftCount = Math.round(240 * detailMul);
    for (let it = 0; it < tuftCount; ++it) {
      const t = mix(0.08, 0.92, rng());
      const ctr = evalNeckPos(t);
      const tan = evalNeckTan(t);
      const upDir = normalize3(0.0, tan[2], -tan[1]);
      const sideAng = (rng() - 0.5) * 2.15; // Wraps around lower throat & neck sides
      const rx = mix(0.175, 0.088, safePow(t, 0.78));
      const ryDn = mix(0.215, 0.096, safePow(t, 0.78)) + Math.sin(clamp((t - 0.04) / 0.94, 0.0, 1.0) * Math.PI) * 0.065;
      const sx0 = Math.sin(sideAng) * rx * 0.96;
      const sy0 = ctr[1] - upDir[1] * Math.cos(sideAng) * ryDn * 0.92;
      const sz0 = ctr[2] - upDir[2] * Math.cos(sideAng) * ryDn * 0.92;
      const tuftLen = mix(0.085, 0.145, Math.sin(t * Math.PI)) * (0.7 + 0.6 * rng());
      const rigW = smoothstepJS(0.14, 0.86, t);
      for (let k = 0; k <= 6; ++k) {
        const f = k / 6;
        const lx = sx0 * (1.0 + f * 0.14);
        const ly = sy0 - f * tuftLen * 0.92;
        const lz = sz0 + f * tuftLen * 0.34;
        const col = jitterCol(mixCol(COL_MANE_DARK, COL_MANE_TIP, f * 0.65), rng, 0.015);
        const [px, py, pz] = xf(lx, ly, lz);
        const [nx, ny, nz] = xfn(Math.sin(sideAng), -0.45, 0.65);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, 13, mix(0.016, 0.010, f) * sc, rigW, seedTag, 0.42);
      }
    }
  }

  // B2) SCULPTED NOBLE CERVID HEAD (BROAD BROW, DEFINED FACIAL STOP, FULL CHEEKS & SQUARE VELVETY MUZZLE!)
  //     Matched directly to 10964, 10965, 10966, 10969, 10970, 10973.jpg — ZERO anteater cone!
  const headOrigin = neckP2;
  const headPitch = grazingPose ? 1.24 : 0.36;
  const chp = Math.cos(headPitch), shp = Math.sin(headPitch);
  const headToLocal = (hx: number, hy: number, hz: number): Vec3 => [
    headOrigin[0] + hx,
    headOrigin[1] + hy * chp - hz * shp,
    headOrigin[2] + hy * shp + hz * chp,
  ];
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp,
  ];

  // Solid cranial inner core so head has zero gaps
  for (let i = 0; i < 180; ++i) {
    const u = rng();
    const a = rng() * Math.PI * 2.0;
    const hz = mix(-0.06, 0.24, u);
    const r = mix(0.068, 0.028, u);
    const loc = headToLocal(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, hz);
    const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
    b.push(px, py, pz, 0, 1, 0, COL_COAT_DORSAL[0], COL_COAT_DORSAL[1], COL_COAT_DORSAL[2], 1, 0, 0.024 * sc, 1.0, seedTag, 0.16);
  }

  const headLen = isFawn ? 0.27 : 0.355;
  const hSteps = Math.round(78 * detailMul);
  const hCirc  = Math.round(52 * detailMul);
  for (let is = 0; is <= hSteps; ++is) {
    const u = is / hSteps; // 0 = rear poll (-0.080), 0.34 = broad orbital brow (+0.04), 1.0 = broad velvety muzzle (+0.275)
    const hz = mix(-0.080, -0.080 + headLen, u);
    const backRound = u < 0.14 ? Math.sin(safePow(clamp(u / 0.14, 0.0, 1.0), 0.65) * Math.PI * 0.5) : 1.0;
    // Blunt square-rounded deer muzzle cap ONLY in the last 6% (NOT a pointy anteater cone!)
    const noseRound = u > 0.93 ? Math.sqrt(Math.max(0.08, 1.0 - Math.pow((u - 0.93) / 0.07, 2.0))) : 1.0;

    // Anatomical skull dimensions:
    //   * Broad brow/cheekbones at u ≈ 0.34 (rx ≈ 0.094 m on stag)
    //   * Defined concave facial stop dipping at u ≈ 0.48
    //   * Full muscular masseter jaw cheek underneath at u ≈ 0.18..0.46
    //   * Broad soft square-ish muzzle at u ≈ 0.86..0.94 (rx ≈ 0.044 m — realistic fleshy deer nose!)
    const browWidth = Math.exp(-Math.pow((u - 0.32) / 0.19, 2.0)) * (isStag ? 0.044 : 0.034);
    const cheekJaw  = Math.exp(-Math.pow((u - 0.26) / 0.20, 2.0)) * (isStag ? 0.052 : 0.040);
    const foreheadH = Math.exp(-Math.pow((u - 0.26) / 0.20, 2.0)) * 0.044;
    const muzzleFlare = Math.exp(-Math.pow((u - 0.90) / 0.10, 2.0)) * 0.009;

    const rx = Math.max(0.015, (mix(0.068, 0.042, safePow(u, 0.85)) + browWidth + muzzleFlare) * backRound * noseRound * (isStag ? 1.04 : 0.92));
    const ryTop = Math.max(0.014, (mix(0.058, 0.034, safePow(u, 0.82)) + foreheadH + muzzleFlare * 0.7) * backRound * noseRound);
    const ryBot = Math.max(0.014, (mix(0.064, 0.032, safePow(u, 0.85)) + cheekJaw + muzzleFlare * 0.8) * backRound * noseRound);
    // Defined deer facial stop: bridge steps smoothly down below the forehead line!
    const hyC = -smoothstepJS(0.32, 0.56, u) * 0.022 - smoothstepJS(0.56, 1.0, u) * 0.010;
    const angOff = (is & 1) * (Math.PI / hCirc);

    for (let ic = 0; ic < hCirc; ++ic) {
      const a = (ic / hCirc) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const absCa = Math.abs(ca);
      // Subtle sculpted supraorbital brow ridge arching over eye socket (u in 0.26..0.44, sa in 0.25..0.75)
      const browBump = Math.exp(-Math.pow((u - 0.35) / 0.08, 2.0)) * smoothstepJS(0.15, 0.55, sa) * smoothstepJS(0.45, 0.85, absCa) * 0.012;
      // Subtle cheek hollow beneath the eye socket
      const eyeSocketIndent = -Math.exp(-Math.pow((u - 0.36) / 0.065, 2.0)) * Math.exp(-Math.pow((sa - 0.12) / 0.24, 2.0)) * smoothstepJS(0.65, 0.95, absCa) * 0.008;
      // Gently squared-off muzzle cross section near the nose
      const sqMuzzle = smoothstepJS(0.70, 0.94, u) * 0.12 * (1.0 - Math.abs(Math.abs(ca) - Math.abs(sa)));

      const ry = sa >= 0 ? ryTop : ryBot;
      const hx = ca * (rx + browBump + eyeSocketIndent + sqMuzzle * rx);
      const hy = hyC + sa * (ry + browBump * 0.5 + sqMuzzle * ry);

      // Authentic Red Deer facial coat markings (10964, 10965, 10969, 10973.jpg!):
      const faceTex = (fbm3(hx * 28, hy * 28, hz * 28) - 0.5) * 0.20;
      let col = mixCol(COL_FACE_BRIDGE, COL_COAT_RUSSET, clamp((1.0 - smoothstepJS(0.22, 0.72, u)) * 0.65 + faceTex, 0.0, 1.0));
      let sub = 0.26;
      let glyph = 12;

      // Darker russet forehead crown & dark midline stripe on muzzle bridge
      if (sa > 0.55 && absCa < 0.45 && u > 0.15 && u < 0.86) {
        col = mixCol(col, COL_COAT_DORSAL, 0.42);
      }
      if (isFawn && u < 0.46 && sa > 0.30) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.30, 0.72, sa) * 0.88);
      }

      // Glossy moist black rhinarium nose pad + dark upper lip cleft (u > 0.925)
      if (u > 0.925 && sa > -0.35) {
        col = COL_HOOF_BLACK;
        sub = 0.96;
        glyph = 0;
      } else if (u > 0.84 && sa < -0.10) {
        // Soft natural pale-cream chin & lower lip with subtle dark chin-spot (NO garish painted white collar!)
        const chinSpot = (u > 0.87 && u < 0.93 && sa < -0.45 && absCa > 0.25 && absCa < 0.65) ? 0.70 : 0.0;
        col = mixCol(col, COL_MUZZLE_CHIN, smoothstepJS(0.84, 0.92, u) * 0.85);
        col = mixCol(col, COL_HOOF_BLACK, chinSpot);
        sub = 0.64;
        glyph = 10;
      } else if (u < 0.55 && sa < -0.62) {
        col = mixCol(col, COL_MUZZLE_CHIN, 0.48);
      }

      // Subtle dark preorbital tear-duct slit just forward of each eye! (Signature Red Deer detail in 10964, 10973!)
      const tearSlit = Math.exp(-Math.pow((u - 0.47) / 0.032, 2.0)) * Math.exp(-Math.pow((sa - 0.02) / 0.08, 2.0)) * smoothstepJS(0.75, 0.96, absCa);
      if (tearSlit > 0.35) {
        col = mixCol(col, COL_HOOF_BLACK, tearSlit * 0.80);
      }

      const [r, g, bl] = jitterCol(col, rng, 0.009);
      const loc = headToLocal(hx, hy, hz);
      const nLoc = headNormLocal(ca / Math.max(rx, 0.008), sa / Math.max(ry, 0.008), (u - 0.4) * 0.3);
      const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
      const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, glyph, 0.0135 * sc, 1.0, seedTag, sub);
    }
  }

  // B3) LARGE VISIBLE SOULFUL LIQUID DARK-AMBER/OBSIDIAN DEER EYES (FIXED v1 BURIED EYES! — 10964, 10970, 10973!)
  //     Positioned cleanly ON the lateral orbital surface (x = ±rx_eye, z = +0.048) with dark eyelid ring & sky catchlight!
  const eyeZ = -0.080 + headLen * 0.36;
  const eyeXAbs = (isStag ? 0.094 : (isFawn ? 0.072 : 0.078));
  for (const side of [-1, 1]) {
    const ex = side * eyeXAbs;
    const ey = 0.008;
    const ez = eyeZ;
    const eyeR = isFawn ? 0.021 : 0.020; // Large expressive deer eye!
    const eYaw = side * 0.56;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.16, n: 10, col: [0.005, 0.004, 0.005] as Vec3, sub: 0.99, out: 0.0095 },
      { f: 0.48, n: 18, col: [0.014, 0.009, 0.007] as Vec3, sub: 0.98, out: 0.0080 },
      { f: 0.80, n: 26, col: [0.042, 0.024, 0.014] as Vec3, sub: 0.97, out: 0.0055 }, // Warm dark chestnut iris edge
      { f: 1.02, n: 30, col: [0.012, 0.010, 0.010] as Vec3, sub: 0.34, out: 0.0032 }, // Crisp dark deer eyelid lash rim
      { f: 1.24, n: 32, col: COL_MUZZLE_CHIN,               sub: 0.62, out: 0.0014 }, // Soft pale eye-ring fur highlight!
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.82;
        const du = Math.cos(a) * eyeR * rg.f;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, ez + dz);
        const nLoc = headNormLocal(side * ec, dy * 18.0, es + 0.25);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0078 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Bright crisp sky reflection catchlight on upper-front cornea!
    const cLoc = headToLocal(ex + side * 0.0102 * ec, ey + 0.0055, ez + 0.0102 * es + 0.004);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.6, 0.5, 0.6, 0.97, 0.99, 1.0, 1, 0, 0.0068 * sc, 1.0, seedTag, 0.99);
  }

  // B4) LARGE EXPRESSIVE 3D TULIP-CUPPED RED DEER EARS ROOTED HIGH BEHIND PEDICLES! (10964, 10969, 10970, 10973!)
  const earLen = isFawn ? 0.195 : (isStag ? 0.205 : 0.220);
  const earMaxW = isFawn ? 0.078 : 0.088;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * 0.068, 0.058, -0.036];
    const eDir = normalize3(side * 0.78, 0.56, 0.28);
    const eWid = normalize3(-side * 0.28, 0.04, 0.96);
    const eCup = normalize3(side * 0.52, -0.78, 0.34);
    for (let iu = 0; iu <= 32; ++iu) {
      const u = iu / 32;
      // Full tulip-leaf contour: rolled tubular ear base -> broad cupped belly -> soft tapered ear tip!
      const env = u < 0.25 ? mix(0.45, 1.0, u / 0.25) : Math.sin(clamp(1.0 - (u - 0.25) / 0.75, 0.0, 1.0) * Math.PI * 0.5);
      const halfW = earMaxW * 0.5 * Math.max(0.08, env);
      for (let iv = 0; iv <= 16; ++iv) {
        const v = (iv / 16) * 2.0 - 1.0;
        const cupDepth = (1.0 - v * v) * 0.022 * Math.sin(clamp(0.15 + u * 0.85, 0.0, 1.0) * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * cupDepth;
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * cupDepth;
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * cupDepth;

        for (const surf of [1, -1]) {
          const thk = surf * 0.004;
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(eCup[0] * surf, eCup[1] * surf, eCup[2] * surf);
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
          const rimDark = smoothstepJS(0.76, 0.98, Math.abs(v)) + smoothstepJS(0.84, 1.0, u);
          let col = surf > 0
            ? mixCol(COL_EAR_INNER, COL_RUMP_EDGE, clamp(rimDark * 0.85, 0.0, 1.0))
            : mixCol(COL_COAT_DORSAL, COL_RUMP_EDGE, clamp(rimDark * 0.72, 0.0, 1.0));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, 0.0115 * sc, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // B5) MAJESTIC LYRE-SWEPT 12-POINT ROYAL CROWN ANTLERS (STAG ONLY!)
  if (isStag) {
    const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
      const hl = headToLocal(lx, ly, lz);
      return xf(hl[0], hl[1], hl[2]);
    };
    addRoyalAntlerRack(b, rng, [0.0, 0.025, -0.015], xfAntler, sc, seedTag, detailMul);
  }

  // =========================================================================
  // C. SEAMLESSLY BLENDED MUSCULAR UNGULATE LEGS + GLOSSY CLOVEN HOOVES AT y = 0!
  //    * ZERO DETACHED FLAT-CAPPED STILTS! Upper shoulder blades & gluteal haunches
  //      embed deeply & flush inside the upper ribcage/rump (y = 1.06..1.12 m)!
  //    * ZERO ZEBRA RING-BANDING! Ultra-dense staggered Catmull-Rom helical sampling (~8 mm spacing)!
  // =========================================================================
  const legColor = (t: number, ca: number, _sa: number): { col: Vec3; sub: number; glyph: number } => {
    if (t > 0.935) {
      return { col: COL_HOOF_BLACK, sub: 0.95, glyph: 0 };
    }
    const darkLower = smoothstepJS(0.38, 0.84, t);
    const upperCol = isStag ? COL_COAT_RUSSET : COL_COAT_WARM;
    const lowerCol = isStag ? COL_LEG_DARK : COL_LEG_HIND;
    // Pale cream inner-thigh shading on upper medial leg
    const innerPale = (!isStag && t < 0.42 && ca < -0.35) ? 0.35 : 0.0;
    let c = mixCol(upperCol, lowerCol, darkLower);
    c = mixCol(c, COL_BELLY_CREAM, innerPale);
    return {
      col: c,
      sub: darkLower > 0.45 ? 0.44 : 0.24,
      glyph: 12,
    };
  };

  const legStep = (0.0092 / Math.max(0.65, detailMul)) * sc;

  for (const side of [-1, 1]) {
    const fPart = side < 0 ? 2 : 3;
    const bPart = side < 0 ? 4 : 5;
    const strideOff = side < 0 ? 0.042 : -0.042;

    // ---- FRONT LEG (BLENDED SCAPULA SHOULDER -> MUSCULAR ELBOW/FOREARM -> KNEE -> SLIM CANNON -> FETLOCK -> HOOF!) ----
    const fx0 = side * 0.125 * wMul; // Seated FLUSH inside the lateral ribcage wall (ZERO overhang gap!)
    const frontCtrl: Vec3[] = [
      xf(fx0 * 0.72, 1.06,  0.34),                   // Tapered upper scapula embedded seamlessly into withers!
      xf(fx0 * 1.08, 0.88,  0.44),                   // Sculpted point of shoulder / deltoid bulge
      xf(fx0 * 1.02, 0.68,  0.38 + strideOff * 0.2), // Muscular elbow tucked cleanly under brisket
      xf(fx0 * 0.92, 0.43,  0.41 + strideOff * 0.6), // Rounded carpal knee joint
      xf(fx0 * 0.88, 0.14,  0.39 + strideOff * 0.8), // Slim flat cannon bone -> fetlock
      xf(fx0 * 0.88, 0.02,  0.44 + strideOff),       // Angled pastern -> cloven hoof seated at y = 0!
    ];
    addSmoothOrganicSplineTube(
      b, rng, frontCtrl,
      [0.055 * wMul * sc, 0.088 * wMul * sc, 0.062 * wMul * sc, 0.032 * sc, 0.023 * sc, 0.029 * sc],
      [0.095 * sc,        0.125 * sc,        0.078 * sc,        0.036 * sc, 0.025 * sc, 0.036 * sc],
      fPart, 0.0, 1.0, legColor, legStep, 0.0175 * sc, seedTag, 0.0, true
    );

    // ---- HIND LEG (MASSIVE BLENDED GLUTEAL HAUNCH -> STIFLE -> CURVED GASKIN -> ANGLED HOCK -> CANNON -> HOOF!) ----
    const bx0 = side * 0.130 * wMul; // Seated FLUSH inside the pelvis/rump (ZERO overhang gap!)
    const backCtrl: Vec3[] = [
      xf(bx0 * 0.75, 1.08, -0.42),                   // Upper gluteus embedded seamlessly into croup/pelvis!
      xf(bx0 * 1.12, 0.86, -0.45),                   // Massive rounded muscular thigh/haunch!
      xf(bx0 * 1.02, 0.66, -0.42 - strideOff * 0.2), // Forward-sweeping stifle & curved gaskin muscle
      xf(bx0 * 0.92, 0.48, -0.59 - strideOff * 0.5), // Iconic crisp backward-angled calcaneus hock!
      xf(bx0 * 0.88, 0.14, -0.52 - strideOff * 0.8), // Slender straight hind cannon -> fetlock
      xf(bx0 * 0.88, 0.02, -0.47 - strideOff),       // Angled pastern -> cloven hoof seated at y = 0!
    ];
    addSmoothOrganicSplineTube(
      b, rng, backCtrl,
      [0.070 * wMul * sc, 0.112 * wMul * sc, 0.076 * wMul * sc, 0.036 * sc, 0.024 * sc, 0.029 * sc],
      [0.120 * sc,        0.165 * sc,        0.105 * sc,        0.044 * sc, 0.026 * sc, 0.036 * sc],
      bPart, 0.0, 1.0, legColor, legStep, 0.0175 * sc, seedTag, 0.0, true
    );

    // ---- STIFLE FLANK SKIN WEB (bridges the front of the hind thigh seamlessly forward to the lower belly! 10969, 10964!) ----
    for (let iu = 0; iu <= 14; ++iu) {
      const u = iu / 14;
      for (let iv = 0; iv <= 10; ++iv) {
        const v = iv / 10;
        const wz = mix(-0.42, -0.18, u);
        const wy = mix(0.68, 0.88, v) + u * 0.06;
        const wx = side * (mix(0.145, 0.165, v) * wMul * (1.0 - u * 0.15));
        const col = jitterCol(mixCol(isStag ? COL_COAT_RUSSET : COL_COAT_WARM, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, (1.0 - v) * 0.55), rng, 0.010);
        const [px, py, pz] = xf(wx, wy, wz);
        const [nx, ny, nz] = xfn(side * 0.92, -0.25, 0.30);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 12, 0.017 * sc, 0.0, seedTag, 0.24);
      }
    }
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
    // Living Emerald Meadow Red Deer Herd (1 Royal Stag + 1 Grazing Hind + 1 Alert Hind + 1 Spotted Spring Fawn!)
    appendRedDeer(b, seed + 1, 'stag', -0.95, 0.0,  0.20,  0.35, false, 0.72, 0.00);
    appendRedDeer(b, seed + 2, 'hind',  0.65, 0.0, -0.45, -0.65, true,  0.68, 0.30);
    appendRedDeer(b, seed + 3, 'hind',  1.45, 0.0,  0.55, -1.25, false, 0.68, 0.60);
    appendRedDeer(b, seed + 4, 'fawn',  0.25, 0.0,  0.78, -0.30, false, 0.72, 0.90);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SEASONAL MOLTING SUMMER RUSSET -> WINTER GREY-BROWN
// + CONTINUOUS GRAZING/BOUNDING RIG + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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
  vec3 col = mix(uHorizonCol, uZenithCol, pow(h, 0.62));
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.010, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.014, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.40), cMask * 0.24);
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.16;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const RED_DEER_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=partKind(0=torso,1=neck/head/antlers,2=FL,3=FR,4=BL,5=BR), y=glyphId, z=size, w=rigParam
layout(location = 4) in vec2 aLife; // x=animSeed, y=subTag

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

  // Authentic seasonal pelage transformation (Summer reddish-brown -> Winter cool grey-brown!)
  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.1) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.92, luma * 0.85, luma * 0.76), albedo * vec3(0.72, 0.78, 0.84), 0.38);
    vec3 autumnCopper = albedo * vec3(0.92, 0.84, 0.78);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }

  if (uIsHerd > 0.5) {
    float breath = sin(uTime * 1.6 + animSeed * 6.28) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.35, 1.15, pos.y);
    if (part > 0.5 && part < 1.5 && rig > 0.85) {
      // Subtle living head-turn watchfulness on each herd member
      float sway = sin(uTime * 0.65 + animSeed * 12.0) * 0.012 * activeM;
      pos.x += sway;
    }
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
      // Upper scapula/haunch stays anchored seamlessly inside the torso (rig < 0.22 -> zero tear!),
      // lower limb swings cleanly around shoulder/hip socket!
      bool isFront = (part < 3.5);
      float ang = (part < 2.5) ? uFrontLegL : ((part < 3.5) ? uFrontLegR : ((part < 4.5) ? uBackLegL : uBackLegR));
      float swingW = smoothstep(0.14, 0.45, rig);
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
  float fresnel = pow(1.0 - ndv, 2.5);

  float isGloss = smoothstep(0.88, 0.94, subTag);
  float isBone  = smoothstep(0.58, 0.64, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
  float spec = (isGloss * 1.42 + isBone * 0.26 + 0.08) * pow(ndh, mix(24.0, 118.0, isGloss));
  float furRim = (1.0 - isGloss) * fresnel * 0.26 * max(L.y + 0.4, 0.0);

  vec3 hemi = mix(vec3(0.10, 0.11, 0.08), uSkyCol * 0.48 + vec3(0.05, 0.06, 0.07), N.y * 0.5 + 0.5) * 0.64;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.22);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.12, 1.04, 0.92) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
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
    float ink = texture(uAtlas, vec2(u, v)).r * glyphMask;
    float edgeShade = 1.0 - smoothstep(0.15, 0.244, r2) * 0.06;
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
  private camDist = 3.85;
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
    return this.state.view === 'fawn' ? 0.56 : (this.state.view === 'hind' ? 0.87 : 1.00);
  }

  private applyCamPreset(c: RedDeerCamPreset): void {
    const isHerd = this.state.view === 'herd';
    const sc = this.getScale();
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
      // Noble head, visible soulful eyes, tulip ears & royal crown antlers!
      this.camYaw = 0.58; this.camPitch = 0.06; this.camDist = (this.state.view === 'stag' ? 1.48 : 0.98 * sc);
      this.camTarget = isHerd ? [-0.65, 1.56, 0.88] : [0.0, (this.state.view === 'stag' ? 1.56 : 1.44 * sc), 0.90 * sc];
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
        neckPitch = 1.20 + Math.sin(elapsed * 2.4) * 0.04;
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
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), 0.0, 0.98 * sc, 0.42 * sc);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), 0.0, 1.50 * sc, 0.82 * sc);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'), 0.42 * sc, -0.44 * sc);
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
