// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v3 Ultra-Hyper-Realistic (Animal Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.18 m antler tip, Hind ~1.08 m, Fawn ~0.68 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Closed Solid Torso, Withers, Deep Brisket, Tucked Flanks, Haunches, Cream Rump & Tail
//                             1 = Seamless Neck, Dense Layered Shaggy Stag Mane, Sculpted Noble Head, Deep-Set Almond Eyes,
//                                 Tulip Ears, Natural Velvety Muzzle & Organic Lyre-Swept 12-Point Royal Crown Antlers
//                             2 = Front-Left Slender Athletic Ungulate Leg + Wedge Cloven Hoof (y = 0)
//                             3 = Front-Right Slender Athletic Ungulate Leg + Wedge Cloven Hoof (y = 0)
//                             4 = Back-Left Muscular Haunch + Angled Hock + Slim Cannon + Wedge Cloven Hoof (y = 0)
//                             5 = Back-Right Muscular Haunch + Angled Hock + Slim Cannon + Wedge Cloven Hoof (y = 0)
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / hair grain), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-brown pelage (shifts smoothly to cool grey-brown in Winter!)
//                           0.36..0.54 = shaggy dark grey-brown stag rutting mane & dark-chocolate lower legs
//                           0.56..0.76 = soft cream-buff rump mirror, inner ear hair, fawn spots, chin & fluted ivory-tipped antlers
//                           0.86..1.00 = deep-set liquid espresso-black almond eyes, wet black rhinarium & glossy cloven hooves
//
// v3 Ultra-Hyper-Realism Sculpting Overhaul (audited frame-by-frame against video_1.mp4 & photos 10964..10973.jpg):
//   1. 100% CLOSED CONVEX CHEST & ZERO FLANK CRACKS: closed the anterior brisket cleanly to a full rounded sternum
//      (eliminating the hollow open chest cavity seen at 00:14, 00:24-00:30!), recessed the inner core safely inside
//      with fuller fur-point coverage (eliminating every dark crack/pinhole on the flanks at 00:10, 00:14, 00:20!).
//   2. REMOVED RECTANGULAR WAFFLE GROIN FLAP: deleted the flat hanging screen-door rectangle seen at 00:02-00:24;
//      sculpted organic groin-to-thigh volume smoothly into the torso and upper haunch.
//   3. SOLID LAYERED SHAGGY STAG MANE: replaced floating disconnected dot-strands (00:06, 00:46) with a dense,
//      continuous sculpted shaggy mane collar hugging the throat & brisket tightly with coarse layered hair texture!
//   4. TRUE SLENDER ATHLETIC DEER LEGS & SOLID WEDGE CLOVEN HOOVES (00:06, 00:18, 00:32):
//      * Slimmed bulbous balloon upper legs into athletic flat-sided deer shoulders/thighs & crisp ultra-slim cannons!
//      * Replaced bullseye ring hooves with solid 3D twin-toed wedge cloven black hooves planted cleanly at y = 0!
//   5. ARISTOCRATIC CERVID HEAD, DEEP-SET ALMOND EYES & ORGANIC POINTED ANTLERS (00:44, 00:46):
//      * Eliminated googly white-ringed frog eyes -> deeply recessed almond dark eyes under shaded brow with dark
//        eyelid rim & tiny natural pinpoint catchlight!
//      * Longer noble head with defined mandible jawline & throatlatch, smooth ash-russet nasal bridge (no stark mask),
//        sleek moist black rhinarium w/ nostrils, soft natural chin, and organic feathered tulip ears (no black sticker rim).
//      * Organic 3D lyre-swept Royal Crown antlers tapering to razor-sharp curved ivory points (zero straight comb rake,
//        zero blunt flat chalky tips, zero stacked rings!).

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
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v3 — 10964..10973.jpg!)
// Rich tactile coarse pelage: deep chestnut-mahogany spine & shoulders, glowing russet
// summer flanks, dense dark charcoal-brown stag mane, warm cream rump mirror & dark weathered antlers!
// -----------------------------------------------------------------------------
const COL_COAT_DEEP: Vec3     = [0.155, 0.056, 0.018]; // Rich deep mahogany-chestnut dorsal spine & shaded flanks (10965, 10973!)
const COL_COAT_RUSSET: Vec3   = [0.320, 0.105, 0.028]; // Iconic reddish-chestnut Red Deer summer pelage (10965, 10972!)
const COL_COAT_WARM: Vec3     = [0.440, 0.185, 0.056]; // Sunlit golden-russet hind & upper flank highlights (10969, 10971!)
const COL_MANE_DARK: Vec3     = [0.072, 0.042, 0.026]; // Deep dark charcoal-umber rutting stag mane (10964, 10966, 10973!)
const COL_MANE_TIP: Vec3      = [0.175, 0.118, 0.072]; // Coarse frosted ash-brown outer mane guard hairs
const COL_BELLY_DARK: Vec3    = [0.048, 0.030, 0.018]; // Dark umber stag lower brisket & belly underline (10964, 10973!)
const COL_BELLY_CREAM: Vec3   = [0.580, 0.475, 0.345]; // Soft warm cream-buff hind & fawn underbelly
const COL_LEG_DARK: Vec3      = [0.044, 0.028, 0.020]; // Dark chocolate-umber stag lower legs & knees (10965, 10973!)
const COL_LEG_HIND: Vec3      = [0.195, 0.125, 0.078]; // Warm taupe-brown slender hind & fawn legs (10969!)
const COL_RUMP_CREAM: Vec3    = [0.740, 0.585, 0.395]; // Iconic warm cream-buff Red Deer rump mirror (10964, 10965, 10971!)
const COL_RUMP_EDGE: Vec3     = [0.040, 0.024, 0.015]; // Dark umber border framing the rump patch
const COL_FACE_BRIDGE: Vec3   = [0.185, 0.125, 0.085]; // Natural warm umber-taupe nasal bridge & cheeks (10964, 10965, 10973!)
const COL_MUZZLE_CHIN: Vec3   = [0.640, 0.575, 0.485]; // Subtle natural pale-cream lower chin & lip edge
const COL_EAR_INNER: Vec3     = [0.680, 0.580, 0.455]; // Soft fluffy cream-buff inner ear hair
const COL_ANTLER_BASE: Vec3   = [0.110, 0.078, 0.052]; // Dark rough pearled antler coronet burr & base
const COL_ANTLER_MID: Vec3    = [0.255, 0.198, 0.138]; // Weathered fluted bone-brown antler beam (10964, 10965, 10966!)
const COL_ANTLER_TIP: Vec3    = [0.920, 0.885, 0.790]; // Polished ivory-white sharp pointed tine tips!
const COL_FAWN_SPOT: Vec3     = [0.890, 0.825, 0.695]; // Crisp cream-white Spring fawn spots (10970!)
const COL_FAWN_STRIPE: Vec3   = [0.046, 0.032, 0.022]; // Dark charcoal-brown fawn crown & dorsal stripe (10970!)
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & moist rhinarium

