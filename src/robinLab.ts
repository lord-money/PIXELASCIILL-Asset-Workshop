// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: European Robin (Erithacus rubecula) v1 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (ROBIN_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.14 m length, ~0.215 m wingspan)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Body, Round Head, Bright Orange-Red Face/Breast, Silvery Blue-Grey Margin,
//                                 Warm Olive-Brown Back, Soft White Belly, Flush Liquid Eyes, Slender Bill & Legs
//                             1 = Left Wing (Fluttering view — broad rounded olive-brown wing w/ buff covert bar)
//                             2 = Right Wing (Fluttering view — mirrored articulated wing)
//                             3 = Straight Moderately-Long Olive-Brown Tail (cocking / balancing rig)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = warm olive-brown crown/mantle/wing webs, dark tail & inner down core
//                           0.36..0.58 = velvety vivid orange-red bib & silvery blue-grey soft silk border
//                           0.59..0.84 = fluffy backlit white lower belly, buff flanks, warm underwings & snow dust
//                           0.88..1.00 = large liquid obsidian eye + catchlight, fine dark insectivore bill & pinkish-brown legs
//
// Built with every proven anti-artifact lock + Close-Up Anti-Split Micro-ASCII Freeze (128 px + 10x14 px anchored tiling > 14 px).

export type RobinView = 'perched' | 'winter_fluff' | 'foraging' | 'fluttering';
export type RobinBehavior = 'curious' | 'hop' | 'song' | 'inspect';
export type RobinWeather = 'clear' | 'breeze' | 'snow' | 'rain';
export type RobinTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type RobinCamPreset = 'hero' | 'front' | 'dorsal' | 'side' | 'portrait';
export type RobinAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RobinLabState {
  seed: number;
  view: RobinView;
  behavior: RobinBehavior;
  weather: RobinWeather;
  timePreset: RobinTimePreset;
  camPreset: RobinCamPreset;
  asciiMode: RobinAsciiMode;
  pointCount: number;
  fps: number;
}

export const ROBIN_STRIDE = 15;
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

export interface GeneratedRobinCloud {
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

  build(): GeneratedRobinCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / ROBIN_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE EUROPEAN ROBIN PALETTE (10572..10580.jpg!)
// Calibrated for pow(1/2.2) gamma so orange-red glows warmly & blue-grey border reads crisp!
// -----------------------------------------------------------------------------
const COL_ORANGE_CORE: Vec3  = [0.880, 0.225, 0.008]; // Bright iconic European Robin orange-red breast & face!
const COL_ORANGE_DEEP: Vec3  = [0.680, 0.135, 0.004]; // Rich warm tangerine-rust lower throat/side breast depth
const COL_ORANGE_SOFT: Vec3  = [0.920, 0.340, 0.024]; // Soft sunlit tangerine-amber feather tips
const COL_BLUE_GREY: Vec3    = [0.275, 0.315, 0.365]; // Iconic silvery-powder blue-grey border around orange bib! (10572, 10574, 10576, 10579!)
const COL_OLIVE_DARK: Vec3   = [0.125, 0.102, 0.056]; // Deep earthy olive-brown crown & mantle shadow
const COL_OLIVE_WARM: Vec3   = [0.225, 0.185, 0.105]; // Warm sunlit olive-brown back & uppertail coverts (10576, 10578)
const COL_WING_DARK: Vec3    = [0.068, 0.054, 0.036]; // Deep umber-brown flight feather webs (10572, 10575)
const COL_WING_BUFF: Vec3    = [0.380, 0.295, 0.170]; // Warm ochre-buff outer feather margins & covert wing-bar tips!
const COL_BELLY_WHITE: Vec3  = [0.890, 0.880, 0.855]; // Soft cotton-white lower belly (10573, 10577, 10579, 10580)
const COL_FLANK_BUFF: Vec3   = [0.410, 0.355, 0.255]; // Warm olive-buff lower flank shading
const COL_LEG_PINK: Vec3     = [0.240, 0.135, 0.105]; // Slender dusky pinkish-brown robin legs (10572, 10573, 10576)
const COL_SNOW_CRYSTAL: Vec3 = [0.960, 0.980, 1.000]; // Delicate winter frost/snowflake flecks (10579, 10580)

// -----------------------------------------------------------------------------
// SHARED EUROPEAN ROBIN HEAD + BODY PLUMAGE COLORING (EXACT 10572..10580.jpg!)
// Features: vivid orange-red forehead/lores/cheeks/throat/breast, iconic silvery blue-grey border
// framing the entire bib, warm olive-brown crown/mantle/back, pure soft white lower belly & olive-buff flanks!
// -----------------------------------------------------------------------------
function evalRobinBodyPlumage(
  s: number,      // 0 = rump/tail base, 0.45 = round chest/back, 0.84 = crown, 1.0 = bill root
  ca: number,     // cos(a): +/-1 = left/right flanks
  sa: number,     // sin(a): +1 = dorsal spine/crown, -1 = belly/breast/chin
  lx: number, ly: number, lz: number,
  winterSnow: boolean
): { col: Vec3; sub: number; glyph: number } {
  const absCa = Math.abs(ca);
  const fineFeather = (vnoise3(lx * 300, ly * 300, lz * 300) - 0.5) * 0.055;
  const edgeN = (vnoise3(lx * 210, ly * 210, lz * 210) - 0.5) * 0.022;
  const sN = s + edgeN;

  // Classic heart-shaped / shield-shaped orange-red bib + forehead & cheeks (10572, 10573, 10574, 10579!)
  //   * On the face (s > 0.78): covers forehead above bill (sa up to 0.50), lores, eyes, cheeks & chin!
  //   * On the breast (s in 0.42..0.78): wide bright orange shield dipping slightly deeper at center chest!
  const foreheadBib = smoothstepJS(0.84, 0.90, sN) * (1.0 - smoothstepJS(0.42, 0.56, sa)) * (1.0 - smoothstepJS(0.68, 0.86, absCa));
  const cheekBib = smoothstepJS(0.70, 0.76, sN) * (1.0 - smoothstepJS(0.16, 0.30, sa)) * (1.0 - smoothstepJS(0.68, 0.84, absCa));
  const breastDepth = 0.40 - (1.0 - absCa) * 0.07; // Rounded bottom contour of the orange breast shield!
  const breastBib = smoothstepJS(breastDepth, breastDepth + 0.06, sN) * (1.0 - smoothstepJS(-0.08, 0.08, sa))
                  * (1.0 - smoothstepJS(0.58 + (sN - 0.42) * 0.30, 0.76 + (sN - 0.42) * 0.25, absCa));

  const orangeAmt = clamp(Math.max(foreheadBib, Math.max(cheekBib, breastBib)), 0.0, 1.0);

  // Iconic SILVERY POWDER-BLUE-GREY BORDER wrapping right around the orange cheeks, neck sides & upper breast sides! (10572, 10574, 10576, 10579!)
  const borderZone = smoothstepJS(0.42, 0.50, sN) * (1.0 - smoothstepJS(0.86, 0.92, sN))
                   * smoothstepJS(-0.20, 0.05, sa) * (1.0 - smoothstepJS(0.44, 0.58, sa))
                   * smoothstepJS(0.52, 0.70, absCa);
  const crownGreyEdge = smoothstepJS(0.76, 0.86, sN) * (1.0 - smoothstepJS(0.90, 0.95, sN))
                      * smoothstepJS(0.32, 0.46, sa) * (1.0 - smoothstepJS(0.60, 0.74, sa));
  const blueGreyAmt = clamp(Math.max(borderZone, crownGreyEdge * 0.75) * (1.0 - orangeAmt * 0.92), 0.0, 1.0);

  if (orangeAmt > 0.42) {
    // Rich luminous European Robin orange-red plumage with silky warm variation (10573, 10574!)
    const centerBright = (1.0 - absCa * 0.45) * (1.0 - smoothstepJS(0.75, 0.96, sN) * 0.25);
    let c = mixCol(COL_ORANGE_DEEP, COL_ORANGE_CORE, smoothstepJS(0.42, 0.85, orangeAmt));
    c = mixCol(c, COL_ORANGE_SOFT, clamp(centerBright * 0.35 + fineFeather, 0.0, 1.0));
    return { col: c, sub: 0.44, glyph: 12 };
  }

  if (blueGreyAmt > 0.36) {
    // Soft silky silvery powder-blue-grey margin (10574, 10576, 10579!)
    const c = mixCol(COL_OLIVE_WARM, COL_BLUE_GREY, smoothstepJS(0.36, 0.82, blueGreyAmt));
    return { col: c, sub: 0.46, glyph: 12 };
  }

  // Dorsal warm olive-brown crown, nape, mantle & rump vs soft cotton-white lower belly & olive-buff flanks!
  const dorsalCut = (sN > 0.60) ? 0.14 : -0.06;
  if (sa > dorsalCut) {
    const crownShade = smoothstepJS(0.22, 0.88, sa);
    let c = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, crownShade * 0.78 + fineFeather);
    // Subtle winter snowflake dust flecks resting gently on top of crown & shoulders in Winter Fluff view (10579, 10580!)
    if (winterSnow && sa > 0.55) {
      const snowHash = vnoise3(lx * 320, ly * 320, lz * 320);
      if (snowHash > 0.80) {
        c = mixCol(c, COL_SNOW_CRYSTAL, smoothstepJS(0.80, 0.90, snowHash) * 0.88);
        return { col: c, sub: 0.78, glyph: 10 };
      }
    }
    return { col: c, sub: 0.26, glyph: 3 };
  } else {
    // Soft cotton-white lower belly blending smoothly into warm olive-buff flanks (10573, 10577, 10579, 10580!)
    const flankAmt = smoothstepJS(0.36, 0.82, absCa) * (1.0 - smoothstepJS(-0.92, -0.58, sa) * 0.45);
    const greyHighFlank = smoothstepJS(0.34, 0.56, sN) * smoothstepJS(0.62, 0.92, absCa) * smoothstepJS(-0.35, -0.02, sa);
    let c = mixCol(COL_BELLY_WHITE, COL_FLANK_BUFF, flankAmt * 0.85);
    c = mixCol(c, COL_BLUE_GREY, greyHighFlank * 0.65);
    return { col: c, sub: 0.68, glyph: 10 };
  }
}

