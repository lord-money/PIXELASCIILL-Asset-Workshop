// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Common Kingfisher (Alcedo atthis) v1 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (KINGFISHER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.26 m wingspan × ~0.165 m length incl. 4.2 cm dagger beak)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Body, Big Head, Cyan-Speckled Teal Crown, Orange Cheeks, Azure Malar,
//                                 White Neck Patch & Chin, Electric Cyan Back Stripe, Burnt-Orange Chest,
//                                 Dagger Bill, Tiny Coral-Red Feet & Minnow Catch
//                             1 = Left Broad Rounded Paddle Wing (cyan-spotted teal coverts, turquoise-striped dark primaries, golden-orange underwing)
//                             2 = Right Broad Rounded Paddle Wing (mirrored articulated wing)
//                             3 = Stubby 12-Feather Electric Cobalt-Blue Tail (articulated pitch/fan)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = matte dark charcoal-slate flight feather webs, inner down core & tiny black claws
//                           0.36..0.58 = electric iridescent turquoise/petrol-teal/azure-cyan plumage (Fresnel color shift!)
//                           0.59..0.84 = warm backlit translucent smoky underwing feathers, vivid orange belly & pure white throat/neck patch
//                           0.88..1.00 = glossy obsidian eye + specular catchlight, straight black dagger beak, coral-red feet & silver minnow scales
//
// Built with all proven anti-artifact locks + Close-Up Anti-Split Micro-ASCII Freeze (128 px + 10x14 px anchored tiling > 14 px).

export type KingfisherView = 'darting' | 'perched' | 'plunging' | 'catch';
export type KingfisherFlightMode = 'hover' | 'river_bolt' | 'fast_flap' | 'inspect';
export type KingfisherWeather = 'clear' | 'breeze' | 'storm' | 'rain';
export type KingfisherTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type KingfisherCamPreset = 'hero' | 'underside' | 'dorsal' | 'side' | 'portrait';
export type KingfisherAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface KingfisherLabState {
  seed: number;
  view: KingfisherView;
  flightMode: KingfisherFlightMode;
  weather: KingfisherWeather;
  timePreset: KingfisherTimePreset;
  camPreset: KingfisherCamPreset;
  asciiMode: KingfisherAsciiMode;
  pointCount: number;
  fps: number;
}

export const KINGFISHER_STRIDE = 15;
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

function posMod(x: number): number {
  const m = x % 1.0;
  return m < 0.0 ? m + 1.0 : m;
}

type Vec3 = [number, number, number];

function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

function jitterCol(c: Vec3, rng: () => number, amp = 0.012): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

export interface GeneratedKingfisherCloud {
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

