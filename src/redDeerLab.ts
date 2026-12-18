// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v1 Ultra-Hyper-Realistic (Animal Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.12 m antler tip, Hind ~1.08 m, Fawn ~0.68 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Torso, Withers, Chest, Flanks, Muscular Haunches, Cream Rump Mirror & Short Tail
//                             1 = Neck, Shaggy Mane, Sculpted Deer Head, Cupped Ears, Glossy Eyes, Muzzle & Royal Crown Antlers
//                                 (rigParam = 0..1 smooth neck-bend weight; >0.85 = rigid head+ears+antlers!)
//                             2 = Front-Left Articulated Leg + Cloven Hoof (rigParam = 0 shoulder -> 1 hoof)
//                             3 = Front-Right Articulated Leg + Cloven Hoof
//                             4 = Back-Left Articulated Leg (with angled hock!) + Cloven Hoof
//                             5 = Back-Right Articulated Leg (with angled hock!) + Cloven Hoof
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd member ID / fur grain seed), subTag (0..1 optical material tag):
//                           0.00..0.34 = main body pelage (shifts dynamically Spring/Summer reddish-brown -> Winter grey-brown!)
//                           0.36..0.54 = shaggy dark neck mane & lower dark-chocolate legs
//                           0.56..0.76 = pale cream-buff rump mirror, inner ear fur, muzzle ring, fawn spots & bony pearled antlers
//                           0.86..1.00 = liquid dark obsidian eyes + catchlight, moist black rhinarium & glossy black cloven hooves
//
// Built with every proven anti-artifact lock + Close-Up Anti-Split Micro-ASCII Freeze (128 px + 10x14 px anchored tiling > 14 px).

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
       + 0.30 * vnoise3(x * 2.1 + 1.9, y * 2.1 - 3.1, z * 2.1 + 2.7)
       + 0.14 * vnoise3(x * 4.3 - 2.5, y * 4.3 + 1.7, z * 4.3 - 1.3);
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
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (10964..10973.jpg)
// Base pelage is rich warm reddish-brown (Summer/Autumn); shader shifts smoothly
// to cool grey-brown in Winter (matching 10973.jpg)!
// -----------------------------------------------------------------------------
const COL_COAT_RUSSET: Vec3   = [0.365, 0.135, 0.042]; // Iconic rich reddish-chestnut Red Deer summer coat (10965, 10972!)
const COL_COAT_WARM: Vec3     = [0.460, 0.205, 0.072]; // Sunlit tawny-amber flank & hind coat (10969, 10971!)
const COL_COAT_DORSAL: Vec3   = [0.215, 0.088, 0.032]; // Deeper russet-umber dorsal spine ridge
const COL_MANE_DARK: Vec3     = [0.115, 0.068, 0.042]; // Thick shaggy dark grey-brown stag rutting mane (10964, 10966, 10973!)
const COL_BELLY_DARK: Vec3    = [0.078, 0.048, 0.030]; // Deep dark-brown stag brisket/belly underline (10964, 10973!)
const COL_LEG_DARK: Vec3      = [0.068, 0.045, 0.032]; // Dark chocolate-brown lower legs & cannon bones
const COL_RUMP_CREAM: Vec3    = [0.760, 0.610, 0.420]; // Iconic warm cream-buff Red Deer rump mirror (10964, 10965, 10971!)
const COL_RUMP_EDGE: Vec3     = [0.052, 0.032, 0.020]; // Crisp dark umber border framing the rump patch!
const COL_FACE_GREY: Vec3     = [0.235, 0.175, 0.135]; // Soft warm ash-taupe muzzle bridge & cheeks (10964, 10973!)
const COL_MUZZLE_PALE: Vec3   = [0.780, 0.720, 0.630]; // Pale ivory-cream chin & lip ring around black nose!
const COL_EAR_INNER: Vec3     = [0.740, 0.640, 0.510]; // Soft cream-buff inner ear fur
const COL_ANTLER_BASE: Vec3   = [0.145, 0.105, 0.072]; // Rough fluted dark-brown pearled antler burr & beam (10966, 10967!)
const COL_ANTLER_MID: Vec3    = [0.320, 0.250, 0.180]; // Weathered bone-tan upper antler beam
const COL_ANTLER_TIP: Vec3    = [0.890, 0.855, 0.765]; // Polished ivory-white sharp tine tips! (10964, 10965, 10966!)
const COL_FAWN_SPOT: Vec3     = [0.880, 0.815, 0.680]; // Crisp cream-white Spring fawn spots (10970!)
const COL_FAWN_STRIPE: Vec3   = [0.065, 0.045, 0.032]; // Dark charcoal-brown fawn crown & spine stripe (10970!)
const COL_HOOF_BLACK: Vec3    = [0.018, 0.016, 0.018]; // Glossy jet-black cloven hooves & moist rhinarium

