// PIXELASCIILL Asset Workshop — Living Botanical Engine #1: English Oak (Quercus robur)
// True Living Nature Architecture (Hardware-Instanced 3D Curved Leaves, Flowers & Fruits):
//   1. Real 3D Curved Oak Leaves (ZERO flat intersecting cards, ZERO cartoon outlines!):
//      - Every single leaf is an arched, V-cupped 3D mesh anchored at its petiole stem on a shoot bud.
//      - Arranged via authentic spiral/whorled phyllotaxis (golden-angle 137.5° divergence) so each
//        leaf occupies its own 3D space and fans outward toward sunlight instead of slicing through neighbors.
//      - Photographic organic leaf texture: soft rounded Quercus robur lobes + basal auricles, natural
//        chlorophyll mottling, fine tertiary veins, and glaucous pale blue-green undersides.
//   2. True Biological Lifecycle (ZERO sudden popping or disappearing!):
//      - SPRING CATKINS (Flowers): Drooping yellow-green flower tassels grow from buds in Spring,
//        sway in the breeze, pollinate, then detach and fall under gravity.
//      - SPRING BUDBURST: Every 3D leaf slowly unfurls & expands outward from its twig bud (bronze-lime -> emerald).
//      - PEDUNCULATE ACORNS (Fruits): Real 3D acorns on long slender stalks grow from tiny green buds
//        in Summer -> plump green -> glossy chestnut-brown in Autumn -> detach and fall under gravity onto the grass!
//      - REAL GRAVITY LEAF FALL: In Autumn, leaves shift patchily (green/gold/russet/brown), then each
//        leaf genuinely detaches from its twig, tumbles & spirals down under gravity + wind, and lands
//        to rest naturally on the meadow turf (before decomposing in late Winter).
//   3. Deeply Fissured Matte Grey-Brown Bark & Sculptural Gnarled Skeleton + Pixel-Level Pure-ASCII Matrix.

