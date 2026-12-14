// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Barn Swallow (Hirundo rustica) v2 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (BARN_SWALLOW_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.35 m wingspan × ~0.19 m length)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Body, Neck, Head, Metallic Midnight-Cobalt Back, Deep Chestnut Forehead/Throat,
//                                 Glossy Blue-Black Breast Collar, Cream-Buff Belly, Obsidian Eyes, Bill & Compact Feet
//                             1 = Left Scythe Wing (opaque vane web + metallic navy coverts + 10 secondaries + 9 swept primaries)
//                             2 = Right Scythe Wing (mirrored articulated scythe wing)
//                             3 = 12-Feather Deeply Forked Swallowtail (crisp arc of 10 snow-white oval spots + solid twin streamers)
//                             4 = Partner Swallow #2 (Flock view — opposing aerobatic bank)
//                             5 = Partner Swallow #3 (Flock view — high banking wingman)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = deep charcoal-slate flight feathers, burnt-chestnut throat, dark feet & inner core
//                           0.36..0.58 = deep velvety glossy midnight-cobalt iridescence (crown/mantle/coverts/collar)
//                           0.59..0.84 = backlit translucent smoky underwing remiges, silky cream-buff belly & snow-white tail spots
//                           0.88..1.00 = glossy obsidian eye, crisp white catchlight & sleek triangular black bill
//
// v2 Ultra-Hyper-Realism Upgrades (audited frame-by-frame against video_1.mp4 & photos 10544..10553.jpg):
//   1. True deep velvety metallic midnight-cobalt blue upperparts (fixed v1's washed-out baby-blue/cyan shift after gamma).
//   2. Rich dark charcoal-soot upper flight feathers & darker velvety brick-mahogany forehead/throat (no flat light grey or pumpkin orange).
//   3. Zero neck pinch: head & crown flow seamlessly in one continuous aerodynamic contour into the mantle, shoulders & plump chest.
//   4. Solid unbroken flight feathers & razor-sleek twin tail streamers: added internal wing-vane membrane + 2x denser streamer points
//      so ZERO sky-dots or dotted-line feathers appear in Sweeping, Skimming Strike, or Perched views.
//   5. Complete rebuild of Perched Barn Swallow (matching 10550, 10551, 10553.jpg): sleek 28-deg horizontal teardrop body,
//      seamless head-to-back contour, layered sculpted glossy navy-to-charcoal folded wing shields tapering into crisp crossed
//      primary tips, solid dark tail with ultra-sleek needle streamers, and compact curled dark passerine grasping feet.
//   6. Close-Up Anti-Split Micro-ASCII Freeze upgraded to exact main-game 128 px ceiling + near solidBoost for seamless macro zoom.

export type BarnSwallowView = 'sweeping' | 'skimming' | 'perched' | 'flock';
export type BarnSwallowFlightMode = 'figure8' | 'bank_turn' | 'fast_flap' | 'inspect';
export type BarnSwallowWeather = 'clear' | 'breeze' | 'storm' | 'rain';
export type BarnSwallowTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BarnSwallowCamPreset = 'hero' | 'underside' | 'dorsal' | 'side' | 'portrait';
export type BarnSwallowAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BarnSwallowLabState {
  seed: number;
  view: BarnSwallowView;
  flightMode: BarnSwallowFlightMode;
  weather: BarnSwallowWeather;
  timePreset: BarnSwallowTimePreset;
  camPreset: BarnSwallowCamPreset;
  asciiMode: BarnSwallowAsciiMode;
  pointCount: number;
  fps: number;
}

export const BARN_SWALLOW_STRIDE = 15;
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.012): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

export interface GeneratedBarnSwallowCloud {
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

  build(): GeneratedBarnSwallowCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / BARN_SWALLOW_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE PALETTE (MATCHING 10544..10553.jpg AFTER GAMMA!)
// Note: Linear 0.015..0.14 lifts cleanly under pow(1/2.2) to rich dark midnight-cobalt & charcoal!
// -----------------------------------------------------------------------------
const COL_COBALT_DEEP: Vec3   = [0.008, 0.024, 0.095]; // Velvety dark midnight-indigo shadow
const COL_COBALT_MID: Vec3    = [0.015, 0.056, 0.195]; // Rich metallic royal steel-cobalt
const COL_COBALT_BRIGHT: Vec3 = [0.028, 0.105, 0.305]; // Sunlit sapphire mantle glint
const COL_BLUE_BLACK: Vec3    = [0.009, 0.015, 0.040]; // Glossy blue-black breast collar & lores
const COL_RUST_DEEP: Vec3     = [0.300, 0.048, 0.010]; // Deep velvety burnt-chestnut throat margin
const COL_RUST_BRIGHT: Vec3   = [0.540, 0.115, 0.022]; // Vivid brick-rust forehead & chin
const COL_CREAM_BELLY: Vec3   = [0.860, 0.815, 0.720]; // Silky ivory-cream belly
const COL_PEACH_BUFF: Vec3    = [0.760, 0.560, 0.370]; // Warm apricot-buff lower flanks (10551, 10548)
const COL_WING_DARK: Vec3     = [0.024, 0.024, 0.030]; // Glossy charcoal-soot upper primaries (10544, 10546, 10553)
const COL_WING_SLATE: Vec3    = [0.058, 0.058, 0.070]; // Sunlit dark slate-brown upper vane
const COL_UNDER_COV: Vec3     = [0.680, 0.610, 0.495]; // Warm creamy-buff underwing coverts (10545, 10552)
const COL_UNDER_REM: Vec3     = [0.165, 0.145, 0.132]; // Warm smoky charcoal-taupe underwing primaries

// -----------------------------------------------------------------------------
// 1. SLEEK HEAD DETAILS (EYES + FLAT TRIANGULAR BLACK BILL)
//    Placed seamlessly onto the unified continuous head-neck-torso envelope (ZERO neck pinch!)
// -----------------------------------------------------------------------------
function addSwallowEyesAndBill(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  yawRad: number,
  pitchRad: number,
  openBeak: boolean,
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

  // A) Glossy Dark Obsidian Eyes with Subtle Pale Orbital Eyelid Ring & Crisp Specular Catchlight (10551, 10553!)
  for (const side of [-1, 1]) {
    const ex = side * 0.0086;
    const ey = 0.0018;
    const ez = 0.0056;
    const eYaw = side * 0.44;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { rad: 0.0005, n: 6,  col: [0.008, 0.008, 0.012] as Vec3, sub: 0.99, out: 0.0018 },
      { rad: 0.0014, n: 16, col: [0.012, 0.011, 0.015] as Vec3, sub: 0.98, out: 0.0016 },
      { rad: 0.0022, n: 22, col: [0.024, 0.020, 0.022] as Vec3, sub: 0.96, out: 0.0012 },
      { rad: 0.0027, n: 26, col: [0.16, 0.16, 0.18] as Vec3,    sub: 0.30, out: 0.0007 }, // Subtle thin lid highlight (10551!)
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const du = Math.cos(a) * rg.rad;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * ec, dy * 150.0, es + 0.25);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0016 * scale, rigParam, 0.5, rg.sub);
      }
    }
    // Crisp white specular catchlight
    const [cx, cy2, cz] = xf(ex + side * 0.0019 * ec, ey + 0.0008, ez + 0.0019 * es + 0.0005);
    const [cnx, cny, cnz] = xfn(side * ec, 0.40, es + 0.35);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.99, partKind, 0, 0.0011 * scale, rigParam, 0.5, 0.99);
  }

  // B) Short, Flat, Broad-Based Sleek Glossy Black Insect-Catching Bill (10550, 10551, 10553, 10548!)
  const upperTilt = openBeak ? -0.18 : 0.04;
  const lowerTilt = openBeak ?  0.44 : 0.02;

  for (let s = 0; s <= 20; ++s) {
    const t = s / 20;
    const len = t * 0.0086;
    const zPos = 0.0138 + Math.cos(upperTilt) * len;
    const yPos = 0.0003 - Math.sin(upperTilt) * len - t * t * 0.0007;
    const hw = (1.0 - safePow(t, 0.85) * 0.93) * 0.0040;
    const hh = (1.0 - safePow(t, 1.10) * 0.88) * 0.0016;
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.42)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const col: Vec3 = [mix(0.055, 0.018, t), mix(0.055, 0.018, t), mix(0.068, 0.024, t)];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * hh, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) * 1.4, 0.35);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0016 * scale, rigParam, 0.5, 0.95);
    }
  }
  for (let s = 0; s <= 16; ++s) {
    const t = s / 16;
    const len = t * 0.0078;
    const zPos = 0.0132 + Math.cos(lowerTilt) * len;
    const yPos = -0.0010 - Math.sin(lowerTilt) * len;
    const hw = (1.0 - safePow(t, 0.85) * 0.91) * 0.0036;
    const ringN = Math.max(5, Math.round(12 * (1.0 - t * 0.42)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const isInsideMouth = openBeak && Math.sin(a) > 0.15 && t < 0.72;
      const col: Vec3 = isInsideMouth ? [0.62, 0.24, 0.20] : [0.045, 0.045, 0.055];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * 0.0013, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) - 0.3, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0015 * scale, rigParam, 0.5, isInsideMouth ? 0.36 : 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 2. COMPACT CURLED DARK SLATE-BROWN PASSERINE FEET (FIXED v1 SPIDER-RAKE LEGS!)
//    Matches 10550, 10551, 10552, 10553: tiny tucked-in grasping toes, zero dotted sticks!
// -----------------------------------------------------------------------------
function addSwallowFeet(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  perched: boolean,
  partKind: number
): void {
  const footCol: Vec3 = [0.055, 0.044, 0.046];
  const clawCol: Vec3 = [0.018, 0.018, 0.022];

  // Fluffy ivory-cream tibial ankle tuft concealing upper leg cleanly (10551, 10553!)
  for (let i = 0; i < 26; ++i) {
    const a = (i / 26) * Math.PI * 2.0;
    const r = (0.0022 + rng() * 0.0022) * scale;
    const [cr, cg, cb] = jitterCol(COL_CREAM_BELLY, rng, 0.015);
    b.push(ox + Math.cos(a) * r, oy - rng() * 0.003 * scale, oz + Math.sin(a) * r,
           Math.cos(a), -0.35, Math.sin(a), cr, cg, cb, partKind, 12, 0.0026 * scale, 0.0, rng(), 0.62);
  }

  // Very short, sturdy dark tarsus (only 8 mm exposed when perched, 5 mm tucked in flight!)
  const legLen = perched ? 0.0085 : 0.0052;
  const dirY = perched ? -0.92 : -0.30;
  const dirZ = perched ?  0.34 : -0.95;
  for (let s = 0; s <= 12; ++s) {
    const t = s / 12;
    const cx = ox;
    const cy = oy + dirY * t * legLen * scale;
    const cz = oz + dirZ * t * legLen * scale;
    const rad = 0.0014 * scale;
    for (let k = 0; k < 6; ++k) {
      const a = (k / 6) * Math.PI * 2.0;
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.1, Math.sin(a), footCol[0], footCol[1], footCol[2], partKind, 0, 0.0016 * scale, 0.0, 0.5, 0.28);
    }
  }

  // Tightly curled grasping passerine toes (curved around imaginary twig/wire — ZERO straight rake sticks!)
  const fx = ox;
  const fy = oy + dirY * legLen * scale;
  const fz = oz + dirZ * legLen * scale;
  const toes: [number, number, number, number][] = perched
    ? [
        [ 0.32, -0.18,  0.92, 0.0082],
        [ 0.00, -0.12,  0.98, 0.0094],
        [-0.32, -0.18,  0.92, 0.0082],
        [ 0.00, -0.22, -0.96, 0.0076],
      ]
    : [
        [ 0.20, -0.35, -0.90, 0.0052],
        [-0.20, -0.35, -0.90, 0.0052],
        [ 0.00, -0.46, -0.88, 0.0056],
        [ 0.00, -0.25,  0.94, 0.0044],
      ];
  for (const [dx, dy, dz, toeLen] of toes) {
    for (let s = 0; s <= 14; ++s) {
      const t = s / 14;
      // Tight natural C-hook grasp curl around a twig!
      const curlY = safePow(t, 1.85) * (perched ? 0.0072 : 0.0042);
      const curlBack = perched && t > 0.55 ? safePow((t - 0.55) / 0.45, 2.0) * 0.0030 * Math.sign(dz) : 0.0;
      const px = fx + dx * t * toeLen * scale;
      const py = fy + (dy * t * toeLen - curlY) * scale;
      const pz = fz + (dz * t * toeLen - curlBack) * scale;
      const col = t > 0.70 ? clawCol : footCol;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], partKind, 0, (t > 0.70 ? 0.0011 : 0.0016) * scale, 0.0, 0.5, 0.30);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. SOLID ULTRA-DENSE SHINGLED FEATHER BLADE (ZERO DOTTED GAPS OR BEADED STREAMERS!)
// -----------------------------------------------------------------------------
function addSwallowFeather(
  b: PointCloudBuilder,
  rng: () => number,
  root: Vec3,
  dir: Vec3,
  widthDir: Vec3,
  normUp: Vec3,
  length: number,
  maxWidth: number,
  curlUp: number,
  curveSide: number,
  streamerStart: number,
  pointedTip: boolean,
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
    if (streamerStart < 0.90) {
      // Iconic outer tail streamer (R6): broad vane -> sleek solid continuous needle filament!
      if (u < 0.08) env = mix(0.72, 1.0, u / 0.08);
      else if (u < streamerStart) env = 1.0;
      else {
        const st = (u - streamerStart) / (1.0 - streamerStart);
        env = mix(1.0, 0.16, smoothstepJS(0.0, 0.22, st)) * mix(1.0, 0.48, st);
      }
    } else if (pointedTip) {
      if (u < 0.08) env = mix(0.70, 1.0, u / 0.08);
      else if (u < 0.72) env = mix(1.0, 0.88, (u - 0.08) / 0.64);
      else env = mix(0.88, 0.08, safePow((u - 0.72) / 0.28, 1.15));
    } else {
      if (u < 0.08) env = mix(0.72, 1.0, u / 0.08);
      else if (u < 0.84) env = 1.0;
      else {
        const tt = (u - 0.84) / 0.16;
        env = Math.sqrt(Math.max(0.03, 1.0 - tt * tt));
      }
    }

    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = safePow(u, 2.0) * curlUp;
    const sBend = safePow(Math.max(0.0, u - 0.34) / 0.66, 1.85) * curveSide;
    const cx = root[0] + dx * (u * length) + nx * lift + wx * sBend;
    const cy = root[1] + dy * (u * length) + ny * lift + wy * sBend;
    const cz = root[2] + dz * (u * length) + nz * lift + wz * sBend;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(3, Math.round(widSteps * clamp(env * 1.05, 0.34, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.00045 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.00042 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.00030 * ptScale;
        const jy = (rng() - 0.5) * 0.00020 * ptScale;
        const jz = (rng() - 0.5) * 0.00030 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.009);
        const tipShrink = streamerStart < 0.90 && u > streamerStart
          ? mix(0.86, 0.58, (u - streamerStart) / (1.0 - streamerStart))
          : mix(1.06, 0.86, u);
        b.push(
          px0 + nx * thk + jx,
          py0 + ny * thk + jy,
          pz0 + nz * thk + jz,
          nx * surf + wx * v * 0.14,
          ny * surf + wy * v * 0.14,
          nz * surf + wz * v * 0.14,
          r, g, bl,
          partKind, styled.glyph, ptSizeBase * ptScale * tipShrink, rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 4. ULTRA-HYPER-REALISTIC AIRBORNE BARN SWALLOW (SWEEPING / SKIMMING / FLOCK)
//    Single continuous aerodynamic head+neck+body teardrop (ZERO neck seam!)
//    Deep velvety metallic midnight-cobalt back + dark charcoal-slate scythe wings + crisp 10 white tail spots!
// -----------------------------------------------------------------------------
export function appendBarnSwallowAirborne(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  mode: 'sweep' | 'skim' = 'sweep',
  birdSlot = 0,
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x5c3a92d1);
  const isSkim = mode === 'skim';
  const bodyPart = birdSlot === 0 ? 0 : birdSlot;
  const leftWingPart = birdSlot === 0 ? 1 : birdSlot;
  const rightWingPart = birdSlot === 0 ? 2 : birdSlot;
  const tailPart = birdSlot === 0 ? 3 : birdSlot;

  // Unified spine running smoothly from tail-root (s=0, z=-0.048) -> chest -> neck -> crown -> bill-root (s=1, z=+0.072)!
  // Eliminates v1's separate head-ball neck pinch 100%!
  const bodyProfile = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.048, 0.072, s);
    // Smooth organic swallow fuselage: tapers gently at rump, full sleek breast at s=0.45, smooth tiny crown swell at s=0.84, sharp face taper to bill at s=1.0!
    const mainEnv = Math.sin(safePow(clamp(s / 0.84, 0.0, 1.0), 0.78) * Math.PI);
    const headBump = Math.sin(safePow(clamp((s - 0.68) / 0.32, 0.0, 1.0), 0.76) * Math.PI);
    const rx = Math.max(0.0032, mainEnv * 0.0195 + headBump * 0.0114 * (1.0 - mainEnv * 0.55));
    const ryTop = Math.max(0.0028, mainEnv * 0.0155 + headBump * 0.0102 * (1.0 - mainEnv * 0.50));
    const ryBot = Math.max(0.0028, mainEnv * 0.0188 + headBump * 0.0094 * (1.0 - mainEnv * 0.52));
    const headDrop = smoothstepJS(0.72, 1.0, s) * (isSkim ? -0.0065 : 0.0015);
    const yC = Math.sin(s * Math.PI) * 0.0025 + headDrop;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Down Core (zero sky-bleed at extreme macro zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const pr = bodyProfile(s);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? pr.ryTop : pr.ryBot) * 0.82;
      const col: Vec3 = sa > 0 ? COL_COBALT_DEEP : [0.55, 0.50, 0.44];
      const rigP = s > 0.78 ? smoothstepJS(0.78, 0.94, s) * 0.14 : 0.0;
      b.push(ca * pr.rx * 0.82 * scale, (pr.yC + sa * ry) * scale, pr.z * scale,
             ca, sa, 0.0, col[0], col[1], col[2], bodyPart, 0, 0.0052 * scale, rigP, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Aerodynamic Fuselage + Crown + Forehead + Throat + Collar + Belly!
  const spineSteps = Math.round(92 * detailMul);
  const circSteps = Math.round(58 * detailMul);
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

      const nMicro = (vnoise3(lx * 260, ly * 260, lz * 260) - 0.5) * 0.035;
      // Soft feather-border organic noise so color edges look like real plumage, never plastic stripes!
      const edgeNoise = (vnoise3(lx * 190, ly * 190, lz * 190) - 0.5) * 0.030;
      const sN = s + edgeNoise;

      // Exact Barn Swallow facial & body plumage zones (10544..10553.jpg):
      // 1. Rich deep brick-rust forehead blaze right above bill (s > 0.90, sa in 0.02..0.64, |ca| < 0.58)
      const forehead = smoothstepJS(0.895, 0.945, sN) * smoothstepJS(-0.02, 0.14, sa) * (1.0 - smoothstepJS(0.56, 0.72, sa)) * (1.0 - smoothstepJS(0.44, 0.64, Math.abs(ca)));
      // 2. Deep velvety burnt-chestnut chin & throat bib (s in 0.74..0.98, sa < -0.05)
      const throat = smoothstepJS(0.735, 0.785, sN + (1.0 - Math.abs(ca)) * 0.035) * (1.0 - smoothstepJS(-0.14, 0.06, sa)) * (1.0 - smoothstepJS(0.66, 0.84, Math.abs(ca)));
      // 3. Dark blue-black lore mask from bill through eyes
      const lore = smoothstepJS(0.84, 0.95, sN) * smoothstepJS(-0.14, 0.04, sa) * (1.0 - smoothstepJS(0.22, 0.36, sa)) * smoothstepJS(0.32, 0.58, Math.abs(ca));

      const rustAmt = clamp(Math.max(forehead, throat), 0.0, 1.0);
      const dorsalCut = 0.02 - smoothstepJS(0.48, 0.78, sN) * 0.22;

      let col: Vec3;
      let sub = 0.28;
      let glyph = 12;

      if (rustAmt > 0.35) {
        // Deep rich velvety mahogany-chestnut forehead & throat (NEVER pumpkin orange!)
        col = mixCol(COL_RUST_DEEP, COL_RUST_BRIGHT, smoothstepJS(0.35, 0.88, rustAmt) + nMicro);
        sub = 0.26;
        glyph = 13;
      } else if (sa > dorsalCut || sN > 0.78) {
        // Deep velvety glossy metallic midnight-cobalt back, mantle, rump & crown (10544, 10546, 10547!)
        const sheen = smoothstepJS(0.22, 0.90, sa) * (0.65 + 0.35 * Math.sin(s * Math.PI));
        col = mixCol(COL_COBALT_DEEP, COL_COBALT_MID, sheen * 0.85);
        col = mixCol(col, COL_COBALT_BRIGHT, smoothstepJS(0.62, 0.96, sa) * 0.38);
        if (lore > 0.35) {
          col = mixCol(col, COL_BLUE_BLACK, lore * 0.92);
          sub = 0.24;
        } else {
          sub = 0.49; // Glossy metallic cobalt iridescence!
        }
        // Tiny realistic white scapular flank tufts tucked at lower rear flank (10544.jpg!)
        const flankTuft = smoothstepJS(0.14, 0.26, sN) * (1.0 - smoothstepJS(0.28, 0.38, sN))
                        * smoothstepJS(0.76, 0.94, Math.abs(ca)) * (1.0 - smoothstepJS(0.08, 0.28, sa));
        if (flankTuft > 0.45) {
          col = mixCol(col, COL_CREAM_BELLY, flankTuft * 0.86);
          sub = 0.60;
        }
        glyph = 3;
      } else {
        // Ventral chest collar -> silky cream-white belly with warm peach-buff flank wash (10545, 10552!)
        const bandDip = (1.0 - Math.abs(ca)) * 0.055;
        const sBand = sN + bandDip;
        if (sBand > 0.60) {
          // Bold glossy midnight blue-black breast collar cleanly framing the chestnut throat!
          const edge = smoothstepJS(0.60, 0.645, sBand);
          col = mixCol(COL_CREAM_BELLY, COL_BLUE_BLACK, edge);
          sub = edge > 0.5 ? 0.46 : 0.64;
          glyph = 2;
        } else {
          const buffWash = smoothstepJS(0.24, 0.86, Math.abs(ca)) * smoothstepJS(0.16, 0.56, sN) * 0.40;
          col = mixCol(COL_CREAM_BELLY, COL_PEACH_BUFF, buffWash);
          sub = 0.65;
          glyph = 10;
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.010);
      const rigP = s > 0.82 ? smoothstepJS(0.82, 0.96, s) * 0.14 : 0.0;
      b.push(
        lx * scale, ly * scale, lz * scale,
        ca / Math.max(pr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.35,
        r, g, bl,
        bodyPart, glyph, 0.0033 * scale, rigP, rng(), sub
      );
    }
  }

  // A2) Clean Bright Creamy-White Undertail Coverts + Glossy Midnight-Blue Uppertail Coverts Overlap!
  for (let i = 0; i < 280; ++i) {
    const t = rng();
    const u = (rng() * 2.0 - 1.0) * (1.0 - t * 0.72);
    const lx = u * 0.0135;
    const lz = -0.042 - t * 0.028;
    const ly = -0.0042 + t * 0.0026 + (1.0 - u * u) * -0.0020;
    const [r, g, bl] = jitterCol(COL_CREAM_BELLY, rng, 0.010);
    b.push(lx * scale, ly * scale, lz * scale, u * 0.3, -0.95, -0.15,
           r, g, bl, tailPart, 10, 0.0030 * scale, t * 0.32, rng(), 0.66);
  }
  for (let i = 0; i < 240; ++i) {
    const t = rng();
    const u = (rng() * 2.0 - 1.0) * (1.0 - t * 0.62);
    const lx = u * 0.0125;
    const lz = -0.042 - t * 0.024;
    const ly = 0.0035 - t * 0.0022;
    const [r, g, bl] = jitterCol(mixCol(COL_COBALT_MID, COL_COBALT_DEEP, t), rng, 0.008);
    b.push(lx * scale, ly * scale, lz * scale, u * 0.25, 0.96, -0.10,
           r, g, bl, tailPart, 3, 0.0030 * scale, t * 0.28, rng(), 0.49);
  }

  // B) Glossy Obsidian Eyes + Short Flat Triangular Black Bill + Compact Tucked Feet
  const headY = isSkim ? -0.0045 : 0.0022;
  addSwallowEyesAndBill(b, rng, 0.0, headY * scale, 0.056 * scale, scale, 0.0, isSkim ? 0.34 : 0.04, isSkim, bodyPart, 0.14);
  addSwallowFeet(b, rng, -0.0058 * scale, -0.0145 * scale, -0.022 * scale, scale, false, bodyPart);
  addSwallowFeet(b, rng,  0.0058 * scale, -0.0145 * scale, -0.022 * scale, scale, false, bodyPart);

  // Tiny Hovering Meadow Gnat right in front of the open bill in Skimming Strike view (10548, 10549.jpg!)
  if (isSkim && birdSlot === 0) {
    const gx = 0.0, gy = -0.018 * scale, gz = 0.104 * scale;
    for (let i = 0; i < 30; ++i) {
      const a = (i / 30) * Math.PI * 2.0;
      const isWing = i >= 10;
      const dx = isWing ? (i % 2 === 0 ? 1 : -1) * (0.0012 + (i - 10) * 0.00024) : Math.cos(a) * 0.0012;
      const dy = isWing ? 0.0010 + Math.sin(a) * 0.0006 : Math.sin(a) * 0.0009;
      const dz = isWing ? Math.cos(a) * 0.0014 : Math.sin(a) * 0.0022;
      const col: Vec3 = isWing ? [0.85, 0.88, 0.92] : [0.06, 0.05, 0.04];
      b.push(gx + dx * scale, gy + dy * scale, gz + dz * scale, 0, 1, 0,
             col[0], col[1], col[2], 0, 10, (isWing ? 0.0013 : 0.0016) * scale, 0.0, rng(), isWing ? 0.72 : 0.25);
    }
  }

  // C) LONG, NARROW, SCYTHE-SHAPED POINTED WINGS (~0.36 m wingspan) — 100% SEALED SOLID VANES!
  const wingSpan = 0.166;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.010 + s * wingSpan);
    const wristArch = Math.sin(safePow(clamp(s / 0.35, 0.0, 1.0), 0.78) * Math.PI * 0.5);
    const scytheBack = safePow(Math.max(0.0, (s - 0.30) / 0.70), 1.30);
    const z = 0.022 + wristArch * 0.018 - scytheBack * (isSkim ? 0.062 : 0.074);
    const y = isSkim
      ? (safePow(s, 0.80) * 0.096 + Math.sin(s * Math.PI) * 0.012)
      : (wristArch * 0.013 - safePow(Math.max(0.0, s - 0.36), 1.22) * 0.011);
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? leftWingPart : rightWingPart;

    // C1. Solid Leading Arm, Seamless Scapular Shoulder Blend & Layered Coverts Shell
    const armSteps = Math.round(84 * detailMul);
    const covSteps = Math.round(26 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.78;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.040, 0.014, smoothstepJS(0.0, 0.78, s));
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.0046 * (1.0 - s * 0.65);
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.0042 * (1.0 - s * 0.70);
        const wx = lx0 + (rng() - 0.5) * 0.0006;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0006;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.28;
          let glyph = 3;

          if (surf > 0) {
            // UPPERWING COVERTS (10544, 10546, 10547): Deep velvety metallic midnight-cobalt transitioning smoothly into dark charcoal!
            const cobaltZone = (1.0 - smoothstepJS(0.28, 0.64, s)) * (1.0 - smoothstepJS(0.54, 0.94, c));
            const baseCobalt = mixCol(COL_COBALT_DEEP, COL_COBALT_MID, 0.62 * (1.0 - c * 0.4));
            col = mixCol(COL_WING_DARK, baseCobalt, cobaltZone);
            sub = cobaltZone > 0.30 ? 0.49 : 0.30;
            glyph = 3;
          } else {
            // UNDERWING COVERTS (10545, 10548, 10552): Warm creamy-buff inner lining + thin dark charcoal leading margin
            const leadingDark = (1.0 - smoothstepJS(0.03, 0.16, c)) * smoothstepJS(0.14, 0.50, s);
            const outerFade = smoothstepJS(0.46, 0.76, s);
            col = mixCol(COL_UNDER_COV, COL_UNDER_REM, outerFade * 0.72);
            col = mixCol(col, [0.055, 0.048, 0.048], leadingDark * 0.82);
            sub = 0.64;
            glyph = 10;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.009);
          b.push(
            wx * scale, wy * scale, wz * scale,
            side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
            r, g, bl,
            wPart, glyph, 0.0032 * scale, s, rng(), sub
          );
        }
      }
    }

    // C2. 10 Broad Tightly Shingled Secondaries (S1..S10) — Deep Charcoal-Slate Top / Warm Smoky-Taupe Underside!
    const numSec = 10;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.00, 0.40, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - i * 0.00014) * scale, (rz - 0.015) * scale];
      const fLen = mix(0.044, 0.056, Math.sin(f * Math.PI * 0.78)) * scale;
      const fWid = 0.0170 * scale; // Broad >65% overlap -> ZERO sky gaps even during sharp wing arcs!
      const fanOut = side * mix(-0.08, 0.16, f);
      const liftDir = isSkim ? 0.36 : -0.02;
      addSwallowFeather(
        b, rng, root,
        [fanOut, liftDir, -0.96], [side * 0.96, liftDir * 0.25, fanOut], [0.0, 1.0, 0.04],
        fLen, fWid, -0.001 * scale, 0.0, 1.0, false,
        wPart, s, clamp(s + 0.06, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          const paleEdge = smoothstepJS(0.90, 1.0, u);
          if (surf > 0) {
            // Deep glossy charcoal-soot secondary with rich midnight-cobalt base sheen (10544, 10546, 10547!)
            let c = mixCol(COL_COBALT_DEEP, COL_WING_SLATE, smoothstepJS(0.08, 0.55, u));
            c = mixCol(c, COL_WING_DARK, smoothstepJS(0.48, 0.94, u));
            c = mixCol(c, [0.13, 0.135, 0.16], paleEdge * 0.35);
            if (onShaft) c = [0.018, 0.018, 0.024];
            return { col: c, sub: u < 0.30 ? 0.45 : 0.26, glyph: 7 };
          } else {
            // Warm smoky dark-taupe underside with crisp pale silvery-buff feather shafts (10545, 10552!)
            let c = mixCol([0.24, 0.21, 0.185], [0.085, 0.075, 0.070], smoothstepJS(0.12, 0.90, u));
            c = mixCol(c, [0.36, 0.32, 0.28], paleEdge * 0.35);
            if (onShaft) c = [0.58, 0.54, 0.48];
            return { col: c, sub: 0.70, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(24 * detailMul), Math.round(10 * detailMul), scale, 0.0030
      );
    }

    // C3. 9 Long Sleek Swept Scythe Primaries (P1..P9) — Smooth Razor-Pointed Sickle Tip (ZERO Sky Gaps!)
    const numPrim = 9;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1);
      const s = mix(0.40, 0.74, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - p * 0.00014) * scale, (rz - mix(0.014, 0.002, pf)) * scale];
      const fanAng = mix(-1.16, -0.34, safePow(pf, 0.88));
      const fLen = mix(0.060, 0.094, safePow(pf, 0.76)) * scale;
      const fWid = mix(0.0180, 0.0135, pf) * scale;
      const liftDir = isSkim ? mix(0.42, 0.68, pf) : mix(0.01, 0.06, pf);

      addSwallowFeather(
        b, rng, root,
        [side * Math.cos(fanAng), liftDir, Math.sin(fanAng)],
        [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)],
        [0.0, 1.0, 0.0],
        fLen, fWid, (isSkim ? 0.008 : 0.003) * pf * scale, 0.0, 1.0, true,
        wPart, s, clamp(s + 0.28, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          const tipDark = smoothstepJS(0.55, 0.98, u);
          if (surf > 0) {
            // Deep glossy charcoal-soot primaries with subtle steel-blue glint along outer web (10544, 10546, 10547!)
            let c = mixCol(COL_WING_SLATE, COL_WING_DARK, tipDark * 0.88);
            if (v > 0.45 && u < 0.82) c = mixCol(c, [0.10, 0.12, 0.18], 0.42);
            if (onShaft) c = [0.016, 0.016, 0.022];
            return { col: c, sub: 0.28, glyph: 7 };
          } else {
            // Warm sunlit translucent smoky grey-brown under-primaries with bright shafts (10545, 10548, 10552!)
            let c = mixCol([0.28, 0.245, 0.21], [0.075, 0.068, 0.065], tipDark * 0.86);
            if (v < -0.20) c = mixCol(c, [0.36, 0.32, 0.28], 0.30);
            if (onShaft) c = [0.68, 0.64, 0.58];
            return { col: c, sub: 0.74, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(30 * detailMul), Math.round(10 * detailMul), scale, 0.0029
      );
    }
  }

  // D) ICONIC 12-FEATHER DEEPLY FORKED SWALLOWTAIL + CRISP ARC OF 10 SNOW-WHITE SPOTS + SOLID STREAMERS!
  const numRect = 12;
  const spreadMul = isSkim ? 0.56 : 0.45;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const isCentral = (i === 5 || i === 6);
    const isStreamer = (i === 0 || i === numRect - 1);

    const tailLen = (isStreamer
      ? 0.112
      : mix(0.044, 0.070, safePow(absU / 0.82, 1.32))) * scale;
    const fWid = (isStreamer ? 0.0145 : 0.0165) * scale;
    const spreadAng = u * spreadMul;
    const root: Vec3 = [u * 0.0062 * scale, (-0.0015 - absU * 0.0004) * scale, -0.042 * scale];
    const sideCurve = isStreamer ? Math.sign(u) * 0.013 * scale : 0.0;
    const dirY = isSkim ? -0.14 : -0.02;

    addSwallowFeather(
      b, rng, root,
      [Math.sin(spreadAng), dirY, -Math.cos(spreadAng)],
      [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)],
      [0.0, 1.0, dirY],
      tailLen, fWid, (isStreamer ? 0.004 : 0.001) * scale, sideCurve,
      isStreamer ? 0.46 : 1.0, isStreamer,
      tailPart, 0.0, 1.0,
      (t, v, surf) => {
        // Bold crisp snow-white oval subterminal "tail mirror" arc across R2..R6 (10546, 10547, 10552!)
        let whiteSpot = 0.0;
        if (!isCentral) {
          const spotCenterT = isStreamer ? 0.38 : mix(0.65, 0.61, absU);
          const spotRadiusT = isStreamer ? 0.085 : 0.130;
          const innerWebV = (u * v < 0.0) ? Math.abs(v) : Math.abs(v) * 1.9;
          const dSpot = Math.hypot((t - spotCenterT) / spotRadiusT, (innerWebV - 0.38) / 0.54);
          whiteSpot = 1.0 - smoothstepJS(0.62, 0.96, dSpot);
        }

        const baseDark: Vec3 = surf > 0
          ? mixCol(COL_COBALT_DEEP, COL_WING_DARK, smoothstepJS(0.08, 0.50, t))
          : [0.055, 0.052, 0.058];
        const snowWhite: Vec3 = [0.98, 0.98, 0.99];
        const c = mixCol(baseDark, snowWhite, whiteSpot);
        const onShaft = Math.abs(v) < 0.08 && whiteSpot < 0.3;
        return {
          col: onShaft ? [0.015, 0.015, 0.020] : c,
          sub: whiteSpot > 0.4 ? 0.78 : (surf > 0 && t < 0.32 ? 0.46 : 0.24),
          glyph: whiteSpot > 0.4 ? 10 : 0,
        };
      },
      Math.round((isStreamer ? 70 : 32) * detailMul), Math.round(9 * detailMul), scale, 0.0029
    );
  }
}

