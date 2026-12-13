// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Red Kite (Milvus milvus) v3 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_KITE_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (meters, local model space — true 1.82 m wingspan × 0.66 m length)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Body, Thick Feathered Neck, Sculpted Head, Eyes, Cere, Hooked Bill & Talons
//                             1 = Left Wing (seamless shingled coverts + 16 tight-overlap secondaries + 10 emarginated primaries)
//                             2 = Right Wing (mirrored articulated wing)
//                             3 = 12-Feather Deeply V-Forked Fiery Rufous Tail (articulated pitch + rudder twist)
//                             4 = Partner Soaring Red Kite (Pair view — cleanly separated opposing thermal bank)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = matte body, undercoat & jet-black primary tips
//                           0.35..0.55 = scalloped dorsal coverts & warm golden-tawny feather rims
//                           0.55..0.84 = backlit translucent creamy-white wing windows, barred secondaries & fiery forked tail
//                           0.88..1.00 = glossy pale lemon-yellow iris, jet-black pupil, golden cere, hooked bill & talons
//
// v3 Ultra-Hyper-Realism Upgrades (audited frame-by-frame against video_1.mp4 & photos 10497..10506.jpg):
//   1. ZERO sky-bleed gaps at any zoom: opaque inner down core + zoom-proportional overlapping circular micro-splats (maxPx=24).
//   2. ZERO wing "comb/rake" gaps: 16 broad tightly shingled secondaries + continuous covert web; only outer 6 emarginated
//      jet-black primary fingers splay cleanly past the luminous creamy-white underwing windows.
//   3. Sculpted fierce raptor head: seamless thick streaked neck transition, flattened crown, overhanging brow ridge,
//      forward-angled luminous pale-yellow eyes, vivid golden cere & slender laterally compressed razor-hooked black bill.
//   4. Complete rebuild of Perched Red Kite (matching 10503.jpg): proud muscular hawk posture, individually sculpted overlapping
//      teardrop scalloped mantle/wing feathers, sleek tapered crossed primary tips, short sturdy crouched yellow feet mostly
//      tucked into fluffy fiery-cinnamon feathered thighs ("trousers") — ZERO crane stilts or floating wing strips!
//   5. Fixed data-view="swooping" mismatch & cleanly separated Soaring Pair formation.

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