export type OakAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type OakWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type OakTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type OakCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type OakAsciiMode = 'ultra' | 'pixel' | 'cinema';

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
  lowBoughCount: number;
  upperLeaderCount: number;
  gnarliness: number;
  foliageFullness: number;
  mossAmount: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface OakLabState {
  seed: number;
  age: OakAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: OakWeather;
  timePreset: OakTimePreset;
  camPreset: OakCamPreset;
  asciiMode: OakAsciiMode;
  bareSkeleton: boolean;
  woodTris: number;
  leafCount: number;
  acornCount: number;
  catkinCount: number;
  branchCount: number;
  fps: number;
}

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
  const windStr = rRange(0.02, 0.10);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(10, 18)),
      heightScale: rRange(0.45, 0.54),
      spreadScale: rRange(0.42, 0.52),
      trunkRadius: rRange(0.20, 0.26),
      crownBreakY: rRange(1.85, 2.35),
      trunkLeanX: rRange(-0.05, 0.05),
      trunkLeanZ: rRange(-0.05, 0.05),
      rootFlareCount: Math.floor(rRange(4, 6)),
      lowBoughCount: 3,
      upperLeaderCount: 2,
      gnarliness: rRange(0.35, 0.50),
      foliageFullness: rRange(0.90, 1.04),
      mossAmount: rRange(0.15, 0.30),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(42, 68)),
      heightScale: rRange(0.76, 0.86),
      spreadScale: rRange(0.74, 0.86),
      trunkRadius: rRange(0.44, 0.56),
      crownBreakY: rRange(2.85, 3.45),
      trunkLeanX: rRange(-0.06, 0.06),
      trunkLeanZ: rRange(-0.06, 0.06),
      rootFlareCount: Math.floor(rRange(5, 7)),
      lowBoughCount: 4,
      upperLeaderCount: 2,
      gnarliness: rRange(0.50, 0.68),
      foliageFullness: rRange(0.96, 1.10),
      mossAmount: rRange(0.25, 0.45),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(320, 520)),
      heightScale: rRange(1.06, 1.16),
      spreadScale: rRange(1.12, 1.24),
      trunkRadius: rRange(1.02, 1.28),
      crownBreakY: rRange(3.15, 3.85),
      trunkLeanX: rRange(-0.09, 0.09),
      trunkLeanZ: rRange(-0.09, 0.09),
      rootFlareCount: Math.floor(rRange(7, 9)),
      lowBoughCount: 5,
      upperLeaderCount: 3,
      gnarliness: rRange(0.82, 1.04),
      foliageFullness: rRange(1.00, 1.14),
      mossAmount: rRange(0.45, 0.72),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  return {
    seed, age,
    ageYears: Math.round(rRange(135, 210)),
    heightScale: rRange(0.98, 1.08),
    spreadScale: rRange(0.96, 1.08),
    trunkRadius: rRange(0.72, 0.88),
    crownBreakY: rRange(3.25, 3.95),
    trunkLeanX: rRange(-0.07, 0.07),
    trunkLeanZ: rRange(-0.07, 0.07),
    rootFlareCount: Math.floor(rRange(6, 8)),
    lowBoughCount: 4,
    upperLeaderCount: 3,
    gnarliness: rRange(0.64, 0.84),
    foliageFullness: rRange(0.98, 1.12),
    mossAmount: rRange(0.30, 0.52),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

export const WOOD_FLOAT_STRIDE = 10;
// Per-instance buffer for individual 3D curved oak leaves (12 floats = 48 bytes):
//   0..2 : stemPos (x, y, z) on the twig bud
//   3..5 : leafDir (dx, dy, dz) outward phototropic axis
//   6    : scale (leaf length in meters, 0.24..0.52)
//   7    : roll (axial twist radians)
//   8    : ao (0.18..1.0)
//   9    : flex (0.25..1.0)
//  10    : phenoSeed (0..1)
//  11    : variant (0..1 -> selects leaf tint & autumn patch variation)
export const LEAF_INST_STRIDE = 12;

// Per-instance buffer for 3D hanging Pedunculate Acorns & Spring Catkins (8 floats = 32 bytes):
//   0..2 : attachPos (x, y, z) on twig
//   3    : scale
//   4    : yaw
//   5    : ao
//   6    : flex
//   7    : phenoSeed (0..1)
export const ORGAN_INST_STRIDE = 8;

export const PIXEL_ASCII_GLYPHS = ' .,:;irsXA253hMH#';

interface ShootNode {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  flex: number;
  radius: number;
}

export interface GeneratedOakData {
  genome: OakGenome;
  woodVerts: Float32Array;
  woodIndices: Uint32Array;
  leafInstances: Float32Array;
  leafCount: number;
  acornInstances: Float32Array;
  acornCount: number;
  catkinInstances: Float32Array;
  catkinCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generateLivingEnglishOak(seed: number, age: OakAgeStage): GeneratedOakData {
  const g = createOakGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const wVerts: number[] = [];
  const wIdx: number[] = [];
  const shoots: ShootNode[] = [];
  let branchCount = 0;
  let maxY = 2.0;

  interface TubeNode {
    x: number; y: number; z: number;
    r: number;
    flex: number;
    v: number;
    fluteAmt: number;
  }

  const emitTubeChain = (nodes: TubeNode[], sides: number, order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;
    const baseVert = wVerts.length / WOOD_FLOAT_STRIDE;
    const ringStride = sides + 1;

    for (let i = 0; i < nodes.length; i++) {
      const cur = nodes[i];
      const prev = nodes[Math.max(0, i - 1)];
      const next = nodes[Math.min(nodes.length - 1, i + 1)];
      const [tx, ty, tz] = normalize3(next.x - prev.x, next.y - prev.y, next.z - prev.z);
      const { u, v } = tangentFrame(tx, ty, tz);

      for (let j = 0; j <= sides; j++) {
        const uFrac = j / sides;
        const ang = uFrac * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);

        let localR = cur.r;
        if (fluteCount > 0 && cur.fluteAmt > 0.001) {
          const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + g.seed * 0.25)), 1.8);
          localR += flute * cur.fluteAmt;
        }
        localR *= 1.0 + Math.sin(ang * 3.0 + cur.v * 0.9) * 0.045 + Math.cos(ang * 5.0 - cur.v * 0.6) * 0.025;

        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const px = cur.x + nx * localR;
        const py = cur.y + ny * localR;
        const pz = cur.z + nz * localR;
        if (py > maxY) maxY = py;

        const circumScale = Math.max(1.0, cur.r * 5.5);
        wVerts.push(px, py, pz, nx, ny, nz, uFrac * circumScale, cur.v, cur.flex, order);
      }
    }

    for (let i = 0; i < nodes.length - 1; i++) {
      const r0 = baseVert + i * ringStride;
      const r1 = baseVert + (i + 1) * ringStride;
      for (let j = 0; j < sides; j++) {
        wIdx.push(r0 + j, r1 + j, r0 + j + 1);
        wIdx.push(r0 + j + 1, r1 + j, r1 + j + 1);
      }
    }
  };

  // --- 1. Sturdy Buttress Root Flares Embedded Inside Lower Trunk ---
  for (let r = 0; r < g.rootFlareCount; r++) {
    const baseAng = (r / g.rootFlareCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const rootLen = g.trunkRadius * rRange(2.1, 3.1);
    const startY = g.trunkRadius * rRange(1.10, 1.65);
    const startR = g.trunkRadius * rRange(0.44, 0.58);
    const nodes: TubeNode[] = [];

    nodes.push({ x: 0, y: startY + 0.22, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 });
    let px = Math.cos(baseAng) * g.trunkRadius * 0.34;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.34;
    let ang = baseAng;
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      ang += rRange(-0.18, 0.18);
      px += Math.cos(ang) * (rootLen / steps);
      pz += Math.sin(ang) * (rootLen / steps);
      const py = startY * Math.pow(1.0 - t, 2.2) - 0.18 * t;
      nodes.push({
        x: px, y: py, z: pz,
        r: Math.max(0.05, startR * (1.0 - t * 0.84)),
        flex: 0.0,
        v: t * 2.4,
        fluteAmt: 0.0,
      });
    }
    emitTubeChain(nodes, 9, 0, 0);
  }

  // --- 2. Tall, Sturdy, Deeply Fluted English Oak Trunk (Order 0) ---
  const trunkNodes: TubeNode[] = [];
  const trunkSteps = 10;
  let tx = 0, ty = -0.18, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.crownBreakY + 0.35) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.48 * Math.pow(1.0 - t, 2.4) + 0.14 * Math.pow(t, 3.8);
    const topCap = i === trunkSteps ? 0.54 : 1.0;
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: g.trunkRadius * flare * mix(1.0, 0.86, t) * topCap,
      flex: t * 0.03,
      v: t * (g.crownBreakY * 0.95),
      fluteAmt: g.trunkRadius * 0.32 * Math.pow(1.0 - t, 1.5),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.035, 0.035) * g.gnarliness;
      tdz += rRange(-0.035, 0.035) * g.gnarliness;
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.90, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitTubeChain(trunkNodes, 16, 0, g.rootFlareCount);

  // --- 3. Sculptural Gnarled English Oak Skeleton (Order 1 -> Order 3) ---
  const maxOrder = 3;

  const growLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    tier: 'spreading' | 'dome',
    embedDist: number
  ) => {
    const segs = order === 1 ? 8 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.18 : order === 2 ? 0.28 : 0.34), 0, 1);

    const nodes: TubeNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({
      x: cx - cdx * embedDist,
      y: cy - cdy * embedDist,
      z: cz - cdz * embedDist,
      r: radius * 1.18,
      flex: flexStart,
      v: -embedDist * 0.5,
      fluteAmt: 0,
    });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    let zigSign = rng() < 0.5 ? -1 : 1;

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      if (s % 2 === 0) zigSign = -zigSign;
      const [perpX, , perpZ] = normalize3(-cdz, 0, cdx);
      const zigAmt = (order === 1 ? 0.24 : order === 2 ? 0.28 : 0.32) * g.gnarliness * zigSign * rRange(0.55, 1.15);

      cdx += perpX * zigAmt + g.windBiasX * 0.04;
      cdz += perpZ * zigAmt + g.windBiasZ * 0.04;

      let yForce = 0.0;
      if (order === 1) {
        yForce = tier === 'spreading' ? (t < 0.35 ? 0.02 : 0.16) : (t < 0.65 ? 0.12 : -0.06);
      } else if (order === 2) {
        yForce = tier === 'spreading' ? 0.14 : 0.08;
      } else {
        yForce = 0.06;
      }
      cdy += yForce + (rng() - 0.45) * 0.18 * g.gnarliness;
      const minDy = order === 1 ? 0.04 : -0.10;
      const maxDy = tier === 'dome' ? 0.90 : 0.72;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, minDy, maxDy), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.crownBreakY * 0.85, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const rCur = Math.max(0.022, radius * Math.pow(1.0 - t * 0.52, 1.15));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      if (order === 1 && (s === 4 || s === 6)) {
        const sideSign = s === 4 ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * sideSign, 0, cdx * sideSign);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.55, 0.82),
          cdy * 0.52 + rRange(0.24, 0.52),
          cdz * 0.56 + latZ * rRange(0.55, 0.82)
        );
        const childR = Math.max(0.055, rCur * rRange(0.62, 0.76));
        const childL = length * rRange(0.54, 0.70);
        growLimb(cx, cy, cz, bdx, bdy, bdz, childL, childR, 2, fCur, tier, rCur * 0.55);
      } else if (order === 2 && s === 3 && rng() < 0.68) {
        const sideSign = rng() < 0.5 ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * sideSign, 0, cdx * sideSign);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.62 + latX * rRange(0.45, 0.75),
          cdy * 0.55 + rRange(0.18, 0.45),
          cdz * 0.62 + latZ * rRange(0.45, 0.75)
        );
        const childR = Math.max(0.022, rCur * rRange(0.56, 0.70));
        const childL = length * rRange(0.48, 0.64);
        growLimb(cx, cy, cz, bdx, bdy, bdz, childL, childR, 3, fCur, tier, rCur * 0.45);
      }

      // Record woody shoot buds along outer Order 2 limbs & all Order 3 twigs for a lush, continuous billowing oak dome!
      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, radius: rCur });
      }
    }

    const sides = order === 1 ? 11 : order === 2 ? 8 : 5;
    emitTubeChain(nodes, sides, order, 0);

    if (order < maxOrder) {
      const forks = order === 1 ? 2 : (rng() < 0.65 ? 3 : 2);
      for (let f = 0; f < forks; f++) {
        const spreadAng = (f - (forks - 1) * 0.5) * rRange(0.75, 1.15) + rRange(-0.22, 0.22);
        const ca = Math.cos(spreadAng);
        const sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const upLift = order === 1 ? rRange(0.14, 0.42) : rRange(0.05, 0.34);
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.72 + upLift, 0.02, 0.84), rotZ);
        const childR = Math.max(0.020, radius * 0.52 * (0.95 / Math.sqrt(forks)) * rRange(0.90, 1.10));
        const childL = length * rRange(0.56, 0.72);
        growLimb(cx, cy, cz, fdx, fdy, fdz, childL, childR, order + 1, flexEnd, tier, radius * 0.40);
      }
    }
  };

  const crownTopR = g.trunkRadius * 0.88;
  const azBase = rRange(0, Math.PI * 2);
  const crownY = ty - 0.22;

  for (let i = 0; i < g.lowBoughCount; i++) {
    const az = azBase + (i / g.lowBoughCount) * Math.PI * 2 + rRange(-0.26, 0.26);
    const pitch = rRange(0.40, 0.74);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const bumpMult = (i % 2 === 0) ? rRange(1.02, 1.18) : rRange(0.84, 0.98);
    const len = rRange(4.8, 5.8) * g.spreadScale * bumpMult;
    const rad = crownTopR * rRange(0.56, 0.70);
    growLimb(tx + dx * crownTopR * 0.15, crownY - rRange(0.08, 0.35), tz + dz * crownTopR * 0.15, dx, dy, dz, len, rad, 1, 0.05, 'spreading', crownTopR * 0.55);
  }

  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + ((i + 0.5) / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.34, 0.34);
    const pitch = rRange(1.00, 1.32);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const bumpMult = i === 0 ? rRange(1.08, 1.22) : rRange(0.88, 1.04);
    const len = rRange(5.3, 6.4) * g.heightScale * bumpMult;
    const rad = crownTopR * rRange(0.54, 0.68);
    growLimb(tx + dx * crownTopR * 0.10, crownY + 0.10, tz + dz * crownTopR * 0.10, dx, dy, dz, len, rad, 1, 0.05, 'dome', crownTopR * 0.50);
  }

  // --- 4. Crown Bounding Center for Volumetric Self-Shadowing ---
  let sumX = 0, sumY = 0, sumZ = 0;
  for (let i = 0; i < shoots.length; i++) {
    sumX += shoots[i].x;
    sumY += shoots[i].y;
    sumZ += shoots[i].z;
  }
  const sCount = Math.max(1, shoots.length);
  const crownCx = sumX / sCount;
  const crownCy = sumY / sCount;
  const crownCz = sumZ / sCount;

  let maxCrownDist = 1.0;
  for (let i = 0; i < shoots.length; i++) {
    const s = shoots[i];
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 1.05, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 5. Non-Intersecting Spiral Phyllotaxis Shootlets: Real 3D Curved Leaves + Acorns + Spring Catkins! ---
  // Around each outer woody shoot, we spawn 4-6 clean sub-shoot rosettes spaced apart in 3D space.
  // Each rosette uses Golden-Angle (137.508°) phyllotaxis so leaves radiate cleanly outward from the bud
  // with their own physical volume & space — ZERO flat planes cutting straight through each other!
  // Hyper-dense English Oak crown: ~36,000-46,000 individual 3D curved leaves (1 fast hardware-instanced draw call!)
  const targetLeaves = Math.round(
    (g.age === 'sapling' ? 11000 : g.age === 'young' ? 26000 : g.age === 'ancient' ? 44000 : 36500) *
    g.foliageFullness
  );
  const rosettesPerShoot = Math.max(6, Math.min(20, Math.round(targetLeaves / (sCount * 8.5))));
  const goldenAngle = 2.39996323; // 137.508 degrees — nature's exact phyllotaxis divergence angle!

  const leafBuf: number[] = [];
  const acornBuf: number[] = [];
  const catkinBuf: number[] = [];

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const frame = tangentFrame(sh.dx, sh.dy, sh.dz);

    for (let r = 0; r < rosettesPerShoot; r++) {
      // Distribute distinct foliage rosette buds in a clean non-overlapping dome around the twig tip
      const budAng = r * goldenAngle + rng() * 0.45;
      const budElevation = (r / Math.max(1, rosettesPerShoot)) * 1.1 - 0.35 + (rng() - 0.5) * 0.35;
      const budRadius = (g.age === 'sapling' ? 0.82 : 1.52) * (0.20 + 0.80 * Math.sqrt((r + 0.4) / rosettesPerShoot));

      const rx = sh.x + (frame.u[0] * Math.cos(budAng) + frame.v[0] * Math.sin(budAng)) * budRadius * 1.28 + sh.dx * budElevation * 1.15;
      const ry = sh.y + (frame.u[1] * Math.cos(budAng) + frame.v[1] * Math.sin(budAng)) * budRadius * 0.86 + sh.dy * budElevation * 1.15 + 0.28;
      const rz = sh.z + (frame.u[2] * Math.cos(budAng) + frame.v[2] * Math.sin(budAng)) * budRadius * 1.28 + sh.dz * budElevation * 1.15;
      if (ry + 0.7 > maxY) maxY = ry + 0.7;

      // Outward phototropic vector pointing away from crown center toward open sky
      const [outX, outY, outZ] = normalize3(
        (rx - crownCx) / maxCrownDist,
        (ry - crownCy) / maxCrownDist + 0.30,
        (rz - crownCz) / maxCrownDist
      );
      const rFrame = tangentFrame(outX, outY, outZ);

      // Deep volumetric spherical canopy self-shadowing (rich dark interior cavities + bright sunlit outer billows!)
      const crownNorm = clamp(
        Math.hypot(rx - crownCx, (ry - crownCy) * 1.12, rz - crownCz) / (maxCrownDist + 1.45),
        0, 1
      );
      const lobeOuter = clamp(budRadius / (g.age === 'sapling' ? 0.82 : 1.52), 0, 1);
      const heightShade = clamp((ry - g.crownBreakY) / (maxY - g.crownBreakY + 0.5), 0, 1);
      const budAo = clamp(0.14 + 0.44 * crownNorm + 0.22 * lobeOuter + 0.22 * heightShade, 0.14, 1.0);
      const budFlex = clamp(sh.flex * rRange(0.88, 1.12), 0.28, 1.0);

      // 1. Spawn 8-9 individual curved 3D English Oak leaves radiating cleanly from this rosette bud!
      const leavesInRosette = 8 + (rng() < 0.50 ? 1 : 0);
      const startPhase = rng() * Math.PI * 2;

      for (let k = 0; k < leavesInRosette; k++) {
        const phi = startPhase + k * goldenAngle;
        const tierFrac = k / leavesInRosette;
        const stemOffset = (tierFrac - 0.5) * 0.22;
        const radialOffset = 0.05 + tierFrac * 0.12;

        const sx = rx + outX * stemOffset + (rFrame.u[0] * Math.cos(phi) + rFrame.v[0] * Math.sin(phi)) * radialOffset;
        const sy = ry + outY * stemOffset + (rFrame.u[1] * Math.cos(phi) + rFrame.v[1] * Math.sin(phi)) * radialOffset;
        const sz = rz + outZ * stemOffset + (rFrame.u[2] * Math.cos(phi) + rFrame.v[2] * Math.sin(phi)) * radialOffset;

        const spreadTilt = mix(0.86, 0.36, tierFrac);
        const [ldx, ldy, ldz] = normalize3(
          outX * (1.0 - spreadTilt * 0.55) + (rFrame.u[0] * Math.cos(phi) + rFrame.v[0] * Math.sin(phi)) * spreadTilt,
          outY * (1.0 - spreadTilt * 0.55) + (rFrame.u[1] * Math.cos(phi) + rFrame.v[1] * Math.sin(phi)) * spreadTilt - 0.10,
          outZ * (1.0 - spreadTilt * 0.55) + (rFrame.u[2] * Math.cos(phi) + rFrame.v[2] * Math.sin(phi)) * spreadTilt
        );

        const leafScale = (g.age === 'sapling' ? 0.38 : 0.54) * rRange(0.76, 1.28);
        const leafRoll = (rng() - 0.5) * 0.65;
        const leafAo = clamp(budAo * (0.76 + 0.30 * tierFrac), 0.14, 1.0);
        const phenoSeed = clamp(budAo * 0.45 + rng() * 0.55, 0.0, 1.0);
        const variant = rng();

        leafBuf.push(sx, sy, sz, ldx, ldy, ldz, leafScale, leafRoll, leafAo, budFlex, phenoSeed, variant);
      }

      // 2. Real 3D Hanging Pedunculate Acorns (1-2 acorns on long slender stalks from ~24% of rosettes!)
      if (rng() < 0.24 && acornBuf.length / ORGAN_INST_STRIDE < 1200) {
        const aScale = rRange(0.85, 1.25);
        acornBuf.push(rx, ry - 0.05, rz, aScale, rng() * Math.PI * 2, budAo, budFlex, rng());
      }

      // 3. Real 3D Spring Male Catkins (drooping yellow-green flower tassels from ~32% of rosettes!)
      if (rng() < 0.32 && catkinBuf.length / ORGAN_INST_STRIDE < 1400) {
        const cScale = rRange(0.82, 1.28);
        catkinBuf.push(rx, ry - 0.03, rz, cScale, rng() * Math.PI * 2, budAo, budFlex, rng());
      }
    }
  }

  return {
    genome: g,
    woodVerts: new Float32Array(wVerts),
    woodIndices: new Uint32Array(wIdx),
    leafInstances: new Float32Array(leafBuf),
    leafCount: leafBuf.length / LEAF_INST_STRIDE,
    acornInstances: new Float32Array(acornBuf),
    acornCount: acornBuf.length / ORGAN_INST_STRIDE,
    catkinInstances: new Float32Array(catkinBuf),
    catkinCount: catkinBuf.length / ORGAN_INST_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// --- Build Curved 3D Single English Oak Leaf Mesh (3x3 grid = 9 verts, 8 tris: arched midrib + V-cup!) ---
// Anchor (0,0,0) is the petiole stem right on the twig bud; blade extends along +Z (0 -> 1) with natural arch & cup!
function buildCurvedLeafMesh(): { verts: Float32Array; indices: Uint16Array } {
  // Layout: pos(3) + normal(3) + uv(2) = 8 floats per vertex
  const verts: number[] = [];
  const rows = 4; // 0 (petiole), 0.33, 0.66, 1.0 (apex tip)
  const cols = 3; // -0.5 (left margin), 0.0 (midrib), +0.5 (right margin)
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1); // 0..1 along leaf length
    // Gentle organic arch: rises slightly off petiole, then droops gracefully toward apex tip!
    const archY = Math.sin(v * Math.PI) * 0.11 - v * v * 0.09;
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1); // 0..1 across width
      const x = (u - 0.5) * 0.72; // leaf width ratio
      // Natural V-cup along central midrib so leaf catches sunlight in real 3D!
      const cupY = Math.abs(u - 0.5) * 0.10 * Math.sin(v * Math.PI);
      const y = archY + cupY;
      const z = v;
      // Approximate curved surface normal
      const [nx, ny, nz] = normalize3((u - 0.5) * -0.28, 1.0, (v - 0.35) * 0.32);
      verts.push(x, y, z, nx, ny, nz, u, 1.0 - v);
    }
  }
  const idx: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  return { verts: new Float32Array(verts), indices: new Uint16Array(idx) };
}