// -----------------------------------------------------------------------------
// 5. COMPLETE REBUILD: ULTRA-HYPER-REALISTIC PERCHED BARN SWALLOW (10550, 10551, 10553.jpg!)
//    - Seamless continuous teardrop body-to-head contour (ZERO neck pinch / bowling-pin marble head!)
//    - Deep glossy metallic midnight-cobalt crown, mantle & folded wing shoulders
//    - Vivid deep brick-rust forehead & throat + bold glossy blue-black breast band + plump cream-buff belly
//    - Sculpted layered glossy charcoal folded wing shields tapering into long pointed tips
//    - Solid dark closed forked tail + razor-sleek unbroken twin needle streamers + compact curled dark claws!
// -----------------------------------------------------------------------------
export function appendBarnSwallowPerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x2b9e417f);

  // Authentic sleek 28-degree perched swallow stance (exact 10550, 10551, 10553.jpg silhouette!)
  const bodyPitch = 0.50;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = 0.036;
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

  // Unified continuous perched swallow profile (s=0 rump z=-0.048 -> s=0.45 plump chest -> s=0.86 sleek crown -> s=1.0 bill root!)
  const perchProfile = (s: number): { az: number; ayC: number; rx: number; ryTop: number; ryBot: number } => {
    const az = mix(-0.048, 0.072, s);
    const bodyEnv = Math.sin(safePow(clamp(s / 0.86, 0.0, 1.0), 0.76) * Math.PI);
    const headEnv = Math.sin(safePow(clamp((s - 0.66) / 0.34, 0.0, 1.0), 0.74) * Math.PI);
    const chestPlump = Math.sin(clamp((s - 0.14) / 0.66, 0.0, 1.0) * Math.PI) * 0.0050;
    const rx = Math.max(0.0034, bodyEnv * 0.0215 + headEnv * 0.0118 * (1.0 - bodyEnv * 0.54) + chestPlump * 0.35);
    const ryTop = Math.max(0.0030, bodyEnv * 0.0175 + headEnv * 0.0108 * (1.0 - bodyEnv * 0.48));
    const ryBot = Math.max(0.0030, bodyEnv * 0.0215 + headEnv * 0.0102 * (1.0 - bodyEnv * 0.52) + chestPlump);
    const ayC = smoothstepJS(0.70, 1.0, s) * 0.0042; // Slight proud upright head lift without neck pinch!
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
      const col: Vec3 = sa > 0 ? COL_COBALT_DEEP : [0.55, 0.50, 0.44];
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0052 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Unified Seamless Perched Torso + Plump Cream-Buff Chest + Deep Cobalt Crown/Back + Chestnut Face!
  const sSteps = 108;
  const cSteps = 68;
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

      const nMicro = (vnoise3(ax * 250, ay * 250, az * 250) - 0.5) * 0.032;
      const edgeNoise = (vnoise3(ax * 190, ay * 190, az * 190) - 0.5) * 0.026;
      const sN = s + edgeNoise;

      const forehead = smoothstepJS(0.895, 0.945, sN) * smoothstepJS(-0.02, 0.14, sa) * (1.0 - smoothstepJS(0.56, 0.72, sa)) * (1.0 - smoothstepJS(0.44, 0.64, Math.abs(ca)));
      const throat = smoothstepJS(0.730, 0.780, sN + (1.0 - Math.abs(ca)) * 0.040) * (1.0 - smoothstepJS(-0.14, 0.06, sa)) * (1.0 - smoothstepJS(0.66, 0.84, Math.abs(ca)));
      const lore = smoothstepJS(0.84, 0.95, sN) * smoothstepJS(-0.14, 0.04, sa) * (1.0 - smoothstepJS(0.22, 0.36, sa)) * smoothstepJS(0.32, 0.58, Math.abs(ca));
      const rustAmt = clamp(Math.max(forehead, throat), 0.0, 1.0);
      const dorsalCut = 0.02 - smoothstepJS(0.48, 0.78, sN) * 0.22;

      let col: Vec3;
      let sub = 0.30;
      let glyph = 12;

      if (rustAmt > 0.35) {
        col = mixCol(COL_RUST_DEEP, COL_RUST_BRIGHT, smoothstepJS(0.35, 0.88, rustAmt) + nMicro);
        sub = 0.26;
        glyph = 13;
      } else if (sa > dorsalCut || sN > 0.78) {
        const sheen = smoothstepJS(0.22, 0.92, sa);
        col = mixCol(COL_COBALT_DEEP, COL_COBALT_MID, sheen * 0.85);
        col = mixCol(col, COL_COBALT_BRIGHT, smoothstepJS(0.64, 0.96, sa) * 0.38);
        if (lore > 0.35) {
          col = mixCol(col, COL_BLUE_BLACK, lore * 0.92);
          sub = 0.24;
        } else {
          sub = 0.49;
        }
        // Subtle crisp white flank edge tucked under folded shoulder (10553.jpg!)
        const shoulderFlash = smoothstepJS(0.50, 0.62, sN) * (1.0 - smoothstepJS(0.64, 0.72, sN))
                            * smoothstepJS(0.78, 0.95, Math.abs(ca)) * (1.0 - smoothstepJS(0.02, 0.20, sa));
        if (shoulderFlash > 0.48) {
          col = COL_CREAM_BELLY;
          sub = 0.62;
        }
        glyph = 3;
      } else {
        const bandDip = (1.0 - Math.abs(ca)) * 0.065;
        const sBand = sN + bandDip;
        if (sBand > 0.59) {
          const edge = smoothstepJS(0.59, 0.635, sBand);
          col = mixCol(COL_CREAM_BELLY, COL_BLUE_BLACK, edge);
          sub = edge > 0.5 ? 0.46 : 0.64;
          glyph = 2;
        } else {
          // Plump silky ivory-cream chest with warm apricot-buff lower flank shading (10551, 10553!)
          const buffTint = smoothstepJS(0.26, 0.88, Math.abs(ca)) * 0.36;
          col = mixCol(COL_CREAM_BELLY, COL_PEACH_BUFF, buffTint);
          sub = 0.65;
          glyph = 10;
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.010);
      const rigP = s > 0.82 ? smoothstepJS(0.82, 0.96, s) * 0.14 : 0.0;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0033 * scale, rigP, rng(), sub);
    }
  }

  // B) SCULPTED LAYERED FOLDED WING SHIELDS HUGGING BOTH FLANKS + LONG TAPERED CROSSED PRIMARY TIPS (10550, 10551, 10553!)
  for (const side of [-1, 1]) {
    // B1. Thick metallic-cobalt upper wing coverts & sleek dark secondaries contoured smoothly around the flanks!
    const uSteps = 66;
    const vSteps = 30;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps; // 0 = shoulder bend (az=+0.026), 1 = long crossed pointed primary tips (az=-0.105)!
      const az = mix(0.028, -0.105, u);
      const wingDrop = -u * 0.006;
      const wHalfAng = mix(0.95, 0.22, safePow(u, 1.25));
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps; // 0 = upper dorsal wing edge, 1 = lower wing margin along white flank
        const ang = mix(0.18, 0.18 + wHalfAng * 1.45, v);
        // Hug the body cleanly for u<0.55, then converge gracefully to slender crossed tips behind the rump!
        const radX = mix(0.0235, 0.0035, safePow(u, 1.32));
        const radY = mix(0.0195, 0.0045, safePow(u, 1.28));
        const crossShift = -side * safePow(Math.max(0.0, (u - 0.50) / 0.50), 1.65) * 0.008;
        const ax = side * Math.sin(ang) * radX + crossShift;
        const ay = Math.cos(ang) * radY + wingDrop + 0.0025 * (1.0 - u);

        const [px, py, pz] = toWorld(ax, ay, az);
        const [nx, ny, nz] = toNorm(side * Math.sin(ang), Math.cos(ang), -0.16);

        // Layered feather shingle lines along folded primaries & coverts (10550, 10551.jpg!)
        const isCoverts = u < 0.46;
        const featherRib = smoothstepJS(0.72, 0.96, Math.sin(v * 26.0 + u * 14.0));
        let col: Vec3;
        let sub = 0.28;
        if (isCoverts) {
          const covBlend = 1.0 - smoothstepJS(0.18, 0.46, u);
          col = mixCol(COL_WING_SLATE, COL_COBALT_MID, covBlend * 0.90);
          col = mixCol(col, COL_COBALT_BRIGHT, covBlend * (1.0 - v) * 0.35);
          sub = covBlend > 0.35 ? 0.49 : 0.32;
        } else {
          col = mixCol(COL_WING_SLATE, COL_WING_DARK, smoothstepJS(0.46, 0.85, u));
          col = mixCol(col, [0.14, 0.145, 0.175], featherRib * 0.38); // Crisp folded primary feather edges!
          sub = 0.28;
        }
        const [r, g, bl] = jitterCol(col, rng, 0.008);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, isCoverts ? 3 : 7, 0.0031 * scale * mix(1.0, 0.72, u), 0.0, rng(), sub);
      }
    }
  }

  // C) SOLID CLOSED DARK FORKED TAIL + RAZOR-SLEEK UNBROKEN TWIN NEEDLE STREAMERS (10551, 10553!)
  for (let i = 0; i < 8; ++i) {
    const u = (i / 7) * 2.0 - 1.0;
    const isStreamer = (i === 0 || i === 7);
    const len = (isStreamer ? 0.118 : mix(0.056, 0.072, Math.abs(u))) * scale;
    const root = toWorld(u * 0.0055, -0.0025, -0.042);
    const dir = toNorm(u * (isStreamer ? 0.042 : 0.032), -0.035, -0.997);
    const wid = toNorm(1.0, 0.0, u * 0.035);
    const nrm = toNorm(0.0, 1.0, -0.035);
    addSwallowFeather(
      b, rng, root, dir, wid, nrm, len, (isStreamer ? 0.0095 : 0.0115) * scale, 0.0,
      isStreamer ? Math.sign(u) * 0.0022 * scale : 0.0,
      isStreamer ? 0.44 : 1.0, isStreamer, 0, 0.0, 0.0,
      (t, _v, surf) => {
        const c: Vec3 = surf > 0 ? COL_WING_DARK : [0.055, 0.052, 0.058];
        const baseWhite = surf < 0 ? (1.0 - smoothstepJS(0.0, 0.28, t)) * 0.88 : 0.0;
        return { col: mixCol(c, COL_CREAM_BELLY, baseWhite), sub: baseWhite > 0.4 ? 0.64 : 0.26, glyph: 0 };
      },
      isStreamer ? 78 : 30, 6, scale, 0.0027
    );
  }

  // D) Glossy Obsidian Eyes + Flat Triangular Black Bill + Compact Curled Dark Passerine Claws (seated at y = 0!)
  const [hx, hy, hz] = toWorld(0.0, 0.0042, 0.056);
  addSwallowEyesAndBill(b, rng, hx, hy, hz, scale, 0.0, -0.04, false, 0, 0.14);
  addSwallowFeet(b, rng, -0.0085 * scale, 0.0175 * scale, 0.002 * scale, scale, true, 0);
  addSwallowFeet(b, rng,  0.0085 * scale, 0.0175 * scale, 0.002 * scale, scale, true, 0);
}

