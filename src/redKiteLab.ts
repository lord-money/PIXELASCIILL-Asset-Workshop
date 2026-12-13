// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Red Kite (Milvus milvus) v2 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_KITE_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (meters, local model space — true 1.80 m wingspan × 0.67 m length = 2.69:1 ratio)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Body, Curved Neck, Sculpted Head, Eyes, Cere, Hooked Bill & Talons
//                             1 = Left Wing (sculpted coverts, 14 barred secondaries & 10 emarginated primaries)
//                             2 = Right Wing (mirrored articulated wing)
//                             3 = 12-Feather Deeply V-Forked Rufous Tail (articulated fan spread, pitch & rudder twist)
//                             4 = Second Soaring Red Kite (Pair view — opposing thermal bank)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = matte body & dark primary feathers
//                           0.35..0.55 = scalloped dorsal coverts & warm tawny feather rims
//                           0.55..0.82 = backlit translucent creamy-white wing windows, barred secondaries & fiery forked tail
//                           0.88..1.00 = glossy pale lemon-yellow iris, jet-black pupil, golden cere, hooked bill & talons

export type RedKiteView = 'soaring' | 'swooping' | 'perched' | 'pair';
export type RedKiteFlightMode = 'thermal' | 'bank_rudder' | 'flap' | 'inspect';
export type RedKiteWeather = 'clear' | 'breeze' | 'storm' | 'rain';
export type RedKiteTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type RedKiteCamPreset = 'hero' | 'underside' | 'dorsal' | 'side' | 'portrait';
export type RedKiteAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedKiteLabState {
  seed: number;
  view: RedKiteView;
  flightMode: RedKiteFlightMode;
  weather: RedKiteWeather;
  timePreset: RedKiteTimePreset;
  camPreset: RedKiteCamPreset;
  asciiMode: RedKiteAsciiMode;
  pointCount: number;
  fps: number;
}

export const RED_KITE_STRIDE = 15;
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.026): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.35, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.35, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.35, 0.0, 1.0),
  ];
}

function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

export interface GeneratedRedKiteCloud {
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

  build(): GeneratedRedKiteCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / RED_KITE_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// SHARED MICRO-ANATOMY SCULPTORS (TRUE REAL-WORLD MILVUS MILVUS PROPORTIONS)
// -----------------------------------------------------------------------------

function addSculptedRedKiteHead(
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

  // A) Sleek Sculpted Dove-Grey Raptor Skull & Finely Streaked Crown/Cheeks
  const uSteps = 56;
  const vSteps = 34;
  for (let iv = 0; iv <= vSteps; ++iv) {
    const v = (iv / vSteps) * Math.PI;
    for (let iu = 0; iu < uSteps; ++iu) {
      const u = (iu / uSteps) * Math.PI * 2.0;
      const jU = u + (rng() - 0.5) * 0.09;
      const jV = clamp(v + (rng() - 0.5) * 0.07, 0.04, Math.PI - 0.04);
      const sv = Math.sin(jV), cv = Math.cos(jV);
      const sx = sv * Math.cos(jU);
      const syv = cv;
      const sz = sv * Math.sin(jU);

      // Authentic sleek raptor head (3.0 cm half-width, 2.7 cm half-height, 4.6 cm half-length)
      const frontTaper = sz > 0 ? (1.0 - sz * 0.46) : (1.0 + Math.abs(sz) * 0.05);
      const crownFlat = syv > 0.25 ? (1.0 - (syv - 0.25) * 0.20) : 1.0;
      const rx = 0.030 * frontTaper;
      const ry = 0.0275 * crownFlat * (sz > 0.2 ? (1.0 - (sz - 0.2) * 0.22) : 1.0);
      const rz = 0.046;

      const lx = sx * rx;
      const ly = syv * ry + (sz > 0.25 ? -0.0025 * sz : 0.0);
      const lz = sz * rz;

      const fineStreak = smoothstepJS(0.58, 0.92, Math.sin(Math.atan2(lx, ly + 0.008) * 28.0 + vnoise3(lx * 110, ly * 110, lz * 110) * 2.4));
      const loreShadow = smoothstepJS(0.32, 0.85, sz) * smoothstepJS(-0.18, 0.25, syv) * (1.0 - smoothstepJS(0.25, 0.55, syv)) * smoothstepJS(0.18, 0.65, Math.abs(sx));
      const chinWhite = smoothstepJS(-0.30, -0.78, syv) * smoothstepJS(0.05, 0.65, sz);
      const napeWarm = smoothstepJS(-0.22, -0.82, sz);

      let col: Vec3 = [0.85, 0.86, 0.87];
      col = mixCol(col, [0.24, 0.21, 0.19], fineStreak * (0.44 + 0.24 * napeWarm) * (1.0 - chinWhite * 0.78));
      col = mixCol(col, [0.66, 0.36, 0.16], napeWarm * 0.36);
      col = mixCol(col, [0.15, 0.14, 0.14], loreShadow * 0.60);
      col = mixCol(col, [0.93, 0.93, 0.92], chinWhite * 0.55);
      const [r, g, bl] = jitterCol(col, rng, 0.020);

      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(sx / rx, syv / ry, sz / rz);
      const glyph = fineStreak > 0.55 ? 11 : (rng() < 0.5 ? 12 : 13);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, glyph, 0.0040 * scale, rigParam, rng(), 0.22);
    }
  }

