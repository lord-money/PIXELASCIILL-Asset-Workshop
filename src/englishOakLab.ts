// PIXELASCIILL Asset Workshop — Living Botanical Engine #1: English Oak (Quercus robur)
// Direct Single-Pass Ultra-Condensed Pixel-Level Pure-ASCII 3D Botanical Engine:
//   - Exact Sky & Ground Pixel-Level Pure-ASCII Matrix (Ultra 2.2x3.0px | Pixel HD 2.8x3.8px | Cinema 4.8x6.4px)
//   - Authentic Quercus robur (English Oak) Botanical Leaf-Twig Atlas (1024x1024 2x2):
//       Real elongated obovate oak leaves with 4-5 pairs of rounded asymmetrical lobes, central midribs,
//       lateral veins & woody twiglets — ~180,000+ real oak leaves at 60 FPS!
//   - Seamless Organic 3D Wood Mesh:
//       Fluted buttress roots & flared branch collars embedded inside parent cores (zero flat tube caps!),
//       3D world-space craggy weathered oak bark (zero zebra stripes!), damp base moss & upper lichen.
//   - Autonomous Botanical Brain: Unique DNA per seed, 4 ages (Sapling/Young/Mature/Ancient),
//     continuous annual phenology (Spring/Summer/Autumn/Winter + falling leaves), wind/rain/snow & 24h sky.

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
  midBoughCount: number;
  upperLeaderCount: number;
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
  seasonPhase: number;
  autoCycle: boolean;
  weather: OakWeather;
  timePreset: OakTimePreset;
  camPreset: OakCamPreset;
  asciiMode: OakAsciiMode;
  bareSkeleton: boolean;
  woodTris: number;
  leafQuads: number;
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
  const windStr = rRange(0.02, 0.12);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(10, 18)),
      heightScale: rRange(0.42, 0.50),
      spreadScale: rRange(0.42, 0.52),
      trunkRadius: rRange(0.16, 0.22),
      crownBreakY: rRange(1.45, 1.95),
      trunkLeanX: rRange(-0.06, 0.06),
      trunkLeanZ: rRange(-0.06, 0.06),
      rootFlareCount: Math.floor(rRange(4, 6)),
      lowBoughCount: Math.floor(rRange(3, 5)),
      midBoughCount: Math.floor(rRange(3, 5)),
      upperLeaderCount: 2,
      gnarliness: rRange(0.32, 0.48),
      foliageFullness: rRange(0.92, 1.06),
      mossAmount: rRange(0.10, 0.24),
      lichenAmount: rRange(0.04, 0.12),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(40, 65)),
      heightScale: rRange(0.72, 0.82),
      spreadScale: rRange(0.76, 0.88),
      trunkRadius: rRange(0.38, 0.48),
      crownBreakY: rRange(2.25, 2.85),
      trunkLeanX: rRange(-0.07, 0.07),
      trunkLeanZ: rRange(-0.07, 0.07),
      rootFlareCount: Math.floor(rRange(5, 7)),
      lowBoughCount: Math.floor(rRange(4, 6)),
      midBoughCount: Math.floor(rRange(4, 6)),
      upperLeaderCount: 3,
      gnarliness: rRange(0.48, 0.66),
      foliageFullness: rRange(1.00, 1.14),
      mossAmount: rRange(0.24, 0.44),
      lichenAmount: rRange(0.14, 0.28),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(320, 520)),
      heightScale: rRange(1.04, 1.14),
      spreadScale: rRange(1.16, 1.30),
      trunkRadius: rRange(0.92, 1.18),
      crownBreakY: rRange(2.35, 3.05),
      trunkLeanX: rRange(-0.10, 0.10),
      trunkLeanZ: rRange(-0.10, 0.10),
      rootFlareCount: Math.floor(rRange(7, 9)),
      lowBoughCount: Math.floor(rRange(5, 7)),
      midBoughCount: Math.floor(rRange(5, 7)),
      upperLeaderCount: 3,
      gnarliness: rRange(0.80, 1.02),
      foliageFullness: rRange(1.06, 1.20),
      mossAmount: rRange(0.56, 0.86),
      lichenAmount: rRange(0.45, 0.78),
      windBiasX: Math.cos(windAng) * windStr * 1.25,
      windBiasZ: Math.sin(windAng) * windStr * 1.25,
    };
  }
  return {
    seed, age,
    ageYears: Math.round(rRange(130, 210)),
    heightScale: rRange(0.95, 1.06),
    spreadScale: rRange(0.98, 1.12),
    trunkRadius: rRange(0.64, 0.78),
    crownBreakY: rRange(2.55, 3.25),
    trunkLeanX: rRange(-0.08, 0.08),
    trunkLeanZ: rRange(-0.08, 0.08),
    rootFlareCount: Math.floor(rRange(6, 8)),
    lowBoughCount: Math.floor(rRange(5, 7)),
    midBoughCount: Math.floor(rRange(4, 6)),
    upperLeaderCount: 3,
    gnarliness: rRange(0.60, 0.78),
    foliageFullness: rRange(1.04, 1.18),
    mossAmount: rRange(0.35, 0.60),
    lichenAmount: rRange(0.24, 0.46),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

export const WOOD_FLOAT_STRIDE = 10;
export const LEAF_FLOAT_STRIDE = 14;
export const PIXEL_ASCII_GLYPHS = ' .,:;irsXA253hMH#';

interface FoliageAnchor {
  x: number;
  y: number;
  z: number;
  flex: number;
  lobeScale: number;
}

export interface GeneratedOakGeometry {
  genome: OakGenome;
  woodVerts: Float32Array;
  woodIndices: Uint32Array;
  leafVerts: Float32Array;
  leafIndices: Uint32Array;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generateEnglishOakGeometry(seed: number, age: OakAgeStage): GeneratedOakGeometry {
  const g = createOakGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const wVerts: number[] = [];
  const wIdx: number[] = [];
  const anchors: FoliageAnchor[] = [];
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
        localR *= 1.0 + Math.sin(ang * 3.0 + cur.v * 1.1) * 0.045 + Math.cos(ang * 5.0 - cur.v * 0.8) * 0.025;

        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const px = cur.x + nx * localR;
        const py = cur.y + ny * localR;
        const pz = cur.z + nz * localR;
        if (py > maxY) maxY = py;

        wVerts.push(px, py, pz, nx, ny, nz, uFrac, cur.v, cur.flex, order);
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

  // --- 1. Seamless Buttress Root Flares Embedded Inside Lower Trunk Core ---
  for (let r = 0; r < g.rootFlareCount; r++) {
    const baseAng = (r / g.rootFlareCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const rootLen = g.trunkRadius * rRange(2.4, 3.6);
    const startY = g.trunkRadius * rRange(1.20, 1.85);
    const startR = g.trunkRadius * rRange(0.46, 0.62);
    const nodes: TubeNode[] = [];

    nodes.push({ x: 0, y: startY + 0.25, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 });

    let px = Math.cos(baseAng) * g.trunkRadius * 0.35;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.35;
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
        r: Math.max(0.04, startR * (1.0 - t * 0.84)),
        flex: 0.0,
        v: t * 2.6,
        fluteAmt: 0.0,
      });
    }
    emitTubeChain(nodes, 9, 0, 0);
  }

  // --- 2. Gnarled Fluted Trunk (Order 0) with Smooth Crown-Break Taper ---
  const trunkNodes: TubeNode[] = [];
  const trunkSteps = 10;
  let tx = 0, ty = -0.18, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.crownBreakY + 0.35) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.52 * Math.pow(1.0 - t, 2.3) + 0.12 * Math.pow(t, 3.5);
    const topCap = i === trunkSteps ? 0.52 : 1.0;
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: g.trunkRadius * flare * mix(1.0, 0.85, t) * topCap,
      flex: t * 0.03,
      v: t * 4.0,
      fluteAmt: g.trunkRadius * 0.34 * Math.pow(1.0 - t, 1.5),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.04, 0.04) * g.gnarliness;
      tdz += rRange(-0.04, 0.04) * g.gnarliness;
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.88, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitTubeChain(trunkNodes, 16, 0, g.rootFlareCount);

  // --- 3. Wide-Spreading Sympodial English Oak Boughs with Seamless Embedded Collars ---
  const maxOrder = g.age === 'sapling' ? 3 : 4;

  const growLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    tier: 'low' | 'mid' | 'upper',
    embedDist: number
  ) => {
    const segs = order === 1 ? 8 : order === 2 ? 6 : order === 3 ? 4 : 3;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.16 : order === 2 ? 0.24 : order === 3 ? 0.28 : 0.26), 0, 1);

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

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const elbow = (order === 1 ? 0.26 : order === 2 ? 0.32 : 0.36) * g.gnarliness;
      cdx += (rng() - 0.5) * elbow + g.windBiasX * 0.05;
      cdz += (rng() - 0.5) * elbow + g.windBiasZ * 0.05;

      let yForce = 0.0;
      if (order === 1) {
        if (tier === 'low') yForce = t < 0.50 ? -0.09 : 0.15;
        else if (tier === 'mid') yForce = t < 0.45 ? 0.05 : -0.02;
        else yForce = t < 0.55 ? 0.06 : -0.11;
      } else {
        yForce = tier === 'low' ? 0.09 : tier === 'upper' && t > 0.6 ? -0.05 : 0.04;
      }
      cdy += yForce + (rng() - 0.5) * elbow * 0.55;
      const minDy = tier === 'low' ? -0.24 : -0.15;
      const maxDy = tier === 'upper' ? 0.78 : tier === 'mid' ? 0.58 : 0.44;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, minDy, maxDy), cdz);

      cx += cdx * segLen;
      cy = Math.max(1.90, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.7;

      const rCur = Math.max(0.015, radius * mix(1.0, 0.52, t));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      if (order < maxOrder && s >= 2 && s < segs) {
        const prob = order === 1 ? 0.72 : order === 2 ? 0.54 : 0.34;
        if (rng() < prob) {
          const sideSign = (s % 2 === 0 ? 1 : -1) * (rng() < 0.8 ? 1 : -1);
          const [latX, , latZ] = normalize3(-cdz * sideSign, 0, cdx * sideSign);
          const outMix = rRange(0.55, 0.85);
          const upBias = tier === 'low' ? rRange(0.10, 0.42) : rRange(0.02, 0.34);
          const [bdx, bdy, bdz] = normalize3(
            cdx * 0.50 + latX * outMix,
            cdy * 0.44 + upBias,
            cdz * 0.50 + latZ * outMix
          );
          const childR = Math.max(0.020, rCur * rRange(0.54, 0.68));
          const childL = length * rRange(0.48, 0.66);
          growLimb(cx, cy, cz, bdx, bdy, bdz, childL, childR, order + 1, fCur, tier, rCur * 0.55);
        }
      }

      if (order >= maxOrder - 1 && s >= segs - 1) {
        anchors.push({
          x: cx, y: cy, z: cz,
          flex: fCur,
          lobeScale: (order === maxOrder ? 1.0 : 0.84) * rRange(0.86, 1.18),
        });
      }
    }

    const sides = order === 1 ? 9 : order === 2 ? 7 : order === 3 ? 5 : 4;
    emitTubeChain(nodes, sides, order, 0);

    if (order < maxOrder) {
      const forks = order === 1 ? 3 : 2;
      for (let f = 0; f < forks; f++) {
        const spreadAng = (f - (forks - 1) * 0.5) * rRange(0.72, 1.10) + rRange(-0.20, 0.20);
        const ca = Math.cos(spreadAng);
        const sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const upLift = tier === 'upper' ? rRange(-0.08, 0.26) : rRange(0.04, 0.34);
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.65 + upLift, -0.16, 0.68), rotZ);
        const childR = Math.max(0.016, radius * 0.52 * (0.94 / Math.sqrt(forks)) * rRange(0.88, 1.12));
        const childL = length * rRange(0.56, 0.72);
        growLimb(cx, cy, cz, fdx, fdy, fdz, childL, childR, order + 1, flexEnd, tier, radius * 0.35);
      }
    } else {
      anchors.push({
        x: cx, y: cy, z: cz,
        flex: flexEnd,
        lobeScale: rRange(0.94, 1.26),
      });
    }
  };

  const crownTopR = g.trunkRadius * 0.84;
  const azBase = rRange(0, Math.PI * 2);
  const crownY = ty - 0.25;

  for (let i = 0; i < g.lowBoughCount; i++) {
    const az = azBase + (i / g.lowBoughCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const pitch = rRange(0.18, 0.46);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const len = rRange(3.4, 4.4) * g.spreadScale;
    const rad = crownTopR * rRange(0.46, 0.58);
    growLimb(tx + dx * crownTopR * 0.15, crownY - rRange(0.10, 0.45), tz + dz * crownTopR * 0.15, dx, dy, dz, len, rad, 1, 0.05, 'low', crownTopR * 0.55);
  }

  for (let i = 0; i < g.midBoughCount; i++) {
    const az = azBase + ((i + 0.5) / g.midBoughCount) * Math.PI * 2 + rRange(-0.26, 0.26);
    const pitch = rRange(0.58, 0.92);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const len = rRange(3.6, 4.5) * g.spreadScale;
    const rad = crownTopR * rRange(0.44, 0.56);
    growLimb(tx + dx * crownTopR * 0.12, crownY, tz + dz * crownTopR * 0.12, dx, dy, dz, len, rad, 1, 0.05, 'mid', crownTopR * 0.50);
  }

  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const pitch = rRange(1.02, 1.32);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const len = rRange(4.7, 5.7) * g.heightScale;
    const rad = crownTopR * rRange(0.44, 0.54);
    growLimb(tx + dx * crownTopR * 0.10, crownY + 0.08, tz + dz * crownTopR * 0.10, dx, dy, dz, len, rad, 1, 0.05, 'upper', crownTopR * 0.45);
  }

  // --- 4. Compute Crown Center & Radius for Volumetric Self-Shadowing (AO) ---
  let sumX = 0, sumY = 0, sumZ = 0;
  for (let i = 0; i < anchors.length; i++) {
    sumX += anchors[i].x;
    sumY += anchors[i].y;
    sumZ += anchors[i].z;
  }
  const aCount = Math.max(1, anchors.length);
  const crownCx = sumX / aCount;
  const crownCy = sumY / aCount;
  const crownCz = sumZ / aCount;

  let maxCrownDist = 1.0;
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const d = Math.hypot(a.x - crownCx, (a.y - crownCy) * 1.15, a.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 5. Lush Billowing Quercus robur Oak-Twig Cards (~10,500 cards = ~170,000 real lobed oak leaves at 60 FPS!) ---
  const targetQuads = Math.round(
    (g.age === 'sapling' ? 2800 : g.age === 'young' ? 7800 : g.age === 'ancient' ? 11500 : 10200) *
    g.foliageFullness
  );
  const quadsPerAnchor = Math.max(4, Math.min(12, Math.round(targetQuads / aCount)));

  const lVerts: number[] = [];
  const lIdx: number[] = [];

  for (let i = 0; i < anchors.length; i++) {
    const anc = anchors[i];
    const lobeR = (g.age === 'sapling' ? 0.90 : 1.42) * anc.lobeScale;

    for (let k = 0; k < quadsPerAnchor; k++) {
      const u1 = rng();
      const u2 = rng();
      const theta = u1 * Math.PI * 2;
      const cosPhi = 2 * u2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const shellR = lobeR * (0.14 + 0.86 * Math.pow(rng(), 0.56));

      const px = anc.x + sinPhi * Math.cos(theta) * shellR * 1.24;
      const py = anc.y + cosPhi * shellR * 0.72 + lobeR * 0.14;
      const pz = anc.z + sinPhi * Math.sin(theta) * shellR * 1.24;
      if (py + 0.7 > maxY) maxY = py + 0.7;

      const [nx, ny, nz] = normalize3(
        sinPhi * Math.cos(theta) * 0.56 + (px - crownCx) / maxCrownDist * 0.44,
        cosPhi * 0.48 + (py - crownCy) / maxCrownDist * 0.52 + 0.22,
        sinPhi * Math.sin(theta) * 0.56 + (pz - crownCz) / maxCrownDist * 0.44
      );

      const crownNorm = clamp(
        Math.hypot(px - crownCx, (py - crownCy) * 1.20, pz - crownCz) / (maxCrownDist + lobeR * 0.55),
        0, 1
      );
      const lobeOuter = clamp(shellR / lobeR, 0, 1);
      const heightShade = clamp((py - g.crownBreakY) / (maxY - g.crownBreakY + 0.5), 0, 1);
      const ao = clamp(0.14 + 0.46 * crownNorm + 0.24 * lobeOuter + 0.18 * heightShade, 0.12, 1.0);

      const sunExpose = clamp(ao * 0.65 + ny * 0.35, 0, 1);
      const hueVar = rng();
      const cr = mix(0.050, 0.24, sunExpose) * (0.86 + hueVar * 0.28);
      const cg = mix(0.175, 0.49, sunExpose) * (0.88 + hueVar * 0.24);
      const cb = mix(0.032, 0.098, sunExpose) * (0.84 + hueVar * 0.28);

      const qYaw = rng() * Math.PI * 2;
      const qPitch = rRange(-0.85, 0.85);
      const qRoll = rng() * Math.PI * 2;
      const [fwdX, fwdY, fwdZ] = normalize3(
        Math.cos(qYaw) * Math.cos(qPitch),
        Math.sin(qPitch),
        Math.sin(qYaw) * Math.cos(qPitch)
      );
      const frame = tangentFrame(fwdX, fwdY, fwdZ);
      const crl = Math.cos(qRoll);
      const srl = Math.sin(qRoll);
      const rx = frame.u[0] * crl + frame.v[0] * srl;
      const ry = frame.u[1] * crl + frame.v[1] * srl;
      const rz = frame.u[2] * crl + frame.v[2] * srl;
      const ux = -frame.u[0] * srl + frame.v[0] * crl;
      const uy = -frame.u[1] * srl + frame.v[1] * crl;
      const uz = -frame.u[2] * srl + frame.v[2] * crl;

      const tile = Math.floor(rng() * 4);
      const uMin = (tile & 1) * 0.5;
      const vMin = ((tile >> 1) & 1) * 0.5;

      const halfSize = (g.age === 'sapling' ? 0.56 : 0.82) * rRange(0.78, 1.24);
      const flex = clamp(anc.flex * (0.85 + 0.25 * lobeOuter), 0.25, 1.0);
      const phenoSeed = clamp(sunExpose * 0.58 + rng() * 0.42, 0, 1);

      const baseV = lVerts.length / LEAF_FLOAT_STRIDE;
      const corners: [number, number, number, number][] = [
        [-1, -1, uMin,       vMin],
        [ 1, -1, uMin + 0.5, vMin],
        [ 1,  1, uMin + 0.5, vMin + 0.5],
        [-1,  1, uMin,       vMin + 0.5],
      ];
      for (let c = 0; c < 4; c++) {
        const [sx, sy, u0, v0] = corners[c];
        lVerts.push(
          px + (rx * sx + ux * sy) * halfSize,
          py + (ry * sx + uy * sy) * halfSize,
          pz + (rz * sx + uz * sy) * halfSize,
          nx, ny, nz,
          u0, v0,
          cr, cg, cb,
          ao, flex, phenoSeed
        );
      }
      lIdx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    }
  }

  return {
    genome: g,
    woodVerts: new Float32Array(wVerts),
    woodIndices: new Uint32Array(wIdx),
    leafVerts: new Float32Array(lVerts),
    leafIndices: new Uint32Array(lIdx),
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shared Staggered Ultra-Condensed Pixel-Level Pure-ASCII Matrix (EXACT Sky & Ground!)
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

// --- 1. Atmospheric Sky Dome Shader ---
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

// --- 2. Grounded Meadow Pad Shader ---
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
  vec3 autumnTurf  = mix(vec3(0.24, 0.20, 0.07), vec3(0.46, 0.24, 0.08), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.14, 0.16, 0.10), vec3(0.24, 0.23, 0.16), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.78);
  col = mix(col, winterTurf, win * 0.72);

  float underCrown = 1.0 - smoothstep(uCrownRadius * 0.45, uCrownRadius * 1.18, r);
  float leafLitter = underCrown * smoothstep(0.56, 0.80, uSeason) * smoothstep(0.32, 0.75, n2);
  col = mix(col, mix(vec3(0.48, 0.23, 0.06), vec3(0.72, 0.42, 0.10), fibers), leafLitter * 0.75);

  float rootMulch = 1.0 - smoothstep(0.9, 2.8, r);
  col = mix(col, vec3(0.10, 0.075, 0.045) * (0.75 + 0.5 * fibers), rootMulch * 0.65);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.26) * (uCrownRadius * 0.55);
  float shDist = length(vWorldPos.xz - shCenter);
  float canopyDensity = mix(1.0, 0.30, win);
  float castShad = 1.0 - (1.0 - smoothstep(uCrownRadius * 0.32, uCrownRadius * 1.15, shDist)) * 0.64 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.5, uCrownRadius * 0.78, r)) * 0.36;

  vec3 lit = col * (uSkyCol * 0.46 * contactAo + uSunCol * max(L.y, 0.0) * 0.92 * castShad);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 3. Seamless 3D World-Space Craggy English Oak Bark Shader + Pixel-Level Pure-ASCII ---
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
  vOrder = aOrder;
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

