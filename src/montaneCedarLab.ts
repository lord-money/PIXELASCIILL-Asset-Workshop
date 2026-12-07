// PIXELASCIILL Asset Workshop — Living Botanical Engine #9: Montane Cedar (Cedrus deodara / libani)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque bark & upright
//     barrel cones at macro zoom, and crisp ASCII cutouts on evergreen needle rosettes & male pollen cones.
//   - Authentic Cedrus Architecture & Living Evergreen Lifecycle:
//       * Sapling & Young: Graceful broadly conical-pyramidal Cedrus deodara spire with gently nodding
//         apical leader and sweeping, softly drooping tiered branches.
//       * Mature (~21m H, W/H ~ 0.78): Stately furrowed dark grey-brown trunk rising into sweeping
//         cantilevered horizontal tabular tiers with genuine sky corridors between dark-undersided,
//         sunlit-topped evergreen needle rosette shelves.
//       * Ancient (~22m H, W/H ~ 1.06): Monumental flat-topped Cedar of Lebanon / Veteran Deodar crown
//         with massive cantilevered horizontal boughs and broad architectural foliage tables.
//   - Complete Living Evergreen Organs & Real Cedar Phenology:
//       1. EVERGREEN glaucous blue-green / deep montane cedar needle rosettes (kind=1): NEVER drop!
//          Spring bright mint-teal flush -> Summer rich deep cedar green with silvery-glaucous sheen ->
//          Winter deep alpine evergreen catching thick snow pillows on the flat horizontal shelves!
//       2. Upright cylindrical golden-ochre male pollen cones (kind=2): authentically rise straight UP
//          along the upper needle shelves in early Autumn (and visible on Spring bloom check)!
//       3. Upright barrel-shaped cedar cones (kind=3): sit straight UP atop upper horizontal boughs —
//          powdery glaucous blue-green with mauve apex in Spring/Summer -> warm chestnut-brown woody
//          horizontal-scaled barrels in Autumn/Winter!

