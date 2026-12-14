// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Barn Swallow (Hirundo rustica) v1 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (BARN_SWALLOW_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.34 m wingspan × ~0.19 m length)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Body, Metallic Cobalt Back, Rust Forehead/Throat, Blue-Black Breast Band, Cream Belly, Eyes, Bill & Feet
//                             1 = Left Scythe Wing (metallic cobalt coverts, creamy-buff underwing, 10 secondaries & 9 swept primaries)
//                             2 = Right Scythe Wing (mirrored articulated wing)
//                             3 = 12-Feather Deeply Forked Swallowtail (10 oval snow-white tail spots + twin ultra-long needle streamers!)
//                             4 = Partner Swallow #2 (Flock view — opposing figure-eight bank)
//                             5 = Partner Swallow #3 (Flock view — high banking wingman)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = matte dark flight feathers, charcoal-slate primaries, undercoat & tiny slate feet
//                           0.36..0.58 = metallic iridescent steel-cobalt blue crown/mantle/coverts & glossy blue-black breast band
//                           0.59..0.84 = backlit translucent smoky underwing feathers, creamy-buff belly & snow-white tail spots
//                           0.88..1.00 = glossy obsidian eye, bright white specular catchlight & sleek flat black bill
//
// Built with every anti-artifact lock proven on Red Kite v3:
//   - Opaque recessed inner down core under torso/neck/head (zero sky-bleed at any zoom).
//   - Tightly shingled >55% overlapping broad flight feathers (zero wing comb/rake gaps).
//   - Close-Up Anti-Split Micro-ASCII Freeze (continuous 1/vz up to 64 px + point-center-anchored 10x14 px tiling > 14 px).
//   - Safe non-negative power helper (safePow) for zero 32-bit float NaNs when porting 1:1 to C++17.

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

