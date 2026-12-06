// PIXELASCIILL Asset Workshop — Living Botanical Engine #1: English Oak (Quercus robur)
// Ultra-Dense Compact 3D Pure-ASCII Tree with Autonomous Botanical Growth Brain:
//   - Unique DNA Genome per seed (same species, every individual tree grows uniquely!)
//   - 4 Growth Ages: Sapling (12y), Young (45y), Mature (140y), Ancient Veteran (380y)
//   - Authentic Quercus robur Architecture:
//       * Fluted buttress root flares anchoring into meadow turf + damp bark moss
//       * Deeply fissured grey-brown trunk with low crown break & organic lean
//       * Wide-angle (38°-68°) gnarled primary boughs obeying Leonardo's Pipe Model
//       * Sympodial zigzag oak elbows, phototropic upward sweep, pale upper-branch lichen
//       * Billowing multi-lobe "cauliflower" leaf clouds with deep interior branch cavities
//   - Living Annual Phenology Cycle (Spring budburst -> Summer emerald -> Autumn gold/russet + leaf fall -> Winter bare skeleton)
//   - Real-Time Atmospheric & Weather Response (Hierarchical Wind Sway, Rain wetness, Snow accumulation, 24h Sun/Sky)

export type OakAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type OakWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type OakTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type OakCamPreset = 'hero' | 'under' | 'bark' | 'top';

