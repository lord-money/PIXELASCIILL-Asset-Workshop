// PIXELASCIILL Asset Workshop — Living Botanical Engine #3.1: European Ash (Fraxinus excelsior)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque bark/buds/ash-keys
//     at macro zoom, and crisp ASCII cutouts on feathery compound leaflets & spring flowers.
//   - True-to-Life Fraxinus excelsior Architecture & Living Nature Lifecycle:
//       * Continuous Anastomosing Diamond-Ridge Bark (min-fissure math — ZERO polka-dot pits!):
//         Sapling/Young smooth pale greenish-ash-grey -> Mature/Ancient warm weathered ash-grey
//         elongated vertical-diagonal diamond plates separated by deep continuous dark-umber furrows,
//         smooth flared branch collars, pale-sage lichen flecks & ground-collar moss.
//       * Spacious, High-Domed Spreading Crown (matching real open-grown Fraxinus excelsior):
//         Clear sturdy bole, wide-spreading opposite primary boughs (22°-68°) whose outer lower tips
//         sweep gently upward (natural ash candelabra curve), tapering into fine pale olive-grey twigs
//         that tuck cleanly inside the foliage (zero blunt black sticks!).
//       * Billowing Feathery Odd-Pinnate Compound-Leaf Bough Clouds: Distinct layered crown pillows
//         opening real sky windows between limbs, built from 7-leaflet odd-pinnate ash fronds with
//         4-tone emerald-olive depth and crown-dome + local-cloud 3D normals.
//       * Clearly Visible Living Phenology: Velvety jet-black terminal & opposite buds (Winter/Spring),
//         rich purple-crimson Spring flower panicles erupting BEFORE leaf-out, late-emerging compound
//         leaves shifting to buttery yellow-green in Autumn & tumbling under gravity, and full pendulous
//         bunches of single-winged Ash Keys persisting into Winter before helicoptering away!