function jitterCol(c: Vec3, rng: () => number, amp = 0.020): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.30, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.30, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.30, 0.0, 1.0),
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
// 1. SCULPTED FIERCE RAPTOR HEAD, BROW, LUMINOUS EYES & SLENDER HOOKED BEAK
//    Directly modeled from 10490, 10500, 10503 (flat crown, narrow face, tight hooked bill!)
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

  // A) Solid Inner Cranial Undercoat (guarantees ZERO sky-bleed through head at macro zoom!)
  for (let iv = 1; iv < 14; ++iv) {
    const v = (iv / 14) * Math.PI;
    const sv = Math.sin(v), cv = Math.cos(v);
    for (let iu = 0; iu < 22; ++iu) {
      const u = (iu / 22) * Math.PI * 2.0;
      const sx = sv * Math.cos(u), syv = cv, sz = sv * Math.sin(u);
      const frontTaper = sz > 0 ? (1.0 - sz * 0.50) : (1.0 + Math.abs(sz) * 0.06);
      const [px, py, pz] = xf(sx * 0.025 * frontTaper, syv * 0.022, sz * 0.039);
      const [nx, ny, nz] = xfn(sx, syv, sz);
      b.push(px, py, pz, nx, ny, nz, 0.42, 0.42, 0.43, partKind, 0, 0.0110 * scale, rigParam, 0.5, 0.15);
    }
  }

  // B) Outer Fine-Streaked Dove-White / Silver-Grey Raptor Skull & Flowing Nape Hackles
  const uSteps = 56;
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

      // Sharp hawk head geometry: flat sleek crown, narrow wedge-tapered face toward cere, fuller feathered occiput/cheeks
      const frontWedge = sz > 0 ? (1.0 - Math.pow(sz, 0.85) * 0.54) : (1.0 + Math.abs(sz) * 0.12);
      const crownFlat = syv > 0.22 ? (1.0 - (syv - 0.22) * 0.28) : 1.0;
      const rx = 0.031 * frontWedge;
      const ry = 0.0265 * crownFlat * (sz > 0.25 ? (1.0 - (sz - 0.25) * 0.26) : 1.0);
      const rz = 0.047;

      const lx = sx * rx;
      const ly = syv * ry + (sz > 0.2 ? -0.002 * sz : (sz < -0.2 ? -0.003 * Math.abs(sz) : 0.0));
      const lz = sz * rz;

      // Crisp radial dark grey-brown crown/cheek feather streaks (10500, 10503.jpg)
      const angFlow = Math.atan2(lx, ly + 0.006);
      const fineStreak = smoothstepJS(0.56, 0.92, Math.sin(angFlow * 26.0 + vnoise3(lx * 100, ly * 100, lz * 100) * 2.2));
      const loreMask = smoothstepJS(0.36, 0.85, sz) * smoothstepJS(-0.18, 0.26, syv) * (1.0 - smoothstepJS(0.28, 0.55, syv)) * smoothstepJS(0.15, 0.65, Math.abs(sx));
      const chinClean = smoothstepJS(-0.32, -0.82, syv) * smoothstepJS(0.05, 0.65, sz);
      const napeBlend = smoothstepJS(-0.28, -0.88, sz);

      let col: Vec3 = [0.88, 0.88, 0.89]; // Crisp pale silver-white head
      col = mixCol(col, [0.22, 0.18, 0.16], fineStreak * (0.46 + 0.26 * napeBlend) * (1.0 - chinClean * 0.82));
      col = mixCol(col, [0.66, 0.34, 0.14], napeBlend * 0.42); // Warm rufous transition at occiput
      col = mixCol(col, [0.16, 0.15, 0.15], loreMask * 0.52); // Subtle predatory dark lore
      col = mixCol(col, [0.95, 0.95, 0.94], chinClean * 0.55);
      const [r, g, bl] = jitterCol(col, rng, 0.018);

      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(sx / Math.max(rx, 0.005), syv / Math.max(ry, 0.005), sz / rz);
      const glyph = fineStreak > 0.55 ? 11 : (rng() < 0.5 ? 12 : 13);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, glyph, 0.0068 * scale, rigParam, rng(), 0.22);
    }
  }

  // C) Prominent Overhanging Supraorbital Brow Ridge (gives fierce predatory eagle/kite scowl!)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 36; ++i) {
      const t = i / 35;
      const arch = Math.sin(t * Math.PI);
      const lx = side * (0.0175 + arch * 0.0075);
      const ly = 0.0095 + arch * 0.0028;
      const lz = 0.007 + t * 0.025;
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(side * 0.62, 0.76, 0.18);
      const [r, g, bl] = jitterCol([0.84, 0.85, 0.86], rng, 0.015);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, 14, 0.0056 * scale, rigParam, rng(), 0.24);
    }
  }

  // D) Forward-Angled Luminous Pale Lemon-Yellow Raptor Eyes + Crisp Dark Eyeliner + Jet-Black Pupil + Catchlight
  for (const side of [-1, 1]) {
    const ex = side * 0.0195;
    const ey = 0.0038;
    const ez = 0.0205;
    // Eye plane angled ~32 deg forward for authentic binocular raptor gaze!
    const eYaw = side * 0.55;
    const ec = Math.cos(eYaw), es = Math.sin(eYaw);
    const rings = [
      { rad: 0.0005, n: 6,  col: [0.02, 0.02, 0.03] as Vec3, sub: 0.99, out: 0.0036 },
      { rad: 0.0019, n: 14, col: [0.02, 0.02, 0.03] as Vec3, sub: 0.99, out: 0.0034 },
      { rad: 0.0036, n: 22, col: [0.98, 0.94, 0.42] as Vec3, sub: 0.96, out: 0.0030 },
      { rad: 0.0052, n: 26, col: [0.93, 0.86, 0.34] as Vec3, sub: 0.96, out: 0.0024 },
      { rad: 0.0064, n: 28, col: [0.07, 0.07, 0.08] as Vec3, sub: 0.28, out: 0.0016 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * rg.rad;
        const du = Math.cos(a) * rg.rad;
        // Local eye normal points (side*ec, 0, abs(es)) -> forward-outward
        const dx = side * (rg.out * ec) - side * du * Math.abs(es);
        const dz = rg.out * Math.abs(es) + du * ec;
        const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
        const [nx, ny, nz] = xfn(side * ec, dy * 60.0, Math.abs(es) + 0.25);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], partKind, 0, 0.0038 * scale, rigParam, 0.5, rg.sub);
      }
    }
    // Crisp bright white catchlight glint
    const [cx, cy2, cz] = xf(ex + side * 0.0034 * ec, ey + 0.0016, ez + 0.0034 * Math.abs(es) + 0.0010);
    const [cnx, cny, cnz] = xfn(side * ec, 0.35, Math.abs(es) + 0.3);
    b.push(cx, cy2, cz, cnx, cny, cnz, 1.0, 1.0, 0.98, partKind, 0, 0.0026 * scale, rigParam, 0.5, 0.99);
  }

  // E) Bright Golden-Yellow Cere + SLENDER, LATERALLY COMPRESSED, RAZOR-HOOKED BLACK RAPTOR BEAK!
  //    (Narrow X = 0.52 * Y -> sharp hawk profile from front & side, NEVER a fat bulbous nose!)
  const beakSteps = 28;
  for (let s = 0; s <= beakSteps; ++s) {
    const t = s / beakSteps;
    const isCere = t < 0.34;
    const zPos = 0.041 + t * 0.029; // Tight, sleek 2.9 cm raptor bill
    const hookDrop = Math.pow(Math.max(0.0, t - 0.28), 2.10) * 0.032;
    const yCenter = 0.0015 - hookDrop;
    // Laterally compressed hawk cross-section: narrow width, tall sharp culmen ridge!
    const halfW = (1.0 - Math.pow(t, 0.92) * 0.94) * 0.0062;
    const halfH = (1.0 - Math.pow(t, 1.22) * 0.88) * 0.0108;
    const ringN = Math.max(8, Math.round(18 * (1.0 - t * 0.42)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Pointed top culmen ridge (pinch width slightly at top)
      const ridgePinch = sa > 0 ? (1.0 - sa * 0.28) : 1.0;
      const lx = ca * halfW * ridgePinch;
      const ly = yCenter + sa * halfH;
      const isNostril = isCere && t > 0.12 && t < 0.27 && sa > 0.10 && sa < 0.60 && Math.abs(ca) > 0.55;
      const col: Vec3 = isNostril
        ? [0.06, 0.05, 0.05]
        : (isCere
            ? [0.99, 0.84, 0.14] // Vivid golden-yellow cere
            : [mix(0.18, 0.04, (t - 0.34) / 0.66), mix(0.18, 0.04, (t - 0.34) / 0.66), mix(0.20, 0.05, (t - 0.34) / 0.66)]);
      const [px, py, pz] = xf(lx, ly, zPos);
      const [nx, ny, nz] = xfn(ca * 1.4, sa, 0.38);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0038 * scale, rigParam, 0.5, 0.96);
    }
  }
  // Golden gape commissure & tucked lower mandible
  for (let s = 0; s <= 12; ++s) {
    const t = s / 12;
    const zPos = 0.036 + t * 0.017;
    const yPos = -0.0058 - t * 0.0032;
    const hw = (1.0 - t * 0.80) * 0.0056;
    for (let k = 0; k < 10; ++k) {
      const a = Math.PI + (k / 9) * Math.PI;
      const col: Vec3 = t < 0.50 ? [0.98, 0.82, 0.14] : [0.14, 0.14, 0.16];
      const [px, py, pz] = xf(Math.cos(a) * hw, yPos + Math.sin(a) * 0.0032, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a) - 0.5, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0034 * scale, rigParam, 0.5, 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 2. VOLUMINOUS FEATHERED THIGHS ("TROUSERS") + COMPACT STRONG GOLDEN TALONS
//    Fixes v2's crane-stilt legs completely — matches 10497, 10502 & 10503.jpg!
// -----------------------------------------------------------------------------
function addSculptedLegAndTalons(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  scale: number,
  pose: 'tucked' | 'strike' | 'perch',
  partKind: number
): void {
  const yellow: Vec3 = [0.97, 0.79, 0.14];
  const darkYellow: Vec3 = [0.76, 0.58, 0.10];
  const claw: Vec3 = [0.04, 0.04, 0.05];

  // Fluffy Feathered Cinnamon Thighs ("Trousers") — thick, soft, feathered, angling naturally!
  const thighLen = pose === 'tucked' ? 0.036 : (pose === 'perch' ? 0.072 : 0.088);
  const thighDirY = pose === 'tucked' ? -0.35 : (pose === 'perch' ? -0.92 : -0.88);
  const thighDirZ = pose === 'tucked' ? -0.92 : (pose === 'perch' ? 0.22 : 0.44);
  for (let s = 0; s <= 18; ++s) {
    const t = s / 18;
    // Broad fluffy feathered cone tapering snugly to the ankle joint
    const rad = mix(pose === 'perch' ? 0.036 : 0.025, 0.012, Math.pow(t, 0.85)) * scale;
    const cx = ox;
    const cy = oy + thighDirY * t * thighLen * scale;
    const cz = oz + thighDirZ * t * thighLen * scale;
    const ringN = Math.max(14, Math.round(24 * (1.0 - t * 0.30)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0 + rng() * 0.16;
      const fluff = 1.0 + (rng() - 0.5) * 0.14;
      const col = mixCol([0.76, 0.34, 0.11], [0.88, 0.58, 0.26], t * 0.55);
      const [r, g, bl] = jitterCol(col, rng, 0.028);
      b.push(cx + Math.cos(a) * rad * fluff, cy, cz + Math.sin(a) * rad * fluff,
             Math.cos(a), -0.1, Math.sin(a), r, g, bl, partKind, 12, 0.0076 * scale, 0.0, rng(), 0.28);
    }
  }

  // Short, Sturdy Scaled Golden-Yellow Tarsus (only ~3.8 cm exposed in perched pose — matching 10503.jpg!)
  const tx0 = ox;
  const ty0 = oy + thighDirY * thighLen * scale;
  const tz0 = oz + thighDirZ * thighLen * scale;
  const tarsusLen = pose === 'tucked' ? 0.024 : (pose === 'perch' ? 0.038 : 0.056);
  const tDirY = pose === 'tucked' ? -0.20 : (pose === 'perch' ? -0.94 : -0.66);
  const tDirZ = pose === 'tucked' ? -0.96 : (pose === 'perch' ? 0.28 : 0.74);
  for (let s = 0; s <= 14; ++s) {
    const t = s / 14;
    const cx = tx0;
    const cy = ty0 + tDirY * t * tarsusLen * scale;
    const cz = tz0 + tDirZ * t * tarsusLen * scale;
    const rad = mix(0.0086, 0.0074, t) * scale;
    for (let k = 0; k < 12; ++k) {
      const a = (k / 12) * Math.PI * 2.0;
      const sc = (s % 2 === 0) ? 0.0 : 0.22;
      const [r, g, bl] = jitterCol(mixCol(yellow, darkYellow, sc), rng, 0.02);
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.15, Math.sin(a), r, g, bl, partKind, 1, 0.0046 * scale, 0.0, 0.5, 0.92);
    }
  }

  // 4 Strong Articulated Gripping Toes + Razor-Curved Glossy Black Talons
  const fx = tx0 + 0.0;
  const fy = ty0 + tDirY * tarsusLen * scale;
  const fz = tz0 + tDirZ * tarsusLen * scale;
  const toes: Vec3[] = pose === 'tucked'
    ? [[0.26, -0.42, -0.86], [-0.26, -0.42, -0.86], [0.0, -0.58, -0.80], [0.0, -0.35, 0.90]]
    : (pose === 'strike'
        ? [[0.58, -0.35, 0.74], [0.0, -0.26, 0.96], [-0.58, -0.35, 0.74], [0.0, -0.64, -0.76]]
        : [[0.52, -0.32, 0.78], [0.0, -0.26, 0.96], [-0.52, -0.32, 0.78], [0.0, -0.45, -0.89]]);

  for (const [dx, dy, dz] of toes) {
    const toeLen = pose === 'tucked' ? 0.025 : 0.042;
    for (let s = 0; s <= 12; ++s) {
      const t = s / 12;
      const curl = Math.pow(t, 2.1) * (pose === 'perch' ? 0.028 : 0.022);
      const px = fx + dx * t * toeLen * scale;
      const py = fy + (dy * t * toeLen - curl) * scale;
      const pz = fz + dz * t * toeLen * scale;
      const isClaw = t > 0.62;
      const col = isClaw ? claw : yellow;
      const rad = (isClaw ? mix(0.0038, 0.0012, (t - 0.62) / 0.38) : 0.0044) * scale;
      for (let k = 0; k < 5; ++k) {
        const a = (k / 5) * Math.PI * 2.0;
        b.push(px + Math.cos(a) * rad * 0.55, py + Math.sin(a) * rad * 0.55, pz,
               dx, dy + 0.35, dz, col[0], col[1], col[2], partKind, 0, (isClaw ? 0.0032 : 0.0042) * scale, 0.0, 0.5, 0.95);
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 3. BROAD SHINGLED OVERLAPPING FEATHER BLADE (ZERO AIR GAPS BETWEEN SECONDARIES!)
// -----------------------------------------------------------------------------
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
  emarginateAt: number, // 1.0 = broad rounded full-width blade (zero gap!), <0.95 = emarginated primary finger
  partKind: number,
  rigParamStart: number,
  rigParamEnd: number,
  colorFn: (u: number, v: number, surf: number) => { col: Vec3; sub: number; glyph: number },
  lenSteps: number,
  widSteps: number,
  ptScale: number,
  ptSizeBase = 0.0076
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    // Broad rectangular-rounded vane envelope: stays FULL WIDTH from u=0.05..0.88 so overlapping feathers seal 100% solid!
    let env: number;
    if (u < 0.08) {
      env = mix(0.65, 1.0, u / 0.08);
    } else if (u < 0.84) {
      env = 1.0;
    } else {
      const tipT = (u - 0.84) / 0.16;
      env = Math.sqrt(Math.max(0.02, 1.0 - tipT * tipT)); // Clean rounded scallop tip!
    }
    if (emarginateAt < 0.96 && u > emarginateAt) {
      const em = smoothstepJS(emarginateAt, Math.min(1.0, emarginateAt + 0.12), u);
      const tipTaper = 1.0 - smoothstepJS(0.75, 1.0, u) * 0.55;
      env *= mix(1.0, 0.38 * tipTaper, em);
    }
    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = Math.pow(u, 2.05) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigParamStart, rigParamEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.05, 0.38, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0016 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.0014 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.0012 * ptScale;
        const jy = (rng() - 0.5) * 0.0008 * ptScale;
        const jz = (rng() - 0.5) * 0.0012 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.014);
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
// 4. ULTRA-HYPER-REALISTIC AIRBORNE RED KITE (SOARING / SWOOPING / PAIR)
//    Zero comb gaps, zero sky-bleed holes, rich fiery rufous + bold black carpal + creamy windows!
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

  // A0) Solid Opaque Inner Down Core inside Torso & Neck (ZERO sky-bleed at any zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const z = mix(-0.140, 0.186, s);
    const neckT = smoothstepJS(0.68, 1.0, s);
    const ySpine = isSwoop
      ? (-0.012 + Math.sin(s * Math.PI) * 0.026 - neckT * 0.026)
      : (-0.010 + Math.sin(s * Math.PI) * 0.014 + neckT * 0.018);
    const env = Math.sin(Math.pow(s, 0.85) * Math.PI);
    const rx = mix(0.010, 0.056, Math.pow(env, 0.72)) * (1.0 - neckT * 0.34);
    const ry = mix(0.009, 0.048, Math.pow(env, 0.72)) * (1.0 - neckT * 0.32);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const col: Vec3 = sa > 0 ? [0.16, 0.10, 0.06] : [0.44, 0.19, 0.07];
      const rigP = s > 0.76 ? smoothstepJS(0.76, 0.94, s) * 0.15 : 0.0;
      b.push(ca * rx * scale, (ySpine + sa * ry) * scale, z * scale, ca, sa, 0.0,
             col[0], col[1], col[2], bodyPart, 0, 0.0135 * scale, rigP, 0.5, 0.15);
    }
  }

  // A1) Outer Sculpted Aerodynamic Body, Fiery Streaked Chest & Thick Feathered Neck
  const spineSteps = Math.round(78 * detailMul);
  const circSteps = Math.round(52 * detailMul);
  for (let is = 0; is <= spineSteps; ++is) {
    const s = is / spineSteps;
    const z = mix(-0.150, 0.196, s);
    const neckT = smoothstepJS(0.66, 1.0, s);
    const tailT = 1.0 - smoothstepJS(0.0, 0.26, s);
    const ySpine = isSwoop
      ? (-0.012 + Math.sin(s * Math.PI) * 0.026 - neckT * 0.026)
      : (-0.010 + Math.sin(s * Math.PI) * 0.014 + neckT * 0.018);

    const bodyEnv = Math.sin(Math.pow(s, 0.85) * Math.PI);
    // Keep neck muscular and smoothly tapered (no skinny bottleneck pinch!)
    const rx = mix(0.013, 0.066, Math.pow(bodyEnv, 0.70)) * (1.0 - neckT * 0.34) * (1.0 - tailT * 0.22);
    const ryTop = mix(0.011, 0.048, Math.pow(bodyEnv, 0.74)) * (1.0 - neckT * 0.28);
    const ryBot = mix(0.011, 0.062, Math.pow(bodyEnv, 0.66)) * (1.0 - neckT * 0.32);

    for (let ic = 0; ic < circSteps; ++ic) {
      const a = (ic / circSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;
      const lx = ca * rx;
      const ly = ySpine + sa * ry;
      const lz = z + (rng() - 0.5) * 0.0025;

      const isDorsal = sa > 0.14;
      let col: Vec3;
      let subTag = 0.22;
      let glyph = 12;

      if (isDorsal) {
        const rowS = s * 15.0;
        const colS = (ca * 5.0 + (Math.floor(rowS) % 2) * 0.5);
        const fU = ((rowS % 1.0) + 1.0) % 1.0;
        const fV = (((colS % 1.0) + 1.0) % 1.0) - 0.5;
        const rim = smoothstepJS(0.38, 0.68, Math.hypot(fV * 1.45, fU - 0.20));
        col = mixCol([0.14, 0.08, 0.045], [0.80, 0.48, 0.20], rim * 0.88);
        subTag = 0.42;
        glyph = rim > 0.45 ? 14 : 3;
      } else {
        // Rich, vivid fiery burnt-rufous breast with razor-crisp dark espresso central shaft streaks (10497, 10498!)
        const fCol = (ca * 12.0 + Math.sin(s * 16.0) * 0.22);
        const fV = Math.abs((((fCol % 1.0) + 1.0) % 1.0) - 0.5) * 2.0;
        const fU = ((s * 14.0) % 1.0);
        const shaftMask = (1.0 - smoothstepJS(0.06, 0.28, fV)) * smoothstepJS(0.08, 0.85, fU);
        const isUndertail = s < 0.28;
        const rufous: Vec3 = isUndertail ? [0.84, 0.42, 0.14] : [0.78, 0.30, 0.08];
        col = mixCol(rufous, [0.92, 0.58, 0.24], smoothstepJS(0.65, 1.0, fV) * 0.36);
        col = mixCol(col, [0.10, 0.055, 0.03], shaftMask * (isUndertail ? 0.12 : 0.86));
        glyph = shaftMask > 0.4 ? 7 : 12;
      }

      // Smooth streaked silver-grey neck hackle blend into head
      const collarBlend = smoothstepJS(0.70, 0.98, s);
      if (collarBlend > 0.01) {
        const neckStreak = smoothstepJS(0.54, 0.90, Math.sin(a * 24.0 + s * 8.0));
        const neckCol = mixCol([0.86, 0.86, 0.87], [0.22, 0.15, 0.11], neckStreak * 0.58);
        col = mixCol(col, neckCol, collarBlend * 0.90);
      }

      const [r, g, bl] = jitterCol(col, rng, 0.018);
      const rigP = s > 0.76 ? smoothstepJS(0.76, 0.94, s) * 0.15 : 0.0;
      b.push(
        lx * scale, ly * scale, lz * scale,
        ca / Math.max(rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.35,
        r, g, bl,
        bodyPart, glyph, 0.0080 * scale, rigP, rng(), subTag
      );
    }
  }

  // B) Sculpted Fierce Head + Feathered Thighs & Yellow Talons
  addSculptedRedKiteHead(b, rng, 0.0, (isSwoop ? -0.014 : 0.012) * scale, 0.205 * scale, scale * 1.04, 0.0, isSwoop ? 0.42 : 0.10, bodyPart, 0.15);
  const legPose = isSwoop ? 'strike' : 'tucked';
  addSculptedLegAndTalons(b, rng, -0.024 * scale, (isSwoop ? -0.036 : -0.042) * scale, (isSwoop ? -0.012 : -0.068) * scale, scale, legPose, bodyPart);
  addSculptedLegAndTalons(b, rng,  0.024 * scale, (isSwoop ? -0.036 : -0.042) * scale, (isSwoop ? -0.012 : -0.068) * scale, scale, legPose, bodyPart);

  // C) GRACEFUL ANGLED WINGS — 100% SEALED SHINGLED PLUMAGE (ZERO COMB GAPS!)
  const wingSpan = 0.76;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.042 + s * wingSpan);
    // Pronounced smooth forward sweep to wrist (s=0.45), then sleek backward sweep to hand (10497, 10498, 10505!)
    const wristArch = Math.sin(Math.pow(clamp(s / 0.46, 0.0, 1.0), 0.82) * Math.PI * 0.5);
    const sweepBack = Math.pow(Math.max(0.0, (s - 0.42) / 0.58), 1.22);
    const z = (isSwoop ? 0.095 : 0.098) + wristArch * (isSwoop ? 0.120 : 0.108) - sweepBack * (isSwoop ? 0.27 : 0.23);
    const y = isSwoop
      ? (Math.sin(Math.pow(s, 0.70) * Math.PI * 0.85) * 0.24 - sweepBack * 0.07)
      : (wristArch * 0.070 - Math.pow(Math.max(0.0, s - 0.44), 1.15) * 0.105);
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? leftWingPart : rightWingPart;

    // C1. Solid Sculpted Wing Arm, Lesser/Median/Greater Coverts & Inner Core (0%..74% span)
    const armSteps = Math.round(90 * detailMul);
    const covChordSteps = Math.round(28 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.74;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.155, 0.088, smoothstepJS(0.0, 0.74, s));
      for (let ic = 0; ic <= covChordSteps; ++ic) {
        const c = ic / covChordSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.020 * (1.0 - s * 0.65);
        const thick = Math.sin(Math.pow(c, 0.55) * Math.PI) * 0.016 * (1.0 - s * 0.68);
        const wx = lx0 + (rng() - 0.5) * 0.0025;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0025;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let subTag = 0.28;
          let glyph = 3;

          if (surf > 0) {
            // UPPERWING: rich dark espresso coverts with golden-tawny scalloped rims + pale golden carpal bar
            const barDist = Math.abs((c - 0.56) + (s - 0.16) * 0.72);
            const onPalePanel = s > 0.06 && s < 0.56 && barDist < 0.16;
            const rowF = (c * 6.5) % 1.0;
            const colF = ((s * 22.0 + (Math.floor(c * 6.5) % 2) * 0.5) % 1.0);
            const rim = smoothstepJS(0.36, 0.68, Math.hypot((colF - 0.5) * 1.35, rowF - 0.18));
            if (onPalePanel) {
              const pFade = 1.0 - smoothstepJS(0.05, 0.16, barDist);
              col = mixCol([0.20, 0.12, 0.07], [0.88, 0.72, 0.44], clamp(0.45 + pFade * 0.45 + rim * 0.35, 0.0, 1.0));
              subTag = 0.44;
              glyph = 5;
            } else {
              const darkCov: Vec3 = s > 0.52 ? [0.09, 0.075, 0.065] : [0.15, 0.085, 0.048];
              col = mixCol(darkCov, [0.80, 0.48, 0.20], rim * (s > 0.56 ? 0.30 : 0.88));
              subTag = 0.42;
              glyph = rim > 0.45 ? 14 : 2;
            }
          } else {
            // UNDERWING (10497, 10498, 10499): Vivid fiery rufous coverts + BOLD JET-BLACK CARPAL COMMA PATCH!
            const inCarpal = smoothstepJS(0.37, 0.44, s) * (1.0 - smoothstepJS(0.65, 0.73, s)) * smoothstepJS(0.04, 0.18, c);
            const rearDarkBand = smoothstepJS(0.62, 0.88, c) * (1.0 - smoothstepJS(0.38, 0.46, s));
            const streak = smoothstepJS(0.52, 0.90, Math.sin(s * 56.0 + c * 14.0));
            const rufCov = mixCol([0.82, 0.33, 0.09], [0.13, 0.07, 0.04], streak * 0.60);
            col = mixCol(rufCov, [0.09, 0.065, 0.05], clamp(rearDarkBand * 0.78 + inCarpal * 0.98, 0.0, 1.0));
            subTag = inCarpal > 0.4 ? 0.16 : 0.30;
            glyph = inCarpal > 0.4 ? 0 : 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.016);
          b.push(
            wx * scale, wy * scale, wz * scale,
            side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
            r, g, bl,
            wPart, glyph, 0.0080 * scale, s, rng(), subTag
          );
        }
      }
    }

    // C2. 16 BROAD TIGHTLY SHINGLED SECONDARIES (S1..S16) — ZERO AIR GAPS, SMOOTH SCALLOPED TRAILING EDGE!
    //     Span 0.00..0.46 (0.35 m) / 16 = 0.022 m spacing vs 0.054 m feather width -> >55% roof-tile overlap!
    const numSec = 16;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.00, 0.46, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      // Slight vertical shingle stagger (0.8 mm) so each feather cleanly overlaps its neighbor!
      const root: Vec3 = [rx * scale, (ry + 0.002 - i * 0.0005) * scale, (rz - 0.060) * scale];
      const fLen = mix(0.205, 0.232, Math.sin(f * Math.PI * 0.82)) * scale;
      const fWid = 0.054 * scale; // Broad overlapping vane -> ZERO sky gaps between secondaries!
      const fanOut = side * mix(-0.06, 0.15, f);
      const dir: Vec3 = [fanOut, -0.035, -0.98];
      const widDir: Vec3 = [side * 0.98, 0.0, fanOut];
      const normUp: Vec3 = [0.0, 1.0, 0.03];

      addSculptedFeather(
        b, rng, root, dir, widDir, normUp,
        fLen, fWid, -0.004 * scale, 1.0,
        wPart, s, clamp(s + 0.06, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.075;
          const bar = smoothstepJS(0.42, 0.84, Math.sin(u * 34.0 + f * 2.5));
          const darkTip = smoothstepJS(0.74, 0.96, u);
          const paleMargin = smoothstepJS(0.93, 1.0, u);
          if (surf > 0) {
            let c: Vec3 = mixCol([0.14, 0.095, 0.065], [0.08, 0.065, 0.055], darkTip * 0.78);
            c = mixCol(c, [0.58, 0.42, 0.28], paleMargin * 0.55);
            if (onShaft) c = mixCol(c, [0.28, 0.21, 0.15], 0.55);
            return { col: c, sub: 0.30, glyph: 7 };
          } else {
            // Crisp barred silvery-buff under-secondaries with dark charcoal trailing edge (10497, 10498, 10500!)
            let c = mixCol([0.74, 0.68, 0.58], [0.20, 0.15, 0.12], bar * 0.66);
            c = mixCol(c, [0.14, 0.10, 0.085], darkTip * 0.80);
            c = mixCol(c, [0.78, 0.72, 0.62], paleMargin * 0.45);
            if (onShaft) c = [0.92, 0.88, 0.78];
            return { col: c, sub: 0.66, glyph: onShaft ? 12 : (bar > 0.5 ? 7 : 10) };
          }
        },
        Math.round(28 * detailMul), Math.round(11 * detailMul), scale, 0.0074
      );
    }

    // C3. 10 SCULPTED EMARGINATED PRIMARIES (P1..P10) — SEALED LUMINOUS WHITE WING WINDOWS + 6 SPLAYED JET-BLACK FINGERS!
    const numPrim = 10;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1);
      const s = mix(0.47, 0.76, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.002 - p * 0.0005) * scale, (rz - mix(0.054, 0.010, pf)) * scale];

      const isFinger = p >= 4; // Outer 6 primaries (P5..P10) narrow cleanly into splayed jet-black fingers!
      const fanAng = mix(-1.24, -0.05, Math.pow(pf, 0.86));
      const fLen = (isFinger
        ? mix(0.280, 0.318, Math.sin(clamp((pf - 0.35) / 0.65, 0.0, 1.0) * Math.PI * 0.82))
        : mix(0.232, 0.274, pf / 0.44)) * scale;
      // Broad 0.054 m base seals the white primary window 100% solid before emarginating into sleek fingers!
      const fWid = (isFinger ? 0.052 : 0.054) * scale;
      const emargAt = isFinger ? mix(0.56, 0.38, (p - 4) / 5.0) : 1.0;
      const curlUp = isFinger ? (0.044 + (p - 4) * 0.010) * scale : 0.006 * scale;

      const dir: Vec3 = [side * Math.cos(fanAng), 0.04 * pf, Math.sin(fanAng)];
      const widDir: Vec3 = [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)];
      const normUp: Vec3 = [0.0, 1.0, 0.0];

      addSculptedFeather(
        b, rng, root, dir, widDir, normUp,
        fLen, fWid, curlUp, emargAt,
        wPart, s, clamp(s + 0.28, 0.0, 1.0),
        (u, v, surf) => {
          const onShaft = Math.abs(v) < 0.075;
          const blackStart = isFinger ? (emargAt - 0.02) : 0.66;
          const blackMask = smoothstepJS(blackStart, blackStart + 0.07, u);
          const bar = smoothstepJS(0.50, 0.88, Math.sin(u * 38.0 + p * 2.1));

          if (surf > 0) {
            const upperBase: Vec3 = isFinger ? [0.15, 0.12, 0.10] : [0.20, 0.14, 0.10];
            let c = mixCol(upperBase, [0.045, 0.042, 0.048], blackMask * 0.94);
            if (onShaft && u < blackStart) c = mixCol(c, [0.46, 0.38, 0.28], 0.45);
            return { col: c, sub: blackMask > 0.5 ? 0.16 : 0.32, glyph: blackMask > 0.5 ? 0 : 7 };
          } else {
            // Iconic luminous creamy-white wing windows -> crisp jet-black finger tips (10497, 10498, 10499!)
            const barAmt = (isFinger ? 0.16 : 0.34) * bar * smoothstepJS(0.14, 0.48, u) * (v < 0 ? 1.0 : 0.42);
            let c = mixCol([0.97, 0.94, 0.85], [0.38, 0.30, 0.24], barAmt);
            c = mixCol(c, [0.045, 0.042, 0.048], blackMask);
            if (onShaft && blackMask < 0.5) c = [0.99, 0.97, 0.92];
            return {
              col: c,
              sub: blackMask > 0.5 ? 0.15 : 0.80,
              glyph: blackMask > 0.5 ? 0 : (barAmt > 0.20 ? 13 : 10),
            };
          }
        },
        Math.round(32 * detailMul), Math.round(11 * detailMul), scale, 0.0072
      );
    }
  }

  // D) 12-FEATHER DEEPLY V-FORKED FIERY RUFOUS TAIL (Broad Overlapping Rectrices, 46% V-Notch!)
  const numRect = 12;
  const spreadMul = isSwoop ? 0.54 : 0.40;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const tailLen = mix(0.148, 0.276, Math.pow(absU, 1.18)) * scale;
    const spreadAng = u * spreadMul;
    const root: Vec3 = [u * 0.016 * scale, (-0.008 - absU * 0.001) * scale, -0.135 * scale];
    const dir: Vec3 = [Math.sin(spreadAng), isSwoop ? -0.15 : -0.02, -Math.cos(spreadAng)];
    const widDir: Vec3 = [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)];
    const normUp: Vec3 = [0.0, 1.0, isSwoop ? -0.15 : -0.02];

    addSculptedFeather(
      b, rng, root, dir, widDir, normUp,
      tailLen, 0.046 * scale, 0.005 * scale, 1.0,
      tailPart, 0.0, 1.0,
      (t, v, surf) => {
        const onShaft = Math.abs(v) < 0.075;
        const bar = smoothstepJS(0.54, 0.90, Math.sin(t * (24.0 + absU * 6.0)));
        const outerEdgeDark = (absU > 0.78 && (u * v > 0.22)) ? 0.58 : 0.0;
        const subTerm = smoothstepJS(0.84, 0.94, t) * (1.0 - smoothstepJS(0.95, 1.0, t));
        const paleTip = smoothstepJS(0.94, 1.0, t);

        if (surf > 0) {
          let c: Vec3 = [0.87, 0.39, 0.12];
          c = mixCol(c, [0.20, 0.10, 0.055], clamp(bar * 0.34 + subTerm * 0.54 + outerEdgeDark * 0.55, 0.0, 1.0));
          c = mixCol(c, [0.95, 0.85, 0.68], paleTip * 0.55);
          if (onShaft) c = mixCol(c, [0.97, 0.70, 0.40], 0.45);
          return { col: c, sub: 0.74, glyph: 5 };
        } else {
          let c: Vec3 = [0.94, 0.74, 0.50];
          c = mixCol(c, [0.32, 0.20, 0.13], clamp(bar * 0.30 + subTerm * 0.50 + outerEdgeDark * 0.65, 0.0, 1.0));
          c = mixCol(c, [0.98, 0.92, 0.82], paleTip * 0.60);
          if (onShaft) c = [0.99, 0.93, 0.84];
          return { col: c, sub: 0.80, glyph: onShaft ? 12 : 10 };
        }
      },
      Math.round(32 * detailMul), Math.round(9 * detailMul), scale, 0.0070
    );
  }
}

