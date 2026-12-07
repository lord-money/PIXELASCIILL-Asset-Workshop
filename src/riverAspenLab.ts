// PIXELASCIILL Asset Workshop — Living Botanical Engine #7: River Aspen (Populus tremula / tremuloides)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque bark/buds
//     at macro zoom, and crisp ASCII cutouts on quaking orbicular leaves, catkins & drifting cotton down.
//   - Authentic River Aspen Architecture & Living Nature Lifecycle:
//       * Iconic Tall Slender White Pole & High Airy Columnar-Ovate Crown (Mature ~17-19m H, W/H ~ 0.46-0.58):
//         Long, clean, chalky bone-white / silvery-cream trunk with irregular dark corky furrowed base,
//         crisp charcoal-black arched "aspen eye" branch scars & fine horizontal lenticels, rising into
//         slender ascending branches with airy sky windows and a graceful tapered crown peak.
//       * True Quaking-Aspen High-Frequency Leaf Flutter: Long flattened-petiole coin-like leaves
//         shimmer and tremble continuously in even light breeze, flashing pale silvery-mint undersides.
//       * Complete Living Organs & Real Phenology:
//           1. Glossy mahogany-brown incurved conical winter buds on slender olive-tan twigs (kind=4).
//           2. Plush pendulous smoky-taupe & crimson-anthered early-Spring male catkins (kind=2).
//           3. Silky silvery-white cottony aspen seed down drifting in late Spring (kind=3).
//           4. Shimmering orbicular wavy-toothed leaves (kind=1): Spring bronze-lime -> Summer fresh
//              luminous emerald & silvery-mint shimmer -> Autumn BLAZING INCANDESCENT GOLDEN-YELLOW
//              & AMBER-GOLD glowing against the white bark -> golden leaf carpet fall!

export type AspenAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type AspenWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type AspenTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type AspenCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type AspenAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface AspenGenome {
  seed: number;
  age: AspenAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  tierBoughCount: number;
  upperLeaderCount: number;
  baseFurrowHeight: number;
  foliageFullness: number;
  eyeScarDensity: number;
  catkinAbundance: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface AspenLabState {
  seed: number;
  age: AspenAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: AspenWeather;
  timePreset: AspenTimePreset;
  camPreset: AspenCamPreset;
  asciiMode: AspenAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig, 1=quaking leaf, 2=spring catkin, 3=cotton down, 4=winter bud),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ASPEN_ASCII_STRIDE = 15;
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

export function createAspenGenome(seed: number, age: AspenAgeStage): AspenGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.07);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(5, 10)),
      trunkHeight: rRange(6.8, 8.0),
      trunkRadius: rRange(0.065, 0.085),
      crownBreakFrac: rRange(0.42, 0.50),
      spreadScale: rRange(0.38, 0.46),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      tierBoughCount: 11,
      upperLeaderCount: 2,
      baseFurrowHeight: rRange(0.28, 0.46),
      foliageFullness: rRange(0.94, 1.06),
      eyeScarDensity: 0.55,
      catkinAbundance: rRange(0.36, 0.52),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(14, 26)),
      trunkHeight: rRange(11.2, 12.8),
      trunkRadius: rRange(0.12, 0.16),
      crownBreakFrac: rRange(0.44, 0.52),
      spreadScale: rRange(0.56, 0.66),
      trunkLeanX: rRange(-0.05, 0.05),
      trunkLeanZ: rRange(-0.05, 0.05),
      tierBoughCount: 14,
      upperLeaderCount: 2,
      baseFurrowHeight: rRange(0.55, 0.90),
      foliageFullness: rRange(0.98, 1.10),
      eyeScarDensity: 0.78,
      catkinAbundance: rRange(0.50, 0.66),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(65, 110)),
      trunkHeight: rRange(17.2, 19.4),
      trunkRadius: rRange(0.27, 0.34),
      crownBreakFrac: rRange(0.44, 0.52),
      spreadScale: rRange(0.84, 0.96),
      trunkLeanX: rRange(-0.06, 0.06),
      trunkLeanZ: rRange(-0.06, 0.06),
      tierBoughCount: 18,
      upperLeaderCount: 3,
      baseFurrowHeight: rRange(1.45, 2.25),
      foliageFullness: rRange(1.04, 1.16),
      eyeScarDensity: 1.00,
      catkinAbundance: rRange(0.62, 0.78),
      windBiasX: Math.cos(windAng) * windStr * 1.15,
      windBiasZ: Math.sin(windAng) * windStr * 1.15,
    };
  }
  // Default: 'mature' — Iconic tall slender bone-white pole River Aspen (8961, 8963, 8965, 8968.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(35, 60)),
    trunkHeight: rRange(14.8, 16.6),
    trunkRadius: rRange(0.19, 0.24),
    crownBreakFrac: rRange(0.46, 0.54),
    spreadScale: rRange(0.70, 0.80),
    trunkLeanX: rRange(-0.05, 0.05),
    trunkLeanZ: rRange(-0.05, 0.05),
    tierBoughCount: 16,
    upperLeaderCount: 2,
    baseFurrowHeight: rRange(0.95, 1.50),
    foliageFullness: rRange(1.02, 1.14),
    eyeScarDensity: 0.90,
    catkinAbundance: rRange(0.56, 0.72),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface AspenShootAnchor {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  flex: number;
  isTerminal: boolean;
  boughId: number;
}