  build(): GeneratedKingfisherCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / KINGFISHER_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE COMMON KINGFISHER PALETTE (10558..10567.jpg)
// Calibrated for pow(1/2.2) gamma so teal stays jewel-deep & orange glows fiery-burnt!
// -----------------------------------------------------------------------------
const COL_TEAL_DARK: Vec3      = [0.005, 0.052, 0.072]; // Deep emerald-petrol crown/mantle base
const COL_TEAL_MID: Vec3       = [0.008, 0.145, 0.205]; // Rich sea-teal wing coverts & scapulars
const COL_AZURE_MALAR: Vec3    = [0.007, 0.175, 0.440]; // Vivid electric azure-blue cheek stripe & tail
const COL_CYAN_ELECTRIC: Vec3  = [0.032, 0.540, 0.840]; // Dazzling glowing sky-cyan back stripe & crown flecks!
const COL_CYAN_SPOT: Vec3      = [0.045, 0.480, 0.720]; // Shimmering turquoise wing-covert pearls
const COL_ORANGE_DEEP: Vec3    = [0.540, 0.110, 0.008]; // Rich burnt-chestnut upper breast & ear coverts
const COL_ORANGE_VIVID: Vec3   = [0.790, 0.215, 0.012]; // Vivid fiery burnt-orange chest & belly (10564..10566)
const COL_ORANGE_GOLD: Vec3    = [0.890, 0.355, 0.028]; // Warm sunlit golden-orange belly & underwing lining
const COL_SNOW_WHITE: Vec3     = [0.920, 0.905, 0.865]; // Pure crisp snow-white neck patch & chin!
const COL_WING_CHARCOAL: Vec3  = [0.028, 0.027, 0.034]; // Glossy dark charcoal-slate flight feather inner web
const COL_WING_TURQ_WEB: Vec3  = [0.012, 0.265, 0.425]; // Electric turquoise outer-web stripe on primaries (10558, 10559, 10567!)
const COL_UNDER_REM: Vec3      = [0.165, 0.155, 0.162]; // Translucent warm smoky slate underwing primaries
const COL_CORAL_FOOT: Vec3     = [0.840, 0.115, 0.032]; // Iconic bright coral-red syndactyl feet (10565, 10562!)

// -----------------------------------------------------------------------------
// 1. GLOSSY OBSIDIAN EYES + LONG STRAIGHT RAZOR-POINTED DAGGER BEAK (+ OPTIONAL MINNOW CATCH!)
//    Directly modeled from 10564, 10566, 10565, 10561.jpg
// -----------------------------------------------------------------------------
function addKingfisherEyesAndDaggerBeak(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  yawRad: number,
  pitchRad: number,
  withMinnow: boolean,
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

  // A) Glossy Jet-Black Bead Eyes with Crisp White Catchlight & Dark Orbital Rim (10564, 10566!)
  for (const side of [-1, 1]) {
    const ex = side * 0.0102;
    const ey = 0.0024;
    const ez = 0.0068;
    const eYaw = side * 0.44;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { rad: 0.0006, n: 6,  col: [0.006, 0.006, 0.009] as Vec3, sub: 0.99, out: 0.0022 },
      { rad: 0.0016, n: 16, col: [0.010, 0.009, 0.013] as Vec3, sub: 0.98, out: 0.0020 },
      { rad: 0.0026, n: 24, col: [0.022, 0.018, 0.020] as Vec3, sub: 0.96, out: 0.0015 },
      { rad: 0.0032, n: 28, col: [0.055, 0.055, 0.062] as Vec3, sub: 0.28, out: 0.0008 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const du = Math.cos(a) * rg.rad;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * ec, dy * 130.0, es + 0.28);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0018 * scale, rigParam, 0.5, rg.sub);
      }
    }
    // Bright crisp sunlit sky reflection catchlight on upper-front cornea (10564, 10566!)
    const [cx, cy2, cz] = xf(ex + side * 0.0023 * ec, ey + 0.0010, ez + 0.0023 * es + 0.0006);
    const [cnx, cny, cnz] = xfn(side * ec, 0.42, es + 0.35);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.99, partKind, 0, 0.0012 * scale, rigParam, 0.5, 0.99);
  }

  // B) ICONIC LONG STRAIGHT LATERALLY-COMPRESSED BLACK DAGGER BEAK (~4.2 cm! Matching 10563..10567!)
  //    Upper mandible: glossy slate-black with cool steel-blue culmen sheen
  //    Lower mandible: glossy slate-black with subtle warm coral-amber proximal base (10563, 10565, 10566!)
  const openGap = withMinnow ? 0.085 : 0.0;
  const beakLen = 0.042;
  const steps = 42;
  for (let s = 0; s <= steps; ++s) {
    const t = s / steps; // 0 = bill base at face, 1 = needle-sharp dagger tip
    const zBase = 0.0155;
    const taper = 1.0 - safePow(t, 0.96) * 0.94;
    const halfW = 0.0046 * taper; // Narrow, laterally compressed razor dagger!
    const halfHU = 0.0042 * taper;
    const halfHL = 0.0036 * taper;

    // Upper mandible (straight culmen tapering to needle tip)
    const zU = zBase + Math.cos(-openGap * 0.55) * (t * beakLen);
    const yU = 0.0014 - Math.sin(-openGap * 0.55) * (t * beakLen) - safePow(t, 1.6) * 0.0010;
    const ringN = Math.max(8, Math.round(16 * (1.0 - t * 0.42)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI; // Top half (0..PI)
      const ca = Math.cos(a), sa = Math.sin(a);
      const ridgePinch = 1.0 - sa * 0.36; // Crisp dorsal culmen keel!
      const lx = ca * halfW * ridgePinch;
      const ly = yU + sa * halfHU;
      // Subtle cool steel-blue sky sheen along dorsal ridge, dark glossy charcoal sides (10566.jpg!)
      const culmenSheen = smoothstepJS(0.55, 0.95, sa) * (1.0 - t * 0.35);
      const col = mixCol([0.024, 0.026, 0.034], [0.055, 0.115, 0.210], culmenSheen * 0.72);
      const [px, py, pz] = xf(lx, ly, zU);
      const [nx, ny, nz] = xfn(ca * 1.4, sa, 0.22);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0018 * scale * mix(1.0, 0.65, t), rigParam, 0.5, 0.96);
    }

    // Lower mandible (straight lower dagger edge with subtle warm coral-amber basal wash — 10563, 10565, 10566!)
    const zL = zBase - 0.001 + Math.cos(openGap * 0.75) * (t * (beakLen - 0.001));
    const yL = 0.0006 - Math.sin(openGap * 0.75) * (t * (beakLen - 0.001));
    for (let k = 0; k < ringN; ++k) {
      const a = Math.PI + (k / ringN) * Math.PI; // Bottom half (PI..2PI)
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * halfW * (1.0 - Math.abs(sa) * 0.25);
      const ly = yL + sa * halfHL;
      // Subtle coral-orange base on lower mandible (classic female / photorealistic detail in 10563, 10565, 10561!)
      const orangeBase = (1.0 - smoothstepJS(0.10, 0.48, t)) * smoothstepJS(0.15, 0.65, -sa);
      const col = mixCol([0.022, 0.022, 0.028], [0.640, 0.155, 0.024], orangeBase * 0.78);
      const [px, py, pz] = xf(lx, ly, zL);
      const [nx, ny, nz] = xfn(ca * 1.4, sa, 0.20);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0017 * scale * mix(1.0, 0.65, t), rigParam, 0.5, 0.94);
    }
  }

  // C) SHIMMERING OLIVE-SILVER RIVER MINNOW CLAMPED ACROSS THE DAGGER BILL (Minnow Catch View — 10561.jpg!)
  if (withMinnow) {
    const mx0 = 0.0, my0 = -0.0005, mz0 = 0.044;
    const fishLen = 0.038;
    const fSteps = 34;
    for (let is = 0; is <= fSteps; ++is) {
      const u = is / fSteps; // 0 = fish snout (-x), 1 = forked tail fin (+x)
      const fx = mx0 + (u - 0.42) * fishLen;
      // Slight wriggling S-bend of freshly caught minnow!
      const wriggleZ = Math.sin(u * Math.PI * 1.6) * 0.0028;
      const wriggleY = -safePow(Math.abs(u - 0.42), 1.6) * 0.0045;
      const isTailFin = u > 0.78;
      const bodyEnv = isTailFin
        ? mix(0.24, 0.85, (u - 0.78) / 0.22)
        : Math.sin(safePow(u / 0.80, 0.72) * Math.PI);
      const fHalfH = 0.0052 * Math.max(0.16, bodyEnv);
      const fHalfW = (isTailFin ? 0.0008 : 0.0028 * Math.max(0.15, bodyEnv));
      const cN = isTailFin ? 8 : 14;
      for (let ic = 0; ic < cN; ++ic) {
        const a = (ic / cN) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Forked fish tail notch at center of tail fin!
        if (isTailFin && u > 0.88 && Math.abs(sa) < (u - 0.88) * 5.2) continue;
        const ly = my0 + wriggleY + sa * fHalfH;
        const lz = mz0 + wriggleZ + ca * fHalfW;
        let col: Vec3;
        let sub = 0.94;
        if (isTailFin) {
          col = [0.58, 0.62, 0.56];
          sub = 0.72;
        } else if (sa > 0.25) {
          col = [0.16, 0.20, 0.11]; // Olive-bronze minnow back (10561.jpg!)
        } else if (sa > -0.15) {
          col = [0.68, 0.74, 0.76]; // Shimmering silver lateral stripe!
        } else {
          col = [0.88, 0.90, 0.92]; // Bright silvery-white minnow belly!
        }
        // Tiny dark fish eye near snout
        if (u > 0.10 && u < 0.22 && sa > 0.0 && sa < 0.55 && Math.abs(ca) > 0.65) {
          col = [0.02, 0.02, 0.03];
        }
        const [r, g, bl] = jitterCol(col, rng, 0.015);
        const [px, py, pz] = xf(fx, ly, lz);
        const [nx, ny, nz] = xfn(0.0, sa, ca);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, 10, 0.0018 * scale, rigParam, rng(), sub);
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 2. TINY BRIGHT CORAL-RED SYNDACTYL KINGFISHER FEET (10565, 10562, 10560.jpg)
//    Super short stubby coral-red legs + compact curled toes with tiny dark claws!
// -----------------------------------------------------------------------------
function addKingfisherFeet(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  perched: boolean,
  partKind: number
): void {
  const clawCol: Vec3 = [0.03, 0.025, 0.025];

  // Fluffy burnt-orange ankle feather tuft concealing upper tibia (10565.jpg!)
  for (let i = 0; i < 24; ++i) {
    const a = (i / 24) * Math.PI * 2.0;
    const r = (0.0024 + rng() * 0.0024) * scale;
    const [cr, cg, cb] = jitterCol(COL_ORANGE_VIVID, rng, 0.02);
    b.push(ox + Math.cos(a) * r, oy - rng() * 0.0025 * scale, oz + Math.sin(a) * r,
           Math.cos(a), -0.35, Math.sin(a), cr, cg, cb, partKind, 12, 0.0028 * scale, 0.0, rng(), 0.62);
  }

  // Very short bright coral-red tarsus (~7.5 mm exposed perched, ~4.5 mm tucked!)
  const legLen = perched ? 0.0078 : 0.0048;
  const dirY = perched ? -0.94 : -0.35;
  const dirZ = perched ?  0.30 : -0.93;
  for (let s = 0; s <= 10; ++s) {
    const t = s / 10;
    const cy = oy + dirY * t * legLen * scale;
    const cz = oz + dirZ * t * legLen * scale;
    const rad = 0.0017 * scale;
    for (let k = 0; k < 8; ++k) {
      const a = (k / 8) * Math.PI * 2.0;
      const [r, g, bl] = jitterCol(COL_CORAL_FOOT, rng, 0.015);
      b.push(ox + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.1, Math.sin(a), r, g, bl, partKind, 0, 0.0017 * scale, 0.0, 0.5, 0.90);
    }
  }

  // Tightly curled syndactyl bright coral-red toes (2 fused forward toes + 1 outer + 1 short back toe!)
  const fx = ox;
  const fy = oy + dirY * legLen * scale;
  const fz = oz + dirZ * legLen * scale;
  const toes: [number, number, number, number][] = perched
    ? [
        [ 0.26, -0.18,  0.94, 0.0092],
        [ 0.00, -0.14,  0.98, 0.0102],
        [-0.24, -0.18,  0.94, 0.0086],
        [ 0.00, -0.24, -0.95, 0.0070],
      ]
    : [
        [ 0.20, -0.36, -0.90, 0.0056],
        [-0.20, -0.36, -0.90, 0.0056],
        [ 0.00, -0.46, -0.88, 0.0060],
        [ 0.00, -0.25,  0.94, 0.0044],
      ];
  for (const [dx, dy, dz, toeLen] of toes) {
    for (let s = 0; s <= 13; ++s) {
      const t = s / 13;
      const curlY = safePow(t, 1.85) * (perched ? 0.0074 : 0.0042);
      const curlBack = perched && t > 0.55 ? safePow((t - 0.55) / 0.45, 2.0) * 0.0028 * Math.sign(dz) : 0.0;
      const px = fx + dx * t * toeLen * scale;
      const py = fy + (dy * t * toeLen - curlY) * scale;
      const pz = fz + (dz * t * toeLen - curlBack) * scale;
      const col = t > 0.72 ? clawCol : COL_CORAL_FOOT;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], partKind, 0, (t > 0.72 ? 0.0012 : 0.0018) * scale, 0.0, 0.5, 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. SOLID BROAD ROUNDED OVERLAPPING FEATHER BLADE (ZERO COMB GAPS!)
// -----------------------------------------------------------------------------
function addKingfisherFeather(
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
    if (u < 0.08) env = mix(0.74, 1.0, u / 0.08);
    else if (u < 0.80) env = 1.0;
    else {
      const tt = (u - 0.80) / 0.20;
      env = Math.sqrt(Math.max(0.03, 1.0 - tt * tt)); // Broad rounded paddle feather tip!
    }

    const halfW = maxWidth * 0.5 * Math.max(0.10, env);
    const lift = safePow(u, 2.0) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.05, 0.36, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0005 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.00045 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.00032 * ptScale;
        const jy = (rng() - 0.5) * 0.00022 * ptScale;
        const jz = (rng() - 0.5) * 0.00032 * ptScale;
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
          partKind, styled.glyph, ptSizeBase * ptScale * mix(1.06, 0.88, u), rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// SHARED KINGFISHER HEAD + BODY PLUMAGE COLORING (EXACT 10563..10567.jpg!)
// Used identically for both Airborne and Perched unified seamless teardrops!
// -----------------------------------------------------------------------------
function evalKingfisherBodyPlumage(
  s: number,      // 0 = rump/tail base, 0.50 = plump chest/back, 0.84 = big crown, 1.0 = bill base
  ca: number,     // cos(a): +/-1 = left/right flanks
  sa: number,     // sin(a): +1 = dorsal spine/crown, -1 = chest/chin
  lx: number, ly: number, lz: number
): { col: Vec3; sub: number; glyph: number } {
  const absCa = Math.abs(ca);
  const edgeN = (vnoise3(lx * 210, ly * 210, lz * 210) - 0.5) * 0.022;
  const sN = s + edgeN;

  // 1. PURE SNOW-WHITE CHIN & UPPER THROAT right below the dagger beak (10564, 10566!)
  const chinWhite = smoothstepJS(0.75, 0.82, sN) * (1.0 - smoothstepJS(-0.42, -0.22, sa)) * (1.0 - smoothstepJS(0.55, 0.78, absCa));

  // 2. PURE SNOW-WHITE NECK PATCH sweeping back on each side of the neck behind the orange cheek (10564, 10566, 10563, 10567!)
  const neckWhite = smoothstepJS(0.60, 0.65, sN) * (1.0 - smoothstepJS(0.75, 0.80, sN))
                  * smoothstepJS(-0.14, -0.02, sa) * (1.0 - smoothstepJS(0.24, 0.36, sa))
                  * smoothstepJS(0.52, 0.74, absCa);

  // 3. VIVID BURNT-ORANGE EAR COVERTS (CHEEK PATCH) behind eye + ORANGE LORE SPOT in front of eye (10564, 10566!)
  const cheekOrange = smoothstepJS(0.73, 0.78, sN) * (1.0 - smoothstepJS(0.92, 0.96, sN))
                    * smoothstepJS(-0.08, 0.04, sa) * (1.0 - smoothstepJS(0.26, 0.38, sa))
                    * smoothstepJS(0.45, 0.68, absCa);
  const loreOrange = smoothstepJS(0.90, 0.96, sN) * smoothstepJS(-0.04, 0.14, sa) * (1.0 - smoothstepJS(0.32, 0.44, sa))
                   * smoothstepJS(0.28, 0.58, absCa);

  // 4. BOLD ELECTRIC AZURE-TURQUOISE MALAR / MOUSTACHIAL STRIPE curving below the orange cheek toward shoulder (10564, 10566!)
  const malarStripe = smoothstepJS(0.65, 0.70, sN) * (1.0 - smoothstepJS(0.89, 0.94, sN))
                    * smoothstepJS(-0.34, -0.20, sa) * (1.0 - smoothstepJS(-0.08, 0.02, sa))
                    * smoothstepJS(0.44, 0.68, absCa);

  // Subtle dark eye-mask smudge right at front-bottom of eye
  const eyeMask = smoothstepJS(0.84, 0.92, sN) * (1.0 - smoothstepJS(0.94, 0.98, sN))
                * smoothstepJS(0.06, 0.18, sa) * (1.0 - smoothstepJS(0.26, 0.36, sa))
                * smoothstepJS(0.62, 0.84, absCa);

  const whiteAmt = clamp(Math.max(chinWhite, neckWhite), 0.0, 1.0);
  if (whiteAmt > 0.42) {
    // Crisp pure snow-white chin & side neck patch
    const warmCreamEdge = smoothstepJS(0.42, 0.80, whiteAmt);
    return { col: mixCol([0.92, 0.82, 0.68], COL_SNOW_WHITE, warmCreamEdge), sub: 0.66, glyph: 10 };
  }

  if (malarStripe > 0.42) {
    // Iridescent electric azure-blue moustachial stripe with fine cyan feather bar sheen!
    const barFleck = smoothstepJS(0.62, 0.92, Math.sin(s * 95.0 + sa * 24.0));
    const c = mixCol(COL_AZURE_MALAR, COL_CYAN_ELECTRIC, barFleck * 0.45);
    return { col: c, sub: 0.52, glyph: 3 };
  }

  const faceOrangeAmt = clamp(Math.max(cheekOrange, loreOrange), 0.0, 1.0);
  if (faceOrangeAmt > 0.40) {
    let c = mixCol(COL_ORANGE_DEEP, COL_ORANGE_VIVID, smoothstepJS(0.40, 0.85, faceOrangeAmt));
    if (eyeMask > 0.45) c = mixCol(c, [0.025, 0.022, 0.025], eyeMask * 0.78);
    return { col: c, sub: 0.30, glyph: 13 };
  }

  // Dorsal crown, nape, electric-blue back stripe & petrol-teal shoulders vs Plump vivid burnt-orange chest/belly!
  const dorsalBorder = (sN > 0.64) ? 0.14 : -0.02;
  if (sa > dorsalBorder) {
    const isHeadZone = sN > 0.64;
    if (isHeadZone) {
      // ICONIC CYAN-SPECKLED / FINELY BARRED TEAL-EMERALD CROWN & NAPE (10564, 10566, 10563!)
      const rowU = s * 34.0;
      const rIdx = Math.floor(rowU);
      const fU = posMod(rowU);
      const fV = posMod(ca * 7.5 + (rIdx & 1) * 0.5) - 0.5;
      const dBar = Math.hypot(fV * 1.65, (fU - 0.45) * 1.45);
      const cyanFleck = (1.0 - smoothstepJS(0.28, 0.56, dBar)) * smoothstepJS(0.20, 0.52, sa);
      let c = mixCol(COL_TEAL_DARK, COL_TEAL_MID, smoothstepJS(0.18, 0.72, sa) * 0.75);
      c = mixCol(c, COL_CYAN_ELECTRIC, cyanFleck * 0.86);
      return { col: c, sub: 0.52, glyph: cyanFleck > 0.4 ? 14 : 3 };
    } else {
      // DAZZLING ELECTRIC SKY-CYAN / TURQUOISE CENTRAL BACK & RUMP STRIPE (10563.jpg!)
      const backStripe = (1.0 - smoothstepJS(0.20, 0.46, absCa)) * smoothstepJS(0.62, 0.86, sa) * (1.0 - smoothstepJS(0.52, 0.68, sN));
      const shoulderBlue = smoothstepJS(0.45, 0.66, sN) * (1.0 - smoothstepJS(0.15, 0.48, sa));
      let c = mixCol(COL_TEAL_DARK, COL_TEAL_MID, 0.78);
      c = mixCol(c, COL_AZURE_MALAR, shoulderBlue * 0.55);
      c = mixCol(c, COL_CYAN_ELECTRIC, backStripe * 0.96);
      // Subtle turquoise speckles along outer teal scapulars
      const scapSpot = smoothstepJS(0.42, 0.78, absCa) * (1.0 - smoothstepJS(0.45, 0.62, sN));
      if (scapSpot > 0.35) {
        const spR = Math.hypot((posMod(s * 16.0) - 0.5) * 1.6, (posMod(ca * 7.0) - 0.5) * 1.6);
        const dot = (1.0 - smoothstepJS(0.25, 0.48, spR)) * scapSpot;
        c = mixCol(c, COL_CYAN_SPOT, dot * 0.72);
      }
      return { col: c, sub: backStripe > 0.45 ? 0.54 : 0.48, glyph: backStripe > 0.45 ? 5 : 3 };
    }
  } else {
    // PLUMP VIVID BURNT-ORANGE / FIERY CINNAMON CHEST, BELLY & UNDERTAIL COVERTS (10564, 10565, 10566!)
    const centerGlow = (1.0 - smoothstepJS(0.15, 0.72, absCa)) * (1.0 - smoothstepJS(0.52, 0.78, sN));
    const upperRufous = smoothstepJS(0.48, 0.72, sN) * 0.55;
    const finePlume = (vnoise3(lx * 240, ly * 240, lz * 240) - 0.5) * 0.08;
    let c = mixCol(COL_ORANGE_VIVID, COL_ORANGE_GOLD, centerGlow * 0.58 + finePlume);
    c = mixCol(c, COL_ORANGE_DEEP, upperRufous * (0.45 + 0.55 * absCa));
    // Tiny teal-blue shoulder encroachment right at side of upper chest (10564, 10566!)
    const tealShoulder = smoothstepJS(0.52, 0.66, sN) * (1.0 - smoothstepJS(0.68, 0.76, sN))
                       * smoothstepJS(0.62, 0.88, absCa) * smoothstepJS(-0.25, 0.02, sa);
    if (tealShoulder > 0.38) {
      c = mixCol(c, COL_AZURE_MALAR, tealShoulder * 0.88);
      return { col: c, sub: 0.50, glyph: 3 };
    }
    return { col: c, sub: 0.64, glyph: 12 };
  }
}

// -----------------------------------------------------------------------------
// 4. ULTRA-HYPER-REALISTIC AIRBORNE COMMON KINGFISHER (DARTING / PLUNGING / MINNOW CATCH)
//    Directly sculpted from 10558, 10559, 10560, 10561, 10562, 10567.jpg
// -----------------------------------------------------------------------------
export function appendKingfisherAirborne(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  mode: 'dart' | 'plunge' | 'catch' = 'dart',
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x6a9d23f1);
  const isPlunge = mode === 'plunge';
  const isCatch = mode === 'catch';

  // Unified compact chunky bullet teardrop (big head + short stout body, ZERO neck pinch!)
  const bodyProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.042, 0.056, s);
    // Chunky kingfisher proportions: plump compact chest (s=0.38) seamlessly flowing into large bullet head (s=0.80)!
    const bodyEnv = Math.sin(safePow(clamp(s / 0.86, 0.0, 1.0), 0.72) * Math.PI);
    const headEnv = Math.sin(safePow(clamp((s - 0.58) / 0.42, 0.0, 1.0), 0.74) * Math.PI);
    const rx = Math.max(0.0040, bodyEnv * 0.0225 + headEnv * 0.0140 * (1.0 - bodyEnv * 0.52));
    const ryTop = Math.max(0.0036, bodyEnv * 0.0185 + headEnv * 0.0128 * (1.0 - bodyEnv * 0.48));
    const ryBot = Math.max(0.0036, bodyEnv * 0.0225 + headEnv * 0.0112 * (1.0 - bodyEnv * 0.52));
    const yC = Math.sin(s * Math.PI) * 0.002 + smoothstepJS(0.68, 1.0, s) * 0.0022;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Core (ZERO sky-bleed at extreme close-up zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const pr = bodyProfile(s);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.82;
      const col: Vec3 = sa > 0 ? COL_TEAL_DARK : COL_ORANGE_DEEP;
      const rigP = s > 0.72 ? smoothstepJS(0.72, 0.92, s) * 0.14 : 0.0;
      b.push(ca * pr.rx * 0.82 * scale, (pr.yC + sa * ry) * scale, pr.z * scale,
             ca, sa, 0.0, col[0], col[1], col[2], 0, 0, 0.0056 * scale, rigP, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Kingfisher Body & Big Bullet Head
  const spineSteps = Math.round(92 * detailMul);
  const circSteps = Math.round(60 * detailMul);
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

      const styled = evalKingfisherBodyPlumage(s, ca, sa, lx, ly, lz);
      const [r, g, bl] = jitterCol(styled.col, rng, 0.010);
      const rigP = s > 0.72 ? smoothstepJS(0.72, 0.92, s) * 0.14 : 0.0;
      b.push(
        lx * scale, ly * scale, lz * scale,
        ca / Math.max(pr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.35,
        r, g, bl,
        0, styled.glyph, 0.0036 * scale, rigP, rng(), styled.sub
      );
    }
  }

  // B) Glossy Obsidian Eyes + Long Straight Black Dagger Beak (+ Shimmering Minnow in Catch View!) + Tucked Coral-Red Feet
  addKingfisherEyesAndDaggerBeak(b, rng, 0.0, 0.0028 * scale, 0.041 * scale, scale, 0.0, 0.02, isCatch, 0, 0.14);
  addKingfisherFeet(b, rng, -0.0068 * scale, -0.0185 * scale, -0.018 * scale, scale, false, 0);
  addKingfisherFeet(b, rng,  0.0068 * scale, -0.0185 * scale, -0.018 * scale, scale, false, 0);

  // C) BROAD, SHORT, ROUNDED-PADDLE WHIRRING WINGS (~0.255 m full wingspan!)
  //    Cyan-spotted petrol-teal upper coverts, dark charcoal primaries with ELECTRIC TURQUOISE OUTER-WEB STRIPES,
  //    and VIVID GOLDEN-ORANGE UNDERWING COVERTS (exact 10558, 10559, 10567.jpg!)
  const wingSpan = isPlunge ? 0.072 : 0.112;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    if (isPlunge) {
      // Vertical torpedo plunge dive: wings swept dramatically back & upward in a sleek dart cone (10560, 10562!)
      const x = side * (0.014 + s * wingSpan);
      const z = 0.012 - safePow(s, 0.92) * 0.068;
      const y = 0.010 + safePow(s, 0.85) * 0.064;
      return [x, y, z];
    }
    const x = side * (0.014 + s * wingSpan);
    const wristArch = Math.sin(safePow(clamp(s / 0.48, 0.0, 1.0), 0.80) * Math.PI * 0.5);
    const tipRound = safePow(Math.max(0.0, (s - 0.48) / 0.52), 1.45);
    const z = 0.018 + wristArch * 0.018 - tipRound * 0.032;
    const y = (isCatch ? 0.016 : 0.008) + wristArch * (isCatch ? 0.036 : 0.016) - tipRound * 0.008;
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;

    // C1. Broad Sculpted Wing Coverts Shell (Teal + 3 Rows of Glowing Cyan Pearls on Top / Vivid Golden-Orange Underneath!)
    const armSteps = Math.round(76 * detailMul);
    const covSteps = Math.round(26 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.78;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.036, 0.018, smoothstepJS(0.0, 0.78, s));
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.0052 * (1.0 - s * 0.55);
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.0044 * (1.0 - s * 0.65);
        const wx = lx0 + (rng() - 0.5) * 0.0006;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0006;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.48;
          let glyph = 3;

          if (surf > 0) {
            // UPPERWING COVERTS (10558, 10559, 10567): Deep rich petrol-teal dotted with 3 crisp rows of glowing cyan spots!
            const spotRow = posMod(c * 3.4);
            const rIdx = Math.floor(c * 3.4);
            const spotCol = posMod(s * 14.5 + (rIdx & 1) * 0.5);
            const dSpot = Math.hypot((spotCol - 0.5) * 1.55, (spotRow - 0.55) * 1.65);
            const cyanPearl = (1.0 - smoothstepJS(0.24, 0.48, dSpot)) * smoothstepJS(0.14, 0.30, c) * (1.0 - smoothstepJS(0.68, 0.78, s));
            col = mixCol(COL_TEAL_DARK, COL_TEAL_MID, 0.72 + (1.0 - c) * 0.25);
            col = mixCol(col, COL_CYAN_SPOT, cyanPearl * 0.92);
            sub = cyanPearl > 0.35 ? 0.55 : 0.48;
            glyph = cyanPearl > 0.35 ? 14 : 3;
          } else {
            // UNDERWING COVERTS (10558, 10567, 10560): Vivid glowing golden-orange lining!
            const outerRim = smoothstepJS(0.66, 0.78, s);
            col = mixCol(COL_ORANGE_GOLD, COL_ORANGE_VIVID, c * 0.55);
            col = mixCol(col, COL_UNDER_REM, outerRim * 0.55);
            sub = 0.64;
            glyph = 10;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.009);
          b.push(
            wx * scale, wy * scale, wz * scale,
            side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
            r, g, bl,
            wPart, glyph, 0.0034 * scale, s, rng(), sub
          );
        }
      }
    }

    // C2. 10 Broad Rounded Secondaries (S1..S10) — Electric Turquoise Outer-Web Stripes!
    const numSec = 10;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.00, 0.44, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - i * 0.00014) * scale, (rz - 0.015) * scale];
      const fLen = mix(0.042, 0.052, Math.sin(f * Math.PI * 0.80)) * scale;
      const fWid = 0.0145 * scale;
      const fanOut = side * mix(-0.08, 0.14, f);
      const dirY = isPlunge ? 0.45 : (isCatch ? 0.28 : -0.03);
      addKingfisherFeather(
        b, rng, root,
        [fanOut, dirY, -0.94], [side * 0.96, dirY * 0.2, fanOut], [0.0, 1.0, 0.04],
        fLen, fWid, -0.001 * scale,
        wPart, s, clamp(s + 0.08, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          if (surf > 0) {
            // Iconic Kingfisher dorsal secondary: glossy charcoal inner web + ELECTRIC TURQUOISE-BLUE OUTER WEB! (10558, 10559, 10567!)
            const outerWeb = smoothstepJS(0.02, 0.42, v) * (1.0 - smoothstepJS(0.76, 0.96, u));
            let c = mixCol(COL_WING_CHARCOAL, COL_WING_TURQ_WEB, outerWeb * 0.95);
            if (onShaft) c = [0.016, 0.018, 0.024];
            return { col: c, sub: outerWeb > 0.4 ? 0.52 : 0.26, glyph: 7 };
          } else {
            let c = mixCol([0.24, 0.22, 0.23], [0.095, 0.090, 0.10], smoothstepJS(0.14, 0.92, u));
            if (onShaft) c = [0.62, 0.60, 0.60];
            return { col: c, sub: 0.70, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(22 * detailMul), Math.round(9 * detailMul), scale, 0.0031
      );
    }

    // C3. 10 Broad Rounded-Tip Primaries (P1..P10) — Iconic Turquoise-Striped Paddle Wing! (10558, 10559, 10567!)
    const numPrim = 10;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1);
      const s = mix(0.45, 0.78, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - p * 0.00014) * scale, (rz - mix(0.014, 0.003, pf)) * scale];
      const fanAng = isPlunge
        ? mix(-1.42, -1.02, pf)
        : mix(-1.28, -0.22, safePow(pf, 0.84));
      // Broad rounded paddle wing envelope (longest at P6-P8, rounded cleanly at P9-P10 — NOT long pointed swallow scythe!)
      const paddleEnv = Math.sin(clamp(0.28 + pf * 0.68, 0.0, 1.0) * Math.PI);
      const fLen = mix(0.048, 0.064, paddleEnv) * scale;
      const fWid = mix(0.0145, 0.0110, pf) * scale;
      const dirY = isPlunge ? mix(0.45, 0.72, pf) : (isCatch ? mix(0.28, 0.52, pf) : mix(0.0, 0.05, pf));

      addKingfisherFeather(
        b, rng, root,
        [side * Math.cos(fanAng), dirY, Math.sin(fanAng)],
        [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)],
        [0.0, 1.0, 0.0],
        fLen, fWid, (isCatch ? 0.006 : 0.002) * pf * scale,
        wPart, s, clamp(s + 0.25, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          const tipDark = smoothstepJS(0.64, 0.96, u);
          if (surf > 0) {
            // Bold alternating dark charcoal & glowing electric turquoise-blue outer web stripes (10558, 10559, 10567!)
            const outerWeb = smoothstepJS(0.04, 0.44, v) * (1.0 - tipDark * 0.78);
            let c = mixCol(COL_WING_CHARCOAL, COL_WING_TURQ_WEB, outerWeb * 0.96);
            if (outerWeb > 0.5 && u < 0.45) c = mixCol(c, COL_CYAN_ELECTRIC, 0.28);
            if (onShaft) c = [0.015, 0.016, 0.022];
            return { col: c, sub: outerWeb > 0.4 ? 0.53 : 0.26, glyph: 7 };
          } else {
            let c = mixCol([0.26, 0.24, 0.25], [0.085, 0.082, 0.090], tipDark * 0.85);
            if (onShaft) c = [0.68, 0.66, 0.66];
            return { col: c, sub: 0.72, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(26 * detailMul), Math.round(9 * detailMul), scale, 0.0030
      );
    }
  }

  // D) STUBBY COMPACT 12-FEATHER ELECTRIC COBALT-BLUE TAIL (~3.4 cm — 10558, 10562, 10563!)
  const numRect = 12;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const tailLen = mix(0.035, 0.030, absU * absU) * scale; // Short rounded stubby wedge!
    const spreadAng = u * (isPlunge ? 0.34 : 0.22);
    const root: Vec3 = [u * 0.0075 * scale, (-0.0010 - absU * 0.0004) * scale, -0.038 * scale];
    addKingfisherFeather(
      b, rng, root,
      [Math.sin(spreadAng), -0.04, -Math.cos(spreadAng)],
      [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)],
      [0.0, 1.0, -0.04],
      tailLen, 0.0110 * scale, 0.0,
      3, 0.0, 1.0,
      (t, _v, surf) => {
        if (surf > 0) {
          const c = mixCol(COL_CYAN_ELECTRIC, COL_AZURE_MALAR, smoothstepJS(0.10, 0.72, t));
          return { col: c, sub: 0.54, glyph: 3 };
        }
        return { col: [0.055, 0.058, 0.072], sub: 0.26, glyph: 0 };
      },
      Math.round(18 * detailMul), Math.round(7 * detailMul), scale, 0.0029
    );
  }
}

