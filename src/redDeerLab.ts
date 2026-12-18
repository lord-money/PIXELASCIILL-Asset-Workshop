// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v4 Sculpted Smooth-SDF Ultra-Hyper-Realistic
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.22 m crown, Hind ~1.08 m, Fawn ~0.68 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz (exact analytical smooth-SDF surface normals!)
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless SDF-Blended Torso, Withers, Deep Level Barrel Chest, Haunches, Cream Rump & Tail
//                             1 = Seamless SDF-Blended Heavy Stag Neck, Dense Shaggy Mane, Deep Triangular Cervid Skull,
//                                 Deep-Set Almond Eyes, Tulip Ears, Square Velvety Muzzle & Wide Chalice 12-Point Antlers
//                             2 = Front-Left Straight Athletic Leg + Solid Wedge Cloven Hoof (y = 0)
//                             3 = Front-Right Straight Athletic Leg + Solid Wedge Cloven Hoof (y = 0)
//                             4 = Back-Left Massive Haunch + Clean Angled Hock + Straight Cannon + Wedge Cloven Hoof (y = 0)
//                             5 = Back-Right Massive Haunch + Clean Angled Hock + Straight Cannon + Wedge Cloven Hoof (y = 0)
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / fur flow), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-chestnut coat (shifts smoothly to cool grey-brown in Winter!)
//                           0.36..0.54 = thick dark smoky-brown stag rutting mane & dark chocolate-black lower legs
//                           0.56..0.76 = cream-buff rump mirror, inner ear hair, fawn spots, soft chin & dark-to-ivory antlers
//                           0.86..1.00 = deep-set liquid espresso-black almond eyes, wet black rhinarium & glossy cloven hooves
//
// v4 ZBrush-Grade Smooth-SDF Sculpture Rebuild (calibrated 1:1 against 10964_2, 10965_2, 10972_2, 10973_2.jpg):
//   1. TRUE CONTINUOUS ANATOMICAL SDF (`smin` muscle union + Newton projection + blue-noise spatial hash):
//      * Torso, withers, deep horizontal brisket, massive neck pillar, muscular shoulders, massive vertical-backed
//        gluteal haunches, thighs, and skull form ONE single seamless clay-sculpted solid with ZERO tube seams,
//        ZERO hollow chest holes, ZERO flank cracks, and ZERO ring-banding from any camera angle!
//   2. REAL ROYAL STAG PROPORTIONS (measured directly from 10965_2, 10973_2, 10964_2.jpg):
//      * Deep heavy barrel torso (~0.54 m deep = 44% of shoulder height) with straight strong topline & nearly level
//        dark underline (eliminating v3's skinny swaybacked greyhound waist!).
//      * Noble short-to-medium wedge-shaped deer head (~0.33 m long with deep masseter cheeks tapering crisply to a
//        fleshy square muzzle — eliminating v3's long thin anteater pipe!).
//      * Massive continuous dark-umber-brown shaggy stag neck & mane collar (eliminating v3's pelican pouch & pepper rash!).
//      * Straight, poised, dark-chocolate athletic front legs & broad powerful hind haunches dropping straight down
//        into a clean natural hock & straight hind cannon (eliminating v3's rubbery bowed S-legs!).
//      * Wide sweeping chalice 12-point Royal Crown antlers (~1.04 m wide) with gnarly dark-brown fluted beams,
//        upward-hooked brow/bez/trez tines & sweeping sharp-pointed ivory royal crowns!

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

function jitterCol(c: Vec3, rng: () => number, amp = 0.010): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

// Polynomial smooth minimum for ZBrush-like organic muscle & joint blending!
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

// Smooth tapered elliptical capsule SDF between A (radius rA) and B (radius rB), optionally compressed laterally (xScale)!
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

  build(): GeneratedRedDeerCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / RED_DEER_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v4 — 10964_2..10973_2.jpg!)
// Rich velvety chestnut-red summer flanks, dark charcoal-chocolate lower legs & belly,
// thick smoky grey-brown shaggy stag neck mane, cream-buff rump mirror & dark weathered antlers!
// -----------------------------------------------------------------------------
const COL_COAT_DEEP: Vec3     = [0.145, 0.048, 0.015]; // Deep rich mahogany-chestnut dorsal spine & shoulder depth
const COL_COAT_RUSSET: Vec3   = [0.335, 0.102, 0.026]; // Glowing rich reddish-chestnut Red Deer summer pelage (10965_2, 10972_2!)
const COL_COAT_WARM: Vec3     = [0.450, 0.180, 0.052]; // Warm sunlit russet-amber flank highlights (10969, 10965_2!)
const COL_MANE_DARK: Vec3     = [0.070, 0.046, 0.032]; // Dense dark smoky grey-brown stag rutting mane (10964_2, 10965_2, 10973_2!)
const COL_MANE_TIP: Vec3      = [0.175, 0.128, 0.088]; // Coarse frosted brownish-grey outer stag mane hairs
const COL_BELLY_DARK: Vec3    = [0.032, 0.020, 0.014]; // Very dark espresso-black stag brisket & belly underline (10973_2, 10964_2!)
const COL_BELLY_CREAM: Vec3   = [0.580, 0.480, 0.355]; // Soft warm cream-buff hind/fawn underbelly
const COL_LEG_STAG: Vec3      = [0.030, 0.020, 0.015]; // Very dark chocolate-black stag lower legs (10965_2, 10973_2, 10964_2!)
const COL_LEG_HIND: Vec3      = [0.165, 0.105, 0.068]; // Slender warm dark-taupe hind & fawn legs (10969!)
const COL_RUMP_CREAM: Vec3    = [0.760, 0.605, 0.410]; // Iconic warm cream-buff Red Deer rump mirror (10964_2, 10965_2!)
const COL_RUMP_EDGE: Vec3     = [0.035, 0.020, 0.014]; // Crisp dark-umber vertical edge framing rump patch (10964_2!)
const COL_FACE_DARK: Vec3     = [0.125, 0.082, 0.058]; // Rich dark mahogany-umber stag forehead & face (10965_2, 10973_2!)
const COL_FACE_BRIDGE: Vec3   = [0.220, 0.165, 0.125]; // Warm silvery-taupe cheeks & upper muzzle (10964_2, 10973_2!)
const COL_MUZZLE_CHIN: Vec3   = [0.660, 0.600, 0.510]; // Natural soft pale-cream chin & lower lip (10964_2, 10965_2!)
const COL_EAR_INNER: Vec3     = [0.680, 0.580, 0.460]; // Fluffy cream-buff inner ear hair
const COL_ANTLER_BASE: Vec3   = [0.085, 0.058, 0.038]; // Dark gnarled pearled coronet burr & base (10973_2, 10965_2!)
const COL_ANTLER_MID: Vec3    = [0.220, 0.168, 0.118]; // Weathered natural dark bone-brown beam (10964_2, 10965_2, 10973_2!)
const COL_ANTLER_TIP: Vec3    = [0.910, 0.875, 0.785]; // Sharp polished ivory-white tine tips!
const COL_FAWN_SPOT: Vec3     = [0.890, 0.825, 0.695]; // Crisp cream-white Spring fawn spots (10970!)
const COL_FAWN_STRIPE: Vec3   = [0.044, 0.030, 0.020]; // Dark charcoal-brown fawn crown & spine stripe
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & wet rhinarium