export interface GeneratedPureAsciiAspen {
  genome: AspenGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiRiverAspen(seed: number, age: AspenAgeStage): GeneratedPureAsciiAspen {
  const g = createAspenGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const shoots: AspenShootAnchor[] = [];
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

  // Pre-generate iconic dark charcoal arched "aspen eye" branch scars along the bone-white trunk!
  const eyeScarCount = Math.round((24 + g.eyeScarDensity * 26) * (g.trunkHeight / 15.0));
  const eyeScars: { y: number; ang: number; radY: number; radA: number }[] = [];
  for (let e = 0; e < eyeScarCount; e++) {
    eyeScars.push({
      y: g.baseFurrowHeight * 0.8 + rng() * Math.max(2.0, g.trunkHeight - g.baseFurrowHeight * 0.8 - 1.2),
      ang: rng() * Math.PI * 2,
      radY: 0.065 + rng() * 0.085,
      radA: 0.24 + rng() * 0.32,
    });
  }

  // ===========================================================================
  // 1. CHALKY BONE-WHITE / SILVERY-CREAM ASPEN BARK + CHARCOAL EYES + CORKY BASE
  // ===========================================================================
  const emitAspenWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.040 : order === 1 ? 0.048 : order === 2 ? 0.056 : 0.064;
    const ptSize = order === 0 ? 0.110 : order === 1 ? 0.084 : order === 2 ? 0.048 : 0.028;
    const stepC = order === 0 ? 0.040 : order === 1 ? 0.048 : order === 2 ? 0.056 : 0.064;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.10 : order === 2 ? 0.26 : 0.46;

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

        const circ = 2 * Math.PI * Math.max(rad, 0.014);
        const around = Math.max(order >= 3 ? 4 : 8, Math.min(44, Math.ceil(circ / stepC)));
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
          let r = 0.80, gr = 0.83, bCol = 0.74;
          let glyphId = 4;
          let satinFlag = 0.86;

          if (order === 0) {
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + Math.sin(jv * 0.5) * 0.4 + (g.seed & 0xff) * 0.25)), 1.6);
              localR += flute * fluteAmt;
            }

            // Organic uneven corky dark basal bark (exact match to riverAspenBotanyLab.ts!)
            const baseEdgeH = g.baseFurrowHeight * (0.78 + 0.30 * Math.sin(ang * 2.0 + 0.7) + 0.20 * Math.cos(ang * 5.0 - 1.1) + 0.10 * Math.sin(ang * 8.0 + 2.3));
            const baseT = clamp(1.0 - jy / Math.max(0.25, baseEdgeH), 0, 1);
            const wB = Math.sin(jv * 3.1 + ang * 3.0) * 0.65 + Math.cos(jv * 5.2 - ang * 4.0) * 0.40;
            const cCrack = Math.abs(Math.sin(ang * 6.0 + wB)) * 0.60 + Math.abs(Math.sin(jv * 4.5 + ang * 2.0 - wB)) * 0.40;
            const isBaseRough = baseT > 0.14 && (cCrack < 0.42 + baseT * 0.38);

            // Crisp dark charcoal-black arched "aspen eye" branch scars (8963, 8966, 8968.jpg!)
            let eyeStrength = 0.0;
            if (!isBaseRough) {
              for (let e = 0; e < eyeScars.length; e++) {
                const es = eyeScars[e];
                const dyE = (jy - es.y) / es.radY;
                if (Math.abs(dyE) > 1.35) continue;
                let da = Math.abs(ang - es.ang);
                if (da > Math.PI) da = Math.PI * 2 - da;
                const dxE = da / es.radA;
                const archDy = dyE - 0.35 * (1.0 - dxE * dxE);
                const distEye = Math.abs(archDy) * 1.15 + 0.68 * dxE * dxE;
                if (distEye < 0.82) {
                  eyeStrength = Math.max(eyeStrength, clamp(1.0 - distEye / 0.82, 0.25, 1.0));
                }
              }
            }
            const isFineLent = eyeStrength < 0.1 && !isBaseRough && Math.abs(Math.sin(jv * 14.0 + Math.sin(ang * 4.0) * 0.8)) > 0.968 && Math.sin(ang * 5.0 + jv * 2.5) > 0.30;

            const n = 0.95 + rng() * 0.10;
            if (isBaseRough) {
              const plate = clamp((cCrack - 0.16) / 0.42, 0, 1);
              localR *= (0.97 + 0.04 * plate);
              r = mix(0.07, 0.28, plate) * n;
              gr = mix(0.065, 0.26, plate) * n;
              bCol = mix(0.06, 0.23, plate) * n;
              glyphId = plate < 0.35 ? 7 : 1;
              satinFlag = mix(0.36, 0.62, plate);
            } else if (eyeStrength > 0.1) {
              localR *= (1.004 + 0.010 * eyeStrength);
              const dark = mix(0.24, 0.065, eyeStrength);
              r = dark * n; gr = dark * 0.96 * n; bCol = dark * 0.90 * n;
              glyphId = eyeStrength > 0.55 ? 0 : 1;
              satinFlag = 0.42;
            } else if (isFineLent) {
              r = 0.36 * n; gr = 0.38 * n; bCol = 0.34 * n;
              glyphId = 10;
              satinFlag = 0.68;
            } else {
              // Luminous chalky bone-white / warm creamy-ivory aspen bark (8963, 8966, 8968.jpg!)
              const greenWash = 0.5 + 0.5 * Math.sin(jv * 0.9 + ang * 2.0);
              r = mix(0.84, 0.94, greenWash) * n;
              gr = mix(0.87, 0.94, greenWash) * n;
              bCol = mix(0.78, 0.87, greenWash) * n;
              glyphId = rng() < 0.5 ? 4 : 3;
              satinFlag = 0.90;
            }
          } else if (order === 1) {
            // Pale greenish-grey / silvery-white primary boughs with subtle dark branch collars
            const isKnot = Math.sin(jv * 4.5 + ang * 3.0) > 0.92;
            const n = 0.93 + rng() * 0.12;
            if (isKnot) {
              r = 0.16 * n; gr = 0.15 * n; bCol = 0.14 * n;
              glyphId = 1;
              satinFlag = 0.48;
            } else {
              r = 0.80 * n; gr = 0.82 * n; bCol = 0.73 * n;
              glyphId = 4;
              satinFlag = 0.86;
            }
          } else {
            // Slender olive-tan / warm brownish-grey outer twigs
            const n = 0.90 + rng() * 0.16;
            r = (order === 3 ? 0.44 : 0.54) * n;
            gr = (order === 3 ? 0.36 : 0.48) * n;
            bCol = (order === 3 ? 0.24 : 0.36) * n;
            glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            satinFlag = 0.76;
          }

          pushPt(jx + nx * localR, jy + ny * localR, jz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT APPROVED BOTANICAL ORGANS (riverAspenBotanyLab.ts)
  // ===========================================================================

  // 2A. Airy Quaking Orbicular Aspen Leaf Spray (shimmering coin-like clusters!)
  const emitAspenLeafSpray = (
    ox: number, oy: number, oz: number,
    outDx: number, outDy: number, outDz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    sprayLen: number,
    flex: number,
    lightMix: number,
    pSeed: number,
    variant: number
  ) => {
    const [fx, fy, fz] = normalize3(outDx, outDy + rRange(-0.22, 0.34), outDz);
    const frame = tangentFrame(fx, fy, fz);
    const roll = rRange(-0.58, 0.58);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const rx = frame.u[0] * cr + frame.v[0] * sr;
    const ry = frame.u[1] * cr + frame.v[1] * sr;
    const rz = frame.u[2] * cr + frame.v[2] * sr;
    const ux = -frame.u[0] * sr + frame.v[0] * cr;
    const uy = -frame.u[1] * sr + frame.v[1] * cr;
    const uz = -frame.u[2] * sr + frame.v[2] * cr;

    // Local per-spray normal biased upward toward sky (zero 50/50 cylinder seam!)
    const [lnx, lny, lnz] = normalize3(
      ux * 0.45 + cloudNx * 0.35 + (rng() - 0.5) * 0.32,
      Math.max(0.24, uy * 0.45 + cloudNy * 0.35 + 0.36),
      uz * 0.45 + cloudNz * 0.35 + (rng() - 0.5) * 0.32
    );

    const hueVar = rng();
    const isSilveryBack = (lightMix < 0.65) && (rng() < 0.11);
    const isSunTip = lightMix > 0.60 && hueVar > 0.42;
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    const offsets: [number, number, number][] = [
      [0.24, -1.0, 0.58],
      [0.48,  1.0, 0.62],
      [0.74, -1.0, 0.56],
      [1.00,  0.0, 0.58],
    ];

    for (let li = 0; li < offsets.length; li++) {
      const [alongF, side, lScale] = offsets[li];
      const ax = ox + fx * (alongF * sprayLen);
      const ay = oy + fy * (alongF * sprayLen);
      const az = oz + fz * (alongF * sprayLen);
      const [ldx, ldy, ldz] = normalize3(
        fx * (side === 0 ? 1.0 : 0.48) + rx * (side * 0.85),
        fy * 0.65 + ry * (side * 0.50) + rRange(-0.18, 0.18),
        fz * (side === 0 ? 1.0 : 0.48) + rz * (side * 0.85)
      );
      const leafLen = sprayLen * lScale;

      for (let m = 0; m < 3; m++) {
        const tm = (m + 0.45) / 3.0;
        const px = ax + ldx * (tm * leafLen);
        const py = ay + ldy * (tm * leafLen) + Math.sin(tm * Math.PI) * 0.03;
        const pz = az + ldz * (tm * leafLen);

        // Steep 3D contrast curve: rich shadowed interior emerald -> luminous sunlit outer aspen coins!
        const shadeT = clamp(Math.pow(lightMix, 1.44) * (0.72 + 0.28 * alongF + 0.10 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isSilveryBack) {
          // Subtle silvery-sage underside flash (not chalky white!)
          lr = mix(0.075, 0.23, shadeT) * (0.88 + hueVar * 0.22);
          lg = mix(0.145, 0.36, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.068, 0.20, shadeT) * (0.88 + hueVar * 0.22);
        } else if (isSunTip) {
          lr = mix(0.048, 0.19, shadeT) * (0.88 + hueVar * 0.22);
          lg = mix(0.135, 0.41, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.018, 0.065, shadeT) * (0.86 + hueVar * 0.24);
        } else {
          // Deep crisp emerald-green River Aspen canopy with shadowed interior pockets!
          lr = mix(0.012, 0.105, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.060, 0.335, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.014, 0.058, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = (m === 2)
          ? edgeGlyphs[Math.floor(rng() * edgeGlyphs.length)]
          : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];
        const ptSize = (m === 1 ? 0.142 : 0.118) * rRange(0.84, 1.18);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Glossy Mahogany-Brown Pointed Winter Buds (kind = 4)
  const emitTreeAspenBuds = (sh: AspenShootAnchor) => {
    const pSeed = rng();
    pushPt(sh.x + sh.dx * 0.04, sh.y + sh.dy * 0.04, sh.z + sh.dz * 0.04,
      sh.dx, sh.dy, sh.dz, 0.38, 0.14, 0.06, 4, 3, 0.052, sh.flex, pSeed, 0.84);
    pushPt(sh.x + sh.dx * 0.08, sh.y + sh.dy * 0.08, sh.z + sh.dz * 0.08,
      sh.dx, sh.dy, sh.dz, 0.26, 0.09, 0.04, 4, 15, 0.044, sh.flex, pSeed, 0.86);
  };

  // 2C. Plush Smoky-Taupe & Crimson-Anthered Spring Aspen Catkins (kind = 2 — Early Spring!)
  const emitTreeAspenCatkins = (sh: AspenShootAnchor) => {
    const pSeed = rng();
    const nCatkins = rng() < 0.50 ? 3 : 2;
    for (let c = 0; c < nCatkins; c++) {
      const ang = (c / nCatkins) * Math.PI * 2 + rng() * 0.7;
      const cx0 = sh.x + sh.dx * 0.09 + Math.cos(ang) * 0.06;
      const cy0 = sh.y + sh.dy * 0.08;
      const cz0 = sh.z + sh.dz * 0.09 + Math.sin(ang) * 0.06;
      const len = rRange(0.32, 0.48);
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const isCrimson = (k % 2 === 1);
        pushPt(cx0, cy0 - t * len, cz0, Math.cos(ang) * 0.35, 0.55, Math.sin(ang) * 0.35,
          isCrimson ? 0.62 : 0.78, isCrimson ? 0.14 : 0.76, isCrimson ? 0.16 : 0.78,
          2, isCrimson ? 4 : 8, 0.076, clamp(sh.flex + 0.14 + t * 0.14, 0.2, 1.0), pSeed, 0.86);
      }
    }
  };

  // 2D. Wispy Silvery-White Aspen Cotton Seed Down (kind = 3 — Late Spring!)
  const emitTreeAspenCotton = (sh: AspenShootAnchor) => {
    const pSeed = rng();
    for (let f = 0; f < 3; f++) {
      pushPt(sh.x + (rng() - 0.5) * 0.14, sh.y + (rng() - 0.5) * 0.12, sh.z + (rng() - 0.5) * 0.14,
        0, 0.8, 0.6, 0.94, 0.96, 0.98, 3, 8, 0.086, clamp(sh.flex + 0.20, 0.2, 1.0), pSeed, 0.90);
    }
  };

  // --- 3. Subtle Grounded Basal Root Flare ---
  const rootCount = g.age === 'sapling' ? 3 : g.age === 'ancient' ? 6 : 4;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const rootLen = g.trunkRadius * rRange(2.0, 3.0);
    const startY = g.trunkRadius * rRange(0.9, 1.3);
    const startR = g.trunkRadius * rRange(0.42, 0.54);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.12, z: 0, r: startR * 0.88, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.30;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.30;
    let ang = baseAng;
    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      ang += rRange(-0.20, 0.20);
      px += Math.cos(ang) * (rootLen / 4);
      pz += Math.sin(ang) * (rootLen / 4);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.10 * t, z: pz, r: Math.max(0.032, startR * (1.0 - t * 0.84)), flex: 0, v: t * 1.6, fluteAmt: 0 });
    }
    emitAspenWoodSpine(nodes, 0, 0);
  }

  // --- 4. Tall, Slender, Straight-to-Gently-Sweeping Bone-White Aspen Pole Trunk! ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 18;
  let tx = 0, ty = -0.14, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.14) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.36 * Math.pow(1.0 - t, 2.8);
    // Slender pole-like taper holding diameter cleanly up the white bole before tapering near apex (8961, 8966, 8968.jpg!)
    const topTaper = mix(1.0, 0.14, Math.pow(t, 1.32));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.026, g.trunkRadius * flare * topTaper),
      flex: t * 0.18,
      v: ty,
      fluteAmt: g.trunkRadius * 0.16 * Math.pow(1.0 - t, 1.8),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.018, 0.018);
      tdz += rRange(-0.018, 0.018);
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.94, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitAspenWoodSpine(trunkNodes, 0, rootCount);

  // --- 5. High-Set Airy Columnar-Ovate Ascending Aspen Crown Skeleton ---
  const maxOrder = 3;

  const growAspenLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 6 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.18 : order === 2 ? 0.30 : 0.46), 0, 1);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.15, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const sinCurve = Math.sin(t * Math.PI * 1.5 + boughId * 1.7) * 0.14;
      const cosCurve = Math.cos(t * Math.PI * 1.4 + boughId * 1.1) * 0.12;
      // Slender ascending aspen branches curving gracefully upward toward the sun!
      cdy += (t < 0.55 ? 0.06 : -0.04) + (rng() - 0.5) * 0.10;
      cdx += sinCurve * (order === 1 ? 0.80 : 1.05) + (rng() - 0.5) * 0.16 + g.windBiasX * 0.04;
      cdz += cosCurve * (order === 1 ? 0.80 : 1.05) + (rng() - 0.5) * 0.16 + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.18, 0.90), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.trunkHeight * g.crownBreakFrac * 0.85, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const taperPow = order === 1 ? 1.20 : 1.35;
      const minR = order === 1 ? 0.018 : order === 2 ? 0.009 : 0.005;
      const rCur = Math.max(minR, radius * Math.pow(1.0 - t * 0.70, taperPow));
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
        growAspenLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.46, 0.62), Math.max(0.013, rCur * rRange(0.46, 0.60)), 2, fCur, rCur * 0.65, boughId);
      } else if (order === 2 && (s === 2 || s === 4)) {
        const side = (s === 2) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.50, 0.78),
          cdy * 0.46 + rRange(-0.04, 0.20),
          cdz * 0.56 + latZ * rRange(0.50, 0.78)
        );
        growAspenLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.42, 0.56), Math.max(0.008, rCur * rRange(0.44, 0.58)), 3, fCur, rCur * 0.52, boughId);
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, isTerminal: s === segs, boughId });
      }
    }

    emitAspenWoodSpine(nodes, order, 0);

    if (order < maxOrder) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.40, 0.64) + rRange(-0.10, 0.10);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.76 + rRange(-0.04, 0.22), -0.14, 0.86), rotZ);
        growAspenLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.50, 0.64), Math.max(0.009, radius * 0.42), order + 1, flexEnd, radius * 0.52, boughId);
      }
    }
  };

  // Spawn high-set ascending narrow-ovate crown boughs along the upper half of the white trunk!
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let i = 0; i < g.tierBoughCount; i++) {
    const frac = i / Math.max(1, g.tierBoughCount - 1);
    const hFrac = mix(g.crownBreakFrac, 0.95, frac);
    const nPos = hFrac * trunkSteps;
    const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
    const nf = nPos - n0;
    const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

    const az = azBase + i * 2.39996 + rRange(-0.24, 0.24);
    const pitch = mix(0.48, 1.18, Math.pow(frac, 0.90)) + rRange(-0.08, 0.08);
    // Graceful tapered spire-ovate aspen plume: organic tier length variation, tapering cleanly to top!
    const plumeEnv = (0.34 + 0.74 * Math.sin(Math.pow(clamp(frac, 0.04, 0.96), 0.72) * Math.PI)) * (1.08 - 0.30 * frac);
    const len = rRange(2.1, 3.2) * g.spreadScale * plumeEnv * rRange(0.84, 1.18);
    growAspenLimb(bx, by, bz, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.022, bR * rRange(0.42, 0.58)), 1, 0.08 + frac * 0.12, bR * 0.72, nextBoughId++);
  }

  // Slender apical leader crown closing the graceful aspen spire top!
  const topN = trunkNodes[trunkNodes.length - 1];
  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const pitch = rRange(1.08, 1.36);
    const len = rRange(1.6, 2.3) * g.spreadScale * (i === 0 ? 1.14 : 0.92);
    growAspenLimb(topN.x, topN.y, topN.z, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.020, topN.r * 0.72), 1, 0.18, topN.r * 0.72, nextBoughId++);
  }

  // --- 6. Per-Bough Cloud Centers + Global Crown Center ---
  let sumX = 0, sumY = 0, sumZ = 0;
  const boughSumX = new Float32Array(nextBoughId);
  const boughSumY = new Float32Array(nextBoughId);
  const boughSumZ = new Float32Array(nextBoughId);
  const boughCnt = new Float32Array(nextBoughId);

  for (const s of shoots) {
    sumX += s.x; sumY += s.y; sumZ += s.z;
    boughSumX[s.boughId] += s.x;
    boughSumY[s.boughId] += s.y;
    boughSumZ[s.boughId] += s.z;
    boughCnt[s.boughId] += 1;
  }
  const sCount = Math.max(1, shoots.length);
  const crownCx = sumX / sCount;
  const crownCy = sumY / sCount;
  const crownCz = sumZ / sCount;
  let maxCrownDist = 1.0;
  for (const s of shoots) {
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 0.60, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 7. Populate Shimmering Quaking Leaf Sprays + Spring Catkins + Cotton Down + Winter Buds ---
  // Slightly airier, tighter-clustered foliage around twigs -> genuine sky windows & gleaming white upper trunk!
  const targetLeafPts = Math.round(
    (g.age === 'sapling' ? 62000 : g.age === 'young' ? 124000 : g.age === 'ancient' ? 212000 : 168000) *
    g.foliageFullness
  );
  const spraysPerShoot = Math.max(5, Math.min(18, Math.round(targetLeafPts / (sCount * 12))));
  const goldenAng = 2.39996323;

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const bc = Math.max(1, boughCnt[sh.boughId]);
    const bCx = boughSumX[sh.boughId] / bc;
    const bCy = boughSumY[sh.boughId] / bc;
    const bCz = boughSumZ[sh.boughId] / bc;

    for (let f = 0; f < spraysPerShoot; f++) {
      const ang = f * goldenAng + rng() * 0.55;
      const distR = rRange(0.03, g.age === 'sapling' ? 0.30 : 0.48);
      const tipFwd = sh.isTerminal ? rRange(-0.04, 0.34) : rRange(-0.14, 0.16);
      const ox = sh.x + sh.dx * tipFwd + Math.cos(ang) * distR;
      const oy = sh.y + sh.dy * tipFwd + rRange(-0.34, 0.40);
      const oz = sh.z + sh.dz * tipFwd + Math.sin(ang) * distR;

      const outDx = Math.cos(ang) + (ox - bCx) * 0.28;
      const outDy = (oy - bCy) * 0.20;
      const outDz = Math.sin(ang) + (oz - bCz) * 0.28;

      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1) * 0.42 + (ox - bCx) * 0.58,
        (oy - crownCy) / (maxCrownDist + 0.1) * 0.38 + (oy - bCy) * 0.62 + 0.30,
        (oz - crownCz) / (maxCrownDist + 0.1) * 0.42 + (oz - bCz) * 0.58
      );
      const crownNorm = clamp(Math.hypot(ox - crownCx, (oy - crownCy) * 0.60, oz - crownCz) / (maxCrownDist + 0.45), 0, 1);
      const localOuter = clamp(Math.hypot(ox - bCx, oy - bCy, oz - bCz) / 1.6, 0, 1);
      const heightShade = clamp((oy - g.trunkHeight * g.crownBreakFrac) / (maxY - g.trunkHeight * g.crownBreakFrac + 0.5), 0, 1);
      const lightMix = clamp(0.18 + 0.36 * crownNorm + 0.24 * localOuter + 0.22 * heightShade, 0.14, 0.96);
      const sprayLen = (g.age === 'sapling' ? 0.36 : 0.52) * rRange(0.78, 1.22);
      const pSeed = clamp(lightMix * 0.46 + rng() * 0.54, 0, 1);

      emitAspenLeafSpray(ox, oy, oz, outDx, outDy, outDz, cNx, cNy, cNz, sprayLen, sh.flex, lightMix, pSeed, rng());
    }

    if (sh.isTerminal || rng() < 0.40) {
      emitTreeAspenBuds(sh);
    }
    if (sh.isTerminal && rng() < g.catkinAbundance) {
      emitTreeAspenCatkins(sh);
    }
    if (sh.isTerminal && rng() < g.catkinAbundance * 0.52) {
      emitTreeAspenCotton(sh);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / ASPEN_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Dappled Meadow Ground & 100% Pure 3D ASCII River Aspen!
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

  vec3 emeraldTurf = mix(vec3(0.055, 0.29, 0.068), vec3(0.20, 0.45, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.34, 0.26, 0.05), vec3(0.58, 0.38, 0.05), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.15, 0.16, 0.10), vec3(0.25, 0.22, 0.15), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.76);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.60, 2.0, r);
  col = mix(col, vec3(0.14, 0.10, 0.06) * (0.75 + 0.5 * fibers), rootMulch * 0.58);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.52);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.32 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.42;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.26, uCrownRadius * 1.24 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.46, 0.78, noise2(shRel * 1.55 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.22, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.54) * 0.62 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.35, uCrownRadius * 0.65, r)) * 0.34;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII River Aspen Shader ---