// -----------------------------------------------------------------------------
// 1. LARGE LIQUID GLOSSY JET-BLACK ROBIN EYES + SLENDER DELICATE DARK INSECTIVORE BILL
//    Matched directly to ultra-macro portrait 10574.jpg & front portrait 10573.jpg!
//    Flush recessed (ZERO bug-eyes!) + deeply embedded bill root (ZERO forehead gap!)
// -----------------------------------------------------------------------------
function addRobinEyesAndBill(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  yawRad: number,
  pitchRad: number,
  partKind: number,
  rigParam: number
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);

  const xf = (lx: number, ly: number, lz: number): Vec3 => {
    const py = ly * cp - lz * sp;
    const pz = ly * sp + lz * cp;
    return [hx + (lx * cy + pz * sy) * scale, hy + py * scale, hz + (-lx * sy + pz * cy) * scale];
  };
  const xfn = (nx: number, ny: number, nz: number): Vec3 => {
    const py = ny * cp - nz * sp;
    const pz = ny * sp + nz * cp;
    return [nx * cy + pz * sy, py, -nx * sy + pz * cy];
  };

  // A) Large Soulful Liquid Obsidian Eyes with Subtle Pale-Orange Beaded Eyelid Ring & Sky Catchlight (10574.jpg!)
  for (const side of [-1, 1]) {
    // Seated flush inside the round robin head contour (zero dorsal bug-eye protrusion!)
    const ex = side * 0.0094;
    const ey = 0.0024;
    const ez = 0.0060;
    const eYaw = side * 0.48;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { rad: 0.0006, n: 8,  col: [0.005, 0.005, 0.008] as Vec3, sub: 0.99, out: 0.0015 },
      { rad: 0.0018, n: 18, col: [0.008, 0.008, 0.012] as Vec3, sub: 0.98, out: 0.0013 },
      { rad: 0.0028, n: 26, col: [0.018, 0.016, 0.020] as Vec3, sub: 0.96, out: 0.0009 },
      { rad: 0.0034, n: 28, col: [0.840, 0.360, 0.055] as Vec3, sub: 0.44, out: 0.0004 }, // Delicate warm pale-orange eye-ring (10574!)
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const du = Math.cos(a) * rg.rad;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * ec, dy * 120.0, es + 0.32);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0016 * scale, rigParam, 0.5, rg.sub);
      }
    }
    // Bright crisp sky reflection catchlight on upper-front cornea (10574, 10573!)
    const [cx, cy2, cz] = xf(ex + side * 0.0016 * ec, ey + 0.0010, ez + 0.0016 * es + 0.0006);
    const [cnx, cny, cnz] = xfn(side * ec, 0.42, es + 0.35);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.99, partKind, 0, 0.0012 * scale, rigParam, 0.5, 0.99);
  }

  // B) Fine Slender Pointed Dark Insectivore Bill (~1.25 cm exposed, deeply embedded into facial bristles — 10574.jpg!)
  const beakLen = 0.0155; // 3 mm embedded root + 12.5 mm exposed slender dark bill!
  const zBase = 0.0110;
  const steps = 22;
  for (let s = 0; s <= steps; ++s) {
    const t = s / steps;
    const taper = 1.0 - safePow(t, 0.92) * 0.93;
    const halfW = 0.0031 * taper;
    const halfHU = 0.0024 * taper;
    const halfHL = 0.0019 * taper;
    const zPos = zBase + t * beakLen;
    const yCulmen = 0.0004 - safePow(t, 1.8) * 0.0011; // Gentle delicate passerine tip curve (10574!)
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.40)));

    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const hh = sa >= 0 ? halfHU : halfHL;
      // Glossy dark charcoal-slate bill with subtle pale pinkish-horn base along lower mandible (10574.jpg!)
      const lowerBase = (sa < -0.15) ? (1.0 - smoothstepJS(0.08, 0.46, t)) : 0.0;
      const col = mixCol([0.026, 0.024, 0.030], [0.240, 0.185, 0.160], lowerBase * 0.72);
      const [px, py, pz] = xf(ca * halfW, yCulmen + sa * hh, zPos);
      const [nx, ny, nz] = xfn(ca * 1.3, sa, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0015 * scale * mix(1.0, 0.64, t), rigParam, 0.5, 0.95);
    }
  }
  void rng;
}