export type AshAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type AshWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type AshTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type AshCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type AshAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface AshGenome {
  seed: number;
  age: AshAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  primaryBoughCount: number;
  upperLeaderCount: number;
  upsweepStrength: number;
  foliageFullness: number;
  barkFissureDepth: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface AshLabState {
  seed: number;
  age: AshAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: AshWeather;
  timePreset: AshTimePreset;
  camPreset: AshCamPreset;
  asciiMode: AshAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

export const ASH_ASCII_STRIDE = 15;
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

export function createAshGenome(seed: number, age: AshAgeStage): AshGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.07);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(6, 12)),
      trunkHeight: rRange(4.4, 5.2),
      trunkRadius: rRange(0.13, 0.17),
      crownBreakFrac: rRange(0.38, 0.46),
      spreadScale: rRange(0.48, 0.56),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      primaryBoughCount: 5,
      upperLeaderCount: 2,
      upsweepStrength: rRange(0.45, 0.60),
      foliageFullness: rRange(0.92, 1.04),
      barkFissureDepth: rRange(0.16, 0.28),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(25, 45)),
      trunkHeight: rRange(6.6, 7.8),
      trunkRadius: rRange(0.28, 0.36),
      crownBreakFrac: rRange(0.36, 0.44),
      spreadScale: rRange(0.74, 0.86),
      trunkLeanX: rRange(-0.05, 0.05),
      trunkLeanZ: rRange(-0.05, 0.05),
      primaryBoughCount: 6,
      upperLeaderCount: 3,
      upsweepStrength: rRange(0.55, 0.72),
      foliageFullness: rRange(0.96, 1.08),
      barkFissureDepth: rRange(0.48, 0.64),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(140, 220)),
      trunkHeight: rRange(9.4, 10.6),
      trunkRadius: rRange(0.66, 0.82),
      crownBreakFrac: rRange(0.32, 0.40),
      spreadScale: rRange(1.08, 1.22),
      trunkLeanX: rRange(-0.08, 0.08),
      trunkLeanZ: rRange(-0.08, 0.08),
      primaryBoughCount: 8,
      upperLeaderCount: 4,
      upsweepStrength: rRange(0.68, 0.88),
      foliageFullness: rRange(1.02, 1.15),
      barkFissureDepth: rRange(1.02, 1.18),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  // Default: 'mature' — Open-grown tall stately domed European Ash (matching 8777, 8778, 8780.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(70, 115)),
    trunkHeight: rRange(8.0, 9.2),
    trunkRadius: rRange(0.44, 0.56),
    crownBreakFrac: rRange(0.34, 0.42),
    spreadScale: rRange(0.92, 1.06),
    trunkLeanX: rRange(-0.06, 0.06),
    trunkLeanZ: rRange(-0.06, 0.06),
    primaryBoughCount: 7,
    upperLeaderCount: 3,
    upsweepStrength: rRange(0.62, 0.80),
    foliageFullness: rRange(1.00, 1.12),
    barkFissureDepth: rRange(0.86, 1.00),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface ShootAnchor {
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

export interface GeneratedPureAsciiAsh {
  genome: AshGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiEuropeanAsh(seed: number, age: AshAgeStage): GeneratedPureAsciiAsh {
  const g = createAshGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const shoots: ShootAnchor[] = [];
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
  // 1. CONTINUOUS ANASTOMOSING DIAMOND-RIDGE ASH BARK (NO polka-dot concrete!)
  //    Uses min(|sin(u)|, |sin(v)|) stretched vertically so continuous dark-umber
  //    fissures weave around elongated warm ash-grey diamond bark plates!
  // ===========================================================================
  const emitAshWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.062 : order === 1 ? 0.068 : order === 2 ? 0.076 : 0.084;
    // Fine tapering twigs on Order 2/3 so ZERO blunt thick dark sticks poke out of the crown!
    const ptSize = order === 0 ? 0.195 : order === 1 ? 0.160 : order === 2 ? 0.095 : 0.056;
    const stepC = order === 0 ? 0.062 : order === 1 ? 0.068 : 0.078;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.10 : order === 2 ? 0.24 : 0.42;
    const isYoungSmooth = g.age === 'sapling' || g.age === 'young';

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s];
      const b = nodes[s + 1];
      const segDx = b.x - a.x;
      const segDy = b.y - a.y;
      const segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.016) continue;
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

        const circ = 2 * Math.PI * Math.max(rad, 0.020);
        const around = Math.max(order >= 3 ? 4 : 8, Math.min(54, Math.ceil(circ / stepC)));
        const ringPhase = (s * 13 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.11;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          let localR = rad;
          let r = 0.42, gr = 0.41, bCol = 0.34;
          let glyphId = 3;
          let barkToneFlag = 0.25;

          if (order <= 1) {
            // CONTINUOUS ANASTOMOSING DIAMOND-RIDGE ASH BARK (helically warped -> zero vertical stripes!)
            const twistAng = ang + vCoord * 0.18 + Math.sin(vCoord * 0.55) * 0.35;
            const warpA = Math.sin(vCoord * 0.92 + twistAng * 2.0) * 0.62 + Math.cos(vCoord * 2.3 - twistAng * 3.0) * 0.24;
            const warpB = Math.cos(vCoord * 0.84 - twistAng * 2.0) * 0.62 + Math.sin(vCoord * 2.0 + twistAng * 3.0) * 0.24;
            const freqA = order === 0 ? 6.0 : 4.5;
            const f1 = Math.abs(Math.sin(twistAng * freqA + vCoord * 1.45 + warpA));
            const f2 = Math.abs(Math.sin(twistAng * freqA - vCoord * 1.45 + warpB));
            const continuousFissure = Math.min(f1, f2);
            const plateRelief = clamp(Math.pow(continuousFissure / 0.76, 0.60), 0, 1);
            const fineGrain = 0.86 + 0.14 * Math.sin(twistAng * 24.0 + vCoord * 3.4);
            const rawRelief = plateRelief * fineGrain;
            const relief = mix(0.72, rawRelief, clamp(g.barkFissureDepth, 0.16, 1.0));

            localR = rad * (1.0 + (relief - 0.55) * 0.14 * g.barkFissureDepth);
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + (g.seed & 0xff) * 0.25)), 1.8);
              localR += flute * fluteAmt;
            }

            const n = 0.92 + rng() * 0.16;
            const hasMoss = order === 0 && cy < 0.75 && rng() < (1.0 - cy / 0.75) * 0.42;
            const hasLichen = !hasMoss && relief > 0.72 && Math.sin(twistAng * 6.0 + vCoord * 2.2) > 0.82 && rng() < 0.24;

            if (hasMoss) {
              r = 0.085 * n; gr = 0.22 * n; bCol = 0.055 * n;
              glyphId = rng() < 0.5 ? 4 : 5;
              barkToneFlag = 0.20;
            } else if (hasLichen) {
              r = 0.48 * n; gr = 0.52 * n; bCol = 0.42 * n;
              glyphId = 4;
              barkToneFlag = 0.65;
            } else {
              // Warm weathered ash-grey / taupe-grey diamond plates over deep dark-umber furrows
              const furrowR = 0.11, furrowG = 0.095, furrowB = 0.075;
              const ridgeR = isYoungSmooth ? 0.43 : 0.48;
              const ridgeG = isYoungSmooth ? 0.44 : 0.45;
              const ridgeB = isYoungSmooth ? 0.37 : 0.39;
              r = mix(furrowR, ridgeR, relief) * n;
              gr = mix(furrowG, ridgeG, relief) * n;
              bCol = mix(furrowB, ridgeB, relief) * n;

              if (relief < 0.28) glyphId = 7;
              else if (relief < 0.52) glyphId = 1;
              else if (relief < 0.78) glyphId = 3;
              else glyphId = 6;
              // Smooth continuous relief value (NO binary threshold jump!)
              barkToneFlag = clamp(relief * 0.78, 0.10, 0.78);
            }
          } else {
            // Slender warm olive-ash-grey outer branches & twigs (blends organically into foliage!)
            const isLent = rng() < 0.04;
            const n = 0.90 + rng() * 0.20;
            if (isLent) {
              r = 0.62; gr = 0.60; bCol = 0.50;
              glyphId = 10;
            } else {
              r = (order === 3 ? 0.36 : 0.39) * n;
              gr = (order === 3 ? 0.39 : 0.40) * n;
              bCol = (order === 3 ? 0.28 : 0.32) * n;
              glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            }
          }

          pushPt(cx + nx * localR, cy + ny * localR, cz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), barkToneFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT APPROVED BOTANICAL ORGANS (europeanAshBotanyLab.ts)
  // ===========================================================================

  // 2A. Feathery Odd-Pinnate Compound Ash Leaf (arching rachis + 7 smooth oval-lanceolate leaflets!)
  const emitCompoundAshLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    rachisLen: number,
    flex: number,
    lightMix: number,
    pSeed: number,
    variant: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const frame = tangentFrame(fx, fy, fz);
    const rx = frame.u[0], ry = frame.u[1], rz = frame.u[2];
    const ux = frame.v[0], uy = frame.v[1], uz = frame.v[2];

    const [lnx, lny, lnz] = normalize3(
      ux * 0.32 + cloudNx * 0.68,
      uy * 0.32 + cloudNy * 0.68,
      uz * 0.32 + cloudNz * 0.68
    );

    const hueVar = rng();
    const isUnderside = lny < -0.22;
    const isSunTip = lightMix > 0.64 && hueVar > 0.46;
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    // Arching pale yellow-green central rachis
    for (let s = 1; s <= 3; s++) {
      const rt = s / 3.5;
      const arch = Math.sin(rt * Math.PI) * rachisLen * 0.14;
      pushPt(
        ox + fx * (rt * rachisLen) + ux * arch,
        oy + fy * (rt * rachisLen) + uy * arch,
        oz + fz * (rt * rachisLen) + uz * arch,
        lnx, lny, lnz, 0.24, 0.42, 0.10, 1, 7, 0.082, flex, pSeed, variant
      );
    }

    const emitMiniLeaflet = (
      lx0: number, ly0: number, lz0: number,
      ldx: number, ldy: number, ldz: number,
      lLen: number, tAlongRachis: number
    ) => {
      const [lfx, lfy, lfz] = normalize3(ldx, ldy, ldz);
      for (let m = 0; m < 3; m++) {
        const tm = (m + 0.45) / 3.0;
        const px = lx0 + lfx * (tm * lLen);
        const py = ly0 + lfy * (tm * lLen);
        const pz = lz0 + lfz * (tm * lLen);

        // Rich 4-tone natural Fraxinus excelsior foliage palette (deep shadow bays -> lush mid-emerald -> warm sunlit lime-olive tips!)
        const shadeT = clamp(Math.pow(lightMix, 1.26) * (0.72 + 0.30 * tAlongRachis + 0.12 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isUnderside) {
          lr = mix(0.036, 0.15, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.105, 0.27, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.046, 0.12, shadeT) * (0.88 + hueVar * 0.24);
        } else if (isSunTip) {
          lr = mix(0.072, 0.27, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.185, 0.44, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.022, 0.072, shadeT) * (0.86 + hueVar * 0.26);
        } else {
          lr = mix(0.012, 0.132, shadeT * shadeT * 0.45 + shadeT * 0.55) * (0.84 + hueVar * 0.28);
          lg = mix(0.054, 0.335, shadeT) * (0.86 + hueVar * 0.24);
          lb = mix(0.010, 0.052, shadeT) * (0.84 + hueVar * 0.26);
        }

        const glyphId = (m === 2)
          ? edgeGlyphs[Math.floor(rng() * edgeGlyphs.length)]
          : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];
        const ptSize = (m === 1 ? 0.172 : 0.142) * rRange(0.84, 1.20);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    };

    const pairTs = [0.28, 0.54, 0.78];
    const pairLens = [0.42, 0.50, 0.44];
    for (let pi = 0; pi < 3; pi++) {
      const pt = pairTs[pi];
      const arch = Math.sin(pt * Math.PI) * rachisLen * 0.14;
      const ax = ox + fx * (pt * rachisLen) + ux * arch;
      const ay = oy + fy * (pt * rachisLen) + uy * arch;
      const az = oz + fz * (pt * rachisLen) + uz * arch;
      const lLen = rachisLen * pairLens[pi];
      emitMiniLeaflet(ax, ay, az, fx * 0.45 + rx * 0.88, fy * 0.45 + ry * 0.88, fz * 0.45 + rz * 0.88, lLen, pt);
      emitMiniLeaflet(ax, ay, az, fx * 0.45 - rx * 0.88, fy * 0.45 - ry * 0.88, fz * 0.45 - rz * 0.88, lLen, pt);
    }
    emitMiniLeaflet(
      ox + fx * rachisLen, oy + fy * rachisLen, oz + fz * rachisLen,
      fx, fy, fz, rachisLen * 0.48, 1.0
    );
  };

  // 2B. Velvety JET-BLACK Pyramidal Terminal & Opposite Lateral Buds (kind = 4)
  const emitTreeJetBlackBuds = (sh: ShootAnchor) => {
    const pSeed = rng();
    pushPt(sh.x + sh.dx * 0.05, sh.y + sh.dy * 0.05, sh.z + sh.dz * 0.05,
      sh.dx, sh.dy, sh.dz, 0.062, 0.058, 0.054, 4, 0, 0.105, sh.flex, pSeed, 0.2);
    pushPt(sh.x + sh.dx * 0.11, sh.y + sh.dy * 0.11, sh.z + sh.dz * 0.11,
      sh.dx, sh.dy, sh.dz, 0.072, 0.066, 0.062, 4, 15, 0.088, sh.flex, pSeed, 0.8);
    const frame = tangentFrame(sh.dx, sh.dy, sh.dz);
    for (const side of [-1, 1]) {
      pushPt(sh.x + frame.u[0] * 0.06 * side, sh.y + frame.u[1] * 0.06 * side, sh.z + frame.u[2] * 0.06 * side,
        frame.u[0] * side, 0.5, frame.u[2] * side, 0.060, 0.056, 0.052, 4, 15, 0.080, sh.flex, pSeed, 0.5);
    }
  };

  // 2C. Clearly Visible Purple-Crimson Spring Flower Panicle Tufts (kind = 2 — blooms BEFORE leaf-out!)
  const emitTreeAshFlowerTuft = (sh: ShootAnchor) => {
    const pSeed = rng();
    const frame = tangentFrame(sh.dx, sh.dy, sh.dz);
    for (let b = 0; b < 8; b++) {
      const ang = (b / 8) * Math.PI * 2 + rng() * 0.4;
      const dist = rRange(0.14, 0.34);
      const px = sh.x + (frame.u[0] * Math.cos(ang) + frame.v[0] * Math.sin(ang)) * dist + sh.dx * 0.08;
      const py = sh.y + (frame.u[1] * Math.cos(ang) + frame.v[1] * Math.sin(ang)) * dist + sh.dy * 0.08;
      const pz = sh.z + (frame.u[2] * Math.cos(ang) + frame.v[2] * Math.sin(ang)) * dist + sh.dz * 0.08;
      // Yellow-green pedicel + bold purple-crimson / dusty rose-pink anther cluster
      pushPt((sh.x + px) * 0.5, (sh.y + py) * 0.5, (sh.z + pz) * 0.5,
        0, 1, 0, 0.52, 0.60, 0.22, 2, 7, 0.085, sh.flex + 0.1, pSeed, 0.15);
      const isCrimson = (b % 2 === 0);
      pushPt(px, py, pz, Math.cos(ang), 0.5, Math.sin(ang),
        isCrimson ? 0.56 : 0.84, isCrimson ? 0.11 : 0.34, isCrimson ? 0.26 : 0.48,
        2, isCrimson ? 0 : 8, 0.135, sh.flex + 0.15, pSeed, isCrimson ? 0.25 : 0.85);
    }
  };

  // 2D. Full Pendulous Hanging Bunch of Single-Winged Samara "Ash Keys" (kind = 3)
  const emitTreeAshKeyBunch = (sh: ShootAnchor) => {
    const baseSeed = rng() * 0.72;
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + rng() * 0.35;
      const spread = 0.06 + (k % 2) * 0.06;
      const rx = Math.cos(ang) * spread;
      const rz = Math.sin(ang) * spread;
      const dropOff = (k % 3) * 0.07;
      // Per-key staggered pSeed so individual winged keys helicopter away one by one instead of dropping as whole cones!
      const keySeed = clamp(baseSeed + k * 0.032, 0, 1);
      pushPt(sh.x + rx, sh.y - 0.08 - dropOff, sh.z + rz, Math.cos(ang), 0.2, Math.sin(ang),
        0.34, 0.50, 0.14, 3, 7, 0.084, clamp(sh.flex + 0.12, 0.2, 1.0), keySeed, 0.20);
      pushPt(sh.x + rx * 1.25, sh.y - 0.22 - dropOff, sh.z + rz * 1.25, Math.cos(ang), 0.0, Math.sin(ang),
        0.42, 0.58, 0.16, 3, 4, 0.105, clamp(sh.flex + 0.18, 0.25, 1.0), keySeed, 0.65);
      pushPt(sh.x + rx * 1.45, sh.y - 0.36 - dropOff, sh.z + rz * 1.45, Math.cos(ang), -0.2, Math.sin(ang),
        0.44, 0.60, 0.18, 3, 6, 0.098, clamp(sh.flex + 0.24, 0.30, 1.0), keySeed, 0.90);
    }
  };

  // --- 3. Grounded Pale Ash-Grey Buttress Root Flare ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 7 : 5;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.26, 0.26);
    const rootLen = g.trunkRadius * rRange(2.1, 3.0);
    const startY = g.trunkRadius * rRange(1.0, 1.5);
    const startR = g.trunkRadius * rRange(0.42, 0.56);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.20, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.32;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.32;
    let ang = baseAng;
    for (let s = 1; s <= 5; s++) {
      const t = s / 5;
      ang += rRange(-0.16, 0.16);
      px += Math.cos(ang) * (rootLen / 5);
      pz += Math.sin(ang) * (rootLen / 5);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.16 * t, z: pz, r: Math.max(0.045, startR * (1.0 - t * 0.84)), flex: 0, v: t * 2.2, fluteAmt: 0 });
    }
    emitAshWoodSpine(nodes, 0, 0);
  }

  // --- 4. Tall Straight Sturdy Pale Ash-Grey Central Trunk ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 12;
  let tx = 0, ty = -0.18, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.18) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.44 * Math.pow(1.0 - t, 2.6);
    const topTaper = mix(1.0, 0.36, Math.pow(t, 1.20));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.08, g.trunkRadius * flare * topTaper),
      flex: t * 0.04,
      v: ty,
      fluteAmt: g.trunkRadius * 0.22 * Math.pow(1.0 - t, 1.6),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.025, 0.025);
      tdz += rRange(-0.025, 0.025);
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.94, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitAshWoodSpine(trunkNodes, 0, rootCount);

  // --- 5. Natural Spacious High-Domed Spreading Ash Skeleton (NO stiff vertical broom!) ---
  const maxOrder = 3;

  const growAshLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isLowerSpreading: boolean, embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 7 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.18 : order === 2 ? 0.28 : 0.38), 0, 1);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    // Smooth deeply embedded collar inside parent limb (zero blocky step at forks!)
    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.16, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      // Natural Ash Arch:
      // - Lower spreading boughs arch gracefully OUTWARD first (t < 0.60), then gently sweep UPWARD at the tips (t >= 0.60)!
      // - Upper dome boughs arch outward into a spacious rounded dome (never running straight up like a broom!)
      if (isLowerSpreading) {
        cdy += (t < 0.58 ? -0.07 : 0.13 * g.upsweepStrength) + (rng() - 0.5) * 0.08;
      } else {
        cdy += (t < 0.40 ? 0.04 : -0.08) + (rng() - 0.5) * 0.09;
      }
      cdx += (rng() - 0.5) * 0.15 + g.windBiasX * 0.04;
      cdz += (rng() - 0.5) * 0.15 + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.18, 0.84), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.trunkHeight * g.crownBreakFrac * 0.78, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      // Slimmer taper on outer limbs/twigs so they hide cleanly inside the feathery compound foliage!
      const taperPow = order === 1 ? 1.18 : 1.35;
      const minR = order === 1 ? 0.036 : order === 2 ? 0.015 : 0.008;
      const rCur = Math.max(minR, radius * Math.pow(1.0 - t * 0.66, taperPow));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      // Opposite lateral branching along outer 60% of limbs (creating distinct separated bough tiers!)
      if (order === 1 && (s === 3 || s === 5)) {
        const [latX, , latZ] = normalize3(-cdz, 0, cdx);
        for (const side of [-1, 1]) {
          const [bdx, bdy, bdz] = normalize3(
            cdx * 0.48 + latX * side * rRange(0.62, 0.88),
            cdy * 0.42 + rRange(0.02, 0.28),
            cdz * 0.48 + latZ * side * rRange(0.62, 0.88)
          );
          growAshLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.44, 0.60), Math.max(0.028, rCur * rRange(0.50, 0.64)), 2, fCur, isLowerSpreading, rCur * 0.65, boughId);
        }
      } else if (order === 2 && s === 3) {
        const [latX, , latZ] = normalize3(-cdz, 0, cdx);
        for (const side of [-1, 1]) {
          if (rng() > 0.74) continue;
          const [bdx, bdy, bdz] = normalize3(
            cdx * 0.54 + latX * side * rRange(0.54, 0.80),
            cdy * 0.45 + rRange(-0.04, 0.26),
            cdz * 0.54 + latZ * side * rRange(0.54, 0.80)
          );
          growAshLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.42, 0.56), Math.max(0.012, rCur * rRange(0.48, 0.62)), 3, fCur, isLowerSpreading, rCur * 0.55, boughId);
        }
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, isTerminal: s === segs, boughId });
      }
    }

    emitAshWoodSpine(nodes, order, 0);

    // Opposite terminal fork at limb tip
    if (order < maxOrder) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.46, 0.74) + rRange(-0.12, 0.12);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.72 + rRange(0.04, 0.26), -0.05, 0.82), rotZ);
        growAshLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.52, 0.66), Math.max(0.014, radius * 0.42), order + 1, flexEnd, isLowerSpreading, radius * 0.52, boughId);
      }
    }
  };

  // Spawn spacious, organically staggered primary boughs (spreading OUTWARD into a real irregular ash dome!)
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let i = 0; i < g.primaryBoughCount; i++) {
    const frac = i / Math.max(1, g.primaryBoughCount - 1);
    const hFrac = mix(g.crownBreakFrac, 0.88, frac);
    const nPos = hFrac * trunkSteps;
    const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
    const nf = nPos - n0;
    const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

    // Golden-angle / alternating wide azimuths so limbs form distinct separated bough clouds!
    const az = azBase + i * 2.39996 + rRange(-0.24, 0.24);
    const isLower = frac < 0.55;
    // Wide natural spreading angles (22°-42° lower, 44°-64° upper — NEVER straight vertical!)
    const pitch = isLower ? rRange(0.38, 0.72) : rRange(0.76, 1.06);
    const len = rRange(5.2, 6.8) * g.spreadScale * mix(1.08, 0.78, frac);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    growAshLimb(bx, by, bz, dx, dy, dz, len, Math.max(0.055, bR * rRange(0.50, 0.64)), 1, 0.06, isLower, bR * 0.72, nextBoughId++);
  }

  // High domed crown leaders arching gracefully out from the trunk apex + central crown-dome spire!
  const topN = trunkNodes[trunkNodes.length - 1];
  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const pitch = rRange(0.92, 1.24);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const len = rRange(5.2, 6.6) * g.spreadScale * (i === 0 ? 1.16 : 0.96);
    growAshLimb(topN.x, topN.y, topN.z, dx, dy, dz, len, Math.max(0.055, topN.r * rRange(0.56, 0.72)), 1, 0.08, false, topN.r * 0.72, nextBoughId++);
  }
  // Dedicated central crown-apex leader closing the center canopy hole (Canopy Top) into a lush high dome!
  {
    const cAz = rRange(0, Math.PI * 2);
    const cPitch = rRange(1.26, 1.42);
    const len = rRange(5.4, 6.8) * g.spreadScale;
    growAshLimb(
      topN.x, topN.y, topN.z,
      Math.cos(cAz) * Math.cos(cPitch), Math.sin(cPitch), Math.sin(cAz) * Math.cos(cPitch),
      len, Math.max(0.05, topN.r * 0.62), 1, 0.08, false, topN.r * 0.72, nextBoughId++
    );
  }

  // --- 6. Compute Per-Bough Cloud Centers + Global Crown Center for Sculpted Billowing 3D Volume! ---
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
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 0.92, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 7. Populate Distinct Billowing Feathery Odd-Pinnate Compound-Leaf Clouds + Buds + Flowers + Keys! ---
  const targetLeafPts = Math.round(
    (g.age === 'sapling' ? 74000 : g.age === 'young' ? 155000 : g.age === 'ancient' ? 255000 : 210000) *
    g.foliageFullness
  );
  const frondsPerShoot = Math.max(6, Math.min(20, Math.round(targetLeafPts / (sCount * 24))));
  const goldenAng = 2.39996323;

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const frame = tangentFrame(sh.dx, sh.dy, sh.dz);

    const bc = Math.max(1, boughCnt[sh.boughId]);
    const bCx = boughSumX[sh.boughId] / bc;
    const bCy = boughSumY[sh.boughId] / bc;
    const bCz = boughSumZ[sh.boughId] / bc;

    // Group fronds into billowing bough pillows extending gently past terminal twig tips (hiding bare black tips!)
    for (let f = 0; f < frondsPerShoot; f++) {
      const ang = f * goldenAng + rng() * 0.55;
      const distR = rRange(0.05, g.age === 'sapling' ? 0.56 : 0.94);
      const tipFwd = sh.isTerminal ? rRange(-0.08, 0.34) : rRange(-0.18, 0.18);
      const ox = sh.x + sh.dx * tipFwd + (frame.u[0] * Math.cos(ang) + frame.v[0] * Math.sin(ang)) * distR;
      const oy = sh.y + sh.dy * tipFwd + (frame.u[1] * Math.cos(ang) + frame.v[1] * Math.sin(ang)) * distR + rRange(-0.18, 0.30);
      const oz = sh.z + sh.dz * tipFwd + (frame.u[2] * Math.cos(ang) + frame.v[2] * Math.sin(ang)) * distR;

      const ldx = Math.cos(ang) + (ox - bCx) * 0.25;
      const ldy = rRange(-0.26, 0.38);
      const ldz = Math.sin(ang) + (oz - bCz) * 0.25;

      // Blend local bough-pillow normal with global crown-dome normal for rich billowing 3D depth!
      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1) * 0.55 + (ox - bCx) * 0.45,
        (oy - crownCy) / (maxCrownDist + 0.1) * 0.45 + (oy - bCy) * 0.55 + 0.24,
        (oz - crownCz) / (maxCrownDist + 0.1) * 0.55 + (oz - bCz) * 0.45
      );
      const crownNorm = clamp(Math.hypot(ox - crownCx, (oy - crownCy) * 0.92, oz - crownCz) / (maxCrownDist + 0.45), 0, 1);
      const localOuter = clamp(Math.hypot(ox - bCx, oy - bCy, oz - bCz) / 2.2, 0, 1);
      const heightShade = clamp((oy - g.trunkHeight * g.crownBreakFrac) / (maxY - g.trunkHeight * g.crownBreakFrac + 0.5), 0, 1);
      const lightMix = clamp(0.05 + 0.40 * crownNorm + 0.22 * localOuter + 0.32 * heightShade, 0.03, 1.0);
      const rachisLen = (g.age === 'sapling' ? 0.58 : 0.80) * rRange(0.76, 1.24);
      const pSeed = clamp(lightMix * 0.46 + rng() * 0.54, 0, 1);

      emitCompoundAshLeaf(ox, oy, oz, ldx, ldy, ldz, cNx, cNy, cNz, rachisLen, sh.flex, lightMix, pSeed, rng());
    }

    // A. Iconic Velvety Jet-Black Terminal & Opposite Buds at shoot tips!
    if (sh.isTerminal || rng() < 0.42) {
      emitTreeJetBlackBuds(sh);
    }

    // B. Clearly Visible Purple-Crimson Spring Flower Panicle Tufts BEFORE leaf-out!
    if (sh.isTerminal && rng() < 0.65) {
      emitTreeAshFlowerTuft(sh);
    }

    // C. Full Pendulous Hanging Bunches of Single-Winged Samara "Ash Keys"!
    if (sh.isTerminal && rng() < 0.48) {
      emitTreeAshKeyBunch(sh);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / ASH_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Dappled Meadow Ground & 100% Pure 3D ASCII European Ash!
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

  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.84, 0.96, uSeason));
  float win = clamp(smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  vec3 emeraldTurf = mix(vec3(0.050, 0.27, 0.068), vec3(0.19, 0.43, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.18, 0.24, 0.07), vec3(0.38, 0.30, 0.09), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.14, 0.16, 0.10), vec3(0.24, 0.23, 0.16), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.72);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.75, 2.4, r);
  col = mix(col, vec3(0.10, 0.08, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.64);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.46);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.28 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.40;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.28, uCrownRadius * 1.24 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.50, 0.78, noise2(shRel * 1.35 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.24, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.52) * 0.64 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.45, uCrownRadius * 0.72, r)) * 0.38;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII European Ash Shader ---