function jitterCol(c: Vec3, rng: () => number, amp = 0.018): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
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
// 1. SLEEK AERODYNAMIC BARN SWALLOW HEAD:
//    Metallic cobalt crown/cheeks, vivid brick-rust forehead & throat, glossy obsidian eye
//    with crisp catchlight, and short flat triangular black insect-catching bill!
//    Matched directly to 10548, 10550, 10551, 10553.jpg
// -----------------------------------------------------------------------------
function addSculptedSwallowHead(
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

  // A) Solid Opaque Inner Cranial Core (zero sky-bleed at extreme macro zoom!)
  for (let iv = 1; iv < 14; ++iv) {
    const v = (iv / 14) * Math.PI;
    const sv = Math.sin(v), cv = Math.cos(v);
    for (let iu = 0; iu < 22; ++iu) {
      const u = (iu / 22) * Math.PI * 2.0;
      const sx = sv * Math.cos(u), syv = cv, sz = sv * Math.sin(u);
      const frontTaper = sz > 0 ? (1.0 - sz * 0.38) : (1.0 + Math.abs(sz) * 0.08);
      const [px, py, pz] = xf(sx * 0.0100 * frontTaper, syv * 0.0092, sz * 0.0135);
      const [nx, ny, nz] = xfn(sx, syv, sz);
      b.push(px, py, pz, nx, ny, nz, 0.06, 0.11, 0.24, partKind, 0, 0.0040 * scale, rigParam, 0.5, 0.18);
    }
  }

  // B) Outer Sleek Rounded Swallow Skull, Vivid Chestnut Forehead & Chin/Throat + Metallic Cobalt Crown/Cheeks
  const uSteps = 54;
  const vSteps = 34;
  for (let iv = 0; iv <= vSteps; ++iv) {
    const v = (iv / vSteps) * Math.PI;
    for (let iu = 0; iu < uSteps; ++iu) {
      const u = (iu / uSteps) * Math.PI * 2.0;
      const jU = u + (rng() - 0.5) * 0.07;
      const jV = clamp(v + (rng() - 0.5) * 0.055, 0.04, Math.PI - 0.04);
      const sv = Math.sin(jV), cv = Math.cos(jV);
      const sx = sv * Math.cos(jU);
      const syv = cv;
      const sz = sv * Math.sin(jU);

      // Compact streamlined passerine skull smoothly merging back into upper chest
      const frontTaper = sz > 0 ? (1.0 - safePow(sz, 0.90) * 0.40) : (1.0 + Math.abs(sz) * 0.12);
      const rx = 0.0124 * frontTaper;
      const ry = 0.0110 * (sz > 0.25 ? (1.0 - (sz - 0.25) * 0.20) : 1.0);
      const rz = 0.0168;

      const lx = sx * rx;
      const ly = syv * ry;
      const lz = sz * rz;

      // Exact Barn Swallow facial markings (10550, 10551, 10553.jpg):
      // 1. Brick-rust forehead blaze right above the bill
      const forehead = smoothstepJS(0.46, 0.68, sz) * smoothstepJS(0.05, 0.20, syv) * (1.0 - smoothstepJS(0.58, 0.76, syv)) * (1.0 - smoothstepJS(0.42, 0.60, Math.abs(sx)));
      // 2. Deep vivid rufous-chestnut chin & throat bib
      const throat = smoothstepJS(-0.18, 0.15, sz) * (1.0 - smoothstepJS(-0.12, 0.06, syv)) * (1.0 - smoothstepJS(0.62, 0.80, Math.abs(sx)));
      // 3. Dark black-blue lore mask running cleanly from bill base through the glossy dark eye
      const loreMask = smoothstepJS(0.32, 0.72, sz) * smoothstepJS(-0.16, 0.02, syv) * (1.0 - smoothstepJS(0.18, 0.34, syv)) * smoothstepJS(0.28, 0.55, Math.abs(sx));

      const rustAmt = clamp(Math.max(forehead, throat), 0.0, 1.0);
      const microTex = (vnoise3(lx * 320, ly * 320, lz * 320) - 0.5) * 0.08;

      let col: Vec3;
      let sub = 0.48; // Metallic iridescent steel-cobalt sheen!
      let glyph = 12;

      if (rustAmt > 0.35) {
        // Rich velvety brick-chestnut forehead & throat (slightly darker burnt sienna near margins)
        const brightRust: Vec3 = [0.78 + microTex, 0.26 + microTex * 0.5, 0.07];
        const deepRust: Vec3 = [0.58, 0.16, 0.045];
        col = mixCol(deepRust, brightRust, smoothstepJS(0.35, 0.85, rustAmt));
        sub = 0.28;
        glyph = 13;
      } else {
        // Glossy metallic steel-cobalt crown, nape & cheeks
        const cobaltCrown: Vec3 = [0.055 + microTex * 0.4, 0.18 + microTex * 0.6, 0.44 + microTex * 0.8];
        const deepBlueBlack: Vec3 = [0.035, 0.065, 0.15];
        const cheekDark = smoothstepJS(-0.10, 0.50, sz) * (1.0 - smoothstepJS(0.25, 0.55, syv));
        col = mixCol(cobaltCrown, deepBlueBlack, clamp(cheekDark * 0.55 + loreMask * 0.85, 0.0, 1.0));
        sub = loreMask > 0.4 ? 0.22 : 0.49;
        glyph = 3;
      }

      const [r, g, bl] = jitterCol(col, rng, 0.015);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(sx / Math.max(rx, 0.002), syv / Math.max(ry, 0.002), sz / rz);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, glyph, 0.0024 * scale, rigParam, rng(), sub);
    }
  }

  // C) Glossy Dark Obsidian Eyes with Crisp Specular Catchlight (10551, 10553.jpg)
  for (const side of [-1, 1]) {
    const ex = side * 0.0092;
    const ey = 0.0018;
    const ez = 0.0068;
    const eYaw = side * 0.45;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { rad: 0.0005, n: 6,  col: [0.02, 0.02, 0.03] as Vec3, sub: 0.99, out: 0.0016 },
      { rad: 0.0015, n: 14, col: [0.03, 0.025, 0.03] as Vec3, sub: 0.98, out: 0.0014 },
      { rad: 0.0023, n: 22, col: [0.06, 0.05, 0.05] as Vec3, sub: 0.96, out: 0.0010 },
      { rad: 0.0028, n: 24, col: [0.10, 0.12, 0.18] as Vec3, sub: 0.30, out: 0.0005 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const du = Math.cos(a) * rg.rad;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * ec, dy * 140.0, es + 0.25);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0013 * scale, rigParam, 0.5, rg.sub);
      }
    }
    // Crisp bright white eye catchlight
    const [cx, cy2, cz] = xf(ex + side * 0.0017 * ec, ey + 0.0008, ez + 0.0017 * es + 0.0005);
    const [cnx, cny, cnz] = xfn(side * ec, 0.40, es + 0.35);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.99, partKind, 0, 0.0010 * scale, rigParam, 0.5, 0.99);
  }

  // D) Short, Flat, Broad-Based Triangular Black Insect-Catching Bill (closed or wide open gape in Skimming Strike!)
  const upperTilt = openBeak ? -0.18 : 0.04;
  const lowerTilt = openBeak ?  0.42 : 0.02;

  // Upper mandible
  const uStepsB = 18;
  for (let s = 0; s <= uStepsB; ++s) {
    const t = s / uStepsB;
    const len = t * 0.0092;
    const zPos = 0.0152 + Math.cos(upperTilt) * len;
    const yPos = 0.0004 - Math.sin(upperTilt) * len - t * t * 0.0008;
    const hw = (1.0 - safePow(t, 0.85) * 0.92) * 0.0044;
    const hh = (1.0 - safePow(t, 1.10) * 0.88) * 0.0018;
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.45)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const col: Vec3 = [mix(0.11, 0.04, t), mix(0.11, 0.04, t), mix(0.13, 0.05, t)];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * hh, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) * 1.3, 0.35);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0013 * scale, rigParam, 0.5, 0.94);
    }
  }
  // Lower mandible (+ soft pink-buff open insect-catching gape when skimming!)
  for (let s = 0; s <= 15; ++s) {
    const t = s / 15;
    const len = t * 0.0084;
    const zPos = 0.0146 + Math.cos(lowerTilt) * len;
    const yPos = -0.0012 - Math.sin(lowerTilt) * len;
    const hw = (1.0 - safePow(t, 0.85) * 0.90) * 0.0040;
    const ringN = Math.max(5, Math.round(12 * (1.0 - t * 0.45)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const isInsideMouth = openBeak && Math.sin(a) > 0.15 && t < 0.72;
      const col: Vec3 = isInsideMouth ? [0.80, 0.48, 0.42] : [0.09, 0.09, 0.11];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * 0.0014, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) - 0.3, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0012 * scale, rigParam, 0.5, isInsideMouth ? 0.40 : 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 2. TINY DELICATE DARK SLATE-BROWN PASSERINE FEET (10551, 10552, 10553.jpg)
// -----------------------------------------------------------------------------
function addSwallowFeet(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  perched: boolean,
  partKind: number
): void {
  const footCol: Vec3 = [0.14, 0.12, 0.13];
  const clawCol: Vec3 = [0.05, 0.05, 0.06];

  // Tiny fluffy white-cream ankle tuft
  for (let i = 0; i < 18; ++i) {
    const a = (i / 18) * Math.PI * 2.0;
    const r = 0.0038 * scale;
    const [cr, cg, cb] = jitterCol([0.92, 0.89, 0.82], rng, 0.02);
    b.push(ox + Math.cos(a) * r, oy - 0.002 * scale, oz + Math.sin(a) * r,
           Math.cos(a), -0.3, Math.sin(a), cr, cg, cb, partKind, 12, 0.0020 * scale, 0.0, rng(), 0.28);
  }

  // Slender dark tarsus
  const legLen = perched ? 0.0135 : 0.0075;
  const dirY = perched ? -0.94 : -0.32;
  const dirZ = perched ?  0.30 : -0.94;
  for (let s = 0; s <= 10; ++s) {
    const t = s / 10;
    const cx = ox;
    const cy = oy + dirY * t * legLen * scale;
    const cz = oz + dirZ * t * legLen * scale;
    const rad = 0.0015 * scale;
    for (let k = 0; k < 6; ++k) {
      const a = (k / 6) * Math.PI * 2.0;
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.1, Math.sin(a), footCol[0], footCol[1], footCol[2], partKind, 0, 0.0012 * scale, 0.0, 0.5, 0.30);
    }
  }

  // 4 Delicate Curved Passerine Toes (3 forward, 1 back hallux)
  const fx = ox;
  const fy = oy + dirY * legLen * scale;
  const fz = oz + dirZ * legLen * scale;
  const toes: Vec3[] = perched
    ? [[0.42, -0.30, 0.85], [0.0, -0.24, 0.97], [-0.42, -0.30, 0.85], [0.0, -0.40, -0.92]]
    : [[0.24, -0.40, -0.88], [-0.24, -0.40, -0.88], [0.0, -0.52, -0.84], [0.0, -0.30, 0.94]];
  for (const [dx, dy, dz] of toes) {
    const toeLen = perched ? 0.0125 : 0.0075;
    for (let s = 0; s <= 9; ++s) {
      const t = s / 9;
      const curl = safePow(t, 2.0) * (perched ? 0.0085 : 0.0055);
      const px = fx + dx * t * toeLen * scale;
      const py = fy + (dy * t * toeLen - curl) * scale;
      const pz = fz + dz * t * toeLen * scale;
      const col = t > 0.68 ? clawCol : footCol;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], partKind, 0, (t > 0.68 ? 0.0009 : 0.0012) * scale, 0.0, 0.5, 0.30);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. SHINGLED SCULPTED FEATHER BLADE (BROAD OVERLAPPING VANES + TAPERED STREAMER SUPPORT)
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
  curveSide: number,     // Gentle outward sweep for twin tail streamers!
  streamerStart: number, // 1.0 = normal broad feather; ~0.46 = outer R6 swallowtail streamer!
  pointedTip: boolean,   // True for sleek scythe primaries, false for rounded secondaries/rectrices
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (u: number, v: number, surf: number) => { col: Vec3; sub: number; glyph: number },
  lenSteps: number,
  widSteps: number,
  ptScale: number,
  ptSizeBase = 0.0024
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    let env: number;
    if (streamerStart < 0.90) {
      // Iconic Barn Swallow outer tail streamer (R6): full broad vane -> graceful needle filament!
      if (u < 0.08) {
        env = mix(0.68, 1.0, u / 0.08);
      } else if (u < streamerStart) {
        env = 1.0;
      } else {
        const st = (u - streamerStart) / (1.0 - streamerStart);
        env = mix(1.0, 0.14, smoothstepJS(0.0, 0.24, st)) * mix(1.0, 0.52, st);
      }
    } else if (pointedTip) {
      // Sleek tapered scythe primary feather
      if (u < 0.08) env = mix(0.65, 1.0, u / 0.08);
      else if (u < 0.72) env = mix(1.0, 0.88, (u - 0.08) / 0.64);
      else env = mix(0.88, 0.09, safePow((u - 0.72) / 0.28, 1.15));
    } else {
      // Broad rounded overlapping secondary / rectrix (zero comb gaps!)
      if (u < 0.08) env = mix(0.68, 1.0, u / 0.08);
      else if (u < 0.84) env = 1.0;
      else {
        const tt = (u - 0.84) / 0.16;
        env = Math.sqrt(Math.max(0.03, 1.0 - tt * tt));
      }
    }

    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = safePow(u, 2.0) * curlUp;
    const sBend = safePow(Math.max(0.0, u - 0.35) / 0.65, 1.85) * curveSide;
    const cx = root[0] + dx * (u * length) + nx * lift + wx * sBend;
    const cy = root[1] + dy * (u * length) + ny * lift + wy * sBend;
    const cz = root[2] + dz * (u * length) + nz * lift + wz * sBend;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(3, Math.round(widSteps * clamp(env * 1.05, 0.30, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0005 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.00042 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.00035 * ptScale;
        const jy = (rng() - 0.5) * 0.00025 * ptScale;
        const jz = (rng() - 0.5) * 0.00035 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.012);
        const tipShrink = streamerStart < 0.90 && u > streamerStart ? mix(0.88, 0.58, (u - streamerStart) / (1.0 - streamerStart)) : mix(1.04, 0.84, u);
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
//    Exact real-world 0.34 m wingspan × 0.188 m total length (10544..10549, 10552.jpg)
// -----------------------------------------------------------------------------
export function appendBarnSwallowAirborne(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  mode: 'sweep' | 'skim' = 'sweep',
  birdSlot = 0, // 0 = primary articulated bird, 4 = partner #2, 5 = partner #3
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x5c3a92d1);
  const isSkim = mode === 'skim';
  const bodyPart = birdSlot === 0 ? 0 : birdSlot;
  const leftWingPart = birdSlot === 0 ? 1 : birdSlot;
  const rightWingPart = birdSlot === 0 ? 2 : birdSlot;
  const tailPart = birdSlot === 0 ? 3 : birdSlot;

  // A0) Solid Opaque Inner Down Core inside Torso (zero sky-bleed at extreme zoom!)
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const z = mix(-0.044, 0.048, s);
    const env = Math.sin(safePow(s, 0.82) * Math.PI);
    const rx = mix(0.005, 0.0165, safePow(env, 0.68));
    const ry = mix(0.0045, 0.0155, safePow(env, 0.68));
    const ySpine = Math.sin(s * Math.PI) * 0.003;
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const col: Vec3 = sa > 0 ? [0.05, 0.12, 0.28] : [0.80, 0.76, 0.68];
      const rigP = s > 0.78 ? smoothstepJS(0.78, 0.95, s) * 0.15 : 0.0;
      b.push(ca * rx * scale, (ySpine + sa * ry) * scale, z * scale, ca, sa, 0.0,
             col[0], col[1], col[2], bodyPart, 0, 0.0044 * scale, rigP, 0.5, 0.18);
    }
  }

  // A1) Streamlined Aerodynamic Torso: Metallic Cobalt Back, Bold Blue-Black Breast Band, Rust Throat & Silky Cream Belly!
  const spineSteps = Math.round(74 * detailMul);
  const circSteps = Math.round(52 * detailMul);
  for (let is = 0; is <= spineSteps; ++is) {
    const s = is / spineSteps; // 0 = tail base (z=-0.048), 1 = head junction (z=+0.052)
    const z = mix(-0.048, 0.052, s);
    const neckT = smoothstepJS(0.72, 1.0, s);
    const env = Math.sin(safePow(s, 0.82) * Math.PI);
    const ySpine = Math.sin(s * Math.PI) * 0.003 + (isSkim ? -neckT * 0.005 : neckT * 0.002);

    const rx = mix(0.0052, 0.0195, safePow(env, 0.66)) * (1.0 - neckT * 0.24);
    const ryTop = mix(0.0048, 0.0162, safePow(env, 0.70)) * (1.0 - neckT * 0.20);
    const ryBot = mix(0.0048, 0.0190, safePow(env, 0.64)) * (1.0 - neckT * 0.22);

    for (let ic = 0; ic < circSteps; ++ic) {
      const a = (ic / circSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;
      const lx = ca * rx;
      const ly = ySpine + sa * ry;
      const lz = z + (rng() - 0.5) * 0.0008;

      const nMicro = (vnoise3(lx * 240, ly * 240, lz * 240) - 0.5) * 0.06;
      const isDorsal = sa > 0.06 - smoothstepJS(0.55, 0.85, s) * 0.18;

      let col: Vec3;
      let sub = 0.28;
      let glyph = 12;

      if (isDorsal) {
        // Metallic iridescent steel-cobalt blue back, mantle & rump (10544, 10546, 10547.jpg!)
        const sheenBand = smoothstepJS(0.25, 0.85, sa) * (1.0 - Math.abs(s - 0.50) * 0.6);
        const deepCobalt: Vec3 = [0.045, 0.14, 0.36];
        const brightSapphire: Vec3 = [0.09, 0.28, 0.58];
        col = mixCol(deepCobalt, brightSapphire, sheenBand * 0.75 + nMicro);
        // Subtle tiny white scapular flank tufts peeking at the rear flank-back border (10544.jpg!)
        const flankTuft = smoothstepJS(0.18, 0.34, s) * (1.0 - smoothstepJS(0.36, 0.48, s))
                        * smoothstepJS(0.74, 0.92, Math.abs(ca)) * (1.0 - smoothstepJS(0.12, 0.34, sa));
        if (flankTuft > 0.45) {
          col = mixCol(col, [0.92, 0.92, 0.90], flankTuft * 0.85);
          sub = 0.30;
        } else {
          sub = 0.49; // Strong metallic cobalt iridescence!
        }
        glyph = 3;
      } else {
        // Ventral chest/belly transitions (10545, 10552, 10553.jpg):
        //   s in 0.80..1.00 -> vivid brick-rust throat
        //   s in 0.58..0.80 (dipping cleanly in a V-chevron at center!) -> glossy blue-black breast collar
        //   s in 0.00..0.58 -> silky creamy ivory-white belly with subtle warm apricot-buff flanks!
        const bandDip = (1.0 - Math.abs(ca)) * 0.065; // Authentic swallow chest-band dip!
        const sBand = s + bandDip;
        if (sBand > 0.83) {
          col = [0.76 + nMicro, 0.25 + nMicro * 0.4, 0.065]; // Vivid chestnut-rust throat
          sub = 0.28;
          glyph = 13;
        } else if (sBand > 0.62) {
          // Crisp glossy midnight blue-black breast collar
          const bandEdge = smoothstepJS(0.62, 0.67, sBand);
          const collarCol: Vec3 = [0.04, 0.075, 0.17];
          const creamBelly: Vec3 = [0.95, 0.92, 0.85];
          col = mixCol(creamBelly, collarCol, bandEdge);
          sub = bandEdge > 0.5 ? 0.46 : 0.64;
          glyph = 2;
        } else {
          // Silky creamy-white belly & warm peach-buff flank wash (10548, 10551, 10552.jpg!)
          const buffWash = smoothstepJS(0.25, 0.85, Math.abs(ca)) * smoothstepJS(0.18, 0.58, s) * 0.42;
          const pureCream: Vec3 = [0.96, 0.93, 0.86];
          const warmBuff: Vec3 = [0.91, 0.78, 0.61];
          col = mixCol(pureCream, warmBuff, buffWash);
          sub = 0.65;
          glyph = 10;
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.014);
      const rigP = s > 0.78 ? smoothstepJS(0.78, 0.96, s) * 0.15 : 0.0;
      b.push(
        lx * scale, ly * scale, lz * scale,
        ca / Math.max(rx, 0.003), sa / Math.max(ry, 0.003), (s - 0.5) * 0.35,
        r, g, bl,
        bodyPart, glyph, 0.0026 * scale, rigP, rng(), sub
      );
    }
  }

  // A2) Clean Bright Creamy-White Undertail Coverts Sweeping Under the Fork Base (10552.jpg!)
  for (let i = 0; i < 240; ++i) {
    const t = rng();
    const u = (rng() * 2.0 - 1.0) * (1.0 - t * 0.78);
    const lx = u * 0.013;
    const lz = -0.042 - t * 0.026;
    const ly = -0.0045 + t * 0.0028 + (1.0 - u * u) * -0.0020;
    const [r, g, bl] = jitterCol([0.96, 0.94, 0.89], rng, 0.012);
    b.push(lx * scale, ly * scale, lz * scale, u * 0.3, -0.95, -0.15,
           r, g, bl, tailPart, 10, 0.0023 * scale, t * 0.35, rng(), 0.66);
  }

  // B) Sleek Aerodynamic Swallow Head (open gape in Skimming Strike!) + Tucked Tiny Dark Feet
  addSculptedSwallowHead(
    b, rng,
    0.0, (isSkim ? -0.003 : 0.002) * scale, 0.056 * scale,
    scale, 0.0, isSkim ? 0.34 : 0.05, isSkim, bodyPart, 0.15
  );
  addSwallowFeet(b, rng, -0.0065 * scale, -0.0145 * scale, -0.020 * scale, scale, false, bodyPart);
  addSwallowFeet(b, rng,  0.0065 * scale, -0.0145 * scale, -0.020 * scale, scale, false, bodyPart);

  // Tiny Hovering Meadow Gnat right in front of the open bill in Skimming Strike view (10548, 10549.jpg!)
  if (isSkim && birdSlot === 0) {
    const gx = 0.0, gy = -0.016 * scale, gz = 0.104 * scale;
    for (let i = 0; i < 28; ++i) {
      const a = (i / 28) * Math.PI * 2.0;
      const isWing = i >= 10;
      const dx = isWing ? (i % 2 === 0 ? 1 : -1) * (0.0012 + (i - 10) * 0.00025) : Math.cos(a) * 0.0012;
      const dy = isWing ? 0.0010 + Math.sin(a) * 0.0006 : Math.sin(a) * 0.0009;
      const dz = isWing ? Math.cos(a) * 0.0014 : Math.sin(a) * 0.0022;
      const col: Vec3 = isWing ? [0.85, 0.88, 0.92] : [0.10, 0.08, 0.07];
      b.push(gx + dx * scale, gy + dy * scale, gz + dz * scale, 0, 1, 0,
             col[0], col[1], col[2], 0, 10, (isWing ? 0.0011 : 0.0014) * scale, 0.0, rng(), isWing ? 0.72 : 0.25);
    }
  }

  // C) LONG, NARROW, SCYTHE-SHAPED SWEPT POINTED WINGS (~0.34 m full wingspan!)
  //    Matched directly to 10544, 10545, 10546, 10547, 10548, 10552.jpg — ZERO splayed fingers!
  const wingSpan = 0.156;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.012 + s * wingSpan);
    // Sleek forward curve to wrist (s=0.35), then dramatic continuous backward scythe sweep to sharp point!
    const wristArch = Math.sin(safePow(clamp(s / 0.36, 0.0, 1.0), 0.80) * Math.PI * 0.5);
    const scytheBack = safePow(Math.max(0.0, (s - 0.32) / 0.68), 1.32);
    const z = 0.025 + wristArch * 0.020 - scytheBack * (isSkim ? 0.056 : 0.068);
    // Dramatic high V-cup arch in Skimming Strike (10548.jpg), sleek gull-sweep in Sweeping!
    const y = isSkim
      ? (safePow(s, 0.82) * 0.098 + Math.sin(s * Math.PI) * 0.012)
      : (wristArch * 0.014 - safePow(Math.max(0.0, s - 0.38), 1.25) * 0.012);
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? leftWingPart : rightWingPart;

    // C1. Smooth Wing Leading Arm & Layered Coverts Shell (Metallic Cobalt Top / Creamy-Buff Underside!)
    const armSteps = Math.round(78 * detailMul);
    const covSteps = Math.round(24 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.76;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.036, 0.014, smoothstepJS(0.0, 0.76, s));
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.0046 * (1.0 - s * 0.65);
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.0040 * (1.0 - s * 0.70);
        const wx = lx0 + (rng() - 0.5) * 0.0007;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0007;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.28;
          let glyph = 3;

          if (surf > 0) {
            // UPPERWING COVERTS (10544, 10546, 10547.jpg): Glossy metallic steel-cobalt -> glossy blue-black outer coverts
            const cobaltZone = (1.0 - smoothstepJS(0.32, 0.66, s)) * (1.0 - smoothstepJS(0.55, 0.92, c));
            const cobalt: Vec3 = [0.055, 0.19, 0.46];
            const blueBlack: Vec3 = [0.085, 0.11, 0.19];
            col = mixCol(blueBlack, cobalt, cobaltZone);
            sub = cobaltZone > 0.35 ? 0.49 : 0.34;
            glyph = 3;
          } else {
            // UNDERWING COVERTS (10545, 10548, 10552.jpg): Soft warm creamy-buff / pale ivory-beige with dark thin leading trim!
            const leadingDark = (1.0 - smoothstepJS(0.04, 0.18, c)) * smoothstepJS(0.18, 0.55, s);
            const outerFade = smoothstepJS(0.48, 0.74, s);
            const creamCov: Vec3 = [0.85, 0.80, 0.69];
            const smokyCov: Vec3 = [0.46, 0.42, 0.37];
            col = mixCol(creamCov, smokyCov, outerFade * 0.65);
            col = mixCol(col, [0.16, 0.14, 0.14], leadingDark * 0.78);
            sub = 0.64;
            glyph = 10;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.012);
          b.push(
            wx * scale, wy * scale, wz * scale,
            side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
            r, g, bl,
            wPart, glyph, 0.0025 * scale, s, rng(), sub
          );
        }
      }
    }

    // C2. 10 Broad Tightly Shingled Secondaries (S1..S10) — Zero Gaps, Smooth Scalloped Trailing Curve!
    const numSec = 10;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.00, 0.40, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - i * 0.00015) * scale, (rz - 0.015) * scale];
      const fLen = mix(0.044, 0.056, Math.sin(f * Math.PI * 0.78)) * scale;
      const fWid = 0.0145 * scale; // >60% overlap -> 100% solid aerodynamic wing surface!
      const fanOut = side * mix(-0.08, 0.16, f);
      const liftDir = isSkim ? 0.36 : -0.02;
      addSwallowFeather(
        b, rng, root,
        [fanOut, liftDir, -0.96], [side * 0.96, liftDir * 0.25, fanOut], [0.0, 1.0, 0.04],
        fLen, fWid, -0.001 * scale, 0.0, 1.0, false,
        wPart, s, clamp(s + 0.06, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.08;
          const paleEdge = smoothstepJS(0.90, 1.0, u);
          if (surf > 0) {
            // Upperwing secondary: glossy charcoal-slate with steel-blue sheen near base
            let c = mixCol([0.11, 0.15, 0.26], [0.16, 0.16, 0.19], smoothstepJS(0.15, 0.65, u));
            c = mixCol(c, [0.34, 0.35, 0.38], paleEdge * 0.32);
            if (onShaft) c = [0.09, 0.09, 0.11];
            return { col: c, sub: u < 0.35 ? 0.44 : 0.28, glyph: 7 };
          } else {
            // Underwing secondary: warm smoky grey-brown with crisp pale silvery shafts (10545, 10552!)
            let c = mixCol([0.42, 0.38, 0.34], [0.22, 0.20, 0.19], smoothstepJS(0.10, 0.88, u));
            c = mixCol(c, [0.58, 0.54, 0.48], paleEdge * 0.35);
            if (onShaft) c = [0.74, 0.70, 0.65];
            return { col: c, sub: 0.70, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(22 * detailMul), Math.round(9 * detailMul), scale, 0.0023
      );
    }

    // C3. 9 Long Sleek Swept Scythe Primaries (P1..P9) — Smooth Continuous Pointed Sickle Wingtip!
    //     NO separated raptor fingers; P8/P9 form the razor-pointed outer sweep (10544, 10546, 10547, 10552!)
    const numPrim = 9;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1); // 0 = P1 inner primary, 1 = P9 outermost leading tip!
      const s = mix(0.41, 0.72, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0005 - p * 0.00015) * scale, (rz - mix(0.014, 0.002, pf)) * scale];
      // Sweep smoothly from backward (-1.18 rad) to razor-sleek outward scythe (-0.36 rad)
      const fanAng = mix(-1.18, -0.34, safePow(pf, 0.88));
      // Progressive length increase to the sharp aerodynamic outer primaries (P8/P9 longest!)
      const fLen = mix(0.058, 0.088, safePow(pf, 0.76)) * scale;
      const fWid = mix(0.0155, 0.0115, pf) * scale;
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
          const tipDark = smoothstepJS(0.60, 0.98, u);
          if (surf > 0) {
            // Glossy dark charcoal-slate primaries with subtle cool metallic steel edge (10544, 10547!)
            let c = mixCol([0.18, 0.19, 0.23], [0.09, 0.095, 0.12], tipDark * 0.85);
            if (v > 0.45 && u < 0.85) c = mixCol(c, [0.28, 0.30, 0.35], 0.35);
            if (onShaft) c = [0.07, 0.07, 0.09];
            return { col: c, sub: 0.32, glyph: 7 };
          } else {
            // Translucent warm smoky grey-brown under-primaries with bright pale shafts (10545, 10548, 10552!)
            let c = mixCol([0.46, 0.42, 0.37], [0.19, 0.17, 0.16], tipDark * 0.82);
            if (v < -0.25) c = mixCol(c, [0.54, 0.50, 0.45], 0.28); // Paler translucent inner web!
            if (onShaft) c = [0.80, 0.77, 0.72];
            return { col: c, sub: 0.74, glyph: onShaft ? 12 : 7 };
          }
        },
        Math.round(28 * detailMul), Math.round(9 * detailMul), scale, 0.0022
      );
    }
  }

  // D) ICONIC 12-FEATHER DEEPLY FORKED SWALLOWTAIL + 10 SNOW-WHITE OVAL TAIL SPOTS + TWIN LONG STREAMERS!
  //    Directly matched to 10544, 10546, 10547, 10552.jpg!
  const numRect = 12;
  const spreadMul = isSkim ? 0.58 : 0.46;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0; // -1..+1 left outer R6 to right outer R6
    const absU = Math.abs(u);
    const isCentral = (i === 5 || i === 6);
    const isStreamer = (i === 0 || i === numRect - 1); // Outermost R6 ultra-long needle streamers!

    const tailLen = (isStreamer
      ? 0.108
      : mix(0.043, 0.068, safePow(absU / 0.82, 1.35))) * scale;
    const fWid = (isStreamer ? 0.0125 : 0.0145) * scale;
    const spreadAng = u * spreadMul;
    const root: Vec3 = [u * 0.0065 * scale, (-0.0015 - absU * 0.0005) * scale, -0.044 * scale];
    const sideCurve = isStreamer ? Math.sign(u) * 0.015 * scale : 0.0; // Graceful outward sweep of twin streamers!
    const dirY = isSkim ? -0.14 : -0.02;

    addSwallowFeather(
      b, rng, root,
      [Math.sin(spreadAng), dirY, -Math.cos(spreadAng)],
      [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)],
      [0.0, 1.0, dirY],
      tailLen, fWid, (isStreamer ? 0.004 : 0.001) * scale, sideCurve,
      isStreamer ? 0.47 : 1.0, isStreamer,
      tailPart, 0.0, 1.0,
      (t, v, surf) => {
        // Unmistakable oval snow-white subterminal "tail mirrors" on R2..R6 (skipping central R1)!
        let whiteSpot = 0.0;
        if (!isCentral) {
          const spotCenterT = isStreamer ? 0.39 : mix(0.66, 0.62, absU);
          const spotRadiusT = isStreamer ? 0.075 : 0.115;
          // Spot sits cleanly on the inner web (toward center of tail -> u * v <= 0.15)
          const innerWebV = (u * v < 0.0) ? Math.abs(v) : Math.abs(v) * 2.2;
          const dSpot = Math.hypot((t - spotCenterT) / spotRadiusT, (innerWebV - 0.42) / 0.46);
          whiteSpot = 1.0 - smoothstepJS(0.68, 1.0, dSpot);
        }

        const baseDark: Vec3 = surf > 0
          ? mixCol([0.06, 0.11, 0.22], [0.09, 0.10, 0.13], smoothstepJS(0.10, 0.55, t)) // Glossy blue-black dorsal tail
          : [0.16, 0.15, 0.16]; // Sleek dark charcoal ventral tail
        const snowWhite: Vec3 = [0.98, 0.98, 0.99];
        const c = mixCol(baseDark, snowWhite, whiteSpot);
        const onShaft = Math.abs(v) < 0.08 && whiteSpot < 0.3;
        return {
          col: onShaft ? [0.06, 0.06, 0.08] : c,
          sub: whiteSpot > 0.4 ? 0.78 : (surf > 0 && t < 0.35 ? 0.44 : 0.26),
          glyph: whiteSpot > 0.4 ? 10 : 0,
        };
      },
      Math.round((isStreamer ? 44 : 26) * detailMul), Math.round(8 * detailMul), scale, 0.0022
    );
  }
}