export function generateBarnSwallowScene(seed: number, view: BarnSwallowView): GeneratedBarnSwallowCloud {
  const b = new PointCloudBuilder();
  if (view === 'sweeping') {
    appendBarnSwallowAirborne(b, seed, 1.0, 'sweep', 0, 1.0);
  } else if (view === 'skimming') {
    appendBarnSwallowAirborne(b, seed, 1.0, 'skim', 0, 1.0);
  } else if (view === 'perched') {
    appendBarnSwallowPerchedPure(b, seed, 1.0);
  } else {
    appendBarnSwallowAirborne(b, seed, 1.0, 'sweep', 0, 0.78);
    appendBarnSwallowAirborne(b, seed + 109, 0.96, 'sweep', 4, 0.72);
    appendBarnSwallowAirborne(b, seed + 227, 0.94, 'sweep', 5, 0.72);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (TRUE DEEP METALLIC COBALT + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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

const BARN_SWALLOW_VS = `#version 300 es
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
uniform vec3 uFlock2Off;
uniform vec3 uFlock2Ang;
uniform vec3 uFlock3Off;
uniform vec3 uFlock3Ang;

uniform float uWingFlap;
uniform float uWingDihed;
uniform float uTailTwist;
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
    float breath = sin(uTime * 3.2) * 0.0005;
    pos.y += breath * smoothstep(0.015, 0.075, pos.y);
    if (rig > 0.05) {
      float scanYaw = sin(uTime * 1.05) * 0.22;
      float tiltZ = sin(uTime * 0.68 + 1.1) * 0.09;
      vec3 pivot = vec3(0.0, 0.062, 0.044);
      vec3 hp = pos - pivot;
      hp = rotY(rotZ(hp, tiltZ), scanYaw);
      N = rotY(rotZ(N, tiltZ), scanYaw);
      pos = hp + pivot;
    }
  } else if (part < 3.5) {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.010;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float outerSpan = max(0.0, rig - 0.35);
      float flapAng = side * (uWingFlap * (0.72 + 0.58 * rig) + uWingDihed * (1.0 - outerSpan * 0.6));
      float whip = sin(uTime * 15.0 + animSeed * 19.0) * 0.0012 * outerSpan * (0.35 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += whip + outerSpan * outerSpan * uWingFlap * 0.022;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.0015, -0.042);
      tp = rotX(tp, uTailPitch);
      tp = rotZ(tp, uTailTwist * (0.30 + 0.70 * rig));
      tp.y += sin(uTime * 14.0 - rig * 4.5) * 0.0014 * rig * rig;
      N = rotZ(rotX(N, uTailPitch), uTailTwist);
      pos = tp + vec3(0.0, -0.0015, -0.042);
    } else if (rig > 0.05) {
      float scanYaw = sin(uTime * 1.35) * 0.12;
      vec3 hp = pos - vec3(0.0, 0.002, 0.056);
      hp = rotY(hp, scanYaw);
      N = rotY(N, scanYaw);
      pos = hp + vec3(0.0, 0.002, 0.056);
    }
    pos = rotZ(pos, uFlyAngles.z);
    pos = rotX(pos, uFlyAngles.y);
    pos = rotY(pos, uFlyAngles.x) + uFlyOffset;
    N = normalize(rotY(rotX(rotZ(N, uFlyAngles.z), uFlyAngles.y), uFlyAngles.x));
  } else {
    bool isSecond = (part < 4.5);
    float ph = isSecond ? 1.8 : 3.9;
    float pFlap = sin(uTime * 9.5 + ph) * 0.34 * max(0.0, sin(uTime * 1.1 + ph));
    if (abs(pos.x) > 0.012) {
      float side = (pos.x < 0.0) ? -1.0 : 1.0;
      float span = clamp((abs(pos.x) - 0.010) / 0.166, 0.0, 1.0);
      vec3 lp = pos - vec3(side * 0.010, 0.0, 0.0);
      lp = rotZ(lp, side * (pFlap * (0.65 + 0.55 * span) + 0.05));
      pos = lp + vec3(side * 0.010, 0.0, 0.0);
    }
    vec3 ang = isSecond ? uFlock2Ang : uFlock3Ang;
    vec3 off = isSecond ? uFlock2Off : uFlock3Off;
    pos = rotZ(pos, ang.z);
    pos = rotX(pos, ang.y);
    pos = rotY(pos, ang.x) + off;
    N = normalize(rotY(rotX(rotZ(N, ang.z), ang.y), ang.x));
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.42) / 1.42, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);

  // Calibrated Deep Glossy Midnight-Cobalt Iridescence (NO baby-blue washout!):
  // Shadow stays rich velvety midnight-navy; direct sun-angle flashes deep royal sapphire!
  float isMetallic = smoothstep(0.37, 0.44, subTag) * (1.0 - smoothstep(0.54, 0.60, subTag));
  float fresnel = pow(1.0 - ndv, 2.8);
  float iridGlint = pow(ndh, 14.0) * 0.65 + fresnel * 0.25;
  vec3 cobaltSheen = mix(vec3(0.02, 0.09, 0.34), vec3(0.14, 0.44, 0.88), clamp(pow(ndh, 22.0), 0.0, 1.0));

  float isGloss = smoothstep(0.88, 0.95, subTag);
  float specPow = mix(34.0, 112.0, isGloss);
  float specAmp = isGloss * 1.25 + isMetallic * 0.46 + uWet * 0.14;
  vec3 specTint = mix(vec3(0.28, 0.56, 0.98), vec3(1.0, 0.98, 0.94), isGloss);
  float spec = specAmp * pow(ndh, specPow);

  float isTranslucent = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.5);
  float sss = isTranslucent * (0.24 * fresnel + 0.64 * backLight) * max(L.y + 0.35, 0.0);

  // Rich natural contrast (deep crisp shadows on dark navy & charcoal, luminous clean cream belly!)
  vec3 hemi = mix(vec3(0.055, 0.060, 0.055), uSkyCol * 0.38 + vec3(0.04, 0.05, 0.07), N.y * 0.5 + 0.5) * 0.56;
  vec3 direct = uSunCol * (ndl * 0.96 + wrapNdl * 0.18);
  vec3 lit = albedo * (hemi + direct)
           + cobaltSheen * (isMetallic * iridGlint * 0.55) * uSunCol
           + specTint * spec * uSunCol
           + albedo * vec3(1.12, 0.98, 0.84) * sss * uSunCol;

  lit = lit / (lit + vec3(0.76));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.020);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px eliminates macro gaps completely!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.14, 0.45, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const BARN_SWALLOW_FS = `#version 300 es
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
      // CLOSE-UP ANTI-SPLIT FREEZE (exact 1:1 with main-game 10x14 px micro-ASCII tiling!):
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

export class BarnSwallowLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: BarnSwallowLabState) => void;
  private skyProg: WebGLProgram;
  private swallowProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.72;
  private camPitch = 0.24;
  private camDist = 0.35;
  private camTarget: Vec3 = [0.0, 0.0, -0.02];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: BarnSwallowLabState = {
    seed: 20261214,
    view: 'sweeping',
    flightMode: 'figure8',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: BarnSwallowLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.swallowProg = compileProgram(gl, BARN_SWALLOW_VS, BARN_SWALLOW_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.08, 1.65);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.08, 1.65);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateBarnSwallowScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = BARN_SWALLOW_STRIDE * 4;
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

  setView(view: BarnSwallowView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setFlightMode(mode: BarnSwallowFlightMode): void {
    this.state.flightMode = mode;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: BarnSwallowAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: BarnSwallowWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: BarnSwallowTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: BarnSwallowCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: BarnSwallowCamPreset): void {
    if (c === 'underside') {
      this.camYaw = 0.42; this.camPitch = -0.88; this.camDist = 0.35;
      this.camTarget = [0.0, 0.0, -0.02];
    } else if (c === 'dorsal') {
      this.camYaw = 2.48; this.camPitch = 0.82; this.camDist = 0.35;
      this.camTarget = [0.0, 0.0, -0.02];
    } else if (c === 'side') {
      this.camYaw = 1.46; this.camPitch = 0.06; this.camDist = this.state.view === 'perched' ? 0.24 : 0.31;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.040 : 0.0, -0.01];
    } else if (c === 'portrait') {
      this.camYaw = 0.56; this.camPitch = 0.06; this.camDist = 0.130;
      this.camTarget = this.state.view === 'perched' ? [0.0, 0.064, 0.044] : [0.0, 0.002, 0.050];
    } else {
      if (this.state.view === 'perched') {
        this.camYaw = 1.08; this.camPitch = 0.14; this.camDist = 0.25;
        this.camTarget = [0.0, 0.038, -0.015];
      } else if (this.state.view === 'flock') {
        this.camYaw = 0.42; this.camPitch = 0.26; this.camDist = 0.64;
        this.camTarget = [0.0, 0.01, 0.0];
      } else if (this.state.view === 'skimming') {
        this.camYaw = 0.92; this.camPitch = 0.12; this.camDist = 0.34;
        this.camTarget = [0.0, 0.02, 0.01];
      } else {
        this.camYaw = 0.72; this.camPitch = 0.24; this.camDist = 0.35;
        this.camTarget = [0.0, 0.0, -0.02];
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

    let sunDir: Vec3 = [0.48, 0.76, 0.44];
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
    let f2Off: Vec3 = [-0.18, -0.09, -0.14];
    let f2Ang: Vec3 = [2.42, 0.08, -0.58];
    let f3Off: Vec3 = [0.17, 0.11, -0.16];
    let f3Ang: Vec3 = [-0.62, -0.06, 0.52];
    let wingFlap = 0.0, wingDihed = 0.04, tailTwist = 0.0, tailPitch = 0.0;

    if (this.state.view === 'flock') {
      flyOffset = [0.02 + Math.sin(elapsed * 1.1) * 0.03, 0.01 + Math.sin(elapsed * 2.2) * 0.018, 0.08];
      flyYaw = -0.18 + Math.sin(elapsed * 0.85) * 0.24;
      flyBank = 0.52 * Math.sin(elapsed * 0.85 + 0.4);
      flyPitch = -0.05;
      wingFlap = Math.sin(elapsed * 10.5) * 0.34 * Math.max(0.0, Math.sin(elapsed * 1.2));
      tailTwist = flyBank * 0.95;

      f2Off = [-0.19 + Math.cos(elapsed * 0.95) * 0.035, -0.09 + Math.cos(elapsed * 1.9) * 0.016, -0.12];
      f2Ang = [2.48 + Math.cos(elapsed * 0.80) * 0.22, 0.08, -0.56 + Math.cos(elapsed * 0.9) * 0.18];

      f3Off = [0.18 + Math.sin(elapsed * 0.90 + 1.4) * 0.035, 0.11 + Math.sin(elapsed * 2.0 + 1.2) * 0.016, -0.15];
      f3Ang = [-0.58 + Math.sin(elapsed * 0.78 + 1.0) * 0.22, -0.06, 0.48 + Math.sin(elapsed * 0.95) * 0.18];
    } else if (this.state.view === 'skimming') {
      flyOffset = [0.0, Math.sin(elapsed * 3.4) * 0.008, 0.0];
      flyPitch = 0.10 + Math.cos(elapsed * 3.4) * 0.03;
      flyBank = Math.sin(elapsed * 1.1) * 0.12;
      wingFlap = Math.sin(elapsed * 7.8) * 0.16;
      wingDihed = 0.06;
      tailTwist = Math.sin(elapsed * 2.2) * 0.12;
      tailPitch = -0.14;
    } else if (this.state.flightMode === 'figure8') {
      flyOffset = [Math.sin(elapsed * 0.95) * 0.022, Math.sin(elapsed * 1.90) * 0.012, 0.0];
      flyBank = 0.62 * Math.sin(elapsed * 0.95);
      flyYaw = 0.22 * Math.cos(elapsed * 0.95);
      flyPitch = -0.06 * Math.cos(elapsed * 1.90);
      const burst = Math.max(0.0, Math.sin(elapsed * 1.15) - 0.28) / 0.72;
      wingFlap = Math.sin(elapsed * 11.2) * 0.42 * burst;
      wingDihed = 0.05;
      tailTwist = flyBank * 0.88;
      tailPitch = -0.04;
    } else if (this.state.flightMode === 'bank_turn') {
      flyBank = 0.92 * Math.sin(elapsed * 0.82);
      flyYaw = 0.30 * Math.sin(elapsed * 0.41);
      flyPitch = 0.08 * Math.cos(elapsed * 0.82);
      wingDihed = 0.06;
      tailTwist = flyBank * 1.05;
      tailPitch = -0.06;
    } else if (this.state.flightMode === 'fast_flap') {
      wingFlap = Math.sin(elapsed * 11.5) * 0.54;
      flyOffset = [0.0, -Math.sin(elapsed * 11.5 - 0.35) * 0.010, 0.0];
      flyPitch = 0.08 + Math.cos(elapsed * 11.5) * 0.04;
      tailTwist = Math.sin(elapsed * 2.4) * 0.14;
      tailPitch = -0.05;
    } else {
      wingDihed = 0.04;
      tailTwist = 0.10;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.swallowProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.swallowProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.swallowProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uWet'), wet);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uFlyOffset'), flyOffset);
    gl.uniform3f(gl.getUniformLocation(this.swallowProg, 'uFlyAngles'), flyYaw, flyPitch, flyBank);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uFlock2Off'), f2Off);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uFlock2Ang'), f2Ang);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uFlock3Off'), f3Off);
    gl.uniform3fv(gl.getUniformLocation(this.swallowProg, 'uFlock3Ang'), f3Ang);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uWingDihed'), wingDihed);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uTailTwist'), tailTwist);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uTailPitch'), tailPitch);
    gl.uniform1f(gl.getUniformLocation(this.swallowProg, 'uIsPerched'), this.state.view === 'perched' ? 1.0 : 0.0);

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