const PURE_ASH_VS = `#version 300 es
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
out float vPaleBark;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vPaleBark = (kind < 0.5) ? clamp((variant - 0.15) * 1.15, 0.0, 1.0) : 0.0;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC FRAXINUS EXCELSIOR PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 3.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Velvety Jet-Black Pyramidal Buds: visible on bare winter twigs & swelling in early Spring!
      float winterVis = smoothstep(0.64, 0.76, uSeason) + (1.0 - smoothstep(0.12, 0.24, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // Pendulous Bunches of Single-Winged Samara "Ash Keys":
      // Grow green in Summer (0.20..0.40) -> ripen papery golden-tan in Autumn (0.50..0.66) ->
      // PERSIST hanging as whole bunches on bare winter limbs before helicoptering down in late Winter!
      float grow = smoothstep(0.18 + pSeed * 0.08, 0.36 + pSeed * 0.08, uSeason);
      float ripe = smoothstep(0.50 + pSeed * 0.06, 0.66 + pSeed * 0.06, uSeason);
      float dropElapsed = max(0.0, uSeason - (0.84 + pSeed * 0.10));
      float dropAvail = max(0.0, pos.y - 0.05);
      float dropDist = min(dropElapsed * 72.0, dropAvail);
      float onGroundKey = step(0.99, dropDist / max(dropAvail, 0.1)) * step(0.001, dropElapsed);
      float fade = 1.0 - smoothstep(0.94, 0.99, uSeason) - onGroundKey * 0.45;
      sizeScale = grow * max(0.0, fade);
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y = mix(pos.y - dropDist, 0.05 + variant * 0.04, onGroundKey);
      if (dropElapsed > 0.001) {
        float spin = dropElapsed * 56.0 + pSeed * 31.0;
        pos.x += sin(spin) * 1.1 + dropElapsed * (7.0 + uWind * 16.0);
        pos.z += cos(spin) * 1.1 + dropElapsed * (3.0 + uWind * 7.0);
      }
      vec3 greenKey = mix(vec3(0.32, 0.48, 0.14), vec3(0.42, 0.58, 0.16), variant);
      vec3 dryKey = mix(vec3(0.72, 0.56, 0.22), vec3(0.58, 0.40, 0.16), variant);
      albedo = mix(greenKey, dryKey, ripe);
    } else if (kind > 1.5) {
      // Purple-Crimson Spring Flower Panicles: erupt clearly BEFORE leaf-out (0.01..0.21), then fade!
      float bloom = smoothstep(0.01 + pSeed * 0.03, 0.06 + pSeed * 0.03, uSeason);
      float fade = 1.0 - smoothstep(0.16 + pSeed * 0.03, 0.22 + pSeed * 0.03, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
    } else {
      // Odd-Pinnate Compound Ash Leaves:
      // Late to leaf out (0.09..0.24) & early to shed in Autumn (0.52..0.72),
      // turning pale buttery yellow-green / soft gold & tumbling under gravity onto the grass!
      float budStart = 0.09 + pSeed * 0.08;
      float grow = smoothstep(budStart, budStart + 0.14, uSeason);

      float clumpShift = fract(sin(floor(pos.x * 0.65) * 91.7 + floor(pos.z * 0.65) * 213.3) * 43758.5453);
      float detachTime = 0.52 + (1.0 - pSeed) * 0.16 + clumpShift * 0.07;
      float fallElapsed = max(0.0, uSeason - detachTime);
      float fallDist = 0.5 * 520.0 * fallElapsed * fallElapsed + fallElapsed * 135.0;
      float targetGroundY = 0.05 + variant * 0.06;
      float dropAvail = max(0.0, pos.y - targetGroundY);
      float actualDrop = min(fallDist, dropAvail);
      float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
      float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
      float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);
      float decompose = 1.0 - smoothstep(0.86, 0.96, uSeason) * onGround;

      sizeScale = grow * decompose;
      if (sizeScale < 0.04) vDiscard = 1.0;

      if (onGround > 0.5) {
        vec3 drift = vec3(
          sin(pSeed * 24.0) * 1.8 + (0.6 + uWind * 2.8) * dropAvail * 0.32,
          0.0,
          cos(pSeed * 19.0) * 1.8 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 40.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.68 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.32;
          pos.z += cos(spiral) * 0.68 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      float springTint = 1.0 - smoothstep(0.16, 0.30, uSeason);
      albedo = mix(albedo, vec3(0.28, 0.56, 0.10) * (0.80 + 0.32 * pSeed), springTint * 0.60);

      float clumpPatch = fract(sin(floor(pos.x * 0.50) * 127.1 + floor(pos.z * 0.50) * 311.7 + floor(pos.y * 0.50) * 74.7) * 43758.5453);
      float autStart = 0.44 + clumpPatch * 0.14 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.14, uSeason);
      vec3 butterGreen = vec3(0.56, 0.64, 0.12);
      vec3 paleGold    = vec3(0.84, 0.76, 0.16);
      vec3 warmTan     = vec3(0.56, 0.42, 0.14);
      vec3 autCol = mix(butterGreen, paleGold, smoothstep(0.10, 0.62, autProg));
      autCol = mix(autCol, warmTan, clamp(smoothstep(0.70, 0.86, uSeason) + onGround * 0.55, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.78 + 0.36 * pSeed), clamp(autProg + onGround * 0.90, 0.0, 1.0) * 0.88);
    }
  }

  // --- 2. WIND SWAY + RAIN WETNESS + SNOW ---
  if (flex > 0.001) {
    float phase = pos.x * 0.48 + pos.z * 0.42 + pos.y * 0.24;
    float gust = sin(uTime * (1.42 + uWind * 1.9) + phase) * 0.64
               + sin(uTime * (2.85 + uWind * 2.5) + phase * 1.85) * 0.36;
    float sway = gust * (0.045 + uWind * 0.38) * flex;
    pos.x += sway;
    pos.z += sway * 0.55;
    pos.y -= abs(sway) * 0.13;
  }

  albedo *= mix(1.0, 0.76, uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. WARM NATURAL LIGHTING + BACKLIT FEATHERY ASH LEAF TRANSLUCENCY ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.34) / 1.34, 0.0, 1.0);
  float sss = (kind > 0.5 && kind < 1.5) ? pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.24 + 0.36 * flex) * max(L.y + 0.2, 0.0) : 0.0;

  vec3 leafHemi = mix(vec3(0.035, 0.060, 0.028), uSkyCol * 0.64, N.y * 0.5 + 0.5) * 0.46;
  // Warm subtle sky-fill on ash bark (NO cold blue concrete tint!)
  vec3 barkHemi = mix(vec3(0.09, 0.085, 0.075), uSkyCol * 0.62 + vec3(0.14, 0.13, 0.11), N.y * 0.5 + 0.5) * 0.62;
  vec3 hemi = mix(leafHemi, barkHemi, vPaleBark);
  vec3 direct = uSunCol * (ndl * 1.04 + wrapNdl * 0.20);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.48, 0.64, 0.14) * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.45);
  float maxPx = (kind < 0.5) ? 68.0 : 36.0;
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

const PURE_ASH_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vPaleBark;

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
      float bgMult = (vKind > 2.5 && vKind < 3.5) ? 0.68 : mix(0.36, 0.58, vPaleBark);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * 1.22 + vec3(0.018), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      if (ink < 0.36) discard;
      vec3 col = mix(vColor * 0.86, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.36, 0.76, ink));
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
    p.y = mix(22.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.14 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(20.0, 0.0, t);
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

export class EuropeanAshLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AshLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private ashProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private ashVao: WebGLVertexArrayObject;
  private ashVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private ash: GeneratedPureAsciiAsh;

  private orbitYaw = 0.42;
  private orbitPitch = 0.07;
  private orbitDist = 25.0;
  private orbitTarget: [number, number, number] = [0, 8.8, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: AshLabState = {
    seed: 20261206,
    age: 'mature',
    seasonPhase: 0.38,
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AshLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for European Ash Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.ashProg = compileProgram(gl, PURE_ASH_VS, PURE_ASH_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.ashVao = mkVao();
    this.ashVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.ash = generatePureAsciiEuropeanAsh(this.state.seed, this.state.age);
    this.uploadAshCloud();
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
      data[i * 4 + 1] = rng() * 18.0;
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

  private uploadAshCloud(): void {
    const gl = this.gl;
    const strideBytes = ASH_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.ashVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ashVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.ash.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.ash.pointCount;
    this.state.branchCount = this.ash.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: AshAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.ash = generatePureAsciiEuropeanAsh(this.state.seed, this.state.age);
    this.uploadAshCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: AshAgeStage): void {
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

  public setWeather(w: AshWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: AshTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: AshAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: AshCamPreset): void {
    this.state.camPreset = preset;
    const h = this.ash.maxY;
    const r = this.ash.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.07;
      this.orbitDist = Math.max(13.0, Math.max(h * 1.44, r * 2.35));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.ash.genome.trunkHeight * 0.62, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.42;
      this.orbitDist = Math.max(5.5, r * 0.88);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.ash.genome.trunkHeight * 0.24, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.2, this.ash.genome.trunkRadius * 6.4);
    } else {
      this.orbitTarget = [0, h * 0.52, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(13.0, r * 2.45);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.8, 58.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.8, 58.0);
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
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.ash.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII European Ash Point Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.ashProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.ashProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.ashProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.ashProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.ashProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.ashProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.ashProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.ashProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.ashVao);
    gl.drawArrays(gl.POINTS, 0, this.ash.pointCount);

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