// -----------------------------------------------------------------------------
// 5. ULTRA-HYPER-REALISTIC PERCHED COMMON KINGFISHER (MATCHING 10563, 10564, 10565, 10566!)
//    Compact plump upright-angled (~46 deg) river sentinel:
//    - Seamless chubby teardrop body flowing straight into large cyan-speckled teal head
//    - Vivid burnt-orange breast, orange cheek, azure malar stripe, pure snow-white neck patch & chin
//    - Layered petrol-teal & cyan-spotted folded wing shields framing the glowing electric sky-cyan back stripe!
//    - Short stubby electric-blue tail + tiny bright coral-red gripping claws seated cleanly at y = 0!
// -----------------------------------------------------------------------------
export function appendKingfisherPerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x3f841bc7);

  // Iconic compact upright perched kingfisher posture (~48 deg torso tilt, horizontal dagger beak — 10563, 10565!)
  const bodyPitch = 0.84;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = 0.048;
  const toWorld = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (baseLiftY + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // Unified chunky upright kingfisher teardrop (s=0 rump -> s=0.45 plump orange chest -> s=0.84 big crown -> s=1.0 bill base!)
  const perchProfile = (s: number): { az: number; ayC: number; rx: number; ryTop: number; ryBot: number } => {
    const az = mix(-0.042, 0.056, s);
    const bodyEnv = Math.sin(safePow(clamp(s / 0.86, 0.0, 1.0), 0.72) * Math.PI);
    const headEnv = Math.sin(safePow(clamp((s - 0.58) / 0.42, 0.0, 1.0), 0.74) * Math.PI);
    const chestPlump = Math.sin(clamp((s - 0.14) / 0.62, 0.0, 1.0) * Math.PI) * 0.0052;
    const rx = Math.max(0.0042, bodyEnv * 0.0235 + headEnv * 0.0145 * (1.0 - bodyEnv * 0.50) + chestPlump * 0.35);
    const ryTop = Math.max(0.0038, bodyEnv * 0.0195 + headEnv * 0.0135 * (1.0 - bodyEnv * 0.46));
    const ryBot = Math.max(0.0038, bodyEnv * 0.0238 + headEnv * 0.0118 * (1.0 - bodyEnv * 0.50) + chestPlump);
    // Gentle forward head tilt so the long dagger beak aims level/slightly downward watching fish in the river!
    const ayC = smoothstepJS(0.66, 1.0, s) * -0.0045;
    return { az, ayC, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Core
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const pr = perchProfile(s);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.82;
      const [px, py, pz] = toWorld(ca * pr.rx * 0.82, pr.ayC + sa * ry, pr.az);
      const [nx, ny, nz] = toNorm(ca, sa, 0.0);
      const col: Vec3 = sa > 0 ? COL_TEAL_DARK : COL_ORANGE_DEEP;
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0056 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Plump Perched Torso + Big Cyan-Speckled Teal Head + Electric Sky-Cyan Back Stripe!
  const sSteps = 104;
  const cSteps = 64;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const pr = perchProfile(s);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? pr.ryTop : pr.ryBot;
      const ax = ca * pr.rx;
      const ay = pr.ayC + sa * ry;
      const az = pr.az + (rng() - 0.5) * 0.0006;

      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(pr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.28);

      const styled = evalKingfisherBodyPlumage(s, ca, sa, ax, ay, az);
      const [r, g, bl] = jitterCol(styled.col, rng, 0.010);
      const rigP = s > 0.72 ? smoothstepJS(0.72, 0.92, s) * 0.14 : 0.0;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, styled.glyph, 0.0036 * scale, rigP, rng(), styled.sub);
    }
  }

  // B) LAYERED PETROL-TEAL & CYAN-SPOTTED FOLDED WING SHIELDS FRAMING THE GLOWING SKY-CYAN BACK STRIPE (10563, 10565!)
  for (const side of [-1, 1]) {
    const uSteps = 58;
    const vSteps = 26;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps; // 0 = shoulder bend (az=+0.020), 1 = folded turquoise-edged primary tips (az=-0.056)
      const az = mix(0.020, -0.056, u);
      const wingDrop = -u * 0.004;
      // Leave the dazzling electric sky-cyan central back stripe clearly visible between both folded wings (10563.jpg!)
      const startAng = mix(0.46, 0.54, u);
      const endAng = mix(1.66, 1.12, safePow(u, 1.25));
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const ang = mix(startAng, endAng, v);
        const radX = mix(0.0260, 0.0110, safePow(u, 1.35));
        const radY = mix(0.0215, 0.0105, safePow(u, 1.30));
        const ax = side * Math.sin(ang) * radX;
        const ay = Math.cos(ang) * radY + wingDrop + 0.0015 * (1.0 - u);

        const [px, py, pz] = toWorld(ax, ay, az);
        const [nx, ny, nz] = toNorm(side * Math.sin(ang), Math.cos(ang), -0.16);

        const isCoverts = u < 0.62;
        let col: Vec3;
        let sub = 0.48;
        let glyph = 3;
        if (isCoverts) {
          // Deep petrol-teal folded coverts speckled with glowing cyan-turquoise pearls (10565.jpg!)
          const rIdx = Math.floor(u * 9.0);
          const fU = posMod(u * 9.0);
          const fV = posMod(v * 5.2 + (rIdx & 1) * 0.5);
          const dSpot = Math.hypot((fV - 0.5) * 1.65, (fU - 0.55) * 1.65);
          const pearl = (1.0 - smoothstepJS(0.24, 0.48, dSpot)) * smoothstepJS(0.08, 0.25, u);
          col = mixCol(COL_TEAL_DARK, COL_TEAL_MID, 0.72 + (1.0 - v) * 0.22);
          col = mixCol(col, COL_CYAN_SPOT, pearl * 0.90);
          sub = pearl > 0.35 ? 0.54 : 0.48;
          glyph = pearl > 0.35 ? 14 : 3;
        } else {
          // Folded primary tips: dark charcoal striped cleanly with glowing electric turquoise ribs (10565.jpg!)
          const rib = smoothstepJS(0.45, 0.85, Math.sin(v * 26.0 + u * 8.0));
          col = mixCol(COL_WING_CHARCOAL, COL_WING_TURQ_WEB, rib * 0.88);
          sub = rib > 0.45 ? 0.52 : 0.28;
          glyph = 7;
        }
        const [r, g, bl] = jitterCol(col, rng, 0.008);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0033 * scale * mix(1.0, 0.78, u), 0.0, rng(), sub);
      }
    }
  }

  // C) SHORT STUBBY ELECTRIC COBALT-BLUE TAIL DROPPING COMPACTLY BELOW FOLDED WINGS (10563, 10565!)
  for (let i = 0; i < 10; ++i) {
    const u = (i / 9) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.036, 0.031, absU * absU) * scale;
    const root = toWorld(u * 0.0070, -0.0015, -0.038);
    const dir = toNorm(u * 0.08, -0.10, -0.99);
    const wid = toNorm(1.0, 0.0, u * 0.08);
    const nrm = toNorm(0.0, 1.0, -0.10);
    addKingfisherFeather(
      b, rng, root, dir, wid, nrm, len, 0.0095 * scale, 0.0, 0, 0.0, 0.0,
      (t, _v, surf) => {
        if (surf > 0) {
          return { col: mixCol(COL_CYAN_ELECTRIC, COL_AZURE_MALAR, smoothstepJS(0.10, 0.72, t)), sub: 0.54, glyph: 3 };
        }
        return { col: [0.055, 0.058, 0.072], sub: 0.26, glyph: 0 };
      },
      20, 6, scale, 0.0029
    );
  }

  // D) Glossy Obsidian Eyes + Level-Aiming Straight Black Dagger Beak + Tiny Bright Coral-Red Claws (seated at y = 0!)
  //    Counter-pitch beak by -0.80 rad relative to upright torso so dagger beak aims level/slightly down watching the river!
  const [hx, hy, hz] = toWorld(0.0, -0.0032, 0.042);
  addKingfisherEyesAndDaggerBeak(b, rng, hx, hy, hz, scale, 0.0, 0.06, false, 0, 0.14);
  addKingfisherFeet(b, rng, -0.0092 * scale, 0.0175 * scale, 0.006 * scale, scale, true, 0);
  addKingfisherFeet(b, rng,  0.0092 * scale, 0.0175 * scale, 0.006 * scale, scale, true, 0);
}