export type CedarAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type CedarWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type CedarTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type CedarCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type CedarAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface CedarGenome {
  seed: number;
  age: CedarAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  tierCount: number;
  boughsPerTier: number;
  flatTopStrength: number;
  droopStrength: number;
  foliageFullness: number;
  coneAbundance: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface CedarLabState {
  seed: number;
  age: CedarAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: CedarWeather;
  timePreset: CedarTimePreset;
  camPreset: CedarCamPreset;
  asciiMode: CedarAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig, 1=evergreen needle rosette, 2=upright male pollen cone, 3=upright barrel cone),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const CEDAR_ASCII_STRIDE = 15;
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

export function createCedarGenome(seed: number, age: CedarAgeStage): CedarGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.07);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(6, 12)),
      trunkHeight: rRange(6.4, 7.6),
      trunkRadius: rRange(0.10, 0.13),
      crownBreakFrac: rRange(0.16, 0.22),
      spreadScale: rRange(0.42, 0.50),
      trunkLeanX: rRange(-0.03, 0.03),
      trunkLeanZ: rRange(-0.03, 0.03),
      tierCount: 5,
      boughsPerTier: 3,
      flatTopStrength: 0.05,
      droopStrength: 0.42,
      foliageFullness: rRange(0.95, 1.07),
      coneAbundance: rRange(0.28, 0.42),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(18, 35)),
      trunkHeight: rRange(11.6, 13.4),
      trunkRadius: rRange(0.21, 0.28),
      crownBreakFrac: rRange(0.20, 0.27),
      spreadScale: rRange(0.66, 0.76),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      tierCount: 6,
      boughsPerTier: 3,
      flatTopStrength: 0.20,
      droopStrength: 0.36,
      foliageFullness: rRange(0.98, 1.10),
      coneAbundance: rRange(0.46, 0.62),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    // Monumental Flat-Topped Cedar of Lebanon / Ancient Montane Veteran!
    return {
      seed, age,
      ageYears: Math.round(rRange(160, 320)),
      trunkHeight: rRange(16.8, 19.0),
      trunkRadius: rRange(0.62, 0.78),
      crownBreakFrac: rRange(0.28, 0.36),
      spreadScale: rRange(1.16, 1.32),
      trunkLeanX: rRange(-0.06, 0.06),
      trunkLeanZ: rRange(-0.06, 0.06),
      tierCount: 6,
      boughsPerTier: 3,
      flatTopStrength: 0.92,
      droopStrength: 0.16,
      foliageFullness: rRange(1.04, 1.16),
      coneAbundance: rRange(0.64, 0.80),
      windBiasX: Math.cos(windAng) * windStr * 1.15,
      windBiasZ: Math.sin(windAng) * windStr * 1.15,
    };
  }
  // Default: 'mature' — Stately Tiered Tabular Montane Cedar (Cedrus deodara / libani)
  return {
    seed, age,
    ageYears: Math.round(rRange(65, 120)),
    trunkHeight: rRange(16.4, 18.4),
    trunkRadius: rRange(0.38, 0.48),
    crownBreakFrac: rRange(0.24, 0.32),
    spreadScale: rRange(0.88, 1.00),
    trunkLeanX: rRange(-0.05, 0.05),
    trunkLeanZ: rRange(-0.05, 0.05),
    tierCount: 6,
    boughsPerTier: 3,
    flatTopStrength: 0.56,
    droopStrength: 0.26,
    foliageFullness: rRange(1.02, 1.14),
    coneAbundance: rRange(0.58, 0.74),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface CedarShelfAnchor {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  flex: number;
  isTerminal: boolean;
  isUpperTier: boolean;
  boughId: number;
}

export interface GeneratedPureAsciiCedar {
  genome: CedarGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiMontaneCedar(seed: number, age: CedarAgeStage): GeneratedPureAsciiCedar {
  const g = createCedarGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const anchors: CedarShelfAnchor[] = [];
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

  // ===========================================================================
  // 1. DEEPLY FURROWED DARK SILVERY-GREY / CINNAMON-UMBER MONTANE CEDAR BARK
  // ===========================================================================
  const emitCedarWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.044 : order === 1 ? 0.052 : order === 2 ? 0.060 : 0.068;
    const ptSize = order === 0 ? 0.120 : order === 1 ? 0.094 : order === 2 ? 0.054 : 0.032;
    const stepC = order === 0 ? 0.044 : order === 1 ? 0.052 : order === 2 ? 0.060 : 0.068;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.08 : order === 2 ? 0.22 : 0.38;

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

        const circ = 2 * Math.PI * Math.max(rad, 0.015);
        const around = Math.max(order >= 3 ? 4 : 8, Math.min(48, Math.ceil(circ / stepC)));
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
          let r = 0.28, gr = 0.24, bCol = 0.20;
          let glyphId = 3;
          let satinFlag = 0.64;

          if (order <= 1) {
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + Math.sin(jv * 0.5) * 0.4 + (g.seed & 0xff) * 0.25)), 1.6);
              localR += flute * fluteAmt;
            }

            // Deeply furrowed dark grey-brown Montane Cedar bark with warm cinnamon-umber inner fissures!
            const w1 = Math.sin(jv * 1.5 + ang * 2.0) * 0.55 + Math.cos(jv * 2.8 - ang * 3.0) * 0.32;
            const vCrack = Math.abs(Math.sin(ang * 7.0 + w1)) * 0.74 + Math.abs(Math.cos(ang * 14.0 - w1 * 1.1)) * 0.26;
            const pIdx = Math.floor((ang * 7.0 + w1) / Math.PI);
            const hCrack = Math.abs(Math.sin(jv * 2.8 + pIdx * 2.3 + Math.sin(ang * 3.0 + jv) * 0.5));
            const ridge = clamp(Math.min(vCrack, hCrack * 1.35) / 0.34, 0, 1);

            const n = 0.90 + rng() * 0.16;
            localR *= (0.938 + 0.088 * ridge);
            r = mix(0.068, 0.34, ridge) * n;
            gr = mix(0.048, 0.30, ridge) * n;
            bCol = mix(0.034, 0.26, ridge) * n;
            glyphId = ridge < 0.38 ? 7 : (ridge < 0.68 ? 1 : 3);
            satinFlag = mix(0.28, 0.66, ridge);
          } else {
            // Warm umber-brown cedar branchlets
            const n = 0.90 + rng() * 0.16;
            r = (order === 3 ? 0.30 : 0.35) * n;
            gr = (order === 3 ? 0.23 : 0.27) * n;
            bCol = (order === 3 ? 0.16 : 0.19) * n;
            glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            satinFlag = 0.72;
          }

          pushPt(jx + nx * localR, jy + ny * localR, jz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT APPROVED BOTANICAL ORGANS (montaneCedarBotanyLab.ts)
  // ===========================================================================

  // 2A. Layered Tabular Montane Cedar Needle Rosette Spray!
  //     (Flat, sweeping horizontal rosette plumes with deep shadowed undersides & silvery-blue-green tops!)
  const emitCedarRosetteSpray = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    tuftRad: number,
    flex: number,
    lightMix: number,
    pSeed: number,
    variant: number
  ) => {
    const hueVar = rng();
    const isGlaucousSheen = lightMix > 0.56 && hueVar > 0.46;
    const needleGlyphs = [0, 1, 2, 3, 4, 5, 7, 12];
    const tipGlyphs = [8, 9, 12, 14, 15];

    // 4 flattened star-burst needle rosette fans (12 pts) forming a crisp horizontal cedar shelf!
    for (let sp = 0; sp < 4; sp++) {
      const ang = sp * 1.5708 + rng() * 0.85;
      // Wider, flatter rosette fan angle (10°-48°) -> iconic Cedrus horizontal layered needle shelves!
      const pitch = rRange(0.16, 0.82);
      const [sdx, sdy, sdz] = normalize3(Math.cos(ang) * Math.cos(pitch), Math.sin(pitch), Math.sin(ang) * Math.cos(pitch));

      // Upward-biased per-rosette normal (prevents any 50/50 split lighting!)
      const [lnx, lny, lnz] = normalize3(
        sdx * 0.38 + cloudNx * 0.32 + (rng() - 0.5) * 0.26,
        Math.max(0.24, sdy * 0.38 + cloudNy * 0.42 + 0.36),
        sdz * 0.38 + cloudNz * 0.32 + (rng() - 0.5) * 0.26
      );

      for (let m = 0; m < 3; m++) {
        const tm = (m + 0.35) / 3.0;
        const px = ox + sdx * (tm * tuftRad);
        const py = oy + sdy * (tm * tuftRad * 0.58);
        const pz = oz + sdz * (tm * tuftRad);

        // Steep 3D shelf contrast: deep shadowed flat cedar shelf underside -> rich montane blue-green top!
        const shadeT = clamp(Math.pow(lightMix, 1.50) * (0.66 + 0.34 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isGlaucousSheen) {
          // Subtle waxy silvery-blue-green Cedrus glaucous sheen (rich alpine tone, NOT pastel cyan!)
          lr = mix(0.022, 0.125, shadeT) * (0.88 + hueVar * 0.22);
          lg = mix(0.072, 0.285, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.052, 0.205, shadeT) * (0.88 + hueVar * 0.22);
        } else {
          // Deep, lush Montane Cedar evergreen green
          lr = mix(0.008, 0.082, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.036, 0.240, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.020, 0.122, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = (m === 2)
          ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)]
          : needleGlyphs[Math.floor(rng() * needleGlyphs.length)];
        const ptSize = (m === 1 ? 0.146 : 0.120) * rRange(0.84, 1.18);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Upright Cylindrical Golden-Ochre Male Cedar Pollen Cones rising straight UP off shelves (kind = 2)!
  const emitTreeCedarPollen = (sh: CedarShelfAnchor) => {
    const pSeed = rng();
    const nCones = rng() < 0.55 ? 2 : 1;
    for (let c = 0; c < nCones; c++) {
      const ang = c * 3.0 + rng() * 1.2;
      const cx0 = sh.x + Math.cos(ang) * 0.14;
      const cy0 = sh.y + 0.18;
      const cz0 = sh.z + Math.sin(ang) * 0.14;
      for (let k = 0; k < 4; k++) {
        const t = k / 3;
        pushPt(cx0, cy0 + t * 0.20, cz0, Math.cos(ang) * 0.35, 0.85, Math.sin(ang) * 0.35,
          0.86, 0.72, 0.20, 2, k === 3 ? 4 : 3, 0.064, sh.flex, pSeed, 0.84);
      }
    }
  };

  // 2C. Iconic Upright Barrel-Shaped Cedar Cones sitting straight UP on upper horizontal boughs (kind = 3)!
  const emitTreeBarrelCones = (sh: CedarShelfAnchor) => {
    const pSeed = rng();
    const nCones = rng() < 0.50 ? 2 : 1;
    for (let c = 0; c < nCones; c++) {
      const ang = c * 2.8 + rng() * 1.1;
      const cx = sh.x + Math.cos(ang) * 0.12;
      const cy = sh.y + 0.16;
      const cz = sh.z + Math.sin(ang) * 0.12;
      // 7 dense barrel-profile points per upright cone sitting proudly atop the upper needle shelf!
      for (let k = 0; k < 7; k++) {
        const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 7));
        const th = k * 2.39996;
        const sx = Math.sin(phi) * Math.cos(th);
        const sy = Math.cos(phi);
        const sz = Math.sin(phi) * Math.sin(th);
        const [nx, ny, nz] = normalize3(sx, sy + 0.30, sz);
        pushPt(cx + sx * 0.048, cy + 0.075 + sy * 0.072, cz + sz * 0.048,
          nx, ny, nz, 0.46, 0.32, 0.20, 3, 3, 0.068,
          clamp(sh.flex + 0.06, 0.12, 1.0), pSeed, 0.80);
      }
    }
  };

  // --- 3. Massive Grounded Montane Root Buttresses ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 8 : 5;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const rootLen = g.trunkRadius * rRange(2.5, 3.8);
    const startY = g.trunkRadius * rRange(1.1, 1.6);
    const startR = g.trunkRadius * rRange(0.45, 0.60);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.14, z: 0, r: startR * 0.90, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.34;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.34;
    let ang = baseAng;
    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      ang += rRange(-0.18, 0.18);
      px += Math.cos(ang) * (rootLen / 4);
      pz += Math.sin(ang) * (rootLen / 4);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.12 * t, z: pz, r: Math.max(0.040, startR * (1.0 - t * 0.84)), flex: 0, v: t * 1.9, fluteAmt: 0 });
    }
    emitCedarWoodSpine(nodes, 0, 0);
  }

  // --- 4. Strong Straight Monopodial Montane Cedar Trunk (gently nodding apex on young, massive bole on ancient!) ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 18;
  let tx = 0, ty = -0.14, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.14) / trunkSteps;
  const nodAng = rRange(0, Math.PI * 2);

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.48 * Math.pow(1.0 - t, 2.5);
    const topTaper = mix(1.0, g.age === 'ancient' ? 0.24 : 0.10, Math.pow(t, 1.12));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.032, g.trunkRadius * flare * topTaper),
      flex: t * 0.12,
      v: ty,
      fluteAmt: g.trunkRadius * 0.24 * Math.pow(1.0 - t, 1.6),
    });
    if (i < trunkSteps) {
      // Signature graceful nodding Cedrus deodara leader tip on Sapling & Young!
      const nodPush = (g.age === 'sapling' || g.age === 'young') && t > 0.82 ? (t - 0.82) * 1.6 : 0.0;
      tdx += rRange(-0.022, 0.022) + Math.cos(nodAng) * nodPush * 0.18;
      tdz += rRange(-0.022, 0.022) + Math.sin(nodAng) * nodPush * 0.18;
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.86, tdy - nodPush * 0.12), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitCedarWoodSpine(trunkNodes, 0, rootCount);

  // --- 5. Iconic Layered Horizontal Tabular Montane Cedar Branching Skeleton ---
  const maxOrder = 3;

  const growCedarBough = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isUpperTier: boolean, embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 6 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.14 : order === 2 ? 0.24 : 0.36), 0, 0.88);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.15, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      // Iconic Cedrus sweeping horizontal shelf curve: gentle graceful dip mid-span, leveling flat at the tip!
      const sinCurve = Math.sin(t * Math.PI * 1.4 + boughId * 1.7) * 0.10;
      const cosCurve = Math.cos(t * Math.PI * 1.3 + boughId * 1.1) * 0.10;
      const droopDip = -g.droopStrength * (t < 0.65 ? 0.16 : -0.10);
      cdy = mix(cdy, droopDip + (isUpperTier ? 0.04 : -0.02), 0.34) + (rng() - 0.5) * 0.07;
      cdx += sinCurve * (order === 1 ? 0.65 : 0.90) + (rng() - 0.5) * 0.12 + g.windBiasX * 0.04;
      cdz += cosCurve * (order === 1 ? 0.65 : 0.90) + (rng() - 0.5) * 0.12 + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.32, 0.58), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.age === 'sapling' ? 1.1 : 2.1, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const taperPow = order === 1 ? 1.18 : 1.34;
      const minR = order === 1 ? 0.026 : order === 2 ? 0.012 : 0.007;
      const rCur = Math.max(minR, radius * Math.pow(1.0 - t * 0.68, taperPow));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      // Wide planar lateral sub-branchlets fanning horizontally to create flat architectural cedar shelves!
      if (order === 1 && (s === 2 || s === 4 || s === 5)) {
        const side = (s % 2 === 0) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.54 + latX * rRange(0.62, 0.88),
          cdy * 0.30 + rRange(-0.04, 0.08),
          cdz * 0.54 + latZ * rRange(0.62, 0.88)
        );
        growCedarBough(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.46, 0.62), Math.max(0.016, rCur * rRange(0.48, 0.62)), 2, fCur, isUpperTier, rCur * 0.65, boughId);
      } else if (order === 2 && (s === 2 || s === 4)) {
        const side = (s === 2) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.56, 0.84),
          cdy * 0.25 + rRange(-0.04, 0.08),
          cdz * 0.56 + latZ * rRange(0.56, 0.84)
        );
        growCedarBough(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.42, 0.56), Math.max(0.009, rCur * rRange(0.46, 0.60)), 3, fCur, isUpperTier, rCur * 0.52, boughId);
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        anchors.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, isTerminal: s === segs, isUpperTier, boughId });
      }
    }

    emitCedarWoodSpine(nodes, order, 0);

    if (order < maxOrder) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.38, 0.62) + rRange(-0.08, 0.08);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.55 + rRange(-0.04, 0.10), -0.20, 0.45), rotZ);
        growCedarBough(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.48, 0.62), Math.max(0.011, radius * 0.44), order + 1, flexEnd, isUpperTier, radius * 0.52, boughId);
      }
    }
  };

  // Spawn distinct HORIZONTAL TIERED WHORLS with real open sky corridors between tiers!
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let tier = 0; tier < g.tierCount; tier++) {
    const tFrac = tier / Math.max(1, g.tierCount - 1);
    const tierHFrac = mix(g.crownBreakFrac, 0.94, tFrac);
    const isUpper = tFrac >= 0.48;

    // Classic pyramidal Deodar envelope on young -> broad cantilevered flat-topped Cedar of Lebanon tables on ancient!
    const pyraEnv = mix(1.16, 0.30, Math.pow(tFrac, 0.90));
    const flatEnv = mix(1.06, 0.86, Math.pow(tFrac, 1.30));
    const tierEnv = mix(pyraEnv, flatEnv, g.flatTopStrength);

    for (let k = 0; k < g.boughsPerTier; k++) {
      const hFrac = clamp(tierHFrac + rRange(-0.025, 0.025), g.crownBreakFrac, 0.97);
      const nPos = hFrac * trunkSteps;
      const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
      const nf = nPos - n0;
      const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
      const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
      const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
      const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

      const az = azBase + tier * 1.12 + (k / g.boughsPerTier) * Math.PI * 2 + rRange(-0.24, 0.24);
      // Nearly horizontal tabular bough pitch (-6° to +18°)!
      const pitch = mix(-0.08, 0.28, tFrac) + rRange(-0.06, 0.06);
      const len = rRange(3.8, 4.8) * g.spreadScale * tierEnv * rRange(0.84, 1.16);
      growCedarBough(bx, by, bz, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
        len, Math.max(0.030, bR * rRange(0.46, 0.64)), 1, 0.05 + tFrac * 0.08, isUpper, bR * 0.72, nextBoughId++);
    }
  }

  // Crown cap: nodding pointed Deodar spire on Sapling/Young, broad flat-topped horizontal table on Mature/Ancient!
  const topN = trunkNodes[trunkNodes.length - 1];
  const capCount = g.age === 'ancient' ? 4 : 3;
  for (let i = 0; i < capCount; i++) {
    const az = azBase + (i / capCount) * Math.PI * 2 + rRange(-0.28, 0.28);
    const pitch = mix(0.68, 0.22, g.flatTopStrength) + rRange(-0.06, 0.08);
    const len = rRange(2.2, 3.4) * g.spreadScale * mix(0.55, 1.05, g.flatTopStrength);
    growCedarBough(topN.x, topN.y, topN.z, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.024, topN.r * 0.70), 1, 0.14, true, topN.r * 0.72, nextBoughId++);
  }
  // Central crown-cap tuft closing the apex hub cleanly from Canopy Top view!
  growCedarBough(topN.x, topN.y, topN.z, Math.cos(nodAng) * 0.18, 0.98, Math.sin(nodAng) * 0.18,
    rRange(1.4, 2.2) * g.spreadScale * mix(0.95, 0.65, g.flatTopStrength), Math.max(0.022, topN.r * 0.58), 2, 0.18, true, topN.r * 0.60, nextBoughId - 1);

  // --- 6. Per-Bough Cloud Centers + Global Crown Center ---
  let sumX = 0, sumY = 0, sumZ = 0;
  const boughSumX = new Float32Array(nextBoughId);
  const boughSumY = new Float32Array(nextBoughId);
  const boughSumZ = new Float32Array(nextBoughId);
  const boughCnt = new Float32Array(nextBoughId);

  for (const a of anchors) {
    sumX += a.x; sumY += a.y; sumZ += a.z;
    boughSumX[a.boughId] += a.x;
    boughSumY[a.boughId] += a.y;
    boughSumZ[a.boughId] += a.z;
    boughCnt[a.boughId] += 1;
  }
  const aCount = Math.max(1, anchors.length);
  const crownCx = sumX / aCount;
  const crownCy = sumY / aCount;
  const crownCz = sumZ / aCount;
  let maxCrownDist = 1.0;
  for (const a of anchors) {
    const d = Math.hypot(a.x - crownCx, (a.y - crownCy) * 0.78, a.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 7. Populate Flat Layered Tabular Needle Rosette Shelves + Upright Barrel Cones + Male Pollen Cones ---
  const targetNeedlePts = Math.round(
    (g.age === 'sapling' ? 76000 : g.age === 'young' ? 148000 : g.age === 'ancient' ? 256000 : 202000) *
    g.foliageFullness
  );
  const spraysPerAnchor = Math.max(5, Math.min(20, Math.round(targetNeedlePts / (aCount * 12))));
  const goldenAng = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];
    const bc = Math.max(1, boughCnt[sh.boughId]);
    const bCx = boughSumX[sh.boughId] / bc;
    const bCy = boughSumY[sh.boughId] / bc;
    const bCz = boughSumZ[sh.boughId] / bc;

    for (let f = 0; f < spraysPerAnchor; f++) {
      const ang = f * goldenAng + rng() * 0.55;
      // Wide, crisp horizontal tabular cedar shelf scatter (flat shadowed underside + gently domed sunlit top!)
      const distR = rRange(0.04, g.age === 'sapling' ? 0.44 : 0.78);
      const shelfH = (1.0 - Math.pow(distR / 0.88, 1.7)) * rRange(0.20, 0.52) - 0.06;
      const tipFwd = sh.isTerminal ? rRange(0.0, 0.32) : rRange(-0.10, 0.14);
      const ox = sh.x + sh.dx * tipFwd + Math.cos(ang) * distR;
      const oy = sh.y + sh.dy * tipFwd + shelfH;
      const oz = sh.z + sh.dz * tipFwd + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1) * 0.34 + (ox - bCx) * 0.66,
        (oy - bCy) * 0.90 + 0.52,
        (oz - crownCz) / (maxCrownDist + 0.1) * 0.34 + (oz - bCz) * 0.66
      );
      const shelfTopFrac = clamp((shelfH + 0.08) / 0.56, 0, 1);
      const crownNorm = clamp(Math.hypot(ox - crownCx, (oy - crownCy) * 0.78, oz - crownCz) / (maxCrownDist + 0.45), 0, 1);
      const heightShade = clamp((oy - g.trunkHeight * g.crownBreakFrac) / (maxY - g.trunkHeight * g.crownBreakFrac + 0.5), 0, 1);
      const lightMix = clamp(0.14 + 0.42 * shelfTopFrac + 0.24 * crownNorm + 0.20 * heightShade, 0.10, 0.98);
      const tuftRad = (g.age === 'sapling' ? 0.30 : 0.44) * rRange(0.80, 1.22);
      const pSeed = clamp(lightMix * 0.44 + rng() * 0.56, 0, 1);

      emitCedarRosetteSpray(ox, oy, oz, cNx, cNy, cNz, tuftRad, sh.flex, lightMix, pSeed, rng());
    }

    if (sh.isTerminal && rng() < g.coneAbundance * 0.80) {
      emitTreeCedarPollen(sh);
    }
    // Iconic upright barrel cones sit primarily on UPPER sunlit horizontal cedar boughs!
    if (sh.isUpperTier && sh.isTerminal && rng() < g.coneAbundance) {
      emitTreeBarrelCones(sh);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / CEDAR_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Alpine Meadow Ground & 100% Pure 3D ASCII Montane Cedar!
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

  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.78, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  vec3 alpineTurf = mix(vec3(0.060, 0.26, 0.070), vec3(0.19, 0.40, 0.11), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf = mix(vec3(0.24, 0.18, 0.07), vec3(0.40, 0.26, 0.08), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf = mix(vec3(0.16, 0.16, 0.12), vec3(0.26, 0.23, 0.16), n1);

  vec3 col = mix(alpineTurf, autumnTurf, aut * 0.74);
  col = mix(col, winterTurf, win * 0.72);

  // Warm aromatic cedar needle duff & alpine slate under the trunk
  float rootMulch = 1.0 - smoothstep(0.95, 3.1, r);
  col = mix(col, vec3(0.18, 0.12, 0.07) * (0.75 + 0.5 * fibers), rootMulch * 0.68);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.44);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.32 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.42;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.28, uCrownRadius * 1.24 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.46, 0.78, noise2(shRel * 1.55 + vec2(7.1, 3.3)));
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.46) * 0.68;
  float contactAo = 1.0 - (1.0 - smoothstep(0.50, uCrownRadius * 0.75, r)) * 0.42;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Evergreen Montane Cedar Shader ---
