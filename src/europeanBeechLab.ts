// PIXELASCIILL Asset Workshop — Living Botanical Engine #3.2: European Beech (Fagus sylvatica)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque bark/mast/buds
//     at macro zoom, and crisp ASCII cutouts on layered horizontal beech leaves & spring flower tassels.
//   - Authentic Fagus sylvatica Architecture & Living Nature Lifecycle:
//       * Smooth Satin "Elephant-Skin" Silvery-Grey Bark: Muscular fluted elephant-foot buttress roots
//         with ground-collar moss, smooth satin silvery-grey trunk & boughs with arched horizontal
//         "Chinese eye" stretch creases, faint olive-moss patina, and round creamy-white lichen discs.
//       * Monumental Broad-Ovate Cathedral-Dome Crown (W/H ~ 0.80-0.92): Tall clear muscular bole,
//         sinuously sweeping lower boughs dipping gently outward, steep ascending cathedral upper boughs,
//         central apex dome leader, and fine zig-zagging chestnut twigs tucked inside the foliage.
//       * Signature Horizontal Plagiotropic Fan-Sprays: Broad elliptic-ovate wavy-margined beech leaves
//         arranged in flat layered horizontal tiers that create deep cool cathedral shadow bays and
//         delicate feathery outer fingers against the sky.
//       * Complete Living Organs & Real Phenology:
//           1. Long sharply pointed cigar-shaped copper-brown winter/spring buds (kind=4).
//           2. Pendulous globose creamy-yellow-green Spring male pom-pom flower tassels (kind=2).
//           3. Layered Beech Leaves (kind=1): luminous translucent lime Spring -> deep glossy cathedral
//              emerald Summer -> fiery burnished COPPER-ORANGE / RUSSET-BRONZE Autumn -> gravity leaf fall
//              with authentic marcescent dry copper leaves clinging through Winter!
//           4. Bristly 4-valved Beech Mast cupules & glossy mahogany triangular beechnuts (kind=3).