  // B) Sharp Supraorbital Raptor Brow Ridge
  for (const side of [-1, 1]) {
    for (let i = 0; i < 40; ++i) {
      const t = i / 39;
      const arch = Math.sin(t * Math.PI);
      const lx = side * (0.0205 + arch * 0.0072);
      const ly = 0.0098 + arch * 0.0026;
      const lz = 0.005 + t * 0.026;
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(side * 0.65, 0.72, 0.20);
      const [r, g, bl] = jitterCol([0.82, 0.83, 0.84], rng, 0.018);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, 14, 0.0036 * scale, rigParam, rng(), 0.24);
    }
  }

  // C) Piercing Pale Lemon-Yellow Raptor Eyes + Crisp Dark Orbital Rim + Jet-Black Pupil + Catchlight
  for (const side of [-1, 1]) {
    const ex = side * 0.0218;
    const ey = 0.0042;
    const ez = 0.0185;
    const rings = [
      { rad: 0.0007, n: 6, col: [0.02, 0.02, 0.03] as Vec3, sub: 0.98, out: 0.0028 },
      { rad: 0.0021, n: 14, col: [0.02, 0.02, 0.03] as Vec3, sub: 0.98, out: 0.0026 },
      { rad: 0.0040, n: 24, col: [0.97, 0.93, 0.44] as Vec3, sub: 0.96, out: 0.0022 },
      { rad: 0.0057, n: 28, col: [0.92, 0.86, 0.36] as Vec3, sub: 0.96, out: 0.0016 },
      { rad: 0.0070, n: 32, col: [0.08, 0.08, 0.09] as Vec3, sub: 0.28, out: 0.0007 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const dz = Math.cos(a) * rg.rad;
        const [px, py, pz] = xf(ex + side * rg.out, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * 0.90, dy * 75.0, dz * 75.0 + 0.30);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0030 * scale, rigParam, 0.5, rg.sub);
      }
    }
    const [cx, cy2, cz] = xf(ex + side * 0.0031, ey + 0.0018, ez + 0.0014);
    const [cnx, cny, cnz] = xfn(side * 0.88, 0.35, 0.30);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.98, partKind, 0, 0.0022 * scale, rigParam, 0.5, 0.99);
  }

  // D) Compact Golden-Yellow Cere + Short, Fierce, Cleanly Hooked Glossy Black Raptor Beak
  const beakSteps = 28;
  for (let s = 0; s <= beakSteps; ++s) {
    const t = s / beakSteps;
    const isCere = t < 0.38;
    const zPos = 0.039 + t * 0.031; // Tight 3.1 cm raptor bill
    const hookDrop = Math.pow(Math.max(0.0, t - 0.34), 2.15) * 0.034;
    const yCenter = 0.0012 - hookDrop;
    const halfW = (1.0 - Math.pow(t, 1.15) * 0.90) * 0.0098;
    const halfH = (1.0 - Math.pow(t, 1.25) * 0.86) * 0.0108;
    const ringN = Math.max(8, Math.round(18 * (1.0 - t * 0.45)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const lx = Math.cos(a) * halfW;
      const ly = yCenter + Math.sin(a) * halfH;
      const isNostril = isCere && t > 0.14 && t < 0.28 && Math.sin(a) > 0.15 && Math.sin(a) < 0.65 && Math.abs(Math.cos(a)) > 0.6;
      const col: Vec3 = isNostril
        ? [0.06, 0.05, 0.05]
        : (isCere
            ? [0.98, 0.82, 0.14]
            : [mix(0.20, 0.05, (t - 0.38) / 0.62), mix(0.20, 0.05, (t - 0.38) / 0.62), mix(0.22, 0.06, (t - 0.38) / 0.62)]);
      const [px, py, pz] = xf(lx, ly, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a), 0.38);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0030 * scale, rigParam, 0.5, 0.95);
    }
  }
  // Yellow gape & lower mandible
  for (let s = 0; s <= 12; ++s) {
    const t = s / 12;
    const zPos = 0.036 + t * 0.019;
    const yPos = -0.0062 - t * 0.0034;
    const hw = (1.0 - t * 0.78) * 0.0080;
    for (let k = 0; k < 10; ++k) {
      const a = Math.PI + (k / 9) * Math.PI;
      const col: Vec3 = t < 0.45 ? [0.96, 0.78, 0.14] : [0.15, 0.15, 0.17];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * 0.0038, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) - 0.5, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0028 * scale, rigParam, 0.5, 0.92);
    }
  }
}

function addSculptedLegAndTalons(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  pose: 'tucked' | 'strike' | 'perch',
  partKind: number
): void {
  const yellow: Vec3 = [0.96, 0.78, 0.14];
  const darkYellow: Vec3 = [0.76, 0.58, 0.10];
  const claw: Vec3 = [0.05, 0.05, 0.06];

  // Feathered cinnamon tibia ("trousers")
  const thighLen = pose === 'tucked' ? 0.044 : 0.095;
  const thighDirY = pose === 'tucked' ? -0.45 : -0.92;
  const thighDirZ = pose === 'tucked' ? -0.88 : (pose === 'strike' ? 0.40 : 0.10);
  for (let s = 0; s <= 18; ++s) {
    const t = s / 18;
    const rad = mix(0.026, 0.011, t) * scale;
    const cx = ox;
    const cy = oy + thighDirY * t * thighLen * scale;
    const cz = oz + thighDirZ * t * thighLen * scale;
    const ringN = Math.max(12, Math.round(20 * (1.0 - t * 0.35)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0 + rng() * 0.18;
      const col = mixCol([0.76, 0.35, 0.12], [0.86, 0.54, 0.24], t * 0.45);
      const [r, g, bl] = jitterCol(col, rng, 0.030);
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.0, Math.sin(a), r, g, bl, partKind, 12, 0.0048 * scale, 0.0, rng(), 0.28);
    }
  }

  // Scaled Golden-Yellow Tarsus
  const tx0 = ox;
  const ty0 = oy + thighDirY * thighLen * scale;
  const tz0 = oz + thighDirZ * thighLen * scale;
  const tarsusLen = pose === 'tucked' ? 0.030 : 0.062;
  const tDirY = pose === 'tucked' ? -0.25 : (pose === 'strike' ? -0.68 : -0.96);
  const tDirZ = pose === 'tucked' ? -0.95 : (pose === 'strike' ? 0.72 : 0.20);
  for (let s = 0; s <= 16; ++s) {
    const t = s / 16;
    const cx = tx0;
    const cy = ty0 + tDirY * t * tarsusLen * scale;
    const cz = tz0 + tDirZ * t * tarsusLen * scale;
    const rad = mix(0.0082, 0.0068, t) * scale;
    for (let k = 0; k < 10; ++k) {
      const a = (k / 10) * Math.PI * 2.0;
      const sc = (s % 2 === 0) ? 0.0 : 0.22;
      const [r, g, bl] = jitterCol(mixCol(yellow, darkYellow, sc), rng, 0.022);
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.15, Math.sin(a), r, g, bl, partKind, 1, 0.0036 * scale, 0.0, 0.5, 0.90);
    }
  }

  // 4 Articulated Toes + Razor-Curved Black Claws
  const fx = tx0;
  const fy = ty0 + tDirY * tarsusLen * scale;
  const fz = tz0 + tDirZ * tarsusLen * scale;
  const toes: Vec3[] = pose === 'tucked'
    ? [[0.28, -0.45, -0.84], [-0.28, -0.45, -0.84], [0.0, -0.60, -0.78], [0.0, -0.35, 0.90]]
    : (pose === 'strike'
        ? [[0.58, -0.35, 0.74], [0.0, -0.28, 0.96], [-0.58, -0.35, 0.74], [0.0, -0.62, -0.78]]
        : [[0.52, -0.20, 0.83], [0.0, -0.15, 0.98], [-0.52, -0.20, 0.83], [0.0, -0.25, -0.96]]);

  for (const [dx, dy, dz] of toes) {
    const toeLen = pose === 'tucked' ? 0.028 : 0.044;
    for (let s = 0; s <= 12; ++s) {
      const t = s / 12;
      const curl = Math.pow(t, 2.2) * (pose === 'tucked' ? 0.018 : 0.024);
      const px = fx + dx * t * toeLen * scale;
      const py = fy + (dy * t * toeLen - curl) * scale;
      const pz = fz + dz * t * toeLen * scale;
      const isClaw = t > 0.64;
      const col = isClaw ? claw : yellow;
      const rad = (isClaw ? mix(0.0036, 0.0010, (t - 0.64) / 0.36) : 0.0040) * scale;
      for (let k = 0; k < 5; ++k) {
        const a = (k / 5) * Math.PI * 2.0;
        b.push(px + Math.cos(a) * rad * 0.6, py + Math.sin(a) * rad * 0.6, pz,
               dx, dy + 0.35, dz, col[0], col[1], col[2], partKind, 0, (isClaw ? 0.0026 : 0.0034) * scale, 0.0, 0.5, 0.95);
      }
    }
  }
}