const PURE_CEDAR_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.36, 0.84) : 0.48;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC EVERGREEN CEDRUS PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 2.5) {
      vDiscard = 1.0;
    }

    if (kind > 2.5) {
      // Upright Barrel-Shaped Cedar Cones:
      // Powdery glaucous blue-green with mauve crown in Spring/Summer -> warm chestnut-brown woody barrels in Autumn/Winter!
      float youngGlaucous = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.48 + pSeed * 0.05, 0.62 + pSeed * 0.05, uSeason));
      vec3 glaucousBarrel = vec3(0.32, 0.48, 0.42);
      albedo = mix(aColor, glaucousBarrel, youngGlaucous * 0.78);
    } else if (kind > 1.5) {
      // Upright Cylindrical Golden-Ochre Male Cedar Pollen Cones (authentic Cedrus Autumn pollination: 0.54..0.76!)
      float bloom = smoothstep(0.52 + pSeed * 0.03, 0.59 + pSeed * 0.03, uSeason);
      float fade  = 1.0 - smoothstep(0.70 + pSeed * 0.04, 0.78 + pSeed * 0.04, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
    } else {
      // EVERGREEN Glaucous Blue-Green Montane Cedar Needle Rosettes (NEVER DROP!)
      float springFlush = smoothstep(0.06, 0.16, uSeason) * (1.0 - smoothstep(0.24, 0.38, uSeason));
      float winterDeep  = clamp(smoothstep(0.72, 0.90, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      albedo = mix(albedo, vec3(0.14, 0.40, 0.24) * (0.86 + 0.26 * pSeed), springFlush * 0.34);
      albedo = mix(albedo, vec3(0.042, 0.16, 0.15) * (0.86 + 0.26 * pSeed), winterDeep * 0.30);
    }
  }

  // --- 2. MAJESTIC SLOW CEDAR SWAY + RAIN WETNESS + SNOW SHELF PILLOWS ---
  if (flex > 0.001) {
    float phase = pos.x * 0.45 + pos.z * 0.42 + pos.y * 0.20;
    float gust = sin(uTime * (1.22 + uWind * 1.6) + phase) * 0.66
               + sin(uTime * (2.44 + uWind * 2.1) + phase * 1.8) * 0.34;
    float sway = gust * (0.032 + uWind * 0.28) * flex;
    pos.x += sway;
    pos.z += sway * 0.54;
    pos.y -= abs(sway) * 0.09;
  }

  albedo *= mix(1.0, 0.76, uWet * 0.48);
  vec3 N = normalize(aNormal);
  // Iconic Cedrus horizontal tabular shelves catch thick white snow pillows in Snow weather!
  float snowCoat = uSnow * smoothstep(0.24, 0.72, N.y);
  albedo = mix(albedo, vec3(0.93, 0.96, 1.00), snowCoat * 0.90);

  // --- 3. CRISP ALPINE SUNLIGHT + DEEP TABULAR SHELF RELIEF ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.58) / 1.58, 0.0, 1.0);
  float isNeedle = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float sss = isNeedle * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.8) * (0.18 + 0.24 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);

  vec3 leafHemi = mix(vec3(0.014, 0.034, 0.022), uSkyCol * 0.42 + vec3(0.04, 0.07, 0.05), N.y * 0.5 + 0.5) * 0.40;
  vec3 barkHemi = mix(vec3(0.11, 0.10, 0.09), uSkyCol * 0.48 + vec3(0.13, 0.12, 0.10), N.y * 0.5 + 0.5) * 0.58;
  vec3 hemi = mix(leafHemi, barkHemi, (kind < 0.5) ? 0.78 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.76 + wrapNdl * 0.26, isNeedle);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.26, 0.48, 0.28) * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.45);
  float maxPx = (kind < 0.5) ? 58.0 : 34.0;
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 2.0, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_CEDAR_FS = `#version 300 es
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

    if (vKind < 0.5 || vKind > 2.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.44, 0.80, vSatin);
      float fgMult = mix(1.20, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      if (ink < 0.35) discard;
      vec3 col = mix(vColor * 0.86, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.35, 0.75, ink));
      outColor = vec4(col, 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.32) discard;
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

export class MontaneCedarLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: CedarLabState) => void;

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

  private tree: GeneratedPureAsciiCedar;

  private orbitYaw = 0.42;
  private orbitPitch = 0.05;
  private orbitDist = 24.0;
  private orbitTarget: [number, number, number] = [0, 9.2, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: CedarLabState = {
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: CedarLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Montane Cedar Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.treeProg = compileProgram(gl, PURE_CEDAR_VS, PURE_CEDAR_FS);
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
    this.tree = generatePureAsciiMontaneCedar(this.state.seed, this.state.age);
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
    const strideBytes = CEDAR_ASCII_STRIDE * 4;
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

  public regenerate(newSeed?: number, newAge?: CedarAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.tree = generatePureAsciiMontaneCedar(this.state.seed, this.state.age);
    this.uploadTreeCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: CedarAgeStage): void {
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

  public setWeather(w: CedarWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: CedarTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: CedarAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: CedarCamPreset): void {
    this.state.camPreset = preset;
    const h = this.tree.maxY;
    const r = this.tree.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.05;
      this.orbitDist = Math.max(9.5, Math.max(h * 1.44, r * 2.50));
    } else if (preset === 'under') {
      this.orbitTarget = [0, h * 0.44, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.40;
      this.orbitDist = Math.max(4.0, r * 0.82);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, Math.min(2.8, h * 0.18), 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(2.2, this.tree.genome.trunkRadius * 6.8);
    } else {
      this.orbitTarget = [0, h * 0.56, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(9.5, r * 2.60);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.4, 52.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.4, 52.0);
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

    // 3. 100% Pure 3D ASCII Montane Cedar Point Cloud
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
