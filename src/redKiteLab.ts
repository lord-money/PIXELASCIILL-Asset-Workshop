// PIXELASCIILL Asset Workshop — 1. Sky & Canopy (Airborne & Perching Life) — 1. Red Kite (Milvus milvus) & Tree-Fork Stick Eyrie (Home)
// 100% Pure 3D ASCII · Exact 1:1 Engine-Parity Format (RED_KITE_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (meters, local model space)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Body, Head, Neck, Breast, Mantle, Legs, Yellow Talons, Hooked Beak, Cere & Eyes
//                             1 = Left Wing (articulated shoulder/wrist gull-wing dihedral + flap + splayed primaries)
//                             2 = Right Wing (mirrored articulated wing)
//                             3 = Deeply V-Forked Rufous Tail (articulated pitch + signature Red Kite rudder twist!)
//                             4 = Eyrie Home (mossy lichen-draped oak fork + 120+ interwoven deadwood sticks + wool cup + oak leaves)
//                             5 = Downy Chicks & Feathered Fledglings in/on the Eyrie
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.35 = matte feathers / oak bark / deadwood sticks
//                           0.35..0.55 = scalloped dorsal coverts / mossy bark / oak foliage (season-reactive on partKind=4)
//                           0.55..0.78 = backlit translucent pale wing windows & fiery forked tail rectrices
//                           0.78..0.90 = soft creamy nest wool & fluffy downy chick plumage
//                           0.90..1.00 = glossy lemon-yellow iris, jet-black pupil, yellow cere & curved black beak/talons

export type RedKiteView = 'habitat' | 'soaring' | 'eyrie_chicks' | 'fledglings';
export type RedKiteFlightMode = 'thermal' | 'bank_rudder' | 'flap' | 'inspect';
export type RedKiteWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type RedKiteTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type RedKiteCamPreset = 'hero' | 'underside' | 'dorsal' | 'nest_macro' | 'portrait';
export type RedKiteAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedKiteLabState {
  seed: number;
  view: RedKiteView;
  flightMode: RedKiteFlightMode;
  seasonPhase: number;
  autoCycle: boolean;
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

function jitterColor(
  base: [number, number, number],
  rng: () => number,
  amp = 0.055
): [number, number, number] {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(base[0] + d + (rng() - 0.5) * amp * 0.4, 0.0, 1.0),
    clamp(base[1] + d + (rng() - 0.5) * amp * 0.4, 0.0, 1.0),
    clamp(base[2] + d + (rng() - 0.5) * amp * 0.4, 0.0, 1.0),
  ];
}

// -----------------------------------------------------------------------------
// SHARED ANATOMICAL HELPERS (1:1 PORTABLE TO C++17 living_red_kite.hpp)
// -----------------------------------------------------------------------------

// Pale silvery-grey streaked Red Kite head, piercing lemon-yellow iris, yellow cere & hooked dark raptor bill
function addRedKiteHead(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  yawRad: number,
  pitchRad: number,
  isJuvenile: boolean,
  partKind = 0,
  animSeed = 0.25
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);

  const xf = (lx: number, ly: number, lz: number): [number, number, number] => {
    // Pitch around X, then yaw around Y
    const py = ly * cp - lz * sp;
    const pz = ly * sp + lz * cp;
    const rx = lx * cy + pz * sy;
    const rz = -lx * sy + pz * cy;
    return [hx + rx * scale, hy + py * scale, hz + rz * scale];
  };
  const xfn = (nx: number, ny: number, nz: number): [number, number, number] => {
    const py = ny * cp - nz * sp;
    const pz = ny * sp + nz * cp;
    return [nx * cy + pz * sy, py, -nx * sy + pz * cy];
  };

  // Cranium & cheeks (streamlined raptor skull, pale silvery-grey with fine dark longitudinal streaks)
  const skullPts = 520;
  for (let i = 0; i < skullPts; ++i) {
    const u = rng() * Math.PI * 2.0;
    const v = Math.acos(2.0 * rng() - 1.0);
    const sx = Math.sin(v) * Math.cos(u);
    const syv = Math.cos(v);
    const sz = Math.sin(v) * Math.sin(u);

    // Taper smoothly toward beak (+z) and nape (-z)
    const rx = 0.044 * (sz > 0 ? (1.0 - sz * 0.36) : (1.0 + Math.abs(sz) * 0.08));
    const ry = 0.040 * (sz > 0 ? (1.0 - sz * 0.24) : 1.0);
    const rz = 0.062;
    const lx = sx * rx;
    const ly = syv * ry + (sz < -0.1 ? -0.004 : 0.0);
    const lz = sz * rz;

    const streak = Math.sin(u * 14.0 + vnoise3(lx * 60, ly * 60, lz * 60) * 3.5);
    const darkStreak = smoothstepJS(0.55, 0.92, streak) * (sz < 0.45 ? 1.0 : 0.35);

    // Adult: pale silvery-white head; Juvenile: warmer buff-rufous crown
    const baseHead: [number, number, number] = isJuvenile
      ? [0.76, 0.64, 0.48]
      : [0.80, 0.81, 0.82];
    const streakCol: [number, number, number] = isJuvenile
      ? [0.34, 0.20, 0.11]
      : [0.22, 0.19, 0.17];

    // Warm rufous-streaked throat/nape transition at back of head
    const napeMix = smoothstepJS(-0.15, -0.75, sz);
    const r0 = mix(mix(baseHead[0], streakCol[0], darkStreak * 0.72), 0.58, napeMix * 0.55);
    const g0 = mix(mix(baseHead[1], streakCol[1], darkStreak * 0.72), 0.34, napeMix * 0.55);
    const b0 = mix(mix(baseHead[2], streakCol[2], darkStreak * 0.72), 0.18, napeMix * 0.55);
    const [r, g, bl] = jitterColor([r0, g0, b0], rng, 0.04);

    const [px, py, pz] = xf(lx, ly, lz);
    const [nx, ny, nz] = xfn(sx / rx, syv / ry, sz / rz);
    const glyph = darkStreak > 0.4 ? 11 : (rng() < 0.5 ? 12 : 13);
    b.push(px, py, pz, nx, ny, nz, r, g, bl, partKind, glyph, 0.0115 * scale, 0.15, animSeed, 0.22);
  }

  // Supraorbital brow ridge (fierce raptor overhang above each eye)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; ++i) {
      const t = i / 25;
      const lx = side * (0.032 + Math.sin(t * Math.PI) * 0.008);
      const ly = 0.016 + Math.sin(t * Math.PI) * 0.004;
      const lz = 0.010 + t * 0.034;
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(side * 0.7, 0.7, 0.15);
      const col: [number, number, number] = isJuvenile ? [0.68, 0.56, 0.42] : [0.78, 0.79, 0.80];
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 14, 0.009 * scale, 0.15, animSeed, 0.22);
    }
  }

  // Piercing Pale Lemon-Yellow Eyes (dark brown in juvenile) with jet-black pupil & dark orbital ring
  for (const side of [-1, 1]) {
    const ex = side * 0.033;
    const ey = 0.006;
    const ez = 0.028;
    for (let i = 0; i < 42; ++i) {
      const ang = (i / 42) * Math.PI * 2.0;
      const rad = i < 12 ? 0.0032 : (i < 30 ? 0.0074 : 0.0102);
      const dy = Math.sin(ang) * rad;
      const dz = Math.cos(ang) * rad;
      const dx = side * (rad < 0.008 ? 0.0032 : 0.0012);
      const [px, py, pz] = xf(ex + dx, ey + dy, ez + dz);
      const [nx, ny, nz] = xfn(side * 0.92, dy * 35.0, dz * 35.0 + 0.25);
      let col: [number, number, number];
      let sub = 0.96;
      if (i < 12) {
        col = [0.03, 0.03, 0.04]; // Jet-black pupil
      } else if (i < 30) {
        col = isJuvenile ? [0.24, 0.16, 0.09] : [0.95, 0.90, 0.42]; // Vivid pale yellow iris (adult)
      } else {
        col = [0.09, 0.08, 0.07]; // Crisp dark orbital ring
        sub = 0.25;
      }
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0068 * scale, 0.15, animSeed, sub);
    }
  }

  // Bright Yellow Cere (fleshy base of beak) + Sharply Hooked Slate-Black Raptor Beak
  const beakSteps = 16;
  for (let s = 0; s <= beakSteps; ++s) {
    const t = s / beakSteps;
    const isCere = t < 0.34;
    const zPos = 0.056 + t * 0.046;
    const hookDrop = Math.pow(Math.max(0.0, t - 0.30), 2.15) * 0.068;
    const yCenter = 0.002 - hookDrop;
    const halfW = (1.0 - t * 0.86) * 0.014;
    const halfH = (1.0 - t * 0.80) * 0.015;
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.55)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const lx = Math.cos(a) * halfW;
      const ly = yCenter + Math.sin(a) * halfH;
      const [px, py, pz] = xf(lx, ly, zPos);
      const [nx, ny, nz] = xfn(Math.cos(a), Math.sin(a), 0.35);
      const col: [number, number, number] = isCere
        ? [0.96, 0.78, 0.14] // Vivid golden-yellow cere
        : [mix(0.20, 0.07, t), mix(0.20, 0.07, t), mix(0.22, 0.08, t)]; // Dark slate-black hooked bill
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, isCere ? 1 : 0, 0.0072 * scale, 0.15, animSeed, 0.94);
    }
  }
}