// High-Density Individual Sculpted Feather Blade Generator (Seamless Silky Overlapping Plumage!)
function addSculptedFeather(
  b: PointCloudBuilder,
  rng: () => number,
  root: Vec3,
  dir: Vec3,
  widthDir: Vec3,
  normUp: Vec3,
  length: number,
  maxWidth: number,
  curlUp: number,
  emarginateAt: number,
  partKind: number,
  rigParamStart: number,
  rigParamEnd: number,
  colorFn: (u: number, v: number, surf: number) => { col: Vec3; sub: number; glyph: number },
  lenSteps: number,
  widSteps: number,
  ptScale: number,
  ptSizeBase = 0.0054
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    let env = Math.sin(Math.pow(u, 0.55) * Math.PI * 0.96);
    if (emarginateAt < 0.98 && u > emarginateAt) {
      const em = smoothstepJS(emarginateAt, Math.min(1.0, emarginateAt + 0.14), u);
      env *= mix(1.0, 0.44, em);
    }
    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = Math.pow(u, 2.05) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigParamStart, rigParamEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.15, 0.38, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0018 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.0012 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.0014 * ptScale;
        const jy = (rng() - 0.5) * 0.0008 * ptScale;
        const jz = (rng() - 0.5) * 0.0014 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.015);
        b.push(
          px0 + nx * thk + jx,
          py0 + ny * thk + jy,
          pz0 + nz * thk + jz,
          nx * surf + wx * v * 0.15,
          ny * surf + wy * v * 0.15,
          nz * surf + wz * v * 0.15,
          r, g, bl,
          partKind, styled.glyph, ptSizeBase * ptScale * mix(1.06, 0.86, u), rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 1. ULTRA-HYPER-REALISTIC AIRBORNE RED KITE (SOARING / BANKING / SWOOPING)
//    Exact 1.80 m wingspan × 0.67 m beak-to-tail length (2.69 : 1) matching 10497..10506!
// -----------------------------------------------------------------------------
export function appendRedKiteAirborne(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  mode: 'soar' | 'swoop' = 'soar',
  partOffset = 0,
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x4f1bbcdc);
  const isSwoop = mode === 'swoop';
  const bodyPart = partOffset === 0 ? 0 : 4;
  const leftWingPart = partOffset === 0 ? 1 : 4;
  const rightWingPart = partOffset === 0 ? 2 : 4;
  const tailPart = partOffset === 0 ? 3 : 4;

  // A) Slender Sculpted Raptor Torso, Keeled Breast & Graceful Neck (z = -0.150..+0.195 m)
  const spineSteps = Math.round(82 * detailMul);
  const circSteps = Math.round(52 * detailMul);
  for (let is = 0; is <= spineSteps; ++is) {
    const s = is / spineSteps;
    const z = mix(-0.150, 0.192, s);
    const neckT = smoothstepJS(0.68, 1.0, s);
    const tailT = 1.0 - smoothstepJS(0.0, 0.26, s);
    const ySpine = (isSwoop
      ? (-0.012 + Math.sin(s * Math.PI) * 0.026 - neckT * 0.026)
      : (-0.010 + Math.sin(s * Math.PI) * 0.014 + neckT * 0.018));

    const bodyEnv = Math.sin(Math.pow(s, 0.85) * Math.PI);
    const rx = mix(0.012, 0.064, Math.pow(bodyEnv, 0.72)) * (1.0 - neckT * 0.44) * (1.0 - tailT * 0.24);
    const ryTop = mix(0.010, 0.046, Math.pow(bodyEnv, 0.75)) * (1.0 - neckT * 0.36);
    const ryBot = mix(0.010, 0.060, Math.pow(bodyEnv, 0.68)) * (1.0 - neckT * 0.42);

    for (let ic = 0; ic < circSteps; ++ic) {
      const a = (ic / circSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.09;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;
      const lx = ca * rx;
      const ly = ySpine + sa * ry;
      const lz = z + (rng() - 0.5) * 0.003;

      const isDorsal = sa > 0.12;
      let col: Vec3;
      let subTag = 0.22;
      let glyph = 12;

      if (isDorsal) {
        const rowS = s * 15.0;
        const colS = (ca * 5.0 + (Math.floor(rowS) % 2) * 0.5);
        const fU = ((rowS % 1.0) + 1.0) % 1.0;
        const fV = (((colS % 1.0) + 1.0) % 1.0) - 0.5;
        const rim = smoothstepJS(0.38, 0.68, Math.hypot(fV * 1.45, fU - 0.20));
        col = mixCol([0.15, 0.09, 0.055], [0.78, 0.48, 0.22], rim * 0.88);
        subTag = 0.42;
        glyph = rim > 0.45 ? 14 : 3;
      } else {
        const fCol = (ca * 11.0 + Math.sin(s * 16.0) * 0.22);
        const fV = Math.abs((((fCol % 1.0) + 1.0) % 1.0) - 0.5) * 2.0;
        const fU = ((s * 14.0) % 1.0);
        const shaftMask = (1.0 - smoothstepJS(0.06, 0.30, fV)) * smoothstepJS(0.08, 0.85, fU);
        const isUndertail = s < 0.26;
        const rufous: Vec3 = isUndertail ? [0.82, 0.44, 0.16] : [0.74, 0.32, 0.10];
        col = mixCol(rufous, [0.88, 0.58, 0.28], smoothstepJS(0.65, 1.0, fV) * 0.42);
        col = mixCol(col, [0.11, 0.065, 0.04], shaftMask * (isUndertail ? 0.12 : 0.84));
        glyph = shaftMask > 0.4 ? 7 : 12;
      }

      const collarBlend = smoothstepJS(0.72, 0.98, s);
      if (collarBlend > 0.01) {
        const neckStreak = smoothstepJS(0.55, 0.90, Math.sin(a * 22.0 + s * 10.0));
        col = mixCol(col, mixCol([0.84, 0.84, 0.85], [0.24, 0.17, 0.13], neckStreak * 0.58), collarBlend * 0.88);
      }

      const [r, g, bl] = jitterCol(col, rng, 0.022);
      const rigP = s > 0.76 ? smoothstepJS(0.76, 0.94, s) * 0.15 : 0.0;
      b.push(
        lx * scale, ly * scale, lz * scale,
        ca / Math.max(rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.35,
        r, g, bl,
        bodyPart, glyph, 0.0052 * scale, rigP, rng(), subTag
      );
    }
  }

  // B) Sculpted Dove-Grey Head + Tucked/Extended Yellow Talons
  const headY = isSwoop ? -0.015 : 0.012;
  const headZ = 0.205;
  addSculptedRedKiteHead(b, rng, 0.0, headY * scale, headZ * scale, scale * 1.02, 0.0, isSwoop ? 0.42 : 0.10, bodyPart, 0.15);

  const legPose = isSwoop ? 'strike' : 'tucked';
  addSculptedLegAndTalons(b, rng, -0.024 * scale, (isSwoop ? -0.040 : -0.044) * scale, (isSwoop ? -0.015 : -0.068) * scale, scale, legPose, bodyPart);
  addSculptedLegAndTalons(b, rng,  0.024 * scale, (isSwoop ? -0.040 : -0.044) * scale, (isSwoop ? -0.015 : -0.068) * scale, scale, legPose, bodyPart);

  // C) LONG GRACEFUL ANGLED WINGS — FULL 1.80 m WINGSPAN (0.76 m arm+hand + 0.28 m fanned fingers!)
  const wingSpan = 0.76;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.048 + s * wingSpan);
    const wristArch = Math.sin(Math.pow(clamp(s / 0.46, 0.0, 1.0), 0.85) * Math.PI * 0.5);
    const sweepBack = Math.pow(Math.max(0.0, (s - 0.42) / 0.58), 1.25);
    const z = (isSwoop ? 0.095 : 0.100) + wristArch * (isSwoop ? 0.095 : 0.082) - sweepBack * (isSwoop ? 0.24 : 0.20);
    const y = isSwoop
      ? (Math.sin(Math.pow(s, 0.72) * Math.PI * 0.85) * 0.23 - sweepBack * 0.07)
      : (wristArch * 0.068 - Math.pow(Math.max(0.0, s - 0.44), 1.15) * 0.105);
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? leftWingPart : rightWingPart;

    // C1. Dense Sculpted Airfoil Leading Arm & Layered Coverts (Dorsal Scalloped + Ventral Fiery Rufous & Black Carpal Patch)
    const armSteps = Math.round(92 * detailMul);
    const covChordSteps = Math.round(28 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.73;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.145, 0.082, smoothstepJS(0.0, 0.73, s));
      for (let ic = 0; ic <= covChordSteps; ++ic) {
        const c = ic / covChordSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.019 * (1.0 - s * 0.65);
        const thick = Math.sin(Math.pow(c, 0.55) * Math.PI) * 0.015 * (1.0 - s * 0.70);
        const wx = lx0 + (rng() - 0.5) * 0.003;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.003;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let subTag = 0.28;
          let glyph = 3;

          if (surf > 0) {
            const barDist = Math.abs((c - 0.58) + (s - 0.16) * 0.72);
            const onPalePanel = s > 0.08 && s < 0.56 && barDist < 0.16;
            const rowF = (c * 6.5) % 1.0;
            const colF = ((s * 22.0 + (Math.floor(c * 6.5) % 2) * 0.5) % 1.0);
            const rim = smoothstepJS(0.36, 0.68, Math.hypot((colF - 0.5) * 1.35, rowF - 0.18));
            if (onPalePanel) {
              const pFade = 1.0 - smoothstepJS(0.05, 0.16, barDist);
              col = mixCol([0.22, 0.14, 0.08], [0.86, 0.72, 0.46], clamp(0.45 + pFade * 0.45 + rim * 0.35, 0.0, 1.0));
              subTag = 0.44;
              glyph = 5;
            } else {
              const darkCov: Vec3 = s > 0.52 ? [0.10, 0.08, 0.07] : [0.16, 0.095, 0.055];
              col = mixCol(darkCov, [0.78, 0.48, 0.21], rim * (s > 0.56 ? 0.30 : 0.88));
              subTag = 0.42;
              glyph = rim > 0.45 ? 14 : 2;
            }
          } else {
            const inCarpal = smoothstepJS(0.36, 0.44, s) * (1.0 - smoothstepJS(0.65, 0.73, s)) * smoothstepJS(0.05, 0.20, c);
            const rearDarkBand = smoothstepJS(0.62, 0.88, c) * (1.0 - smoothstepJS(0.38, 0.46, s));
            const streak = smoothstepJS(0.54, 0.90, Math.sin(s * 54.0 + c * 14.0));
            const rufCov = mixCol([0.76, 0.33, 0.10], [0.14, 0.08, 0.045], streak * 0.62);
            col = mixCol(rufCov, [0.11, 0.075, 0.055], clamp(rearDarkBand * 0.75 + inCarpal * 0.96, 0.0, 1.0));
            subTag = inCarpal > 0.4 ? 0.18 : 0.30;
            glyph = inCarpal > 0.4 ? 0 : 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.018);
          b.push(
            wx * scale, wy * scale, wz * scale,
            side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
            r, g, bl,
            wPart, glyph, 0.0054 * scale, s, rng(), subTag
          );
        }
      }
    }

    // C2. 14 Individual Sculpted Broad Secondary Flight Feathers (Scalloped Barred Trailing Edge!)
    const numSec = 14;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.02, 0.45, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.003) * scale, (rz - 0.065) * scale];
      const fLen = mix(0.195, 0.222, Math.sin(f * Math.PI * 0.85)) * scale;
      const fWid = 0.039 * scale;
      const fanOut = side * mix(-0.08, 0.16, f);
      const dir: Vec3 = [fanOut, -0.04, -0.98];
      const widDir: Vec3 = [side * 0.98, 0.0, fanOut];
      const normUp: Vec3 = [0.0, 1.0, 0.03];

      addSculptedFeather(
        b, rng, root, dir, widDir, normUp,
        fLen, fWid, -0.005 * scale, 1.0,
        wPart, s, clamp(s + 0.06, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          const bar = smoothstepJS(0.45, 0.85, Math.sin(u * 34.0 + f * 3.0));
          const darkTip = smoothstepJS(0.76, 0.96, u);
          const paleMargin = smoothstepJS(0.93, 1.0, u);
          if (surf > 0) {
            let c: Vec3 = mixCol([0.15, 0.10, 0.07], [0.09, 0.07, 0.06], darkTip * 0.75);
            c = mixCol(c, [0.58, 0.42, 0.28], paleMargin * 0.55);
            if (onShaft) c = mixCol(c, [0.28, 0.22, 0.16], 0.55);
            return { col: c, sub: 0.30, glyph: 7 };
          } else {
            let c = mixCol([0.72, 0.67, 0.58], [0.22, 0.17, 0.13], bar * 0.64);
            c = mixCol(c, [0.16, 0.12, 0.10], darkTip * 0.78);
            c = mixCol(c, [0.78, 0.72, 0.62], paleMargin * 0.45);
            if (onShaft) c = [0.90, 0.86, 0.76];
            return { col: c, sub: 0.64, glyph: onShaft ? 12 : (bar > 0.5 ? 7 : 10) };
          }
        },
        Math.round(30 * detailMul), Math.round(11 * detailMul), scale, 0.0052
      );
    }

    // C3. 10 Individual Sculpted Primary Feathers (HUGE CREAMY-WHITE WING WINDOWS + 6 SPLAYED JET-BLACK FINGERS!)
    const numPrim = 10;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1);
      const s = mix(0.47, 0.76, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.002) * scale, (rz - mix(0.058, 0.012, pf)) * scale];

      const isFinger = p >= 4;
      const fanAng = mix(-1.26, -0.05, Math.pow(pf, 0.86));
      const fLen = (isFinger
        ? mix(0.275, 0.312, Math.sin(clamp((pf - 0.35) / 0.65, 0.0, 1.0) * Math.PI * 0.82))
        : mix(0.225, 0.268, pf / 0.44)) * scale;
      const fWid = (isFinger ? 0.040 : 0.039) * scale;
      const emargAt = isFinger ? mix(0.56, 0.38, (p - 4) / 5.0) : 1.0;
      const curlUp = isFinger ? (0.042 + (p - 4) * 0.010) * scale : 0.007 * scale;

      const dir: Vec3 = [side * Math.cos(fanAng), 0.04 * pf, Math.sin(fanAng)];
      const widDir: Vec3 = [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)];
      const normUp: Vec3 = [0.0, 1.0, 0.0];

      addSculptedFeather(
        b, rng, root, dir, widDir, normUp,
        fLen, fWid, curlUp, emargAt,
        wPart, s, clamp(s + 0.28, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.085;
          const blackStart = isFinger ? (emargAt - 0.02) : 0.66;
          const blackMask = smoothstepJS(blackStart, blackStart + 0.08, u);
          const bar = smoothstepJS(0.52, 0.88, Math.sin(u * 38.0 + p * 2.1));

          if (surf > 0) {
            const upperBase: Vec3 = isFinger ? [0.16, 0.13, 0.11] : [0.22, 0.16, 0.11];
            let c = mixCol(upperBase, [0.055, 0.05, 0.055], blackMask * 0.92);
            if (onShaft && u < blackStart) c = mixCol(c, [0.46, 0.38, 0.28], 0.45);
            return { col: c, sub: blackMask > 0.5 ? 0.18 : 0.32, glyph: blackMask > 0.5 ? 0 : 7 };
          } else {
            const barAmt = (isFinger ? 0.18 : 0.36) * bar * smoothstepJS(0.15, 0.50, u) * (v < 0 ? 1.0 : 0.45);
            let c = mixCol([0.96, 0.93, 0.84], [0.40, 0.33, 0.26], barAmt);
            c = mixCol(c, [0.055, 0.05, 0.055], blackMask);
            if (onShaft && blackMask < 0.5) c = [0.98, 0.96, 0.90];
            return {
              col: c,
              sub: blackMask > 0.5 ? 0.16 : 0.78,
              glyph: blackMask > 0.5 ? 0 : (barAmt > 0.22 ? 13 : 10),
            };
          }
        },
        Math.round(36 * detailMul), Math.round(11 * detailMul), scale, 0.0050
      );
    }
  }

  // D) ICONIC 12-FEATHER DEEPLY V-FORKED RUFOUS TAIL (z = -0.140 -> -0.405 m, 46% deep V-notch!)
  const numRect = 12;
  const spreadMul = isSwoop ? 0.54 : 0.40;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const tailLen = mix(0.148, 0.272, Math.pow(absU, 1.18)) * scale;
    const spreadAng = u * spreadMul;
    const root: Vec3 = [u * 0.018 * scale, -0.008 * scale, -0.138 * scale];
    const dir: Vec3 = [Math.sin(spreadAng), isSwoop ? -0.14 : -0.02, -Math.cos(spreadAng)];
    const widDir: Vec3 = [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)];
    const normUp: Vec3 = [0.0, 1.0, isSwoop ? -0.14 : -0.02];

    addSculptedFeather(
      b, rng, root, dir, widDir, normUp,
      tailLen, 0.038 * scale, 0.005 * scale, 1.0,
      tailPart, 0.0, 1.0,
      (t, v, surf) => {
        const onShaft = Math.abs(v) < 0.08;
        const bar = smoothstepJS(0.55, 0.90, Math.sin(t * (24.0 + absU * 6.0)));
        const outerEdgeDark = (absU > 0.78 && (u * v > 0.25)) ? 0.55 : 0.0;
        const subTerm = smoothstepJS(0.84, 0.94, t) * (1.0 - smoothstepJS(0.95, 1.0, t));
        const paleTip = smoothstepJS(0.94, 1.0, t);

        if (surf > 0) {
          let c: Vec3 = [0.85, 0.39, 0.13];
          c = mixCol(c, [0.22, 0.11, 0.06], clamp(bar * 0.34 + subTerm * 0.54 + outerEdgeDark * 0.55, 0.0, 1.0));
          c = mixCol(c, [0.94, 0.84, 0.68], paleTip * 0.55);
          if (onShaft) c = mixCol(c, [0.96, 0.70, 0.42], 0.45);
          return { col: c, sub: 0.72, glyph: 5 };
        } else {
          let c: Vec3 = [0.93, 0.74, 0.52];
          c = mixCol(c, [0.34, 0.22, 0.14], clamp(bar * 0.30 + subTerm * 0.50 + outerEdgeDark * 0.65, 0.0, 1.0));
          c = mixCol(c, [0.97, 0.91, 0.82], paleTip * 0.60);
          if (onShaft) c = [0.98, 0.92, 0.82];
          return { col: c, sub: 0.78, glyph: onShaft ? 12 : 10 };
        }
      },
      Math.round(36 * detailMul), Math.round(10 * detailMul), scale, 0.0048
    );
  }
}

