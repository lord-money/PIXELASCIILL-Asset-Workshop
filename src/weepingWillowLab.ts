// PIXELASCIILL Asset Workshop — Living Botanical Engine #5: Weeping Willow (Salix babylonica)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque bark/whips/buds
//     at macro zoom, and crisp ASCII cutouts on dense cascading willow curtains, catkins & cotton down.
//   - Authentic Salix babylonica Architecture & Living Nature Lifecycle:
//       * Iconic Billowing Fountain-Dome & Vaulted Cathedral Interior (Mature ~11-13m H, W/H ~ 1.18-1.32):
//         Sturdy, slightly leaning, deeply furrowed interlaced diamond-ridged trunk (massively burled
//         on Ancient) forking into heavy arched limbs enveloped cleanly beneath a full rounded dome.
//       * Dense Bundled Cascading Weeping Tresses (ZERO sparse confetti!): Hundreds of continuous
//         golden-olive pendulous whips grouped into lush vertical waterfall tresses that arch up and
//         over the upper limbs before draping in bold 3D sunlit/shaded vertical folds down near the grass.
//       * Continuous Bare Golden Whips in Winter: Tight axial whip spacing (0.14m) with appressed
//         reddish-amber buds seated directly along the golden cords — zero floating winter specks.
//       * Complete Living Organs & Real Phenology:
//           1. Appressed pointed reddish-amber single-scale winter buds (kind=4).
//           2. Fuzzy golden-yellow Spring male catkins lining the whips (kind=2).
//           3. Wispy silvery-white cottony willow seed plumes drifting in late Spring (kind=3).
//           4. Continuous feathery sleeves of narrow linear-lanceolate leaves (kind=1) with
//              silvery-glaucous shimmer: Spring chartreuse-lime -> Summer lush olive-emerald ->
//              Autumn luminous golden-yellow vertical cascades -> late Autumn golden leaf fall.

export type WillowAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type WillowWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type WillowTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type WillowCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type WillowAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface WillowGenome {
  seed: number;
  age: WillowAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  primaryBoughCount: number;
  upperLeaderCount: number;
  curtainDrapeFrac: number;
  foliageFullness: number;
  burlStrength: number;
  catkinAbundance: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface WillowLabState {
  seed: number;
  age: WillowAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: WillowWeather;
  timePreset: WillowTimePreset;
  camPreset: WillowCamPreset;
  asciiMode: WillowAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

export const WILLOW_ASCII_STRIDE = 15;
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

export function createWillowGenome(seed: number, age: WillowAgeStage): WillowGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.08);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(4, 9)),
      trunkHeight: rRange(2.2, 2.8),
      trunkRadius: rRange(0.11, 0.15),
      crownBreakFrac: rRange(0.54, 0.62),
      spreadScale: rRange(0.46, 0.54),
      trunkLeanX: rRange(-0.08, 0.08),
      trunkLeanZ: rRange(-0.08, 0.08),
      primaryBoughCount: 7,
      upperLeaderCount: 3,
      curtainDrapeFrac: rRange(0.72, 0.84),
      foliageFullness: rRange(0.96, 1.08),
      burlStrength: 0.04,
      catkinAbundance: rRange(0.35, 0.50),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(14, 26)),
      trunkHeight: rRange(3.2, 3.9),
      trunkRadius: rRange(0.24, 0.32),
      crownBreakFrac: rRange(0.52, 0.60),
      spreadScale: rRange(0.68, 0.78),
      trunkLeanX: rRange(-0.11, 0.11),
      trunkLeanZ: rRange(-0.11, 0.11),
      primaryBoughCount: 9,
      upperLeaderCount: 4,
      curtainDrapeFrac: rRange(0.80, 0.90),
      foliageFullness: rRange(1.00, 1.12),
      burlStrength: 0.08,
      catkinAbundance: rRange(0.50, 0.65),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(70, 120)),
      trunkHeight: rRange(4.4, 5.2),
      trunkRadius: rRange(0.64, 0.80),
      crownBreakFrac: rRange(0.48, 0.56),
      spreadScale: rRange(0.98, 1.12),
      trunkLeanX: rRange(-0.14, 0.14),
      trunkLeanZ: rRange(-0.14, 0.14),
      primaryBoughCount: 12,
      upperLeaderCount: 5,
      curtainDrapeFrac: rRange(0.86, 0.96),
      foliageFullness: rRange(1.06, 1.18),
      burlStrength: 0.24,
      catkinAbundance: rRange(0.62, 0.76),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  // Default: 'mature' — Iconic lush billowing fountain-dome Weeping Willow (8910, 8911, 8914, 8916.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(35, 65)),
    trunkHeight: rRange(3.7, 4.4),
    trunkRadius: rRange(0.42, 0.54),
    crownBreakFrac: rRange(0.50, 0.58),
    spreadScale: rRange(0.82, 0.94),
    trunkLeanX: rRange(-0.12, 0.12),
    trunkLeanZ: rRange(-0.12, 0.12),
    primaryBoughCount: 10,
    upperLeaderCount: 4,
    curtainDrapeFrac: rRange(0.84, 0.94),
    foliageFullness: rRange(1.04, 1.16),
    burlStrength: 0.12,
    catkinAbundance: rRange(0.58, 0.72),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface TressAnchor {
  x: number;
  y: number;
  z: number;
  outX: number;
  outZ: number;
  flexBase: number;
  boughId: number;
  isCrownTop: boolean;
  isPerimeter: boolean;
}