export interface OakGenome {
  seed: number;
  age: OakAgeStage;
  ageYears: number;
  heightScale: number;
  spreadScale: number;
  trunkRadius: number;
  crownBreakY: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  rootFlareCount: number;
  primaryLimbCount: number;
  gnarliness: number;
  foliageFullness: number;
  mossAmount: number;
  lichenAmount: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface OakLabState {
  seed: number;
  age: OakAgeStage;
  seasonPhase: number; // 0..1 (0.12 Spring, 0.40 Summer, 0.68 Autumn, 0.92 Winter)
  autoCycle: boolean;
  weather: OakWeather;
  timePreset: OakTimePreset;
  camPreset: OakCamPreset;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// --- Deterministic Seeded PRNG (Exact C++-port-ready Mulberry32) ---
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

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

function cross3(
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number
): [number, number, number] {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

// Build an orthonormal tangent frame around unit direction d
function tangentFrame(dx: number, dy: number, dz: number): {
  u: [number, number, number];
  v: [number, number, number];
} {
  const ref: [number, number, number] = Math.abs(dy) < 0.92 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize3(...cross3(ref[0], ref[1], ref[2], dx, dy, dz));
  const v = normalize3(...cross3(dx, dy, dz, u[0], u[1], u[2]));
  return { u, v };
}

export function createOakGenome(seed: number, age: OakAgeStage): OakGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.03, 0.16);

  if (age === 'sapling') {
    return {
      seed,
      age,
      ageYears: Math.round(rRange(10, 18)),
      heightScale: rRange(0.42, 0.52),
      spreadScale: rRange(0.36, 0.48),
      trunkRadius: rRange(0.16, 0.23),
      crownBreakY: rRange(1.35, 1.85),
      trunkLeanX: rRange(-0.07, 0.07),
      trunkLeanZ: rRange(-0.07, 0.07),
      rootFlareCount: Math.floor(rRange(4, 6)),
      primaryLimbCount: Math.floor(rRange(4, 6)),
      gnarliness: rRange(0.28, 0.44),
      foliageFullness: rRange(0.76, 0.92),
      mossAmount: rRange(0.08, 0.22),
      lichenAmount: rRange(0.02, 0.10),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed,
      age,
      ageYears: Math.round(rRange(38, 65)),
      heightScale: rRange(0.72, 0.84),
      spreadScale: rRange(0.70, 0.86),
      trunkRadius: rRange(0.36, 0.48),
      crownBreakY: rRange(2.15, 2.95),
      trunkLeanX: rRange(-0.08, 0.08),
      trunkLeanZ: rRange(-0.08, 0.08),
      rootFlareCount: Math.floor(rRange(5, 7)),
      primaryLimbCount: Math.floor(rRange(5, 7)),
      gnarliness: rRange(0.42, 0.62),
      foliageFullness: rRange(0.88, 1.04),
      mossAmount: rRange(0.22, 0.45),
      lichenAmount: rRange(0.12, 0.28),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed,
      age,
      ageYears: Math.round(rRange(320, 520)),
      heightScale: rRange(1.06, 1.18),
      spreadScale: rRange(1.06, 1.20),
      trunkRadius: rRange(0.88, 1.12),
      crownBreakY: rRange(3.15, 3.95),
      trunkLeanX: rRange(-0.09, 0.09),
      trunkLeanZ: rRange(-0.09, 0.09),
      rootFlareCount: Math.floor(rRange(7, 9)),
      primaryLimbCount: Math.floor(rRange(7, 9)),
      gnarliness: rRange(0.68, 0.88),
      foliageFullness: rRange(1.08, 1.22),
      mossAmount: rRange(0.55, 0.82),
      lichenAmount: rRange(0.38, 0.70),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  // Default: 'mature' (Classic iconic open-grown English Oak 120-200y)
  return {
    seed,
    age,
    ageYears: Math.round(rRange(125, 195)),
    heightScale: rRange(0.96, 1.08),
    spreadScale: rRange(0.92, 1.06),
    trunkRadius: rRange(0.62, 0.78),
    crownBreakY: rRange(3.25, 4.15),
    trunkLeanX: rRange(-0.07, 0.07),
    trunkLeanZ: rRange(-0.07, 0.07),
    rootFlareCount: Math.floor(rRange(6, 8)),
    primaryLimbCount: Math.floor(rRange(7, 9)),
    gnarliness: rRange(0.50, 0.70),
    foliageFullness: rRange(1.06, 1.20),
    mossAmount: rRange(0.32, 0.56),
    lichenAmount: rRange(0.20, 0.42),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

// Per-point interleaved buffer layout (12 floats = 48 bytes per ASCII point):
//   0..2 : pos (x, y, z)
//   3..5 : normal (nx, ny, nz)
//   6..8 : baseColor (r, g, b)
//   9    : metaA = kind (0=Bark, 1=Moss, 2=Lichen, 3=Leaf, 4=Catkin/Blossom)
//  10    : metaB = packed (glyphIdx 0..19 in integer part, flex 0..0.99 in fractional part)
//  11    : metaC = packed (ao 0.15..1.0 in low, phenologySeed 0..1 encoded cleanly? -> better: separate 14 floats!)
// Let's use 14 floats (56 bytes) for crystal-clear zero-artifact precision:
//   loc0: aPos (vec3)
//   loc1: aNormal (vec3)
//   loc2: aColor (vec3)
//   loc3: aAttr (vec4): x=kind(0..4), y=glyphId(0..19), z=size(m), w=flex(0..1)
//   loc4: aLife (vec2): x=ao(0.2..1.0), y=phenoSeed(0..1)
export const OAK_FLOAT_STRIDE = 15;

interface TwigTip {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  radius: number;
  flex: number;
  order: number;
}

export interface GeneratedOakCloud {
  genome: OakGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

// Glyph Atlas Index Map (20 ultra-crisp ASCII characters):
//   0:' '  1:'.'  2:','  3:'`'  4:'\'' 5:':'  6:';'  7:'~'  8:'-'  9:'+'
//  10:'*' 11:'/' 12:'\\' 13:'|' 14:'(' 15:'%' 16:'&' 17:'#' 18:'@' 19:'M'
export const OAK_GLYPHS = " .,`':;~-+*/\\|(%&#@M";

export function generateEnglishOak(seed: number, age: OakAgeStage): GeneratedOakCloud {
  const g = createOakGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  // Pre-allocate dynamic float array (grows cleanly, ~100k-140k points)
  const buf: number[] = [];
  let branchCount = 0;
  let maxY = 1.0;

  const pushPoint = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, gr: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    ao: number, phenoSeed: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, gr, b, kind, glyphId, size, flex, ao, phenoSeed);
    if (y > maxY) maxY = y;
  };

  // --- Helper: Pack a tapered, furrowed cylindrical bark/branch segment with moss & lichen ---
  const emitBranchTube = (
    x0: number, y0: number, z0: number, r0: number,
    x1: number, y1: number, z1: number, r1: number,
    order: number, flex0: number, flex1: number,
    fluteCount: number, fluteDepth: number
  ) => {
    const segDx = x1 - x0;
    const segDy = y1 - y0;
    const segDz = z1 - z0;
    const len = Math.hypot(segDx, segDy, segDz);
    if (len < 0.03) return;
    const [dx, dy, dz] = [segDx / len, segDy / len, segDz / len];
    const { u, v } = tangentFrame(dx, dy, dz);

    const avgR = 0.5 * (r0 + r1);
    // Ultra-dense compact Pure-ASCII bark packing (zero circles -> overlapping bold glyphs build solid furrowed bark!)
    const stepL = order === 0 ? 0.072 : order === 1 ? 0.082 : order === 2 ? 0.102 : order === 3 ? 0.132 : 0.160;
    const rings = Math.max(2, Math.ceil(len / stepL));
    const ptSize = order === 0 ? 0.24 : order === 1 ? 0.215 : order === 2 ? 0.185 : order === 3 ? 0.155 : 0.130;

    for (let i = 0; i <= rings; i++) {
      const t = i / rings;
      const cx = x0 + segDx * t;
      const cy = y0 + segDy * t;
      const cz = z0 + segDz * t;
      const rad = mix(r0, r1, t);
      const flex = mix(flex0, flex1, t);

      const circ = 2 * Math.PI * Math.max(rad, 0.035);
      const stepC = order === 0 ? 0.09 : order === 1 ? 0.10 : order === 2 ? 0.12 : 0.15;
      const around = Math.max(order >= 3 ? 4 : 6, Math.min(48, Math.ceil(circ / stepC)));
      const phase = (i & 1) * (Math.PI / around);

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + phase + (rng() - 0.5) * 0.14;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);

        // Deep English Oak bark ridges & helical fissures + root fluting near ground!
        const furrowFreq = order === 0 ? 11.0 : order === 1 ? 8.0 : 6.0;
        const twist = cy * (order === 0 ? 0.65 : 1.1) + cx * 0.4;
        const ridge = Math.sin(ang * furrowFreq + twist) * 0.5 + 0.5;
        const subRidge = Math.sin(ang * furrowFreq * 2.1 - twist * 1.4) * 0.5 + 0.5;
        const barkRelief = ridge * 0.68 + subRidge * 0.32;

        let localR = rad * (1.0 + (barkRelief - 0.5) * (order <= 1 ? 0.14 : 0.09));
        if (fluteCount > 0 && fluteDepth > 0) {
          const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + g.seed * 0.3)), 2.2);
          localR += flute * fluteDepth * Math.pow(1.0 - t, 1.4);
        }

        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const px = cx + nx * localR;
        const py = cy + ny * localR;
        const pz = cz + nz * localR;

        // Authentic Quercus robur grey-brown fissured bark palette
        const deepCrevice = 0.42 + 0.58 * barkRelief;
        const ageSilver = g.age === 'ancient' ? 0.16 : g.age === 'mature' ? 0.08 : 0.02;
        const rndTone = 0.88 + rng() * 0.24;
        let br = (0.21 + ageSilver * 0.55) * deepCrevice * rndTone;
        let bg = (0.175 + ageSilver * 0.52) * deepCrevice * rndTone;
        let bb = (0.135 + ageSilver * 0.48) * deepCrevice * rndTone;

        let kind = 0; // Bark
        let glyph = order <= 1
          ? (barkRelief < 0.30 ? 13 : barkRelief < 0.56 ? 17 : barkRelief < 0.80 ? 19 : 18) // | # M @
          : (barkRelief < 0.45 ? 17 : barkRelief < 0.78 ? 19 : 16); // # M &

        // Biological damp bark moss on lower shaded/north trunk & root flares (like 8654.jpg & 8656.jpg)
        const northShade = clamp(-nz * 0.55 + ny * 0.45 + 0.25, 0, 1);
        const lowHeight = clamp(1.0 - py / (g.crownBreakY * 1.45), 0, 1);
        const mossChance = g.mossAmount * northShade * lowHeight * (0.45 + 0.55 * (1.0 - barkRelief));
        if (order <= 1 && rng() < mossChance * 0.68) {
          kind = 1; // Moss
          const mv = 0.78 + rng() * 0.38;
          br = 0.11 * mv;
          bg = 0.30 * mv;
          bb = 0.07 * mv;
          glyph = rng() < 0.5 ? 15 : 16; // % &
        } else if (
          // Pale sage-green foliose lichen colonizing older upper horizontal boughs (like 8654.jpg!)
          order >= 1 && order <= 3 && ny > 0.28 && py > g.crownBreakY * 0.85 &&
          rng() < g.lichenAmount * 0.24
        ) {
          kind = 2; // Lichen
          const lv = 0.85 + rng() * 0.26;
          br = 0.44 * lv;
          bg = 0.52 * lv;
          bb = 0.38 * lv;
          glyph = rng() < 0.5 ? 10 : 7; // * ~
        }

        const ao = clamp(0.45 + 0.32 * barkRelief + (py / (14.0 * g.heightScale)) * 0.25, 0.30, 1.0);
        pushPoint(px, py, pz, nx, ny, nz, br, bg, bb, kind, glyph, ptSize, flex, ao, rng());
      }
    }
  };

  // --- 1. Fluted Buttress Root Flares Anchoring into the Ground (like 8651.jpg & 8656.jpg) ---
  for (let rIdx = 0; rIdx < g.rootFlareCount; rIdx++) {
    const baseAng = (rIdx / g.rootFlareCount) * Math.PI * 2 + rRange(-0.28, 0.28);
    const rootLen = g.trunkRadius * rRange(2.1, 3.4);
    const startY = g.trunkRadius * rRange(1.25, 2.15);
    const startR = g.trunkRadius * rRange(0.42, 0.62);

    let px = Math.cos(baseAng) * g.trunkRadius * 0.55;
    let py = startY;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.55;
    let ang = baseAng;
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      ang += rRange(-0.22, 0.22);
      const nx = px + Math.cos(ang) * (rootLen / steps);
      const nz = pz + Math.sin(ang) * (rootLen / steps);
      // Graceful exponential buttress curve plunging cleanly into the turf
      const ny = startY * Math.pow(1.0 - t1, 2.2) - 0.08 * t1;
      emitBranchTube(
        px, py, pz, startR * (1.0 - t0 * 0.72),
        nx, ny, nz, startR * (1.0 - t1 * 0.80),
        0, 0.0, 0.0, 0, 0
      );
      px = nx; py = ny; pz = nz;
    }
    branchCount++;
  }

  // --- 2. Gnarled Fluted Trunk (Order 0) up to Crown Break ---
  const trunkSteps = 10;
  let tx = 0;
  let ty = -0.10;
  let tz = 0;
  let tDirX = g.trunkLeanX;
  let tDirY = 1.0;
  let tDirZ = g.trunkLeanZ;
  [tDirX, tDirY, tDirZ] = normalize3(tDirX, tDirY, tDirZ);

  const trunkSegLen = (g.crownBreakY + 0.15) / trunkSteps;
  for (let i = 0; i < trunkSteps; i++) {
    const t0 = i / trunkSteps;
    const t1 = (i + 1) / trunkSteps;
    // Slight organic gnarl bend along trunk
    tDirX += rRange(-0.04, 0.04) * g.gnarliness;
    tDirZ += rRange(-0.04, 0.04) * g.gnarliness;
    [tDirX, tDirY, tDirZ] = normalize3(tDirX, Math.max(0.86, tDirY), tDirZ);

    const nx = tx + tDirX * trunkSegLen;
    const ny = ty + tDirY * trunkSegLen;
    const nz = tz + tDirZ * trunkSegLen;

    // Classic oak flared base + subtle collar swell right at the crown break!
    const flare0 = 1.0 + 0.42 * Math.pow(1.0 - t0, 2.6) + 0.12 * Math.pow(t0, 4.0);
    const flare1 = 1.0 + 0.42 * Math.pow(1.0 - t1, 2.6) + 0.12 * Math.pow(t1, 4.0);
    const r0 = g.trunkRadius * flare0 * mix(1.0, 0.84, t0);
    const r1 = g.trunkRadius * flare1 * mix(1.0, 0.84, t1);

    emitBranchTube(
      tx, ty, tz, r0,
      nx, ny, nz, r1,
      0, t0 * 0.04, t1 * 0.04,
      g.rootFlareCount,
      g.trunkRadius * 0.34 * Math.pow(1.0 - t0, 1.5)
    );
    tx = nx; ty = ny; tz = nz;
  }
  branchCount++;

  // --- 3. Recursive Sympodial / Zigzag English Oak Crown Brain (Orders 1 -> 4) ---
  const twigTips: TwigTip[] = [];
  const baseScale = 1.0 * g.heightScale;
  const maxOrder = g.age === 'sapling' ? 3 : 4;

  const growLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number
  ) => {
    branchCount++;
    const segs = order === 1 ? 8 : order === 2 ? 6 : order === 3 ? 4 : 3;
    const segLen = length / segs;

    let cx = sx, cy = sy, cz = sz;
    let cdx = dx, cdy = dy, cdz = dz;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.16 : order === 2 ? 0.24 : order === 3 ? 0.30 : 0.25), 0, 1);

    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;

      // Signature English Oak sympodial zigzag elbows + gravity droop on low heavy limbs + phototropism upward!
      const elbow = (order >= 1 ? 0.24 : 0.08) * g.gnarliness;
      cdx += (rng() - 0.5) * elbow + g.windBiasX * 0.06;
      cdz += (rng() - 0.5) * elbow + g.windBiasZ * 0.06;

      // Stately upward-arching English Oak boughs (no drooping spider legs!)
      const gravityDip = order === 1 ? (t0 < 0.35 ? 0.04 : 0.14) : 0.10;
      const phototropism = order >= 2 ? 0.13 : gravityDip;
      cdy += phototropism + (rng() - 0.5) * elbow * 0.62;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.08, 0.95), cdz);

      const nx = cx + cdx * segLen;
      const ny = Math.max(1.35, cy + cdy * segLen);
      const nz = cz + cdz * segLen;

      const r0 = Math.max(0.022, radius * mix(1.0, 0.62, t0));
      const r1 = Math.max(0.018, radius * mix(1.0, 0.62, t1));
      const f0 = mix(flexStart, flexEnd, t0);
      const f1 = mix(flexStart, flexEnd, t1);

      emitBranchTube(cx, cy, cz, r0, nx, ny, nz, r1, order, f0, f1, 0, 0);

      // Lateral sub-branches erupting along mid-limb elbows (classic wide-angled oak forks!)
      if (order < maxOrder && s >= 1 && s < segs - 1) {
        const spawnProb = order === 1 ? 0.68 : order === 2 ? 0.56 : 0.42;
        if (rng() < spawnProb) {
          const sideSign = rng() < 0.5 ? -1 : 1;
          const { u, v } = tangentFrame(cdx, cdy, cdz);
          const phi = rRange(0.55, 1.15) * sideSign;
          const elev = rRange(0.18, 0.62);
          const [bdx, bdy, bdz] = normalize3(
            cdx * 0.58 + u[0] * Math.cos(phi) * 0.72 + v[0] * Math.sin(phi) * 0.45,
            cdy * 0.55 + elev,
            cdz * 0.58 + u[2] * Math.cos(phi) * 0.72 + v[2] * Math.sin(phi) * 0.45
          );
          // Leonardo da Vinci pipe-model child radius scaling
          const childR = Math.max(0.024, r1 * rRange(0.54, 0.70));
          const childL = length * rRange(0.46, 0.66);
          growLimb(nx, ny, nz, bdx, bdy, bdz, childL, childR, order + 1, f1);
        }
      }

      // Record intermediate outer branch tips for fuller billowing oak foliage pads
      if (order >= maxOrder - 1 && s >= segs - 2) {
        twigTips.push({ x: nx, y: ny, z: nz, dx: cdx, dy: cdy, dz: cdz, radius: r1, flex: f1, order });
      }

      cx = nx; cy = ny; cz = nz;
    }

    // Terminal sympodial bifurcation (2-3 twigs fanning outward at the tip!)
    if (order < maxOrder) {
      const forks = order === 1 ? 3 : 2;
      const { u, v } = tangentFrame(cdx, cdy, cdz);
      for (let f = 0; f < forks; f++) {
        const az = (f / forks) * Math.PI * 2 + rRange(-0.45, 0.45);
        const spread = order === 1 ? rRange(0.52, 0.85) : rRange(0.45, 0.78);
        const [fdx, fdy, fdz] = normalize3(
          cdx * 0.66 + (u[0] * Math.cos(az) + v[0] * Math.sin(az)) * spread,
          cdy * 0.62 + (u[1] * Math.cos(az) + v[1] * Math.sin(az)) * spread + 0.22,
          cdz * 0.66 + (u[2] * Math.cos(az) + v[2] * Math.sin(az)) * spread
        );
        // Pipe model: sum(r_child^2) ~= r_parent^2 -> r_child ~= r_parent / sqrt(forks)
        const childR = Math.max(0.020, radius * 0.62 * (0.92 / Math.sqrt(forks)) * rRange(0.88, 1.12));
        const childL = length * rRange(0.56, 0.74);
        growLimb(cx, cy, cz, fdx, fdy, fdz, childL, childR, order + 1, flexEnd);
      }
    } else {
      twigTips.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, radius: Math.max(0.018, radius * 0.6), flex: flexEnd, order });
    }
  };

  // Spawn Primary Boughs radiating upward & outward from the crown break (classic English Oak vase/dome!)
  const crownTopR = g.trunkRadius * 0.84;
  for (let i = 0; i < g.primaryLimbCount; i++) {
    const az = (i / g.primaryLimbCount) * Math.PI * 2 + rRange(-0.22, 0.22);
    // 3 steep central crown leaders + remaining ascending wide boughs (42-68 deg) -> zero center hole!
    const isUpperLeader = i < 3;
    const pitch = isUpperLeader ? rRange(1.02, 1.34) : rRange(0.62, 0.96);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);

    const limbLen = (isUpperLeader ? rRange(4.6, 5.8) : rRange(4.4, 5.6)) * g.spreadScale;
    const limbR = crownTopR * (isUpperLeader ? rRange(0.52, 0.66) : rRange(0.44, 0.58));
    const startY = ty - (isUpperLeader ? 0.0 : rRange(0.10, 0.45));

    growLimb(
      tx + dx * crownTopR * 0.30,
      startY,
      tz + dz * crownTopR * 0.30,
      dx, dy, dz,
      limbLen, limbR,
      1, 0.05
    );
  }

  // --- 4. Compute Crown Bounding Center for Physically Grounded Volumetric Self-Shadowing (AO) ---
  let sumX = 0, sumY = 0, sumZ = 0;
  for (let i = 0; i < twigTips.length; i++) {
    sumX += twigTips[i].x;
    sumY += twigTips[i].y;
    sumZ += twigTips[i].z;
  }
  const tipCount = Math.max(1, twigTips.length);
  const crownCx = sumX / tipCount;
  const crownCy = sumY / tipCount;
  const crownCz = sumZ / tipCount;

  let maxCrownDist = 1.0;
  for (let i = 0; i < twigTips.length; i++) {
    const t = twigTips[i];
    const d = Math.hypot(t.x - crownCx, (t.y - crownCy) * 1.15, t.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 5. Pack Ultra-Dense Compact Pure-ASCII Billowing Oak Foliage Clouds (EXACT 8283.jpg / 8282.jpg look!) ---
  const targetLeaves = Math.round(
    (g.age === 'sapling' ? 42000 : g.age === 'young' ? 88000 : g.age === 'ancient' ? 132000 : 118000) *
    g.foliageFullness
  );
  const leavesPerTip = Math.max(24, Math.min(130, Math.round(targetLeaves / tipCount)));

  // Dense core glyphs (@ # M % &) vs feathery outer-fringe glyphs (* + ~ ; : ,)
  const denseLeafGlyphs = [18, 17, 19, 15, 16]; // @ # M % &
  const fringeLeafGlyphs = [16, 10, 9, 7, 6, 5, 2]; // & * + ~ ; : ,

  for (let i = 0; i < twigTips.length; i++) {
    const tip = twigTips[i];
    // 3 tightly overlapping pillows per twig tip -> lush continuous billowing oak cloud!
    const lobeRadius = (g.age === 'sapling' ? 0.85 : 1.25) * (0.82 + rng() * 0.36);
    const subLobes = [
      [0, 0.16 * lobeRadius, 0, lobeRadius],
      [rRange(-0.52, 0.52) * lobeRadius, rRange(-0.10, 0.30) * lobeRadius, rRange(-0.52, 0.52) * lobeRadius, lobeRadius * 0.82],
      [rRange(-0.52, 0.52) * lobeRadius, rRange(-0.18, 0.24) * lobeRadius, rRange(-0.52, 0.52) * lobeRadius, lobeRadius * 0.78],
    ];

    for (let k = 0; k < leavesPerTip; k++) {
      const lobe = subLobes[k % 3];
      const u1 = rng();
      const u2 = rng();
      const theta = u1 * Math.PI * 2;
      const cosPhi = 2 * u2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const normR = Math.pow(rng(), 0.48);
      const shellR = lobe[3] * (0.18 + 0.82 * normR);

      const lx = tip.x + lobe[0] + sinPhi * Math.cos(theta) * shellR * 1.18;
      const ly = tip.y + lobe[1] + cosPhi * shellR * 0.80;
      const lz = tip.z + lobe[2] + sinPhi * Math.sin(theta) * shellR * 1.18;

      const [lnx, lny, lnz] = normalize3(
        sinPhi * Math.cos(theta) * 0.58 + (lx - crownCx) / maxCrownDist * 0.42,
        cosPhi * 0.52 + (ly - crownCy) / maxCrownDist * 0.48 + 0.20,
        sinPhi * Math.sin(theta) * 0.58 + (lz - crownCz) / maxCrownDist * 0.42
      );

      // Deep volumetric interior shadow cavities + bright sunlit outer lobes (just like 8283.jpg & 8282.jpg!)
      const crownDistNorm = clamp(
        Math.hypot(lx - crownCx, (ly - crownCy) * 1.12, lz - crownCz) / (maxCrownDist + lobeRadius * 0.6),
        0, 1
      );
      const lobeOuter = clamp(shellR / lobe[3], 0, 1);
      const heightShade = clamp((ly - g.crownBreakY) / (maxY - g.crownBreakY + 0.5), 0, 1);
      const ao = clamp(0.14 + 0.48 * crownDistNorm + 0.24 * lobeOuter + 0.16 * heightShade, 0.12, 1.0);

      // Rich vibrant English Oak green palette (deep shadow pine-emerald -> bright sunlit meadow-leaf green)
      const sunExpose = clamp(ao * 0.68 + lny * 0.32, 0, 1);
      const rndHue = rng();
      const baseR = mix(0.035, 0.30, sunExpose) * (0.86 + rndHue * 0.28);
      const baseG = mix(0.165, 0.58, sunExpose) * (0.88 + rndHue * 0.24);
      const baseB = mix(0.028, 0.10, sunExpose) * (0.84 + rndHue * 0.28);

      const isCatkin = (k === 0 && rng() < 0.12);
      const kind = isCatkin ? 4 : 3;
      const isFringe = lobeOuter > 0.80 && rng() < 0.55;
      const glyph = isCatkin
        ? 5
        : isFringe
          ? fringeLeafGlyphs[Math.floor(rng() * fringeLeafGlyphs.length)]
          : denseLeafGlyphs[Math.floor(rng() * denseLeafGlyphs.length)];
      // Compact overlapping pure-ASCII character size so glyphs weave together densely with ZERO circle backdrop!
      const ptSize = isCatkin ? 0.16 : isFringe ? rRange(0.20, 0.28) : rRange(0.24, 0.34);

      // Outer sunlit leaves turn autumn gold & shed earlier; sheltered inner leaves linger longer!
      const phenoSeed = clamp(sunExpose * 0.58 + rng() * 0.42, 0.0, 1.0);
      pushPoint(
        lx, ly, lz,
        lnx, lny, lnz,
        baseR, baseG, baseB,
        kind, glyph, ptSize,
        clamp(tip.flex * (0.85 + 0.25 * lobeOuter), 0.2, 1.0),
        ao, phenoSeed
      );
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / OAK_FLOAT_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// WebGL2 Shaders: Atmospheric Sky + Grounded Meadow Pad + Ultra-Dense ASCII Oak + Weather Particles
// ==============================================================================
const SKY_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamFwd;
uniform float uAspect;
uniform float uTanHalf;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform float uStorm;
uniform float uTime;
out vec4 outColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0;
  vec3 rd = normalize(uCamFwd + uCamRight * (ndc.x * uAspect * uTanHalf) + uCamUp * (ndc.y * uTanHalf));
  float up = clamp(rd.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.55));

  // Soft passing cumulus clouds above the horizon
  if (rd.y > 0.03) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.95, 0.96, 0.99), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  // Solar / lunar atmospheric glow
  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 22.0) * 0.32 + pow(sunDot, 280.0) * 1.4) * (1.0 - uStorm * 0.7);

  // Subtle dark ground fade below horizon
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.09, 0.05), clamp(-rd.y * 4.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  sky = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(sky, 1.0);
}
`;

const GROUND_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vWorldPos;
void main() {
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const GROUND_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uHorizonCol;
uniform float uSeason;
uniform float uWet;
uniform float uSnow;
uniform float uCrownRadius;
uniform vec2 uRes;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
out vec4 outColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float r = length(vWorldPos.xz);
  if (r > 36.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.28);
  float n2 = noise2(vWorldPos.xz * 1.9);
  float fibers = noise2(vWorldPos.xz * 14.0);

  // Living seasonal meadow turf under the oak (emerald summer -> golden autumn leaf carpet -> frosted winter)
  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.84, 0.96, uSeason));
  float win = smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason));
  win = clamp(win, 0.0, 1.0);

  vec3 emeraldTurf = mix(vec3(0.055, 0.27, 0.075), vec3(0.18, 0.42, 0.10), n1 * 0.65 + fibers * 0.35);
  vec3 autumnTurf  = mix(vec3(0.24, 0.20, 0.07), vec3(0.46, 0.24, 0.08), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.15, 0.17, 0.11), vec3(0.25, 0.24, 0.17), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.78);
  col = mix(col, winterTurf, win * 0.72);

  // Fallen golden-russet oak leaf carpet directly beneath the crown in Autumn!
  float underCrown = 1.0 - smoothstep(uCrownRadius * 0.45, uCrownRadius * 1.15, r);
  float leafLitter = underCrown * smoothstep(0.56, 0.80, uSeason) * smoothstep(0.32, 0.75, n2);
  col = mix(col, mix(vec3(0.48, 0.23, 0.06), vec3(0.72, 0.42, 0.10), fibers), leafLitter * 0.75);

  // Rich soil & root-collar mulch right around the oak's buttress roots
  float rootMulch = 1.0 - smoothstep(0.8, 2.5, r);
  col = mix(col, vec3(0.11, 0.08, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.62);

  // Snow blanket when snow weather is active
  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  // Grounded soft directional cast shadow of the oak canopy!
  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.26) * (uCrownRadius * 0.62);
  float shDist = length(vWorldPos.xz - shCenter);
  float canopyDensity = mix(1.0, 0.34, win);
  float castShad = 1.0 - (1.0 - smoothstep(uCrownRadius * 0.35, uCrownRadius * 1.18, shDist)) * 0.62 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.4, uCrownRadius * 0.72, r)) * 0.34;

  vec3 lit = col * (uSkyCol * 0.48 * contactAo + uSunCol * max(L.y, 0.0) * 0.92 * castShad);
  float edgeFade = smoothstep(20.0, 35.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));

  // Subtle Pixel-Level Pure-ASCII ground matrix
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cellUv = fract(frag / vec2(3.2, 4.2));
  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float gid = clamp(floor(2.0 + lum * 10.0), 1.0, uGlyphCount - 1.0);
  float stroke = texture(uAtlas, vec2((gid + mix(0.1, 0.9, cellUv.x)) / uGlyphCount, mix(0.08, 0.92, cellUv.y))).r;
  srgb = mix(srgb * 0.90, min(srgb * 1.10, vec3(1.0)), stroke);

  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

const OAK_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..4), y=glyphId, z=size(m), w=flex(0..1)
layout(location = 4) in vec2 aLife; // x=ao, y=phenoSeed(0..1)

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason;      // 0..1 annual cycle
uniform float uWind;        // 0..1 wind strength
uniform float uWet;         // 0..1 rain wetness
uniform float uSnow;        // 0..1 snow accumulation
uniform float uBareMode;    // 1.0 hides leaves to inspect pure skeleton
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float ao = aLife.x;
  float pSeed = aLife.y;

  vDiscard = 0.0;
  float leafScale = 1.0;
  vec3 albedo = aColor;

  // --- LIVING ANNUAL PHENOLOGY CYCLE (0.0 Spring -> 0.4 Summer -> 0.68 Autumn -> 0.92 Winter) ---
  if (kind > 2.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Spring Oak Catkins: bloom only during Spring (0.04 .. 0.24)
      float springBloom = smoothstep(0.04, 0.11, uSeason) * (1.0 - smoothstep(0.18, 0.25, uSeason));
      if (springBloom < 0.05) vDiscard = 1.0;
      albedo = vec3(0.76, 0.74, 0.34);
      leafScale = 0.65 + 0.45 * springBloom;
    } else {
      // Oak Foliage Lifecycle
      // 1. Spring budburst (0.0 .. 0.22): buds open progressively by phenoSeed
      float budOpen = smoothstep(0.02 + pSeed * 0.10, 0.12 + pSeed * 0.12, uSeason);
      // 2. Autumn leaf drop (0.64 .. 0.86): outer sunlit leaves drop first, ~4% marcescent bronze cling in winter!
      float marcescent = step(0.96, pSeed);
      float dropT = smoothstep(0.64 + (1.0 - pSeed) * 0.14, 0.74 + (1.0 - pSeed) * 0.14, uSeason);
      float alive = budOpen * (1.0 - dropT * (1.0 - marcescent));

      if (alive < 0.08) {
        vDiscard = 1.0;
      }
      leafScale = clamp(0.45 + 0.55 * alive, 0.45, 1.0);

      // Spring tender chartreuse-lime flush -> Rich Summer emerald
      float springTint = (1.0 - smoothstep(0.10, 0.28, uSeason));
      vec3 springLime = vec3(0.30, 0.58, 0.11) * (0.75 + 0.4 * pSeed);
      albedo = mix(albedo, springLime, springTint * 0.78);

      // Autumn Quercus robur golden-amber -> russet-copper senescence
      float autStart = 0.48 + (1.0 - pSeed) * 0.12;
      float autProg = smoothstep(autStart, autStart + 0.16, uSeason);
      vec3 goldCol   = vec3(0.76, 0.52, 0.09);
      vec3 russetCol = vec3(0.56, 0.22, 0.06);
      vec3 dryBronze = vec3(0.36, 0.20, 0.09);
      vec3 autCol = mix(goldCol, russetCol, smoothstep(0.25, 0.85, autProg));
      autCol = mix(autCol, dryBronze, smoothstep(0.76, 0.90, uSeason));
      albedo = mix(albedo, autCol * (0.72 + 0.5 * ao), autProg * 0.94);
    }
  }

  // --- HIERARCHICAL LIVING WIND & WEATHER PHYSICS ---
  vec3 pos = aPos;
  float hFactor = clamp(pos.y / 12.0, 0.0, 1.0);
  // Traveling atmospheric gust wave across the crown
  float gust = sin(uTime * (1.2 + uWind * 1.6) + pos.x * 0.22 + pos.z * 0.16) * 0.65
             + sin(uTime * (2.6 + uWind * 2.2) - pos.x * 0.45 + pos.y * 0.30) * 0.35;
  float bendAmp = (0.04 + uWind * 0.52) * flex * (0.35 + 0.65 * hFactor);
  pos.x += (gust + uWind * 0.55) * bendAmp;
  pos.z += (gust * 0.48) * bendAmp;
  // Subtle downward droop under heavy wind + rain weight
  pos.y -= (uWind * 0.14 + uWet * 0.08) * flex * hFactor;

  if (kind > 2.5) {
    // High-frequency individual oak leaf flutter in the breeze
    float flt = sin(uTime * (4.2 + uWind * 5.8) + pSeed * 25.0 + pos.x * 2.4 + pos.z * 2.1);
    float fAmp = (0.012 + uWind * 0.075) * flex;
    pos.x += flt * fAmp;
    pos.y += cos(uTime * (3.6 + uWind * 4.5) + pSeed * 19.0) * fAmp * 0.7;
  }

  // Wet bark/leaves darken slightly; snow accumulates on upward-facing boughs & crown shelves!
  albedo *= mix(1.0, 0.74, uWet * 0.55);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, aNormal.y) * (kind < 2.5 ? 0.92 : 0.78);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowCoat);

  // --- PHYSICALLY GROUNDED LIGHTING + TRANSLUCENT LEAF SUBSURFACE GLOW ---
  vec3 N = normalize(aNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);

  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.32) / 1.32, 0.0, 1.0);
  // Warm sunlit translucency when sunlight shines through oak leaves toward the viewer!
  float sss = (kind > 2.5) ? pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.28 + 0.55 * ao) : 0.0;
  vec3 sssCol = albedo * vec3(1.45, 1.25, 0.55) * sss * max(L.y + 0.2, 0.0);

  // Wet specular sheen on rain-soaked bark & glossy oak leaves
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(18.0, 64.0, uWet)) * (0.04 + 0.38 * uWet);

  vec3 hemi = mix(vec3(0.06, 0.09, 0.05), uSkyCol, N.y * 0.5 + 0.5) * 0.52;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct) * ao + sssCol * uSunCol + uSunCol * spec * ao;

  lit = lit / (lit + vec3(0.76));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.5);
  // Crisp Pure-ASCII character scale (exact HyperTree proportions — no circles!)
  float ptSize = clamp((baseSize * leafScale * uProjScale) / dist, 2.0, 32.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const OAK_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;
  // 100% PURE-ASCII GLYPH CUTOUT — ZERO CIRCLES, ZERO DISCS, ZERO BACKDROPS!
  if (vPointSize >= 3.2) {
    vec2 uv = gl_PointCoord;
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(uv.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(uv.y, 0.02, 0.98);
    float stroke = texture(uAtlas, vec2(u, v)).r;
    if (stroke < 0.34) discard;
    // Slight bright crisp ink highlight on the core of each ASCII stroke
    vec3 col = mix(vColor * 0.90, min(vColor * 1.08, vec3(1.0)), smoothstep(0.34, 0.78, stroke));
    outColor = vec4(col, 1.0);
  } else {
    // Sub-3px distant LOD micro-glyph pixel (prevents aliasing sparkle far away)
    outColor = vec4(vColor, 1.0);
  }
}
`;