// -----------------------------------------------------------------------------
// 5. COMPLETE REBUILD: ULTRA-HYPER-REALISTIC PERCHED RED KITE (MATCHING 10503.jpg!)
//    Proud muscular hawk posture, unified shingled teardrop scalloped wings/mantle,
//    tapered crossed jet-black primary tips, fiery forked tail, fluffy thighs & short yellow feet!
// -----------------------------------------------------------------------------
export function appendRedKitePerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x7a2c913b);

  // Regal 39-degree proud perched hawk posture (directly matching 10503.jpg!)
  const bodyPitch = 0.68;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const toWorld = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (0.185 + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // A0) Solid Opaque Inner Core (zero sky-bleed at any zoom!)
  for (let is = 1; is < 28; ++is) {
    const s = is / 28;
    const az = mix(-0.165, 0.205, s);
    const neckT = smoothstepJS(0.66, 1.0, s);
    const env = Math.sin(Math.pow(s, 0.78) * Math.PI);
    const rx = mix(0.022, 0.078, Math.pow(env, 0.62)) * (1.0 - neckT * 0.42);
    const ry = mix(0.020, 0.076, Math.pow(env, 0.62)) * (1.0 - neckT * 0.38);
    const ayOff = neckT * 0.014;
    for (let ic = 0; ic < 22; ++ic) {
      const a = (ic / 22) * Math.PI * 2.0;
      const [px, py, pz] = toWorld(Math.cos(a) * rx, ayOff + Math.sin(a) * ry, az);
      const [nx, ny, nz] = toNorm(Math.cos(a), Math.sin(a), 0.0);
      const col: Vec3 = Math.sin(a) > 0 ? [0.14, 0.09, 0.05] : [0.42, 0.18, 0.07];
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.014 * scale, 0.0, 0.5, 0.15);
    }
  }

  // A1) Unified Sculptural Perched Body + Broad Proud Streaked Chest + Integrated Shingled Folded-Wing Mantle!
  //     (Single continuous ovoid hawk silhouette — ZERO floating plates or disconnected side ribbons!)
  const sSteps = 92;
  const cSteps = 64;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps; // 0 = rump/tail-root, 0.5 = deep chest/wings, 1.0 = thick dove-grey neck base
    const az = mix(-0.185, 0.215, s);
    const neckT = smoothstepJS(0.68, 1.0, s);
    const env = Math.sin(Math.pow(s, 0.78) * Math.PI);
    // Broad proud raptor chest & folded shoulders (wider on upper/mid body, tapering gracefully to rump & neck)
    const chestBulge = Math.sin(clamp((s - 0.18) / 0.68, 0.0, 1.0) * Math.PI) * 0.016;
    const rx = (mix(0.024, 0.088, Math.pow(env, 0.62)) + chestBulge * 0.55) * (1.0 - neckT * 0.44);
    const ryTop = (mix(0.022, 0.080, Math.pow(env, 0.64)) + chestBulge * 0.35) * (1.0 - neckT * 0.36);
    const ryBot = (mix(0.020, 0.086, Math.pow(env, 0.60)) + chestBulge) * (1.0 - neckT * 0.40);
    const ayOff = neckT * 0.016;

    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? ryTop : ryBot;

      // Subtle sculpted folded-wing shoulder & flank contour seamlessly hugging the body!
      const wingMask = smoothstepJS(-0.32, 0.05, sa) * smoothstepJS(0.10, 0.25, s) * (1.0 - smoothstepJS(0.76, 0.90, s));
      const wingLift = wingMask * (0.0085 * Math.pow(Math.abs(ca), 0.7) + 0.004 * Math.max(0.0, sa));
      const ax = ca * (rx + wingLift);
      const ay = ayOff + sa * (ry + wingLift * 0.65);

      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(rx, 0.01), sa / Math.max(ry, 0.01), (s - 0.5) * 0.28);

      let col: Vec3;
      let sub = 0.26;
      let glyph = 12;

      if (wingMask > 0.35) {
        // ICONIC SCALLOPED TEARDROP FEATHER ARMOR across folded wings & mantle (exact 10503.jpg pattern!)
        // Tiered shingled rows stepping cleanly from shoulder (s=0.80) down to folded tertials (s=0.12)
        const wingU = clamp((0.82 - s) / 0.70, 0.0, 1.0); // 0 = shoulder, 1 = rear tertial edge
        const wingV = Math.atan2(Math.abs(ca), Math.max(-0.4, sa)); // 0 = dorsal spine, ~1.8 = lower flank wing margin
        const rows = 8.5;
        const rIdx = Math.floor(wingU * rows);
        const fU = (wingU * rows) % 1.0; // 0 = covered base, 1 = exposed rounded teardrop tip
        const fCols = mix(5.5, 4.2, wingU);
        const fV = (((wingV * fCols + (rIdx % 2) * 0.5) % 1.0) + 1.0) % 1.0 - 0.5;
        // True pointed-oval teardrop feather contour!
        const teardrop = Math.hypot(fV * 1.85, (fU - 0.30) * 1.18);
        const paleRim = smoothstepJS(0.46, 0.72, teardrop) * smoothstepJS(0.12, 0.40, fU);
        const darkCore = 1.0 - paleRim;
        // Brighter pale-cream-buff scalloped panel on lower wing coverts (just like 10503.jpg!)
        const lowerPanel = smoothstepJS(0.55, 1.25, wingV) * (1.0 - smoothstepJS(0.58, 0.85, wingU));
        const darkCenter: Vec3 = [0.14, 0.085, 0.05];
        const goldenRim: Vec3 = mixCol([0.78, 0.56, 0.30], [0.94, 0.84, 0.64], lowerPanel * 0.78);
        // Subtle fine dark central shaft line inside each feather
        const shaftLine = (1.0 - smoothstepJS(0.04, 0.14, Math.abs(fV))) * (1.0 - paleRim * 0.5);
        col = mixCol(darkCenter, goldenRim, paleRim * 0.94);
        col = mixCol(col, [0.08, 0.05, 0.03], shaftLine * 0.45);
        // Slight warm brown sheen on dark centers
        col = mixCol(col, [0.24, 0.14, 0.08], darkCore * 0.22);
        sub = 0.44;
        glyph = paleRim > 0.45 ? 14 : 3;
      } else {
        // Broad proud fiery rufous-chestnut breast & belly with bold vertical charcoal feather streaks
        const fCol = (ca * 11.0 + Math.sin(s * 14.0) * 0.2);
        const fV = Math.abs((((fCol % 1.0) + 1.0) % 1.0) - 0.5) * 2.0;
        const shaft = 1.0 - smoothstepJS(0.07, 0.30, fV);
        const isLowerBelly = s < 0.24;
        const ruf: Vec3 = isLowerBelly ? [0.84, 0.46, 0.18] : [0.78, 0.34, 0.11];
        col = mixCol(ruf, [0.11, 0.06, 0.035], shaft * (isLowerBelly ? 0.18 : 0.82));
        glyph = shaft > 0.4 ? 7 : 12;
      }

      // Smooth streaked pale silver-grey neck hackles rising seamlessly into the head (10503.jpg!)
      const collar = smoothstepJS(0.72, 0.98, s);
      if (collar > 0.01) {
        const ns = smoothstepJS(0.52, 0.88, Math.sin(a * 24.0 + s * 6.0));
        const neckCol = mixCol([0.88, 0.88, 0.89], [0.22, 0.16, 0.13], ns * 0.56);
        col = mixCol(col, neckCol, collar * 0.92);
      }

      const [r, g, bl] = jitterCol(col, rng, 0.016);
      const rigP = s > 0.80 ? smoothstepJS(0.80, 0.96, s) * 0.15 : 0.0;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0076 * scale, rigP, rng(), sub);
    }
  }

  // B) Sleek Tapered Crossed Jet-Black Primary Wingtips (4 slender curved blades per wing — NO boxy block!)
  for (const side of [-1, 1]) {
    for (let p = 0; p < 4; ++p) {
      const pf = p / 3;
      const [rx, ry, rz] = toWorld(side * mix(0.052, 0.032, pf), mix(0.016, 0.032, pf), mix(-0.10, -0.15, pf));
      // Converge smoothly across the upper rump & slightly cross over the tail (10503.jpg!)
      const [dx, dy, dz] = toNorm(-side * mix(0.26, 0.18, pf), -0.04 + pf * 0.03, -0.96);
      const [wx, wy, wz] = toNorm(side * 0.94, 0.20, -0.22);
      const [nx, ny, nz] = toNorm(side * 0.25, 0.94, 0.15);
      const pLen = mix(0.185, 0.235, pf) * scale;
      addSculptedFeather(
        b, rng, [rx, ry, rz], [dx, dy, dz], [wx, wy, wz], [nx, ny, nz],
        pLen, 0.024 * scale, 0.008 * scale, 0.45,
        0, 0.0, 0.0,
        (u, _v, _surf) => {
          const c: Vec3 = mixCol([0.14, 0.11, 0.09], [0.055, 0.052, 0.058], smoothstepJS(0.15, 0.55, u));
          return { col: c, sub: 0.22, glyph: 0 };
        },
        24, 6, scale, 0.0060
      );
    }
  }

  // C) Broad Rich Fiery-Orange Deeply V-Forked Tail Sweeping Gracefully Down & Back (10503.jpg!)
  const numRect = 10;
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.205, 0.305, Math.pow(absU, 1.25)) * scale;
    const [rx, ry, rz] = toWorld(u * 0.018, -0.010, -0.155);
    const [dx, dy, dz] = toNorm(u * 0.12, -0.06, -0.99);
    const [wx, wy, wz] = toNorm(1.0, 0.0, u * 0.12);
    const [nx, ny, nz] = toNorm(0.0, 1.0, -0.06);
    addSculptedFeather(
      b, rng, [rx, ry, rz], [dx, dy, dz], [wx, wy, wz], [nx, ny, nz],
      len, 0.036 * scale, 0.0, 1.0, 0, 0.0, 0.0,
      (t, v, surf) => {
        const bar = smoothstepJS(0.54, 0.90, Math.sin(t * 24.0));
        const paleTip = smoothstepJS(0.92, 1.0, t);
        const subTerm = smoothstepJS(0.84, 0.92, t) * (1.0 - paleTip);
        let c: Vec3 = surf > 0 ? [0.88, 0.40, 0.13] : [0.93, 0.68, 0.42];
        c = mixCol(c, [0.20, 0.11, 0.06], clamp(bar * 0.32 + subTerm * 0.48, 0.0, 1.0));
        c = mixCol(c, [0.96, 0.88, 0.74], paleTip * 0.68);
        if (Math.abs(v) < 0.08) c = mixCol(c, [0.98, 0.76, 0.48], 0.40);
        return { col: c, sub: 0.70, glyph: 5 };
      },
      30, 8, scale, 0.0064
    );
  }

  // D) Regal Alert Turned Dove-Grey Head + Fluffy Cinnamon Thighs & Short Strong Gripping Yellow Feet!
  const [hx, hy, hz] = toWorld(0.0, 0.022, 0.228);
  addSculptedRedKiteHead(b, rng, hx, hy, hz, scale * 1.04, 0.46, 0.02, 0, 0.15);
  // Positioned naturally right beneath the center of gravity (compact crouched hawk stance — ZERO stilt legs!)
  addSculptedLegAndTalons(b, rng, -0.038 * scale, 0.132 * scale, 0.015 * scale, scale, 'perch', 0);
  addSculptedLegAndTalons(b, rng,  0.038 * scale, 0.132 * scale, 0.015 * scale, scale, 'perch', 0);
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
    // 'pair': Two Red Kites soaring cleanly in opposing thermal arcs (zero collision!)
    appendRedKiteAirborne(b, seed, 0.90, 'soar', 0, 0.82);
    appendRedKiteAirborne(b, seed + 137, 0.90, 'soar', 4, 0.82);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (ZOOM-PROPORTIONAL OVERLAPPING CIRCULAR MICRO-ASCII SPLATS)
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
    float breath = sin(uTime * 2.1) * 0.0022;
    pos.y += breath * smoothstep(0.08, 0.30, pos.y);
    if (rig > 0.05) {
      float scanYaw = sin(uTime * 0.60) * 0.22;
      vec3 pivot = vec3(0.0, 0.34, 0.14);
      vec3 hp = pos - pivot;
      hp = rotY(hp, scanYaw);
      N = rotY(N, scanYaw);
      pos = hp + pivot;
    }
  } else if (part < 3.5) {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.042;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float wristBend = max(0.0, rig - 0.44);
      float flapAng = side * (uWingFlap * (0.68 + 0.55 * rig) + uWingDihed * (1.0 - wristBend * 1.25));
      float tipFlutter = sin(uTime * 10.5 + animSeed * 19.0) * 0.006 * wristBend * (0.35 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += tipFlutter + wristBend * wristBend * uWingFlap * 0.10;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.008, -0.135);
      tp = rotX(tp, uTailPitch);
      tp = rotZ(tp, uTailTwist * (0.35 + 0.65 * rig));
      N = rotZ(rotX(N, uTailPitch), uTailTwist);
      pos = tp + vec3(0.0, -0.008, -0.135);
    } else if (rig > 0.05) {
      float scanYaw = sin(uTime * 0.78) * 0.14;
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
    float pFlap = sin(uTime * 3.8 + 1.4) * 0.11 * max(0.0, sin(uTime * 0.4 + 2.0));
    if (abs(pos.x) > 0.048) {
      float side = (pos.x < 0.0) ? -1.0 : 1.0;
      float span = clamp((abs(pos.x) - 0.042) / 0.76, 0.0, 1.0);
      vec3 lp = pos - vec3(side * 0.042, 0.0, 0.0);
      lp = rotZ(lp, side * (pFlap * (0.6 + 0.5 * span) + 0.06));
      pos = lp + vec3(side * 0.042, 0.0, 0.0);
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
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isTranslucent = smoothstep(0.54, 0.68, subTag) * (1.0 - smoothstep(0.84, 0.88, subTag));
  float rim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.45);

  float spec = (isGloss * 1.05 + uWet * 0.16) * pow(max(dot(N, H), 0.0), mix(40.0, 96.0, isGloss));
  float sss = isTranslucent * (0.30 * rim + 0.76 * backLight) * max(L.y + 0.35, 0.0);

  // Rich natural contrast (deep velvety shadows + warm crisp sunlit plumage, zero washed-out grey haze!)
  vec3 hemi = mix(vec3(0.08, 0.085, 0.07), uSkyCol * 0.52 + vec3(0.08, 0.095, 0.11), N.y * 0.5 + 0.5) * 0.62;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.97, 0.92) * spec * uSunCol
           + albedo * vec3(1.18, 0.95, 0.72) * sss * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.05);
  // Scales proportionally up to 24 px on macro zoom so feathers stay 100% solid with ZERO sky-bleed gaps!
  float ptSize = clamp((baseSize * uProjScale) / dist, 1.8, 24.0);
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
  float r2 = dot(c, c);
  if (r2 > 0.242) discard;

  if (vPointSize >= 2.5) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.04, 0.96)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.04, 0.96);
    float ink = texture(uAtlas, vec2(u, v)).r;
    float edgeShade = 1.0 - smoothstep(0.14, 0.242, r2) * 0.07;
    vec3 col = mix(vColor * 0.92, min(vColor * 1.08 + vec3(0.008), vec3(1.0)), smoothstep(0.24, 0.74, ink));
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.34, 5.5);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.34, 5.5);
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
      this.camYaw = 1.42; this.camPitch = 0.06; this.camDist = this.state.view === 'perched' ? 0.86 : 1.22;
      this.camTarget = [0.0, this.state.view === 'perched' ? 0.17 : 0.0, 0.0];
    } else if (c === 'portrait') {
      this.camYaw = 0.56; this.camPitch = 0.05; this.camDist = 0.46;
      this.camTarget = this.state.view === 'perched' ? [0.02, 0.34, 0.14] : [0.0, 0.01, 0.18];
    } else {
      if (this.state.view === 'perched') {
        this.camYaw = 1.18; this.camPitch = 0.12; this.camDist = 0.88;
        this.camTarget = [0.0, 0.16, -0.02];
      } else if (this.state.view === 'pair') {
        this.camYaw = 0.24; this.camPitch = -0.72; this.camDist = 2.45;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (this.state.view === 'swooping') {
        this.camYaw = 0.74; this.camPitch = 0.06; this.camDist = 1.36;
        this.camTarget = [0.0, 0.02, 0.0];
      } else {
        this.camYaw = 0.60; this.camPitch = -0.34; this.camDist = 1.52;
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
    const fovY = 42 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.04, 50.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    let flyOffset: Vec3 = [0.0, 0.0, 0.0];
    let flyYaw = 0.0, flyPitch = 0.0, flyBank = 0.0;
    let pairOffset: Vec3 = [-0.28, -0.58, -0.52];
    let pairYaw = 2.65, pairPitch = 0.06, pairBank = -0.36;
    let wingFlap = 0.0, wingDihed = 0.05, tailTwist = 0.0, tailPitch = 0.0;

    if (this.state.view === 'pair') {
      flyOffset = [0.24, 0.48 + Math.sin(elapsed * 0.9) * 0.05, 0.34];
      flyYaw = -0.22 + Math.sin(elapsed * 0.42) * 0.16;
      flyBank = 0.34 + Math.sin(elapsed * 0.65) * 0.12;
      flyPitch = -0.04;
      tailTwist = flyBank * 1.10;
      pairOffset = [-0.26, -0.52 + Math.cos(elapsed * 0.85) * 0.05, -0.38];
      pairYaw = 2.68 + Math.cos(elapsed * 0.42) * 0.16;
      pairBank = -0.38 + Math.cos(elapsed * 0.65) * 0.12;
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