// -----------------------------------------------------------------------------
// HELPER: SMOOTH TAPERED ORGANIC TUBE ALONG A POLYLINE (USED FOR LEGS & ROYAL ANTLERS!)
// -----------------------------------------------------------------------------
function addTaperedLimbTube(
  b: PointCloudBuilder,
  rng: () => number,
  pts: Vec3[],
  radiiX: number[],
  radiiZ: number[],
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (t: number, ca: number, sa: number, segIdx: number) => { col: Vec3; sub: number; glyph: number },
  stepsPerSeg: number,
  ringPts: number,
  ptSizeBase: number,
  seedTag: number,
  pebbleAmp = 0.0
): void {
  const nSeg = pts.length - 1;
  for (let seg = 0; seg < nSeg; ++seg) {
    const p0 = pts[seg], p1 = pts[seg + 1];
    const rx0 = radiiX[seg], rx1 = radiiX[seg + 1];
    const rz0 = radiiZ[seg], rz1 = radiiZ[seg + 1];
    const [tx, ty, tz] = normalize3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    // Stable orthogonal frame (uAxis, vAxis) around segment tangent
    const ref: Vec3 = Math.abs(ty) < 0.88 ? [0, 1, 0] : [0, 0, 1];
    const uAxis = normalize3(
      ty * ref[2] - tz * ref[1],
      tz * ref[0] - tx * ref[2],
      tx * ref[1] - ty * ref[0]
    );
    const vAxis = normalize3(
      uAxis[1] * tz - uAxis[2] * ty,
      uAxis[2] * tx - uAxis[0] * tz,
      uAxis[0] * ty - uAxis[1] * tx
    );

    const kStart = seg === 0 ? 0 : 1;
    for (let k = kStart; k <= stepsPerSeg; ++k) {
      const f = k / stepsPerSeg;
      const tGlob = (seg + f) / nSeg;
      const cx = mix(p0[0], p1[0], f);
      const cy = mix(p0[1], p1[1], f);
      const cz = mix(p0[2], p1[2], f);
      const rx = mix(rx0, rx1, f);
      const rz = mix(rz0, rz1, f);
      const rigP = mix(rigStart, rigEnd, tGlob);
      const rCount = Math.max(8, Math.round(ringPts * clamp(Math.max(rx, rz) / Math.max(radiiX[0], 0.012), 0.45, 1.15)));

      for (let ic = 0; ic < rCount; ++ic) {
        const a = (ic / rCount) * Math.PI * 2.0 + (rng() - 0.5) * 0.08;
        const ca = Math.cos(a), sa = Math.sin(a);
        const ridge = pebbleAmp > 0.0
          ? (1.0 + Math.sin(a * 7.0 + tGlob * 14.0) * pebbleAmp + (vnoise3(cx * 55, cy * 55, cz * 55) - 0.5) * pebbleAmp * 1.4)
          : 1.0;
        const ox = uAxis[0] * (ca * rx * ridge) + vAxis[0] * (sa * rz * ridge);
        const oy = uAxis[1] * (ca * rx * ridge) + vAxis[1] * (sa * rz * ridge);
        const oz = uAxis[2] * (ca * rx * ridge) + vAxis[2] * (sa * rz * ridge);
        const nx = uAxis[0] * ca + vAxis[0] * sa;
        const ny = uAxis[1] * ca + vAxis[1] * sa;
        const nz = uAxis[2] * ca + vAxis[2] * sa;

        const st = colorFn(tGlob, ca, sa, seg);
        const [r, g, bl] = jitterCol(st.col, rng, 0.010);
        b.push(cx + ox, cy + oy, cz + oz, nx, ny, nz, r, g, bl,
               partKind, st.glyph, ptSizeBase * mix(1.06, 0.78, tGlob), rigP, seedTag, st.sub);
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 1. TOWERING 12-POINT ROYAL RED DEER CROWN ANTLERS (10964, 10965, 10966, 10967, 10973!)
//    Pearled coronet burr, sweeping fluted curved main beam, Brow, Bez, Trez tines
//    and 3-point Royal Crown Cup tapering cleanly into polished ivory-white tips!
// -----------------------------------------------------------------------------
function addRoyalAntlerRack(
  b: PointCloudBuilder,
  rng: () => number,
  crownCenter: Vec3,
  xf: (lx: number, ly: number, lz: number) => Vec3,
  scale: number,
  seedTag: number,
  detailMul: number
): void {
  const antlerColor = (t: number, ca: number, _sa: number, _seg: number): { col: Vec3; sub: number; glyph: number } => {
    const flute = Math.sin(ca * 8.0 + t * 18.0) * 0.08;
    const tipT = smoothstepJS(0.70, 0.98, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.08, 0.65, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  for (const side of [-1, 1]) {
    // Base pedicle & rough pearled coronet burr on top of skull
    const p0: Vec3 = [crownCenter[0] + side * 0.056, crownCenter[1] + 0.072, crownCenter[2] + 0.012];
    const p1: Vec3 = [crownCenter[0] + side * 0.145, crownCenter[1] + 0.165, crownCenter[2] - 0.025];
    const p2: Vec3 = [crownCenter[0] + side * 0.275, crownCenter[1] + 0.305, crownCenter[2] - 0.085];
    const p3: Vec3 = [crownCenter[0] + side * 0.365, crownCenter[1] + 0.435, crownCenter[2] - 0.120];
    const p4: Vec3 = [crownCenter[0] + side * 0.405, crownCenter[1] + 0.565, crownCenter[2] - 0.105];

    const xfPts = (arr: Vec3[]): Vec3[] => arr.map((q) => xf(q[0], q[1], q[2]));

    // Pearled Coronet Burr ring right at skull pedicle
    for (let k = 0; k < 28; ++k) {
      const a = (k / 28) * Math.PI * 2.0;
      const rad = (0.032 + (k % 2 === 0 ? 0.005 : 0.0)) * scale;
      const bp = xf(p0[0] + Math.cos(a) * rad, p0[1] + 0.010, p0[2] + Math.sin(a) * rad);
      const col = jitterCol(COL_ANTLER_BASE, rng, 0.015);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.014 * scale, 1.0, seedTag, 0.60);
    }

    // Main curved fluted antler beam (from burr -> royal crown cup)
    addTaperedLimbTube(
      b, rng, xfPts([p0, p1, p2, p3, p4]),
      [0.026 * scale, 0.023 * scale, 0.021 * scale, 0.019 * scale, 0.015 * scale],
      [0.026 * scale, 0.023 * scale, 0.021 * scale, 0.019 * scale, 0.015 * scale],
      1, 1.0, 1.0,
      (t, ca, sa, seg) => antlerColor(t * 0.72, ca, sa, seg),
      Math.round(14 * detailMul), 16, 0.015 * scale, seedTag, 0.10
    );

    // 1. BROW TINE (sweeping forward & curving upward above forehead!)
    const browPts: Vec3[] = [
      [p0[0] + side * 0.022, p0[1] + 0.035, p0[2] + 0.004],
      [p0[0] + side * 0.088, p0[1] + 0.092, p0[2] + 0.145],
      [p0[0] + side * 0.115, p0[1] + 0.215, p0[2] + 0.235],
    ];
    addTaperedLimbTube(
      b, rng, xfPts(browPts),
      [0.017 * scale, 0.012 * scale, 0.0045 * scale],
      [0.017 * scale, 0.012 * scale, 0.0045 * scale],
      1, 1.0, 1.0, antlerColor, Math.round(12 * detailMul), 12, 0.013 * scale, seedTag, 0.06
    );

    // 2. BEZ TINE (second upward-forward tine just above the brow!)
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.060, p1[1] + 0.095, p1[2] + 0.105],
      [p1[0] + side * 0.075, p1[1] + 0.225, p1[2] + 0.155],
    ];
    addTaperedLimbTube(
      b, rng, xfPts(bezPts),
      [0.016 * scale, 0.011 * scale, 0.0042 * scale],
      [0.016 * scale, 0.011 * scale, 0.0042 * scale],
      1, 1.0, 1.0, antlerColor, Math.round(11 * detailMul), 12, 0.013 * scale, seedTag, 0.05
    );

    // 3. TREZ TINE (long sweeping mid-beam tine!)
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.048, p2[1] + 0.115, p2[2] + 0.115],
      [p2[0] + side * 0.055, p2[1] + 0.260, p2[2] + 0.175],
    ];
    addTaperedLimbTube(
      b, rng, xfPts(trezPts),
      [0.016 * scale, 0.011 * scale, 0.0042 * scale],
      [0.016 * scale, 0.011 * scale, 0.0042 * scale],
      1, 1.0, 1.0, antlerColor, Math.round(12 * detailMul), 12, 0.013 * scale, seedTag, 0.05
    );

    // 4-6. ROYAL CROWN CUP (3 majestic upper tines fanning into the iconic Red Deer crown! 10964, 10965, 10973!)
    const crownSpecs: [Vec3, Vec3][] = [
      // Inner-forward royal tine
      [[p4[0] - side * 0.045, p4[1] + 0.125, p4[2] + 0.065], [p4[0] - side * 0.095, p4[1] + 0.215, p4[2] + 0.105]],
      // Tallest outer-upward royal peak tine
      [[p4[0] + side * 0.042, p4[1] + 0.145, p4[2] + 0.005], [p4[0] + side * 0.032, p4[1] + 0.245, p4[2] + 0.025]],
      // Rear-outer crown cup tine
      [[p4[0] + side * 0.068, p4[1] + 0.110, p4[2] - 0.075], [p4[0] + side * 0.088, p4[1] + 0.195, p4[2] - 0.125]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addTaperedLimbTube(
        b, rng, xfPts([p4, mid, tip]),
        [0.014 * scale, 0.010 * scale, 0.0040 * scale],
        [0.014 * scale, 0.010 * scale, 0.0040 * scale],
        1, 1.0, 1.0, antlerColor, Math.round(11 * detailMul), 11, 0.0125 * scale, seedTag, 0.04
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. COMPLETE ULTRA-HYPER-REALISTIC RED DEER GENERATOR (STAG / HIND / SPRING FAWN!)
//    Hooves planted accurately at y = 0; smooth continuous neck-head-antler rig;
//    muscular haunches with pale cream-buff rump mirror; authentic angled hocks!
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

  // True real-world Cervus elaphus dimensions:
  //   Stag: 1.00 scale (~1.24 m shoulder, ~2.12 m antler height)
  //   Hind: 0.87 scale (~1.08 m shoulder, slenderer build)
  //   Fawn: 0.56 scale (~0.68 m shoulder, spotted Spring coat!)
  const sc = isStag ? 1.00 : (isFawn ? 0.56 : 0.87);
  const wMul = isStag ? 1.00 : (isFawn ? 0.82 : 0.84);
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
  // A. MUSCULAR TORSO, DEEP BARREL CHEST, WITHERS, HAUNCHES & PALE RUMP MIRROR
  //    Spine runs from z = -0.66 m (rump) to z = +0.66 m (brisket), y ≈ 0.96 m!
  // =========================================================================
  const torsoProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.66, 0.66, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.72) * Math.PI);
    // Iconic Red Deer silhouette (10964, 10965, 10969, 10973):
    //   * Prominent muscular withers hump at shoulders (s ≈ 0.72)
    //   * Deep brisket/chest barrel (s ≈ 0.65..0.85)
    //   * Slightly tucked lean waist/flank (s ≈ 0.34)
    //   * Rounded powerful hindquarters/haunches (s ≈ 0.14..0.28)
    const withers = Math.exp(-Math.pow((s - 0.74) / 0.16, 2.0)) * (isStag ? 0.068 : 0.040);
    const brisket = Math.exp(-Math.pow((s - 0.72) / 0.22, 2.0)) * (isStag ? 0.088 : 0.052);
    const waistDip = -Math.exp(-Math.pow((s - 0.35) / 0.14, 2.0)) * 0.042;
    const haunch = Math.exp(-Math.pow((s - 0.18) / 0.16, 2.0)) * 0.042;
    const rx = Math.max(0.030, (env * 0.205 + haunch * 0.65 + waistDip * 0.35 + brisket * 0.25) * wMul);
    const ryTop = Math.max(0.028, env * 0.215 + withers + haunch * 0.55);
    const ryBot = Math.max(0.028, env * 0.235 + brisket + waistDip + haunch * 0.40);
    const yC = 0.94 + Math.sin(s * Math.PI) * 0.032;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Core (zero sky-bleed at extreme close-up zoom!)
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const pr = torsoProfile(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.78;
      const [px, py, pz] = xf(ca * pr.rx * 0.78, pr.yC + sa * ry, pr.z);
      const [nx, ny, nz] = xfn(ca, sa, 0.0);
      b.push(px, py, pz, nx, ny, nz, COL_COAT_DORSAL[0], COL_COAT_DORSAL[1], COL_COAT_DORSAL[2],
             0, 0, 0.046 * sc, 0.0, seedTag, 0.16);
    }
  }

  // A1) High-Density Outer Furred Torso with Seasonal Pelage, Pale Cream Rump Mirror & Spring Fawn Spots!
  const tSteps = Math.round(112 * detailMul);
  const cSteps = Math.round(74 * detailMul);
  for (let is = 0; is <= tSteps; ++is) {
    const s = is / tSteps;
    const pr = torsoProfile(s);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const absCa = Math.abs(ca);
      const ry = sa >= 0 ? pr.ryTop : pr.ryBot;
      const furNoise = (fbm3(ca * 5.2, sa * 5.2, s * 11.0) - 0.5) * 0.016;
      const lx = ca * (pr.rx + furNoise);
      const ly = pr.yC + sa * (ry + furNoise);
      const lz = pr.z + (rng() - 0.5) * 0.004;

      const coatNoise = (fbm3(lx * 7.5, ly * 7.5, lz * 7.5) - 0.5) * 0.25;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.35 : 0.68) + coatNoise, 0.0, 1.0));
      let sub = 0.24; // Seasonal coat shift tag!
      let glyph = 12;

      // Dorsal darker russet spine shading
      const spineMask = smoothstepJS(0.65, 0.96, sa);
      col = mixCol(col, COL_COAT_DORSAL, spineMask * 0.65);

      // Dark belly & chest underline (strong dark stag brisket/belly — 10964, 10973!)
      const bellyMask = smoothstepJS(-0.42, -0.88, sa);
      if (bellyMask > 0.05) {
        const bellyCol = isStag ? COL_BELLY_DARK : mixCol(COL_COAT_WARM, COL_RUMP_CREAM, 0.45);
        col = mixCol(col, bellyCol, bellyMask * 0.86);
        sub = isStag ? 0.42 : 0.28;
      }

      // Shaggy dark chest mane extending down the stag's front brisket (s > 0.72 — 10964, 10966, 10973!)
      if (isStag && s > 0.70 && sa < 0.25) {
        const maneAmt = smoothstepJS(0.70, 0.90, s) * (1.0 - smoothstepJS(-0.10, 0.28, sa));
        col = mixCol(col, COL_MANE_DARK, maneAmt * 0.85);
        sub = maneAmt > 0.4 ? 0.42 : sub;
      }

      // ICONIC PALE CREAM-BUFF RED DEER RUMP PATCH FRAMED BY DARK UMBER BORDER (s < 0.13 — 10964, 10965, 10971!)
      const rumpInner = (1.0 - smoothstepJS(0.05, 0.115, s)) * (1.0 - smoothstepJS(0.55, 0.78, absCa)) * smoothstepJS(-0.55, -0.15, sa);
      const rumpRim   = smoothstepJS(0.06, 0.115, s) * (1.0 - smoothstepJS(0.115, 0.165, s)) * smoothstepJS(-0.45, 0.45, sa);
      if (rumpRim > 0.15) {
        col = mixCol(col, COL_RUMP_EDGE, rumpRim * 0.72);
      }
      if (rumpInner > 0.20) {
        col = mixCol(col, COL_RUMP_CREAM, rumpInner * 0.95);
        sub = 0.64; // Keeps bright cream rump crisp across all seasons!
        glyph = 10;
      }

      // SPRING SPOTTED FAWN COAT (10970.jpg): dark charcoal spine stripe + crisp longitudinal cream-white spot rows!
      if (isFawn && s > 0.10 && s < 0.86 && sa > -0.15) {
        if (sa > 0.86 && absCa < 0.26) {
          col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.86, 0.96, sa) * 0.88);
        } else {
          // 4 organic longitudinal rows of bright cream-white dappled fawn spots!
          const rowU = s * 10.5;
          const rowV = Math.acos(clamp(sa, -1.0, 1.0)) * 5.2;
          const rIdx = Math.floor(rowV);
          const fU = (rowU + (rIdx & 1) * 0.48) % 1.0;
          const fV = rowV % 1.0;
          const spotJit = (vnoise3(s * 18, ca * 12, 3.3) - 0.5) * 0.22;
          const dSpot = Math.hypot((fU - 0.50 + spotJit) * 1.45, (fV - 0.50) * 1.65);
          const spotMask = (1.0 - smoothstepJS(0.24, 0.46, dSpot)) * smoothstepJS(-0.08, 0.22, sa) * (1.0 - smoothstepJS(0.80, 0.92, sa));
          if (spotMask > 0.22) {
            col = mixCol(col, COL_FAWN_SPOT, spotMask * 0.92);
            sub = 0.68;
            glyph = 10;
          }
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.011);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(ca / Math.max(pr.rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.25);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.022 * sc, 0.0, seedTag, sub);
    }
  }

  // A2) Short Tapered Red Deer Tail (~16 cm hanging neatly over the top of the cream rump patch!)
  const tailPts: Vec3[] = [
    xf(0.0, 1.05, -0.64),
    xf(0.0, 0.97, -0.70),
    xf(0.0, 0.88, -0.71),
  ];
  addTaperedLimbTube(
    b, rng, tailPts,
    [0.036 * sc, 0.026 * sc, 0.012 * sc],
    [0.028 * sc, 0.022 * sc, 0.010 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => ({
      col: sa > 0 ? mixCol(COL_COAT_RUSSET, COL_RUMP_CREAM, 0.35 + t * 0.25) : COL_RUMP_CREAM,
      sub: sa > 0 ? 0.28 : 0.64,
      glyph: 12,
    }),
    8, 12, 0.018 * sc, seedTag, 0.0
  );

  // =========================================================================
  // B. GRACEFUL NECK, SHAGGY STAG MANE, SCULPTED HEAD, CUPPED EARS & ANTLERS
  //    partKind = 1, smooth continuous rigParam (0.0 at shoulder -> 1.0 on head+antlers!)
  // =========================================================================
  // Neck curve: rises gracefully upright when alert, or arches smoothly down to y=0.14 m when grazing!
  const neckP0: Vec3 = [0.0, 1.00, 0.52];
  const neckP1: Vec3 = grazingPose ? [0.0, 0.72, 0.78] : [0.0, 1.24, 0.70];
  const neckP2: Vec3 = grazingPose ? [0.0, 0.36, 0.98] : [0.0, 1.50, 0.84];

  const evalNeckPos = (t: number): Vec3 => {
    const it = 1.0 - t;
    return [
      it * it * neckP0[0] + 2 * it * t * neckP1[0] + t * t * neckP2[0],
      it * it * neckP0[1] + 2 * it * t * neckP1[1] + t * t * neckP2[1],
      it * it * neckP0[2] + 2 * it * t * neckP1[2] + t * t * neckP2[2],
    ];
  };
  const evalNeckTan = (t: number): Vec3 => {
    const dx = 2 * (1 - t) * (neckP1[0] - neckP0[0]) + 2 * t * (neckP2[0] - neckP1[0]);
    const dy = 2 * (1 - t) * (neckP1[1] - neckP0[1]) + 2 * t * (neckP2[1] - neckP1[1]);
    const dz = 2 * (1 - t) * (neckP1[2] - neckP0[2]) + 2 * t * (neckP2[2] - neckP1[2]);
    return normalize3(dx, dy, dz);
  };

  // B1) Smooth Neck + Plush Shaggy Stag Rutting Mane Hanging Under Throat! (10964, 10966, 10973!)
  const nSteps = Math.round(56 * detailMul);
  const nCirc  = Math.round(44 * detailMul);
  for (let is = 0; is <= nSteps; ++is) {
    const t = is / nSteps;
    const ctr = evalNeckPos(t);
    const tan = evalNeckTan(t);
    const upDir = normalize3(0.0, tan[2], -tan[1]); // Perpendicular upward normal in YZ plane
    const rx = mix(isStag ? 0.145 : 0.105, isStag ? 0.088 : 0.068, safePow(t, 0.85)) * wMul;
    const ryUp = mix(isStag ? 0.165 : 0.115, isStag ? 0.095 : 0.075, safePow(t, 0.85));
    // Thick shaggy stag rutting mane hangs boldly along underside of neck (10964, 10966, 10967, 10973!)
    const maneDrop = isStag ? (Math.sin(clamp((t + 0.08) / 0.96, 0.0, 1.0) * Math.PI) * 0.115) : 0.0;
    const ryDn = ryUp + maneDrop;
    const rigW = smoothstepJS(0.02, 0.82, t);

    for (let ic = 0; ic < nCirc; ++ic) {
      const a = (ic / nCirc) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const isManeZone = isStag && sa < -0.15;
      const shag = isManeZone ? (1.0 + (vnoise3(ca * 10, t * 18, 2.1) - 0.5) * 0.24) : 1.0;
      const radY = (sa >= 0 ? ryUp : ryDn) * shag;
      const lx = ca * rx * (isManeZone ? 1.08 : 1.0);
      const ly = ctr[1] + upDir[1] * (sa * radY);
      const lz = ctr[2] + upDir[2] * (sa * radY);

      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, isStag ? 0.25 : 0.65);
      let sub = 0.24;
      if (isStag) {
        const maneBlend = smoothstepJS(0.25, -0.55, sa) * smoothstepJS(0.0, 0.20, t);
        col = mixCol(col, COL_MANE_DARK, maneBlend * 0.88);
        if (maneBlend > 0.45) sub = 0.42;
      } else if (isFawn && sa > 0.72) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.72, 0.95, sa) * 0.82);
      }
      const [r, g, bl] = jitterCol(col, rng, 0.012);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(ca, upDir[1] * sa, upDir[2] * sa);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, isManeZone ? 13 : 12, (isManeZone ? 0.023 : 0.020) * sc, rigW, seedTag, sub);
    }
  }

  // B2) SCULPTED NOBLE CERVID HEAD (Poll -> Broad Forehead -> Tapering Muzzle -> Moist Jet-Black Nose!)
  //     Head origin at poll = neckP2; pitched slightly downward when alert (~0.32 rad), angled down to grass when grazing (~1.22 rad)!
  const headOrigin = neckP2;
  const headPitch = grazingPose ? 1.24 : 0.34;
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

  // Skull profile along head axis hz from -0.075 (occiput/poll) to +0.295 (moist black rhinarium nose!)
  const headLen = isFawn ? 0.28 : 0.36;
  const hSteps = Math.round(58 * detailMul);
  const hCirc  = Math.round(44 * detailMul);
  for (let is = 0; is <= hSteps; ++is) {
    const u = is / hSteps; // 0 = rear poll (-0.075), 0.32 = broad brow/eyes (+0.04), 1.0 = black nose tip (+0.29)
    const hz = mix(-0.075, -0.075 + headLen, u);
    const craniumEnv = Math.sin(safePow(clamp(u / 0.56, 0.0, 1.0), 0.72) * Math.PI);
    const muzzleTaper = 1.0 - safePow(clamp((u - 0.25) / 0.75, 0.0, 1.0), 0.85) * 0.62;
    const tipRound = u > 0.90 ? Math.sqrt(Math.max(0.06, 1.0 - Math.pow((u - 0.90) / 0.10, 2.0))) : 1.0;
    const rx = Math.max(0.012, (craniumEnv * 0.065 + muzzleTaper * 0.056) * tipRound * (isStag ? 1.04 : 0.92));
    const ryTop = Math.max(0.012, (craniumEnv * 0.068 + muzzleTaper * 0.044) * tipRound);
    const ryBot = Math.max(0.010, (craniumEnv * 0.078 + muzzleTaper * 0.036) * tipRound);
    const hyC = -smoothstepJS(0.28, 1.0, u) * 0.024;

    for (let ic = 0; ic < hCirc; ++ic) {
      const a = (ic / hCirc) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;
      const hx = ca * rx;
      const hy = hyC + sa * ry;

      // Iconic Red Deer face coloring (10964, 10965, 10973!):
      //   * Moist glossy jet-black rhinarium nose pad at tip (u > 0.91)
      //   * Crisp pale ivory-cream muzzle ring & chin right behind the nose (u in 0.78..0.92, sa < 0.25)
      //   * Soft ash-taupe muzzle bridge & warm reddish-brown forehead/cheeks
      let col = mixCol(COL_FACE_GREY, COL_COAT_RUSSET, (1.0 - smoothstepJS(0.18, 0.65, u)) * 0.65);
      let sub = 0.28;
      let glyph = 12;

      if (isFawn && u < 0.45 && sa > 0.35) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.35, 0.75, sa) * 0.85);
      }
      if (u > 0.915) {
        col = COL_HOOF_BLACK; // Glossy wet black deer nose!
        sub = 0.95;
        glyph = 0;
      } else if (u > 0.79 && (sa < 0.15 || u > 0.88)) {
        col = mixCol(col, COL_MUZZLE_PALE, smoothstepJS(0.79, 0.86, u) * 0.92);
        sub = 0.64;
        glyph = 10;
      } else if (u < 0.55 && sa < -0.55) {
        col = mixCol(col, COL_MUZZLE_PALE, 0.45);
      }

      const [r, g, bl] = jitterCol(col, rng, 0.009);
      const loc = headToLocal(hx, hy, hz);
      const nLoc = headNormLocal(ca / Math.max(rx, 0.008), sa / Math.max(ry, 0.008), (u - 0.4) * 0.3);
      const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
      const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, glyph, 0.015 * sc, 1.0, seedTag, sub);
    }
  }

  // B3) FLUSH RECESSED LARGE LIQUID DARK-CHOCOLATE DEER EYES WITH SKY CATCHLIGHT (10964, 10970, 10973!)
  for (const side of [-1, 1]) {
    const ex = side * (isStag ? 0.072 : 0.064);
    const ey = 0.022;
    const ez = 0.052;
    const eyeR = 0.018;
    const eYaw = side * 0.58; // Wide grazing-prey lateral-forward vision!
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.18, n: 8,  col: [0.008, 0.006, 0.006] as Vec3, sub: 0.99, out: 0.0055 },
      { f: 0.54, n: 16, col: [0.018, 0.012, 0.010] as Vec3, sub: 0.98, out: 0.0042 },
      { f: 0.88, n: 22, col: [0.036, 0.024, 0.018] as Vec3, sub: 0.96, out: 0.0020 },
      { f: 1.08, n: 26, col: COL_MUZZLE_PALE,              sub: 0.60, out: 0.0005 }, // Delicate pale deer eyelid highlight!
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.86;
        const du = Math.cos(a) * eyeR * rg.f;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, ez + dz);
        const nLoc = headNormLocal(side * ec, dy * 18.0, es + 0.25);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0085 * sc, 1.0, seedTag, rg.sub);
      }
    }
    const cLoc = headToLocal(ex + side * 0.0060 * ec, ey + 0.005, ez + 0.0060 * es + 0.003);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.6, 0.5, 0.6, 0.96, 0.98, 1.0, 1, 0, 0.0065 * sc, 1.0, seedTag, 0.99);
  }

  // B4) LARGE EXPRESSIVE CUPPED LEAF-SHAPED DEER EARS ANGLED ALERTLY OUTWARD & FORWARD! (10964, 10969, 10970, 10973!)
  const earLen = isFawn ? 0.185 : (isStag ? 0.185 : 0.205);
  const earMaxW = isFawn ? 0.068 : 0.072;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * 0.062, 0.056, -0.022];
    const eDir = normalize3(side * 0.80, 0.55, 0.24); // Alert listening posture!
    const eWid = normalize3(-side * 0.24, 0.05, 0.96);
    const eCup = normalize3(side * 0.50, -0.78, 0.36);
    for (let iu = 0; iu <= 24; ++iu) {
      const u = iu / 24;
      const env = u < 0.22 ? mix(0.42, 1.0, u / 0.22) : Math.sin(clamp((1.0 - (u - 0.22) / 0.78), 0.0, 1.0) * Math.PI * 0.5);
      const halfW = earMaxW * 0.5 * Math.max(0.08, env);
      for (let iv = 0; iv <= 12; ++iv) {
        const v = (iv / 12) * 2.0 - 1.0;
        const cupDepth = (1.0 - v * v) * 0.016 * Math.sin(u * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * cupDepth;
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * cupDepth;
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * cupDepth;

        for (const surf of [1, -1]) {
          // surf > 0 = soft cream-buff inner ear cup facing forward; surf < 0 = darker brown outer ear back w/ dark rim!
          const thk = surf * 0.004;
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(eCup[0] * surf, eCup[1] * surf, eCup[2] * surf);
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
          const rimDark = smoothstepJS(0.76, 0.98, Math.abs(v)) + smoothstepJS(0.84, 1.0, u);
          let col = surf > 0
            ? mixCol(COL_EAR_INNER, COL_RUMP_EDGE, clamp(rimDark * 0.85, 0.0, 1.0))
            : mixCol(COL_COAT_DORSAL, COL_RUMP_EDGE, clamp(rimDark * 0.70, 0.0, 1.0));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, 0.012 * sc, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // B5) ROYAL 12-POINT CROWN ANTLERS (STAG ONLY! Mounted directly onto head skull space so they move 1:1 with head!)
  if (isStag) {
    const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
      const hl = headToLocal(lx, ly, lz);
      return xf(hl[0], hl[1], hl[2]);
    };
    addRoyalAntlerRack(b, rng, [0.0, 0.025, -0.018], xfAntler, sc, seedTag, detailMul);
  }

  // =========================================================================
  // C. 4 TRUE ARTICULATED UNGULATE LEGS + GLOSSY BLACK CLOVEN HOOVES AT y = 0!
  //    * Front legs: muscular shoulder -> knee (y=0.44) -> slender cannon -> fetlock -> cloven hoof!
  //    * Hind legs: deep muscular thigh -> classic backward-angled hock (y=0.49) -> slender cannon -> hoof!
  // =========================================================================
  const legColor = (t: number, _ca: number, _sa: number, seg: number): { col: Vec3; sub: number; glyph: number } => {
    // Hoof at bottom segment (seg >= 3 and t > 0.90)
    if (seg >= 3 && t > 0.91) {
      return { col: COL_HOOF_BLACK, sub: 0.95, glyph: 0 };
    }
    const darkLower = smoothstepJS(0.32, 0.82, t);
    const upperCol = isStag ? COL_COAT_RUSSET : COL_COAT_WARM;
    const lowerCol = isStag ? COL_LEG_DARK : mixCol(COL_FACE_GREY, COL_LEG_DARK, 0.55);
    return {
      col: mixCol(upperCol, lowerCol, darkLower),
      sub: darkLower > 0.45 ? 0.44 : 0.24,
      glyph: 12,
    };
  };

  for (const side of [-1, 1]) {
    const fPart = side < 0 ? 2 : 3;
    const bPart = side < 0 ? 4 : 5;
    const strideOff = side < 0 ? 0.045 : -0.045; // Subtle natural standing poise (10964, 10969, 10973!)

    // FRONT LEG (partKind 2 = FL, 3 = FR)
    const fx0 = side * 0.155 * wMul;
    const frontPts: Vec3[] = [
      xf(fx0,        0.86,  0.44),                  // Shoulder socket inside brisket
      xf(fx0 * 0.92, 0.62,  0.42 + strideOff * 0.3),// Forearm
      xf(fx0 * 0.84, 0.43,  0.43 + strideOff * 0.6),// Carpal knee joint
      xf(fx0 * 0.80, 0.14,  0.41 + strideOff * 0.8),// Slender cannon -> fetlock
      xf(fx0 * 0.80, 0.00,  0.45 + strideOff),      // Glossy black cloven hoof at y = 0!
    ];
    addTaperedLimbTube(
      b, rng, frontPts,
      [0.090 * wMul * sc, 0.056 * wMul * sc, 0.035 * sc, 0.026 * sc, 0.030 * sc],
      [0.105 * sc,        0.068 * sc,        0.038 * sc, 0.028 * sc, 0.038 * sc],
      fPart, 0.0, 1.0, legColor, Math.round(17 * detailMul), 22, 0.018 * sc, seedTag, 0.0
    );

    // HIND LEG (partKind 4 = BL, 5 = BR) — Iconic Deep Muscular Thigh + Backward-Angled Hock (10964, 10969, 10973!)
    const bx0 = side * 0.160 * wMul;
    const backPts: Vec3[] = [
      xf(bx0,        0.92, -0.44),                  // Upper hip inside haunch
      xf(bx0 * 0.96, 0.68, -0.40 - strideOff * 0.2),// Stifle / muscular thigh
      xf(bx0 * 0.88, 0.49, -0.57 - strideOff * 0.5),// Iconic backward-angled hock joint!
      xf(bx0 * 0.82, 0.14, -0.50 - strideOff * 0.8),// Slender hind cannon -> fetlock
      xf(bx0 * 0.82, 0.00, -0.46 - strideOff),      // Glossy black cloven hoof at y = 0!
    ];
    addTaperedLimbTube(
      b, rng, backPts,
      [0.110 * wMul * sc, 0.072 * wMul * sc, 0.038 * sc, 0.027 * sc, 0.030 * sc],
      [0.145 * sc,        0.095 * sc,        0.046 * sc, 0.029 * sc, 0.038 * sc],
      bPart, 0.0, 1.0, legColor, Math.round(17 * detailMul), 22, 0.018 * sc, seedTag, 0.0
    );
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
    appendRedDeer(b, seed + 1, 'stag', -0.95, 0.0,  0.20,  0.35, false, 0.78, 0.00);
    appendRedDeer(b, seed + 2, 'hind',  0.65, 0.0, -0.45, -0.65, true,  0.74, 0.30);
    appendRedDeer(b, seed + 3, 'hind',  1.45, 0.0,  0.55, -1.25, false, 0.72, 0.60);
    appendRedDeer(b, seed + 4, 'fawn',  0.25, 0.0,  0.78, -0.30, false, 0.78, 0.90);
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

uniform float uWinterAmt;  // 0=rich reddish-brown Summer coat, 1=cool grey-brown Winter pelage!
uniform float uAutumnAmt;  // 1=deeper copper-brown + lush dark rutting mane!
uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform vec3 uNeckPivot;   // Exact shoulder-neck base pivot for smooth grazing bend
uniform vec3 uHeadPivot;   // Exact poll pivot for alert ear-forward gaze
uniform vec2 uLegPivotYZ;  // x=front leg Z pivot, y=back leg Z pivot (Y = uLegPivotY)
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

  // Authentic seasonal pelage transformation (10965, 10969 -> 10973.jpg!):
  //   Summer: vivid reddish-chestnut; Autumn: rich copper-umber; Winter: cool grey-brown pelage!
  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.1) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.92, luma * 0.84, luma * 0.74), albedo * vec3(0.72, 0.78, 0.84), 0.38);
    vec3 autumnCopper = albedo * vec3(0.92, 0.84, 0.78);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }

  if (uIsHerd > 0.5) {
    // Gentle living breathing across the entire Red Deer herd
    float breath = sin(uTime * 1.6 + animSeed * 6.28) * 0.0045 * activeM;
    pos.y += breath * smoothstep(0.35, 1.15, pos.y);
  } else {
    float breath = sin(uTime * 1.7) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.40, 1.25, pos.y);

    if (part > 0.5 && part < 1.5) {
      // Smooth continuous neck pitch (alert <-> grazing at ground level) + alert head yaw!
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
      // Articulated 4-leg gait pivoting cleanly around shoulder / hip sockets!
      bool isFront = (part < 3.5);
      float ang = (part < 2.5) ? uFrontLegL : ((part < 3.5) ? uFrontLegR : ((part < 4.5) ? uBackLegL : uBackLegR));
      vec3 lp = pos - vec3(0.0, uLegPivotY, isFront ? uLegPivotYZ.x : uLegPivotYZ.y);
      // Slight lower-limb knee/hock fold during airborne swing!
      float lowerFold = max(0.0, -ang) * 0.35 * rig * rig;
      lp = rotX(lp, ang * (0.45 + 0.55 * rig) + lowerFold);
      N = rotX(N, ang * (0.45 + 0.55 * rig));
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
  float spec = (isGloss * 1.40 + isBone * 0.24 + 0.08) * pow(ndh, mix(24.0, 115.0, isGloss));
  // Soft backlit velvety deer fur rim sheen!
  float furRim = (1.0 - isGloss) * fresnel * 0.24 * max(L.y + 0.4, 0.0);

  vec3 hemi = mix(vec3(0.11, 0.12, 0.09), uSkyCol * 0.48 + vec3(0.05, 0.06, 0.07), N.y * 0.5 + 0.5) * 0.64;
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
  float solidBoost = mix(1.26, 1.0, smoothstep(0.60, 2.20, dist));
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
  private camDist = 3.65;
  private camTarget: Vec3 = [0.0, 1.05, 0.10];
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
    const baseDist = isHerd ? 6.2 : (this.state.view === 'stag' ? 3.85 : 3.2 * sc);
    if (c === 'front') {
      this.camYaw = 0.14; this.camPitch = 0.08; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.15 * sc];
    } else if (c === 'side') {
      this.camYaw = 1.54; this.camPitch = 0.06; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.05 * sc];
    } else if (c === 'dorsal') {
      this.camYaw = 2.65; this.camPitch = 0.56; this.camDist = baseDist * 1.02;
      this.camTarget = [0.0, cy * 0.9, 0.0];
    } else if (c === 'portrait') {
      // Noble head & royal crown antlers macro portrait!
      this.camYaw = 0.55; this.camPitch = 0.08; this.camDist = (this.state.view === 'stag' ? 1.55 : 1.05 * sc);
      this.camTarget = isHerd ? [-0.65, 1.58, 0.90] : [0.0, (this.state.view === 'stag' ? 1.62 : 1.44 * sc), 0.92 * sc];
    } else {
      if (isHerd) {
        this.camYaw = 0.56; this.camPitch = 0.14; this.camDist = 6.2;
        this.camTarget = [0.20, 0.95, 0.15];
      } else {
        this.camYaw = 0.88; this.camPitch = 0.12; this.camDist = baseDist;
        this.camTarget = [0.0, cy, 0.08 * sc];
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
        // Stately alert watch: ears forward, calm head scan listening across the meadow!
        headYaw = Math.tanh(Math.sin(elapsed * 0.52) * 2.0) * 0.38;
        headPitch = Math.sin(elapsed * 0.78) * 0.06;
        neckPitch = Math.sin(elapsed * 0.45) * 0.04;
      } else if (this.state.behavior === 'graze') {
        // Smooth head-down meadow grazing & nibbling!
        neckPitch = 1.24 + Math.sin(elapsed * 2.4) * 0.05;
        headPitch = 0.28 + Math.sin(elapsed * 5.2) * 0.04;
        headYaw = Math.sin(elapsed * 0.85) * 0.14;
      } else {
        // Graceful bounding stride into forest cover (10972.jpg!)
        const ph = elapsed * 5.8;
        const s0 = Math.sin(ph);
        const c0 = Math.cos(ph);
        bodyOffset = [0.0, Math.max(0.0, s0) * 0.24 * sc, 0.0];
        bodyPitch = -c0 * 0.14;
        neckPitch = 0.22 + c0 * 0.08;
        fLegL = Math.sin(ph) * 0.58;
        fLegR = Math.sin(ph + 0.45) * 0.58;
        bLegL = Math.sin(ph + Math.PI) * 0.62;
        bLegR = Math.sin(ph + Math.PI + 0.45) * 0.62;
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
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), 0.0, 1.00 * sc, 0.52 * sc);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), 0.0, 1.50 * sc, 0.84 * sc);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'), 0.44 * sc, -0.44 * sc);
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