// --- Build Real 3D Hanging Pedunculate Acorn Mesh (Long Slender Stalk + Scaly Cupule + Plump Nut!) ---
// Layout: pos(3) + normal(3) + partId(1: 0=stalk, 1=cupule, 2=nut) = 7 floats per vertex
function buildPedunculateAcornMesh(): { verts: Float32Array; indices: Uint16Array } {
  const verts: number[] = [];
  const idx: number[] = [];

  const addLathe = (profile: [number, number][], sides: number, partId: number) => {
    const base = verts.length / 7;
    const stride = sides + 1;
    for (let i = 0; i < profile.length; i++) {
      const [rad, y] = profile[i];
      const prev = profile[Math.max(0, i - 1)];
      const next = profile[Math.min(profile.length - 1, i + 1)];
      const dy = next[1] - prev[1];
      const dr = next[0] - prev[0];
      for (let j = 0; j <= sides; j++) {
        const ang = (j / sides) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const [nx, ny, nz] = normalize3(-dy * ca, dr, -dy * sa);
        verts.push(ca * rad, y, sa * rad, nx, ny, nz, partId);
      }
    }
    for (let i = 0; i < profile.length - 1; i++) {
      const r0 = base + i * stride;
      const r1 = base + (i + 1) * stride;
      for (let j = 0; j < sides; j++) {
        idx.push(r0 + j, r1 + j, r0 + j + 1, r0 + j + 1, r1 + j, r1 + j + 1);
      }
    }
  };

  // 1. Long slender peduncle stalk (0 -> -0.14m hanging down!)
  addLathe([[0.008, 0.0], [0.007, -0.07], [0.009, -0.14]], 5, 0);
  // 2. Textured cupule cap (-0.135 -> -0.195m)
  addLathe([[0.012, -0.135], [0.044, -0.152], [0.052, -0.175], [0.046, -0.195]], 8, 1);
  // 3. Smooth elliptical acorn nut (-0.188 -> -0.295m) with tiny pointed tip
  addLathe([[0.042, -0.188], [0.045, -0.225], [0.038, -0.262], [0.020, -0.285], [0.002, -0.298]], 8, 2);

  return { verts: new Float32Array(verts), indices: new Uint16Array(idx) };
}