// -----------------------------------------------------------------------------
// 2. ULTRA-HYPER-REALISTIC PERCHED RED KITE (PURE BIRD ONLY — MATCHING 10503.jpg!)
// -----------------------------------------------------------------------------
export function appendRedKitePerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x7a2c913b);

  const bodyPitch = 0.72;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const toWorld = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (0.22 + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // A) Full Sculpted Torso, Streaked Rufous Chest & Graceful Dove-Grey Neck
  const sSteps = 92;
  const cSteps = 60;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const az = mix(-0.17, 0.20, s);
    const neckT = smoothstepJS(0.70, 1.0, s);
    const env = Math.sin(Math.pow(s, 0.82) * Math.PI);
    const rx = mix(0.016, 0.074, Math.pow(env, 0.68)) * (1.0 - neckT * 0.45);
    const ry = mix(0.016, 0.072, Math.pow(env, 0.68)) * (1.0 - neckT * 0.40);
    const ayOff = neckT * 0.020;

    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ax = ca * rx;
      const ay = ayOff + sa * ry;
      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.3);

      const isChest = sa < 0.20;
      let col: Vec3;
      if (isChest) {
        const fV = Math.abs((((ca * 10.0) % 1.0) + 1.0) % 1.0 - 0.5) * 2.0;
        const shaft = 1.0 - smoothstepJS(0.08, 0.32, fV);
        col = mixCol([0.75, 0.35, 0.12], [0.12, 0.07, 0.04], shaft * 0.80);
      } else {
        col = [0.18, 0.11, 0.07];
      }
      const collar = smoothstepJS(0.74, 0.98, s);
      if (collar > 0.01) {
        const ns = smoothstepJS(0.55, 0.90, Math.sin(a * 22.0));
        col = mixCol(col, mixCol([0.85, 0.85, 0.86], [0.22, 0.18, 0.16], ns * 0.54), collar * 0.90);
      }
      const [r, g, bl] = jitterCol(col, rng, 0.020);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, 12, 0.0048 * scale, 0.0, rng(), 0.26);
    }
  }

  // B) Ultra-Dense Shingled Folded Wings with Crisp Golden-Buff Scalloped Rims & Crossed Black Primary Tips (10503.jpg!)
  for (const side of [-1, 1]) {
    const uSteps = 88;
    const vSteps = 50;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const wrapAng = mix(0.18, 2.22, v);
        const wingR = mix(0.078, 0.015, Math.pow(u, 1.38));
        const ax = side * (Math.sin(wrapAng) * wingR + 0.010 * (1.0 - u)) - side * Math.pow(u, 2.3) * 0.042;
        const ay = Math.cos(wrapAng) * wingR * 0.68 + 0.015 * (1.0 - u);
        const az = mix(0.12, -0.31, u);

        const isPrimaryTip = u > 0.72;
        let col: Vec3;
        let sub = 0.42;
        if (isPrimaryTip) {
          col = [0.075, 0.07, 0.075];
          sub = 0.20;
        } else {
          const rows = 8.5;
          const rIdx = Math.floor(u * rows);
          const fU = (u * rows) % 1.0;
          const fV = (((v * 5.2 + (rIdx % 2) * 0.5) % 1.0) + 1.0) % 1.0;
          const distEdge = Math.hypot((fV - 0.5) * 1.45, fU - 0.16);
          const rim = smoothstepJS(0.35, 0.66, distEdge);
          const brightBuff = smoothstepJS(0.28, 0.72, v) * (1.0 - smoothstepJS(0.55, 0.75, u));
          const rimCol: Vec3 = mixCol([0.78, 0.56, 0.32], [0.92, 0.80, 0.58], brightBuff * 0.74);
          col = mixCol([0.16, 0.10, 0.06], rimCol, rim * 0.92);
        }
        const [r, g, bl] = jitterCol(col, rng, 0.018);
        const [px, py, pz] = toWorld(ax, ay, az);
        const [nx, ny, nz] = toNorm(side * Math.sin(wrapAng), Math.cos(wrapAng), -0.18);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, isPrimaryTip ? 0 : 3, 0.0046 * scale, 0.0, rng(), sub);
      }
    }
  }

  // C) Long Hanging Deeply V-Forked Rusty-Orange Tail (10503.jpg!)
  const numRect = 10;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.20, 0.295, Math.pow(absU, 1.25)) * scale;
    const [rx, ry, rz] = toWorld(u * 0.016, -0.012, -0.155);
    const [dx, dy, dz] = toNorm(u * 0.14, -0.08, -0.98);
    const [wx, wy, wz] = toNorm(1.0, 0.0, u * 0.14);
    const [nx, ny, nz] = toNorm(0.0, 1.0, -0.08);
    addSculptedFeather(
      b, rng, [rx, ry, rz], [dx, dy, dz], [wx, wy, wz], [nx, ny, nz],
      len, 0.032 * scale, 0.0, 1.0, 0, 0.0, 0.0,
      (t, v, surf) => {
        const bar = smoothstepJS(0.55, 0.9, Math.sin(t * 24.0));
        const paleTip = smoothstepJS(0.93, 1.0, t);
        let c: Vec3 = surf > 0 ? [0.85, 0.39, 0.13] : [0.91, 0.67, 0.43];
        c = mixCol(c, [0.22, 0.12, 0.07], bar * 0.36);
        c = mixCol(c, [0.95, 0.87, 0.73], paleTip * 0.62);
        if (Math.abs(v) < 0.08) c = mixCol(c, [0.96, 0.74, 0.48], 0.40);
        return { col: c, sub: 0.68, glyph: 5 };
      },
      34, 9, scale, 0.0044
    );
  }

  // D) Alert Turned Dove-Grey Head + Feathered Trousers & Gripping Yellow Talons
  const [hx, hy, hz] = toWorld(0.0, 0.026, 0.222);
  addSculptedRedKiteHead(b, rng, hx, hy, hz, scale * 1.02, 0.42, 0.04, 0, 0.15);
  addSculptedLegAndTalons(b, rng, -0.036 * scale, 0.175 * scale, 0.020 * scale, scale, 'perch', 0);
  addSculptedLegAndTalons(b, rng,  0.036 * scale, 0.175 * scale, 0.020 * scale, scale, 'perch', 0);
}