export type BeechAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type BeechWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BeechTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BeechCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type BeechAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BeechGenome {
  seed: number;
  age: BeechAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  primaryBoughCount: number;
  upperLeaderCount: number;
  lowerDroopStrength: number;
  foliageFullness: number;
  lichenDensity: number;
  marcescentFrac: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface BeechLabState {
  seed: number;
  age: BeechAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BeechWeather;
  timePreset: BeechTimePreset;
  camPreset: BeechCamPreset;
  asciiMode: BeechAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig, 1=leaf, 2=male pom-pom flower, 3=beech mast cupule/nut, 4=cigar bud),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BEECH_ASCII_STRIDE = 15;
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

export function createBeechGenome(seed: number, age: BeechAgeStage): BeechGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.06);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(7, 14)),
      trunkHeight: rRange(4.8, 5.6),
      trunkRadius: rRange(0.13, 0.17),
      crownBreakFrac: rRange(0.32, 0.38),
      spreadScale: rRange(0.46, 0.54),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      primaryBoughCount: 7,
      upperLeaderCount: 3,
      lowerDroopStrength: rRange(0.16, 0.24),
      foliageFullness: rRange(0.96, 1.08),
      lichenDensity: rRange(0.12, 0.24),
      marcescentFrac: 0.34,
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(30, 55)),
      trunkHeight: rRange(7.4, 8.6),
      trunkRadius: rRange(0.30, 0.38),
      crownBreakFrac: rRange(0.32, 0.38),
      spreadScale: rRange(0.72, 0.82),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      primaryBoughCount: 9,
      upperLeaderCount: 3,
      lowerDroopStrength: rRange(0.22, 0.32),
      foliageFullness: rRange(1.00, 1.12),
      lichenDensity: rRange(0.30, 0.48),
      marcescentFrac: 0.20,
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(180, 280)),
      trunkHeight: rRange(10.6, 12.0),
      trunkRadius: rRange(0.72, 0.88),
      crownBreakFrac: rRange(0.28, 0.35),
      spreadScale: rRange(1.04, 1.16),
      trunkLeanX: rRange(-0.07, 0.07),
      trunkLeanZ: rRange(-0.07, 0.07),
      primaryBoughCount: 12,
      upperLeaderCount: 4,
      lowerDroopStrength: rRange(0.32, 0.46),
      foliageFullness: rRange(1.06, 1.18),
      lichenDensity: rRange(0.55, 0.78),
      marcescentFrac: 0.12,
      windBiasX: Math.cos(windAng) * windStr * 1.1,
      windBiasZ: Math.sin(windAng) * windStr * 1.1,
    };
  }
  // Default: 'mature' — Unified monumental broad-ovate cathedral-dome Fagus sylvatica (8826-8827.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(90, 145)),
    trunkHeight: rRange(9.2, 10.4),
    trunkRadius: rRange(0.50, 0.62),
    crownBreakFrac: rRange(0.30, 0.36),
    spreadScale: rRange(0.88, 1.00),
    trunkLeanX: rRange(-0.05, 0.05),
    trunkLeanZ: rRange(-0.05, 0.05),
    primaryBoughCount: 11,
    upperLeaderCount: 4,
    lowerDroopStrength: rRange(0.26, 0.38),
    foliageFullness: rRange(1.04, 1.16),
    lichenDensity: rRange(0.42, 0.64),
    marcescentFrac: 0.14,
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface BeechShootAnchor {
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

export interface GeneratedPureAsciiBeech {
  genome: BeechGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiEuropeanBeech(seed: number, age: BeechAgeStage): GeneratedPureAsciiBeech {
  const g = createBeechGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const shoots: BeechShootAnchor[] = [];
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

  // Pre-generate deterministic round pale creamy-white crustose lichen discs along the smooth trunk (8823.jpg & 8832.jpg!)
  const lichens: { y: number; ang: number; radY: number; radA: number }[] = [];
  const lichenCount = Math.round((32 + g.lichenDensity * 65) * (g.trunkHeight / 9.5));
  for (let l = 0; l < lichenCount; l++) {
    lichens.push({
      y: 0.75 + rng() * (g.trunkHeight - 1.1),
      ang: rng() * Math.PI * 2,
      radY: 0.12 + rng() * 0.24,
      radA: 0.12 + rng() * 0.22,
    });
  }

  // ===========================================================================
  // 1. SMOOTH SATIN "ELEPHANT-SKIN" SILVERY-GREY BARK & ZIG-ZAG CHESTNUT TWIGS
  //    Uses smooth satin cell backing (variant = 0.76..0.90) -> silky smooth beech
  //    bark with horizontal "Chinese eye" creases, olive-moss flank & lichen spots!
  // ===========================================================================
  const emitBeechWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.062 : order === 1 ? 0.068 : order === 2 ? 0.076 : 0.084;
    const ptSize = order === 0 ? 0.195 : order === 1 ? 0.155 : order === 2 ? 0.092 : 0.052;
    const stepC = order === 0 ? 0.062 : order === 1 ? 0.068 : 0.078;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.09 : order === 2 ? 0.24 : 0.44;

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
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.11;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          let localR = rad;
          let r = 0.56, gr = 0.56, bCol = 0.54;
          let glyphId = 3;
          let satinFlag = 0.78;

          if (order <= 1) {
            // Muscular, sinewy smooth elephant-foot flutes near trunk base (8825.jpg & 8830.jpg!)
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + Math.sin(vCoord * 0.4) * 0.35 + (g.seed & 0xff) * 0.25)), 1.6);
              localR += flute * fluteAmt;
            }

            // Horizontal "elephant-skin" stretch creases & subtle arched "Chinese eye" branch scars (8822.jpg!)
            const creaseWave = Math.sin(vCoord * 6.2 + Math.sin(ang * 2.0) * 0.7) * Math.cos(ang * 1.5 + vCoord * 0.5);
            const isCrease = creaseWave > 0.91;

            // Round pale creamy-white crustose lichen discs on smooth beech trunk (8823.jpg & 8832.jpg!)
            let inLichen = false;
            if (order === 0) {
              for (let l = 0; l < lichens.length; l++) {
                const lc = lichens[l];
                const dyL = (cy - lc.y) / lc.radY;
                if (Math.abs(dyL) > 1.1) continue;
                let da = Math.abs(ang - lc.ang);
                if (da > Math.PI) da = Math.PI * 2 - da;
                const dxL = da / lc.radA;
                if (dxL * dxL + dyL * dyL < 0.85 + 0.22 * Math.sin(ang * 8.0 + cy * 9.0)) {
                  inLichen = true;
                  break;
                }
              }
            } else {
              inLichen = Math.sin(vCoord * 3.8 + ang * 3.0) > 0.86 && rng() < g.lichenDensity * 0.45;
            }

            const n = 0.94 + rng() * 0.10;
            // Rich forest-floor moss hugging the muscular root collar (y < 0.90m, matching 8825 & 8830.jpg!)
            const hasMoss = order === 0 && cy < 0.90 && rng() < (1.0 - cy / 0.90) * 0.58;
            // Subtle olive-moss patina on one sheltered flank of the smooth grey trunk (8822.jpg!)
            const flankMoss = clamp((-nx * 0.55 + nz * 0.45) * 0.55, 0, 0.48);

            if (hasMoss) {
              r = 0.08 * n; gr = 0.25 * n; bCol = 0.05 * n;
              glyphId = rng() < 0.5 ? 4 : 5;
              satinFlag = 0.35;
            } else if (isCrease) {
              localR *= 0.988;
              r = 0.22 * n; gr = 0.22 * n; bCol = 0.20 * n;
              glyphId = 10; // '~' horizontal elephant-skin crease
              satinFlag = 0.40;
            } else if (inLichen) {
              localR *= 1.003;
              // Soft weathered sage-cream crustose lichen blending organically into smooth grey beech bark
              r = 0.72 * n; gr = 0.75 * n; bCol = 0.68 * n;
              glyphId = rng() < 0.5 ? 4 : 3;
              satinFlag = 0.84;
            } else {
              // Iconic smooth satin silvery-grey beech elephant-skin bark (warm organic pewter-grey!)
              const smoothBand = 0.95 + 0.05 * Math.sin(vCoord * 3.8 + ang * 2.0);
              r = mix(0.50, 0.40, flankMoss) * smoothBand * n;
              gr = mix(0.50, 0.47, flankMoss) * smoothBand * n;
              bCol = mix(0.47, 0.35, flankMoss) * smoothBand * n;
              glyphId = rng() < 0.5 ? 3 : 6;
              satinFlag = 0.80;
            }
          } else {
            // Fine zig-zagging chestnut-brown outer beech twigs (exact match to europeanBeechBotanyLab.ts!)
            const n = 0.90 + rng() * 0.18;
            r = (order === 3 ? 0.34 : 0.38) * n;
            gr = (order === 3 ? 0.23 : 0.27) * n;
            bCol = (order === 3 ? 0.16 : 0.20) * n;
            glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            satinFlag = 0.68;
          }

          pushPt(cx + nx * localR, cy + ny * localR, cz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT APPROVED BOTANICAL ORGANS (europeanBeechBotanyLab.ts)
  // ===========================================================================

  // 2A. Volumetric 3D Sculpted Beech Leaf Spray (5 broad wavy-margined elliptic leaves arching organically!)
  //     Preserves graceful beech spray rhythm WITHOUT flat horizontal pancake stripes!
  const emitHorizontalBeechFan = (
    ox: number, oy: number, oz: number,
    outDx: number, outDy: number, outDz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    fanLen: number,
    flex: number,
    lightMix: number,
    pSeed: number,
    variant: number
  ) => {
    const [fx, fy, fz] = normalize3(outDx, outDy + rRange(-0.24, 0.34), outDz);
    const frame = tangentFrame(fx, fy, fz);
    // Roll spray naturally (+/- 32°) so canopies billow in 3D instead of stacking like flat blinds!
    const roll = rRange(-0.56, 0.56);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const rx = frame.u[0] * cr + frame.v[0] * sr;
    const ry = frame.u[1] * cr + frame.v[1] * sr;
    const rz = frame.u[2] * cr + frame.v[2] * sr;
    const ux = -frame.u[0] * sr + frame.v[0] * cr;
    const uy = -frame.u[1] * sr + frame.v[1] * cr;
    const uz = -frame.u[2] * sr + frame.v[2] * cr;

    const [lnx, lny, lnz] = normalize3(
      ux * 0.32 + cloudNx * 0.68,
      uy * 0.32 + cloudNy * 0.68,
      uz * 0.32 + cloudNz * 0.68
    );

    const hueVar = rng();
    const isUnderside = lny < -0.24;
    const isSunTip = lightMix > 0.68 && hueVar > 0.50;
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    const offsets: [number, number, number][] = [
      [0.24, -1.0, 0.56],
      [0.44,  1.0, 0.62],
      [0.64, -1.0, 0.60],
      [0.82,  1.0, 0.54],
      [1.00,  0.0, 0.58],
    ];

    for (let li = 0; li < offsets.length; li++) {
      const [alongF, side, lScale] = offsets[li];
      const ax = ox + fx * (alongF * fanLen);
      const ay = oy + fy * (alongF * fanLen);
      const az = oz + fz * (alongF * fanLen);
      const [ldx, ldy, ldz] = normalize3(
        fx * (side === 0 ? 1.0 : 0.50) + rx * (side * 0.84),
        fy * 0.65 + ry * (side * 0.50) + rRange(-0.18, 0.18),
        fz * (side === 0 ? 1.0 : 0.50) + rz * (side * 0.84)
      );
      const leafLen = fanLen * lScale;

      for (let m = 0; m < 3; m++) {
        const tm = (m + 0.45) / 3.0;
        const px = ax + ldx * (tm * leafLen);
        const py = ay + ldy * (tm * leafLen) + Math.sin(tm * Math.PI) * 0.04;
        const pz = az + ldz * (tm * leafLen);

        // Cohesive lush cathedral European Beech emerald palette (deep forest-green shadow bays -> rich emerald -> warm sunlit tips!)
        const shadeT = clamp(Math.pow(lightMix, 1.15) * (0.76 + 0.24 * alongF + 0.10 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isUnderside) {
          lr = mix(0.032, 0.135, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.110, 0.275, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.036, 0.095, shadeT) * (0.88 + hueVar * 0.24);
        } else if (isSunTip) {
          lr = mix(0.062, 0.215, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.175, 0.405, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.022, 0.066, shadeT) * (0.86 + hueVar * 0.26);
        } else {
          lr = mix(0.020, 0.125, shadeT * shadeT * 0.40 + shadeT * 0.60) * (0.86 + hueVar * 0.26);
          lg = mix(0.088, 0.335, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.016, 0.056, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = (m === 2)
          ? edgeGlyphs[Math.floor(rng() * edgeGlyphs.length)]
          : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];
        const ptSize = (m === 1 ? 0.180 : 0.148) * rRange(0.84, 1.20);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Long Pointed Cigar-Shaped Copper-Brown Winter/Spring Buds (kind = 4)
  const emitTreeCigarBuds = (sh: BeechShootAnchor) => {
    const pSeed = rng();
    // Elongated 3-point copper-brown cigar bud at shoot tip
    for (let s = 0; s < 3; s++) {
      const dist = 0.04 + s * 0.055;
      pushPt(sh.x + sh.dx * dist, sh.y + sh.dy * dist, sh.z + sh.dz * dist,
        sh.dx, sh.dy, sh.dz,
        mix(0.54, 0.40, s / 2), mix(0.27, 0.17, s / 2), mix(0.11, 0.08, s / 2),
        4, s === 2 ? 15 : 3, s === 1 ? 0.092 : 0.072, sh.flex, pSeed, 0.72);
    }
  };

  // 2C. Pendulous Globose Creamy-Yellow-Green Male Pom-Pom Flower Tassels (kind = 2 — Spring!)
  const emitTreeMalePomPoms = (sh: BeechShootAnchor) => {
    const pSeed = rng();
    for (let h = 0; h < 2; h++) {
      const side = h === 0 ? -1 : 1;
      const hx = sh.x + side * 0.09;
      const hy = sh.y - 0.18 - h * 0.06;
      const hz = sh.z + side * 0.05;
      // Silky drooping stalk
      pushPt((sh.x + hx) * 0.5, (sh.y + hy) * 0.5, (sh.z + hz) * 0.5,
        0, 1, 0, 0.52, 0.62, 0.28, 2, 7, 0.055, clamp(sh.flex + 0.12, 0.2, 1.0), pSeed, 0.2);
      // Globose pom-pom head (4 radiating golden-cream stamen points)
      for (let st = 0; st < 4; st++) {
        const a = (st / 4) * Math.PI * 2 + rng() * 0.5;
        pushPt(hx + Math.cos(a) * 0.055, hy + (st % 2 === 0 ? 0.03 : -0.03), hz + Math.sin(a) * 0.055,
          Math.cos(a), 0.2, Math.sin(a), 0.90, 0.88, 0.46, 2, 8, 0.105, clamp(sh.flex + 0.18, 0.25, 1.0), pSeed, 0.85);
      }
    }
  };

  // 2D. Bristly 4-Valved Beech Mast Cupule + Glossy Mahogany Beechnut (kind = 3 — Summer -> Autumn!)
  const emitTreeBeechMast = (sh: BeechShootAnchor) => {
    const pSeed = rng();
    // Woody bristly cupule shell + glossy mahogany nut peeking out
    pushPt(sh.x, sh.y + 0.06, sh.z, 0, 0.6, 0.8, 0.52, 0.34, 0.16, 3, 15, 0.110, sh.flex, pSeed, 0.30);
    pushPt(sh.x + 0.04, sh.y + 0.12, sh.z + 0.03, 0.3, 0.8, 0.5, 0.64, 0.46, 0.22, 3, 4, 0.095, sh.flex, pSeed, 0.72);
    pushPt(sh.x - 0.03, sh.y + 0.11, sh.z - 0.02, -0.2, 0.9, 0.3, 0.56, 0.25, 0.08, 3, 0, 0.088, sh.flex, pSeed, 0.92);
  };

  // --- 3. Muscular Smooth "Elephant-Foot" Buttress Root Flare (exact 8825.jpg & 8830.jpg!) ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 8 : 6;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const rootLen = g.trunkRadius * rRange(2.4, 3.5);
    const startY = g.trunkRadius * rRange(1.2, 1.8);
    const startR = g.trunkRadius * rRange(0.46, 0.62);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.24, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.34;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.34;
    let ang = baseAng;
    for (let s = 1; s <= 5; s++) {
      const t = s / 5;
      ang += rRange(-0.18, 0.18);
      px += Math.cos(ang) * (rootLen / 5);
      pz += Math.sin(ang) * (rootLen / 5);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.16 * t, z: pz, r: Math.max(0.05, startR * (1.0 - t * 0.84)), flex: 0, v: t * 2.4, fluteAmt: 0 });
    }
    emitBeechWoodSpine(nodes, 0, 0);
  }

  // --- 4. Sturdy Smooth Silvery-Grey Muscular Central Trunk ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 12;
  let tx = 0, ty = -0.18, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.18) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.50 * Math.pow(1.0 - t, 2.5);
    const topTaper = mix(1.0, 0.34, Math.pow(t, 1.18));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.08, g.trunkRadius * flare * topTaper),
      flex: t * 0.04,
      v: ty,
      fluteAmt: g.trunkRadius * 0.30 * Math.pow(1.0 - t, 1.5),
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
  emitBeechWoodSpine(trunkNodes, 0, rootCount);

  // --- 5. Monumental Cathedral-Dome European Beech Skeleton (Sinuous Lower Boughs + Tall Rounded Upper Dome!) ---
  const maxOrder = 3;

  const growBeechLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isLowerSweeping: boolean, embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 7 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.16 : order === 2 ? 0.28 : 0.42), 0, 1);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    // Deeply embedded smooth collar inside parent limb
    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.18, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      // Graceful sinuous Fagus sylvatica cathedral arches (organic S-curve, never straight skewers!):
      const sinCurve = Math.sin(t * Math.PI * 1.4 + boughId * 1.3) * 0.14;
      if (isLowerSweeping) {
        // Gentle graceful arch outward & slightly upward at the tips so lower boughs weave seamlessly into mid-crown!
        const arch = (t < 0.55 ? -0.04 * g.lowerDroopStrength : 0.05);
        cdy += arch + (rng() - 0.5) * 0.08;
      } else {
        cdy += (t < 0.45 ? 0.06 : -0.08) + (rng() - 0.5) * 0.09;
      }
      cdx += sinCurve * (order === 1 ? 0.7 : 1.0) + (rng() - 0.5) * 0.18 + g.windBiasX * 0.04;
      cdz += Math.cos(t * Math.PI * 1.3 + boughId) * 0.12 + (rng() - 0.5) * 0.18 + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.14, 0.88), cdz);

      cx += cdx * segLen;
      cy = Math.max(1.8, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const taperPow = order === 1 ? 1.16 : 1.34;
      const minR = order === 1 ? 0.036 : order === 2 ? 0.015 : 0.008;
      const rCur = Math.max(minR, radius * Math.pow(1.0 - t * 0.66, taperPow));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      // Alternating lateral sprays fanning horizontally outward (plagiotropic beech branching!)
      if (order === 1 && (s === 2 || s === 4 || s === 6)) {
        const side = (s % 4 === 0) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.50 + latX * rRange(0.64, 0.88),
          cdy * 0.36 + rRange(-0.08, 0.18),
          cdz * 0.50 + latZ * rRange(0.64, 0.88)
        );
        growBeechLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.46, 0.62), Math.max(0.028, rCur * rRange(0.50, 0.64)), 2, fCur, isLowerSweeping, rCur * 0.65, boughId);
      } else if (order === 2 && (s === 2 || s === 4)) {
        const side = (s === 2) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.56, 0.82),
          cdy * 0.35 + rRange(-0.12, 0.14),
          cdz * 0.56 + latZ * rRange(0.56, 0.82)
        );
        growBeechLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.42, 0.56), Math.max(0.012, rCur * rRange(0.46, 0.60)), 3, fCur, isLowerSweeping, rCur * 0.52, boughId);
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, isTerminal: s === segs, boughId });
      }
    }

    emitBeechWoodSpine(nodes, order, 0);

    // Graceful fork at outer tip
    if (order < maxOrder) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.42, 0.68) + rRange(-0.10, 0.10);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.68 + rRange(-0.08, 0.18), -0.18, 0.80), rotZ);
        growBeechLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.52, 0.66), Math.max(0.014, radius * 0.42), order + 1, flexEnd, isLowerSweeping, radius * 0.52, boughId);
      }
    }
  };

  // Spawn sweeping lower boughs & ascending cathedral upper boughs around the smooth trunk
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let i = 0; i < g.primaryBoughCount; i++) {
    const frac = i / Math.max(1, g.primaryBoughCount - 1);
    const hFrac = mix(g.crownBreakFrac, 0.90, frac);
    const nPos = hFrac * trunkSteps;
    const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
    const nf = nPos - n0;
    const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

    const az = azBase + i * 2.39996 + rRange(-0.22, 0.22);
    const isLower = frac < 0.34;
    // Smooth continuous cathedral-dome pitch progression (24° lower -> 45° mid -> 64° upper) — ZERO gap between tiers!
    const pitch = mix(0.42, 1.08, Math.pow(frac, 0.88)) + rRange(-0.08, 0.08);
    // Broad-ovate dome envelope: fullest reach in lower-mid crown (frac ~ 0.30..0.55), tapering gracefully to rounded top!
    const domeEnv = 0.74 + 0.34 * Math.sin(Math.pow(clamp(frac, 0.02, 0.98), 0.78) * Math.PI);
    const len = rRange(5.2, 6.4) * g.spreadScale * domeEnv;
    growBeechLimb(bx, by, bz, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.055, bR * rRange(0.48, 0.62)), 1, 0.05, isLower, bR * 0.72, nextBoughId++);
  }

  // Towering cathedral crown leaders + central apex spire closing the rounded-ovate top dome (8826-8827.jpg!)
  const topN = trunkNodes[trunkNodes.length - 1];
  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const pitch = rRange(0.95, 1.24);
    const len = rRange(5.4, 6.8) * g.spreadScale * (i === 0 ? 1.15 : 0.96);
    growBeechLimb(topN.x, topN.y, topN.z, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.055, topN.r * rRange(0.58, 0.74)), 1, 0.07, false, topN.r * 0.72, nextBoughId++);
  }
  {
    const cAz = rRange(0, Math.PI * 2);
    const cPitch = rRange(1.28, 1.44);
    const len = rRange(5.8, 7.2) * g.spreadScale;
    growBeechLimb(topN.x, topN.y, topN.z, Math.cos(cAz) * Math.cos(cPitch), Math.sin(cPitch), Math.sin(cAz) * Math.cos(cPitch),
      len, Math.max(0.05, topN.r * 0.64), 1, 0.07, false, topN.r * 0.72, nextBoughId++);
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
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 0.85, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 7. Populate Lush Layered Horizontal Beech Leaf Fans + Cigar Buds + Pom-Pom Flowers + Beech Mast! ---
  const targetLeafPts = Math.round(
    (g.age === 'sapling' ? 86000 : g.age === 'young' ? 172000 : g.age === 'ancient' ? 285000 : 235000) *
    g.foliageFullness
  );
  // Each horizontal beech fan emits 15 leaf points (5 broad elliptic leaves x 3 pts)
  const fansPerShoot = Math.max(10, Math.min(30, Math.round(targetLeafPts / (sCount * 15))));
  const goldenAng = 2.39996323;

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const bc = Math.max(1, boughCnt[sh.boughId]);
    const bCx = boughSumX[sh.boughId] / bc;
    const bCy = boughSumY[sh.boughId] / bc;
    const bCz = boughSumZ[sh.boughId] / bc;

    for (let f = 0; f < fansPerShoot; f++) {
      const ang = f * goldenAng + rng() * 0.55;
      const distR = rRange(0.05, g.age === 'sapling' ? 0.64 : 1.06);
      const tipFwd = sh.isTerminal ? rRange(-0.08, 0.38) : rRange(-0.18, 0.20);
      // Full billowing 3D cloud scatter around each bough shoot (NO flat horizontal pancake stripes!)
      const ox = sh.x + sh.dx * tipFwd + Math.cos(ang) * distR;
      const oy = sh.y + sh.dy * tipFwd + rRange(-0.56, 0.64);
      const oz = sh.z + sh.dz * tipFwd + Math.sin(ang) * distR;

      const outDx = Math.cos(ang) + (ox - bCx) * 0.28;
      const outDy = (oy - bCy) * 0.22;
      const outDz = Math.sin(ang) + (oz - bCz) * 0.28;

      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1) * 0.52 + (ox - bCx) * 0.48,
        (oy - crownCy) / (maxCrownDist + 0.1) * 0.42 + (oy - bCy) * 0.58 + 0.24,
        (oz - crownCz) / (maxCrownDist + 0.1) * 0.52 + (oz - bCz) * 0.48
      );
      const crownNorm = clamp(Math.hypot(ox - crownCx, (oy - crownCy) * 0.85, oz - crownCz) / (maxCrownDist + 0.45), 0, 1);
      const localOuter = clamp(Math.hypot(ox - bCx, oy - bCy, oz - bCz) / 2.4, 0, 1);
      const heightShade = clamp((oy - g.trunkHeight * g.crownBreakFrac) / (maxY - g.trunkHeight * g.crownBreakFrac + 0.5), 0, 1);
      // Balanced lush cathedral lighting (no dark black bottom vs neon-yellow top!)
      const lightMix = clamp(0.14 + 0.38 * crownNorm + 0.24 * localOuter + 0.22 * heightShade, 0.10, 0.96);
      const fanLen = (g.age === 'sapling' ? 0.54 : 0.78) * rRange(0.78, 1.26);

      const isMarcescentZone = heightShade < 0.58 && rng() < g.marcescentFrac;
      const pSeed = isMarcescentZone
        ? clamp(0.92 + rng() * 0.08, 0.92, 1.0)
        : clamp(lightMix * 0.44 + rng() * 0.46, 0.0, 0.91);

      emitHorizontalBeechFan(ox, oy, oz, outDx, outDy, outDz, cNx, cNy, cNz, fanLen, sh.flex, lightMix, pSeed, rng());
    }

    // A. Long Pointed Cigar-Shaped Copper-Brown Winter Buds at shoot tips!
    if (sh.isTerminal || rng() < 0.45) {
      emitTreeCigarBuds(sh);
    }

    // B. Pendulous Globose Creamy-Yellow-Green Spring Male Pom-Pom Flower Tassels!
    if (sh.isTerminal && rng() < 0.52) {
      emitTreeMalePomPoms(sh);
    }

    // C. Bristly 4-Valved Beech Mast Cupules & Mahogany Beechnuts!
    if (sh.isTerminal && rng() < 0.38) {
      emitTreeBeechMast(sh);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / BEECH_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Dappled Cathedral Meadow Ground & 100% Pure 3D ASCII Beech!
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
  vec3 copperLitter = mix(vec3(0.28, 0.14, 0.05), vec3(0.46, 0.24, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.16, 0.14, 0.09), vec3(0.26, 0.20, 0.12), n1);

  vec3 col = mix(emeraldTurf, copperLitter, aut * 0.78);
  col = mix(col, winterTurf, win * 0.72);

  // Authentic copper-brown beech leaf litter ring around muscular beech roots (8825.jpg & 8830.jpg!)
  float rootMulch = 1.0 - smoothstep(1.2, 4.2, r);
  col = mix(col, vec3(0.18, 0.11, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.74);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  // Deep cool cathedral beech canopy shade
  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.44);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.28 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.38;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.30, uCrownRadius * 1.22 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.54, 0.80, noise2(shRel * 1.40 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.28, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.42) * 0.72 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.55, uCrownRadius * 0.78, r)) * 0.44;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII European Beech Shader ---