const WOOD_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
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
uniform float uLichenAmt;
uniform float uCrownBreakY;

out vec4 outColor;

${PIXEL_ASCII_GLSL}

float hash31(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash31(i);
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

void main() {
  vec3 baseN = normalize(vNormal);

  // 3D WORLD-SPACE CRAGGY ENGLISH OAK BARK (seamless across trunk/root/branch collars — ZERO zebra stripes!)
  vec3 bp = vWorldPos * vec3(4.2, 1.35, 4.2);
  vec3 warp = vec3(
    noise3(bp * 0.65 + vec3(3.1, 1.7, 5.4)),
    noise3(bp * 0.65 + vec3(-4.2, 6.1, 2.3)),
    noise3(bp * 0.65 + vec3(7.3, -2.9, -1.8))
  ) * 1.6;
  float nA = noise3(bp + warp);
  float nB = noise3(bp * 2.35 - warp * 0.8);
  float nC = noise3(vWorldPos * 14.0);
  float crack = 1.0 - smoothstep(0.02, 0.14, abs(nA - 0.5));
  float subCrack = 1.0 - smoothstep(0.02, 0.11, abs(nB - 0.5));
  float plateHeight = clamp((nA * 0.55 + nB * 0.30 + nC * 0.15) - crack * 0.45 - subCrack * 0.25, 0.0, 1.0);

  vec3 bGrad = vec3(dFdx(plateHeight), dFdy(plateHeight), 0.0);
  vec3 N = normalize(baseN - clamp(bGrad * 2.8, vec3(-0.48), vec3(0.48)));

  vec3 deepCrack  = vec3(0.032, 0.025, 0.018);
  vec3 midBark    = vec3(0.145, 0.118, 0.088);
  vec3 roughPlate = vec3(0.265, 0.228, 0.185);
  vec3 albedo = mix(deepCrack, midBark, smoothstep(0.12, 0.48, plateHeight));
  albedo = mix(albedo, roughPlate, smoothstep(0.55, 0.88, plateHeight) * (0.75 + 0.5 * nC));

  // Damp emerald bark moss creeping into shaded lower trunk & root buttress crevices
  float mossN = noise3(vWorldPos * 1.45 + vec3(2.3, 0.0, -4.1));
  float lowZone = 1.0 - smoothstep(0.35, uCrownBreakY * 1.50, vWorldPos.y);
  float shadeSide = clamp(-baseN.z * 0.55 + baseN.y * 0.45 + 0.28, 0.0, 1.0);
  float mossMask = smoothstep(0.36, 0.72, mossN + uMossAmt * 0.36 - 0.16) * lowZone * shadeSide * smoothstep(2.0, 0.0, vOrder);
  albedo = mix(albedo, mix(vec3(0.045, 0.20, 0.040), vec3(0.14, 0.35, 0.075), nC), mossMask * 0.86);

  // Crusty pale sage-green foliose lichen on older upper boughs
  float lichenN = noise3(vWorldPos * 2.2 - vec3(5.1, 1.4, 3.7));
  float lichenMask = smoothstep(0.56, 0.82, lichenN + uLichenAmt * 0.28 - 0.14)
                   * smoothstep(0.22, 0.72, baseN.y) * smoothstep(uCrownBreakY * 0.75, uCrownBreakY * 1.35, vWorldPos.y);
  albedo = mix(albedo, vec3(0.40, 0.48, 0.34) * (0.8 + 0.4 * nC), lichenMask * 0.74);

  albedo *= mix(1.0, 0.68, uWet * 0.58);
  float snowCoat = uSnow * smoothstep(0.36, 0.78, baseN.y) * (0.65 + 0.35 * nC);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowCoat * 0.92);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.24) / 1.24, 0.0, 1.0);
  float ao = clamp(0.30 + 0.48 * plateHeight + 0.22 * smoothstep(0.0, 8.0, vWorldPos.y), 0.18, 1.0);

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(16.0, 72.0, uWet)) * (0.03 + 0.36 * uWet);
  vec3 hemi = mix(vec3(0.05, 0.07, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.48;
  vec3 lit = albedo * (hemi + uSunCol * (ndl * 0.98 + wrapNdl * 0.18)) * ao + uSunCol * spec;

  lit = lit / (lit + vec3(0.76));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth, 0.56 + plateHeight * 0.38, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 4. Botanical Quercus robur Multi-Leaf Twig Card Shader + Pixel-Level Pure-ASCII ---
const LEAF_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec3 aColor;
layout(location = 4) in float aAo;
layout(location = 5) in float aFlex;
layout(location = 6) in float aPheno;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uBareMode;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec3 vColor;
out float vAo;
out float vPheno;
out float vAlive;

void main() {
  float budOpen = smoothstep(0.02 + aPheno * 0.10, 0.12 + aPheno * 0.12, uSeason);
  float marcescent = step(0.955, aPheno);
  float dropT = smoothstep(0.62 + (1.0 - aPheno) * 0.15, 0.73 + (1.0 - aPheno) * 0.15, uSeason);
  float alive = budOpen * (1.0 - dropT * (1.0 - marcescent)) * (1.0 - uBareMode);

  vec3 pos = aPos;
  if (alive > 0.05) {
    float hFactor = clamp(pos.y / 12.0, 0.0, 1.0);
    float gust = sin(uTime * (1.2 + uWind * 1.6) + pos.x * 0.20 + pos.z * 0.16) * 0.65
               + sin(uTime * (2.5 + uWind * 2.1) - pos.x * 0.42 + pos.y * 0.28) * 0.35;
    float bendAmp = (0.03 + uWind * 0.48) * aFlex * (0.30 + 0.70 * hFactor);
    pos.x += (gust + uWind * 0.50) * bendAmp;
    pos.z += (gust * 0.45) * bendAmp;
    pos.y -= (uWind * 0.12 + uWet * 0.06) * aFlex * hFactor;

    float flt = sin(uTime * (4.0 + uWind * 5.5) + aPheno * 24.0 + pos.x * 2.2 + pos.z * 2.0);
    float fAmp = (0.014 + uWind * 0.070) * aFlex;
    pos.x += flt * fAmp;
    pos.y += cos(uTime * (3.5 + uWind * 4.5) + aPheno * 19.0) * fAmp * 0.7;
  } else {
    pos = vec3(0.0, -999.0, 0.0);
  }

  vWorldPos = pos;
  vNormal = aNormal;
  vUv = aUv;
  vColor = aColor;
  vAo = aAo;
  vPheno = aPheno;
  vAlive = alive;
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

const LEAF_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec3 vColor;
in float vAo;
in float vPheno;
in float vAlive;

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

void main() {
  if (vAlive < 0.08) discard;
  vec4 tex = texture(uLeafTex, vUv);
  float alphaCutoff = mix(0.75, 0.42, clamp(vAlive, 0.0, 1.0));
  if (tex.a < alphaCutoff) discard;

  float isLeaf = clamp((tex.g - tex.r) * 3.2 + 0.35, 0.0, 1.0);
  vec3 albedo = mix(tex.rgb * 0.85, tex.rgb * vColor * 3.1, isLeaf);

  float springTint = 1.0 - smoothstep(0.10, 0.28, uSeason);
  albedo = mix(albedo, vec3(0.30, 0.58, 0.11) * (0.72 + 0.48 * tex.g), springTint * 0.76 * isLeaf);

  float autStart = 0.48 + (1.0 - vPheno) * 0.12;
  float autProg  = smoothstep(autStart, autStart + 0.16, uSeason);
  vec3 goldCol   = vec3(0.78, 0.54, 0.09);
  vec3 russetCol = vec3(0.56, 0.22, 0.05);
  vec3 dryBronze = vec3(0.34, 0.19, 0.08);
  vec3 autCol = mix(goldCol, russetCol, smoothstep(0.25, 0.85, autProg));
  autCol = mix(autCol, dryBronze, smoothstep(0.76, 0.90, uSeason));
  albedo = mix(albedo, autCol * (0.68 + 0.52 * tex.g), autProg * 0.92 * isLeaf);

  albedo *= mix(1.0, 0.76, uWet * 0.48);
  vec3 N = normalize(vNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.76, N.y) * (0.65 + 0.35 * tex.g);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowCoat * 0.86);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.34) / 1.34, 0.0, 1.0);
  float sss = pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.28 + 0.58 * vAo) * max(L.y + 0.2, 0.0) * isLeaf;

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(24.0, 80.0, uWet)) * (0.04 + 0.32 * uWet);

  vec3 hemi = mix(vec3(0.05, 0.09, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.50;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct) * vAo
           + albedo * vec3(1.45, 1.25, 0.45) * sss * uSunCol
           + uSunCol * spec * vAo;

  lit = lit / (lit + vec3(0.76));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth, 0.26 + tex.g * 0.42, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 5. Pure-ASCII Atmospheric Weather Particles ---
const PARTICLE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed;
uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform float uMode;
uniform float uWind;
out vec3 vColor;
out float vGlyphId;
out float vActive;

void main() {
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode > 1.5 && uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(22.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 5.0;
    gl_PointSize = clamp((0.14 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else if (uMode > 2.5) {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(20.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.4 + t * uWind * 3.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.2;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 3.0;
    gl_PointSize = clamp((0.13 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * (0.09 + uWind * 0.07));
    p.y = mix(11.5, 0.08, t);
    p.x += sin(uTime * 1.8 + ph * 22.0) * 1.2 + t * (1.2 + uWind * 5.2);
    p.z += cos(uTime * 1.5 + ph * 19.0) * 1.0 + t * uWind * 1.8;
    vColor = mix(vec3(0.86, 0.56, 0.12), vec3(0.66, 0.24, 0.07), fract(ph * 7.3));
    vGlyphId = 2.0;
    gl_PointSize = clamp((0.16 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 3.0, 10.0);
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
// Procedural Botanical 1024x1024 Quercus robur (English Oak) Leaf-Twig Atlas
// ==============================================================================
function drawQuercusRoburLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  len: number, maxW: number,
  angle: number,
  shade: number,
  rng: () => number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const lobesL = 4 + Math.floor(rng() * 2);
  const lobesR = 4 + Math.floor(rng() * 2);
  const steps = 44;

  const sampleHalfWidth = (t: number, lobeCount: number, phase: number): number => {
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.55 + 0.55 * t);
    const lobeWave = 0.70 + 0.38 * Math.sin(t * lobeCount * Math.PI * 2 - 1.1 + phase);
    return maxW * env * lobeWave;
  };

  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    ctx.lineTo(sampleHalfWidth(t, lobesR, 0.15), -t * len);
  }
  for (let i = steps - 1; i >= 0; i--) {
    const t = i / steps;
    ctx.lineTo(-sampleHalfWidth(t, lobesL, -0.25), -t * len);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 0, -len);
  const r0 = Math.round(clamp(52 * shade, 15, 255));
  const g0 = Math.round(clamp(124 * shade, 35, 255));
  const b0 = Math.round(clamp(36 * shade, 12, 255));
  const r1 = Math.round(clamp(106 * shade, 25, 255));
  const g1 = Math.round(clamp(184 * shade, 55, 255));
  const b1 = Math.round(clamp(50 * shade, 18, 255));
  grad.addColorStop(0, `rgb(${r0},${g0},${b0})`);
  grad.addColorStop(1, `rgb(${r1},${g1},${b1})`);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = `rgba(${Math.round(r0 * 0.42)},${Math.round(g0 * 0.42)},${Math.round(b0 * 0.42)},0.78)`;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.strokeStyle = `rgba(${Math.round(clamp(155 * shade, 40, 255))},${Math.round(clamp(208 * shade, 65, 255))},${Math.round(clamp(78 * shade, 25, 255))},0.68)`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -len * 0.90);
  ctx.stroke();

  ctx.lineWidth = 1.3;
  for (let v = 1; v <= 4; v++) {
    const tv = v * 0.19;
    const yv = -tv * len;
    const wR = sampleHalfWidth(tv + 0.06, lobesR, 0.15) * 0.78;
    const wL = sampleHalfWidth(tv + 0.06, lobesL, -0.25) * 0.78;
    ctx.beginPath();
    ctx.moveTo(0, yv);
    ctx.lineTo(wR, yv - len * 0.10);
    ctx.moveTo(0, yv);
    ctx.lineTo(-wL, yv - len * 0.10);
    ctx.stroke();
  }
  ctx.restore();
}

function buildOakLeafAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const size = 1024;
  const tile = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.clearRect(0, 0, size, size);

  const rng = createRng(99417);

  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const ox = tx * tile;
      const oy = ty * tile;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, tile, tile);
      ctx.clip();

      const cx = ox + tile * 0.5;
      const cy = oy + tile * 0.52;

      ctx.strokeStyle = 'rgb(74, 56, 38)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, oy + tile * 0.90);
      ctx.quadraticCurveTo(cx + (rng() - 0.5) * 35, cy + 40, cx + (rng() - 0.5) * 28, oy + tile * 0.24);
      ctx.stroke();

      const subTwigs = [
        [-115, -45], [118, -38], [-95, 55], [100, 62], [-42, -118], [48, -112],
      ];
      ctx.lineWidth = 4.5;
      for (const [dx, dy] of subTwigs) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * 0.35);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
      }

      const leafSpecs: { x: number; y: number; ang: number; len: number; w: number; shade: number }[] = [];
      for (let i = 0; i < 18; i++) {
        const ring = i < 8 ? 0 : 1;
        const baseA = (i / (ring === 0 ? 8 : 10)) * Math.PI * 2 + (rng() - 0.5) * 0.42;
        const dist = ring === 0 ? (22 + rng() * 52) : (56 + rng() * 78);
        const lx = cx + Math.cos(baseA) * dist;
        const ly = cy + Math.sin(baseA) * dist;
        const ang = baseA + Math.PI * 0.5 + (rng() - 0.5) * 0.65;
        const len = 122 + rng() * 52;
        const w = len * (0.30 + rng() * 0.08);
        const shade = ring === 0 ? (0.64 + rng() * 0.22) : (0.86 + rng() * 0.28);
        leafSpecs.push({ x: lx, y: ly, ang, len, w, shade });
      }
      leafSpecs.sort((a, b) => a.shade - b.shade);
      for (const lf of leafSpecs) {
        drawQuercusRoburLeaf(ctx, lf.x, lf.y, lf.len, lf.w, lf.ang, lf.shade, rng);
      }

      ctx.restore();
    }
  }

  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create leaf atlas');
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
  private partProg: WebGLProgram;

  private asciiAtlas: WebGLTexture;
  private leafAtlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;

  private woodVao: WebGLVertexArrayObject;
  private woodVbo: WebGLBuffer;
  private woodIbo: WebGLBuffer;
  private woodIndexCount = 0;

  private leafVao: WebGLVertexArrayObject;
  private leafVbo: WebGLBuffer;
  private leafIbo: WebGLBuffer;
  private leafIndexCount = 0;

  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private oak: GeneratedOakGeometry;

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
    leafQuads: 0,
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
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);

    this.asciiAtlas = buildPixelAsciiAtlas(gl);
    this.leafAtlas = buildOakLeafAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.woodVao = mkVao();
    this.woodVbo = mkBuf();
    this.woodIbo = mkBuf();
    this.leafVao = mkVao();
    this.leafVbo = mkBuf();
    this.leafIbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.oak = generateEnglishOakGeometry(this.state.seed, this.state.age);
    this.uploadOakGeometry();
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

  private uploadOakGeometry(): void {
    const gl = this.gl;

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

    this.leafIndexCount = this.oak.leafIndices.length;
    const lStride = LEAF_FLOAT_STRIDE * 4;
    gl.bindVertexArray(this.leafVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.leafVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.leafVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, lStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, lStride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, lStride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, lStride, 32);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, lStride, 44);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 1, gl.FLOAT, false, lStride, 48);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribPointer(6, 1, gl.FLOAT, false, lStride, 52);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.leafIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.oak.leafIndices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    this.state.woodTris = Math.round(this.woodIndexCount / 3);
    this.state.leafQuads = Math.round(this.leafIndexCount / 6);
    this.state.branchCount = this.oak.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: OakAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.oak = generateEnglishOakGeometry(this.state.seed, this.state.age);
    this.uploadOakGeometry();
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
      this.orbitTarget = [0, h * 0.44, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.08;
      this.orbitDist = Math.max(12.0, Math.max(h * 1.45, r * 2.45));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY + 2.0, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.32;
      this.orbitDist = Math.max(6.0, r * 0.90);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY * 0.58, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.6, this.oak.genome.trunkRadius * 6.5);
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
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.035) % 1.0;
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

    // Ultra-condensed staggered pixel-level ASCII cell sizing (exact Sky & Ground style!)
    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    // CRITICAL: Always enable depthMask(true) BEFORE gl.clear(DEPTH_BUFFER_BIT)!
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

    // 2. Ground Meadow Disc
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

    // 3. Seamless 3D English Oak Wood Skeleton (Craggy Bark + Moss + Lichen + Pixel-ASCII)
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
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uLichenAmt'), this.oak.genome.lichenAmount);
    gl.uniform1f(gl.getUniformLocation(this.woodProg, 'uCrownBreakY'), this.oak.genome.crownBreakY);
    gl.bindVertexArray(this.woodVao);
    gl.drawElements(gl.TRIANGLES, this.woodIndexCount, gl.UNSIGNED_INT, 0);

    // 4. Lush Botanical Quercus robur Oak-Leaf Twig Clouds (Pixel-ASCII)
    if (!this.state.bareSkeleton) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.leafAtlas);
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
      gl.drawElements(gl.TRIANGLES, this.leafIndexCount, gl.UNSIGNED_INT, 0);
    }

    // 5. Pure-ASCII Atmospheric Weather Particles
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