export interface GeneratedPureAsciiWillow {
  genome: WillowGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiWillow(seed: number, age: WillowAgeStage): GeneratedPureAsciiWillow {
  const g = createWillowGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const tressAnchors: TressAnchor[] = [];
  let branchCount = 0;
  let maxY = 2.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, gr: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, gr, b, kind, glyphId, size, flex, phenoSeed, variant);
    if (y > maxY) maxY = y;
  };

  interface SpineNode {
    x: number; y: number; z: number;
    r: number; flex: number; v: number; fluteAmt: number;
  }

  // Sheltered lower moss pads on rugged riverside willow trunk
  const mossPads: { y: number; ang: number; radY: number; radA: number }[] = [];
  for (let m = 0; m < 10; m++) {
    mossPads.push({
      y: 0.18 + rng() * Math.min(2.0, g.trunkHeight * 0.62),
      ang: 1.8 + rng() * 2.4,
      radY: 0.16 + rng() * 0.26,
      radA: 0.18 + rng() * 0.26,
    });
  }

  // ===========================================================================
  // 1. CRAGGY DEEPLY-FURROWED INTERLACED DIAMOND-RIDGED WILLOW BARK (8913, 8917.jpg!)
  // ===========================================================================
  const emitWillowWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.044 : order === 1 ? 0.052 : 0.060;
    const ptSize = order === 0 ? 0.120 : order === 1 ? 0.098 : 0.058;
    const stepC = order === 0 ? 0.044 : order === 1 ? 0.052 : 0.060;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.08 : 0.20;

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s], b = nodes[s + 1];
      const segDx = b.x - a.x, segDy = b.y - a.y, segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.014) continue;
      const [dx, dy, dz] = [segDx / segLen, segDy / segLen, segDz / segLen];
      const { u, v } = tangentFrame(dx, dy, dz);

      const subSteps = Math.max(1, Math.ceil(segLen / stepL));
      for (let k = 0; k < subSteps; k++) {
        const t = k / subSteps;
        const cx = a.x + segDx * t;
        const cy = a.y + segDy * t;
        const cz = a.z + segDz * t;
        const rad = mix(a.r, b.r, t);
        const flex = mix(a.flex, b.flex, t) + baseFlex;
        const vCoord = mix(a.v, b.v, t);
        const fluteAmt = mix(a.fluteAmt, b.fluteAmt, t);

        const circ = 2 * Math.PI * Math.max(rad, 0.016);
        const around = Math.max(order >= 2 ? 6 : 10, Math.min(48, Math.ceil(circ / stepC)));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.15;
          const axJitter = (rng() - 0.5) * stepL * 0.90;
          const jx = cx + dx * axJitter;
          const jy = cy + dy * axJitter;
          const jz = cz + dz * axJitter;
          const jv = vCoord + axJitter;

          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          let localR = rad;
          let r = 0.34, gr = 0.28, bCol = 0.21;
          let glyphId = 3;
          let satinFlag = 0.62;

          if (order <= 1) {
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + Math.sin(jv * 0.5) * 0.4 + (g.seed & 0xff) * 0.25)), 1.5);
              localR += flute * fluteAmt;
            }
            if (order === 0 && g.burlStrength > 0.05) {
              const burl = Math.max(0, Math.sin(jv * 2.2 + ang * 3.0) * Math.cos(jv * 1.4 - ang * 2.0));
              localR += Math.pow(burl, 2.5) * rad * g.burlStrength;
            }

            const d1 = Math.abs(Math.sin(ang * 5.5 + jv * 1.15 + Math.sin(jv * 1.9) * 0.42));
            const d2 = Math.abs(Math.sin(ang * 5.5 - jv * 1.05 + Math.cos(jv * 1.7) * 0.42));
            const fineCrack = Math.abs(Math.sin(ang * 17.0 + Math.sin(jv * 2.8) * 0.8));
            const ridgeRaw = Math.max(d1, d2) * 0.82 + fineCrack * 0.18;
            const ridge = clamp((ridgeRaw - 0.22) / 0.70, 0, 1);

            let isMoss = false;
            if (order === 0) {
              for (let m = 0; m < mossPads.length; m++) {
                const mp = mossPads[m];
                const dyM = (jy - mp.y) / mp.radY;
                if (Math.abs(dyM) > 1.2) continue;
                let da = Math.abs(ang - mp.ang);
                if (da > Math.PI) da = Math.PI * 2 - da;
                const dxM = da / mp.radA;
                if (dxM * dxM + dyM * dyM < 0.78 + 0.30 * Math.sin(ang * 10.0 + jy * 8.0)) { isMoss = true; break; }
              }
            }

            const n = 0.90 + rng() * 0.18;
            if (isMoss) {
              localR *= 1.004;
              r = 0.10 * n; gr = 0.28 * n; bCol = 0.06 * n;
              glyphId = rng() < 0.5 ? 4 : 3;
              satinFlag = 0.58;
            } else {
              localR *= (0.94 + 0.075 * ridge);
              r = mix(0.085, 0.42, ridge) * n;
              gr = mix(0.065, 0.35, ridge) * n;
              bCol = mix(0.050, 0.26, ridge) * n;
              glyphId = ridge < 0.34 ? 7 : (ridge < 0.68 ? 1 : 3);
              satinFlag = mix(0.38, 0.72, ridge);
            }
          } else {
            // Order 2 slender olive-brown arching sub-branches (tuck cleanly inside dome!)
            const n = 0.90 + rng() * 0.16;
            r = 0.36 * n; gr = 0.32 * n; bCol = 0.18 * n;
            glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            satinFlag = 0.72;
          }

          pushPt(jx + nx * localR, jy + ny * localR, jz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // --- 2. Broad Grounded Riverside Root Buttresses ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 8 : 6;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.26, 0.26);
    const rootLen = g.trunkRadius * rRange(2.4, 3.6);
    const startY = g.trunkRadius * rRange(1.0, 1.5);
    const startR = g.trunkRadius * rRange(0.45, 0.60);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.14, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.32;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.32;
    let ang = baseAng;
    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      ang += rRange(-0.20, 0.20);
      px += Math.cos(ang) * (rootLen / 4);
      pz += Math.sin(ang) * (rootLen / 4);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.12 * t, z: pz, r: Math.max(0.04, startR * (1.0 - t * 0.84)), flex: 0, v: t * 2.0, fluteAmt: 0 });
    }
    emitWillowWoodSpine(nodes, 0, 0);
  }

  // --- 3. Sturdy, Slightly Leaning, Deeply Furrowed Willow Trunk ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 10;
  let tx = 0, ty = -0.14, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.14) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.45 * Math.pow(1.0 - t, 2.4);
    const topTaper = mix(1.0, 0.56, Math.pow(t, 1.15));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.08, g.trunkRadius * flare * topTaper),
      flex: t * 0.04,
      v: ty,
      fluteAmt: g.trunkRadius * 0.26 * Math.pow(1.0 - t, 1.4),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.04, 0.04);
      tdz += rRange(-0.04, 0.04);
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.88, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitWillowWoodSpine(trunkNodes, 0, rootCount);

  // --- 4. Vaulted Cathedral Skeleton (Arching Boughs Enveloped Cleanly Inside the Billowing Dome!) ---
  const growWillowLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isOuterArch: boolean, isCrownTop: boolean, embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 6 : 5;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.12 : 0.22), 0, 0.48);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.15, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const sinCurve = Math.sin(t * Math.PI * 1.4 + boughId * 1.6) * 0.14;
      const cosCurve = Math.cos(t * Math.PI * 1.3 + boughId * 1.1) * 0.12;
      // Graceful arching boughs that curve gently DOWN at outer tips (NEVER poking straight up like bare spikes!)
      if (isOuterArch) {
        cdy += (t < 0.35 ? 0.04 : -0.26) + (rng() - 0.5) * 0.07;
      } else {
        cdy += (t < 0.42 ? 0.05 : -0.22) + (rng() - 0.5) * 0.08;
      }
      cdx += sinCurve + (rng() - 0.5) * 0.15 + g.windBiasX * 0.04;
      cdz += cosCurve + (rng() - 0.5) * 0.15 + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.45, 0.86), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.age === 'sapling' ? 2.4 : 3.4, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      // Taper Order 2 tips finely so they transition seamlessly into cascading golden weeping whips!
      const rCur = Math.max(order === 1 ? 0.032 : 0.011, radius * Math.pow(1.0 - t * 0.72, order === 1 ? 1.15 : 1.35));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      if (order === 1 && (s === 2 || s === 4 || s === 5)) {
        const side = (s % 2 === 0) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.54 + latX * rRange(0.56, 0.82),
          cdy * 0.48 + rRange(0.02, 0.24),
          cdz * 0.54 + latZ * rRange(0.56, 0.82)
        );
        growWillowLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.46, 0.62), Math.max(0.020, rCur * rRange(0.48, 0.62)), 2, fCur, isOuterArch, isCrownTop, rCur * 0.65, boughId);
      }

      // Anchor lush weeping tresses along ALL upper/outer Order 1 & Order 2 nodes so zero bare wood pokes out!
      if ((order === 2 && s >= 1) || (order === 1 && s >= 3)) {
        const [ox, , oz] = normalize3(cx, 0, cz);
        tressAnchors.push({
          x: cx, y: cy, z: cz,
          outX: ox, outZ: oz,
          flexBase: fCur, boughId,
          isCrownTop: isCrownTop || (order === 2 && s >= 3),
          isPerimeter: (order === 2 && s >= 3) || (order === 1 && s === segs),
        });
      }
    }

    emitWillowWoodSpine(nodes, order, 0);

    if (order < 2) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.42, 0.66) + rRange(-0.10, 0.10);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.58 + rRange(-0.10, 0.18), -0.32, 0.78), rotZ);
        growWillowLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.50, 0.64), Math.max(0.016, radius * 0.42), 2, flexEnd, isOuterArch, isCrownTop, radius * 0.52, boughId);
      }
    }
  };

  // Spawn vaulted cathedral boughs + full central dome crown leaders (ZERO V-cleft!)
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let i = 0; i < g.primaryBoughCount; i++) {
    const frac = i / Math.max(1, g.primaryBoughCount - 1);
    const hFrac = mix(g.crownBreakFrac, 0.94, frac);
    const nPos = hFrac * trunkSteps;
    const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
    const nf = nPos - n0;
    const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

    const az = azBase + i * 2.39996 + rRange(-0.20, 0.20);
    const isOuter = frac < 0.55;
    const pitch = mix(0.44, 1.04, Math.pow(frac, 0.85)) + rRange(-0.07, 0.07);
    const domeEnv = 0.80 + 0.28 * Math.sin(Math.pow(clamp(frac, 0.02, 0.98), 0.78) * Math.PI);
    const len = rRange(3.4, 4.4) * g.spreadScale * domeEnv;
    growWillowLimb(bx, by, bz, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.042, bR * rRange(0.46, 0.62)), 1, 0.05, isOuter, !isOuter, bR * 0.72, nextBoughId++);
  }

  const topN = trunkNodes[trunkNodes.length - 1];
  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const pitch = rRange(0.88, 1.14);
    const len = rRange(3.5, 4.4) * g.spreadScale * (i === 0 ? 1.08 : 0.96);
    growWillowLimb(topN.x, topN.y, topN.z, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.038, topN.r * rRange(0.48, 0.64)), 1, 0.07, false, true, topN.r * 0.72, nextBoughId++);
  }
  // 3 interlaced central dome leaders creating a gently peaked, rounded willow fountain dome (no flat/boxy top!)
  const cAz0 = rRange(0, Math.PI * 2);
  for (let ci = 0; ci < 3; ci++) {
    const cAz = cAz0 + (ci / 3) * Math.PI * 2 + rRange(-0.30, 0.30);
    const cPitch = rRange(1.22, 1.42);
    const len = rRange(4.1, 5.1) * g.spreadScale * (ci === 0 ? 1.12 : 0.96);
    growWillowLimb(topN.x, topN.y, topN.z, Math.cos(cAz) * Math.cos(cPitch), Math.sin(cPitch), Math.sin(cAz) * Math.cos(cPitch),
      len, Math.max(0.034, topN.r * 0.50), 1, 0.07, false, true, topN.r * 0.72, nextBoughId++);
  }

  // --- 5. Global Crown Center & Radius ---
  let sumX = 0, sumY = 0, sumZ = 0;
  for (const a of tressAnchors) {
    sumX += a.x; sumY += a.y; sumZ += a.z;
  }
  const aCount = Math.max(1, tressAnchors.length);
  const crownCx = sumX / aCount;
  const crownCy = sumY / aCount;
  const crownCz = sumZ / aCount;
  let maxCrownDist = 1.0;
  for (const a of tressAnchors) {
    const d = Math.hypot(a.x - crownCx, (a.y - crownCy) * 0.85, a.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // ===========================================================================
  // 6. DENSE BUNDLED CASCADING WEEPING TRESSES (THE REAL SALIX BABYLONICA LOOK!)
  //    - Continuous golden-olive whip cords at 0.14m spacing (zero floating winter specks!)
  //    - Tight feathery 3-point leaf sleeves hugging every whip (zero sparse confetti mist!)
  //    - Grouped into bundled cascading vertical tresses with high arch crests that
  //      completely drape over the upper branches & cascade in 3D sunlit/shaded waterfalls!
  // ===========================================================================
  const targetPts = Math.round(
    (g.age === 'sapling' ? 115000 : g.age === 'young' ? 195000 : g.age === 'ancient' ? 320000 : 255000) *
    g.foliageFullness
  );
  // Each bundled tress emits ~2.5 parallel whips x ~34 nodes x ~3.5 pts ≈ 290 pts
  const bundlesPerAnchor = clamp(Math.round(targetPts / (aCount * 290)), 1, 4);
  const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
  const edgeGlyphs = [7, 8, 9, 10, 12, 14, 15];

  for (let ai = 0; ai < tressAnchors.length; ai++) {
    const anc = tressAnchors[ai];
    const radialDist = Math.hypot(anc.x, anc.z);
    const radialFrac = clamp(radialDist / (maxCrownDist + 0.3), 0, 1);

    for (let bi = 0; bi < bundlesPerAnchor; bi++) {
      // Position each cascading tress bundle around & ABOVE the branch anchor so it blankets the woody skeleton!
      const bAng = (bi / bundlesPerAnchor) * Math.PI * 2 + rng() * 1.1;
      const bRad = rRange(0.05, g.age === 'sapling' ? 0.34 : 0.56);
      const bx0 = anc.x + Math.cos(bAng) * bRad;
      const by0 = anc.y + rRange(0.06, 0.44);
      const bz0 = anc.z + Math.sin(bAng) * bRad;

      const [outDx, , outDz] = normalize3(anc.outX + Math.cos(bAng) * 0.42, 0, anc.outZ + Math.sin(bAng) * 0.42);
      const tressArchOut = rRange(0.45, 1.35) * (0.60 + 0.65 * radialFrac);
      // Rounded dome taper: higher fountain crest near center peak, softer tapered drop at outer shoulders!
      const shoulderTaper = mix(1.18, 0.56, Math.pow(radialFrac, 1.35));
      const tressArchUp = (anc.isCrownTop ? rRange(0.58, 1.40) : rRange(0.22, 0.68)) * shoulderTaper;

      // Authentic Weeping Willow curtain drape:
      // Outer perimeter curtains cascade nearly to the meadow grass (0.28..1.20m clearance);
      // Inner cathedral curtains hang mid-length so the vaulted trunk & heavy boughs peek out!
      const minClearance = (anc.isPerimeter || radialFrac > 0.56)
        ? rRange(0.28, 1.25)
        : rRange(2.20, 4.00);
      const maxAvailDrop = Math.max(1.4, by0 + tressArchUp * 0.6 - minClearance);
      const bundleLen = clamp(maxAvailDrop * rRange(0.68, 1.00) * g.curtainDrapeFrac, 1.4, 8.2);

      const bundleWavePhase = rng() * Math.PI * 2;
      const bundleHueVar = rng();
      const bundleCatkin = rng() < g.catkinAbundance;
      const bundleCotton = rng() < g.catkinAbundance * 0.45;
      // Volumetric light factor for the whole vertical tress fold (creates bold 3D sunlit vs shaded curtain folds!)
      const tressDepthLight = clamp(0.16 + 0.54 * radialFrac + (anc.isCrownTop ? 0.24 : 0.0) + (rng() - 0.5) * 0.16, 0.12, 0.98);
      const [tNx, , tNz] = normalize3(bx0 - crownCx, 0, bz0 - crownCz);

      // 2-3 closely-paired hanging whips per tress bundle -> thick, lush, unmistakable cascading willow ribbons!
      const whipsInBundle = (anc.isPerimeter || anc.isCrownTop) ? 3 : 2;
      for (let wi = 0; wi < whipsInBundle; wi++) {
        const wOffAng = (wi / whipsInBundle) * Math.PI * 2 + bundleWavePhase;
        const wOffR = wi === 0 ? 0.0 : rRange(0.11, 0.24);
        const sx = bx0 + Math.cos(wOffAng) * wOffR;
        const sy = by0 + (rng() - 0.5) * 0.14;
        const sz = bz0 + Math.sin(wOffAng) * wOffR;

        const whipLen = bundleLen * rRange(0.84, 1.06);
        const archOut = tressArchOut * rRange(0.88, 1.12);
        const archUp = tressArchUp * rRange(0.86, 1.14);

        // Tight 0.145m axial spacing along each whip -> 100% continuous ribbon in Summer AND continuous golden tendril in Winter!
        const nNodes = Math.max(10, Math.min(44, Math.ceil(whipLen / 0.145)));

        for (let k = 0; k <= nNodes; k++) {
          const t = k / nNodes;
          const horizEase = 1.0 - Math.pow(1.0 - Math.min(1.0, t * 2.4), 2.1);
          const crestBump = Math.sin(Math.min(1.0, t * 2.8) * Math.PI) * archUp;
          const gentleSwayX = Math.sin(t * 3.6 + bundleWavePhase) * 0.07 * t;
          const gentleSwayZ = Math.cos(t * 3.2 + bundleWavePhase) * 0.07 * t;

          const px = sx + outDx * (archOut * horizEase) + gentleSwayX;
          const py = Math.max(0.24, sy + crestBump - whipLen * Math.pow(t, 1.06));
          const pz = sz + outDz * (archOut * horizEase) + gentleSwayZ;

          // Smooth pendulum flex from woody crest (0.10) to dangling bottom tip (1.00)
          const whipFlex = clamp(mix(anc.flexBase + 0.08, 1.0, Math.pow(t, 1.30)), 0.08, 1.0);

          // A. Continuous Supple Golden-Olive Weeping Whip Cord (kind = 0 — visible in Winter skeleton with ZERO gaps!)
          if (wi === 0 || k % 2 === 0) {
            const sn = 0.92 + rng() * 0.14;
            pushPt(px, py, pz, tNx, 0.25, tNz,
              0.46 * sn, 0.44 * sn, 0.14 * sn,
              0, 7, mix(0.056, 0.032, t), whipFlex, rng(), 0.80);
          }

          // B. Tight, Lush Feathery Sleeve of Narrow Willow Leaves hugging the whip (kind = 1)!
          const lightMix = clamp(tressDepthLight * (0.72 + 0.28 * (1.0 - t * 0.45)) + 0.08 * ((py - 1.5) / (maxY + 0.5)), 0.10, 0.98);
          const pSeed = clamp(lightMix * 0.42 + t * 0.20 + rng() * 0.38, 0, 1);

          // 2 tightly-hugged overlapping leaves per node (3 on outer sunlit crest) -> solid cascading green waterfall!
          const leavesAtNode = (t < 0.35 && anc.isCrownTop) ? 3 : 2;
          for (let li = 0; li < leavesAtNode; li++) {
            const lAng = k * 2.39996 + li * 2.1 + bundleWavePhase;
            const lOff = 0.032 + rng() * 0.068;
            const lx = px + Math.cos(lAng) * lOff;
            const ly = py - rng() * 0.11;
            const lz = pz + Math.sin(lAng) * lOff;

            // Local per-tress & per-leaf normals with upward sky tilt (eliminates 50/50 vertical cylinder seam!)
            const foldAng = bundleWavePhase + wi * 2.1 + k * 0.18;
            const [lnx, lny, lnz] = normalize3(
              tNx * 0.26 + Math.cos(lAng) * 0.48 + Math.cos(foldAng) * 0.26,
              0.52 - t * 0.16 + (rng() - 0.5) * 0.30,
              tNz * 0.26 + Math.sin(lAng) * 0.48 + Math.sin(foldAng) * 0.26
            );

            const isSilveryBack = rng() < 0.20;
            const isSunCrest = lightMix > 0.62 && (t < 0.45 || bundleHueVar > 0.45);
            const shadeT = clamp(Math.pow(lightMix, 1.22) * (0.80 + 0.22 * rng()), 0, 1);

            let lr: number, lg: number, lb: number;
            if (isSilveryBack) {
              lr = mix(0.11, 0.32, shadeT) * (0.88 + bundleHueVar * 0.22);
              lg = mix(0.20, 0.46, shadeT) * (0.88 + bundleHueVar * 0.22);
              lb = mix(0.13, 0.30, shadeT) * (0.88 + bundleHueVar * 0.22);
            } else if (isSunCrest) {
              lr = mix(0.075, 0.24, shadeT) * (0.88 + bundleHueVar * 0.22);
              lg = mix(0.195, 0.47, shadeT) * (0.88 + bundleHueVar * 0.22);
              lb = mix(0.024, 0.082, shadeT) * (0.86 + bundleHueVar * 0.24);
            } else {
              // Deep shadowed emerald-olive interior recesses -> rich 3D volume!
              lr = mix(0.018, 0.140, shadeT) * (0.86 + bundleHueVar * 0.24);
              lg = mix(0.078, 0.365, shadeT) * (0.88 + bundleHueVar * 0.22);
              lb = mix(0.016, 0.068, shadeT) * (0.86 + bundleHueVar * 0.24);
            }

            const glyphId = (k === nNodes || li === 1)
              ? edgeGlyphs[Math.floor(rng() * edgeGlyphs.length)]
              : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];
            // Generous overlapping ribbon size (0.175 -> 0.130m) so curtains read as lush continuous willow waterfalls!
            const ptSize = mix(0.175, 0.130, t) * rRange(0.86, 1.16);
            pushPt(lx, ly, lz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, whipFlex, pSeed, rng());
          }

          // C. Fuzzy Golden-Yellow Spring Catkins along primary whip (kind = 2 — Spring!)
          if (wi === 0 && bundleCatkin && k >= 2 && k < nNodes && k % 6 === 0) {
            const cSeed = rng();
            for (let cp = 0; cp < 3; cp++) {
              pushPt(px + (rng() - 0.5) * 0.07, py - cp * 0.04, pz + (rng() - 0.5) * 0.07,
                tNx, 0.4, tNz, 0.96, 0.88, 0.16, 2, cp === 1 ? 8 : 4, 0.098, whipFlex, cSeed, 0.86);
            }
          }

          // D. Wispy Silvery-White Cottony Willow Seed Down (kind = 3 — Late Spring!)
          if (wi === 0 && bundleCotton && k >= 4 && k < nNodes && k % 8 === 0) {
            pushPt(px + (rng() - 0.5) * 0.09, py, pz + (rng() - 0.5) * 0.09,
              tNx, 0.6, tNz, 0.94, 0.96, 0.98, 3, 8, 0.092, whipFlex, rng(), 0.88);
          }

          // E. Appressed Reddish-Amber Winter Buds seated flush along the continuous golden whip (kind = 4 — Winter!)
          if (wi === 0 && k >= 2 && k % 6 === 0) {
            pushPt(px, py, pz, tNx, 0.3, tNz, 0.50, 0.24, 0.10, 4, 3, 0.046, whipFlex, rng(), 0.80);
          }
        }
      }
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / WILLOW_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Dappled Meadow Ground & 100% Pure 3D ASCII Weeping Willow!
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

  float aut = smoothstep(0.52, 0.74, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.78, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  vec3 emeraldTurf = mix(vec3(0.055, 0.29, 0.068), vec3(0.20, 0.45, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.24, 0.26, 0.06), vec3(0.44, 0.34, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.15, 0.16, 0.10), vec3(0.25, 0.22, 0.15), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.72);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.85, 2.6, r);
  col = mix(col, vec3(0.12, 0.09, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.62);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.40);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.32 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.40;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.30, uCrownRadius * 1.25 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.46, 0.78, noise2(shRel * 1.55 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.25, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.48) * 0.70 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.45, uCrownRadius * 0.75, r)) * 0.44;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Weeping Willow Shader ---
const PURE_WILLOW_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr;
layout(location = 4) in vec2 aLife;

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uSnow;
uniform float uBareMode;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;
out float vKind;
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vSatin = (kind < 0.5 || kind > 3.5) ? clamp(variant, 0.40, 0.84) : 0.48;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC SALIX BABYLONICA PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 3.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      float winterVis = smoothstep(0.70, 0.82, uSeason) + (1.0 - smoothstep(0.06, 0.16, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      float emerge = smoothstep(0.18 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason);
      float driftT = max(0.0, uSeason - (0.25 + pSeed * 0.05));
      float fade   = 1.0 - smoothstep(0.32 + pSeed * 0.05, 0.39 + pSeed * 0.05, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.x += driftT * (14.0 + uWind * 18.0) + sin(uTime * 1.5 + pSeed * 18.0) * driftT * 5.0;
      pos.y += sin(driftT * 18.0 + pSeed * 12.0) * 0.8 - driftT * 4.0;
      pos.z += cos(uTime * 1.2 + pSeed * 15.0) * driftT * 5.0;
    } else if (kind > 1.5) {
      float bloom = smoothstep(0.03 + pSeed * 0.03, 0.09 + pSeed * 0.03, uSeason);
      float fade  = 1.0 - smoothstep(0.18 + pSeed * 0.04, 0.25 + pSeed * 0.04, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
    } else {
      float budStart = 0.03 + pSeed * 0.07;
      float grow = smoothstep(budStart, budStart + 0.13, uSeason);

      float clumpShift = fract(sin(floor(pos.x * 0.65) * 91.7 + floor(pos.z * 0.65) * 213.3) * 43758.5453);
      float detachTime = 0.68 + (1.0 - pSeed) * 0.14 + clumpShift * 0.06;
      float fallElapsed = max(0.0, uSeason - detachTime);
      float fallDist = 0.5 * 480.0 * fallElapsed * fallElapsed + fallElapsed * 120.0;
      float targetGroundY = 0.05 + variant * 0.06;
      float dropAvail = max(0.0, pos.y - targetGroundY);
      float actualDrop = min(fallDist, dropAvail);
      float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
      float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
      float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);
      float decompose = 1.0 - smoothstep(0.90, 0.98, uSeason) * onGround;

      sizeScale = grow * decompose;
      if (sizeScale < 0.04) vDiscard = 1.0;

      if (onGround > 0.5) {
        vec3 drift = vec3(
          sin(pSeed * 24.0) * 1.5 + (0.6 + uWind * 2.8) * dropAvail * 0.28,
          0.0,
          cos(pSeed * 19.0) * 1.5 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 38.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.58 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.28;
          pos.z += cos(spiral) * 0.58 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      float springTint = 1.0 - smoothstep(0.12, 0.26, uSeason);
      albedo = mix(albedo, vec3(0.40, 0.68, 0.10) * (0.84 + 0.30 * pSeed), springTint * 0.68);

      float clumpPatch = fract(sin(floor(pos.x * 0.58) * 127.1 + floor(pos.z * 0.58) * 311.7 + floor(pos.y * 0.45) * 74.7) * 43758.5453);
      float autStart = 0.48 + clumpPatch * 0.12 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.15, uSeason);
      vec3 limeGold   = vec3(0.76, 0.74, 0.10);
      vec3 willowGold = vec3(0.92, 0.78, 0.06);
      vec3 warmAmber  = vec3(0.78, 0.52, 0.07);
      vec3 dryOchre   = vec3(0.46, 0.32, 0.12);
      vec3 autCol = mix(limeGold, willowGold, smoothstep(0.10, 0.60, autProg + clumpPatch * 0.20));
      autCol = mix(autCol, warmAmber, smoothstep(0.55, 0.92, autProg));
      autCol = mix(autCol, dryOchre, clamp(smoothstep(0.80, 0.92, uSeason) + onGround * 0.55, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.82 + 0.32 * pSeed), clamp(autProg + onGround * 0.92, 0.0, 1.0) * 0.94);
    }
  }

  // --- 2. SILKY PENDULUM CURTAIN WIND SWAY + RAIN WETNESS + SNOW ---
  if (flex > 0.001) {
    float phase = pos.x * 0.45 + pos.z * 0.40 - pos.y * 0.36;
    float wave = sin(uTime * (1.35 + uWind * 1.8) + phase) * 0.68
               + sin(uTime * (2.60 + uWind * 2.4) + phase * 1.75) * 0.32;
    float sway = (wave * (0.08 + uWind * 0.58) + uWind * uWind * 0.65) * flex;
    pos.x += sway;
    pos.z += sway * 0.48;
    pos.y += min(0.65, abs(sway) * 0.16 * flex);
  }

  albedo *= mix(1.0, 0.76, uWet * 0.48);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. SOFT FILTERED SUNLIGHT + TRANSLUCENT THROUGH-CANOPY BOUNCE ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.68) / 1.68, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float sss = isLeaf * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.4) * (0.28 + 0.36 * flex) + (1.0 - ndl) * 0.20) * max(L.y + 0.25, 0.0);

  vec3 leafHemi = mix(vec3(0.085, 0.140, 0.055), uSkyCol * 0.68 + vec3(0.10, 0.14, 0.06), N.y * 0.5 + 0.5) * 0.66;
  vec3 barkHemi = mix(vec3(0.14, 0.13, 0.12), uSkyCol * 0.64 + vec3(0.16), N.y * 0.5 + 0.5) * 0.70;
  vec3 hemi = mix(leafHemi, barkHemi, (kind < 0.5) ? 0.75 : 0.0);
  // Soften direct contrast on airy willow curtains so sunlight filters naturally across both sides!
  vec3 direct = uSunCol * mix(ndl * 0.96 + wrapNdl * 0.22, ndl * 0.52 + wrapNdl * 0.44, isLeaf);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.46, 0.62, 0.18) * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.45);
  float maxPx = (kind < 0.5) ? 58.0 : 34.0;
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 2.2, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_WILLOW_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vSatin;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || vKind > 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.44, 0.80, vSatin);
      float fgMult = mix(1.20, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      if (ink < 0.34) discard;
      vec3 col = mix(vColor * 0.86, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.34, 0.74, ink));
      outColor = vec4(col, 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.34) discard;
    outColor = vec4(vColor, 1.0);
  }
}
`;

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
  vActive = (uMode > 1.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode > 1.5 && uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(20.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.14 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(18.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.4 + t * uWind * 3.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.2;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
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
  if (texture(uAtlas, vec2(u, v)).r < 0.45) discard;
  outColor = vec4(vColor, 0.92);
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
  ctx.font = '900 35px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    ctx.fillText(PURE_ASCII_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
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

export class WeepingWillowLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WillowLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private treeProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private treeVao: WebGLVertexArrayObject;
  private treeVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private tree: GeneratedPureAsciiWillow;

  private orbitYaw = 0.42;
  private orbitPitch = 0.06;
  private orbitDist = 18.5;
  private orbitTarget: [number, number, number] = [0, 5.8, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WillowLabState = {
    seed: 20261207,
    age: 'mature',
    seasonPhase: 0.40,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    branchCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WillowLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Weeping Willow Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.treeProg = compileProgram(gl, PURE_WILLOW_VS, PURE_WILLOW_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.treeVao = mkVao();
    this.treeVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.tree = generatePureAsciiWillow(this.state.seed, this.state.age);
    this.uploadTreeCloud();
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
      const rad = Math.sqrt(rng()) * 14.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 16.0;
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

  private uploadTreeCloud(): void {
    const gl = this.gl;
    const strideBytes = WILLOW_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.treeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.treeVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.tree.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.tree.pointCount;
    this.state.branchCount = this.tree.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: WillowAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.tree = generatePureAsciiWillow(this.state.seed, this.state.age);
    this.uploadTreeCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: WillowAgeStage): void {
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

  public setWeather(w: WillowWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: WillowTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: WillowAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: WillowCamPreset): void {
    this.state.camPreset = preset;
    const h = this.tree.maxY;
    const r = this.tree.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.06;
      this.orbitDist = Math.max(9.5, Math.max(h * 1.48, r * 2.65));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.tree.genome.trunkHeight * 0.85, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.32;
      this.orbitDist = Math.max(3.2, r * 0.62);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.tree.genome.trunkHeight * 0.34, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(2.2, this.tree.genome.trunkRadius * 5.8);
    } else {
      this.orbitTarget = [0, h * 0.52, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(9.5, r * 2.65);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.4, 48.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.78, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.4, 48.0);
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
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    // 1. Sky Dome
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.skyProg);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.skyProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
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
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.tree.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII Weeping Willow Point Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.treeProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.treeProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.treeProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.treeProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.treeProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.treeProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.treeProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.treeProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.treeVao);
    gl.drawArrays(gl.POINTS, 0, this.tree.pointCount);

    // 4. Pure-ASCII Atmospheric Rain / Snow Particles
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
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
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