// Falling Autumn Leaves / Rain Streaks / Drifting Snowflakes (Pure-ASCII Weather Particles!)
const PARTICLE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed; // x=px, y=py, z=pz, w=phase

uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform float uMode; // 0=none, 1=autumn leaves, 2=rain, 3=snow
uniform float uWind;

out vec3 vColor;
out float vGlyphId;
out float vActive;

void main() {
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;

  if (uMode > 1.5 && uMode < 2.5) {
    // Rain streaks
    float t = fract(ph + uTime * 1.35);
    p.y = mix(22.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.68, 0.78, 0.90);
    vGlyphId = 11.0; // '/'
    gl_PointSize = clamp((0.18 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 3.0, 12.0);
  } else if (uMode > 2.5) {
    // Snowflakes
    float t = fract(ph + uTime * 0.14);
    p.y = mix(20.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.4 + t * uWind * 3.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.2;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 10.0; // '*'
    gl_PointSize = clamp((0.16 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 3.0, 11.0);
  } else {
    // Spiraling Autumn Oak Leaves detaching from the crown!
    float t = fract(ph + uTime * (0.09 + uWind * 0.07));
    p.y = mix(11.5, 0.08, t);
    p.x += sin(uTime * 1.8 + ph * 22.0) * 1.2 + t * (1.2 + uWind * 5.2);
    p.z += cos(uTime * 1.5 + ph * 19.0) * 1.0 + t * uWind * 1.8;
    vColor = mix(vec3(0.86, 0.56, 0.12), vec3(0.66, 0.24, 0.07), fract(ph * 7.3));
    vGlyphId = (fract(ph * 3.7) < 0.5) ? 7.0 : 2.0; // ~ or ,
    gl_PointSize = clamp((0.20 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 3.5, 14.0);
  }

  gl_Position = uViewProj * vec4(p, 1.0);
  if (vActive < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
  }
}
`;

const PARTICLE_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vGlyphId;
in float vActive;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
out vec4 outColor;
void main() {
  if (vActive < 0.5) discard;
  float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
  float u = (g + mix(0.08, 0.92, gl_PointCoord.x)) / uGlyphCount;
  float v = mix(0.08, 0.92, gl_PointCoord.y);
  float stroke = texture(uAtlas, vec2(u, v)).r;
  if (stroke < 0.22) discard;
  outColor = vec4(vColor, stroke * 0.92);
}
`;

// --- Matrix & GL Helpers ---
function perspectiveMat4(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function lookAtMat4(eye: [number, number, number], target: [number, number, number]): {
  view: Float32Array;
  right: [number, number, number];
  up: [number, number, number];
  fwd: [number, number, number];
} {
  let fx = target[0] - eye[0];
  let fy = target[1] - eye[1];
  let fz = target[2] - eye[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;

  let rx = -fz;
  let ry = 0;
  let rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;

  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const view = new Float32Array([
    rx, ux, -fx, 0,
    ry, uy, -fy, 0,
    rz, uz, -fz, 0,
    -(rx * eye[0] + ry * eye[1] + rz * eye[2]),
    -(ux * eye[0] + uy * eye[1] + uz * eye[2]),
    fx * eye[0] + fy * eye[1] + fz * eye[2],
    1,
  ]);
  return { view, right: [rx, ry, rz], up: [ux, uy, uz], fwd: [fx, fy, fz] };
}

function mulMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function compileProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const compile = (type: number, src: string): WebGLShader => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error('Failed to create shader');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'unknown shader error';
      gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'unknown link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function buildOakAsciiAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cellW = 36;
  const cellH = 36;
  const count = OAK_GLYPHS.length;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * count;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '900 34px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    ctx.fillText(OAK_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
  }
  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create atlas');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export class EnglishOakLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: OakLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private oakProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private oakVao: WebGLVertexArrayObject;
  private oakVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private oak: GeneratedOakCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.14;
  private orbitDist = 24.5;
  private orbitTarget: [number, number, number] = [0, 6.4, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: OakLabState = {
    seed: 202612,
    age: 'mature',
    seasonPhase: 0.38, // Lush full summer emerald by default!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    bareSkeleton: false,
    pointCount: 0,
    branchCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: OakLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for English Oak Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.oakProg = compileProgram(gl, OAK_VS, OAK_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildOakAsciiAtlas(gl);

    const skyVao = gl.createVertexArray();
    const gVao = gl.createVertexArray();
    const gVbo = gl.createBuffer();
    const oVao = gl.createVertexArray();
    const oVbo = gl.createBuffer();
    const pVao = gl.createVertexArray();
    const pVbo = gl.createBuffer();
    if (!skyVao || !gVao || !gVbo || !oVao || !oVbo || !pVao || !pVbo) {
      throw new Error('Failed to create WebGL2 buffers');
    }
    this.skyVao = skyVao;
    this.groundVao = gVao;
    this.groundVbo = gVbo;
    this.oakVao = oVao;
    this.oakVbo = oVbo;
    this.partVao = pVao;
    this.partVbo = pVbo;

    this.initGroundMesh();
    this.initParticles();
    this.oak = generateEnglishOak(this.state.seed, this.state.age);
    this.uploadOakMesh();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 38.0;
    const verts = new Float32Array([
      -s, 0, -s,   s, 0, -s,   s, 0,  s,
      -s, 0, -s,   s, 0,  s,  -s, 0,  s,
    ]);
    gl.bindVertexArray(this.groundVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.groundVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    gl.bindVertexArray(null);
  }

  private initParticles(): void {
    const gl = this.gl;
    const rng = createRng(77123);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 16.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 14.0;
      data[i * 4 + 2] = Math.sin(ang) * rad;
      data[i * 4 + 3] = rng();
    }
    gl.bindVertexArray(this.partVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.bindVertexArray(null);
  }

  private uploadOakMesh(): void {
    const gl = this.gl;
    const strideBytes = OAK_FLOAT_STRIDE * 4;
    gl.bindVertexArray(this.oakVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.oakVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.data, gl.STATIC_DRAW);

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, strideBytes, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, strideBytes, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, strideBytes, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, strideBytes, 36);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 2, gl.FLOAT, false, strideBytes, 52);
    gl.bindVertexArray(null);

    this.state.pointCount = this.oak.pointCount;
    this.state.branchCount = this.oak.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: OakAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.oak = generateEnglishOak(this.state.seed, this.state.age);
    this.uploadOakMesh();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    const nextSeed = Math.floor(Math.random() * 900000 + 100000);
    this.regenerate(nextSeed, this.state.age);
  }

  public setAge(age: OakAgeStage): void {
    this.regenerate(this.state.seed, age);
  }

  public setSeason(phase: number): void {
    this.state.seasonPhase = ((phase % 1) + 1) % 1;
    this.state.autoCycle = false;
    this.onUpdate?.(this.state);
  }

  public toggleAutoCycle(): void {
    this.state.autoCycle = !this.state.autoCycle;
    this.onUpdate?.(this.state);
  }

  public setWeather(w: OakWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: OakTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: OakCamPreset): void {
    this.state.camPreset = preset;
    const h = this.oak.maxY;
    const r = this.oak.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.46, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.10;
      this.orbitDist = Math.max(11.0, Math.max(h * 1.45, r * 2.45));
    } else if (preset === 'under') {
      // Looking up into the gnarled boughs & sunlit oak crown (like 8651.jpg & 8657.jpg!)
      this.orbitTarget = [0, this.oak.genome.crownBreakY + 2.4, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.34;
      this.orbitDist = Math.max(5.5, r * 0.95);
    } else if (preset === 'bark') {
      // Close-up of fluted buttress root flares, bark fissures & moss
      this.orbitTarget = [0, this.oak.genome.crownBreakY * 0.62, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.6, this.oak.genome.trunkRadius * 6.8);
    } else {
      // Overhead crown canopy silhouette
      this.orbitTarget = [0, h * 0.55, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(12.0, r * 2.55);
    }
    this.onUpdate?.(this.state);
  }

  private bindControls(): void {
    const el = this.canvas;
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    el.addEventListener('pointermove', (e) => {
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist > 1) {
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 2.4, 48.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.52, 1.42);
    });

    const up = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.lastPinchDist = 0;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 2.4, 48.0);
      },
      { passive: false }
    );
  }

  private resizeIfNeeded(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  public start(): void {
    this.startMs = performance.now();
    this.lastMs = this.startMs;
    const loop = (now: number) => {
      this.rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000));
      this.lastMs = now;
      if (this.state.autoCycle) {
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.035) % 1.0;
      }
      this.render((now - this.startMs) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private getLighting(): {
    sunDir: [number, number, number];
    sunCol: [number, number, number];
    skyCol: [number, number, number];
    zenithCol: [number, number, number];
    horizonCol: [number, number, number];
  } {
    const storm = this.state.weather === 'storm' ? 0.85 : this.state.weather === 'rain' ? 0.55 : this.state.weather === 'snow' ? 0.45 : 0.0;
    let sunDir: [number, number, number] = [0.58, 0.72, 0.38];
    let sunCol: [number, number, number] = [1.55, 1.48, 1.32];
    let skyCol: [number, number, number] = [0.42, 0.68, 1.05];
    let zenithCol: [number, number, number] = [0.16, 0.44, 0.88];
    let horizonCol: [number, number, number] = [0.68, 0.82, 0.94];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 0.98, 0.64];
      skyCol = [0.48, 0.52, 0.84];
      zenithCol = [0.16, 0.24, 0.54];
      horizonCol = [0.84, 0.60, 0.50];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.82, 0.28, 0.50];
      sunCol = [1.72, 1.16, 0.62];
      skyCol = [0.42, 0.58, 0.92];
      zenithCol = [0.18, 0.34, 0.68];
      horizonCol = [0.86, 0.68, 0.48];
    } else if (this.state.timePreset === 'night') {
      sunDir = [-0.42, 0.62, 0.66];
      sunCol = [0.24, 0.34, 0.56];
      skyCol = [0.06, 0.10, 0.20];
      zenithCol = [0.02, 0.03, 0.08];
      horizonCol = [0.06, 0.09, 0.16];
    }

    if (storm > 0.01) {
      sunCol = [mix(sunCol[0], 0.45, storm), mix(sunCol[1], 0.48, storm), mix(sunCol[2], 0.54, storm)];
      zenithCol = [mix(zenithCol[0], 0.16, storm), mix(zenithCol[1], 0.20, storm), mix(zenithCol[2], 0.26, storm)];
      horizonCol = [mix(horizonCol[0], 0.38, storm), mix(horizonCol[1], 0.42, storm), mix(horizonCol[2], 0.48, storm)];
    }

    return { sunDir, sunCol, skyCol, zenithCol, horizonCol };
  }

  private render(elapsed: number, dt: number): void {
    this.resizeIfNeeded();
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const aspect = w / Math.max(1, h);

    const cp = Math.cos(this.orbitPitch);
    const sp = Math.sin(this.orbitPitch);
    const cy = Math.cos(this.orbitYaw);
    const sy = Math.sin(this.orbitYaw);
    const eye: [number, number, number] = [
      this.orbitTarget[0] + sy * cp * this.orbitDist,
      Math.max(0.55, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (48 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.15, 220.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.10 :
      this.state.weather === 'breeze' ? 0.34 :
      this.state.weather === 'rain' ? 0.48 :
      this.state.weather === 'snow' ? 0.26 : 0.96;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    gl.viewport(0, 0, w, h);
    gl.clearColor(0.03, 0.04, 0.07, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Atmospheric Sky Dome
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamRight'), cam.right);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamUp'), cam.up);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamFwd'), cam.fwd);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTanHalf'), tanHalf);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), light.zenithCol);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStorm'), storm);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.bindVertexArray(this.skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    // 2. Grounded Emerald Meadow Turf Disc with Soft Cast Oak Shadow
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.groundProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.groundProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uCamPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.oak.crownRadius);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uRes'), w, h);
    gl.uniform1i(gl.getUniformLocation(this.groundProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uGlyphCount'), OAK_GLYPHS.length);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. Ultra-Dense Compact 3D Pure-ASCII English Oak
    gl.disable(gl.BLEND);
    gl.useProgram(this.oakProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.oakProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.oakProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uGlyphCount'), OAK_GLYPHS.length);
    gl.bindVertexArray(this.oakVao);
    gl.drawArrays(gl.POINTS, 0, this.oak.pointCount);

    // 4. Living Atmospheric Pure-ASCII Particles (Falling Autumn Leaves / Rain / Snow)
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (this.state.seasonPhase > 0.56 && this.state.seasonPhase < 0.84 && !this.state.bareSkeleton) pMode = 1.0;

    if (pMode > 0.5) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(this.partProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.partProg, 'uViewProj'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uProjScale'), projScale);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uMode'), pMode);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uWind'), wind);
      gl.uniform1i(gl.getUniformLocation(this.partProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), OAK_GLYPHS.length);
      gl.bindVertexArray(this.partVao);
      gl.drawArrays(gl.POINTS, 0, this.partCount);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    gl.bindVertexArray(null);

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.35) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onUpdate?.(this.state);
    }
  }
}