export function generateRedKiteScene(seed: number, view: RedKiteView): GeneratedRedKiteCloud {
  const b = new PointCloudBuilder();
  if (view === 'soaring') {
    appendRedKiteAirborne(b, seed, 1.0, 'soar', 0, 1.0);
  } else if (view === 'swooping') {
    appendRedKiteAirborne(b, seed, 1.0, 'swoop', 0, 1.0);
  } else if (view === 'perched') {
    appendRedKitePerchedPure(b, seed, 1.0);
  } else {
    // 'pair': Two Red Kites soaring & banking in opposing thermal arcs (10506.jpg!)
    appendRedKiteAirborne(b, seed, 0.92, 'soar', 0, 0.82);
    appendRedKiteAirborne(b, seed + 137, 0.92, 'soar', 4, 0.82);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (CRISP CIRCULAR MICRO-ASCII SPLATS — ZERO BLOCKY CUBES!)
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
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.42), cMask * 0.28);
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.18;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const RED_KITE_VS = `#version 300 es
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
uniform vec3 uFlyOffset;   // Primary kite offset
uniform vec3 uFlyAngles;   // x=yaw, y=pitch, z=bankRoll
uniform vec3 uPairOffset;  // Secondary partner kite offset (Pair view)
uniform vec3 uPairAngles;  // Partner kite yaw/pitch/bankRoll
uniform float uWingFlap;   // Articulated wingbeat angle (rad)
uniform float uWingDihed;  // Gull-wing glide dihedral lift (rad)
uniform float uTailTwist;  // Signature forked-tail rudder twist (rad)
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
    float breath = sin(uTime * 2.1) * 0.0025;
    pos.y += breath * smoothstep(0.08, 0.30, pos.y);
    if (rig > 0.05) {
      float scanYaw = sin(uTime * 0.65) * 0.24;
      vec3 pivot = vec3(0.0, 0.38, 0.14);
      vec3 hp = pos - pivot;
      hp = rotY(hp, scanYaw);
      N = rotY(N, scanYaw);
      pos = hp + pivot;
    }
  } else if (part < 3.5) {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.048;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float wristBend = max(0.0, rig - 0.44);
      float flapAng = side * (uWingFlap * (0.68 + 0.55 * rig) + uWingDihed * (1.0 - wristBend * 1.25));
      float tipFlutter = sin(uTime * 10.5 + animSeed * 19.0) * 0.007 * wristBend * (0.35 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += tipFlutter + wristBend * wristBend * uWingFlap * 0.10;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.008, -0.138);
      tp = rotX(tp, uTailPitch);
      tp = rotZ(tp, uTailTwist * (0.35 + 0.65 * rig));
      N = rotZ(rotX(N, uTailPitch), uTailTwist);
      pos = tp + vec3(0.0, -0.008, -0.138);
    } else if (rig > 0.05) {
      float scanYaw = sin(uTime * 0.78) * 0.16;
      vec3 hp = pos - vec3(0.0, 0.012, 0.205);
      hp = rotY(hp, scanYaw);
      N = rotY(N, scanYaw);
      pos = hp + vec3(0.0, 0.012, 0.205);
    }
    pos = rotZ(pos, uFlyAngles.z);
    pos = rotX(pos, uFlyAngles.y);
    pos = rotY(pos, uFlyAngles.x) + uFlyOffset;
    N = normalize(rotY(rotX(rotZ(N, uFlyAngles.z), uFlyAngles.y), uFlyAngles.x));
  } else {
    float pFlap = sin(uTime * 3.8 + 1.4) * 0.12 * max(0.0, sin(uTime * 0.4 + 2.0));
    if (abs(pos.x) > 0.052) {
      float side = (pos.x < 0.0) ? -1.0 : 1.0;
      float span = clamp((abs(pos.x) - 0.048) / 0.76, 0.0, 1.0);
      vec3 lp = pos - vec3(side * 0.048, 0.0, 0.0);
      lp = rotZ(lp, side * (pFlap * (0.6 + 0.5 * span) + 0.06));
      pos = lp + vec3(side * 0.048, 0.0, 0.0);
    }
    pos = rotZ(pos, uPairAngles.z);
    pos = rotX(pos, uPairAngles.y);
    pos = rotY(pos, uPairAngles.x) + uPairOffset;
    N = normalize(rotY(rotX(rotZ(N, uPairAngles.z), uPairAngles.y), uPairAngles.x));
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isTranslucent = smoothstep(0.54, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float rim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.5);

  float spec = (isGloss * 0.95 + uWet * 0.16) * pow(max(dot(N, H), 0.0), mix(40.0, 96.0, isGloss));
  float sss = isTranslucent * (0.30 * rim + 0.72 * backLight) * max(L.y + 0.35, 0.0);

  vec3 hemi = mix(vec3(0.10, 0.11, 0.09), uSkyCol * 0.62 + vec3(0.10, 0.12, 0.14), N.y * 0.5 + 0.5) * 0.68;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.28);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.97, 0.92) * spec * uSunCol
           + albedo * vec3(1.16, 0.94, 0.74) * sss * uSunCol;

  lit = lit / (lit + vec3(0.76));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.06);
  float ptSize = clamp((baseSize * uProjScale) / dist, 1.6, 8.5);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const RED_KITE_FS = `#version 300 es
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
  if (dot(c, c) > 0.235) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.04, 0.96)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.04, 0.96);
    float ink = texture(uAtlas, vec2(u, v)).r;
    float edgeShade = 1.0 - smoothstep(0.12, 0.235, dot(c, c)) * 0.08;
    vec3 col = mix(vColor * 0.91, min(vColor * 1.09 + vec3(0.008), vec3(1.0)), smoothstep(0.24, 0.74, ink));
    outColor = vec4(col * edgeShade, 1.0);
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