// --- Build Real 3D Spring Male Oak Catkin Mesh (Drooping Crossed Flower Tassel!) ---
// Layout: pos(3) + normal(3) + vAlong(1: 0..1) = 7 floats per vertex
function buildSpringCatkinMesh(): { verts: Float32Array; indices: Uint16Array } {
  const verts: number[] = [];
  const idx: number[] = [];
  const len = 0.26;
  const w = 0.032;
  // Two crossed vertical strips hanging down from (0,0,0) -> (0,-len,0)
  for (let p = 0; p < 2; p++) {
    const base = verts.length / 7;
    const ang = p * Math.PI * 0.5;
    const cx = Math.cos(ang) * w;
    const cz = Math.sin(ang) * w;
    const nx = -Math.sin(ang);
    const nz = Math.cos(ang);
    verts.push(
      -cx, 0,    -cz, nx, 0.2, nz, 0.0,
       cx, 0,     cz, nx, 0.2, nz, 0.0,
       cx, -len,  cz, nx, 0.2, nz, 1.0,
      -cx, -len, -cz, nx, 0.2, nz, 1.0
    );
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { verts: new Float32Array(verts), indices: new Uint16Array(idx) };
}

// ==============================================================================
// Shared Staggered Ultra-Condensed Pixel-Level Pure-ASCII Matrix
// ==============================================================================
const PIXEL_ASCII_GLSL = `
float sampleAsciiAtlas(sampler2D atlas, float glyphCount, float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, glyphCount - 1.0);
  float u = (g + mix(0.06, 0.94, clamp(uv.x, 0.0, 1.0))) / glyphCount;
  float v = mix(0.06, 0.94, clamp(uv.y, 0.0, 1.0));
  return texture(atlas, vec2(u, v)).r;
}

float ignDither(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec3 applyPixelAscii(
  vec3 srgb,
  vec2 fragCoord,
  vec2 res,
  vec2 cellPx,
  float asciiDepth,
  float matBias,
  sampler2D atlas,
  float glyphCount
) {
  vec2 frag = vec2(fragCoord.x, res.y - fragCoord.y);
  float colIdx = floor(frag.x / cellPx.x);
  float stagger = (cellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / cellPx.x, frag.y / cellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float glyphPos = clamp(1.5 + lum * 9.5 + matBias * 4.5, 1.0, glyphCount - 1.001);
  float g0 = floor(glyphPos);
  float g1 = min(glyphCount - 1.0, g0 + 1.0);
  float stroke = mix(
    sampleAsciiAtlas(atlas, glyphCount, g0, cellUv),
    sampleAsciiAtlas(atlas, glyphCount, g1, cellUv),
    fract(glyphPos)
  );

  vec3 bgCell = srgb * (1.0 - asciiDepth * 0.44);
  vec3 fgCell = min(srgb * (1.0 + asciiDepth * 0.52) + vec3(0.014 * asciiDepth), vec3(1.0));
  vec3 outCol = mix(bgCell, fgCell, stroke);
  return clamp(outCol + vec3((ignDither(fragCoord) - 0.5) / 255.0), 0.0, 1.0);
}
`;

// --- 1. Atmospheric Sky Dome ---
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
uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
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

${PIXEL_ASCII_GLSL}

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

  if (rd.y > 0.03) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.95, 0.96, 0.99), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 22.0) * 0.32 + pow(sunDot, 280.0) * 1.4) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.09, 0.05), clamp(-rd.y * 4.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 2. Grounded Meadow Pad with Dappled Oak Shadow ---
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
uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uHorizonCol;
uniform float uSeason;
uniform float uWet;
uniform float uSnow;
uniform float uCrownRadius;
out vec4 outColor;

${PIXEL_ASCII_GLSL}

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
  if (r > 38.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.28);
  float n2 = noise2(vWorldPos.xz * 1.9);
  float fibers = noise2(vWorldPos.xz * 16.0);

  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.84, 0.96, uSeason));
  float win = clamp(smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  vec3 emeraldTurf = mix(vec3(0.045, 0.26, 0.068), vec3(0.18, 0.42, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.16, 0.22, 0.07), vec3(0.36, 0.26, 0.09), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.14, 0.16, 0.10), vec3(0.24, 0.23, 0.16), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.74);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.95, 3.0, r);
  col = mix(col, vec3(0.10, 0.075, 0.045) * (0.75 + 0.5 * fibers), rootMulch * 0.68);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.42);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  // Multi-octave organic canopy penumbra + fine soft leaf-dappled sun flecks (zero blocky patches!)
  float outlineWarp = (noise2(shRel * 0.26 + vec2(4.2, -1.9)) * 0.65 + noise2(shRel * 0.68 - vec2(2.1, 5.4)) * 0.35 - 0.5) * uCrownRadius * 0.40;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.32, uCrownRadius * 1.28 + outlineWarp, shDist);
  vec2 rotRel = vec2(shRel.x * 0.8 - shRel.y * 0.6, shRel.x * 0.6 + shRel.y * 0.8);
  float fleckNoise = noise2(shRel * 1.15 + vec2(7.1, 3.3)) * 0.55 + noise2(rotRel * 2.85 - vec2(3.4, 8.2)) * 0.45;
  float sunFlecks = smoothstep(0.56, 0.82, fleckNoise);
  float canopyDensity = mix(1.0, 0.26, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.44) * 0.70 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.6, uCrownRadius * 0.80, r)) * 0.44;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 3. Deeply Fissured Matte Grey-Brown English Oak Bark ---
const WOOD_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aFlex;
layout(location = 4) in float aOrder;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uWind;
uniform float uWet;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out float vOrder;