// -----------------------------------------------------------------------------
// 2. LONG, SLENDER, DELICATE PINKISH-BROWN PASSERINE LEGS & FINE TOES (10572, 10573, 10576, 10578!)
//    (In Winter Fluff Ball mode, legs are half-tucked warmly into the fluffy white belly!)
// -----------------------------------------------------------------------------
function addRobinLegs(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  mode: 'perched' | 'winter' | 'foraging' | 'flight',
  strideZ: number,
  partKind: number
): void {
  const clawCol: Vec3 = [0.025, 0.022, 0.024];

  // Soft white-buff tibial feather cuff at the very top of the thin leg (10572, 10573!)
  for (let i = 0; i < 22; ++i) {
    const a = (i / 22) * Math.PI * 2.0;
    const r = (0.0024 + rng() * 0.0024) * scale;
    const [cr, cg, cb] = jitterCol(COL_BELLY_WHITE, rng, 0.015);
    b.push(ox + Math.cos(a) * r, oy - rng() * 0.003 * scale, oz + Math.sin(a) * r,
           Math.cos(a), -0.35, Math.sin(a), cr, cg, cb, partKind, 12, 0.0026 * scale, 0.0, rng(), 0.66);
  }

  // Long thin delicate pinkish-brown tarsus (25 mm tall on alert perch, 11 mm peeking out in Winter Fluff!)
  const legLen = mode === 'flight' ? 0.010 : (mode === 'winter' ? 0.0125 : 0.0265);
  const footX = ox * 1.06;
  const footY = mode === 'flight' ? (oy - 0.004 * scale) : 0.002 * scale;
  const footZ = mode === 'flight' ? (oz - 0.010 * scale) : (oz + (0.009 + strideZ) * scale);

  const tSteps = mode === 'flight' ? 10 : 18;
  for (let s = 0; s <= tSteps; ++s) {
    const t = s / tSteps;
    const cx = mix(ox, footX, t);
    const cy = mix(oy, footY, t);
    const cz = mix(oz, footZ, t);
    const rad = 0.00125 * scale; // Noticeably slender delicate passerine tarsus!
    for (let k = 0; k < 6; ++k) {
      const a = (k / 6) * Math.PI * 2.0;
      const [r, g, bl] = jitterCol(COL_LEG_PINK, rng, 0.015);
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.1, Math.sin(a), r, g, bl, partKind, 0, 0.0015 * scale, 0.0, 0.5, 0.88);
    }
  }

  // Slender delicate passerine toes (3 forward, 1 long hind hallux — 10572, 10573!)
  const isGrasp = (mode === 'perched' || mode === 'winter');
  const toes: [number, number, number, number][] = mode === 'flight'
    ? [
        [ 0.16, -0.35, -0.92, 0.007],
        [-0.16, -0.35, -0.92, 0.007],
        [ 0.00, -0.45, -0.88, 0.008],
        [ 0.00, -0.22,  0.96, 0.006],
      ]
    : [
        [ 0.34, -0.06,  0.94, 0.0115],
        [ 0.00, -0.04,  0.99, 0.0140],
        [-0.34, -0.06,  0.94, 0.0115],
        [ 0.00, -0.08, -0.99, 0.0110],
      ];
  for (const [dx, dy, dz, toeLen] of toes) {
    for (let s = 0; s <= 12; ++s) {
      const t = s / 12;
      const curlY = isGrasp ? safePow(t, 1.9) * 0.0042 : safePow(t, 2.2) * 0.0012;
      const px = footX + dx * t * toeLen * scale;
      const py = Math.max(0.0, footY + (dy * t * toeLen - curlY) * scale);
      const pz = footZ + dz * t * toeLen * scale;
      const col = t > 0.74 ? clawCol : COL_LEG_PINK;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], partKind, 0, (t > 0.74 ? 0.0010 : 0.0014) * scale, 0.0, 0.5, 0.88);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. OVERLAPPING BROAD ROUNDED ROBIN FEATHER BLADE (TAIL & FLUTTERING WINGS)