// -----------------------------------------------------------------------------
// ULTRA-DENSE STAGGERED HELICAL SPLINE TUBE (ZERO RING BANDS, ZERO BLUNT TIPS!)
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

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.72) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(8, Math.round(circum / Math.max(0.0025, stepDist * 1.10)));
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
      const sz = ptSizeBase * mix(1.06, sharpTip ? 0.52 : 0.88, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, partKind, st.glyph, sz, rigP, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 1.0);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], partKind, st.glyph, ptSizeBase * 0.42, rigEnd, seedTag, st.sub);
    }
  }
}

// -----------------------------------------------------------------------------
// SOLID SCULPTED TWIN-TOED WEDGE CLOVEN DEER HOOF (ZERO BULLSEYE RINGS FROM BELOW!)
// -----------------------------------------------------------------------------
function addClovenHoof(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3, // World coords at y = 0.005 m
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
  // Two crisp pointed glossy black cloven keratin toes side-by-side + solid dark sole!
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 8; ++iy) {
      const fy = iy / 8; // 0 = ground sole (y=0), 1 = coronet band meeting dark hair (y=0.058 m)
      const toeZLen = mix(0.056, 0.036, fy);
      const toeXWid = mix(0.0155, 0.0135, fy);
      const zOff = mix(0.012, -0.004, fy);
      for (let k = 0; k < 12; ++k) {
        const a = (k / 12) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = toeSide * (0.0145 + ca * toeXWid * 0.5);
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.058;
        const col = jitterCol(COL_HOOF_BLACK, rng, 0.006);
        const [px, py, pz] = toW(dx, dy, dz);
        b.push(px, py, pz, ca, 0.25, sa, col[0], col[1], col[2], partKind, 0, 0.012 * sc, 1.0, seedTag, 0.96);
      }
      // Solid flat black ground sole at iy === 0 so underside views show realistic solid black cloven hooves!
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(toeSide * (0.0145 + sx * 0.005), 0.001, zOff + sz * 0.010);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.015, 0.014, 0.016, partKind, 0, 0.012 * sc, 1.0, seedTag, 0.94);
          }
        }
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 1. ORGANIC LYRE-SWEPT 12-POINT ROYAL CROWN ANTLERS (v3 — RAZOR-POINTED IVORY TIPS, ZERO RAKE COMB!)
//    Matched directly to 10964, 10965, 10966, 10973.jpg!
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
    const tipT = smoothstepJS(0.74, 0.98, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.06, 0.62, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  // Ultra-fine 4.8 mm spline step -> completely smooth organic bone even at extreme Head & Antlers macro!
  const stepA = (0.0052 / Math.max(0.65, detailMul)) * sc;

  for (const side of [-1, 1]) {
    // Organic S-swept main beam: launches cleanly from skull pedicle -> sweeps wide & back -> curves gracefully inward & up!
    const p0: Vec3 = [pedicleBase[0] + side * 0.044, pedicleBase[1] + 0.056, pedicleBase[2] - 0.008];
    const p1: Vec3 = [pedicleBase[0] + side * 0.145, pedicleBase[1] + 0.135, pedicleBase[2] - 0.088];
    const p2: Vec3 = [pedicleBase[0] + side * 0.285, pedicleBase[1] + 0.265, pedicleBase[2] - 0.195];
    const p3: Vec3 = [pedicleBase[0] + side * 0.375, pedicleBase[1] + 0.445, pedicleBase[2] - 0.230];
    const p4: Vec3 = [pedicleBase[0] + side * 0.340, pedicleBase[1] + 0.585, pedicleBase[2] - 0.175];

    // Rough pearled coronet burr hugging the pedicle
    for (let k = 0; k < 36; ++k) {
      const a = (k / 36) * Math.PI * 2.0;
      const rad = 0.026 + (k % 2 === 0 ? 0.0045 : 0.0);
      const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + 0.006, p0[2] + Math.sin(a) * rad);
      const col = jitterCol(COL_ANTLER_BASE, rng, 0.014);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.012 * sc, 1.0, seedTag, 0.60);
    }

    // Main curved fluted antler beam
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.023 * sc, 0.020 * sc, 0.0185 * sc, 0.0165 * sc, 0.0135 * sc],
      [0.023 * sc, 0.020 * sc, 0.0185 * sc, 0.0165 * sc, 0.0135 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.66, ca),
      stepA, 0.0125 * sc, seedTag, 0.08, false
    );

    // 1. BROW TINE: sweeps forward low over brow, curving gracefully inward & sharply upward! (NO straight stick!)
    const browPts: Vec3[] = [
      [p0[0] + side * 0.018, p0[1] + 0.024, p0[2] - 0.008],
      [p0[0] + side * 0.088, p0[1] + 0.048, p0[2] + 0.125],
      [p0[0] + side * 0.078, p0[1] + 0.175, p0[2] + 0.225],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.0145 * sc, 0.0095 * sc, 0.0022 * sc],
      [0.0145 * sc, 0.0095 * sc, 0.0022 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0105 * sc, seedTag, 0.05, true
    );

    // 2. BEZ TINE: flares naturally outward-forward & hooks upward (different 3D angle from Brow -> ZERO rake comb!)
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.082, p1[1] + 0.075, p1[2] + 0.088],
      [p1[0] + side * 0.105, p1[1] + 0.205, p1[2] + 0.135],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.0135 * sc, 0.0090 * sc, 0.0022 * sc],
      [0.0135 * sc, 0.0090 * sc, 0.0022 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * sc, seedTag, 0.05, true
    );

    // 3. TREZ TINE: curves gracefully forward & inward from mid-beam!
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.032, p2[1] + 0.118, p2[2] + 0.108],
      [p2[0] - side * 0.025, p2[1] + 0.245, p2[2] + 0.155],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.0140 * sc, 0.0090 * sc, 0.0022 * sc],
      [0.0140 * sc, 0.0090 * sc, 0.0022 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * sc, seedTag, 0.05, true
    );

    // 4-6. 3-POINT CHALICE ROYAL CROWN CUP (graceful curved sharp-pointed tines!)
    const crownSpecs: [Vec3, Vec3][] = [
      [[p4[0] - side * 0.068, p4[1] + 0.105, p4[2] + 0.078], [p4[0] - side * 0.138, p4[1] + 0.198, p4[2] + 0.105]],
      [[p4[0] + side * 0.012, p4[1] + 0.135, p4[2] + 0.010], [p4[0] - side * 0.032, p4[1] + 0.255, p4[2] + 0.038]],
      [[p4[0] + side * 0.055, p4[1] + 0.098, p4[2] - 0.072], [p4[0] + side * 0.038, p4[1] + 0.195, p4[2] - 0.120]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.0130 * sc, 0.0085 * sc, 0.0020 * sc],
        [0.0130 * sc, 0.0085 * sc, 0.0020 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0100 * sc, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. COMPLETE ULTRA-HYPER-REALISTIC RED DEER SCULPTOR (v3!)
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
  const wMul = isStag ? 1.00 : (isFawn ? 0.78 : 0.80);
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
  // A. 100% CLOSED CONVEX ATHLETIC TORSO (ZERO CHEST HOLE, ZERO FLANK CRACKS!)
  //    Smooth rounded rump at z = -0.66 m -> deep muscular closed brisket at z = +0.62 m!
  // =========================================================================
  const torsoProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.66, 0.62, s);
    // BOTH rear rump (s -> 0) AND anterior brisket sternum (s -> 1) close smoothly to 0 -> 100% WATER-TIGHT CLOSED HULL!
    const backCap  = s < 0.16 ? Math.sin(safePow(clamp(s / 0.16, 0.0, 1.0), 0.62) * Math.PI * 0.5) : 1.0;
    const frontCap = s > 0.82 ? Math.sin(safePow(clamp((1.0 - s) / 0.18, 0.0, 1.0), 0.62) * Math.PI * 0.5) : 1.0;
    const hull = backCap * frontCap;

    const withers = Math.exp(-Math.pow((s - 0.74) / 0.18, 2.0)) * (isStag ? 0.088 : 0.052) * frontCap;
    const saddle  = -Math.exp(-Math.pow((s - 0.46) / 0.18, 2.0)) * 0.026;
    const croup   = Math.exp(-Math.pow((s - 0.22) / 0.18, 2.0)) * 0.044 * backCap;
    const brisket = Math.exp(-Math.pow((s - 0.74) / 0.24, 2.0)) * (isStag ? 0.105 : 0.072) * frontCap;
    const flankUp = -Math.exp(-Math.pow((s - 0.28) / 0.15, 2.0)) * 0.064;

    const rx = Math.max(0.008, (0.192 * hull + croup * 0.55 + withers * 0.25 - Math.abs(flankUp) * 0.20) * wMul);
    const ryTop = Math.max(0.008, 0.200 * hull + withers + saddle + croup);
    const ryBot = Math.max(0.008, 0.208 * hull + brisket + flankUp);
    const yC = 0.96 + Math.sin(s * Math.PI) * 0.012;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Recessed Inner Core (safely at 0.70 radius so it NEVER pokes through outer fur!)
  for (let is = 2; is < 26; ++is) {
    const s = is / 26;
    const pr = torsoProfile(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.70;
      const [px, py, pz] = xf(ca * pr.rx * 0.70, pr.yC + sa * ry, pr.z);
      const [nx, ny, nz] = xfn(ca, sa, 0.0);
      b.push(px, py, pz, nx, ny, nz, COL_COAT_DEEP[0], COL_COAT_DEEP[1], COL_COAT_DEEP[2],
             0, 0, 0.032 * sc, 0.0, seedTag, 0.16);
    }
  }

  // A1) Ultra-Dense Plush Outer Fur Torso (fuller overlapping point size = 0.0225 * sc -> ZERO dark flank cracks!)
  const tSteps = Math.round(142 * detailMul);
  const cSteps = Math.round(88 * detailMul);
  for (let is = 0; is <= tSteps; ++is) {
    const s = is / tSteps;
    const pr = torsoProfile(s);
    const angOff = (is & 1) * (Math.PI / cSteps);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const absCa = Math.abs(ca);
      const keel = sa < -0.5 ? (1.0 - smoothstepJS(-0.5, -1.0, sa) * 0.12) : 1.0;
      const ry = sa >= 0 ? pr.ryTop : pr.ryBot;
      // Positive-only subtle plush fur fluff (NEVER dents inward to create dark holes!)
      const furFluff = fbm3(ca * 7.5, sa * 7.5, s * 14.0) * 0.009;
      const lx = ca * (pr.rx * keel + furFluff);
      const ly = pr.yC + sa * (ry + furFluff);
      const lz = pr.z + (rng() - 0.5) * 0.004;

      // Rich realistic multi-scale pelage coloration (NO flat plastic orange!)
      const hairStreak = (fbm3(lx * 14.0, ly * 22.0, lz * 9.0) - 0.5) * 0.36;
      const coatMottle = (fbm3(lx * 4.2, ly * 4.2, lz * 4.2) - 0.5) * 0.24;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.28 : 0.62) + hairStreak + coatMottle, 0.0, 1.0));
      let sub = 0.24;
      let glyph = (hairStreak > 0.04) ? 12 : ((hairStreak < -0.05) ? 3 : 13);

      // Rich dark mahogany dorsal spine ridge + warm dark shoulder shading (10964, 10965, 10973!)
      col = mixCol(col, COL_COAT_DEEP, smoothstepJS(0.55, 0.96, sa) * 0.72);
      if (isStag && s > 0.60 && sa > -0.25) {
        col = mixCol(col, COL_MANE_DARK, smoothstepJS(0.60, 0.88, s) * 0.44);
      }

      // Belly & chest underline
      const bellyMask = smoothstepJS(-0.44, -0.88, sa);
      if (bellyMask > 0.05) {
        col = mixCol(col, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, bellyMask * 0.88);
        sub = isStag ? 0.42 : 0.62;
      }

      // Stag dark shaggy brisket apron merging seamlessly into neck mane
      if (isStag && s > 0.72 && sa < 0.22) {
        const maneAmt = smoothstepJS(0.72, 0.94, s) * (1.0 - smoothstepJS(-0.10, 0.26, sa));
        col = mixCol(col, mixCol(COL_MANE_DARK, COL_MANE_TIP, clamp(hairStreak + 0.45, 0.0, 1.0) * 0.45), maneAmt * 0.90);
        if (maneAmt > 0.4) sub = 0.42;
      }

      // Soft natural cream-buff Red Deer rump mirror framed by dark umber edge (10964, 10965, 10971!)
      const rumpInner = (1.0 - smoothstepJS(0.04, 0.115, s)) * (1.0 - smoothstepJS(0.52, 0.76, absCa)) * smoothstepJS(-0.60, -0.12, sa);
      const rumpRim   = smoothstepJS(0.055, 0.115, s) * (1.0 - smoothstepJS(0.115, 0.170, s)) * smoothstepJS(-0.48, 0.45, sa);
      if (rumpRim > 0.12) col = mixCol(col, COL_RUMP_EDGE, rumpRim * 0.76);
      if (rumpInner > 0.18) {
        col = mixCol(col, COL_RUMP_CREAM, rumpInner * 0.94);
        sub = 0.64;
        glyph = 10;
      }

      // Spring Spotted Fawn dappled pelage (10970.jpg!)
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
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0225 * sc, 0.0, seedTag, sub);
    }
  }

  // A2) Short Tapered Red Deer Tail (~16 cm resting naturally over cream rump mirror!)
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.06, -0.62), xf(0.0, 0.97, -0.68), xf(0.0, 0.87, -0.69)],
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

  // =========================================================================
  // B. SEAMLESS MUSCULAR NECK + SOLID LAYERED SHAGGY STAG MANE (ZERO FLOATING DOTS!)
  // =========================================================================
  const neckP0: Vec3 = [0.0, 0.98, 0.36]; // Deep inside withers/brisket so junction is 100% solid!
  const neckP1: Vec3 = grazingPose ? [0.0, 0.72, 0.74] : [0.0, 1.24, 0.64];
  const neckP2: Vec3 = grazingPose ? [0.0, 0.36, 0.98] : [0.0, 1.50, 0.80];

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

  const nSteps = Math.round(88 * detailMul);
  const nCirc  = Math.round(60 * detailMul);
  for (let is = 0; is <= nSteps; ++is) {
    const t = is / nSteps;
    const ctr = evalNeckPos(t);
    const tan = evalNeckTan(t);
    const upDir = normalize3(0.0, tan[2], -tan[1]);
    // Taper smoothly down to a clean lean throatlatch right behind the jaw (t = 1)!
    const rx = mix(isStag ? 0.168 : 0.125, isStag ? 0.080 : 0.062, safePow(t, 0.78)) * wMul;
    const ryUp = mix(isStag ? 0.205 : 0.155, isStag ? 0.086 : 0.068, safePow(t, 0.78));
    // Solid sculpted shaggy stag rutting mane bulge directly integrated into the lower neck silhouette (ZERO floating dots!)
    const maneProfile = isStag ? (Math.sin(clamp((t - 0.04) / 0.90, 0.0, 1.0) * Math.PI) * 0.115) : 0.0;
    const ryDn = ryUp + maneProfile;
    const rigW = smoothstepJS(0.14, 0.86, t);
    const angOff = (is & 1) * (Math.PI / nCirc);

    for (let ic = 0; ic < nCirc; ++ic) {
      const a = (ic / nCirc) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.09;
      const ca = Math.cos(a), sa = Math.sin(a);
      const isMane = isStag && sa < -0.05 && t > 0.06 && t < 0.96;
      // Sculpted layered chevron mane hair ridges (dense, solid, cohesive coarse fur — NOT floating particles!)
      const maneRidge = isMane
        ? (fbm3(ca * 10.0, t * 22.0, 1.7) * 0.024 + Math.max(0.0, Math.sin(ca * 12.0 + t * 24.0)) * 0.012) * smoothstepJS(-0.05, -0.75, sa)
        : (fbm3(ca * 8.0, t * 14.0, 3.2) * 0.006);
      const radY = (sa >= 0 ? ryUp : ryDn) + maneRidge;
      const lx = ca * (rx + (isMane ? maneRidge * 0.65 : 0.0));
      const ly = ctr[1] + upDir[1] * (sa * radY) - (isMane ? maneRidge * 0.45 : 0.0);
      const lz = ctr[2] + upDir[2] * (sa * radY);

      const hairVar = (fbm3(lx * 16, ly * 24, lz * 12) - 0.5) * 0.34;
      let col = mixCol(COL_COAT_RUSSET, COL_COAT_WARM, clamp((isStag ? 0.20 : 0.60) + hairVar, 0.0, 1.0));
      let sub = 0.24;
      if (isStag) {
        const mBlend = smoothstepJS(0.28, -0.45, sa) * smoothstepJS(0.04, 0.20, t) * (1.0 - smoothstepJS(0.88, 0.98, t) * 0.45);
        const maneCol = mixCol(COL_MANE_DARK, COL_MANE_TIP, clamp(hairVar + 0.46 + (maneRidge * 14.0), 0.0, 1.0) * 0.58);
        col = mixCol(col, maneCol, mBlend * 0.94);
        if (mBlend > 0.40) sub = 0.42;
      } else if (isFawn && sa > 0.72) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.72, 0.95, sa) * 0.85);
      }
      const [r, g, bl] = jitterCol(col, rng, 0.010);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(ca, upDir[1] * sa, upDir[2] * sa);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, isMane ? 13 : 12, (isMane ? 0.022 : 0.0205) * sc, rigW, seedTag, sub);
    }
  }

  // =========================================================================
  // C. ARISTOCRATIC SCULPTED CERVID HEAD, DEEP-SET ALMOND EYES & TULIP EARS
  //    Matched directly to 10964, 10965, 10966, 10969, 10970, 10973.jpg!
  //    ZERO googly white eye-rings! ZERO abrupt pale snout cutoff!
  // =========================================================================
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

  // Recessed cranial core
  for (let i = 0; i < 160; ++i) {
    const u = rng(), a = rng() * Math.PI * 2.0;
    const hz = mix(-0.06, 0.28, u);
    const r = mix(0.056, 0.022, u);
    const loc = headToLocal(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, hz);
    const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
    b.push(px, py, pz, 0, 1, 0, COL_COAT_DEEP[0], COL_COAT_DEEP[1], COL_COAT_DEEP[2], 1, 0, 0.020 * sc, 1.0, seedTag, 0.16);
  }

  // Longer, leaner aristocratic deer head (0.395 m stag/hind, 0.29 m fawn) with sculpted jawline & muzzle!
  const headLen = isFawn ? 0.29 : 0.395;
  const hSteps = Math.round(88 * detailMul);
  const hCirc  = Math.round(56 * detailMul);
  for (let is = 0; is <= hSteps; ++is) {
    const u = is / hSteps; // 0 = rear poll (-0.085), 0.32 = broad brow/eyes, 1.0 = wet black nose (+0.310)
    const hz = mix(-0.085, -0.085 + headLen, u);
    const backRound = u < 0.14 ? Math.sin(safePow(clamp(u / 0.14, 0.0, 1.0), 0.62) * Math.PI * 0.5) : 1.0;
    const noseRound = u > 0.93 ? Math.sqrt(Math.max(0.06, 1.0 - Math.pow((u - 0.93) / 0.07, 2.0))) : 1.0;

    const browWidth  = Math.exp(-Math.pow((u - 0.31) / 0.17, 2.0)) * (isStag ? 0.042 : 0.032);
    const jawCheek   = Math.exp(-Math.pow((u - 0.24) / 0.17, 2.0)) * (isStag ? 0.046 : 0.036);
    const craniumTop = Math.exp(-Math.pow((u - 0.25) / 0.18, 2.0)) * 0.040;
    const muzzlePad  = Math.exp(-Math.pow((u - 0.91) / 0.09, 2.0)) * 0.008;

    const rx = Math.max(0.010, (mix(0.062, 0.038, safePow(u, 0.82)) + browWidth + muzzlePad) * backRound * noseRound * (isStag ? 1.02 : 0.90));
    const ryTop = Math.max(0.010, (mix(0.054, 0.030, safePow(u, 0.80)) + craniumTop + muzzlePad * 0.6) * backRound * noseRound);
    const ryBot = Math.max(0.010, (mix(0.056, 0.028, safePow(u, 0.84)) + jawCheek + muzzlePad * 0.7) * backRound * noseRound);
    const hyC = -smoothstepJS(0.30, 0.52, u) * 0.020 - smoothstepJS(0.52, 1.0, u) * 0.008;
    const angOff = (is & 1) * (Math.PI / hCirc);

    for (let ic = 0; ic < hCirc; ++ic) {
      const a = (ic / hCirc) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const absCa = Math.abs(ca);
      // Prominent shaded supraorbital brow ridge arching cleanly OVER the recessed eye socket!
      const browArch = Math.exp(-Math.pow((u - 0.34) / 0.075, 2.0)) * smoothstepJS(0.20, 0.62, sa) * smoothstepJS(0.45, 0.88, absCa) * 0.014;
      // Deep recessed eye orbit hollow right beneath the brow arch (so eye sits NATURALLY recessed — ZERO frog bulge!)
      const orbitHollow = -Math.exp(-Math.pow((u - 0.35) / 0.055, 2.0)) * Math.exp(-Math.pow((sa - 0.10) / 0.20, 2.0)) * smoothstepJS(0.70, 0.96, absCa) * 0.010;
      const sqMuzzle = smoothstepJS(0.72, 0.94, u) * 0.12 * (1.0 - Math.abs(Math.abs(ca) - Math.abs(sa)));

      const ry = sa >= 0 ? ryTop : ryBot;
      const hx = ca * (rx + browArch + orbitHollow + sqMuzzle * rx);
      const hy = hyC + sa * (ry + browArch * 0.5 + sqMuzzle * ry);

      // Smooth blended natural deer face fur (NO harsh beige band cutoff!)
      const faceTex = (fbm3(hx * 28, hy * 28, hz * 28) - 0.5) * 0.22;
      let col = mixCol(COL_COAT_RUSSET, COL_FACE_BRIDGE, clamp(smoothstepJS(0.18, 0.78, u) * 0.78 + faceTex, 0.0, 1.0));
      let sub = 0.26;
      let glyph = 12;

      // Rich dark-brown crown & nasal bridge shadow (10964, 10965, 10973!)
      if (sa > 0.45 && absCa < 0.52 && u > 0.14 && u < 0.88) {
        col = mixCol(col, COL_COAT_DEEP, smoothstepJS(0.45, 0.82, sa) * 0.52);
      }
      if (isFawn && u < 0.46 && sa > 0.28) {
        col = mixCol(col, COL_FAWN_STRIPE, smoothstepJS(0.28, 0.70, sa) * 0.90);
      }

      // Glossy moist black rhinarium nose pad at tip (u > 0.925) + dark upper-lip & mouth cleft!
      const isMouthLine = (u > 0.78 && u < 0.94 && sa < -0.20 && sa > -0.45);
      if (u > 0.925 && sa > -0.38) {
        col = COL_HOOF_BLACK;
        sub = 0.96;
        glyph = 0;
      } else if (isMouthLine) {
        col = mixCol(col, COL_HOOF_BLACK, 0.72);
        sub = 0.34;
      } else if (u > 0.84 && sa < -0.32) {
        // Soft natural pale chin tucked cleanly below the mouth line
        col = mixCol(col, COL_MUZZLE_CHIN, smoothstepJS(0.84, 0.92, u) * 0.78);
        sub = 0.62;
        glyph = 10;
      } else if (u < 0.55 && sa < -0.68) {
        col = mixCol(col, COL_MUZZLE_CHIN, 0.35);
      }

      // Preorbital tear-duct slit forward of each eye
      const tearSlit = Math.exp(-Math.pow((u - 0.46) / 0.028, 2.0)) * Math.exp(-Math.pow((sa - 0.02) / 0.075, 2.0)) * smoothstepJS(0.75, 0.96, absCa);
      if (tearSlit > 0.35) col = mixCol(col, COL_HOOF_BLACK, tearSlit * 0.82);

      const [r, g, bl] = jitterCol(col, rng, 0.008);
      const loc = headToLocal(hx, hy, hz);
      const nLoc = headNormLocal(ca / Math.max(rx, 0.008), sa / Math.max(ry, 0.008), (u - 0.4) * 0.3);
      const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
      const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 1, glyph, 0.0155 * sc, 1.0, seedTag, sub);
    }
  }

  // C2) DEEP-SET ALMOND LIQUID DARK DEER EYES (FIXED v2 GOOGLY WHITE FROG EYES! — 10964, 10965, 10973!)
  //     Zero white cartoon ring! Flush dark espresso-black almond eye framed strictly by dark shaded eyelids!
  const eyeZ = -0.085 + headLen * 0.35;
  const eyeXAbs = (isStag ? 0.084 : (isFawn ? 0.065 : 0.072));
  for (const side of [-1, 1]) {
    const ex = side * eyeXAbs;
    const ey = 0.006;
    const ez = eyeZ;
    const eyeR = isFawn ? 0.0175 : 0.0165;
    const eYaw = side * 0.58;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.16, n: 10, col: [0.004, 0.004, 0.005] as Vec3, sub: 0.99, out: 0.0052 },
      { f: 0.48, n: 18, col: [0.012, 0.008, 0.006] as Vec3, sub: 0.98, out: 0.0044 },
      { f: 0.80, n: 24, col: [0.032, 0.018, 0.010] as Vec3, sub: 0.97, out: 0.0030 },
      { f: 1.04, n: 28, col: [0.018, 0.013, 0.011] as Vec3, sub: 0.30, out: 0.0014 }, // Dark natural shaded deer eyelid ONLY!
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        // True horizontal almond deer eye shape (wider horizontally, softly squinted under brow!)
        const dy = Math.sin(a) * eyeR * rg.f * 0.68;
        const du = Math.cos(a) * eyeR * rg.f * 1.12;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, ez + dz);
        const nLoc = headNormLocal(side * ec, dy * 18.0, es + 0.25);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0072 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Tiny realistic pinpoint sky catchlight (NOT a giant white dot!)
    const cLoc = headToLocal(ex + side * 0.0058 * ec, ey + 0.0032, ez + 0.0058 * es + 0.0025);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.6, 0.5, 0.6, 0.86, 0.90, 0.96, 1, 0, 0.0045 * sc, 1.0, seedTag, 0.99);
  }

  // C3) SOFT FEATHERED 3D TULIP-CUPPED DEER EARS (NO HARSH BLACK STICKER BORDER! — 10964, 10969, 10973!)
  const earLen = isFawn ? 0.195 : (isStag ? 0.200 : 0.218);
  const earMaxW = isFawn ? 0.076 : 0.084;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * 0.062, 0.056, -0.042];
    const eDir = normalize3(side * 0.78, 0.56, 0.26);
    const eWid = normalize3(-side * 0.26, 0.04, 0.96);
    const eCup = normalize3(side * 0.52, -0.78, 0.34);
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
          // Subtle natural dark-brown ear tip & delicate edge shading (NOT a thick black outline!)
          const tipDark = smoothstepJS(0.84, 1.0, u) * 0.65 + smoothstepJS(0.86, 0.99, Math.abs(v)) * 0.35;
          let col = surf > 0
            ? mixCol(COL_EAR_INNER, COL_COAT_DEEP, clamp(tipDark, 0.0, 0.85))
            : mixCol(COL_FACE_BRIDGE, COL_COAT_DEEP, clamp(tipDark + 0.25, 0.0, 0.90));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, 0.0125 * sc, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // C4) ORGANIC LYRE-SWEPT 12-POINT ROYAL CROWN ANTLERS (STAG ONLY!)
  if (isStag) {
    const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
      const hl = headToLocal(lx, ly, lz);
      return xf(hl[0], hl[1], hl[2]);
    };
    addRoyalAntlerRack(b, rng, [0.0, 0.024, -0.022], xfAntler, sc, seedTag, detailMul);
  }

  // =========================================================================
  // D. TRUE SLENDER ATHLETIC CERVID LEGS + SOLID WEDGE CLOVEN HOOVES AT y = 0!
  //    * NO bulbous rubber-toy upper leg balloons!
  //    * NO rectangular groin waffle flap!
  //    * Ultra-slim sculpted cannons, crisp knees/hocks, solid twin-toed black hooves!
  // =========================================================================
  const legColor = (t: number, ca: number): { col: Vec3; sub: number; glyph: number } => {
    const darkLower = smoothstepJS(0.32, 0.80, t);
    const upperCol = isStag ? COL_COAT_RUSSET : COL_COAT_WARM;
    const lowerCol = isStag ? COL_LEG_DARK : COL_LEG_HIND;
    const innerPale = (!isStag && t < 0.42 && ca < -0.35) ? 0.32 : 0.0;
    let c = mixCol(upperCol, lowerCol, darkLower);
    c = mixCol(c, COL_BELLY_CREAM, innerPale);
    return {
      col: c,
      sub: darkLower > 0.42 ? 0.44 : 0.24,
      glyph: 12,
    };
  };

  const legStep = (0.0086 / Math.max(0.65, detailMul)) * sc;

  for (const side of [-1, 1]) {
    const fPart = side < 0 ? 2 : 3;
    const bPart = side < 0 ? 4 : 5;
    const strideOff = side < 0 ? 0.040 : -0.040;

    // ---- FRONT LEG: Lean blended shoulder -> muscular forearm -> crisp knee -> ULTRA-SLIM deer cannon -> pastern -> solid hoof! ----
    const fx0 = side * 0.115 * wMul;
    const frontFootLocal: Vec3 = [fx0 * 0.86, 0.005, 0.44 + strideOff];
    const frontCtrl: Vec3[] = [
      xf(fx0 * 0.65, 1.04,  0.34),                   // Tapered upper scapula nested cleanly inside withers
      xf(fx0 * 0.96, 0.84,  0.42),                   // Lean muscular shoulder (NO outward balloon!)
      xf(fx0 * 0.94, 0.66,  0.38 + strideOff * 0.2), // Clean tucked elbow/forearm
      xf(fx0 * 0.88, 0.44,  0.41 + strideOff * 0.6), // Crisp narrow carpal knee
      xf(fx0 * 0.86, 0.14,  0.39 + strideOff * 0.8), // Ultra-slender straight deer cannon!
      xf(fx0 * 0.86, 0.05,  0.43 + strideOff),       // Angled pastern meeting solid cloven hoof
    ];
    addSmoothOrganicSplineTube(
      b, rng, frontCtrl,
      [0.048 * wMul * sc, 0.068 * wMul * sc, 0.048 * wMul * sc, 0.025 * sc, 0.0185 * sc, 0.020 * sc],
      [0.088 * sc,        0.105 * sc,        0.064 * sc,        0.030 * sc, 0.0215 * sc, 0.024 * sc],
      fPart, 0.0, 1.0, legColor, legStep, 0.0175 * sc, seedTag, 0.0, false
    );
    addClovenHoof(b, rng, xf(frontFootLocal[0], frontFootLocal[1], frontFootLocal[2]), yawRad, sc, fPart, seedTag);

    // ---- HIND LEG: Flat-sided athletic thigh -> curved gaskin -> crisp backward-angled hock -> ULTRA-SLIM cannon -> solid hoof! ----
    const bx0 = side * 0.118 * wMul;
    const backFootLocal: Vec3 = [bx0 * 0.86, 0.005, -0.47 - strideOff];
    const backCtrl: Vec3[] = [
      xf(bx0 * 0.68, 1.06, -0.42),                   // Upper gluteus merged cleanly inside croup/pelvis
      xf(bx0 * 0.98, 0.84, -0.44),                   // Athletic muscular thigh (narrower X, deep Z — NO leg-of-lamb balloon!)
      xf(bx0 * 0.94, 0.65, -0.42 - strideOff * 0.2), // Lean curved gaskin sweeping smoothly down
      xf(bx0 * 0.88, 0.47, -0.57 - strideOff * 0.5), // Crisp refined calcaneus hock!
      xf(bx0 * 0.86, 0.14, -0.51 - strideOff * 0.8), // Ultra-slender straight rear cannon!
      xf(bx0 * 0.86, 0.05, -0.47 - strideOff),       // Angled pastern meeting solid cloven hoof
    ];
    addSmoothOrganicSplineTube(
      b, rng, backCtrl,
      [0.058 * wMul * sc, 0.084 * wMul * sc, 0.056 * wMul * sc, 0.026 * sc, 0.0185 * sc, 0.020 * sc],
      [0.115 * sc,        0.142 * sc,        0.084 * sc,        0.035 * sc, 0.0220 * sc, 0.024 * sc],
      bPart, 0.0, 1.0, legColor, legStep, 0.0175 * sc, seedTag, 0.0, false
    );
    addClovenHoof(b, rng, xf(backFootLocal[0], backFootLocal[1], backFootLocal[2]), yawRad, sc, bPart, seedTag);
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
    vec3 winterGreyBrown = mix(vec3(luma * 0.92, luma * 0.85, luma * 0.76), albedo * vec3(0.72, 0.78, 0.84), 0.38);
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
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uNeckPivot'), 0.0, 0.98 * sc, 0.40 * sc);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), 0.0, 1.50 * sc, 0.80 * sc);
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