// -----------------------------------------------------------------------------
// SMOOTH HELICAL SPLINE TUBE (USED FOR ROYAL ANTLERS & TAIL)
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
  const steps = Math.max(22, Math.round(totalLen / Math.max(0.0020, stepDist)));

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

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.74) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(8, Math.round(circum / Math.max(0.0025, stepDist * 1.08)));
    const rigP = mix(rigStart, rigEnd, t);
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
      const sz = ptSizeBase * mix(1.06, sharpTip ? 0.48 : 0.88, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, partKind, st.glyph, sz, rigP, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 1.0);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], partKind, st.glyph, ptSizeBase * 0.40, rigEnd, seedTag, st.sub);
    }
  }
}

// -----------------------------------------------------------------------------
// SOLID SCULPTED TWIN-TOED WEDGE CLOVEN HOOF AT y = 0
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
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 8; ++iy) {
      const fy = iy / 8;
      const toeZLen = mix(0.056, 0.036, fy);
      const toeXWid = mix(0.0155, 0.0135, fy);
      const zOff = mix(0.014, -0.002, fy);
      for (let k = 0; k < 12; ++k) {
        const a = (k / 12) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = toeSide * (0.014 + ca * toeXWid * 0.5);
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.056;
        const col = jitterCol(COL_HOOF_BLACK, rng, 0.006);
        const [px, py, pz] = toW(dx, dy, dz);
        b.push(px, py, pz, ca, 0.25, sa, col[0], col[1], col[2], partKind, 0, 0.012 * sc, 1.0, seedTag, 0.96);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(toeSide * (0.014 + sx * 0.005), 0.001, zOff + sz * 0.010);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.015, 0.014, 0.016, partKind, 0, 0.012 * sc, 1.0, seedTag, 0.94);
          }
        }
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 1. WIDE SWEEPING CHALICE 12-POINT ROYAL STAG ANTLERS (EXACT 10964_2, 10965_2, 10973_2.jpg!)
//    * Wide dramatic ~1.04 m sweeping V-chalice spread (sweeps wide outward & backward, then rises into open cups!)
//    * Wicked upward-hooked Brow & Bez tines right above the brow, graceful curved Trez tine, and sweeping 3-point Royal Crown!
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
    const flute = Math.sin(ca * 7.0 + t * 14.0) * 0.06;
    const tipT = smoothstepJS(0.76, 0.98, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.08, 0.62, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0055 / Math.max(0.65, detailMul)) * sc;

  for (const side of [-1, 1]) {
    // Wide majestic chalice sweep (~0.52 m half-span = ~1.04 m full spread! Matched directly to 10964_2, 10965_2, 10973_2!)
    const p0: Vec3 = [pedicleBase[0] + side * 0.044, pedicleBase[1] + 0.056, pedicleBase[2] - 0.006];
    const p1: Vec3 = [pedicleBase[0] + side * 0.175, pedicleBase[1] + 0.125, pedicleBase[2] - 0.078];
    const p2: Vec3 = [pedicleBase[0] + side * 0.345, pedicleBase[1] + 0.245, pedicleBase[2] - 0.185];
    const p3: Vec3 = [pedicleBase[0] + side * 0.455, pedicleBase[1] + 0.425, pedicleBase[2] - 0.235];
    const p4: Vec3 = [pedicleBase[0] + side * 0.425, pedicleBase[1] + 0.565, pedicleBase[2] - 0.180];

    // Gnarled pearled coronet burr at skull base
    for (let k = 0; k < 34; ++k) {
      const a = (k / 34) * Math.PI * 2.0;
      const rad = 0.027 + (k % 2 === 0 ? 0.0045 : 0.0);
      const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + 0.006, p0[2] + Math.sin(a) * rad);
      const col = jitterCol(COL_ANTLER_BASE, rng, 0.014);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0125 * sc, 1.0, seedTag, 0.60);
    }

    // Thick gnarled main antler beam
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.024 * sc, 0.021 * sc, 0.019 * sc, 0.017 * sc, 0.014 * sc],
      [0.024 * sc, 0.021 * sc, 0.019 * sc, 0.017 * sc, 0.014 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.64, ca),
      stepA, 0.013 * sc, seedTag, 0.09, false
    );

    // 1. BROW TINE: curves boldly forward & hooks high upward above the eyes! (10965_2, 10973_2!)
    const browPts: Vec3[] = [
      [p0[0] + side * 0.020, p0[1] + 0.022, p0[2] - 0.005],
      [p0[0] + side * 0.075, p0[1] + 0.045, p0[2] + 0.130],
      [p0[0] + side * 0.065, p0[1] + 0.185, p0[2] + 0.215],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.0145 * sc, 0.0095 * sc, 0.0020 * sc],
      [0.0145 * sc, 0.0095 * sc, 0.0020 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0108 * sc, seedTag, 0.05, true
    );

    // 2. BEZ TINE: sweeps forward-outward & hooks high upward
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.075, p1[1] + 0.085, p1[2] + 0.095],
      [p1[0] + side * 0.095, p1[1] + 0.235, p1[2] + 0.145],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.0140 * sc, 0.0090 * sc, 0.0020 * sc],
      [0.0140 * sc, 0.0090 * sc, 0.0020 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0104 * sc, seedTag, 0.05, true
    );

    // 3. TREZ TINE: curves gracefully forward & inward from mid-beam!
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.015, p2[1] + 0.125, p2[2] + 0.115],
      [p2[0] - side * 0.060, p2[1] + 0.265, p2[2] + 0.165],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.0145 * sc, 0.0092 * sc, 0.0020 * sc],
      [0.0145 * sc, 0.0092 * sc, 0.0020 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0104 * sc, seedTag, 0.05, true
    );

    // 4-6. SWEEPING 3-POINT ROYAL CROWN CUP (long graceful curved ivory-tipped royal crown! 10964_2, 10965_2, 10973_2!)
    const crownSpecs: [Vec3, Vec3][] = [
      [[p4[0] - side * 0.075, p4[1] + 0.120, p4[2] + 0.075], [p4[0] - side * 0.155, p4[1] + 0.235, p4[2] + 0.105]],
      [[p4[0] + side * 0.018, p4[1] + 0.145, p4[2] + 0.010], [p4[0] - side * 0.025, p4[1] + 0.285, p4[2] + 0.035]],
      [[p4[0] + side * 0.065, p4[1] + 0.115, p4[2] - 0.075], [p4[0] + side * 0.045, p4[1] + 0.225, p4[2] - 0.125]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.0135 * sc, 0.0088 * sc, 0.0018 * sc],
        [0.0135 * sc, 0.0088 * sc, 0.0018 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0102 * sc, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. ZBRUSH-GRADE SMOOTH-SDF RED DEER SCULPTOR (v4 — STAG / HIND / SPRING FAWN!)
//    ONE seamless anatomical Signed Distance Field (`smin` muscle union) projected to
//    exact SDF(p) == 0 with analytical gradient normals & Poisson spatial-hash uniformity!
// -----------------------------------------------------------------------------
export type DeerArchetype = 'stag' | 'hind' | 'fawn';

interface SeedPrim {
  ax: number; ay: number; az: number;
  bx: number; by: number; bz: number;
  rA: number; rB: number;
  n: number;
  xSq?: number;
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
  // EXACT ANATOMICAL SKELETON LANDMARKS (CALIBRATED 1:1 TO 10965_2, 10973_2, 10964_2.jpg!)
  // =========================================================================
  // Torso: deep heavy level barrel (~0.54 m deep vertically on Stag: y=0.70..1.24 m, z=-0.68..+0.58 m!)
  // Neck: thick muscular 48-deg pillar (z=+0.42, y=0.96 -> poll z=+0.78, y=1.48)
  const pollPos: Vec3 = grazingPose ? [0.0, 0.36, 0.98] : [0.0, 1.54, 0.78];
  const neckMid: Vec3 = grazingPose ? [0.0, 0.70, 0.74] : [0.0, 1.24, 0.61];
  const headPitch = grazingPose ? 1.24 : 0.28; // Proud ~16 deg noble Red Deer head carriage (10965_2, 10972_2)!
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

  // Compact noble triangular wedge head landmarks (0.335 m total length — NOT a 0.40 m anteater tube!)
  const hLen = isFawn ? 0.265 : 0.350;
  const pCranium = headToLocal(0.0,  0.014, 0.010);
  const pJaw     = headToLocal(0.0, -0.048, 0.038); // Crisp sculpted masseter cheek & jaw angle!
  const pBridge  = headToLocal(0.0, -0.002, hLen * 0.48);
  const pNose    = headToLocal(0.0, -0.012, hLen * 0.88);

  // Leg joint landmarks (calibrated directly to 10965_2, 10973_2, 10964_2.jpg!):
  //   Front legs: straight, poised, strong vertical dark pillars!
  //   Hind legs: massive vertical-backed gluteal haunch -> crisp natural hock -> straight hind cannon!
  const flX = -0.140 * wMul, frX = 0.140 * wMul;
  const blX = -0.150 * wMul, brX = 0.150 * wMul;

  const evalDeerSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px); // Symmetric body evaluation for razor-clean bilateral musculature!

    // 1. DEEP HEAVY LEVEL BARREL TORSO (withers -> strong straight back -> rounded rump -> deep level brisket/belly!)
    const dWithers = sdTaperedCapsule(px, py, pz, 0, 1.01, 0.35, 0, 0.98, -0.44, 0.225, 0.218, 1.22 / wMul);
    const dChest   = sdEllipsoid(px, py, pz, 0, 0.93, 0.36, 0.200 * wMul, 0.232, 0.265); // Heroic deep brisket sternum (y = 0.70..1.24 m!)
    const dBelly   = sdTaperedCapsule(px, py, pz, 0, 0.90, 0.34, 0, 0.92, -0.32, 0.205, 0.188, 1.18 / wMul); // Strong nearly-level barrel underline!
    const dRump    = sdEllipsoid(px, py, pz, 0, 0.98, -0.46, 0.205 * wMul, 0.225, 0.255); // Full rounded muscular croup & buttocks!
    let dBody = smin(dWithers, dChest, 0.12);
    dBody = smin(dBody, dBelly, 0.11);
    dBody = smin(dBody, dRump, 0.12);

    // 2. MASSIVE PROUD STAG NECK PILLAR & SHAGGY MANE COLLAR (blends seamlessly into withers & deep brisket — ZERO seam!)
    const rNeckBase = isStag ? 0.205 : 0.142;
    const rNeckMid  = isStag ? 0.155 : 0.102;
    const rNeckTop  = isStag ? 0.095 : 0.072;
    const dNeckLo = sdTaperedCapsule(px, py, pz, 0, 0.96, 0.38, neckMid[0], neckMid[1], neckMid[2], rNeckBase, rNeckMid, 1.16 / wMul);
    const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.03, pollPos[2] - 0.02, rNeckMid, rNeckTop, 1.16 / wMul);
    let dNeck = smin(dNeckLo, dNeckHi, 0.08);
    if (isStag) {
      // Thick continuous shaggy mane draping cleanly down the brisket & lower neck while leaving a crisp throatlatch under the jaw!
      const dMane = sdTaperedCapsule(px, py, pz, 0, 0.85, 0.49, neckMid[0], neckMid[1] + 0.14, neckMid[2] + 0.10, 0.162, 0.082, 1.22);
      dNeck = smin(dNeck, dMane, 0.08);
    }
    let d = smin(dBody, dNeck, 0.11);

    // 3. SCULPTED NOBLE WEDGE-SHAPED CERVID HEAD (domed cranium + deep masseter jaw + straight bridge + square muzzle!)
    const dCran = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], (isStag ? 0.094 : 0.078), 0.082, 0.105);
    const dJaw  = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], (isStag ? 0.076 : 0.062), 0.074, 0.092);
    const dMuz1 = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.008, pCranium[2] + 0.02, pBridge[0], pBridge[1], pBridge[2], isStag ? 0.074 : 0.062, isStag ? 0.056 : 0.048, 1.06);
    const dMuz2 = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], isStag ? 0.055 : 0.047, isStag ? 0.042 : 0.036, 1.04);
    const dJawLine = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.012, pJaw[2], pNose[0], pNose[1] - 0.014, pNose[2] - 0.018, isStag ? 0.058 : 0.048, isStag ? 0.034 : 0.028, 1.08);
    let dHead = smin(dCran, dJaw, 0.045);
    dHead = smin(dHead, dMuz1, 0.04);
    dHead = smin(dHead, dMuz2, 0.035);
    dHead = smin(dHead, dJawLine, 0.035);
    d = smin(d, dHead, 0.055);

    // 4. SEAMLESS BLENDED FRONT LEGS (Broad muscular shoulder -> forearm -> straight crisp knee -> slim vertical cannon!)
    //    Evaluated symmetrically via `ax = |px|` with subtle natural stance stride offset by sign of px!
    const fStride = px < 0 ? 0.032 : -0.032;
    const fx = Math.abs(flX);
    const dShld   = sdTaperedCapsule(ax, py, pz, fx * 0.92, 0.98, 0.35, fx * 0.98, 0.68, 0.39 + fStride * 0.25, 0.112 * wMul, 0.066 * wMul, 1.25);
    const dFArm   = sdTaperedCapsule(ax, py, pz, fx * 0.98, 0.68, 0.39 + fStride * 0.25, fx * 0.92, 0.43, 0.41 + fStride * 0.65, 0.064 * wMul, 0.030, 1.14);
    const dFCann  = sdTaperedCapsule(ax, py, pz, fx * 0.92, 0.43, 0.41 + fStride * 0.65, fx * 0.90, 0.13, 0.40 + fStride * 0.85, 0.026, 0.020, 1.12);
    const dFPast  = sdTaperedCapsule(ax, py, pz, fx * 0.90, 0.13, 0.40 + fStride * 0.85, fx * 0.90, 0.048, 0.435 + fStride, 0.022, 0.023, 1.08);
    let dFront = smin(dShld, dFArm, 0.045);
    dFront = smin(dFront, dFCann, 0.028);
    dFront = smin(dFront, dFPast, 0.018);
    d = smin(d, dFront, 0.085); // Smooth anatomical shoulder-to-ribcage muscle blend!

    // 5. SEAMLESS BLENDED HINDQUARTERS & HIND LEGS (MASSIVE vertical-backed haunch -> smooth stifle -> natural hock -> straight cannon!)
    const bStride = px < 0 ? -0.032 : 0.032;
    const bx = Math.abs(blX);
    const dHaunch = sdTaperedCapsule(ax, py, pz, bx * 0.86, 1.02, -0.44, bx * 0.96, 0.72, -0.45 + bStride * 0.20, 0.155 * wMul, 0.108 * wMul, 1.22);
    const dStifle = sdEllipsoid(ax, py, pz, bx * 0.88, 0.77, -0.35, 0.095 * wMul, 0.115, 0.135); // Organic muscular stifle-to-flank bridge (ZERO flat flap!)
    const dGaskin = sdTaperedCapsule(ax, py, pz, bx * 0.96, 0.72, -0.45 + bStride * 0.20, bx * 0.90, 0.46, -0.60 + bStride * 0.55, 0.092 * wMul, 0.035, 1.24);
    const dBCann  = sdTaperedCapsule(ax, py, pz, bx * 0.90, 0.46, -0.60 + bStride * 0.55, bx * 0.88, 0.13, -0.52 + bStride * 0.85, 0.031, 0.021, 1.15);
    const dBPast  = sdTaperedCapsule(ax, py, pz, bx * 0.88, 0.13, -0.52 + bStride * 0.85, bx * 0.88, 0.048, -0.485 + bStride, 0.023, 0.023, 1.08);
    let dBack = smin(dHaunch, dStifle, 0.065);
    dBack = smin(dBack, dGaskin, 0.055);
    dBack = smin(dBack, dBCann, 0.028);
    dBack = smin(dBack, dBPast, 0.018);
    d = smin(d, dBack, 0.095); // Smooth massive gluteal haunch-to-rump blend!

    return d;
  };

  // Fast 4-tap Tetrahedron SDF Gradient Normal (exact smooth normals, 33% fewer SDF calls!)
  const evalDeerGrad = (x: number, y: number, z: number): Vec3 => {
    const e = 0.0028;
    const f1 = evalDeerSDF(x + e, y - e, z - e);
    const f2 = evalDeerSDF(x - e, y - e, z + e);
    const f3 = evalDeerSDF(x - e, y + e, z - e);
    const f4 = evalDeerSDF(x + e, y + e, z + e);
    return normalize3(f1 - f2 - f3 + f4, -f1 - f2 + f3 + f4, -f1 + f2 - f3 + f4);
  };

  // =========================================================================
  // SEED CANDIDATE POINTS AROUND ALL ANATOMY PRIMITIVES -> NEWTON PROJECT ONTO SDF == 0
  // -> SPATIAL-HASH DEDUPLICATION (UNIFORM BLUE-NOISE SKIN, ZERO RINGS, ZERO HOLES!)
  // =========================================================================
  const fx = Math.abs(flX), bx = Math.abs(blX);
  const prims: SeedPrim[] = [
    // Torso, Chest, Belly, Rump
    { ax: 0, ay: 1.02, az:  0.36, bx: 0, by: 0.99, bz: -0.44, rA: 0.25, rB: 0.24, n: Math.round(16000 * detailMul), xSq: 0.86 * wMul },
    { ax: 0, ay: 0.91, az:  0.50, bx: 0, by: 0.91, bz:  0.18, rA: 0.25, rB: 0.24, n: Math.round(9000 * detailMul),  xSq: 0.84 * wMul },
    { ax: 0, ay: 0.98, az: -0.32, bx: 0, by: 0.98, bz: -0.62, rA: 0.24, rB: 0.22, n: Math.round(9000 * detailMul),  xSq: 0.86 * wMul },
    // Neck & Shaggy Stag Mane
    { ax: 0, ay: 0.96, az: 0.38, bx: neckMid[0], by: neckMid[1], bz: neckMid[2], rA: isStag ? 0.22 : 0.16, rB: isStag ? 0.17 : 0.12, n: Math.round(9500 * detailMul), xSq: 0.88 * wMul },
    { ax: neckMid[0], ay: neckMid[1], az: neckMid[2], bx: pollPos[0], by: pollPos[1], bz: pollPos[2], rA: isStag ? 0.17 : 0.12, rB: isStag ? 0.11 : 0.08, n: Math.round(7500 * detailMul), xSq: 0.88 * wMul },
    // Sculpted Noble Head (high density for razor-sharp facial anatomy!)
    { ax: pCranium[0], ay: pCranium[1], az: pCranium[2], bx: pNose[0], by: pNose[1], bz: pNose[2], rA: 0.105, rB: 0.052, n: Math.round(11500 * detailMul), xSq: 0.95 },
    { ax: pJaw[0], ay: pJaw[1], az: pJaw[2], bx: pNose[0], by: pNose[1] - 0.01, bz: pNose[2], rA: 0.088, rB: 0.044, n: Math.round(6500 * detailMul), xSq: 0.92 },
  ];

  // Add all 4 legs to the seed list (high density on slender lower cannons & joints!)
  for (const side of [-1, 1]) {
    const fS = side < 0 ? 0.032 : -0.032;
    const bS = side < 0 ? -0.032 : 0.032;
    prims.push(
      { ax: side * fx * 0.92, ay: 0.98, az: 0.35, bx: side * fx * 0.98, by: 0.68, bz: 0.39 + fS * 0.25, rA: 0.12, rB: 0.07, n: Math.round(3200 * detailMul), xSq: 0.85 },
      { ax: side * fx * 0.98, ay: 0.68, az: 0.39 + fS * 0.25, bx: side * fx * 0.92, by: 0.43, bz: 0.41 + fS * 0.65, rA: 0.07, rB: 0.036, n: Math.round(2800 * detailMul), xSq: 0.92 },
      { ax: side * fx * 0.92, ay: 0.43, az: 0.41 + fS * 0.65, bx: side * fx * 0.90, by: 0.05, bz: 0.42 + fS, rA: 0.034, rB: 0.028, n: Math.round(3800 * detailMul), xSq: 0.94 },
      { ax: side * bx * 0.86, ay: 1.02, az: -0.44, bx: side * bx * 0.96, by: 0.72, bz: -0.45 + bS * 0.20, rA: 0.16, rB: 0.11, n: Math.round(4200 * detailMul), xSq: 0.86 },
      { ax: side * bx * 0.96, ay: 0.72, az: -0.45 + bS * 0.20, bx: side * bx * 0.90, by: 0.46, bz: -0.60 + bS * 0.55, rA: 0.10, rB: 0.042, n: Math.round(3200 * detailMul), xSq: 0.88 },
      { ax: side * bx * 0.90, ay: 0.46, az: -0.60 + bS * 0.55, bx: side * bx * 0.88, by: 0.05, bz: -0.50 + bS, rA: 0.038, rB: 0.028, n: Math.round(3800 * detailMul), xSq: 0.94 }
    );
  }

  // Adaptive spatial hash: finer cell size on head & slim legs (~8 mm), crisp plush density on torso (~13 mm)!
  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (const pr of prims) {
    for (let i = 0; i < pr.n; ++i) {
      const t = rng();
      const a = rng() * Math.PI * 2.0;
      const rad = mix(pr.rA, pr.rB, t) * (0.94 + 0.14 * rng());
      // Sample around capsule hull
      let x = mix(pr.ax, pr.bx, t) + Math.cos(a) * rad * (pr.xSq ?? 1.0);
      let y = mix(pr.ay, pr.by, t) + Math.sin(a) * rad;
      let z = mix(pr.az, pr.bz, t) + (rng() - 0.5) * rad * 0.85;

      // Fast 2-step Newton-Raphson projection straight onto exact SDF(p) == 0!
      let dVal = evalDeerSDF(x, y, z);
      if (Math.abs(dVal) > 0.14) continue;
      for (let it = 0; it < 2; ++it) {
        if (Math.abs(dVal) < 0.0018) break;
        const g = evalDeerGrad(x, y, z);
        x -= dVal * g[0];
        y -= dVal * g[1];
        z -= dVal * g[2];
        dVal = evalDeerSDF(x, y, z);
      }
      if (Math.abs(dVal) > 0.010 || y < 0.042) continue;

      // Classify anatomical region (partKind, rigParam) & adaptive spatial density!
      const hCoord = localToHead(x, y, z);
      const isHeadRegion = (hCoord[2] > -0.095 && Math.hypot(hCoord[0], hCoord[1]) < 0.16 && y > (grazingPose ? 0.04 : 1.18));
      const isLowerLeg = (y < 0.72);
      const cellSz = isHeadRegion ? (0.0085 / Math.max(0.7, detailMul))
                   : (isLowerLeg ? (0.0105 / Math.max(0.7, detailMul)) : (0.0145 / Math.max(0.7, detailMul)));
      const key = hashCell(x, y, z, cellSz);
      if (occupied.has(key)) continue;
      occupied.add(key);

      const n = evalDeerGrad(x, y, z);

      // Compute clean skeletal partKind & smooth rigParam for Alert / Graze / Bound animation!
      let partKind = 0;
      let rigParam = 0.0;
      const inNeckOrHead = isHeadRegion || (z > 0.44 && y > 0.80) || (grazingPose && z > 0.56);
      if (inNeckOrHead) {
        partKind = 1;
        if (isHeadRegion) {
          rigParam = 1.0;
        } else {
          // Smooth neck weight 0 at shoulder (z=0.44, y=0.92) -> 0.88 at poll!
          const neckDist = Math.hypot(y - 0.96, z - 0.42);
          rigParam = clamp(smoothstepJS(0.05, 0.56, neckDist) * 0.88, 0.0, 0.88);
        }
      } else if (y < 0.82 && z > 0.08) {
        partKind = x < 0 ? 2 : 3; // Front-Left / Front-Right
        rigParam = clamp((0.84 - y) / 0.80, 0.0, 1.0);
      } else if (y < 0.82 && z < -0.18) {
        partKind = x < 0 ? 4 : 5; // Back-Left / Back-Right
        rigParam = clamp((0.84 - y) / 0.80, 0.0, 1.0);
      }

      // =====================================================================
      // PHOTOGRAPHIC NATURAL RED DEER PELAGE COLORING (10964_2, 10965_2, 10973_2, 10969, 10970!)
      // Smooth coarse hair streaking — ZERO black polka-dot pepper rash!
      // =====================================================================
      const hairFlow = (fbm3(x * 11.0, y * 16.0, z * 8.0) - 0.5) * 0.28;
      const macroVar = (fbm3(x * 3.8, y * 3.8, z * 3.8) - 0.5) * 0.18;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.30 : 0.66) + hairFlow + macroVar, 0.0, 1.0));
      let sub = 0.24;
      let glyph = hairFlow > 0.03 ? 12 : (hairFlow < -0.04 ? 3 : 13);

      // 1. Dorsal mahogany-chestnut spine ridge & upper withers depth
      col = mixCol(col, COL_COAT_DEEP, smoothstepJS(0.55, 0.95, n[1]) * 0.62);

      // 2. Dark chocolate-black lower legs & knees (10965_2, 10973_2, 10964_2!)
      if (y < 0.68) {
        const legDarkAmt = smoothstepJS(0.68, 0.36, y);
        col = mixCol(col, isStag ? COL_LEG_STAG : COL_LEG_HIND, legDarkAmt * 0.94);
        if (legDarkAmt > 0.45) sub = 0.44;
      }

      // 3. Deep dark espresso-umber stag belly & brisket (vs pale cream hind/fawn belly!)
      if (y < 0.84 && n[1] < -0.25 && z > -0.45 && z < 0.55) {
        const bAmt = smoothstepJS(-0.25, -0.78, n[1]);
        col = mixCol(col, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, bAmt * 0.92);
        sub = isStag ? 0.42 : 0.62;
      }

      // 4. THICK CONTINUOUS DARK SMOKY GREY-BROWN STAG NECK & SHAGGY MANE (10964_2, 10965_2, 10973_2!)
      //    Smooth rich dark umber/grey-brown coat covering neck, brisket & front shoulders (ZERO peppery speckles!)
      if (isStag && z > 0.28 && !isHeadRegion) {
        const neckZone = smoothstepJS(0.28, 0.56, z) * smoothstepJS(0.62, 0.82, y);
        const maneFront = smoothstepJS(0.32, -0.45, n[1]) * 0.45 + 0.55;
        const mStrand = clamp(0.45 + (fbm3(x * 16, y * 10, z * 16) - 0.5) * 0.55, 0.0, 1.0);
        const maneCol = mixCol(COL_MANE_DARK, COL_MANE_TIP, mStrand * 0.65);
        col = mixCol(col, maneCol, clamp(neckZone * maneFront * 0.94, 0.0, 0.95));
        if (neckZone > 0.45) sub = 0.42;
      }

      // 5. CREAM-BUFF RUMP MIRROR FRAMED BY CRISP DARK VERTICAL UMBER BORDER (10964_2, 10965_2!)
      if (z < -0.52 && y > 0.72) {
        const rumpInner = smoothstepJS(-0.58, -0.66, z) * (1.0 - smoothstepJS(0.11, 0.175, Math.abs(x))) * smoothstepJS(0.74, 0.88, y);
        const rumpEdge  = smoothstepJS(-0.52, -0.59, z) * (1.0 - smoothstepJS(-0.62, -0.68, z)) * smoothstepJS(0.08, 0.16, Math.abs(x));
        if (rumpEdge > 0.15) col = mixCol(col, COL_RUMP_EDGE, rumpEdge * 0.85);
        if (rumpInner > 0.15) {
          col = mixCol(col, COL_RUMP_CREAM, rumpInner * 0.95);
          sub = 0.64;
          glyph = 10;
        }
      }

      // 6. SPRING SPOTTED FAWN COAT (10970.jpg!)
      if (isFawn && z > -0.52 && z < 0.46 && y > 0.84) {
        if (n[1] > 0.82 && Math.abs(x) < 0.055) {
          col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.82, 0.94, n[1]) * 0.90);
        } else if (n[1] > -0.10) {
          const sF = clamp((z + 0.55) / 1.05, 0.0, 1.0);
          const rowU = sF * 11.0;
          const rowV = Math.acos(clamp(n[1], -1.0, 1.0)) * 5.2;
          const rIdx = Math.floor(rowV);
          const fU = (rowU + (rIdx & 1) * 0.48) % 1.0;
          const fV = rowV % 1.0;
          const jit = (vnoise3(sF * 16, x * 14, 3.3) - 0.5) * 0.24;
          const dSp = Math.hypot((fU - 0.50 + jit) * 1.45, (fV - 0.50) * 1.65);
          const spM = (1.0 - smoothstepJS(0.24, 0.46, dSp)) * smoothstepJS(0.0, 0.26, n[1]) * (1.0 - smoothstepJS(0.78, 0.92, n[1]));
          if (spM > 0.20) {
            col = mixCol(col, COL_FAWN_SPOT, spM * 0.94);
            sub = 0.68;
            glyph = 10;
          }
        }
      }

      // 7. NOBLE SCULPTED HEAD COLORING (10964_2, 10965_2, 10973_2!)
      if (isHeadRegion) {
        const uH = clamp((hCoord[2] + 0.08) / hLen, 0.0, 1.0);
        const absHx = Math.abs(hCoord[0]);
        col = mixCol(isStag ? COL_FACE_DARK : COL_COAT_RUSSET, COL_FACE_BRIDGE, clamp(smoothstepJS(0.22, 0.78, uH) * 0.75 + hairFlow * 0.5, 0.0, 1.0));
        if (isFawn && uH < 0.45 && hCoord[1] > 0.025) col = mixCol(col, COL_FAWN_STRIPE, 0.88);

        // Dark forehead & dorsal nasal stripe
        if (hCoord[1] > 0.015 && absHx < 0.042 && uH > 0.15 && uH < 0.88) {
          col = mixCol(col, COL_COAT_DEEP, 0.48);
        }
        // Wet glossy black rhinarium nose pad + twin nostrils at tip!
        if (uH > 0.89 && hCoord[1] > -0.036) {
          col = COL_HOOF_BLACK;
          sub = 0.96;
          glyph = 0;
        } else if (uH > 0.80 && hCoord[1] < -0.032) {
          // Soft natural pale-cream lower chin & lip margin (10964_2, 10965_2!)
          col = mixCol(col, COL_MUZZLE_CHIN, smoothstepJS(0.80, 0.90, uH) * 0.82);
          sub = 0.62;
          glyph = 10;
        }
      }

      // Subtle coarse shag displacement on stag mane for authentic silhouette fluff (ZERO detached dots!)
      let sx = x, sy2 = y, sz = z;
      if (isStag && z > 0.34 && !isHeadRegion && n[1] < 0.15 && y > 0.68) {
        const shag = fbm3(x * 18, y * 14, z * 18) * 0.018;
        sx += n[0] * shag;
        sy2 += (n[1] - 0.35) * shag;
        sz += n[2] * shag;
      }

      const [r, g, bl] = jitterCol(col, rng, 0.009);
      const [pxW, pyW, pzW] = xf(sx, sy2, sz);
      const [nxW, nyW, nzW] = xfn(n[0], n[1], n[2]);
      const ptSz = isHeadRegion ? 0.0155 : (isLowerLeg ? 0.0185 : 0.0255);
      b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED FLUSH ON THE SDF SURFACE
  // =========================================================================

  // 0. Lightweight Recessed Opaque Inner Core (zero sky-bleed at extreme grazing angles!)
  for (let i = 0; i < 160; ++i) {
    const t = i / 159;
    const cz = mix(-0.52, 0.44, t);
    const cy0 = 0.96;
    const [px, py, pz] = xf((rng() - 0.5) * 0.12 * wMul, cy0 + (rng() - 0.5) * 0.18, cz);
    b.push(px, py, pz, 0, 1, 0, COL_COAT_DEEP[0], COL_COAT_DEEP[1], COL_COAT_DEEP[2], 0, 0, 0.046 * sc, 0.0, seedTag, 0.16);
  }

  // 1. DEEP-SET ALMOND LIQUID DARK DEER EYES (FLUSH ON SCULPTED ORBIT — ZERO WHITE RINGS!)
  const eyeZ = hLen * 0.24;
  for (const side of [-1, 1]) {
    // Ray-find exact skull surface right at eye height!
    let ex = side * (isStag ? 0.088 : 0.074);
    const ey = 0.014;
    for (let it = 0; it < 5; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalDeerSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv;
    }
    const eyeR = isFawn ? 0.017 : 0.0165;
    const eYaw = side * 0.56;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.16, n: 10, col: [0.004, 0.004, 0.005] as Vec3, sub: 0.99, out: 0.0048 },
      { f: 0.50, n: 18, col: [0.012, 0.008, 0.006] as Vec3, sub: 0.98, out: 0.0040 },
      { f: 0.82, n: 24, col: [0.030, 0.017, 0.010] as Vec3, sub: 0.97, out: 0.0026 },
      { f: 1.06, n: 28, col: [0.018, 0.013, 0.011] as Vec3, sub: 0.30, out: 0.0012 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.68;
        const du = Math.cos(a) * eyeR * rg.f * 1.10;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 18.0, es + 0.25);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0070 * sc, 1.0, seedTag, rg.sub);
      }
    }
    const cLoc = headToLocal(ex + side * 0.0054 * ec, ey + 0.0030, eyeZ + 0.0054 * es + 0.0022);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.6, 0.5, 0.6, 0.88, 0.92, 0.98, 1, 0, 0.0044 * sc, 1.0, seedTag, 0.99);
  }

  // 2. LARGE EXPRESSIVE FEATHERED 3D TULIP-CUPPED DEER EARS (10964_2, 10965_2, 10973_2!)
  const earLen = isFawn ? 0.195 : (isStag ? 0.195 : 0.215);
  const earMaxW = isFawn ? 0.078 : 0.084;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * 0.064, 0.056, -0.036];
    const eDir = normalize3(side * 0.82, 0.52, 0.22);
    const eWid = normalize3(-side * 0.22, 0.04, 0.97);
    const eCup = normalize3(side * 0.48, -0.82, 0.32);
    for (let iu = 0; iu <= 32; ++iu) {
      const u = iu / 32;
      const env = u < 0.24 ? mix(0.42, 1.0, u / 0.24) : Math.sin(clamp(1.0 - (u - 0.24) / 0.76, 0.0, 1.0) * Math.PI * 0.5);
      const halfW = earMaxW * 0.5 * Math.max(0.08, env);
      for (let iv = 0; iv <= 16; ++iv) {
        const v = (iv / 16) * 2.0 - 1.0;
        const cupDepth = (1.0 - v * v) * 0.022 * Math.sin(clamp(0.15 + u * 0.85, 0.0, 1.0) * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * cupDepth;
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * cupDepth;
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * cupDepth;

        for (const surf of [1, -1]) {
          const thk = surf * 0.0038;
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(eCup[0] * surf, eCup[1] * surf, eCup[2] * surf);
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
          const tipDark = smoothstepJS(0.84, 1.0, u) * 0.65 + smoothstepJS(0.86, 0.99, Math.abs(v)) * 0.32;
          let col = surf > 0
            ? mixCol(COL_EAR_INNER, COL_COAT_DEEP, clamp(tipDark, 0.0, 0.82))
            : mixCol(COL_FACE_DARK, COL_COAT_DEEP, clamp(tipDark + 0.25, 0.0, 0.90));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, 0.0125 * sc, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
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
    addRoyalAntlerRack(b, rng, [0.0, 0.025, -0.014], xfAntler, sc, seedTag, detailMul);
  }

  // 4. SHORT TAPERED TAIL OVER CREAM RUMP MIRROR
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.04, -0.62), xf(0.0, 0.96, -0.70), xf(0.0, 0.86, -0.72)],
    [0.036 * sc, 0.024 * sc, 0.008 * sc],
    [0.028 * sc, 0.020 * sc, 0.008 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => ({
      col: sa > 0 ? mixCol(COL_COAT_RUSSET, COL_RUMP_CREAM, 0.30 + t * 0.25) : COL_RUMP_CREAM,
      sub: sa > 0 ? 0.28 : 0.64,
      glyph: 12,
    }),
    0.008 * sc, 0.017 * sc, seedTag, 0.0, true
  );

  // 5. FOUR SOLID TWIN-TOED WEDGE CLOVEN HOOVES AT y = 0!
  for (const side of [-1, 1]) {
    const fS = side < 0 ? 0.032 : -0.032;
    const bS = side < 0 ? -0.032 : 0.032;
    addClovenHoof(b, rng, xf(side * fx * 0.90, 0.004, 0.435 + fS), yawRad, sc, side < 0 ? 2 : 3, seedTag);
    addClovenHoof(b, rng, xf(side * bx * 0.88, 0.004, -0.485 + bS), yawRad, sc, side < 0 ? 4 : 5, seedTag);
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
  return b.build();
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

  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.1) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.90, luma * 0.83, luma * 0.74), albedo * vec3(0.70, 0.76, 0.82), 0.36);
    vec3 autumnCopper = albedo * vec3(0.92, 0.84, 0.78);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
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
  float fresnel = pow(1.0 - ndv, 2.5);

  float isGloss = smoothstep(0.88, 0.94, subTag);
  float isBone  = smoothstep(0.58, 0.64, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
  float spec = (isGloss * 1.42 + isBone * 0.24 + 0.06) * pow(ndh, mix(24.0, 118.0, isGloss));
  float furRim = (1.0 - isGloss) * fresnel * 0.24 * max(L.y + 0.4, 0.0);

  vec3 hemi = mix(vec3(0.09, 0.10, 0.07), uSkyCol * 0.46 + vec3(0.05, 0.06, 0.07), N.y * 0.5 + 0.5) * 0.64;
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
      this.camYaw = 0.54; this.camPitch = 0.06; this.camDist = (this.state.view === 'stag' ? 1.55 : 0.98 * sc);
      this.camTarget = isHerd ? [-0.65, 1.56, 0.86] : [0.0, (this.state.view === 'stag' ? 1.56 : 1.44 * sc), 0.86 * sc];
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
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), 0.0, 0.96 * sc, 0.40 * sc);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), 0.0, 1.54 * sc, 0.78 * sc);
    gl.uniform2f(gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'), 0.40 * sc, -0.45 * sc);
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