// -----------------------------------------------------------------------------
// 5. ULTRA-HYPER-REALISTIC PERCHED BARN SWALLOW (MATCHING 10550, 10551, 10553.jpg!)
//    Sleek 30-deg perched teardrop body, glossy metallic cobalt mantle/shoulders,
//    vivid rust forehead/throat, blue-black collar, plump silky creamy-buff belly,
//    long razor-sleek folded charcoal wings, twin needle streamers & tiny dark feet at y = 0!
// -----------------------------------------------------------------------------
export function appendBarnSwallowPerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x2b9e417f);

  // Authentic sleek 32-degree diagonal perched swallow posture (10550, 10551, 10553.jpg!)
  const bodyPitch = 0.56;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = 0.044;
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

  // A0) Solid Opaque Inner Core (zero sky-bleed!)
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const az = mix(-0.046, 0.048, s);
    const env = Math.sin(safePow(s, 0.78) * Math.PI);
    const rx = mix(0.006, 0.0195, safePow(env, 0.62));
    const ry = mix(0.006, 0.0190, safePow(env, 0.62));
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const [px, py, pz] = toWorld(Math.cos(a) * rx, Math.sin(a) * ry, az);
      const [nx, ny, nz] = toNorm(Math.cos(a), Math.sin(a), 0.0);
      const col: Vec3 = Math.sin(a) > 0 ? [0.05, 0.12, 0.28] : [0.84, 0.79, 0.70];
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0044 * scale, 0.0, 0.5, 0.18);
    }
  }

  // A1) Unified Plump Sleek Perched Body + Integrated Glossy Metallic-Cobalt Folded Shoulders
  const sSteps = 84;
  const cSteps = 58;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const az = mix(-0.048, 0.050, s);
    const neckT = smoothstepJS(0.72, 1.0, s);
    const env = Math.sin(safePow(s, 0.78) * Math.PI);
    // Soft plump perched robin/swallow breast contour (10553.jpg!)
    const breastRound = Math.sin(clamp((s - 0.16) / 0.72, 0.0, 1.0) * Math.PI) * 0.0048;
    const rx = (mix(0.0065, 0.0225, safePow(env, 0.60)) + breastRound * 0.45) * (1.0 - neckT * 0.26);
    const ryTop = (mix(0.0060, 0.0185, safePow(env, 0.64)) + breastRound * 0.25) * (1.0 - neckT * 0.22);
    const ryBot = (mix(0.0060, 0.0220, safePow(env, 0.58)) + breastRound) * (1.0 - neckT * 0.26);

    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;

      // Subtle folded-wing shoulder hug along upper flanks
      const wingMask = smoothstepJS(-0.18, 0.14, sa) * smoothstepJS(0.08, 0.24, s) * (1.0 - smoothstepJS(0.76, 0.90, s));
      const wingLift = wingMask * (0.0024 * safePow(Math.abs(ca), 0.75) + 0.0010 * Math.max(0.0, sa));
      const ax = ca * (rx + wingLift);
      const ay = sa * (ry + wingLift * 0.6);

      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(rx, 0.003), sa / Math.max(ry, 0.003), (s - 0.5) * 0.28);
      const nMicro = (vnoise3(ax * 240, ay * 240, az * 240) - 0.5) * 0.05;

      let col: Vec3;
      let sub = 0.30;
      let glyph = 12;

      if (sa > 0.02 - smoothstepJS(0.55, 0.86, s) * 0.20) {
        // Metallic iridescent cobalt-blue mantle, back & upper folded wing coverts (10550, 10553.jpg!)
        const wingCovertRear = smoothstepJS(0.52, 0.12, s) * smoothstepJS(0.30, 0.85, Math.abs(ca));
        const sheen = smoothstepJS(0.25, 0.88, sa);
        const cobalt = mixCol([0.045, 0.15, 0.38], [0.10, 0.31, 0.62], sheen * 0.75 + nMicro);
        const slateWing: Vec3 = [0.12, 0.13, 0.17];
        col = mixCol(cobalt, slateWing, wingCovertRear * 0.72);
        // Subtle crisp white flank edge tucked under folded shoulder (10553.jpg!)
        const shoulderFlash = smoothstepJS(0.52, 0.70, s) * (1.0 - smoothstepJS(0.70, 0.80, s)) * smoothstepJS(0.75, 0.95, Math.abs(ca)) * (1.0 - smoothstepJS(0.05, 0.22, sa));
        if (shoulderFlash > 0.48) {
          col = [0.95, 0.94, 0.90];
          sub = 0.62;
        } else {
          sub = wingCovertRear > 0.5 ? 0.32 : 0.49;
        }
        glyph = 3;
      } else {
        const bandDip = (1.0 - Math.abs(ca)) * 0.075;
        const sBand = s + bandDip;
        if (sBand > 0.82) {
          col = [0.78 + nMicro, 0.26 + nMicro * 0.4, 0.068]; // Bright brick-rust throat
          sub = 0.28;
          glyph = 13;
        } else if (sBand > 0.60) {
          // Crisp glossy blue-black breast band (10553.jpg!)
          const edge = smoothstepJS(0.60, 0.65, sBand);
          col = mixCol([0.96, 0.93, 0.86], [0.04, 0.07, 0.16], edge);
          sub = edge > 0.5 ? 0.46 : 0.64;
          glyph = 2;
        } else {
          // Plump silky creamy-white belly with soft warm peach-buff lower flanks (10551, 10553.jpg!)
          const buffTint = smoothstepJS(0.28, 0.88, Math.abs(ca)) * 0.35;
          col = mixCol([0.96, 0.94, 0.88], [0.92, 0.80, 0.64], buffTint);
          sub = 0.64;
          glyph = 10;
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.013);
      const rigP = s > 0.78 ? smoothstepJS(0.78, 0.96, s) * 0.15 : 0.0;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0025 * scale, rigP, rng(), sub);
    }
  }

  // B) Long, Razor-Sleek Folded Charcoal-Black Primary Wing Blades Extending Well Past Rump (10550, 10551, 10553.jpg!)
  for (const side of [-1, 1]) {
    for (let p = 0; p < 5; ++p) {
      const pf = p / 4;
      const root = toWorld(side * mix(0.0185, 0.0105, pf), mix(0.002, 0.007, pf), mix(0.006, -0.022, pf));
      const dir = toNorm(-side * mix(0.20, 0.12, pf), -0.03 + pf * 0.015, -0.97);
      const wid = toNorm(side * 0.92, 0.32, -0.18);
      const nrm = toNorm(side * 0.34, 0.92, 0.12);
      const pLen = mix(0.062, 0.088, pf) * scale;
      addSwallowFeather(
        b, rng, root, dir, wid, nrm, pLen, 0.0095 * scale, 0.001 * scale, 0.0, 1.0, true,
        0, 0.0, 0.0,
        (u, v, _surf) => {
          const baseBlue = 1.0 - smoothstepJS(0.05, 0.35, u);
          const paleMargin = smoothstepJS(0.72, 1.0, Math.abs(v)) * 0.25;
          let c = mixCol([0.11, 0.12, 0.15], [0.06, 0.14, 0.32], baseBlue * 0.75);
          c = mixCol(c, [0.34, 0.35, 0.39], paleMargin);
          return { col: c, sub: baseBlue > 0.4 ? 0.45 : 0.28, glyph: 7 };
        },
        26, 6, scale, 0.0021
      );
    }
  }

  // C) Closed Forked Tail + Twin Iconic Ultra-Long Slender Needle Streamers Projecting Far Past Folded Wings (10551, 10553.jpg!)
  for (let i = 0; i < 6; ++i) {
    const u = (i / 5) * 2.0 - 1.0;
    const isStreamer = (i === 0 || i === 5);
    const len = (isStreamer ? 0.114 : mix(0.050, 0.066, Math.abs(u))) * scale;
    const root = toWorld(u * 0.0055, -0.0035, -0.042);
    const dir = toNorm(u * (isStreamer ? 0.055 : 0.04), -0.04, -0.996);
    const wid = toNorm(1.0, 0.0, u * 0.04);
    const nrm = toNorm(0.0, 1.0, -0.04);
    addSwallowFeather(
      b, rng, root, dir, wid, nrm, len, (isStreamer ? 0.0085 : 0.0105) * scale, 0.0,
      isStreamer ? Math.sign(u) * 0.003 * scale : 0.0,
      isStreamer ? 0.42 : 1.0, isStreamer, 0, 0.0, 0.0,
      (t, _v, surf) => {
        const c: Vec3 = surf > 0 ? [0.08, 0.09, 0.13] : [0.16, 0.15, 0.16];
        // Subtle hint of white undertail base
        const baseWhite = surf < 0 ? (1.0 - smoothstepJS(0.0, 0.28, t)) * 0.85 : 0.0;
        return { col: mixCol(c, [0.95, 0.93, 0.87], baseWhite), sub: baseWhite > 0.4 ? 0.64 : 0.28, glyph: 0 };
      },
      isStreamer ? 44 : 22, 5, scale, 0.0019
    );
  }

  // D) Alert Turned Head + Tiny Delicate Dark Slate Feet Seated Cleanly at y = 0!
  const [hx, hy, hz] = toWorld(0.0, 0.004, 0.054);
  addSculptedSwallowHead(b, rng, hx, hy, hz, scale * 1.02, 0.36, -0.02, false, 0, 0.15);
  addSwallowFeet(b, rng, -0.0095 * scale, 0.024 * scale, 0.004 * scale, scale, true, 0);
  addSwallowFeet(b, rng,  0.0095 * scale, 0.024 * scale, 0.004 * scale, scale, true, 0);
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
    // 'flock': Three agile Barn Swallows sweeping & banking together in graceful aerobatic arcs!
    appendBarnSwallowAirborne(b, seed, 1.0, 'sweep', 0, 0.78);
    appendBarnSwallowAirborne(b, seed + 109, 0.96, 'sweep', 4, 0.72);
    appendBarnSwallowAirborne(b, seed + 227, 0.94, 'sweep', 5, 0.72);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (METALLIC COBALT IRIDESCENCE + CLOSE-UP ANTI-SPLIT FREEZE!)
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