const PURE_ASPEN_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 3.5) ? clamp(variant, 0.40, 0.88) : 0.48;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC RIVER ASPEN PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 3.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Glossy Mahogany Pointed Winter Buds
      float winterVis = smoothstep(0.70, 0.82, uSeason) + (1.0 - smoothstep(0.06, 0.16, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // Wispy Silvery-White Aspen Cotton Seed Down drifting in late Spring (0.16..0.34 — clears before Summer!)
      float emerge = smoothstep(0.16 + pSeed * 0.04, 0.21 + pSeed * 0.04, uSeason);
      float driftT = max(0.0, uSeason - (0.22 + pSeed * 0.04));
      float fade   = 1.0 - smoothstep(0.28 + pSeed * 0.04, 0.34 + pSeed * 0.04, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.x += driftT * (14.0 + uWind * 18.0) + sin(uTime * 1.5 + pSeed * 18.0) * driftT * 5.0;
      pos.y += sin(driftT * 18.0 + pSeed * 12.0) * 0.8 - driftT * 4.0;
      pos.z += cos(uTime * 1.2 + pSeed * 15.0) * driftT * 5.0;
    } else if (kind > 1.5) {
      // Plush Early-Spring Smoky-Taupe & Crimson-Anthered Aspen Catkins (0.01..0.22)
      float bloom = smoothstep(0.01 + pSeed * 0.03, 0.07 + pSeed * 0.03, uSeason);
      float fade  = 1.0 - smoothstep(0.16 + pSeed * 0.04, 0.23 + pSeed * 0.04, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
    } else {
      // Quaking Orbicular Aspen Leaves:
      // Spring bronze-lime -> Summer shimmering emerald & silvery-mint ->
      // Autumn INCANDESCENT BLAZING GOLDEN-YELLOW & AMBER-GOLD (8961, 8962, 8963, 8964.jpg!) -> Golden leaf fall!
      float budStart = 0.06 + pSeed * 0.07;
      float grow = smoothstep(budStart, budStart + 0.14, uSeason);

      float clumpShift = fract(sin(floor(pos.x * 0.70) * 91.7 + floor(pos.z * 0.70) * 213.3) * 43758.5453);
      float detachTime = 0.64 + (1.0 - pSeed) * 0.15 + clumpShift * 0.06;
      float fallElapsed = max(0.0, uSeason - detachTime);
      float fallDist = 0.5 * 500.0 * fallElapsed * fallElapsed + fallElapsed * 130.0;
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
          sin(pSeed * 24.0) * 1.6 + (0.6 + uWind * 2.8) * dropAvail * 0.28,
          0.0,
          cos(pSeed * 19.0) * 1.6 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 42.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.62 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.28;
          pos.z += cos(spiral) * 0.62 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      float springTint = 1.0 - smoothstep(0.14, 0.28, uSeason);
      albedo = mix(albedo, vec3(0.42, 0.60, 0.12) * (0.84 + 0.30 * pSeed), springTint * 0.58);

      // Blazing Aspen Gold -> Luminous Lemon-Gold & Warm Amber-Gold (8961, 8963, 8964.jpg!)
      float clumpPatch = fract(sin(floor(pos.x * 0.58) * 127.1 + floor(pos.z * 0.58) * 311.7 + floor(pos.y * 0.58) * 74.7) * 43758.5453);
      float autStart = 0.44 + clumpPatch * 0.12 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.14, uSeason);
      // Rich 3D Autumn Gold: deep honey-amber interior shadows -> incandescent lemon-gold sunlit outer tips!
      float depthFactor = clamp(aColor.g * 2.8, 0.28, 1.05);
      vec3 honeyShade = vec3(0.68, 0.34, 0.02);
      vec3 aspenGold  = vec3(1.00, 0.74, 0.03);
      vec3 lemonSun   = vec3(1.00, 0.88, 0.06);
      vec3 warmAmber  = vec3(0.90, 0.42, 0.02);
      vec3 dryRusset  = vec3(0.46, 0.28, 0.10);
      vec3 autCol = mix(honeyShade, aspenGold, smoothstep(0.32, 0.78, depthFactor));
      autCol = mix(autCol, lemonSun, smoothstep(0.74, 1.02, depthFactor) * (1.0 - clumpPatch * 0.45));
      autCol = mix(autCol, warmAmber, smoothstep(0.55, 0.90, autProg + (1.0 - clumpPatch) * 0.25));
      autCol = mix(autCol, dryRusset, clamp(smoothstep(0.78, 0.92, uSeason) + onGround * 0.52, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.82 + 0.28 * pSeed), clamp(autProg + onGround * 0.94, 0.0, 1.0) * 0.96);
    }
  }

  // --- 2. QUAKING ASPEN HIGH-FREQUENCY FLUTTER + BREEZE SWAY ---
  if (flex > 0.001) {
    float phase = pos.x * 0.55 + pos.z * 0.48 + pos.y * 0.26;
    float gust = sin(uTime * (1.46 + uWind * 1.9) + phase) * 0.64
               + sin(uTime * (2.92 + uWind * 2.5) + phase * 1.85) * 0.36;
    float sway = gust * (0.044 + uWind * 0.38) * flex;
    // Signature rapid trembling flutter of coin-like aspen leaves on flattened petioles!
    float quake = (kind > 0.5 && kind < 1.5)
      ? sin(uTime * (8.5 + uWind * 6.0) + pSeed * 28.0 + pos.x * 4.0 + pos.y * 5.0) * (0.018 + uWind * 0.032) * flex
      : 0.0;
    pos.x += sway + quake;
    pos.z += sway * 0.56 + quake * 0.8;
    pos.y -= abs(sway) * 0.12;
  }

  albedo *= mix(1.0, 0.76, uWet * 0.48);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. SOFT FILTERED SUNLIGHT + LUMINOUS TRANSLUCENT ASPEN GLOW ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.62) / 1.62, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float sss = isLeaf * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.5) * (0.30 + 0.38 * flex) + (1.0 - ndl) * 0.18) * max(L.y + 0.22, 0.0);

  vec3 leafHemi = mix(vec3(0.024, 0.052, 0.018), uSkyCol * 0.56 + vec3(0.04, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.46;
  vec3 barkHemi = mix(vec3(0.22, 0.22, 0.21), uSkyCol * 0.68 + vec3(0.26), N.y * 0.5 + 0.5) * 0.78;
  vec3 hemi = mix(leafHemi, barkHemi, (kind < 0.5) ? 0.84 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.94 + wrapNdl * 0.22, ndl * 0.72 + wrapNdl * 0.30, isLeaf);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.50, 0.62, 0.14) * sss * uSunCol;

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

const PURE_ASPEN_FS = `#version 300 es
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
      float bgMult = mix(0.44, 0.84, vSatin);
      float fgMult = mix(1.20, 1.10, vSatin);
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

export class RiverAspenLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AspenLabState) => void;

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

  private tree: GeneratedPureAsciiAspen;

  private orbitYaw = 0.42;
  private orbitPitch = 0.05;
  private orbitDist = 23.0;
  private orbitTarget: [number, number, number] = [0, 8.8, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: AspenLabState = {
    seed: 20261207,
    age: 'mature',
    seasonPhase: 0.62,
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AspenLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for River Aspen Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.treeProg = compileProgram(gl, PURE_ASPEN_VS, PURE_ASPEN_FS);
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
    this.tree = generatePureAsciiRiverAspen(this.state.seed, this.state.age);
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
    const strideBytes = ASPEN_ASCII_STRIDE * 4;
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

  public regenerate(newSeed?: number, newAge?: AspenAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.tree = generatePureAsciiRiverAspen(this.state.seed, this.state.age);
    this.uploadTreeCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: AspenAgeStage): void {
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

  public setWeather(w: AspenWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: AspenTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: AspenAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: AspenCamPreset): void {
    this.state.camPreset = preset;
    const h = this.tree.maxY;
    const r = this.tree.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.49, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.05;
      this.orbitDist = Math.max(9.5, Math.max(h * 1.44, r * 2.45));
    } else if (preset === 'under') {
      this.orbitTarget = [0, h * 0.56, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.44;
      this.orbitDist = Math.max(4.0, r * 1.05);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, Math.min(2.8, h * 0.22), 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(1.8, this.tree.genome.trunkRadius * 9.5);
    } else {
      this.orbitTarget = [0, h * 0.62, 0];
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

    // 3. 100% Pure 3D ASCII River Aspen Point Cloud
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