// Strong bright-yellow raptor legs & 4 curved black-tipped talons
function addTalonFoot(
  b: PointCloudBuilder,
  rng: () => number,
  fx: number, fy: number, fz: number,
  scale: number,
  tucked: boolean,
  partKind = 0,
  animSeed = 0.5
): void {
  const yellow: [number, number, number] = [0.92, 0.74, 0.14];
  const clawCol: [number, number, number] = [0.06, 0.06, 0.07];
  // Tarsus (scaled yellow lower leg)
  const legLen = tucked ? 0.045 : 0.095;
  for (let i = 0; i < 18; ++i) {
    const t = i / 17;
    const ly = fy - (tucked ? t * 0.015 : t * legLen) * scale;
    const lz = fz + (tucked ? -t * legLen : t * 0.018) * scale;
    for (let k = 0; k < 5; ++k) {
      const a = (k / 5) * Math.PI * 2.0;
      const r = 0.0095 * scale;
      const [cr, cg, cb] = jitterColor(yellow, rng, 0.04);
      b.push(fx + Math.cos(a) * r, ly, lz + Math.sin(a) * r,
             Math.cos(a), 0.2, Math.sin(a), cr, cg, cb, partKind, 1, 0.008 * scale, 0.0, animSeed, 0.92);
    }
  }
  const baseY = fy - (tucked ? 0.015 : legLen) * scale;
  const baseZ = fz + (tucked ? -legLen : 0.018) * scale;
  const toeDirs: [number, number, number][] = tucked
    ? [[0.35, -0.5, -0.8], [-0.35, -0.5, -0.8], [0.0, -0.7, -0.7], [0.0, -0.4, 0.9]]
    : [[0.55, -0.25, 0.80], [0.0, -0.20, 0.98], [-0.55, -0.25, 0.80], [0.0, -0.35, -0.94]];
  for (const [dx, dy, dz] of toeDirs) {
    for (let s = 0; s <= 7; ++s) {
      const t = s / 7;
      const curl = t * t * (tucked ? 0.022 : 0.028);
      const px = fx + dx * t * 0.046 * scale;
      const py = baseY + (dy * t * 0.036 - curl) * scale;
      const pz = baseZ + dz * t * 0.046 * scale;
      const isClaw = t > 0.68;
      const col = isClaw ? clawCol : yellow;
      b.push(px, py, pz, dx, dy + 0.4, dz, col[0], col[1], col[2], partKind, 0, (isClaw ? 0.0065 : 0.0075) * scale, 0.0, animSeed, 0.94);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. ULTRA-HYPER-REALISTIC SOARING / BANKING ADULT RED KITE (Milvus milvus)
//    Matches 10483.jpg, 10484.jpg, 10485.jpg, 10486.jpg, 10487.jpg
// -----------------------------------------------------------------------------
export function appendRedKiteFlying(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x3b71a29d);

  // A) Aerodynamic Fusiform Torso (Rufous-Chestnut Streaked Breast & Scalloped Dark-Brown Mantle)
  const bodyPts = 2100;
  for (let i = 0; i < bodyPts; ++i) {
    const u = rng() * Math.PI * 2.0;
    const zNorm = rng() * 2.0 - 1.0; // -1 = tail base, +1 = neck/chest front
    const env = Math.pow(Math.max(0.0, 1.0 - zNorm * zNorm), 0.56);
    const rx = (0.088 * env + 0.012) * (zNorm > 0.2 ? 0.90 : 1.0);
    const ry = (0.074 * env + 0.010) * (Math.sin(u) < 0 ? 1.12 : 0.92); // Deeper keeled breast
    const lx = Math.cos(u) * rx;
    const ly = Math.sin(u) * ry - 0.010 * (1.0 - Math.abs(zNorm));
    const lz = zNorm * 0.255;

    const isDorsal = Math.sin(u) > 0.08;
    const streak = Math.sin(u * 18.0 + zNorm * 9.0 + vnoise3(lx * 30, ly * 30, lz * 30) * 3.0);
    const darkLine = smoothstepJS(0.45, 0.88, streak);

    let baseCol: [number, number, number];
    let subTag = 0.20;
    if (isDorsal) {
      // Scalloped dark chocolate-brown mantle feathers with warm tawny-buff pale edges (10487.jpg)
      const rowPhase = ((zNorm * 7.5 + 10.0) % 1.0);
      const colPhase = (((Math.cos(u) * 4.5 + (Math.floor(zNorm * 7.5) % 2) * 0.5) % 1.0) + 1.0) % 1.0;
      const edgeDist = Math.hypot((colPhase - 0.5) * 1.4, rowPhase - 0.15);
      const paleRim = smoothstepJS(0.42, 0.72, edgeDist);
      const darkCenter: [number, number, number] = [0.16, 0.10, 0.06];
      const tawnyRim: [number, number, number]   = [0.72, 0.44, 0.21];
      baseCol = [
        mix(darkCenter[0], tawnyRim[0], paleRim * 0.88),
        mix(darkCenter[1], tawnyRim[1], paleRim * 0.88),
        mix(darkCenter[2], tawnyRim[2], paleRim * 0.88),
      ];
      subTag = 0.42;
    } else {
      // Rich fiery rufous-chestnut breast & belly with bold charcoal streaks (10483, 10484.jpg)
      const rufous: [number, number, number] = zNorm < -0.35
        ? [0.76, 0.36, 0.13] // Brighter unstreaked rufous undertail coverts
        : [0.64, 0.25, 0.09];
      const darkStreak: [number, number, number] = [0.12, 0.07, 0.04];
      const streakAmt = zNorm < -0.35 ? darkLine * 0.18 : darkLine * 0.78;
      baseCol = [
        mix(rufous[0], darkStreak[0], streakAmt),
        mix(rufous[1], darkStreak[1], streakAmt),
        mix(rufous[2], darkStreak[2], streakAmt),
      ];
    }

    // Pale grey neck collar transitioning into the head at zNorm > 0.72
    const neckMix = smoothstepJS(0.68, 0.98, zNorm);
    baseCol = [
      mix(baseCol[0], 0.74, neckMix * 0.65),
      mix(baseCol[1], 0.73, neckMix * 0.65),
      mix(baseCol[2], 0.72, neckMix * 0.65),
    ];

    const [r, g, bl] = jitterColor(baseCol, rng, 0.045);
    const glyph = isDorsal ? (rng() < 0.5 ? 2 : 3) : (darkLine > 0.5 ? 7 : 12);
    b.push(
      ox + lx * scale, oy + ly * scale, oz + lz * scale,
      lx / rx, ly / ry, zNorm * 0.35,
      r, g, bl,
      0, glyph, 0.0155 * scale, 0.0, rng(), subTag
    );
  }

  // B) Head (alert forward gaze, slight hunting scan down-pitch) & Tucked Yellow Talons
  addRedKiteHead(b, rng, ox, oy + 0.016 * scale, oz + 0.275 * scale, scale * 1.05, 0.0, 0.16, false, 0, 0.25);
  addTalonFoot(b, rng, ox - 0.030 * scale, oy - 0.062 * scale, oz - 0.105 * scale, scale, true, 0, 0.4);
  addTalonFoot(b, rng, ox + 0.030 * scale, oy - 0.062 * scale, oz - 0.105 * scale, scale, true, 0, 0.4);

  // C) Long Narrow Angled Wings (1.85 m full span -> 0.925 m per wing!)
  //    Signature Red Kite hallmarks from 10483, 10484, 10485, 10486, 10487:
  //    - Arched "M" gull-wing dihedral (inner rises, wrist bends forward & drops slightly, primary fingers curl UP)
  //    - Upperwing: scalloped rufous/chocolate coverts + pale buff diagonal carpal bar + dark brown-black flight feathers
  //    - Underwing: rich rufous coverts + HUGE CREAMY-WHITE PRIMARY "WING WINDOWS" with dark barring + 6 jet-black splayed fingers!
  const wingSpan = 0.925;
  for (const side of [-1, 1]) {
    const partKind = side < 0 ? 1 : 2;

    // C1. Continuous airfoil wing membrane (inner arm + hand up to s = 0.76, before splayed fingers)
    const spanSteps = 68;
    const chordSteps = 22;
    for (let is = 0; is <= spanSteps; ++is) {
      const s = is / spanSteps; // 0 = shoulder, 0.44 = wrist/carpal joint, 0.76 = primary split
      const sEff = s * 0.78;
      // Forward sweep to wrist (sEff=0.44), then sleek backward sweep to wingtip (iconic kite silhouette!)
      const leadZ = 0.14 + Math.sin(Math.min(sEff / 0.44, 1.0) * Math.PI * 0.5) * 0.115
                  - Math.max(0.0, sEff - 0.44) * 0.58;
      const chord = mix(0.285, 0.195, smoothstepJS(0.0, 0.78, sEff)) * (1.0 - Math.max(0.0, sEff - 0.65) * 1.15);
      // Iconic arched M-profile gull-wing dihedral (10485.jpg)
      const gullY = Math.sin(Math.min(sEff / 0.44, 1.0) * Math.PI * 0.5) * 0.088
                  - Math.max(0.0, sEff - 0.44) * 0.135;
      const wx = side * (0.068 + sEff * wingSpan);

      for (let ic = 0; ic <= chordSteps; ++ic) {
        const c = ic / chordSteps; // 0 = leading edge, 1 = trailing edge
        const camber = Math.sin(c * Math.PI) * 0.024 * (1.0 - sEff * 0.65);
        const thick = Math.sin(Math.pow(c, 0.65) * Math.PI) * 0.015 * (1.0 - sEff * 0.60);
        const wz = leadZ - c * chord;

        // Emit BOTH dorsal (top) and ventral (underside) surfaces for true 3D thickness & distinct top/bottom plumage!
        for (const surf of [1, -1]) {
          const jitterX = (rng() - 0.5) * 0.008;
          const jitterZ = (rng() - 0.5) * 0.008;
          const wy = gullY + camber + surf * thick * 0.5;
          const isDorsal = surf > 0;

          let col: [number, number, number];
          let subTag = 0.25;
          let glyph = 3;

          if (isDorsal) {
            // UPPERWING (10487.jpg):
            // - Leading coverts (c < 0.48): rich scalloped dark-brown feathers with tawny-buff edges
            // - Diagonal pale buff carpal bar running from (sEff=0.18, c=0.38) to (sEff=0.52, c=0.16)
            // - Secondaries & primaries (c >= 0.48): deep dark chocolate-black with pale tips
            const barDist = Math.abs((c - 0.38) + (sEff - 0.18) * 0.62);
            const onCarpalBar = sEff > 0.10 && sEff < 0.58 && barDist < 0.095;
            if (onCarpalBar) {
              const barFade = 1.0 - smoothstepJS(0.03, 0.095, barDist);
              col = [mix(0.56, 0.84, barFade), mix(0.36, 0.68, barFade), mix(0.18, 0.44, barFade)];
              subTag = 0.40;
              glyph = 5;
            } else if (c < 0.48) {
              // Scalloped covert rows
              const fRow = (c * 11.0) % 1.0;
              const fCol = ((sEff * 18.0 + (Math.floor(c * 11.0) % 2) * 0.5) % 1.0);
              const rim = smoothstepJS(0.40, 0.72, Math.hypot((fCol - 0.5) * 1.35, fRow - 0.18));
              const centerCol: [number, number, number] = [0.16, 0.095, 0.055];
              const rimCol: [number, number, number] = [0.74, 0.45, 0.20];
              col = [
                mix(centerCol[0], rimCol[0], rim * 0.85),
                mix(centerCol[1], rimCol[1], rim * 0.85),
                mix(centerCol[2], rimCol[2], rim * 0.85),
              ];
              subTag = 0.42;
              glyph = rim > 0.45 ? 14 : 2;
            } else {
              // Dark chocolate-black remiges (flight feathers) with fine feather shaft lines & pale trailing edge
              const shaft = Math.abs(Math.sin(sEff * 68.0));
              const darkRem: [number, number, number] = sEff > 0.50 ? [0.09, 0.08, 0.075] : [0.15, 0.11, 0.08];
              const paleTip = smoothstepJS(0.90, 1.0, c) * (1.0 - smoothstepJS(0.56, 0.72, sEff));
              col = [
                mix(darkRem[0] + shaft * 0.04, 0.64, paleTip * 0.55),
                mix(darkRem[1] + shaft * 0.03, 0.52, paleTip * 0.55),
                mix(darkRem[2] + shaft * 0.02, 0.38, paleTip * 0.55),
              ];
              subTag = 0.30;
              glyph = 7;
            }
          } else {
            // UNDERWING (10483.jpg, 10484.jpg, 10486.jpg):
            // - Inner leading coverts (c < 0.36): fiery rufous-chestnut with dark wrist comma patch!
            // - HUGE PALE CREAMY-WHITE PRIMARY "WING WINDOW" (sEff in 0.42..0.78, c in 0.14..0.88) with delicate dark barring!
            // - Inner secondaries (sEff < 0.44, c >= 0.36): warm dark barred grey-brown trailing band
            const inWindow = smoothstepJS(0.38, 0.48, sEff) * (1.0 - smoothstepJS(0.70, 0.79, sEff))
                           * smoothstepJS(0.10, 0.22, c) * (1.0 - smoothstepJS(0.84, 0.96, c));
            const carpalComma = smoothstepJS(0.36, 0.43, sEff) * (1.0 - smoothstepJS(0.46, 0.54, sEff))
                              * (1.0 - smoothstepJS(0.24, 0.36, c));
            const barWave = smoothstepJS(0.55, 0.88, Math.sin(c * 26.0 + sEff * 10.0));

            if (inWindow > 0.25) {
              // Iconic glowing creamy-white underwing primary patch!
              const whitePatch: [number, number, number] = [0.92, 0.89, 0.78];
              const barDark: [number, number, number]    = [0.30, 0.25, 0.20];
              const barAmt = barWave * (0.28 + 0.32 * smoothstepJS(0.60, 0.85, c));
              col = [
                mix(whitePatch[0], barDark[0], barAmt),
                mix(whitePatch[1], barDark[1], barAmt),
                mix(whitePatch[2], barDark[2], barAmt),
              ];
              subTag = 0.68; // Strong backlit translucent glow!
              glyph = barAmt > 0.3 ? 13 : 10;
            } else if (carpalComma > 0.3) {
              // Bold jet-black carpal wrist comma contrasting right against the white window
              col = [0.09, 0.07, 0.06];
              subTag = 0.20;
              glyph = 0;
            } else if (c < 0.38) {
              // Rich chestnut-rufous underwing coverts with dark streaks
              const rfStreak = smoothstepJS(0.55, 0.9, Math.sin(sEff * 34.0 + c * 16.0));
              col = [
                mix(0.64, 0.16, rfStreak * 0.65),
                mix(0.26, 0.09, rfStreak * 0.65),
                mix(0.10, 0.05, rfStreak * 0.65),
              ];
              subTag = 0.28;
              glyph = 2;
            } else {
              // Dark barred under-secondaries
              const secLight: [number, number, number] = [0.46, 0.38, 0.30];
              const secDark: [number, number, number]  = [0.14, 0.11, 0.09];
              const trailDark = smoothstepJS(0.72, 0.96, c);
              const dMix = clamp(barWave * 0.65 + trailDark * 0.60, 0.0, 1.0);
              col = [
                mix(secLight[0], secDark[0], dMix),
                mix(secLight[1], secDark[1], dMix),
                mix(secLight[2], secDark[2], dMix),
              ];
              subTag = 0.56; // Semi-translucent backlit flight feathers
              glyph = 7;
            }
          }

          const [r, g, bl] = jitterColor(col, rng, 0.032);
          const nx = side * -0.05;
          const ny = surf * 0.96;
          const nz = (0.3 - c) * 0.25;
          b.push(
            ox + (wx + jitterX) * scale,
            oy + wy * scale,
            oz + (wz + jitterZ) * scale,
            nx, ny, nz,
            r, g, bl,
            partKind, glyph, 0.0150 * scale, sEff, rng(), subTag
          );
        }
      }
    }

    // C2. Six Deeply Splayed, Upward-Curling Jet-Black Primary Finger Feathers (10483, 10484, 10486.jpg!)
    const numFingers = 6;
    for (let f = 0; f < numFingers; ++f) {
      const fFrac = f / (numFingers - 1); // 0 = outermost leading primary, 1 = innermost finger
      const rootS = 0.72 - fFrac * 0.05;
      const rootX = side * (0.068 + rootS * wingSpan);
      const rootZ = 0.14 + 0.115 - Math.max(0.0, rootS - 0.44) * 0.58 - fFrac * 0.125;
      const rootY = 0.088 - Math.max(0.0, rootS - 0.44) * 0.135;

      // Fan angles spread distinctly like open raptor fingers
      const fingerLen = (0.285 - Math.abs(fFrac - 0.35) * 0.085);
      const sweepAng = mix(-0.18, -0.78, fFrac); // Outermost points outward/forward, inner fans backward
      const dirX = side * Math.cos(sweepAng);
      const dirZ = Math.sin(sweepAng);

      const segs = 26;
      for (let k = 0; k <= segs; ++k) {
        const t = k / segs;
        // Aerodynamic upward tip curl under wingtip lift!
        const liftCurlY = Math.pow(t, 2.05) * (0.115 - fFrac * 0.025);
        const fx = rootX + dirX * t * fingerLen;
        const fy = rootY + liftCurlY;
        const fz = rootZ + dirZ * t * fingerLen;
        const featherW = (1.0 - t * 0.78) * 0.0135;

        // Pale base merging into unmistakable jet-black primary finger tip!
        const isBlackTip = t > 0.18;
        for (const wSide of [-1, 0, 1]) {
          const px = fx - dirZ * side * wSide * featherW * 0.55;
          const pz = fz + dirX * side * wSide * featherW * 0.55;
          const col: [number, number, number] = isBlackTip
            ? [0.06, 0.055, 0.06]
            : [0.82, 0.78, 0.66];
          const [r, g, bl] = jitterColor(col, rng, 0.02);
          const spanParam = clamp(rootS + t * 0.28, 0.0, 1.0);
          b.push(
            ox + px * scale, oy + fy * scale, oz + pz * scale,
            0.0, 0.92, -0.25,
            r, g, bl,
            partKind, isBlackTip ? 0 : 12, (0.0125 - t * 0.0035) * scale, spanParam, rng(), isBlackTip ? 0.18 : 0.62
          );
        }
      }
    }
  }

  // D) Iconic Deeply V-Forked Rufous-Red Tail (12 Overlapping Rectrices, 45% Deep V-Notch!)
  //    Matches 10483, 10484, 10486, 10487: outer feathers longest (~0.38m), central pair shortest (~0.21m)
  const rectrices = 12;
  for (let i = 0; i < rectrices; ++i) {
    const u = (i / (rectrices - 1)) * 2.0 - 1.0; // -1..+1 left to right
    const absU = Math.abs(u);
    const tailLen = mix(0.215, 0.395, Math.pow(absU, 1.15)); // Deep unmistakable V-fork!
    const spreadAng = u * 0.44; // Wide aerodynamic fan
    const segs = 28;
    for (let k = 0; k <= segs; ++k) {
      const t = k / segs;
      const dist = t * tailLen;
      const tx = Math.sin(spreadAng) * dist;
      const tz = -0.22 - Math.cos(spreadAng) * dist;
      const ty = -0.008 + Math.sin(t * Math.PI) * 0.008;
      const wHalf = mix(0.014, 0.024, Math.sin(t * Math.PI * 0.85));

      for (const surf of [1, -1]) {
        for (const wOff of [-0.7, 0.0, 0.7]) {
          const px = tx + Math.cos(spreadAng) * wOff * wHalf;
          const pz = tz + Math.sin(spreadAng) * wOff * wHalf;
          const py = ty + surf * 0.0035;

          const bar = smoothstepJS(0.55, 0.90, Math.sin(t * 28.0 + absU * 4.0));
          const darkSubTerm = smoothstepJS(0.84, 0.95, t) * (1.0 - smoothstepJS(0.95, 1.0, t));
          const paleTip = smoothstepJS(0.94, 1.0, t);

          let col: [number, number, number];
          if (surf > 0) {
            // Fiery rufous-orange dorsal tail (10487.jpg)
            col = [
              mix(0.80, 0.24, clamp(bar * 0.42 + darkSubTerm * 0.65, 0.0, 1.0)),
              mix(0.36, 0.13, clamp(bar * 0.42 + darkSubTerm * 0.65, 0.0, 1.0)),
              mix(0.13, 0.07, clamp(bar * 0.42 + darkSubTerm * 0.65, 0.0, 1.0)),
            ];
          } else {
            // Luminous pale peach-buff barred ventral tail (10483, 10484.jpg)
            col = [
              mix(0.88, 0.36, clamp(bar * 0.38 + darkSubTerm * 0.55, 0.0, 1.0)),
              mix(0.64, 0.25, clamp(bar * 0.38 + darkSubTerm * 0.55, 0.0, 1.0)),
              mix(0.42, 0.18, clamp(bar * 0.38 + darkSubTerm * 0.55, 0.0, 1.0)),
            ];
          }
          col = [mix(col[0], 0.92, paleTip * 0.65), mix(col[1], 0.84, paleTip * 0.65), mix(col[2], 0.72, paleTip * 0.65)];
          const [r, g, bl] = jitterColor(col, rng, 0.03);
          b.push(
            ox + px * scale, oy + py * scale, oz + pz * scale,
            0.0, surf, -0.15,
            r, g, bl,
            3, surf > 0 ? 5 : 10, 0.0145 * scale, t, rng(), 0.70 // Golden backlit translucency!
          );
        }
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 2. PERCHED / NEST-GUARDING ADULT OR JUVENILE RED KITE (10488, 10489, 10490, 10491)
// -----------------------------------------------------------------------------
export function appendRedKitePerched(
  b: PointCloudBuilder,
  seed: number,
  ox: number, oy: number, oz: number,
  yawRad: number,
  scale = 1.0,
  isJuvenile = false,
  brooding = false
): void {
  const rng = createRng(seed ^ 0x61c88647);
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const xfp = (lx: number, ly: number, lz: number): [number, number, number] => [
    ox + (lx * cy + lz * sy) * scale,
    oy + ly * scale,
    oz + (-lx * sy + lz * cy) * scale,
  ];
  const xfn = (nx: number, ny: number, nz: number): [number, number, number] => [
    nx * cy + nz * sy, ny, -nx * sy + nz * cy,
  ];

  // Torso axis: upright alert raptor (~48 deg pitch) or crouched brooding (~15 deg pitch)
  const bodyPitch = brooding ? 0.22 : 0.78;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);

  // A) Plump Streaked Chest & Back
  const bodyPts = 1450;
  for (let i = 0; i < bodyPts; ++i) {
    const u = rng() * Math.PI * 2.0;
    const t = rng() * 2.0 - 1.0; // -1 = rump, +1 = upper chest/shoulders
    const env = Math.pow(Math.max(0.0, 1.0 - t * t), 0.52);
    const rx = 0.095 * env + 0.014;
    const ry = 0.088 * env + 0.012;
    const ax = Math.cos(u) * rx;
    const ay = Math.sin(u) * ry;
    const az = t * 0.21;

    // Rotate around X by -bodyPitch so +z tilts upward!
    const ly = 0.20 + ay * cp + az * sp - (brooding ? 0.11 : 0.0);
    const lz = -ay * sp + az * cp;
    const lx = ax;

    const isChest = Math.sin(u) < 0.15;
    const streak = smoothstepJS(0.45, 0.88, Math.sin(u * 16.0 + t * 8.0 + vnoise3(lx * 32, ly * 32, lz * 32) * 3.0));
    let col: [number, number, number];
    if (isChest) {
      const ruf: [number, number, number] = isJuvenile ? [0.62, 0.34, 0.15] : [0.66, 0.28, 0.10];
      const strk: [number, number, number] = [0.12, 0.07, 0.04];
      col = [mix(ruf[0], strk[0], streak * 0.78), mix(ruf[1], strk[1], streak * 0.78), mix(ruf[2], strk[2], streak * 0.78)];
    } else {
      col = [0.22, 0.14, 0.09];
    }
    const [r, g, bl] = jitterColor(col, rng, 0.04);
    const [px, py, pz] = xfp(lx, ly, lz);
    const [nx, ny, nz] = xfn(ax / rx, (ay * cp + az * sp), (-ay * sp + az * cp));
    b.push(px, py, pz, nx, ny, nz, r, g, bl, isJuvenile ? 5 : 0, 2, 0.0145 * scale, 0.0, rng(), 0.26);
  }

  // B) Folded Scalloped Wings Wrapping Both Flanks + Long Crossed Dark Primary Tips (10488, 10489.jpg!)
  for (const side of [-1, 1]) {
    const uSteps = 28;
    const vSteps = 16;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps; // 0 = shoulder, 1 = long crossed primary wingtip
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps; // 0 = upper dorsal edge, 1 = lower belly wrap
        const wrapAng = mix(0.25, 2.15, v);
        const wingR = mix(0.098, 0.022, Math.pow(u, 1.35));
        const lx = side * (Math.sin(wrapAng) * wingR + 0.012 * (1.0 - u)) - side * Math.pow(u, 2.2) * 0.045;
        const along = mix(0.16, -0.34, u);
        const ly = 0.21 + (Math.cos(wrapAng) * wingR * 0.55) * cp + along * sp - (brooding ? 0.11 : 0.0);
        const lz = -(Math.cos(wrapAng) * wingR * 0.55) * sp + along * cp - u * 0.05;

        // Crisp scalloped dark-chocolate coverts with pale buff-cream edges (iconic in 10488 & 10489!)
        const isPrimaryTip = u > 0.72;
        let col: [number, number, number];
        if (isPrimaryTip) {
          col = [0.09, 0.08, 0.08]; // Long jet-black folded primary tips
        } else {
          const rowF = (u * 8.5) % 1.0;
          const colF = ((v * 5.0 + (Math.floor(u * 8.5) % 2) * 0.5) % 1.0);
          const rim = smoothstepJS(0.36, 0.68, Math.hypot((colF - 0.5) * 1.4, rowF - 0.16));
          const center: [number, number, number] = [0.18, 0.11, 0.07];
          const paleEdge: [number, number, number] = isJuvenile ? [0.84, 0.68, 0.44] : [0.78, 0.62, 0.40];
          col = [mix(center[0], paleEdge[0], rim * 0.88), mix(center[1], paleEdge[1], rim * 0.88), mix(center[2], paleEdge[2], rim * 0.88)];
        }
        const [r, g, bl] = jitterColor(col, rng, 0.032);
        const [px, py, pz] = xfp(lx, ly, lz);
        const [nx, ny, nz] = xfn(side * Math.sin(wrapAng), Math.cos(wrapAng) * 0.7, -0.2);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, isJuvenile ? 5 : 0, isPrimaryTip ? 0 : 3, 0.0138 * scale, 0.0, rng(), 0.40);
      }
    }
  }

  // C) Hanging Forked Rufous Tail Extending Below Folded Wing Tips (10488, 10489.jpg)
  for (let i = 0; i < 8; ++i) {
    const u = (i / 7) * 2.0 - 1.0;
    const len = mix(0.20, 0.30, Math.abs(u));
    for (let k = 0; k <= 18; ++k) {
      const t = k / 18;
      const lx = u * (0.025 + t * 0.042);
      const along = -0.16 - t * len;
      const ly = 0.19 + along * sp - (brooding ? 0.09 : 0.0);
      const lz = along * cp - 0.03;
      const bar = smoothstepJS(0.55, 0.9, Math.sin(t * 22.0));
      const [r, g, bl] = jitterColor([mix(0.76, 0.30, bar * 0.42), mix(0.38, 0.17, bar * 0.42), mix(0.16, 0.09, bar * 0.42)], rng, 0.03);
      const [px, py, pz] = xfp(lx, ly, lz);
      const [nx, ny, nz] = xfn(u * 0.2, 0.4, -0.9);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, isJuvenile ? 5 : 0, 5, 0.0135 * scale, 0.0, rng(), 0.62);
    }
  }

  // D) Alert Pale-Grey Streaked Head + Gripping Yellow Talons
  const headLocalY = brooding ? 0.18 : 0.37;
  const headLocalZ = brooding ? 0.19 : 0.16;
  const [hx, hy, hz] = xfp(0.0, headLocalY, headLocalZ);
  addRedKiteHead(b, rng, hx, hy, hz, scale * (isJuvenile ? 0.96 : 1.02), yawRad + (isJuvenile ? 0.18 : -0.35), 0.08, isJuvenile, isJuvenile ? 5 : 0, rng());

  if (!brooding) {
    const [lfx, lfy, lfz] = xfp(-0.044, 0.105, 0.02);
    const [rfx, rfy, rfz] = xfp(0.044, 0.105, 0.02);
    addTalonFoot(b, rng, lfx, lfy, lfz, scale, false, isJuvenile ? 5 : 0, 0.4);
    addTalonFoot(b, rng, rfx, rfy, rfz, scale, false, isJuvenile ? 5 : 0, 0.4);
  }
}

// -----------------------------------------------------------------------------
// 3. FLUFFY WHITE-AND-BUFF DOWNY RED KITE CHICKS IN NEST CUP (10489, 10490.jpg)
// -----------------------------------------------------------------------------
function appendDownyChick(
  b: PointCloudBuilder,
  rng: () => number,
  ox: number, oy: number, oz: number,
  yawRad: number,
  scale = 1.0,
  sproutingPins = false
): void {
  const animSeed = rng();
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const xf = (lx: number, ly: number, lz: number): [number, number, number] => [
    ox + (lx * cy + lz * sy) * scale,
    oy + ly * scale,
    oz + (-lx * sy + lz * cy) * scale,
  ];

  // Fluffy rounded downy body (creamy white + warm buff back)
  for (let i = 0; i < 420; ++i) {
    const u = rng() * Math.PI * 2.0;
    const v = Math.acos(2.0 * rng() - 1.0);
    const sx = Math.sin(v) * Math.cos(u);
    const syv = Math.cos(v);
    const sz = Math.sin(v) * Math.sin(u);
    const fluff = 1.0 + (rng() - 0.5) * 0.22;
    const lx = sx * 0.068 * fluff;
    const ly = 0.052 + syv * 0.056 * fluff;
    const lz = sz * 0.078 * fluff;

    const isBack = syv > 0.1 && sz < 0.25;
    const pinSpot = sproutingPins && isBack && rng() < 0.28;
    const base: [number, number, number] = pinSpot
      ? [0.46, 0.24, 0.12] // Sprouting rufous pin-feathers (10490.jpg right chick)
      : (isBack ? [0.82, 0.75, 0.65] : [0.92, 0.90, 0.85]);
    const [r, g, bl] = jitterColor(base, rng, 0.045);
    const [px, py, pz] = xf(lx, ly, lz);
    b.push(px, py, pz, sx, syv, sz, r, g, bl, 5, pinSpot ? 7 : 10, 0.013 * scale, 0.35, animSeed, 0.84);
  }

  // Fluffy white chick head + dark watchful eyes + pale yellow gape & dark little hooked beak
  const headY = 0.122, headZ = 0.046;
  for (let i = 0; i < 240; ++i) {
    const u = rng() * Math.PI * 2.0;
    const v = Math.acos(2.0 * rng() - 1.0);
    const sx = Math.sin(v) * Math.cos(u);
    const syv = Math.cos(v);
    const sz = Math.sin(v) * Math.sin(u);
    const fluff = 1.0 + (rng() - 0.5) * 0.24;
    const [px, py, pz] = xf(sx * 0.040 * fluff, headY + syv * 0.038 * fluff, headZ + sz * 0.044 * fluff);
    const [r, g, bl] = jitterColor([0.94, 0.93, 0.89], rng, 0.035);
    b.push(px, py, pz, sx, syv, sz, r, g, bl, 5, 10, 0.011 * scale, 0.70, animSeed, 0.85);
  }
  for (const side of [-1, 1]) {
    const [px, py, pz] = xf(side * 0.029, headY + 0.005, headZ + 0.025);
    b.push(px, py, pz, side, 0.2, 0.4, 0.04, 0.04, 0.05, 5, 0, 0.0095 * scale, 0.70, animSeed, 0.96);
  }
  for (let s = 0; s <= 6; ++s) {
    const t = s / 6;
    const [px, py, pz] = xf(0.0, headY - 0.002 - t * t * 0.014, headZ + 0.036 + t * 0.026);
    const col: [number, number, number] = t < 0.35 ? [0.90, 0.78, 0.26] : [0.10, 0.10, 0.11];
    b.push(px, py, pz, 0.0, 0.2, 1.0, col[0], col[1], col[2], 5, 0, (0.0085 - t * 0.003) * scale, 0.70, animSeed, 0.94);
  }
}

// -----------------------------------------------------------------------------
// 4. ULTRA-HYPER-REALISTIC TREE-FORK STICK EYRIE (HOME) — 10488, 10489, 10490, 10491
// -----------------------------------------------------------------------------
export function appendRedKiteEyrieHome(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0,
  mode: 'chicks' | 'fledglings' = 'chicks'
): void {
  const rng = createRng(seed ^ 0x9e3779b9);

  // Helper: organic curved gnarled oak branch / deadwood stick tube with bark, moss & lichen
  const addBranch = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    r0: number, r1: number,
    isLiveOak: boolean,
    withMoss: boolean
  ): void => {
    const approxLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])
                    + Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
    const steps = Math.max(8, Math.round(approxLen / (isLiveOak ? 0.022 : 0.024)));
    for (let s = 0; s <= steps; ++s) {
      const t = s / steps;
      const omt = 1.0 - t;
      const cx = omt * omt * p0[0] + 2 * omt * t * p1[0] + t * t * p2[0];
      const cy = omt * omt * p0[1] + 2 * omt * t * p1[1] + t * t * p2[1];
      const cz = omt * omt * p0[2] + 2 * omt * t * p1[2] + t * t * p2[2];
      const tx = 2 * omt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      const ty = 2 * omt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      const tz = 2 * omt * (p1[2] - p0[2]) + 2 * t * (p2[2] - p1[2]);
      const [dx, dy, dz] = normalize3(tx, ty, tz);
      const refX = Math.abs(dy) < 0.9 ? 0 : 1;
      const refY = Math.abs(dy) < 0.9 ? 1 : 0;
      const [bx, by, bz] = normalize3(dy * 0 - dz * refY, dz * refX - dx * 0, dx * refY - dy * refX);
      const [ux, uy, uz] = normalize3(by * dz - bz * dy, bz * dx - bx * dz, bx * dy - by * dx);

      const rad = mix(r0, r1, t);
      const ringN = isLiveOak ? Math.max(8, Math.round(rad * 175)) : Math.max(4, Math.round(rad * 190));
      for (let k = 0; k < ringN; ++k) {
        const ang = (k / ringN) * Math.PI * 2.0 + rng() * 0.35;
        const cs = Math.cos(ang), sn = Math.sin(ang);
        const nx = bx * cs + ux * sn;
        const ny = by * cs + uy * sn;
        const nz = bz * cs + uz * sn;
        const gnarl = 1.0 + (vnoise3(cx * 14 + nx * 2, cy * 14 + ny * 2, cz * 14 + nz * 2) - 0.5) * 0.24;
        const px = cx + nx * rad * gnarl;
        const py = cy + ny * rad * gnarl;
        const pz = cz + nz * rad * gnarl;

        const nVal = vnoise3(px * 9.0, py * 9.0, pz * 9.0);
        const mossMask = withMoss && ny > 0.25 && nVal > 0.44;
        const lichenMask = !mossMask && nVal > 0.72 && rng() < 0.38;

        let col: [number, number, number];
        let glyph = 1;
        let subTag = 0.20;
        if (mossMask) {
          // Lush velvety emerald moss strips along upper oak boughs (10489, 10491.jpg!)
          col = [0.20, 0.44, 0.13];
          glyph = 5;
          subTag = 0.44;
        } else if (lichenMask) {
          // Pale silver-sage lichen flecks on oak bark & weathered nest sticks
          col = [0.64, 0.70, 0.60];
          glyph = 10;
          subTag = 0.30;
        } else if (isLiveOak) {
          // Deeply furrowed oak bark
          const furrow = smoothstepJS(0.35, 0.75, vnoise3(px * 22, py * 6, pz * 22));
          col = [mix(0.20, 0.38, furrow), mix(0.17, 0.34, furrow), mix(0.14, 0.28, furrow)];
          glyph = furrow > 0.5 ? 1 : 2;
        } else {
          // Varied weathered grey, silvered & warm cinnamon deadwood nest sticks
          const kindPick = hash3(Math.round(p0[0] * 30), Math.round(p1[1] * 30), Math.round(p2[2] * 30));
          col = kindPick < 0.45
            ? [0.36, 0.31, 0.25] // Weathered grey-brown twig
            : (kindPick < 0.80 ? [0.44, 0.30, 0.19] : [0.54, 0.50, 0.44]); // Cinnamon or silvered stick
          glyph = 6;
        }
        const [r, g, bl] = jitterColor(col, rng, 0.045);
        b.push(
          ox + px * scale, oy + py * scale, oz + pz * scale,
          nx, ny, nz, r, g, bl,
          4, glyph, (isLiveOak ? 0.0175 : 0.0135) * scale, isLiveOak ? 0.04 : 0.08, rng(), subTag
        );
      }
    }
  };

  // A) Sturdy Mossy Oak Trunk & 4 Diverging Cradling Boughs (10488, 10489.jpg)
  addBranch([-0.06, -0.78, -0.10], [-0.04, -0.34, -0.06], [-0.02, -0.02, -0.04], 0.165, 0.140, true, true);
  // Main upright back oak stem rising behind the nest
  addBranch([-0.02, -0.04, -0.08], [-0.08, 0.34, -0.26], [-0.12, 0.88, -0.34], 0.115, 0.072, true, true);
  // Left cradling oak bough sweeping out & up
  addBranch([-0.04, -0.06, -0.02], [-0.42, -0.02, 0.12], [-0.88, 0.38, 0.26], 0.105, 0.052, true, true);
  // Right cradling oak bough sweeping forward-right (also serves as fledgling perch!)
  addBranch([0.02, -0.05, -0.02], [0.44, -0.03, 0.10], [0.92, 0.24, 0.22], 0.102, 0.050, true, true);
  // Back-right secondary fork limb
  addBranch([0.00, 0.04, -0.10], [0.34, 0.32, -0.30], [0.68, 0.74, -0.44], 0.074, 0.036, true, true);

  // Small surrounding leafy oak shoots (seasonal color & Winter drop via subTag = 0.50!)
  const leafAnchors: [number, number, number][] = [
    [-0.78, 0.36, 0.22], [-0.62, 0.50, 0.08], [-0.14, 0.78, -0.30],
    [0.58, 0.64, -0.38], [0.80, 0.28, 0.18], [0.36, 0.52, -0.26],
    [-0.48, 0.26, -0.24], [0.66, 0.42, 0.02],
  ];
  for (const [ax, ay, az] of leafAnchors) {
    for (let tw = 0; tw < 3; ++tw) {
      const ang = rng() * Math.PI * 2.0;
      const tipX = ax + Math.cos(ang) * 0.24;
      const tipY = ay + 0.08 + rng() * 0.14;
      const tipZ = az + Math.sin(ang) * 0.24;
      addBranch([ax, ay, az], [(ax + tipX) * 0.5, (ay + tipY) * 0.5 + 0.03, (az + tipZ) * 0.5], [tipX, tipY, tipZ], 0.012, 0.005, false, false);
      // Scalloped oak leaf clusters
      for (let lf = 0; lf < 44; ++lf) {
        const lt = 0.25 + rng() * 0.75;
        const lx = mix(ax, tipX, lt) + (rng() - 0.5) * 0.16;
        const ly = mix(ay, tipY, lt) + (rng() - 0.5) * 0.12;
        const lz = mix(az, tipZ, lt) + (rng() - 0.5) * 0.16;
        const [r, g, bl] = jitterColor([0.34, 0.54, 0.18], rng, 0.06);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               (rng() - 0.5) * 0.6, 0.85, (rng() - 0.5) * 0.6,
               r, g, bl, 4, 8, 0.022 * scale, 0.45, rng(), 0.50); // subTag=0.50 -> seasonal oak leaf!
      }
    }
  }

  // B) Woven Bulky Stick Eyrie Basket (~0.88 m wide, ~0.38 m deep) — 125 Individual Interwoven Deadwood Sticks!
  const stickCount = 125;
  for (let i = 0; i < stickCount; ++i) {
    const layer = i / stickCount; // 0 = deep base twigs, 1 = upper woven rim sticks
    const ang = rng() * Math.PI * 2.0;
    const chordAng = ang + (0.65 + rng() * 0.95) * (rng() < 0.5 ? 1 : -1);
    const radOuter = mix(0.24, 0.45, Math.pow(layer, 0.62)) + (rng() - 0.5) * 0.08;
    const stickExtend = 0.06 + rng() * 0.16; // Natural messy overhanging twig ends (10489, 10491.jpg!)
    const yBase = mix(-0.14, 0.17, layer) + (rng() - 0.5) * 0.04;

    const p0: [number, number, number] = [
      Math.cos(ang) * (radOuter + stickExtend * 0.6),
      yBase - 0.02 + (rng() - 0.5) * 0.05,
      Math.sin(ang) * (radOuter + stickExtend * 0.6),
    ];
    const p2: [number, number, number] = [
      Math.cos(chordAng) * (radOuter + stickExtend),
      yBase + 0.01 + (rng() - 0.5) * 0.06,
      Math.sin(chordAng) * (radOuter + stickExtend),
    ];
    const midR = radOuter * (0.80 + rng() * 0.22);
    const midAng = (ang + chordAng) * 0.5;
    const p1: [number, number, number] = [
      Math.cos(midAng) * midR + (rng() - 0.5) * 0.06,
      yBase + (rng() - 0.5) * 0.045,
      Math.sin(midAng) * midR + (rng() - 0.5) * 0.06,
    ];
    const stickRad = mix(0.013, 0.0065, layer) * (0.75 + rng() * 0.5);
    addBranch(p0, p1, p2, stickRad, stickRad * 0.72, false, rng() < 0.18);
  }

  // C) Soft Pale Sheep's Wool, Dry Meadow Grass & Moss Lined Inner Cup (10489.jpg!)
  const cupPts = 1350;
  for (let i = 0; i < cupPts; ++i) {
    const rNorm = Math.sqrt(rng());
    const ang = rng() * Math.PI * 2.0;
    const rad = rNorm * 0.30;
    const bowlY = 0.065 + Math.pow(rNorm, 1.8) * 0.115 + (rng() - 0.5) * 0.022;
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad;

    const isWool = rNorm < 0.78 && rng() < 0.72;
    const isGreenSprig = rNorm > 0.62 && rng() < 0.25;
    let col: [number, number, number];
    let subTag = 0.82;
    let glyph = 10;
    if (isWool) {
      col = [0.88, 0.85, 0.78]; // Creamy sheep's wool & soft down lining
    } else if (isGreenSprig) {
      col = [0.28, 0.50, 0.17]; // Fresh green moss/grass tucked into rim (10489.jpg)
      subTag = 0.44;
      glyph = 14;
    } else {
      col = [0.64, 0.54, 0.36]; // Dry meadow grass wisps
      subTag = 0.30;
      glyph = 13;
    }
    const [r, g, bl] = jitterColor(col, rng, 0.05);
    b.push(ox + lx * scale, oy + bowlY * scale, oz + lz * scale,
           -lx * 0.6, 0.92, -lz * 0.6, r, g, bl, 4, glyph, 0.0145 * scale, 0.12, rng(), subTag);
  }

  // D) Living Red Kite Family Inside / On the Eyrie Home!
  if (mode === 'chicks') {
    // Guarding Adult perched on right-front rim (10489.jpg) + 3 Fluffy Downy Chicks huddled in the wool cup (10490.jpg)!
    appendRedKitePerched(b, seed + 101, ox + 0.27 * scale, oy + 0.14 * scale, oz + 0.08 * scale, -1.15, scale * 1.0, false, false);
    appendDownyChick(b, rng, ox - 0.09 * scale, oy + 0.09 * scale, oz + 0.03 * scale, 0.65, scale * 1.02, false);
    appendDownyChick(b, rng, ox + 0.04 * scale, oy + 0.095 * scale, oz - 0.07 * scale, -0.45, scale * 1.15, true);
    appendDownyChick(b, rng, ox - 0.02 * scale, oy + 0.085 * scale, oz + 0.13 * scale, 0.15, scale * 0.90, false);
  } else {
    // Fledgling Family (10491.jpg): Alert Adult on left rim + 3 Feathered Juveniles perched along the rim & mossy oak bough!
    appendRedKitePerched(b, seed + 201, ox - 0.34 * scale, oy + 0.15 * scale, oz + 0.10 * scale, 0.42, scale * 1.0, false, false);
    appendRedKitePerched(b, seed + 202, ox - 0.05 * scale, oy + 0.14 * scale, oz + 0.12 * scale, 0.12, scale * 0.88, true, false);
    appendRedKitePerched(b, seed + 203, ox + 0.17 * scale, oy + 0.15 * scale, oz + 0.05 * scale, -0.18, scale * 0.85, true, false);
    appendRedKitePerched(b, seed + 204, ox + 0.50 * scale, oy + 0.05 * scale, oz + 0.13 * scale, -0.35, scale * 0.90, true, false);
  }
}