export class RedKiteLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RedKiteLabState) => void;
  private skyProg: WebGLProgram;
  private kiteProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.60;
  private camPitch = -0.34;
  private camDist = 1.50;
  private camTarget: Vec3 = [0.0, 0.0, -0.04];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedKiteLabState = {
    seed: 20261213,
    view: 'soaring',
    flightMode: 'thermal',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RedKiteLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.kiteProg = compileProgram(gl, RED_KITE_VS, RED_KITE_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.36, 5.5);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.36, 5.5);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRedKiteScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = RED_KITE_STRIDE * 4;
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

  setView(view: RedKiteView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setFlightMode(mode: RedKiteFlightMode): void {
    this.state.flightMode = mode;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RedKiteAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: RedKiteWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: RedKiteTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: RedKiteCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: RedKiteCamPreset): void {
    if (c === 'underside') {
      this.camYaw = 0.42; this.camPitch = -0.92; this.camDist = 1.48;
      this.camTarget = [0.0, 0.0, -0.04];
    } else if (c === 'dorsal') {
      this.camYaw = 2.55; this.camPitch = 0.78; this.camDist = 1.50;
      this.camTarget = [0.0, 0.0, -0.04];
    } else if (c === 'side') {
      this.camYaw = 1.48; this.camPitch = 0.06; this.camDist = 1.18;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.22 : 0.0, 0.0];
    } else if (c === 'portrait') {
      this.camYaw = 0.54; this.camPitch = 0.05; this.camDist = 0.48;
      this.camTarget = this.state.view === 'perched' ? [0.02, 0.36, 0.14] : [0.0, 0.01, 0.17];
    } else {
      if (this.state.view === 'perched') {
        this.camYaw = 1.12; this.camPitch = 0.14; this.camDist = 0.94;
        this.camTarget = [0.0, 0.20, 0.0];
      } else if (this.state.view === 'pair') {
        this.camYaw = 0.24; this.camPitch = -0.78; this.camDist = 2.15;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (this.state.view === 'swooping') {
        this.camYaw = 0.78; this.camPitch = 0.08; this.camDist = 1.38;
        this.camTarget = [0.0, 0.02, 0.0];
      } else {
        this.camYaw = 0.60; this.camPitch = -0.34; this.camDist = 1.50;
        this.camTarget = [0.0, 0.0, -0.04];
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

    let sunDir: Vec3 = [0.46, 0.78, 0.42];
    let sunCol: Vec3 = [1.34, 1.28, 1.18];
    let skyCol: Vec3 = [0.58, 0.78, 0.98];
    let zenith: Vec3 = [0.22, 0.48, 0.84];
    let horizon: Vec3 = [0.64, 0.79, 0.94];

    if (this.state.timePreset === 'golden') {
      sunDir = [0.66, 0.42, 0.62]; sunCol = [1.42, 1.10, 0.78];
      zenith = [0.18, 0.38, 0.72]; horizon = [0.80, 0.72, 0.64];
      skyCol = [0.74, 0.72, 0.70];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.24, 0.52]; sunCol = [1.32, 0.88, 0.62];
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
    const fovY = 42 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.04, 50.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.18 : (this.state.asciiMode === 'cinema' ? 0.84 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    let flyOffset: Vec3 = [0.0, 0.0, 0.0];
    let flyYaw = 0.0, flyPitch = 0.0, flyBank = 0.0;
    let pairOffset: Vec3 = [0.0, -0.48, -0.30];
    let pairYaw = 2.45, pairPitch = 0.06, pairBank = -0.38;
    let wingFlap = 0.0, wingDihed = 0.05, tailTwist = 0.0, tailPitch = 0.0;

    if (this.state.view === 'pair') {
      flyOffset = [0.16, 0.36 + Math.sin(elapsed * 0.9) * 0.05, 0.12];
      flyYaw = -0.25 + Math.sin(elapsed * 0.42) * 0.20;
      flyBank = 0.36 + Math.sin(elapsed * 0.65) * 0.14;
      flyPitch = -0.04;
      tailTwist = flyBank * 1.10;
      pairOffset = [-0.18, -0.38 + Math.cos(elapsed * 0.85) * 0.05, -0.14];
      pairYaw = 2.55 + Math.cos(elapsed * 0.42) * 0.18;
      pairBank = -0.42 + Math.cos(elapsed * 0.65) * 0.14;
      pairPitch = 0.06;
    } else if (this.state.view === 'swooping') {
      flyOffset = [0.0, Math.sin(elapsed * 2.2) * 0.030, 0.0];
      flyPitch = 0.18;
      wingFlap = Math.sin(elapsed * 4.8) * 0.22;
      wingDihed = 0.08;
      tailTwist = Math.sin(elapsed * 1.6) * 0.18;
      tailPitch = -0.16;
    } else if (this.state.flightMode === 'thermal') {
      flyOffset = [0.0, Math.sin(elapsed * 1.05) * 0.045, 0.0];
      flyBank = Math.sin(elapsed * 0.55) * 0.34;
      flyPitch = Math.cos(elapsed * 1.05) * 0.05;
      wingFlap = Math.sin(elapsed * 4.2) * 0.12 * Math.max(0.0, Math.sin(elapsed * 0.42));
      wingDihed = 0.06 + Math.sin(elapsed * 0.7) * 0.03;
      tailTwist = flyBank * 1.18 + Math.sin(elapsed * 1.3) * 0.14;
      tailPitch = -0.03;
    } else if (this.state.flightMode === 'bank_rudder') {
      flyBank = 0.66 * Math.sin(elapsed * 0.68);
      flyYaw = Math.sin(elapsed * 0.34) * 0.28;
      flyPitch = 0.08 * Math.cos(elapsed * 0.68);
      wingDihed = 0.08;
      tailTwist = flyBank * 1.32;
      tailPitch = -0.07;
    } else if (this.state.flightMode === 'flap') {
      wingFlap = Math.sin(elapsed * 5.2) * 0.48;
      flyOffset = [0.0, -Math.sin(elapsed * 5.2 - 0.35) * 0.040, 0.0];
      flyPitch = 0.12 + Math.cos(elapsed * 5.2) * 0.05;
      tailTwist = Math.sin(elapsed * 1.3) * 0.14;
      tailPitch = -0.08;
    } else {
      wingDihed = 0.05;
      tailTwist = 0.12;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.kiteProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.kiteProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.kiteProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWet'), wet);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uFlyOffset'), flyOffset);
    gl.uniform3f(gl.getUniformLocation(this.kiteProg, 'uFlyAngles'), flyYaw, flyPitch, flyBank);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uPairOffset'), pairOffset);
    gl.uniform3f(gl.getUniformLocation(this.kiteProg, 'uPairAngles'), pairYaw, pairPitch, pairBank);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWingDihed'), wingDihed);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uTailTwist'), tailTwist);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uTailPitch'), tailPitch);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uIsPerched'), this.state.view === 'perched' ? 1.0 : 0.0);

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