void main() {
  vec3 pos = aPos;
  float hFactor = clamp(pos.y / 12.0, 0.0, 1.0);
  float gust = sin(uTime * (1.2 + uWind * 1.6) + pos.x * 0.20 + pos.z * 0.16) * 0.65
             + sin(uTime * (2.5 + uWind * 2.1) - pos.x * 0.42 + pos.y * 0.28) * 0.35;
  float bendAmp = (0.03 + uWind * 0.46) * aFlex * (0.30 + 0.70 * hFactor);
  pos.x += (gust + uWind * 0.48) * bendAmp;
  pos.z += (gust * 0.45) * bendAmp;
  pos.y -= (uWind * 0.10 + uWet * 0.05) * aFlex * hFactor;

  vWorldPos = pos;
  vNormal = aNormal;
  vUv = aUv;
  vOrder = aOrder;
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

const WOOD_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in float vOrder;

uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform float uWet;
uniform float uSnow;
uniform float uMossAmt;
uniform float uCrownBreakY;

out vec4 outColor;

${PIXEL_ASCII_GLSL}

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

float ridgedBark(vec2 p) {
  float n = noise2(p);
  return 1.0 - abs(n * 2.0 - 1.0);
}

void main() {
  vec3 baseN = normalize(vNormal);

  float meander = (noise2(vec2(vUv.x * 1.4, vUv.y * 0.9)) - 0.5) * 0.65;
  vec2 bp = vec2(vUv.x * 5.2 + meander, vUv.y * 1.15);

  float r1 = ridgedBark(bp);
  float r2 = ridgedBark(vec2(bp.x * 2.15 + 3.7, bp.y * 2.4 - 1.2));
  float crossCrack = smoothstep(0.84, 0.98, ridgedBark(vec2(bp.x * 0.85, bp.y * 6.8 + 4.1)));
  float grit = noise2(vec2(vUv.x * 38.0, vUv.y * 18.0));

  float deepFurrow = smoothstep(0.18, 0.72, r1 * 0.70 + r2 * 0.30);
  float ridgeRelief = clamp(deepFurrow * (1.0 - crossCrack * 0.55) * (0.78 + 0.36 * grit), 0.0, 1.0);

  vec3 bGrad = vec3(dFdx(ridgeRelief), dFdy(ridgeRelief), 0.0);
  vec3 N = normalize(baseN - clamp(bGrad * 3.6, vec3(-0.55), vec3(0.55)));

  vec3 crackBlack = vec3(0.018, 0.016, 0.014);
  vec3 darkBrown  = vec3(0.095, 0.082, 0.068);
  vec3 greyRidge  = vec3(0.215, 0.195, 0.172);
  vec3 albedo = mix(crackBlack, darkBrown, smoothstep(0.10, 0.44, ridgeRelief));
  albedo = mix(albedo, greyRidge, smoothstep(0.50, 0.88, ridgeRelief) * (0.80 + 0.35 * grit));

  float baseZone = 1.0 - smoothstep(0.15, 0.85, vWorldPos.y);
  float mossTex = noise2(vWorldPos.xz * 4.5 + vec2(vWorldPos.y * 2.2, 1.7));
  float mossMask = baseZone * smoothstep(0.42, 0.76, mossTex + uMossAmt * 0.25) * smoothstep(1.0, 0.0, vOrder);
  albedo = mix(albedo, vec3(0.06, 0.19, 0.045) * (0.7 + 0.5 * grit), mossMask * 0.72);

  albedo *= mix(1.0, 0.68, uWet * 0.55);
  float snowCoat = uSnow * smoothstep(0.38, 0.78, baseN.y) * (0.65 + 0.35 * grit);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowCoat * 0.92);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.18) / 1.18, 0.0, 1.0);
  float ao = clamp(0.24 + 0.58 * ridgeRelief + 0.18 * smoothstep(0.0, uCrownBreakY * 1.4, vWorldPos.y), 0.14, 1.0);

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * (uWet * 0.28);
  vec3 hemi = mix(vec3(0.04, 0.05, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.44;
  vec3 lit = albedo * (hemi + uSunCol * (ndl * 0.96 + wrapNdl * 0.16)) * ao + uSunCol * spec;

  lit = lit / (lit + vec3(0.76));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth, 0.58 + ridgeRelief * 0.36, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 4. Hardware-Instanced Real 3D Curved English Oak Leaf Shader ---
// Features:
//   * Gradual biological budburst growth from scale 0.0 at the twig stem -> full unfurled curved leaf!
//   * Genuine gravity-driven Autumn abscission, tumbling spiral descent & resting on the meadow ground!
//   * Photographic organic texture (ZERO cartoon border!), pale blue-green glaucous underside!
const LEAF_VS = `#version 300 es
precision highp float;

// Per-vertex curved 3D leaf geometry (petiole anchored at 0,0,0)
layout(location = 0) in vec3 aLocalPos;
layout(location = 1) in vec3 aLocalNormal;
layout(location = 2) in vec2 aUv;

// Per-instance phyllotaxis bud attributes
layout(location = 3) in vec3 iStemPos;
layout(location = 4) in vec3 iLeafDir;
layout(location = 5) in vec4 iGeom; // x=scale, y=roll, z=ao, w=flex
layout(location = 6) in vec2 iLife; // x=phenoSeed, y=variant

uniform mat4 uViewProj;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uBareMode;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out float vAo;
out float vPheno;
out float vVariant;
out float vGrow;
out float vOnGround;

void main() {
  float leafScale = iGeom.x;
  float roll = iGeom.y;
  float ao = iGeom.z;
  float flex = iGeom.w;
  float pSeed = iLife.x;
  float variant = iLife.y;

  // --- 1. GRADUAL BIOLOGICAL SPRING GROWTH FROM TWIG BUD (NO SUDDEN POPPING!) ---
  // Each bud starts swelling at its own stagger time and smoothly unfurls over ~0.16 of the year!
  float budStart = 0.03 + pSeed * 0.09;
  float grow = smoothstep(budStart, budStart + 0.16, uSeason);

  // --- 2. GENUINE GRAVITY-DRIVEN AUTUMN DETACHMENT, TUMBLING DESCENT & GROUND RESTING! ---
  // ~4% marcescent dry oak leaves cling through winter; 96% detach smoothly at their abscission time!
  float marcescent = step(0.96, pSeed);
  float detachTime = 0.60 + (1.0 - pSeed) * 0.17;
  // Fall progress: 0 = still attached on twig, >0 = genuinely falling under gravity!
  float fallElapsed = max(0.0, uSeason - detachTime) * (1.0 - marcescent);
  // Real-time fall speed scaled so you can watch leaves visibly tumble & drift to the ground in Auto Cycle!
  float fallDist = 0.5 * 520.0 * fallElapsed * fallElapsed + fallElapsed * 140.0;

  // Compute swaying twig attachment position
  vec3 stem = iStemPos;
  float hFactor = clamp(stem.y / 12.0, 0.0, 1.0);
  float gust = sin(uTime * (1.2 + uWind * 1.6) + stem.x * 0.20 + stem.z * 0.16) * 0.65
             + sin(uTime * (2.5 + uWind * 2.1) - stem.x * 0.42 + stem.y * 0.28) * 0.35;
  float bendAmp = (0.03 + uWind * 0.46) * flex * (0.30 + 0.70 * hFactor);
  stem.x += (gust + uWind * 0.48) * bendAmp;
  stem.z += (gust * 0.45) * bendAmp;
  stem.y -= (uWind * 0.10 + uWet * 0.05) * flex * hFactor;

  float targetGroundY = 0.035 + variant * 0.04;
  float dropAvail = max(0.0, stem.y - targetGroundY);
  float actualDrop = min(fallDist, dropAvail);
  float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
  float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
  float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);

  // Late winter organic decomposition on ground (leaves slowly shrink back into soil humus before next Spring)
  float decompose = 1.0 - smoothstep(0.90, 0.99, uSeason) * onGround;
  float finalScale = leafScale * grow * decompose * (1.0 - uBareMode);

  // Build orthonormal 3D frame along leaf stem direction
  vec3 fwd = normalize(iLeafDir);
  vec3 ref = abs(fwd.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 right = normalize(cross(ref, fwd));
  vec3 up = normalize(cross(fwd, right));

  // Unfurling curve: young spring buds start tightly folded upward & open gradually into arched blades!
  vec3 lp = aLocalPos;
  float curl = (1.0 - grow) * 0.65;
  lp.x *= mix(0.45, 1.0, grow);
  lp.y += abs(lp.x) * curl;

  // Individual leaf flutter on twig vs tumbling spiral rotation while falling through air!
  float flutter = sin(uTime * (4.2 + uWind * 5.6) + pSeed * 28.0 + stem.x * 2.5) * (0.08 + uWind * 0.22) * flex * (1.0 - onGround);
  float rotRoll = roll + flutter + isFalling * (fallElapsed * 55.0 + sin(uTime * 3.5 + pSeed * 20.0) * 1.4);
  float cr = cos(rotRoll);
  float sr = sin(rotRoll);
  vec3 rightRot = right * cr + up * sr;
  vec3 upRot = -right * sr + up * cr;

  // When resting on the ground, lay leaf naturally flat on the meadow turf!
  vec3 worldPos;
  vec3 worldN;
  if (onGround > 0.5) {
    float gYaw = pSeed * 6.28318 + variant * 3.14;
    vec3 gFwd = vec3(cos(gYaw), 0.0, sin(gYaw));
    vec3 gRight = vec3(-gFwd.z, 0.0, gFwd.x);
    vec3 drift = vec3(
      sin(pSeed * 24.0) * 1.6 + (0.6 + uWind * 2.8) * dropAvail * 0.32,
      0.0,
      cos(pSeed * 19.0) * 1.6 + uWind * 1.1 * dropAvail * 0.22
    );
    worldPos = vec3(stem.x + drift.x, targetGroundY, stem.z + drift.z)
             + (gRight * lp.x + vec3(0.0, 1.0, 0.0) * (lp.y * 0.35) + gFwd * (lp.z - 0.5)) * finalScale;
    worldN = vec3(0.0, 1.0, 0.0);
  } else {
    // Smooth wind drift & helical spiral flutter as leaf falls from twig to ground!
    vec3 airDrift = vec3(0.0);
    if (isFalling > 0.5) {
      float spiralAng = fallElapsed * 38.0 + pSeed * 24.0;
      airDrift.x = sin(spiralAng) * 0.65 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.32;
      airDrift.z = cos(spiralAng) * 0.65 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
    }
    vec3 localWorld = (rightRot * lp.x + upRot * lp.y + fwd * lp.z) * finalScale;
    worldPos = stem + vec3(airDrift.x, -actualDrop, airDrift.z) + localWorld;
    worldN = normalize(rightRot * aLocalNormal.x + upRot * aLocalNormal.y + fwd * aLocalNormal.z);
  }

  if (finalScale < 0.015) {
    worldPos = vec3(0.0, -999.0, 0.0);
  }

  vWorldPos = worldPos;
  vNormal = worldN;
  vUv = aUv;
  vAo = mix(ao, 0.90, onGround);
  vPheno = pSeed;
  vVariant = variant;
  vGrow = grow;
  vOnGround = onGround;
  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`;

const LEAF_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in float vAo;
in float vPheno;
in float vVariant;
in float vGrow;
in float vOnGround;

uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform sampler2D uLeafTex;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform float uSeason;
uniform float uWet;
uniform float uSnow;

out vec4 outColor;

${PIXEL_ASCII_GLSL}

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
  if (vGrow < 0.03) discard;
  vec4 tex = texture(uLeafTex, vUv);
  if (tex.a < 0.48) discard;

  // Natural per-leaf chlorophyll & exposure color variation (ZERO flat uniform color!)
  float sunTone = clamp(vAo * 0.68 + vVariant * 0.32, 0.0, 1.0);
  vec3 deepSummer = vec3(0.045, 0.165, 0.042);
  vec3 sunlitOak  = vec3(0.165, 0.345, 0.075);
  vec3 baseTint   = mix(deepSummer, sunlitOak, sunTone);

  // Upper leaf surface (rich deep oak green) vs Underside (authentic pale blue-green glaucous Quercus robur!)
  vec3 upperCol = tex.rgb * baseTint * 3.85;
  vec3 underCol = mix(upperCol, vec3(0.22, 0.38, 0.28) * (0.65 + 0.50 * tex.g), 0.62);
  vec3 albedo = (gl_FrontFacing || vOnGround > 0.5) ? upperCol : underCol;

  // Spring biological color transition: emerging tender bronze-pink shoots -> bright fresh lime -> mature emerald!
  float shootFlush = (1.0 - smoothstep(0.05, 0.45, vGrow));
  float youngLime  = (1.0 - smoothstep(0.12, 0.30, uSeason)) * (1.0 - shootFlush);
  albedo = mix(albedo, vec3(0.42, 0.34, 0.12) * (0.7 + 0.5 * tex.g), shootFlush * 0.80);
  albedo = mix(albedo, vec3(0.28, 0.52, 0.10) * (0.7 + 0.5 * tex.g), youngLime * 0.72);

  // Patchy multi-tone Autumn senescence (clumps shift at different speeds: green -> golden -> russet -> warm oak litter!)
  float clumpPatch = noise2(vWorldPos.xz * 0.30 + vec2(vWorldPos.y * 0.20, 2.7));
  float autStart = 0.45 + clumpPatch * 0.16 + (1.0 - vPheno) * 0.08;
  float autProg  = smoothstep(autStart, autStart + 0.16, uSeason);
  vec3 oliveCol  = vec3(0.24, 0.32, 0.08);
  vec3 goldCol   = vec3(0.72, 0.48, 0.10);
  vec3 russetCol = vec3(0.50, 0.23, 0.07);
  vec3 dryCol    = mix(vec3(0.36, 0.21, 0.09), vec3(0.54, 0.33, 0.12), vVariant);
  vec3 autCol = mix(oliveCol, goldCol, smoothstep(0.06, 0.48, autProg));
  autCol = mix(autCol, russetCol, smoothstep(0.44, 0.86, autProg + (1.0 - clumpPatch) * 0.24));
  autCol = mix(autCol, dryCol, clamp(smoothstep(0.72, 0.88, uSeason) + vOnGround * 0.55, 0.0, 1.0));
  albedo = mix(albedo, autCol * (0.72 + 0.48 * tex.g), clamp(autProg + vOnGround * 0.90, 0.0, 1.0) * 0.94);

  // Rain wetness + Snow dusting on upper canopy shelves & fallen leaves
  albedo *= mix(1.0, 0.76, uWet * 0.45);
  // Fallen leaves resting on ground ALWAYS use upward +Y normal (fixes dark/black backface litter bug!)
  vec3 N = (vOnGround > 0.5) ? vec3(0.0, 1.0, 0.0) : normalize(gl_FrontFacing ? vNormal : -vNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.74, N.y) * (0.65 + 0.35 * tex.g);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowCoat * 0.86);

  // Realistic organic waxy oak leaf lighting + warm sunlit subsurface translucency!
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.36) / 1.36, 0.0, 1.0);
  float sss = pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.28 + 0.56 * vAo) * max(L.y + 0.2, 0.0) * (1.0 - vOnGround);

  vec3 H = normalize(L + V);
  // Subtle natural waxy sheen on upper leaf surface only (not underside)
  float waxSpec = (gl_FrontFacing ? 1.0 : 0.15) * pow(max(dot(N, H), 0.0), mix(28.0, 84.0, uWet)) * (0.06 + 0.32 * uWet);

  vec3 hemi = mix(vec3(0.04, 0.08, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.48;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct) * vAo
           + albedo * vec3(1.38, 1.24, 0.44) * sss * uSunCol
           + uSunCol * waxSpec * vAo;

  lit = lit / (lit + vec3(0.76));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth, 0.24 + tex.g * 0.40, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 5. Hardware-Instanced Real 3D Hanging Pedunculate Acorns & Spring Male Catkins ---
const ORGAN_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aLocalPos;
layout(location = 1) in vec3 aLocalNormal;
layout(location = 2) in float aPartId;

layout(location = 3) in vec3 iAttachPos;
layout(location = 4) in vec4 iGeom; // x=scale, y=yaw, z=ao, w=flex
layout(location = 5) in float iPheno;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uOrganType; // 0 = Pedunculate Acorn (fruit), 1 = Spring Catkin (flower)
uniform float uBareMode;

out vec3 vWorldPos;
out vec3 vNormal;
out float vPartId;
out float vAo;
out float vRipe;
out float vVis;

void main() {
  float baseScale = iGeom.x;
  float yaw = iGeom.y;
  float ao = iGeom.z;
  float flex = iGeom.w;
  float pSeed = iPheno;

  vec3 stem = iAttachPos;
  float hFactor = clamp(stem.y / 12.0, 0.0, 1.0);
  float gust = sin(uTime * (1.2 + uWind * 1.6) + stem.x * 0.20 + stem.z * 0.16) * 0.65
             + sin(uTime * (2.5 + uWind * 2.1) - stem.x * 0.42 + stem.y * 0.28) * 0.35;
  float bendAmp = (0.03 + uWind * 0.46) * flex * (0.30 + 0.70 * hFactor);
  stem.x += (gust + uWind * 0.48) * bendAmp;
  stem.z += (gust * 0.45) * bendAmp;
  stem.y -= (uWind * 0.10 + uWet * 0.05) * flex * hFactor;

  float grow = 0.0;
  float fallElapsed = 0.0;
  float ripe = 0.0;

  if (uOrganType < 0.5) {
    // PEDUNCULATE ACORN LIFECYCLE:
    // Grows smoothly from tiny green bud (0.24 -> 0.46) -> ripens chestnut brown (0.52 -> 0.66) -> falls under gravity (0.64 -> 0.78)!
    grow = smoothstep(0.22 + pSeed * 0.08, 0.42 + pSeed * 0.08, uSeason);
    ripe = smoothstep(0.50 + pSeed * 0.06, 0.64 + pSeed * 0.06, uSeason);
    float dropStart = 0.63 + pSeed * 0.12;
    fallElapsed = max(0.0, uSeason - dropStart);
    // Decompose/bury into winter soil late in year
    grow *= (1.0 - smoothstep(0.90, 0.98, uSeason));
  } else {
    // SPRING MALE CATKIN (FLOWER) LIFECYCLE:
    // Grows out from twig buds in early Spring (0.03 -> 0.12), sways & pollinates, then drops under gravity (0.19 -> 0.25)!
    grow = smoothstep(0.02 + pSeed * 0.04, 0.11 + pSeed * 0.05, uSeason);
    float dropStart = 0.18 + pSeed * 0.05;
    fallElapsed = max(0.0, uSeason - dropStart);
    grow *= (1.0 - smoothstep(0.26, 0.31, uSeason));
  }

  float fallDist = 0.5 * 980.0 * fallElapsed * fallElapsed + fallElapsed * 180.0;
  float groundY = 0.05;
  float actualDrop = min(fallDist, max(0.0, stem.y - groundY));
  float onGround = step(max(0.0, stem.y - groundY) - 0.02, actualDrop) * step(0.001, fallElapsed);

  float finalScale = baseScale * grow * (1.0 - uBareMode);
  vVis = finalScale;

  // Pendulum sway in wind while hanging from twig!
  float sway = sin(uTime * (3.2 + uWind * 4.5) + pSeed * 19.0) * (0.08 + uWind * 0.35) * (1.0 - onGround);
  vec3 lp = aLocalPos * finalScale;
  // When lying on ground, tip the acorn sideways naturally
  if (onGround > 0.5) {
    lp = vec3(lp.y + 0.16 * finalScale, lp.x, lp.z);
  } else {
    lp.x += -lp.y * sway;
  }

  float cy = cos(yaw);
  float sy = sin(yaw);
  vec3 rotP = vec3(lp.x * cy - lp.z * sy, lp.y, lp.x * sy + lp.z * cy);
  vec3 rotN = vec3(aLocalNormal.x * cy - aLocalNormal.z * sy, aLocalNormal.y, aLocalNormal.x * sy + aLocalNormal.z * cy);

  vec3 worldPos = stem + vec3(0.0, -actualDrop, 0.0) + rotP;
  if (finalScale < 0.02) worldPos = vec3(0.0, -999.0, 0.0);

  vWorldPos = worldPos;
  vNormal = normalize(rotN);
  vPartId = aPartId;
  vAo = mix(ao, 0.65, onGround);
  vRipe = ripe;
  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`;

const ORGAN_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in float vPartId;
in float vAo;
in float vRipe;
in float vVis;

uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform float uOrganType;

out vec4 outColor;

${PIXEL_ASCII_GLSL}

void main() {
  if (vVis < 0.02) discard;

  vec3 albedo;
  float specStr = 0.08;
  if (uOrganType < 0.5) {
    // Pedunculate Acorn: 0=slender golden-olive stalk, 1=scaly grey-brown cupule, 2=green -> glossy chestnut nut!
    if (vPartId < 0.5) {
      albedo = mix(vec3(0.32, 0.36, 0.14), vec3(0.30, 0.24, 0.14), vRipe);
    } else if (vPartId < 1.5) {
      albedo = vec3(0.28, 0.25, 0.19);
    } else {
      vec3 greenNut = vec3(0.30, 0.44, 0.12);
      vec3 brownNut = vec3(0.36, 0.19, 0.07);
      albedo = mix(greenNut, brownNut, vRipe);
      specStr = 0.38; // Glossy waxy acorn shell!
    }
  } else {
    // Spring Male Oak Catkin (soft yellow-green flower tassel!)
    albedo = mix(vec3(0.46, 0.50, 0.18), vec3(0.72, 0.68, 0.26), vPartId);
  }

  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.30) / 1.30, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * specStr;

  vec3 hemi = mix(vec3(0.05, 0.07, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.48;
  vec3 lit = albedo * (hemi + uSunCol * (ndl * 0.92 + wrapNdl * 0.22)) * vAo + uSunCol * spec;
  lit = lit / (lit + vec3(0.76));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth, 0.45, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 6. Pure-ASCII Atmospheric Precipitation (Rain / Snow only — leaves fall genuinely from the tree!) ---
const PARTICLE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed;
uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform float uMode; // 0=none, 2=rain, 3=snow
uniform float uWind;
out vec3 vColor;
out float vGlyphId;
out float vActive;

void main() {
  vActive = (uMode > 1.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode > 1.5 && uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(22.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 5.0;
    gl_PointSize = clamp((0.14 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(20.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.4 + t * uWind * 3.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.2;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 3.0;
    gl_PointSize = clamp((0.13 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 8.0);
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
  if (stroke < 0.25) discard;
  outColor = vec4(vColor, stroke * 0.90);
}
`;

// ==============================================================================
// Photographic Single Quercus robur Leaf Texture (512x512)
//   - ZERO cartoon black outline!
//   - Soft rounded puffy lobes (5 pairs, widest near top) + tiny ear-like basal auricles
//   - Organic chlorophyll mottling, micro-grain, subtle natural edge imperfections & fine vein network!
// ==============================================================================
function buildSingleEnglishOakLeafTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.clearRect(0, 0, size, size);

  const cx = size * 0.5;
  const baseY = size * 0.95;
  const len = size * 0.88;
  const maxW = size * 0.40;
  const nLobes = 5;

  // Build authentic Quercus robur contour with smooth puffy rounded lobes + basal ear-like auricles
  const lobeData: { yPeak: number; ySinus: number; lobeW: number; sinusW: number }[] = [];
  const lobeProfile = [0.50, 0.78, 1.00, 0.92, 0.58]; // obovate: widest at upper-middle lobes!
  for (let i = 0; i < nLobes; i++) {
    const t0 = 0.11 + (i / nLobes) * 0.78;
    const t1 = 0.11 + ((i + 1) / nLobes) * 0.78;
    const tMid = (t0 + t1) * 0.5;
    lobeData.push({
      yPeak: baseY - tMid * len,
      ySinus: baseY - t0 * len,
      lobeW: maxW * lobeProfile[i],
      sinusW: maxW * lobeProfile[i] * 0.48,
    });
  }

  const traceLeafPath = () => {
    ctx.beginPath();
    // Short petiole stem at base
    ctx.moveTo(cx + 5, baseY + 12);
    ctx.lineTo(cx + 4, baseY);
    // Right ear-like basal auricle
    ctx.quadraticCurveTo(cx + maxW * 0.24, baseY - len * 0.02, cx + maxW * 0.18, baseY - len * 0.10);
    // Right puffy rounded lobes
    for (let i = 0; i < nLobes; i++) {
      const L = lobeData[i];
      const nextSinusY = i < nLobes - 1 ? lobeData[i + 1].ySinus : baseY - len * 0.92;
      const nextSinusW = i < nLobes - 1 ? lobeData[i + 1].sinusW : maxW * 0.26;
      ctx.bezierCurveTo(
        cx + L.lobeW * 0.96, L.ySinus - len * 0.03,
        cx + L.lobeW * 1.08, L.yPeak + len * 0.02,
        cx + L.lobeW * 0.92, L.yPeak - len * 0.03
      );
      if (i < nLobes - 1) {
        ctx.quadraticCurveTo(cx + nextSinusW * 0.90, nextSinusY + len * 0.03, cx + nextSinusW, nextSinusY);
      } else {
        // Broad rounded terminal apex lobe
        ctx.quadraticCurveTo(cx + L.lobeW * 0.52, baseY - len * 1.02, cx, baseY - len);
      }
    }
    // Left puffy rounded lobes (slight natural asymmetry for organic realism!)
    for (let i = nLobes - 1; i >= 0; i--) {
      const L = lobeData[i];
      const asym = (i % 2 === 0) ? 0.95 : 1.03;
      if (i === nLobes - 1) {
        ctx.quadraticCurveTo(cx - L.lobeW * 0.52 * asym, baseY - len * 1.02, cx - L.lobeW * 0.92 * asym, L.yPeak - len * 0.02);
      }
      ctx.bezierCurveTo(
        cx - L.lobeW * 1.08 * asym, L.yPeak + len * 0.03,
        cx - L.lobeW * 0.95 * asym, L.ySinus - len * 0.03,
        cx - L.sinusW * asym, L.ySinus
      );
      if (i > 0) {
        const prevL = lobeData[i - 1];
        const prevAsym = ((i - 1) % 2 === 0) ? 0.95 : 1.03;
        ctx.quadraticCurveTo(cx - L.sinusW * 0.92 * asym, L.ySinus + len * 0.02, cx - prevL.lobeW * 0.92 * prevAsym, prevL.yPeak - len * 0.02);
      }
    }
    // Left ear-like basal auricle back to petiole
    ctx.quadraticCurveTo(cx - maxW * 0.24, baseY - len * 0.02, cx - 4, baseY);
    ctx.lineTo(cx - 5, baseY + 12);
    ctx.closePath();
  };

  ctx.save();
  traceLeafPath();
  ctx.clip();

  // 1. Rich base organic gradient (deep forest green at petiole -> warm sunlit emerald toward rounded lobe tips)
  const bg = ctx.createLinearGradient(cx, baseY, cx, baseY - len);
  bg.addColorStop(0.0, 'rgb(64, 118, 52)');
  bg.addColorStop(0.5, 'rgb(88, 148, 66)');
  bg.addColorStop(1.0, 'rgb(112, 170, 74)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // 2. Photographic organic chlorophyll mottling & subtle cell micro-texture (breaks all digital flatness!)
  const rng = createRng(88421);
  for (let i = 0; i < 420; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const rad = 8 + rng() * 34;
    const bright = rng() > 0.48;
    ctx.fillStyle = bright
      ? `rgba(148, 198, 92, ${0.04 + rng() * 0.06})`
      : `rgba(34, 72, 28, ${0.05 + rng() * 0.08})`;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny natural sun-specks & microscopic leaf imperfections (like real oak photo 8674.webp!)
  for (let i = 0; i < 90; i++) {
    const px = cx + (rng() - 0.5) * maxW * 1.9;
    const py = baseY - rng() * len;
    ctx.fillStyle = rng() < 0.7 ? 'rgba(175, 192, 96, 0.16)' : 'rgba(128, 94, 48, 0.18)';
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + rng() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Organic recessed shadow along central midrib & primary lateral veins
  ctx.strokeStyle = 'rgba(28, 58, 22, 0.35)';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 8);
  ctx.lineTo(cx, baseY - len * 0.90);
  ctx.stroke();

  // Prominent pale yellow-green midrib tapering from petiole to apex
  const ribGrad = ctx.createLinearGradient(cx, baseY, cx, baseY - len);
  ribGrad.addColorStop(0.0, 'rgba(182, 206, 108, 0.92)');
  ribGrad.addColorStop(1.0, 'rgba(154, 192, 92, 0.55)');
  ctx.strokeStyle = ribGrad;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 10);
  ctx.lineTo(cx, baseY - len * 0.91);
  ctx.stroke();

  // Lateral primary veins curving smoothly into each rounded lobe + fine secondary veinlets!
  for (let i = 0; i < nLobes; i++) {
    const L = lobeData[i];
    for (const sign of [1, -1]) {
      const startY = L.ySinus + len * 0.02;
      const endX = cx + sign * L.lobeW * 0.84;
      const endY = L.yPeak;
      ctx.strokeStyle = 'rgba(164, 202, 98, 0.65)';
      ctx.lineWidth = 3.0 - i * 0.22;
      ctx.beginPath();
      ctx.moveTo(cx, startY);
      ctx.quadraticCurveTo(cx + sign * L.lobeW * 0.42, startY - len * 0.03, endX, endY);
      ctx.stroke();

      // Delicate tertiary veinlets branching off each lateral vein
      ctx.strokeStyle = 'rgba(148, 190, 90, 0.32)';
      ctx.lineWidth = 1.2;
      for (let t = 0.35; t <= 0.75; t += 0.20) {
        const vx = mix(cx, endX, t);
        const vy = mix(startY, endY, t);
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(vx + sign * 18, vy - 22);
        ctx.moveTo(vx, vy);
        ctx.lineTo(vx + sign * 14, vy + 16);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
  // NOTE: ZERO dark cartoon border stroke! Natural soft organic silhouette edge only!

  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create leaf texture');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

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

function buildPixelAsciiAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cellW = 32;
  const cellH = 44;
  const count = PIXEL_ASCII_GLYPHS.length;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * count;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '800 34px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    ctx.fillText(PIXEL_ASCII_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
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
  private woodProg: WebGLProgram;
  private leafProg: WebGLProgram;
  private organProg: WebGLProgram;
  private partProg: WebGLProgram;

  private asciiAtlas: WebGLTexture;
  private leafTex: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;

  private woodVao: WebGLVertexArrayObject;
  private woodVbo: WebGLBuffer;
  private woodIbo: WebGLBuffer;
  private woodIndexCount = 0;

  private leafVao: WebGLVertexArrayObject;
  private leafMeshVbo: WebGLBuffer;
  private leafMeshIbo: WebGLBuffer;
  private leafInstVbo: WebGLBuffer;
  private leafMeshIdxCount = 0;

  private acornVao: WebGLVertexArrayObject;
  private acornMeshVbo: WebGLBuffer;
  private acornMeshIbo: WebGLBuffer;
  private acornInstVbo: WebGLBuffer;
  private acornMeshIdxCount = 0;

  private catkinVao: WebGLVertexArrayObject;
  private catkinMeshVbo: WebGLBuffer;
  private catkinMeshIbo: WebGLBuffer;
  private catkinInstVbo: WebGLBuffer;
  private catkinMeshIdxCount = 0;

  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private oak: GeneratedOakData;

  private orbitYaw = 0.42;
  private orbitPitch = 0.10;
  private orbitDist = 24.0;
  private orbitTarget: [number, number, number] = [0, 6.2, 0];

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
    seasonPhase: 0.38,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    woodTris: 0,
    leafCount: 0,
    acornCount: 0,
    catkinCount: 0,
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
    this.woodProg = compileProgram(gl, WOOD_VS, WOOD_FS);
    this.leafProg = compileProgram(gl, LEAF_VS, LEAF_FS);
    this.organProg = compileProgram(gl, ORGAN_VS, ORGAN_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);

    this.asciiAtlas = buildPixelAsciiAtlas(gl);
    this.leafTex = buildSingleEnglishOakLeafTexture(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.woodVao = mkVao();
    this.woodVbo = mkBuf();
    this.woodIbo = mkBuf();

    this.leafVao = mkVao();
    this.leafMeshVbo = mkBuf();
    this.leafMeshIbo = mkBuf();
    this.leafInstVbo = mkBuf();

    this.acornVao = mkVao();
    this.acornMeshVbo = mkBuf();
    this.acornMeshIbo = mkBuf();
    this.acornInstVbo = mkBuf();

    this.catkinVao = mkVao();
    this.catkinMeshVbo = mkBuf();
    this.catkinMeshIbo = mkBuf();
    this.catkinInstVbo = mkBuf();

    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.initInstancedMeshes();

    this.oak = generateLivingEnglishOak(this.state.seed, this.state.age);
    this.uploadOakData();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 40.0;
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

  private initInstancedMeshes(): void {
    const gl = this.gl;

    // 1. Curved 3D Single Oak Leaf Mesh + Instanced VAO setup
    const leafM = buildCurvedLeafMesh();
    this.leafMeshIdxCount = leafM.indices.length;
    gl.bindVertexArray(this.leafVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.leafMeshVbo);
    gl.bufferData(gl.ARRAY_BUFFER, leafM.verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.leafMeshIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, leafM.indices, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.leafInstVbo);
    const lStride = LEAF_INST_STRIDE * 4;
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, lStride, 0);
    gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 3, gl.FLOAT, false, lStride, 12);
    gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, lStride, 24);
    gl.vertexAttribDivisor(5, 1);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribPointer(6, 2, gl.FLOAT, false, lStride, 40);
    gl.vertexAttribDivisor(6, 1);

    // Helper for 3D Organ VAOs (Pedunculate Acorn & Spring Catkin)
    const setupOrganVao = (
      vao: WebGLVertexArrayObject,
      mVbo: WebGLBuffer,
      mIbo: WebGLBuffer,
      iVbo: WebGLBuffer,
      mesh: { verts: Float32Array; indices: Uint16Array }
    ): number => {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, mVbo);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mIbo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ARRAY_BUFFER, iVbo);
      const oStride = ORGAN_INST_STRIDE * 4;
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 3, gl.FLOAT, false, oStride, 0);
      gl.vertexAttribDivisor(3, 1);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 4, gl.FLOAT, false, oStride, 12);
      gl.vertexAttribDivisor(4, 1);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribPointer(5, 1, gl.FLOAT, false, oStride, 28);
      gl.vertexAttribDivisor(5, 1);
      return mesh.indices.length;
    };

    this.acornMeshIdxCount = setupOrganVao(
      this.acornVao, this.acornMeshVbo, this.acornMeshIbo, this.acornInstVbo, buildPedunculateAcornMesh()
    );
    this.catkinMeshIdxCount = setupOrganVao(
      this.catkinVao, this.catkinMeshVbo, this.catkinMeshIbo, this.catkinInstVbo, buildSpringCatkinMesh()
    );

    gl.bindVertexArray(null);
  }

  private uploadOakData(): void {
    const gl = this.gl;

    // 1. Wood Skeleton
    this.woodIndexCount = this.oak.woodIndices.length;
    const wStride = WOOD_FLOAT_STRIDE * 4;
    gl.bindVertexArray(this.woodVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.woodVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.woodVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, wStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, wStride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, wStride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, wStride, 32);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, wStride, 36);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.woodIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.oak.woodIndices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    // 2. Upload Instanced Leaves, Pedunculate Acorns & Spring Catkins
    gl.bindBuffer(gl.ARRAY_BUFFER, this.leafInstVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.leafInstances, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.acornInstVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.acornInstances, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.catkinInstVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.catkinInstances, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    this.state.woodTris = Math.round(this.woodIndexCount / 3);
    this.state.leafCount = this.oak.leafCount;
    this.state.acornCount = this.oak.acornCount;
    this.state.catkinCount = this.oak.catkinCount;
    this.state.branchCount = this.oak.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: OakAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.oak = generateLivingEnglishOak(this.state.seed, this.state.age);
    this.uploadOakData();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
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

  public setAsciiMode(mode: OakAsciiMode): void {
    this.state.asciiMode = mode;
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
      this.orbitTarget = [0, h * 0.45, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.08;
      this.orbitDist = Math.max(13.0, Math.max(h * 1.48, r * 2.45));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY + 2.2, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.34;
      this.orbitDist = Math.max(5.8, r * 0.88);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY * 0.56, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.6, this.oak.genome.trunkRadius * 5.8);
    } else {
      this.orbitTarget = [0, h * 0.50, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.30;
      this.orbitDist = Math.max(14.0, r * 2.55);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 2.4, 56.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 2.4, 56.0);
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
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.032) % 1.0;
      }
      this.render((now - this.startMs) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private getLighting() {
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

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0.03, 0.04, 0.07, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.asciiAtlas);

    // 1. Sky Dome
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.skyProg);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.skyProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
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

    // 2. Ground Meadow Disc with Dappled Canopy Shadow
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.groundProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.groundProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.groundProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.oak.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. Sculptural Gnarled English Oak Wood Skeleton
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.woodProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.woodProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.woodProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.woodProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.woodProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.woodProg, 'uCamPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(this.woodProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.woodProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.woodProg, 'uSkyCol'), light.skyCol);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uMossAmt'), this.oak.genome.mossAmount);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uCrownBreakY'), this.oak.genome.crownBreakY);
    gl.bindVertexArray(this.woodVao);
    gl.drawElements(gl.TRIANGLES, this.woodIndexCount, gl.UNSIGNED_INT, 0);

    // 4. Instanced 3D Curved English Oak Leaves + 3D Pedunculate Acorns + 3D Spring Catkins!
    if (!this.state.bareSkeleton) {
      // 4a. Curved 3D Leaves (non-intersecting phyllotaxis + gradual Spring budburst + real gravity Autumn fall!)
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.leafTex);
      gl.useProgram(this.leafProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.leafProg, 'uViewProj'), false, vp);
      gl.uniform2f(gl.getUniformLocation(this.leafProg, 'uRes'), w, h);
      gl.uniform2f(gl.getUniformLocation(this.leafProg, 'uCellPx'), cellW, cellH);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uAsciiDepth'), asciiDepth);
      gl.uniform1i(gl.getUniformLocation(this.leafProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
      gl.uniform1i(gl.getUniformLocation(this.leafProg, 'uLeafTex'), 1);
      gl.uniform3fv(gl.getUniformLocation(this.leafProg, 'uCamPos'), eye);
      gl.uniform3fv(gl.getUniformLocation(this.leafProg, 'uSunDir'), light.sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.leafProg, 'uSunCol'), light.sunCol);
      gl.uniform3fv(gl.getUniformLocation(this.leafProg, 'uSkyCol'), light.skyCol);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uSeason'), this.state.seasonPhase);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uWind'), wind);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uWet'), wet);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uSnow'), snow);
      gl.uniform1f(gl.getUniformLocation(this.leafProg, 'uBareMode'), 0.0);
      gl.bindVertexArray(this.leafVao);
      gl.drawElementsInstanced(gl.TRIANGLES, this.leafMeshIdxCount, gl.UNSIGNED_SHORT, 0, this.oak.leafCount);

      // 4b. Real 3D Hanging Pedunculate Acorns (Summer growth -> Autumn ripening -> Gravity Drop!)
      gl.useProgram(this.organProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.organProg, 'uViewProj'), false, vp);
      gl.uniform2f(gl.getUniformLocation(this.organProg, 'uRes'), w, h);
      gl.uniform2f(gl.getUniformLocation(this.organProg, 'uCellPx'), cellW, cellH);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uAsciiDepth'), asciiDepth);
      gl.uniform1i(gl.getUniformLocation(this.organProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
      gl.uniform3fv(gl.getUniformLocation(this.organProg, 'uCamPos'), eye);
      gl.uniform3fv(gl.getUniformLocation(this.organProg, 'uSunDir'), light.sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.organProg, 'uSunCol'), light.sunCol);
      gl.uniform3fv(gl.getUniformLocation(this.organProg, 'uSkyCol'), light.skyCol);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uSeason'), this.state.seasonPhase);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uWind'), wind);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uWet'), wet);
      gl.uniform1f(gl.getUniformLocation(this.organProg, 'uBareMode'), 0.0);

      if (this.oak.acornCount > 0 && this.state.seasonPhase > 0.21 && this.state.seasonPhase < 0.98) {
        gl.uniform1f(gl.getUniformLocation(this.organProg, 'uOrganType'), 0.0);
        gl.bindVertexArray(this.acornVao);
        gl.drawElementsInstanced(gl.TRIANGLES, this.acornMeshIdxCount, gl.UNSIGNED_SHORT, 0, this.oak.acornCount);
      }

      // 4c. Real 3D Spring Male Catkins (drooping yellow-green flowers in Spring!)
      if (this.oak.catkinCount > 0 && this.state.seasonPhase > 0.02 && this.state.seasonPhase < 0.32) {
        gl.uniform1f(gl.getUniformLocation(this.organProg, 'uOrganType'), 1.0);
        gl.bindVertexArray(this.catkinVao);
        gl.drawElementsInstanced(gl.TRIANGLES, this.catkinMeshIdxCount, gl.UNSIGNED_SHORT, 0, this.oak.catkinCount);
      }
    }

    // 5. Pure-ASCII Atmospheric Rain / Snow Precipitation
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;

    if (pMode > 1.5) {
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
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), PIXEL_ASCII_GLYPHS.length);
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