// -----------------------------------------------------------------------------
function addRobinFeather(
  b: PointCloudBuilder,
  rng: () => number,
  root: Vec3,
  dir: Vec3,
  widthDir: Vec3,
  normUp: Vec3,
  length: number,
  maxWidth: number,
  curlUp: number,
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (u: number, v: number, surf: number) => { col: Vec3; sub: number; glyph: number },
  lenSteps: number,
  widSteps: number,
  ptScale: number,
  ptSizeBase = 0.0030
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    let env: number;
    if (u < 0.10) env = mix(0.74, 1.0, u / 0.10);
    else if (u < 0.74) env = mix(1.0, 0.90, (u - 0.10) / 0.64);
    else {
      const tt = (u - 0.74) / 0.26;
      env = Math.sqrt(Math.max(0.04, 1.0 - tt * tt)) * 0.90;
    }

    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = safePow(u, 2.0) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.08, 0.36, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0005 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.00044 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.00030 * ptScale;
        const jy = (rng() - 0.5) * 0.00020 * ptScale;
        const jz = (rng() - 0.5) * 0.00030 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.009);
        b.push(
          px0 + nx * thk + jx,
          py0 + ny * thk + jy,
          pz0 + nz * thk + jz,
          nx * surf + wx * v * 0.14,
          ny * surf + wy * v * 0.14,
          nz * surf + wz * v * 0.14,
          r, g, bl,
          partKind, styled.glyph, ptSizeBase * ptScale * mix(1.06, 0.86, u), rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 4. STANDING / PERCHED / WINTER FLUFF BALL / FLOOR FORAGING EUROPEAN ROBIN
//    Matched directly to 10572, 10573, 10574, 10575, 10576, 10577, 10578, 10579, 10580.jpg!
// -----------------------------------------------------------------------------
export function appendRobinGrounded(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  stance: 'perched' | 'winter_fluff' | 'foraging' = 'perched'
): void {
  const rng = createRng(seed ^ (stance === 'winter_fluff' ? 0x71b3c49d : (stance === 'foraging' ? 0x4e82a13b : 0x3a67f219)));
  const isWinter = stance === 'winter_fluff';
  const isForage = stance === 'foraging';

  // Posture parameters:
  //   * Alert Perch (10572, 10576, 10577): proud upright ~36-deg body pitch on slender legs, y = 0.056 m torso center!
  //   * Winter Fluff Ball (10579, 10580): puffed spherical cotton-puff orb huddled low on half-tucked legs!
  //   * Floor Foraging (10578): leaned low & forward (~-12 deg pitch) pecking forest floor litter!
  const bodyPitch = isForage ? -0.18 : (isWinter ? 0.44 : 0.64);
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = isWinter ? 0.044 : (isForage ? 0.052 : 0.058);

  const evalCenter = (s: number): { y: number; z: number; pitch: number } => {
    const az = mix(-0.040, isWinter ? 0.046 : 0.054, s);
    let wy = baseLiftY + az * sp;
    let wz = az * cp;
    if (!isForage) {
      const headT = smoothstepJS(0.64, 1.0, s);
      wz += headT * (isWinter ? 0.008 : 0.011);
      wy -= headT * (isWinter ? 0.006 : 0.004);
    } else {
      const headT = smoothstepJS(0.62, 1.0, s);
      wy -= headT * 0.016; // Dipping down to peck the forest floor (10578.jpg!)
      wz += headT * 0.006;
    }
    const targetHeadPitch = isForage ? -0.58 : (isWinter ? 0.04 : 0.08);
    const localPitch = mix(bodyPitch, targetHeadPitch, smoothstepJS(0.62, 0.94, s));
    return { y: wy, z: wz, pitch: localPitch };
  };

  const toWorldBody = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (baseLiftY + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNormBody = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // Plump round robin radii (inflating into the iconic adorable spherical "borb" ball in Winter Fluff!)
  const fluffX = isWinter ? 1.36 : 1.00;
  const fluffY = isWinter ? 1.24 : 1.00;
  const evalRadii = (s: number): { rx: number; ryTop: number; ryBot: number } => {
    const bodyEnv = Math.sin(safePow(clamp(s / 0.88, 0.0, 1.0), 0.72) * Math.PI);
    const headEnv = Math.sin(safePow(clamp((s - 0.56) / 0.44, 0.0, 1.0), 0.74) * Math.PI);
    const chestPlump = Math.sin(clamp((s - 0.10) / 0.68, 0.0, 1.0) * Math.PI) * (isWinter ? 0.0095 : 0.0052);
    const rx = Math.max(0.0042, (bodyEnv * 0.0235 * fluffX) + headEnv * 0.0138 * (1.0 - bodyEnv * (isWinter ? 0.72 : 0.48)) + chestPlump * 0.45);
    const ryTop = Math.max(0.0038, (bodyEnv * 0.0195 * (isWinter ? 1.16 : 1.0)) + headEnv * 0.0128 * (1.0 - bodyEnv * (isWinter ? 0.65 : 0.44)));
    const ryBot = Math.max(0.0038, (bodyEnv * 0.0240 * fluffY) + headEnv * 0.0112 * (1.0 - bodyEnv * (isWinter ? 0.70 : 0.48)) + chestPlump);
    return { rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Down Core (zero sky-bleed at extreme zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const ctr = evalCenter(s);
    const rad = evalRadii(s);
    const lc = Math.cos(ctr.pitch), ls = Math.sin(ctr.pitch);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? rad.ryTop : rad.ryBot) * 0.82;
      const col: Vec3 = sa > 0 ? COL_OLIVE_DARK : (s > 0.42 ? COL_ORANGE_DEEP : [0.55, 0.54, 0.52]);
      b.push(ca * rad.rx * 0.82 * scale, (ctr.y + sa * ry * lc) * scale, (ctr.z - sa * ry * ls) * scale,
             ca, sa * lc, -sa * ls, col[0], col[1], col[2], 0, 0, 0.0056 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Plump Robin Torso & Round Head (with Downy Fluffy Perimeter in Winter Fluff!)
  const sSteps = isWinter ? 116 : 106;
  const cSteps = isWinter ? 72 : 66;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const ctr = evalCenter(s);
    const rad = evalRadii(s);
    const lc = Math.cos(ctr.pitch), ls = Math.sin(ctr.pitch);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? rad.ryTop : rad.ryBot;
      // Soft downy puffed-feather micro-displacement on Winter Fluff Ball (10579, 10580.jpg!)
      const puffBump = isWinter
        ? (1.0 + (vnoise3(ca * 8.0, sa * 8.0, s * 14.0) - 0.5) * 0.13 * (1.0 - smoothstepJS(0.78, 0.96, s)))
        : 1.0;
      const lx = ca * rad.rx * puffBump;
      const lyLocal = sa * ry * puffBump;
      const px = lx * scale;
      const py = (ctr.y + lyLocal * lc) * scale;
      const pz = (ctr.z - lyLocal * ls + (rng() - 0.5) * 0.0006) * scale;
      const nx = ca / Math.max(rad.rx, 0.002);
      const ny = (sa / Math.max(ry, 0.002)) * lc + (s - 0.5) * 0.25 * ls;
      const nz = -(sa / Math.max(ry, 0.002)) * ls + (s - 0.5) * 0.25 * lc;

      const styled = evalRobinBodyPlumage(s, ca, sa, lx, lyLocal, mix(-0.040, 0.054, s), isWinter);
      const [r, g, bl] = jitterCol(styled.col, rng, 0.009);
      const rigP = s > 0.72 ? smoothstepJS(0.72, 0.92, s) * 0.16 : 0.0;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, styled.glyph, (isWinter ? 0.0038 : 0.0035) * scale, rigP, rng(), styled.sub);
    }
  }

  // B) LAYERED WARM OLIVE-BROWN FOLDED WING SHIELDS WITH CRISP BUFF FEATHER EDGES & COVERT BAR (10572, 10575, 10576, 10578!)
  for (const side of [-1, 1]) {
    const uSteps = 58;
    const vSteps = 26;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      const az = mix(0.016, -0.058, u);
      const wingDrop = -u * (isForage ? 0.002 : 0.005);
      const startAng = mix(0.28, 0.42, u);
      const endAng = mix(1.52, 0.96, safePow(u, 1.24));
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const ang = mix(startAng, endAng, v);
        const radX = mix(0.0250 * (isWinter ? 1.28 : 1.0), 0.0085, safePow(u, 1.28));
        const radY = mix(0.0210 * (isWinter ? 1.15 : 1.0), 0.0095, safePow(u, 1.25));
        const ax = side * Math.sin(ang) * radX;
        const ay = Math.cos(ang) * radY + wingDrop + 0.0015 * (1.0 - u);

        const [px, py, pz] = toWorldBody(ax, ay, az);
        const [nx, ny, nz] = toNormBody(side * Math.sin(ang), Math.cos(ang), -0.16);

        const isCoverts = u < 0.48;
        // Delicate warm buff-gold tip bar along the greater wing coverts (10572, 10578!)
        const covertBar = smoothstepJS(0.42, 0.46, u) * (1.0 - smoothstepJS(0.49, 0.53, u)) * smoothstepJS(0.15, 0.85, v);
        let col: Vec3;
        let sub = 0.28;
        let glyph = 3;
        if (isCoverts) {
          col = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, 0.68 + (1.0 - v) * 0.25);
          col = mixCol(col, COL_WING_BUFF, covertBar * 0.92);
          if (isWinter && v < 0.35 && vnoise3(ax * 280, ay * 280, az * 280) > 0.82) {
            col = mixCol(col, COL_SNOW_CRYSTAL, 0.85);
            sub = 0.78;
          }
        } else {
          // Layered folded olive-brown primary & secondary ribs with crisp pale buff outer edges (10572, 10575, 10576!)
          const rib = smoothstepJS(0.55, 0.90, Math.sin(v * 26.0 + u * 10.0));
          col = mixCol(COL_WING_DARK, COL_OLIVE_WARM, 0.35 * (1.0 - u));
          col = mixCol(col, COL_WING_BUFF, rib * 0.68);
          glyph = 7;
        }
        const [r, g, bl] = jitterCol(col, rng, 0.008);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0032 * scale * mix(1.0, 0.78, u), 0.0, rng(), sub);
      }
    }
  }

  // C) STRAIGHT MODERATELY-LONG OLIVE-BROWN ROBIN TAIL (~5.2 cm — gently cocked when foraging or alert! 10572, 10576, 10578!)
  const tailCock = isForage ? 0.32 : (isWinter ? -0.10 : 0.08);
  for (let i = 0; i < 10; ++i) {
    const u = (i / 9) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.052, 0.056, absU * absU) * scale; // Slight neat robin tail notch
    const root = toWorldBody(u * 0.0052, -0.0015, -0.038);
    const dir = toNormBody(u * 0.07, tailCock, -0.99);
    const wid = toNormBody(1.0, 0.0, u * 0.07);
    const nrm = toNormBody(0.0, 1.0, tailCock);
    addRobinFeather(
      b, rng, root, dir, wid, nrm, len, 0.0086 * scale, 0.0, 3, 0.0, 1.0,
      (t, v, surf) => {
        const edgeBuff = smoothstepJS(0.55, 0.95, Math.abs(v)) * 0.35;
        if (surf > 0) {
          let c = mixCol(COL_OLIVE_WARM, COL_WING_DARK, smoothstepJS(0.15, 0.85, t) * 0.65);
          c = mixCol(c, COL_WING_BUFF, edgeBuff);
          return { col: c, sub: 0.28, glyph: 7 };
        }
        return { col: mixCol([0.15, 0.13, 0.11], COL_BELLY_WHITE, (1.0 - smoothstepJS(0.0, 0.25, t)) * 0.82), sub: 0.34, glyph: 0 };
      },
      26, 6, scale, 0.0028
    );
  }

  // D) Flush Liquid Obsidian Eyes + Deeply Embedded Slender Dark Insectivore Bill + Long Slender Pinkish-Brown Legs!
  const hCtr = evalCenter(0.84);
  const headPitch = isForage ? 0.56 : (isWinter ? -0.02 : -0.04);
  addRobinEyesAndBill(b, rng, 0.0, hCtr.y * scale, hCtr.z * scale, scale, 0.0, headPitch, 0, 0.16);

  const legTopY = isWinter ? 0.0155 : 0.0295;
  const legMode = isWinter ? 'winter' : (isForage ? 'foraging' : 'perched');
  // Subtle natural stepping stride on alert perch & foraging (10576, 10578.jpg!)
  addRobinLegs(b, rng, -0.0085 * scale, legTopY * scale, -0.003 * scale, scale, legMode, isForage ? 0.007 : 0.003, 0);
  addRobinLegs(b, rng,  0.0085 * scale, legTopY * scale, -0.003 * scale, scale, legMode, isForage ? -0.006 : -0.002, 0);
}