uniform vec3 uFlyOffset;   // Primary swallow offset
uniform vec3 uFlyAngles;   // x=yaw, y=pitch, z=bankRoll
uniform vec3 uFlock2Off;   // Partner #2 offset (Flock view)
uniform vec3 uFlock2Ang;   // Partner #2 yaw/pitch/bankRoll
uniform vec3 uFlock3Off;   // Partner #3 offset (Flock view)
uniform vec3 uFlock3Ang;   // Partner #3 yaw/pitch/bankRoll

uniform float uWingFlap;   // Agile swallow wingbeat angle (rad)
uniform float uWingDihed;  // Swept glide dihedral (rad)
uniform float uTailTwist;  // Forked swallowtail aerobatic rudder twist (rad)
uniform float uTailPitch;  // Tail elevator pitch (rad)
uniform float uIsPerched;  // 1.0 in Perched view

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
    // Quick bird breathing + curious crisp passerine head tilts
    float breath = sin(uTime * 3.4) * 0.0006;
    pos.y += breath * smoothstep(0.02, 0.08, pos.y);
    if (rig > 0.05) {
      float scanYaw = sin(uTime * 1.15) * 0.28;
      float tiltZ = sin(uTime * 0.72 + 1.1) * 0.12;
      vec3 pivot = vec3(0.0, 0.072, 0.044);
      vec3 hp = pos - pivot;
      hp = rotY(rotZ(hp, tiltZ), scanYaw);
      N = rotY(rotZ(N, tiltZ), scanYaw);
      pos = hp + pivot;
    }
  } else if (part < 3.5) {
    // Primary Airborne Barn Swallow Rig (0=body, 1=leftWing, 2=rightWing, 3=forkedTail)
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.012;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float outerSpan = max(0.0, rig - 0.36);
      float flapAng = side * (uWingFlap * (0.72 + 0.58 * rig) + uWingDihed * (1.0 - outerSpan * 0.6));
      // Agile swept-back whip flex on outer primaries during downstroke
      float whip = sin(uTime * 15.0 + animSeed * 19.0) * 0.0014 * outerSpan * (0.35 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += whip + outerSpan * outerSpan * uWingFlap * 0.022;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.0015, -0.044);
      tp = rotX(tp, uTailPitch);
      tp = rotZ(tp, uTailTwist * (0.30 + 0.70 * rig));
      // Delicate aerodynamic flutter at the ultra-thin streamer tips
      tp.y += sin(uTime * 14.0 - rig * 4.5) * 0.0016 * rig * rig;
      N = rotZ(rotX(N, uTailPitch), uTailTwist);
      pos = tp + vec3(0.0, -0.0015, -0.044);
    } else if (rig > 0.05) {
      float scanYaw = sin(uTime * 1.4) * 0.14;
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
    // Flock Partners (#2 on part=4, #3 on part=5)
    bool isSecond = (part < 4.5);
    float ph = isSecond ? 1.8 : 3.9;
    float pFlap = sin(uTime * 9.5 + ph) * 0.34 * max(0.0, sin(uTime * 1.1 + ph));
    if (abs(pos.x) > 0.014) {
      float side = (pos.x < 0.0) ? -1.0 : 1.0;
      float span = clamp((abs(pos.x) - 0.012) / 0.156, 0.0, 1.0);
      vec3 lp = pos - vec3(side * 0.012, 0.0, 0.0);
      lp = rotZ(lp, side * (pFlap * (0.65 + 0.55 * span) + 0.05));
      pos = lp + vec3(side * 0.012, 0.0, 0.0);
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
  float wrapNdl = clamp((rawNdl + 0.50) / 1.50, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);

  // Material Optics:
  // 1. Metallic Iridescent Steel-Cobalt Sheen (subTag 0.38..0.56) — exact sheen of 10544 & 10550.jpg!
  float isMetallic = smoothstep(0.37, 0.44, subTag) * (1.0 - smoothstep(0.54, 0.60, subTag));
  float fresnel = pow(1.0 - ndv, 2.4);
  vec3 iridShift = mix(vec3(0.05, 0.18, 0.52), vec3(0.16, 0.52, 0.86), clamp(fresnel * 1.3 + ndh * 0.5, 0.0, 1.0));
  albedo = mix(albedo, mix(albedo, iridShift, 0.52), isMetallic * (0.35 + 0.65 * max(L.y + 0.25, 0.0)));

  // 2. Glossy Obsidian Eye / Bill + Iridescent Specular Highlight
  float isGloss = smoothstep(0.88, 0.95, subTag);
  float specPow = mix(42.0, 108.0, isGloss);
  float specAmp = isGloss * 1.15 + isMetallic * 0.58 + uWet * 0.16;
  vec3 specTint = mix(vec3(0.68, 0.86, 1.00), vec3(1.0, 0.98, 0.94), isGloss);
  float spec = specAmp * pow(ndh, specPow);

  // 3. Translucent Sunlit Underwing Flight Feathers & Creamy Belly Wrap
  float isTranslucent = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.5);
  float sss = isTranslucent * (0.26 * fresnel + 0.66 * backLight) * max(L.y + 0.35, 0.0);

  vec3 hemi = mix(vec3(0.08, 0.09, 0.08), uSkyCol * 0.56 + vec3(0.08, 0.10, 0.12), N.y * 0.5 + 0.5) * 0.64;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + specTint * spec * uSunCol
           + albedo * vec3(1.12, 1.00, 0.86) * sss * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.025);
  // CLOSE-UP ANTI-SPLIT FREEZE: continuous 1/dist scaling up to 64 px keeps macro plumage 100% solid!
  float ptSize = clamp((baseSize * uProjScale) / dist, 1.8, 64.0);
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
  if (r2 > 0.242) discard;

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
        cellTone = 0.95 + 0.10 * cellHash;
      }
    }

    float u = (g + cellUv.x) / uGlyphCount;
    float v = cellUv.y;
    float ink = texture(uAtlas, vec2(u, v)).r * glyphMask;
    float edgeShade = 1.0 - smoothstep(0.14, 0.242, r2) * 0.07;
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
  private camDist = 0.34;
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
      this.camYaw = 0.42; this.camPitch = -0.88; this.camDist = 0.34;
      this.camTarget = [0.0, 0.0, -0.02];
    } else if (c === 'dorsal') {
      this.camYaw = 2.48; this.camPitch = 0.82; this.camDist = 0.34;
      this.camTarget = [0.0, 0.0, -0.02];
    } else if (c === 'side') {
      this.camYaw = 1.46; this.camPitch = 0.06; this.camDist = this.state.view === 'perched' ? 0.24 : 0.30;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.045 : 0.0, -0.01];
    } else if (c === 'portrait') {
      this.camYaw = 0.56; this.camPitch = 0.06; this.camDist = 0.125;
      this.camTarget = this.state.view === 'perched' ? [0.0, 0.072, 0.042] : [0.0, 0.002, 0.048];
    } else {
      if (this.state.view === 'perched') {
        this.camYaw = 1.06; this.camPitch = 0.14; this.camDist = 0.25;
        this.camTarget = [0.0, 0.042, -0.015];
      } else if (this.state.view === 'flock') {
        this.camYaw = 0.42; this.camPitch = 0.26; this.camDist = 0.62;
        this.camTarget = [0.0, 0.01, 0.0];
      } else if (this.state.view === 'skimming') {
        this.camYaw = 0.92; this.camPitch = 0.12; this.camDist = 0.32;
        this.camTarget = [0.0, 0.02, 0.01];
      } else {
        this.camYaw = 0.72; this.camPitch = 0.24; this.camDist = 0.34;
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

    // Agile Barn Swallow Aerobatic Flight Rig (fast sweeps, sharp banks, quick flap bursts + sleek glides!)
    let flyOffset: Vec3 = [0.0, 0.0, 0.0];
    let flyYaw = 0.0, flyPitch = 0.0, flyBank = 0.0;
    let f2Off: Vec3 = [-0.17, -0.09, -0.14];
    let f2Ang: Vec3 = [2.42, 0.08, -0.58];
    let f3Off: Vec3 = [0.16, 0.11, -0.16];
    let f3Ang: Vec3 = [-0.62, -0.06, 0.52];
    let wingFlap = 0.0, wingDihed = 0.04, tailTwist = 0.0, tailPitch = 0.0;

    if (this.state.view === 'flock') {
      flyOffset = [0.02 + Math.sin(elapsed * 1.1) * 0.03, 0.01 + Math.sin(elapsed * 2.2) * 0.018, 0.08];
      flyYaw = -0.18 + Math.sin(elapsed * 0.85) * 0.24;
      flyBank = 0.52 * Math.sin(elapsed * 0.85 + 0.4);
      flyPitch = -0.05;
      wingFlap = Math.sin(elapsed * 10.5) * 0.34 * Math.max(0.0, Math.sin(elapsed * 1.2));
      tailTwist = flyBank * 0.95;

      f2Off = [-0.18 + Math.cos(elapsed * 0.95) * 0.035, -0.09 + Math.cos(elapsed * 1.9) * 0.016, -0.11];
      f2Ang = [2.48 + Math.cos(elapsed * 0.80) * 0.22, 0.08, -0.56 + Math.cos(elapsed * 0.9) * 0.18];

      f3Off = [0.17 + Math.sin(elapsed * 0.90 + 1.4) * 0.035, 0.11 + Math.sin(elapsed * 2.0 + 1.2) * 0.016, -0.14];
      f3Ang = [-0.58 + Math.sin(elapsed * 0.78 + 1.0) * 0.22, -0.06, 0.48 + Math.sin(elapsed * 0.95) * 0.18];
    } else if (this.state.view === 'skimming') {
      // Dynamic low-water/meadow insect-catching sweep (10548, 10549.jpg!)
      flyOffset = [0.0, Math.sin(elapsed * 3.4) * 0.008, 0.0];
      flyPitch = 0.10 + Math.cos(elapsed * 3.4) * 0.03;
      flyBank = Math.sin(elapsed * 1.1) * 0.12;
      wingFlap = Math.sin(elapsed * 7.8) * 0.16;
      wingDihed = 0.06;
      tailTwist = Math.sin(elapsed * 2.2) * 0.12;
      tailPitch = -0.14;
    } else if (this.state.flightMode === 'figure8') {
      // Signature graceful swallow figure-8 sweeping & alternating flap-glide bursts!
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
      // Razor-sharp aerobatic 72-degree banking turn showcasing metallic cobalt back & white tail-spot arc!
      flyBank = 0.92 * Math.sin(elapsed * 0.82);
      flyYaw = 0.30 * Math.sin(elapsed * 0.41);
      flyPitch = 0.08 * Math.cos(elapsed * 0.82);
      wingDihed = 0.06;
      tailTwist = flyBank * 1.05;
      tailPitch = -0.06;
    } else if (this.state.flightMode === 'fast_flap') {
      // Rapid agile Barn Swallow insect-chase wingbeats (~10 Hz)
      wingFlap = Math.sin(elapsed * 11.5) * 0.54;
      flyOffset = [0.0, -Math.sin(elapsed * 11.5 - 0.35) * 0.010, 0.0];
      flyPitch = 0.08 + Math.cos(elapsed * 11.5) * 0.04;
      tailTwist = Math.sin(elapsed * 2.4) * 0.14;
      tailPitch = -0.05;
    } else {
      // 'inspect': Calm poised glide for macro inspection of metallic cobalt sheen, white tail spots & eye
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