export function generateRedKiteScene(seed: number, view: RedKiteView): GeneratedRedKiteCloud {
  const b = new PointCloudBuilder();
  if (view === 'soaring') {
    appendRedKiteFlying(b, seed, 0.0, 0.0, 0.0, 1.0);
  } else if (view === 'eyrie_chicks') {
    appendRedKiteEyrieHome(b, seed, 0.0, 0.0, 0.0, 1.0, 'chicks');
  } else if (view === 'fledglings') {
    appendRedKiteEyrieHome(b, seed, 0.0, 0.0, 0.0, 1.0, 'fledglings');
  } else {
    // Complete Habitat: Mossy oak-fork Eyrie with guarding mate & chicks + soaring Red Kite circling above!
    appendRedKiteEyrieHome(b, seed, 0.0, -0.20, 0.0, 1.0, 'chicks');
    appendRedKiteFlying(b, seed + 77, 0.0, 0.0, 0.0, 1.0);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (1:1 PORTABLE TO MAIN GAME GLES3 RENDERER)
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
  // Soft distant meadow hills & drifting cumulus wisps
  float cloud = noise2(vec2(vUv.x * 4.5 + uTime * 0.015, vUv.y * 2.8)) * 0.65
              + noise2(vec2(vUv.x * 9.5 - uTime * 0.02, vUv.y * 5.6)) * 0.35;
  float cMask = smoothstep(0.56, 0.82, cloud) * smoothstep(0.28, 0.68, h) * (1.0 - smoothstep(0.88, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.18, vec3(0.96, 0.97, 1.0), 0.45), cMask * 0.35);
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.22;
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
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uSnow;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uFlyOffset;   // World offset of flying Red Kite (parts 0..3)
uniform vec3 uFlyAngles;   // x=yaw, y=pitch, z=bankRoll
uniform float uWingFlap;   // Articulated wingbeat angle (rad)
uniform float uWingDihed;  // Gull-wing glide dihedral lift (rad)
uniform float uTailTwist;  // Signature Red Kite forked-tail rudder twist (rad)
uniform float uTailPitch;  // Tail elevator pitch (rad)
uniform float uIsHabitat;  // 1.0 when flying kite orbits above eyrie

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;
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

  vDiscard = 0.0;
  vSubTag = subTag;
  vec3 pos = aPos;
  vec3 N = normalize(aNormal);
  vec3 albedo = aColor;

  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  float aut = smoothstep(0.54, 0.74, uSeason) * (1.0 - win * 0.85);

  if (part < 3.5) {
    // ---- FLYING RED KITE RIG (parts 0=body, 1=leftWing, 2=rightWing, 3=forkedTail) ----
    if (part > 0.5 && part < 2.5) {
      // Articulated shoulder + wrist wingbeat + primary finger aero-flex!
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.068;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float wristBend = max(0.0, rig - 0.44);
      float flapAng = side * (uWingFlap * (0.72 + 0.52 * rig) + uWingDihed * (1.0 - wristBend * 1.4));
      // Subtle wingtip feather flutter in strong breeze
      float tipFlutter = sin(uTime * 11.0 + animSeed * 19.0) * 0.012 * wristBend * (0.4 + uWind);
      lp = rotZ(lp, flapAng);
      lp.y += tipFlutter + wristBend * wristBend * uWingFlap * 0.14;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      // Signature Red Kite deeply V-forked rudder tail twist + pitch!
      vec3 tp = pos - vec3(0.0, 0.0, -0.22);
      tp = rotX(tp, uTailPitch);
      tp = rotZ(tp, uTailTwist * (0.35 + 0.65 * rig));
      N = rotZ(rotX(N, uTailPitch), uTailTwist);
      pos = tp + vec3(0.0, 0.0, -0.22);
    } else if (rig > 0.05) {
      // Subtle raptor hunting head-scan micro-turn
      float scanYaw = sin(uTime * 0.85) * 0.16;
      vec3 hp = pos - vec3(0.0, 0.016, 0.275);
      hp = rotY(hp, scanYaw);
      N = rotY(N, scanYaw);
      pos = hp + vec3(0.0, 0.016, 0.275);
    }

    // Apply flight attitude (bankRoll -> pitch -> yaw) + orbital position
    pos = rotZ(pos, uFlyAngles.z);
    pos = rotX(pos, uFlyAngles.y);
    pos = rotY(pos, uFlyAngles.x) + uFlyOffset;
    N = normalize(rotY(rotX(rotZ(N, uFlyAngles.z), uFlyAngles.y), uFlyAngles.x));
  } else if (part < 4.5) {
    // ---- EYRIE HOME: OAK FORK, WOVEN STICK BASKET, WOOL CUP & SEASONAL OAK LEAVES ----
    bool isOakLeaf = (abs(subTag - 0.50) < 0.025);
    if (isOakLeaf) {
      if (win > 0.55) vDiscard = 1.0;
      albedo = mix(albedo, vec3(0.76, 0.42, 0.12), aut * 0.88);
    }
    float sway = (0.003 + uWind * 0.022) * rig;
    pos.x += sin(uTime * (1.8 + uWind * 2.2) + pos.y * 3.5 + animSeed * 12.0) * sway;
    pos.z += cos(uTime * (1.4 + uWind * 1.9) + pos.x * 3.2 + animSeed * 9.0) * sway * 0.7;
  } else {
    // ---- LIVING CHICKS & FLEDGLINGS IN/ON EYRIE ----
    float breath = sin(uTime * 2.6 + animSeed * 18.0) * 0.0045 * (0.3 + rig);
    float peep = pow(max(0.0, sin(uTime * 0.9 + animSeed * 25.0)), 10.0) * 0.014 * rig;
    pos.y += breath + peep;
    pos.x += sin(uTime * 1.1 + animSeed * 15.0) * 0.006 * rig;
  }

  vec3 L = normalize(uSunDir);
  float snowCoat = (part >= 3.5 && part < 4.5 && abs(subTag - 0.50) > 0.025)
                 ? uSnow * smoothstep(0.45, 0.85, N.y) * 0.72
                 : 0.0;
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat);

  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  // Optical realism: glossy iris/beak glint + warm backlit translucency through pale wing windows & forked tail!
  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isTranslucent = smoothstep(0.52, 0.65, subTag) * (1.0 - smoothstep(0.76, 0.84, subTag));
  float rim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.6);

  float spec = (isGloss * 0.95 + uWet * 0.18) * pow(max(dot(N, H), 0.0), mix(36.0, 96.0, isGloss));
  float sss = isTranslucent * (0.28 * rim + 0.62 * backLight) * max(L.y + 0.30, 0.0);

  vec3 hemi = mix(vec3(0.08, 0.10, 0.07), uSkyCol * 0.58 + vec3(0.08, 0.10, 0.12), N.y * 0.5 + 0.5) * 0.64;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.97, 0.90) * spec * uSunCol
           + albedo * vec3(1.12, 0.92, 0.72) * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.08);
  float ptSize = clamp((baseSize * uProjScale) / dist, 1.8, 19.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const RED_KITE_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vSubTag;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.5) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    vec2 c = gl_PointCoord - 0.5;
    float maxR2 = (vSubTag > 0.88) ? 0.36 : 0.44;
    if (dot(c, c) > maxR2) discard;
    outColor = vec4(mix(vColor * 0.86, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.34) discard;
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

function lookAtMat(eye: [number, number, number], target: [number, number, number]): Float32Array {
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

  private camYaw = 0.58;
  private camPitch = 0.16;
  private camDist = 2.35;
  private camTarget: [number, number, number] = [0.0, 0.25, 0.0];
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
    view: 'habitat',
    flightMode: 'thermal',
    seasonPhase: 0.22,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'golden',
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.65, 7.5);
        }
        this.pinchDist = d;
      } else if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.camYaw -= dx * 0.0065;
        this.camPitch = clamp(this.camPitch + dy * 0.0065, -1.32, 1.32);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.65, 7.5);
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
    this.applyCamPreset(view === 'eyrie_chicks' || view === 'fledglings' ? 'nest_macro' : 'hero');
  }

  setFlightMode(mode: RedKiteFlightMode): void {
    this.state.flightMode = mode;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RedKiteAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  toggleAutoCycle(): void {
    this.state.autoCycle = !this.state.autoCycle;
    this.onState({ ...this.state });
  }

  setSeason(phase: number): void {
    this.state.autoCycle = false;
    this.state.seasonPhase = phase;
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
      this.camYaw = 0.55; this.camPitch = -0.62; this.camDist = 1.65;
      this.camTarget = this.state.view === 'habitat' ? [0.0, 0.95, 0.0] : [0.0, 0.0, 0.0];
    } else if (c === 'dorsal') {
      this.camYaw = 2.45; this.camPitch = 0.72; this.camDist = 1.75;
      this.camTarget = this.state.view === 'habitat' ? [0.0, 0.95, 0.0] : [0.0, 0.0, 0.0];
    } else if (c === 'nest_macro') {
      this.camYaw = 0.35; this.camPitch = 0.28; this.camDist = 1.45;
      this.camTarget = [0.02, this.state.view === 'habitat' ? -0.04 : 0.14, 0.04];
    } else if (c === 'portrait') {
      this.camYaw = -0.52; this.camPitch = 0.10; this.camDist = 0.92;
      this.camTarget = this.state.view === 'soaring' ? [0.0, 0.01, 0.24] : [0.18, 0.24, 0.12];
    } else {
      if (this.state.view === 'habitat') {
        this.camYaw = 0.62; this.camPitch = 0.14; this.camDist = 2.95;
        this.camTarget = [0.0, 0.42, 0.0];
      } else if (this.state.view === 'soaring') {
        this.camYaw = 0.72; this.camPitch = 0.18; this.camDist = 1.75;
        this.camTarget = [0.0, 0.0, 0.0];
      } else {
        this.camYaw = 0.42; this.camPitch = 0.24; this.camDist = 1.55;
        this.camTarget = [0.04, 0.14, 0.04];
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

    if (this.state.autoCycle) {
      this.state.seasonPhase = (this.state.seasonPhase + 0.0012) % 1.0;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, this.state.asciiMode === 'ultra' ? 1.5 : 2.0);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.03, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Lighting presets
    let sunDir: [number, number, number] = [0.58, 0.56, 0.58];
    let sunCol: [number, number, number] = [1.35, 1.15, 0.88];
    let skyCol: [number, number, number] = [0.55, 0.74, 0.96];
    let zenith: [number, number, number] = [0.16, 0.40, 0.76];
    let horizon: [number, number, number] = [0.68, 0.78, 0.88];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.24, 0.52]; sunCol = [1.32, 0.88, 0.62];
      zenith = [0.14, 0.26, 0.54]; horizon = [0.84, 0.58, 0.44];
      skyCol = [0.76, 0.62, 0.60];
    } else if (this.state.timePreset === 'noon') {
      sunDir = [0.35, 0.88, 0.32]; sunCol = [1.38, 1.34, 1.24];
      zenith = [0.14, 0.44, 0.88]; horizon = [0.62, 0.80, 0.96];
      skyCol = [0.60, 0.80, 1.00];
    } else if (this.state.timePreset === 'night') {
      sunDir = [-0.45, 0.52, -0.72]; sunCol = [0.22, 0.28, 0.46];
      zenith = [0.02, 0.03, 0.08]; horizon = [0.05, 0.08, 0.16];
      skyCol = [0.10, 0.14, 0.26];
    }

    const wind = this.state.weather === 'storm' ? 1.0 : (this.state.weather === 'breeze' ? 0.35 : (this.state.weather === 'clear' ? 0.12 : 0.48));
    const wet = (this.state.weather === 'rain' || this.state.weather === 'storm') ? 0.85 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.85 : 0.0;

    // 1. Draw Sky Backdrop
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. Compute Camera
    const eye: [number, number, number] = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 44 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.05, 60.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.30 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.04);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    // 3. Compute Red Kite Flight Rig (Authentic Thermal Circle + Banked Tail-Rudder Twist + Wingbeat)
    let flyOffset: [number, number, number] = [0.0, 0.0, 0.0];
    let flyYaw = 0.0, flyPitch = 0.0, flyBank = 0.0;
    let wingFlap = 0.0, wingDihed = 0.06, tailTwist = 0.0, tailPitch = 0.0;

    if (this.state.view === 'habitat') {
      // Wide graceful soaring thermal circle above the mossy oak-fork Eyrie!
      const orbitAng = elapsed * 0.48;
      const orbitR = 1.45;
      flyOffset = [Math.cos(orbitAng) * orbitR, 1.05 + Math.sin(elapsed * 0.9) * 0.14, Math.sin(orbitAng) * orbitR];
      flyYaw = -orbitAng; // Tangent to orbit
      flyBank = 0.44 + Math.sin(elapsed * 1.1) * 0.12;
      flyPitch = Math.cos(elapsed * 0.9) * 0.06;
      // Occasional slow lazy wingbeats during thermal climb
      const beatBurst = Math.max(0.0, Math.sin(elapsed * 0.55) - 0.55) / 0.45;
      wingFlap = Math.sin(elapsed * 5.2) * 0.42 * beatBurst;
      tailTwist = 0.52 + Math.sin(elapsed * 1.4) * 0.24; // Signature rudder twist!
      tailPitch = -0.05 + Math.sin(elapsed * 0.9) * 0.06;
    } else if (this.state.flightMode === 'thermal') {
      flyOffset = [0.0, Math.sin(elapsed * 1.15) * 0.07, 0.0];
      flyBank = Math.sin(elapsed * 0.65) * 0.36;
      flyPitch = Math.cos(elapsed * 1.15) * 0.06;
      wingFlap = Math.sin(elapsed * 4.4) * 0.14 * Math.max(0.0, Math.sin(elapsed * 0.45));
      wingDihed = 0.08 + Math.sin(elapsed * 0.8) * 0.04;
      tailTwist = flyBank * 1.15 + Math.sin(elapsed * 1.5) * 0.18;
      tailPitch = -0.04;
    } else if (this.state.flightMode === 'bank_rudder') {
      // Dramatic steep banking turn with 55-deg tail rudder twist (10484, 10486.jpg!)
      flyBank = 0.68 * Math.sin(elapsed * 0.72);
      flyYaw = Math.sin(elapsed * 0.36) * 0.32;
      flyPitch = 0.10 * Math.cos(elapsed * 0.72);
      wingDihed = 0.10;
      tailTwist = flyBank * 1.35;
      tailPitch = -0.08;
    } else if (this.state.flightMode === 'flap') {
      // Full active raptor wingbeat climb
      wingFlap = Math.sin(elapsed * 5.6) * 0.52;
      flyOffset = [0.0, -Math.sin(elapsed * 5.6 - 0.4) * 0.055, 0.0];
      flyPitch = 0.14 + Math.cos(elapsed * 5.6) * 0.06;
      tailTwist = Math.sin(elapsed * 1.4) * 0.16;
      tailPitch = -0.10;
    } else {
      // 'inspect': Still calm glide pose with gentle breathing so user can examine every feather up close
      wingDihed = 0.06;
      tailTwist = 0.14;
    }

    // 4. Render 100% Pure 3D ASCII Red Kite & Eyrie Cloud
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
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uSnow'), snow);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.kiteProg, 'uFlyOffset'), flyOffset);
    gl.uniform3f(gl.getUniformLocation(this.kiteProg, 'uFlyAngles'), flyYaw, flyPitch, flyBank);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uWingDihed'), wingDihed);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uTailTwist'), tailTwist);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uTailPitch'), tailPitch);
    gl.uniform1f(gl.getUniformLocation(this.kiteProg, 'uIsHabitat'), this.state.view === 'habitat' ? 1.0 : 0.0);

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