// -----------------------------------------------------------------------------
// 5. SHRUB FLUTTERING EUROPEAN ROBIN (SHORT DARTING HOP-FLIGHT BETWEEN MOSSY LOGS & BRAMBLES!)
// -----------------------------------------------------------------------------
export function appendRobinFluttering(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x5d19e843);

  const bodyProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.042, 0.056, s);
    const bodyEnv = Math.sin(safePow(clamp(s / 0.88, 0.0, 1.0), 0.72) * Math.PI);
    const headEnv = Math.sin(safePow(clamp((s - 0.58) / 0.42, 0.0, 1.0), 0.74) * Math.PI);
    const rx = Math.max(0.0040, bodyEnv * 0.0205 + headEnv * 0.0132 * (1.0 - bodyEnv * 0.50));
    const ryTop = Math.max(0.0036, bodyEnv * 0.0175 + headEnv * 0.0122 * (1.0 - bodyEnv * 0.46));
    const ryBot = Math.max(0.0036, bodyEnv * 0.0210 + headEnv * 0.0108 * (1.0 - bodyEnv * 0.50));
    const yC = Math.sin(s * Math.PI) * 0.002 + smoothstepJS(0.68, 1.0, s) * 0.0022;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Inner Core
  for (let is = 1; is < 26; ++is) {
    const s = is / 26;
    const pr = bodyProfile(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.82;
      const col: Vec3 = sa > 0 ? COL_OLIVE_DARK : COL_ORANGE_DEEP;
      b.push(ca * pr.rx * 0.82 * scale, (pr.yC + sa * ry) * scale, pr.z * scale,
             ca, sa, 0.0, col[0], col[1], col[2], 0, 0, 0.0054 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Airborne Robin Body
  const spineSteps = Math.round(86 * detailMul);
  const circSteps = Math.round(56 * detailMul);
  for (let is = 0; is <= spineSteps; ++is) {
    const s = is / spineSteps;
    const pr = bodyProfile(s);
    for (let ic = 0; ic < circSteps; ++ic) {
      const a = (ic / circSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? pr.ryTop : pr.ryBot;
      const lx = ca * pr.rx;
      const ly = pr.yC + sa * ry;
      const lz = pr.z + (rng() - 0.5) * 0.0007;

      const styled = evalRobinBodyPlumage(s, ca, sa, lx, ly, lz, false);
      const [r, g, bl] = jitterCol(styled.col, rng, 0.009);
      const rigP = s > 0.74 ? smoothstepJS(0.74, 0.94, s) * 0.14 : 0.0;
      b.push(lx * scale, ly * scale, lz * scale,
             ca / Math.max(pr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.35,
             r, g, bl, 0, styled.glyph, 0.0035 * scale, rigP, rng(), styled.sub);
    }
  }

  // B) Flush Eyes, Slender Insectivore Bill & Tucked Pinkish-Brown Legs
  addRobinEyesAndBill(b, rng, 0.0, 0.0024 * scale, 0.041 * scale, scale, 0.0, 0.02, 0, 0.14);
  addRobinLegs(b, rng, -0.0065 * scale, -0.0175 * scale, -0.016 * scale, scale, 'flight', 0.0, 0);
  addRobinLegs(b, rng,  0.0065 * scale, -0.0175 * scale, -0.016 * scale, scale, 'flight', 0.0, 0);

  // C) BROAD ROUNDED WARM OLIVE-BROWN PASSERINE WINGS (~0.215 m wingspan)
  const wingSpan = 0.094;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.011 + s * wingSpan);
    const wristArch = Math.sin(safePow(clamp(s / 0.46, 0.0, 1.0), 0.78) * Math.PI * 0.5);
    const tipRound = safePow(Math.max(0.0, (s - 0.46) / 0.54), 1.40);
    const z = 0.016 + wristArch * 0.016 - tipRound * 0.028;
    const y = 0.006 + wristArch * 0.014 - tipRound * 0.006;
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const armSteps = Math.round(70 * detailMul);
    const covSteps = Math.round(24 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.76;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.036, 0.018, smoothstepJS(0.0, 0.76, s));
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.0046 * (1.0 - s * 0.55);
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.0040 * (1.0 - s * 0.65);
        const wx = lx0 + (rng() - 0.5) * 0.0006;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0006;
        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.28;
          if (surf > 0) {
            const tipBar = smoothstepJS(0.76, 0.88, c) * (1.0 - smoothstepJS(0.92, 1.0, c));
            col = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, 0.70 + (1.0 - c) * 0.22);
            col = mixCol(col, COL_WING_BUFF, tipBar * 0.85);
          } else {
            col = mixCol([0.74, 0.62, 0.44], [0.46, 0.38, 0.28], c * 0.65);
            sub = 0.66;
          }
          const [r, g, bl] = jitterCol(col, rng, 0.009);
          b.push(wx * scale, wy * scale, wz * scale,
                 side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
                 r, g, bl, wPart, surf > 0 ? 3 : 10, 0.0033 * scale, s, rng(), sub);
        }
      }
    }

    // 9 Overlapping Rounded Secondaries + 9 Rounded Primaries
    for (let i = 0; i < 9; ++i) {
      const f = i / 8;
      const s = mix(0.0, 0.42, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0004 - i * 0.00014) * scale, (rz - 0.014) * scale];
      const fLen = mix(0.038, 0.046, Math.sin(f * Math.PI * 0.80)) * scale;
      const fanOut = side * mix(-0.08, 0.14, f);
      addRobinFeather(
        b, rng, root, [fanOut, -0.02, -0.96], [side * 0.96, 0.0, fanOut], [0.0, 1.0, 0.04],
        fLen, 0.0155 * scale, -0.001 * scale, wPart, s, clamp(s + 0.08, 0.0, 1.0),
        (u, v, surf) => {
          if (surf > 0) {
            const outerBuff = smoothstepJS(0.15, 0.65, v) * 0.60;
            return { col: mixCol(COL_WING_DARK, COL_WING_BUFF, outerBuff * (1.0 - u * 0.35)), sub: 0.28, glyph: 7 };
          }
          return { col: mixCol([0.32, 0.28, 0.24], [0.16, 0.14, 0.12], u * 0.75), sub: 0.70, glyph: 7 };
        },
        Math.round(22 * detailMul), Math.round(9 * detailMul), scale, 0.0030
      );
    }

    for (let p = 0; p < 9; ++p) {
      const pf = p / 8;
      const s = mix(0.43, 0.76, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0004 - p * 0.00014) * scale, (rz - mix(0.013, 0.003, pf)) * scale];
      const fanAng = mix(-1.26, -0.24, safePow(pf, 0.86));
      const env = Math.sin(clamp(0.24 + pf * 0.72, 0.0, 1.0) * Math.PI);
      const fLen = mix(0.044, 0.058, env) * scale;
      addRobinFeather(
        b, rng, root, [side * Math.cos(fanAng), 0.04 * pf, Math.sin(fanAng)],
        [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)], [0.0, 1.0, 0.0],
        fLen, mix(0.0145, 0.0105, pf) * scale, 0.002 * pf * scale, wPart, s, clamp(s + 0.24, 0.0, 1.0),
        (u, v, surf) => {
          if (surf > 0) {
            const outerBuff = smoothstepJS(0.18, 0.68, v) * (1.0 - smoothstepJS(0.65, 0.95, u)) * 0.58;
            return { col: mixCol(COL_WING_DARK, COL_WING_BUFF, outerBuff), sub: 0.28, glyph: 7 };
          }
          return { col: mixCol([0.34, 0.30, 0.25], [0.14, 0.12, 0.11], u * 0.80), sub: 0.72, glyph: 7 };
        },
        Math.round(24 * detailMul), Math.round(9 * detailMul), scale, 0.0029
      );
    }
  }

  // D) Fanned Straight Olive-Brown Tail
  for (let i = 0; i < 12; ++i) {
    const u = (i / 11) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.052, 0.056, absU * absU) * scale;
    const spreadAng = u * 0.34;
    const root: Vec3 = [u * 0.0055 * scale, -0.001 * scale, -0.038 * scale];
    addRobinFeather(
      b, rng, root, [Math.sin(spreadAng), -0.03, -Math.cos(spreadAng)],
      [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)], [0.0, 1.0, -0.03],
      len, 0.0095 * scale, 0.0, 3, 0.0, 1.0,
      (t, v, surf) => {
        if (surf > 0) {
          return { col: mixCol(COL_OLIVE_WARM, COL_WING_DARK, smoothstepJS(0.15, 0.85, t) * 0.65), sub: 0.28, glyph: 7 };
        }
        return { col: mixCol([0.18, 0.16, 0.14], COL_BELLY_WHITE, (1.0 - smoothstepJS(0.0, 0.28, t)) * 0.85), sub: 0.36, glyph: 0 };
      },
      Math.round(24 * detailMul), Math.round(6 * detailMul), scale, 0.0028
    );
  }
}