const PURE_BEECH_VS = `#version 300 es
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
  vSatin = (kind < 0.5) ? clamp(variant, 0.35, 0.90) : 0.48;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC FAGUS SYLVATICA PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 3.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Iconic Long Cigar-Shaped Copper-Brown Winter/Spring Buds
      float winterVis = smoothstep(0.66, 0.78, uSeason) + (1.0 - smoothstep(0.10, 0.22, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0) * (1.0 + 0.24 * (1.0 - smoothstep(0.04, 0.16, uSeason)));
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // Bristly 4-Valved Beech Mast Cupules & Mahogany Beechnuts (grow Summer -> ripen Autumn -> drop!)
      float grow = smoothstep(0.24 + pSeed * 0.08, 0.44 + pSeed * 0.08, uSeason);
      float ripe = smoothstep(0.52 + pSeed * 0.06, 0.68 + pSeed * 0.06, uSeason);
      float dropElapsed = max(0.0, uSeason - (0.68 + pSeed * 0.12));
      float dropDist = min(0.5 * 860.0 * dropElapsed * dropElapsed + dropElapsed * 150.0, max(0.0, pos.y - 0.06));
      float fade = 1.0 - smoothstep(0.88, 0.96, uSeason);
      sizeScale = grow * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y -= dropDist;
      vec3 greenMast = mix(vec3(0.30, 0.46, 0.16), vec3(0.42, 0.54, 0.20), variant);
      albedo = mix(greenMast, aColor, ripe);
    } else if (kind > 1.5) {
      // Pendulous Globose Creamy-Yellow-Green Spring Male Pom-Pom Tassels (0.04..0.24)
      float bloom = smoothstep(0.03 + pSeed * 0.04, 0.10 + pSeed * 0.04, uSeason);
      float dropT = max(0.0, uSeason - (0.18 + pSeed * 0.05));
      float fade = 1.0 - smoothstep(0.24, 0.30, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y -= dropT * 24.0;
    } else {
      // Layered Horizontal European Beech Leaves:
      //   Spring translucent silky lime -> Summer deep cathedral emerald ->
      //   Autumn iconic FIERY COPPER-ORANGE / BURNISHED GOLD -> gravity fall + Winter MARCESCENCE!
      float budStart = 0.05 + pSeed * 0.08;
      float grow = smoothstep(budStart, budStart + 0.15, uSeason);

      // Marcescent leaves (pSeed >= 0.92) cling dry & copper-tan through Winter (exact 8822.jpg!)
      float marcescent = step(0.92, pSeed);
      float clumpShift = fract(sin(floor(pos.x * 0.60) * 91.7 + floor(pos.z * 0.60) * 213.3) * 43758.5453);
      float detachTime = 0.62 + (1.0 - pSeed) * 0.16 + clumpShift * 0.07;
      float fallElapsed = max(0.0, uSeason - detachTime) * (1.0 - marcescent);
      float fallDist = 0.5 * 500.0 * fallElapsed * fallElapsed + fallElapsed * 130.0;
      float targetGroundY = 0.05 + variant * 0.06;
      float dropAvail = max(0.0, pos.y - targetGroundY);
      float actualDrop = min(fallDist, dropAvail);
      float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
      float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
      float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);
      float decompose = 1.0 - smoothstep(0.90, 0.99, uSeason) * onGround;

      sizeScale = grow * decompose;
      if (sizeScale < 0.04) vDiscard = 1.0;

      if (onGround > 0.5) {
        vec3 drift = vec3(
          sin(pSeed * 24.0) * 1.8 + (0.6 + uWind * 2.8) * dropAvail * 0.30,
          0.0,
          cos(pSeed * 19.0) * 1.8 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 38.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.65 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.30;
          pos.z += cos(spiral) * 0.65 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      // Spring luminous translucent lime-green
      float springTint = 1.0 - smoothstep(0.12, 0.28, uSeason);
      albedo = mix(albedo, vec3(0.32, 0.62, 0.11) * (0.80 + 0.34 * pSeed), springTint * 0.72);

      // Autumn iconic Fagus sylvatica FIERY COPPER-GOLD / RUSSET-BRONZE (8826.jpg & 8831.jpg!)
      float clumpPatch = fract(sin(floor(pos.x * 0.52) * 127.1 + floor(pos.z * 0.52) * 311.7 + floor(pos.y * 0.52) * 74.7) * 43758.5453);
      float autStart = 0.45 + clumpPatch * 0.14 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.15, uSeason);
      vec3 burnishGold  = vec3(0.84, 0.56, 0.08);
      vec3 fieryCopper  = vec3(0.76, 0.32, 0.06);
      vec3 deepRusset   = vec3(0.52, 0.22, 0.07);
      vec3 dryMarcesc   = mix(vec3(0.46, 0.26, 0.10), vec3(0.58, 0.36, 0.14), variant);
      vec3 autCol = mix(burnishGold, fieryCopper, smoothstep(0.10, 0.55, autProg));
      autCol = mix(autCol, deepRusset, smoothstep(0.50, 0.88, autProg + (1.0 - clumpPatch) * 0.20));
      autCol = mix(autCol, dryMarcesc, clamp(smoothstep(0.74, 0.90, uSeason) + onGround * 0.55, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.78 + 0.38 * pSeed), clamp(autProg + onGround * 0.92, 0.0, 1.0) * 0.95);
    }
  }

  // --- 2. WIND SWAY + RAIN WETNESS + SNOW ---
  if (flex > 0.001) {
    float phase = pos.x * 0.48 + pos.z * 0.42 + pos.y * 0.24;
    float gust = sin(uTime * (1.42 + uWind * 1.9) + phase) * 0.64
               + sin(uTime * (2.85 + uWind * 2.5) + phase * 1.85) * 0.36;
    float sway = gust * (0.045 + uWind * 0.36) * flex;
    pos.x += sway;
    pos.z += sway * 0.55;
    pos.y -= abs(sway) * 0.12;
  }

  albedo *= mix(1.0, 0.74, uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. CATHEDRAL LIGHTING + BACKLIT TRANSLUCENT BEECH LEAVES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.34) / 1.34, 0.0, 1.0);
  float sss = (kind > 0.5 && kind < 1.5) ? pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.28 + 0.40 * flex) * max(L.y + 0.2, 0.0) : 0.0;

  vec3 leafHemi = mix(vec3(0.032, 0.056, 0.026), uSkyCol * 0.62, N.y * 0.5 + 0.5) * 0.45;
  vec3 satinBarkHemi = mix(vec3(0.11, 0.11, 0.11), uSkyCol * 0.66 + vec3(0.16), N.y * 0.5 + 0.5) * 0.68;
  vec3 hemi = mix(leafHemi, satinBarkHemi, (kind < 0.5) ? vSatin : 0.0);
  vec3 direct = uSunCol * (ndl * 1.04 + wrapNdl * 0.20);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.50, 0.66, 0.16) * sss * uSunCol;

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

const PURE_BEECH_FS = `#version 300 es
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

    // Solid opaque satin ASCII cells for smooth elephant-skin bark (0), beech mast (3) & cigar buds (4)
    if (vKind < 0.5 || vKind > 2.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = (vKind < 0.5) ? mix(0.42, 0.78, vSatin) : 0.56;
      float fgMult = (vKind < 0.5) ? mix(1.20, 1.12, vSatin) : 1.22;
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      // Crisp ASCII glyph cutouts for layered horizontal beech leaves (1) & male pom-pom flowers (2)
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

export class EuropeanBeechLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BeechLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private beechProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private beechVao: WebGLVertexArrayObject;
  private beechVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private beech: GeneratedPureAsciiBeech;

  private orbitYaw = 0.42;
  private orbitPitch = 0.06;
  private orbitDist = 26.0;
  private orbitTarget: [number, number, number] = [0, 9.6, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BeechLabState = {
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BeechLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for European Beech Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.beechProg = compileProgram(gl, PURE_BEECH_VS, PURE_BEECH_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.beechVao = mkVao();
    this.beechVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.beech = generatePureAsciiEuropeanBeech(this.state.seed, this.state.age);
    this.uploadBeechCloud();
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

  private uploadBeechCloud(): void {
    const gl = this.gl;
    const strideBytes = BEECH_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.beechVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.beechVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.beech.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.beech.pointCount;
    this.state.branchCount = this.beech.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: BeechAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.beech = generatePureAsciiEuropeanBeech(this.state.seed, this.state.age);
    this.uploadBeechCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: BeechAgeStage): void {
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

  public setWeather(w: BeechWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BeechTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BeechAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BeechCamPreset): void {
    this.state.camPreset = preset;
    const h = this.beech.maxY;
    const r = this.beech.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.06;
      this.orbitDist = Math.max(13.5, Math.max(h * 1.44, r * 2.35));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.beech.genome.trunkHeight * 0.56, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.44;
      this.orbitDist = Math.max(5.5, r * 0.86);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.beech.genome.trunkHeight * 0.22, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.2, this.beech.genome.trunkRadius * 6.2);
    } else {
      this.orbitTarget = [0, h * 0.52, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(13.5, r * 2.45);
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
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.beech.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII European Beech Point Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.beechProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.beechProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.beechProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.beechProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.beechProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.beechProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.beechProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.beechProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.beechVao);
    gl.drawArrays(gl.POINTS, 0, this.beech.pointCount);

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