export function generateKingfisherScene(seed: number, view: KingfisherView): GeneratedKingfisherCloud {
  const b = new PointCloudBuilder();
  if (view === 'darting') {
    appendKingfisherAirborne(b, seed, 1.0, 'dart', 1.0);
  } else if (view === 'plunging') {
    appendKingfisherAirborne(b, seed, 1.0, 'plunge', 1.0);
  } else if (view === 'catch') {
    appendKingfisherAirborne(b, seed, 1.0, 'catch', 1.0);
  } else {
    appendKingfisherPerchedPure(b, seed, 1.0);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (ELECTRIC TURQUOISE IRIDESCENCE + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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

const KINGFISHER_VS = `#version 300 es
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
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uFlyOffset;
uniform vec3 uFlyAngles;
uniform float uWingFlap;
uniform float uWingDihed;
uniform float uTailPitch;
uniform float uIsPerched;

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

  if (uIsPerched > 0.5) {
    // Motionless river-watcher poise + signature crisp kingfisher head-bob & fish-spotting gaze!
    float breath = sin(uTime * 2.8) * 0.0005;
    float bob = pow(max(0.0, sin(uTime * 0.85)), 12.0) * 0.0032; // Iconic kingfisher vertical head-bob!
    pos.y += (breath + bob * (0.35 + 0.65 * rig)) * smoothstep(0.015, 0.080, pos.y);
    if (rig > 0.05) {
      float scanYaw = sin(uTime * 0.62) * 0.24;
      float lookDown = 0.06 + sin(uTime * 0.95) * 0.08;
      vec3 pivot = vec3(0.0, 0.075, 0.028);
      vec3 hp = pos - pivot;
      hp = rotY(rotX(hp, lookDown), scanYaw);
      N = rotY(rotX(N, lookDown), scanYaw);
      pos = hp + pivot;
    }
  } else {
    // Airborne Kingfisher: rapid whirring paddle wingbeats, aerodynamic tip flex & stubby tail balance!
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.014;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float outerSpan = max(0.0, rig - 0.42);
      float flapAng = side * (uWingFlap * (0.72 + 0.54 * rig) + uWingDihed);
      float whip = sin(uTime * 19.0 + animSeed * 19.0) * 0.0010 * outerSpan * (0.35 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += whip + outerSpan * outerSpan * uWingFlap * 0.018;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.001, -0.038);
      tp = rotX(tp, uTailPitch);
      N = rotX(N, uTailPitch);
      pos = tp + vec3(0.0, -0.001, -0.038);
    } else if (rig > 0.05) {
      // Stabilized predatory head lock while hovering/darting!
      float microYaw = sin(uTime * 1.1) * 0.06;
      vec3 hp = pos - vec3(0.0, 0.003, 0.041);
      hp = rotY(hp, microYaw);
      N = rotY(N, microYaw);
      pos = hp + vec3(0.0, 0.003, 0.041);
    }
    pos = rotZ(pos, uFlyAngles.z);
    pos = rotX(pos, uFlyAngles.y);
    pos = rotY(pos, uFlyAngles.x) + uFlyOffset;
    N = normalize(rotY(rotX(rotZ(N, uFlyAngles.z), uFlyAngles.y), uFlyAngles.x));
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.44) / 1.44, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);

  // Calibrated Electric Turquoise / Emerald-Azure Structural Iridescence (10563..10567.jpg!):
  // Shifts subtly from emerald-teal at grazing angles to dazzling electric cyan-azure at specular angles!
  float isIridescent = smoothstep(0.37, 0.44, subTag) * (1.0 - smoothstep(0.56, 0.61, subTag));
  float fresnel = pow(1.0 - ndv, 2.5);
  float iridGlint = pow(ndh, 12.0) * 0.62 + fresnel * 0.28;
  vec3 turqSheen = mix(vec3(0.01, 0.34, 0.42), vec3(0.06, 0.68, 0.96), clamp(pow(ndh, 16.0) + fresnel * 0.45, 0.0, 1.0));

  float isGloss = smoothstep(0.88, 0.95, subTag);
  float specPow = mix(32.0, 110.0, isGloss);
  float specAmp = isGloss * 1.25 + isIridescent * 0.44 + uWet * 0.16;
  vec3 specTint = mix(vec3(0.24, 0.84, 0.96), vec3(1.0, 0.98, 0.94), isGloss);
  float spec = specAmp * pow(ndh, specPow);

  float isTranslucent = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.5);
  float sss = isTranslucent * (0.24 * fresnel + 0.62 * backLight) * max(L.y + 0.35, 0.0);

  vec3 hemi = mix(vec3(0.055, 0.062, 0.055), uSkyCol * 0.40 + vec3(0.04, 0.055, 0.07), N.y * 0.5 + 0.5) * 0.58;
  vec3 direct = uSunCol * (ndl * 0.96 + wrapNdl * 0.20);
  vec3 lit = albedo * (hemi + direct)
           + turqSheen * (isIridescent * iridGlint * 0.52) * uSunCol
           + specTint * spec * uSunCol
           + albedo * vec3(1.14, 0.96, 0.80) * sss * uSunCol;

  lit = lit / (lit + vec3(0.75));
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

const KINGFISHER_FS = `#version 300 es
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

export class KingfisherLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: KingfisherLabState) => void;
  private skyProg: WebGLProgram;
  private kfProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 1.02;
  private camPitch = 0.16;
  private camDist = 0.28;
  private camTarget: Vec3 = [0.0, 0.0, 0.01];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: KingfisherLabState = {
    seed: 20261215,
    view: 'darting',
    flightMode: 'hover',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: KingfisherLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.kfProg = compileProgram(gl, KINGFISHER_VS, KINGFISHER_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.08, 1.50);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.08, 1.50);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateKingfisherScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = KINGFISHER_STRIDE * 4;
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

  setView(view: KingfisherView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setFlightMode(mode: KingfisherFlightMode): void {
    this.state.flightMode = mode;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: KingfisherAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: KingfisherWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: KingfisherTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: KingfisherCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: KingfisherCamPreset): void {
    if (c === 'underside') {
      this.camYaw = 0.55; this.camPitch = -0.78; this.camDist = 0.28;
      this.camTarget = [0.0, 0.0, 0.01];
    } else if (c === 'dorsal') {
      this.camYaw = 2.65; this.camPitch = 0.72; this.camDist = 0.28;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.05 : 0.0, 0.0];
    } else if (c === 'side') {
      this.camYaw = 1.48; this.camPitch = 0.04; this.camDist = this.state.view === 'perched' ? 0.22 : 0.26;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.055 : 0.0, 0.015];
    } else if (c === 'portrait') {
      this.camYaw = 1.18; this.camPitch = 0.05; this.camDist = 0.135;
      this.camTarget = this.state.view === 'perched' ? [0.0, 0.072, 0.044] : [0.0, 0.004, 0.048];
    } else {
      if (this.state.view === 'perched') {
        this.camYaw = 1.05; this.camPitch = 0.12; this.camDist = 0.22;
        this.camTarget = [0.0, 0.052, 0.015];
      } else if (this.state.view === 'plunging') {
        this.camYaw = 1.15; this.camPitch = 0.10; this.camDist = 0.26;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (this.state.view === 'catch') {
        this.camYaw = 1.08; this.camPitch = 0.12; this.camDist = 0.28;
        this.camTarget = [0.0, 0.015, 0.025];
      } else {
        this.camYaw = 1.02; this.camPitch = 0.16; this.camDist = 0.28;
        this.camTarget = [0.0, 0.0, 0.01];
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

    const wind = this.state.weather === 'storm' ? 1.0 : (this.state.weather === 'breeze' ? 0.35 : (this.state.weather === 'clear' ? 0.12 : 0.48));
    const wet = (this.state.weather === 'rain' || this.state.weather === 'storm') ? 0.85 : 0.0;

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

    let flyOffset: Vec3 = [0.0, 0.0, 0.0];
    let flyYaw = 0.0, flyPitch = 0.0, flyBank = 0.0;
    let wingFlap = 0.0, wingDihed = 0.04, tailPitch = 0.0;

    if (this.state.view === 'plunging') {
      // Dramatic vertical arrow plunge straight down toward the river current (10560, 10562!)
      flyOffset = [0.0, Math.sin(elapsed * 2.8) * 0.010, 0.0];
      flyPitch = 1.24; // Steep ~71 deg downward spear angle!
      flyBank = Math.sin(elapsed * 1.4) * 0.12;
      wingFlap = Math.sin(elapsed * 7.5) * 0.08;
      wingDihed = 0.18;
      tailPitch = 0.12;
    } else if (this.state.view === 'catch') {
      // Explosive upward climb bursting from the river gripping the shimmering minnow (10561!)
      flyOffset = [0.0, Math.sin(elapsed * 4.2) * 0.008, 0.0];
      flyPitch = -0.34 + Math.cos(elapsed * 4.2) * 0.04;
      flyBank = Math.sin(elapsed * 1.2) * 0.14;
      wingFlap = Math.sin(elapsed * 13.5) * 0.52;
      wingDihed = 0.08;
      tailPitch = -0.18;
    } else if (this.state.flightMode === 'hover') {
      // Iconic Kingfisher hovering stationary watch over the river before plunging (10558, 10559, 10567!)
      flyOffset = [0.0, Math.sin(elapsed * 4.6) * 0.005, 0.0];
      flyPitch = -0.18;
      wingFlap = Math.sin(elapsed * 14.5) * 0.52;
      wingDihed = 0.08;
      tailPitch = -0.22;
    } else if (this.state.flightMode === 'river_bolt') {
      // Blazing-fast bullet dart skimming low over the river current!
      flyOffset = [Math.sin(elapsed * 1.2) * 0.016, Math.sin(elapsed * 2.4) * 0.008, 0.0];
      flyBank = 0.54 * Math.sin(elapsed * 1.2);
      flyYaw = 0.16 * Math.cos(elapsed * 1.2);
      flyPitch = -0.02;
      wingFlap = Math.sin(elapsed * 16.0) * 0.44;
      wingDihed = 0.04;
      tailPitch = -0.04;
    } else if (this.state.flightMode === 'fast_flap') {
      wingFlap = Math.sin(elapsed * 11.5) * 0.62;
      flyOffset = [0.0, -Math.sin(elapsed * 11.5 - 0.35) * 0.008, 0.0];
      flyPitch = -0.06 + Math.cos(elapsed * 11.5) * 0.04;
      tailPitch = -0.08;
    } else {
      // 'inspect': Still poised spread-wing pose showing turquoise stripes, cyan spots & orange underwings!
      wingFlap = -0.24;
      wingDihed = 0.06;
      tailPitch = -0.05;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.kfProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.kfProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.kfProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.kfProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uWet'), wet);
    gl.uniform3fv(gl.getUniformLocation(this.kfProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.kfProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.kfProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.kfProg, 'uFlyOffset'), flyOffset);
    gl.uniform3f(gl.getUniformLocation(this.kfProg, 'uFlyAngles'), flyYaw, flyPitch, flyBank);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uWingDihed'), wingDihed);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uTailPitch'), tailPitch);
    gl.uniform1f(gl.getUniformLocation(this.kfProg, 'uIsPerched'), this.state.view === 'perched' ? 1.0 : 0.0);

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