export function generateRobinScene(seed: number, view: RobinView): GeneratedRobinCloud {
  const b = new PointCloudBuilder();
  if (view === 'perched') {
    appendRobinGrounded(b, seed, 1.0, 'perched');
  } else if (view === 'winter_fluff') {
    appendRobinGrounded(b, seed, 1.0, 'winter_fluff');
  } else if (view === 'foraging') {
    appendRobinGrounded(b, seed, 1.0, 'foraging');
  } else {
    appendRobinFluttering(b, seed, 1.0, 1.0);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SILKY ROBIN PLUMAGE + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.012, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.016, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.42), cMask * 0.24);
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.16;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const ROBIN_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=partKind, y=glyphId, z=size, w=rigParam
layout(location = 4) in vec2 aLife; // x=animSeed, y=subTag

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uWind;
uniform float uWet;
uniform float uSnowFluff;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform float uWingFlap;
uniform float uTailCock;
uniform float uHeadYaw;
uniform float uHeadTilt;
uniform float uHeadPitch;
uniform float uSongPulse;
uniform float uIsAirborne;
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

  // Dynamic subtle cold-weather feather puffing when Snow weather is active!
  if (uSnowFluff > 0.05 && part < 0.5) {
    float torsoMask = smoothstep(0.02, 0.075, pos.y) * (1.0 - smoothstep(0.08, 0.11, pos.y));
    pos += N * (0.0024 * uSnowFluff * torsoMask);
  }

  if (uIsAirborne > 0.5) {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.011;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float outerSpan = max(0.0, rig - 0.38);
      float flapAng = side * (uWingFlap * (0.72 + 0.55 * rig) + 0.06);
      float whip = sin(uTime * 18.0 + animSeed * 19.0) * 0.0009 * outerSpan * (0.35 + uWind) * activeM;
      lp = rotZ(lp, flapAng);
      lp.y += whip + outerSpan * outerSpan * uWingFlap * 0.016;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.001, -0.038);
      tp = rotX(tp, uTailCock);
      N = rotX(N, uTailCock);
      pos = tp + vec3(0.0, -0.001, -0.038);
    } else if (rig > 0.05) {
      vec3 hp = pos - vec3(0.0, 0.002, 0.041);
      hp = rotY(hp, uHeadYaw * 0.45);
      N = rotY(N, uHeadYaw * 0.45);
      pos = hp + vec3(0.0, 0.002, 0.041);
    }
    pos = rotZ(pos, uBodyAngles.z);
    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(rotZ(N, uBodyAngles.z), uBodyAngles.y), uBodyAngles.x));
  } else {
    // Grounded Robin: lively breathing, Dawn Song throat puff, curious head-cocking & snappy robin tail-flick!
    float breath = sin(uTime * 3.4) * 0.0006 * activeM;
    float songInflate = uSongPulse * 0.0024 * smoothstep(0.04, 0.085, pos.y) * max(0.0, pos.z * 25.0);
    pos.y += breath * smoothstep(0.02, 0.08, pos.y);
    pos += N * songInflate;

    if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, 0.038, -0.034);
      tp = rotX(tp, uTailCock);
      N = rotX(N, uTailCock);
      pos = tp + vec3(0.0, 0.038, -0.034);
    } else if (rig > 0.05) {
      // Iconic European Robin curious head-cock (yaw + side tilt + gentle pitch!)
      vec3 pivot = vec3(0.0, 0.082, 0.032);
      vec3 hp = pos - pivot;
      hp = rotY(rotX(rotZ(hp, uHeadTilt), uHeadPitch), uHeadYaw);
      N = rotY(rotX(rotZ(N, uHeadTilt), uHeadPitch), uHeadYaw);
      pos = hp + pivot;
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

  // Soft Velvety Passerine Feather Rim Sheen + Liquid Glossy Obsidian Eye Specular!
  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isSoftDown = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float isOrangeSilk = smoothstep(0.38, 0.44, subTag) * (1.0 - smoothstep(0.54, 0.60, subTag));
  float fresnel = pow(1.0 - ndv, 2.5);

  float spec = (isGloss * 1.28 + uWet * 0.16) * pow(ndh, mix(36.0, 118.0, isGloss));
  float velvetRim = (isSoftDown * 0.30 + isOrangeSilk * 0.22) * fresnel * max(L.y + 0.35, 0.0);

  vec3 hemi = mix(vec3(0.065, 0.068, 0.058), uSkyCol * 0.42 + vec3(0.045, 0.055, 0.068), N.y * 0.5 + 0.5) * 0.60;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.22);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.12, 1.04, 0.94) * velvetRim * uSunCol;

  lit = lit / (lit + vec3(0.74));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.020);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.14, 0.42, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const ROBIN_FS = `#version 300 es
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

export class RobinLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RobinLabState) => void;
  private skyProg: WebGLProgram;
  private robinProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.86;
  private camPitch = 0.14;
  private camDist = 0.22;
  private camTarget: Vec3 = [0.0, 0.056, 0.006];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RobinLabState = {
    seed: 20261216,
    view: 'perched',
    behavior: 'curious',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RobinLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.robinProg = compileProgram(gl, ROBIN_VS, ROBIN_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.08, 1.40);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.08, 1.40);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRobinScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = ROBIN_STRIDE * 4;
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

  setView(view: RobinView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setBehavior(b: RobinBehavior): void {
    this.state.behavior = b;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RobinAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: RobinWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: RobinTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: RobinCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: RobinCamPreset): void {
    const isAir = this.state.view === 'fluttering';
    const cy = isAir ? 0.0 : (this.state.view === 'winter_fluff' ? 0.048 : 0.056);
    if (c === 'front') {
      // Adorable plump front-on portrait matching 10573.jpg & 10579.jpg!
      this.camYaw = 0.06; this.camPitch = 0.06; this.camDist = isAir ? 0.25 : 0.19;
      this.camTarget = [0.0, cy, 0.01];
    } else if (c === 'dorsal') {
      this.camYaw = 2.58; this.camPitch = 0.72; this.camDist = isAir ? 0.26 : 0.21;
      this.camTarget = [0.0, cy, -0.005];
    } else if (c === 'side') {
      this.camYaw = 1.48; this.camPitch = 0.06; this.camDist = isAir ? 0.24 : 0.20;
      this.camTarget = [0.0, cy, 0.0];
    } else if (c === 'portrait') {
      // Macro portrait matching 10574.jpg!
      this.camYaw = 0.92; this.camPitch = 0.05; this.camDist = 0.115;
      this.camTarget = isAir ? [0.0, 0.004, 0.042] : [0.0, this.state.view === 'winter_fluff' ? 0.066 : (this.state.view === 'foraging' ? 0.036 : 0.080), 0.036];
    } else {
      if (isAir) {
        this.camYaw = 0.88; this.camPitch = 0.18; this.camDist = 0.26;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (this.state.view === 'winter_fluff') {
        this.camYaw = 0.36; this.camPitch = 0.08; this.camDist = 0.20;
        this.camTarget = [0.0, 0.048, 0.006];
      } else if (this.state.view === 'foraging') {
        this.camYaw = 0.92; this.camPitch = 0.28; this.camDist = 0.21;
        this.camTarget = [0.0, 0.042, 0.006];
      } else {
        this.camYaw = 0.86; this.camPitch = 0.14; this.camDist = 0.21;
        this.camTarget = [0.0, 0.056, 0.006];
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
    gl.clearColor(0.02, 0.03, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.50, 0.74, 0.44];
    let sunCol: Vec3 = [1.34, 1.28, 1.18];
    let skyCol: Vec3 = [0.58, 0.78, 0.98];
    let zenith: Vec3 = [0.22, 0.48, 0.84];
    let horizon: Vec3 = [0.64, 0.79, 0.94];

    if (this.state.weather === 'snow' || this.state.view === 'winter_fluff') {
      zenith = [0.52, 0.58, 0.66]; horizon = [0.80, 0.84, 0.89];
      skyCol = [0.76, 0.80, 0.86]; sunCol = [1.18, 1.20, 1.24];
    }
    if (this.state.timePreset === 'golden') {
      sunDir = [0.66, 0.42, 0.62]; sunCol = [1.44, 1.10, 0.76];
      zenith = [0.18, 0.38, 0.72]; horizon = [0.80, 0.72, 0.64];
      skyCol = [0.74, 0.72, 0.70];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.24, 0.52]; sunCol = [1.34, 0.88, 0.60];
      zenith = [0.14, 0.26, 0.54]; horizon = [0.84, 0.58, 0.44];
      skyCol = [0.76, 0.62, 0.60];
    } else if (this.state.timePreset === 'night') {
      sunDir = [-0.45, 0.52, -0.72]; sunCol = [0.22, 0.28, 0.46];
      zenith = [0.02, 0.03, 0.08]; horizon = [0.05, 0.08, 0.16];
      skyCol = [0.10, 0.14, 0.26];
    }

    const wind = this.state.weather === 'breeze' ? 0.38 : (this.state.weather === 'clear' ? 0.12 : 0.45);
    const wet = this.state.weather === 'rain' ? 0.85 : 0.0;
    const snowFluff = this.state.weather === 'snow' ? 1.0 : 0.0;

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
    const proj = perspectiveMat(fovY, w / h, 0.015, 25.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const isAir = this.state.view === 'fluttering';
    const isStill = this.state.behavior === 'inspect';

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0, bodyBank = 0.0;
    let wingFlap = 0.0, tailCock = 0.0, headYaw = 0.0, headTilt = 0.0, headPitch = 0.0, songPulse = 0.0;

    if (isStill) {
      wingFlap = isAir ? -0.18 : 0.0;
    } else if (isAir) {
      wingFlap = Math.sin(elapsed * 15.0) * 0.54;
      bodyOffset = [Math.sin(elapsed * 1.4) * 0.014, Math.sin(elapsed * 3.0) * 0.008, 0.0];
      bodyBank = 0.36 * Math.sin(elapsed * 1.4);
      bodyPitch = -0.06 + Math.cos(elapsed * 15.0) * 0.04;
      tailCock = -0.10;
    } else if (this.state.behavior === 'curious') {
      // Iconic European Robin curious head-cocking & snappy tail flick!
      const stepPhase = Math.sin(elapsed * 0.95);
      headYaw = Math.tanh(stepPhase * 2.6) * 0.42;
      headTilt = Math.tanh(Math.sin(elapsed * 0.72 + 0.8) * 2.4) * 0.24; // Classic cute side head-cock!
      headPitch = Math.sin(elapsed * 1.35) * 0.08;
      tailCock = Math.pow(Math.max(0.0, Math.sin(elapsed * 1.55)), 14.0) * 0.28; // Quick robin tail-bob!
    } else if (this.state.behavior === 'hop') {
      // Lively elastic two-footed robin hops along a mossy log!
      const cyc = (elapsed * 1.05) % 1.0;
      const inAir = cyc < 0.36;
      const u = inAir ? (cyc / 0.36) : 0.0;
      const hopArc = inAir ? Math.sin(u * Math.PI) : 0.0;
      bodyOffset = [0.0, hopArc * 0.032, Math.sin(elapsed * 0.85) * 0.018];
      bodyPitch = inAir ? (0.14 - u * 0.26) : 0.0;
      tailCock = inAir ? 0.22 : (Math.max(0.0, 0.14 - (cyc - 0.36) * 0.5) * 1.4);
      headYaw = Math.sin(elapsed * 1.6) * 0.22;
      headTilt = Math.sin(elapsed * 1.1) * 0.12;
    } else {
      // 'song': Proud dawn robin song — lifted head, pulsing orange throat & tail flick!
      headPitch = -0.22 - Math.abs(Math.sin(elapsed * 6.5)) * 0.06;
      headYaw = Math.sin(elapsed * 0.85) * 0.26;
      songPulse = 0.5 + 0.5 * Math.sin(elapsed * 14.0);
      tailCock = 0.12 + Math.sin(elapsed * 3.2) * 0.06;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.robinProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.robinProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.robinProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uSnowFluff'), snowFluff);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.robinProg, 'uBodyAngles'), bodyYaw, bodyPitch, bodyBank);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uTailCock'), tailCock);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadYaw'), headYaw);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadTilt'), headTilt);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadPitch'), headPitch);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uSongPulse'), songPulse);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uIsAirborne'), isAir ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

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
