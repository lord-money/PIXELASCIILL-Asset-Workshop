// PIXELASCIILL Asset Workshop — Living Botanical Engine #6: Black Alder (Alnus glutinosa)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque bark/cones/buds
//     at macro zoom, and crisp ASCII cutouts on deep-green obovate alder leaves & pendulous catkins.
//   - Authentic Alnus glutinosa Architecture & Living Nature Lifecycle:
//       * Conical-Pyramidal Riverside Spire (Sapling/Young/Mature, W/H ~ 0.68-0.88) -> Gnarled
//         Picturesque Veteran (Ancient, W/H ~ 0.96-1.15): Strong straight central dark trunk running
//         up into a pointed-rounded apex, sending out tiered horizontal-to-ascending branches with
//         gently arching tips and genuine sky windows between tiers (8940, 8943, 8947.jpg).
//       * Dark Charcoal-Brown Cracked Blocky Bark: Deep blackish-umber fissures against smoky dark
//         charcoal plates, sheltered riverside lower moss pads, pale lichen flecks & axial micro-jitter.
//       * Complete Living Organs & Real Phenology:
//           1. Stalked club-shaped purplish-brown winter buds on bare lenticelled twigs (kind=4).
//           2. Long pendulous yellow-green & reddish-scaled early-Spring male catkins hanging in
//              tassels before leaf-out (kind=2).
//           3. Glossy dark-emerald obovate notched-apex leaf sprays (kind=1): Spring bright green ->
//              Summer rich deep glossy alder green -> late Autumn olive-green & bronzed-ochre
//              (nitrogen-fixing Alnus drops leaves late while still mostly olive-green!) -> leaf fall!
//           4. Persistent woody pinecone-like alder cones (kind=3): fresh green in Summer -> dark
//              charcoal-umber woody strobiles persisting all through bare Winter (8944, 8946.jpg!).

export type AlderAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type AlderWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type AlderTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type AlderCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type AlderAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface AlderGenome {
  seed: number;
  age: AlderAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownBreakFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  tierBoughCount: number;
  upperLeaderCount: number;
  gnarlStrength: number;
  foliageFullness: number;
  lichenDensity: number;
  coneAbundance: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface AlderLabState {
  seed: number;
  age: AlderAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: AlderWeather;
  timePreset: AlderTimePreset;
  camPreset: AlderCamPreset;
  asciiMode: AlderAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig, 1=alder leaf, 2=spring catkin, 3=alder cone, 4=stalked bud),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ALDER_ASCII_STRIDE = 15;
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

export function createAlderGenome(seed: number, age: AlderAgeStage): AlderGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.08);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(5, 10)),
      trunkHeight: rRange(5.8, 6.8),
      trunkRadius: rRange(0.08, 0.11),
      crownBreakFrac: rRange(0.24, 0.32),
      spreadScale: rRange(0.42, 0.50),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      tierBoughCount: 11,
      upperLeaderCount: 2,
      gnarlStrength: 0.14,
      foliageFullness: rRange(0.94, 1.06),
      lichenDensity: rRange(0.14, 0.26),
      coneAbundance: rRange(0.42, 0.56),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(14, 26)),
      trunkHeight: rRange(9.4, 10.8),
      trunkRadius: rRange(0.16, 0.22),
      crownBreakFrac: rRange(0.22, 0.30),
      spreadScale: rRange(0.66, 0.76),
      trunkLeanX: rRange(-0.05, 0.05),
      trunkLeanZ: rRange(-0.05, 0.05),
      tierBoughCount: 14,
      upperLeaderCount: 2,
      gnarlStrength: 0.20,
      foliageFullness: rRange(0.98, 1.10),
      lichenDensity: rRange(0.26, 0.44),
      coneAbundance: rRange(0.56, 0.70),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    // Gnarled highland/riverside veteran Black Alder (matching 8942.jpg & 8945.jpg!)
    return {
      seed, age,
      ageYears: Math.round(rRange(70, 120)),
      trunkHeight: rRange(11.5, 13.2),
      trunkRadius: rRange(0.46, 0.58),
      crownBreakFrac: rRange(0.26, 0.34),
      spreadScale: rRange(0.98, 1.12),
      trunkLeanX: rRange(-0.10, 0.10),
      trunkLeanZ: rRange(-0.10, 0.10),
      tierBoughCount: 15,
      upperLeaderCount: 3,
      gnarlStrength: 0.58,
      foliageFullness: rRange(1.00, 1.12),
      lichenDensity: rRange(0.56, 0.80),
      coneAbundance: rRange(0.68, 0.82),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  // Default: 'mature' — Tall conical-ovate tiered riverside Black Alder (8940, 8941, 8943, 8947.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(35, 65)),
    trunkHeight: rRange(12.2, 13.8),
    trunkRadius: rRange(0.28, 0.36),
    crownBreakFrac: rRange(0.22, 0.30),
    spreadScale: rRange(0.82, 0.94),
    trunkLeanX: rRange(-0.06, 0.06),
    trunkLeanZ: rRange(-0.06, 0.06),
    tierBoughCount: 16,
    upperLeaderCount: 2,
    gnarlStrength: 0.30,
    foliageFullness: rRange(1.02, 1.14),
    lichenDensity: rRange(0.38, 0.60),
    coneAbundance: rRange(0.64, 0.78),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface AlderShootAnchor {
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

export interface GeneratedPureAsciiAlder {
  genome: AlderGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiBlackAlder(seed: number, age: AlderAgeStage): GeneratedPureAsciiAlder {
  const g = createAlderGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const shoots: AlderShootAnchor[] = [];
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

  // Sheltered lower riverside moss pads & pale crustose lichen flecks on dark alder trunk
  const mossPads: { y: number; ang: number; radY: number; radA: number }[] = [];
  for (let m = 0; m < 12; m++) {
    mossPads.push({
      y: 0.16 + rng() * Math.min(2.6, g.trunkHeight * 0.28),
      ang: rng() * Math.PI * 2,
      radY: 0.14 + rng() * 0.26,
      radA: 0.16 + rng() * 0.28,
    });
  }
  const lichenPads: { y: number; ang: number; radY: number; radA: number }[] = [];
  const lichenCount = Math.round((16 + g.lichenDensity * 34) * (g.trunkHeight / 10.0));
  for (let l = 0; l < lichenCount; l++) {
    lichenPads.push({
      y: 0.50 + rng() * Math.max(1.0, g.trunkHeight - 1.0),
      ang: rng() * Math.PI * 2,
      radY: 0.10 + rng() * 0.20,
      radA: 0.14 + rng() * 0.26,
    });
  }

  // ===========================================================================
  // 1. DARK CHARCOAL-BROWN CRACKED BLOCKY BLACK ALDER BARK (with axial micro-jitter!)
  // ===========================================================================
  const emitAlderWoodSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.044 : order === 1 ? 0.052 : order === 2 ? 0.062 : 0.072;
    const ptSize = order === 0 ? 0.118 : order === 1 ? 0.098 : order === 2 ? 0.060 : 0.036;
    const stepC = order === 0 ? 0.044 : order === 1 ? 0.052 : order === 2 ? 0.062 : 0.072;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.09 : order === 2 ? 0.24 : 0.44;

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
          let r = 0.24, gr = 0.21, bCol = 0.18;
          let glyphId = 3;
          let satinFlag = 0.64;

          if (order <= 1) {
            if (fluteCount > 0 && fluteAmt > 0.001) {
              const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + Math.sin(jv * 0.5) * 0.4 + (g.seed & 0xff) * 0.25)), 1.6);
              localR += flute * fluteAmt;
            }

            // Cracked blocky dark charcoal-brown Black Alder bark (exact match to blackAlderBotanyLab.ts!)
            const w1 = Math.sin(jv * 1.9 + ang * 2.0) * 0.68 + Math.cos(jv * 3.3 - ang * 3.0) * 0.38;
            const vCrack = Math.abs(Math.sin(ang * 6.5 + w1)) * 0.72 + Math.abs(Math.cos(ang * 12.0 - w1 * 1.2)) * 0.28;
            const pIdx = Math.floor((ang * 6.5 + w1) / Math.PI);
            const hCrack = Math.abs(Math.sin(jv * 3.2 + pIdx * 2.1 + Math.sin(ang * 4.0 + jv) * 0.70));
            const plateRelief = clamp(Math.min(vCrack, hCrack * 1.25) / 0.34, 0, 1);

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

            let isLichen = false;
            if (!isMoss && plateRelief > 0.48) {
              if (order === 0) {
                for (let l = 0; l < lichenPads.length; l++) {
                  const lp = lichenPads[l];
                  const dyL = (jy - lp.y) / lp.radY;
                  if (Math.abs(dyL) > 1.2) continue;
                  let da = Math.abs(ang - lp.ang);
                  if (da > Math.PI) da = Math.PI * 2 - da;
                  const dxL = da / lp.radA;
                  if (dxL * dxL + dyL * dyL < 0.80 + 0.25 * Math.sin(ang * 9.0 - jy * 8.0)) { isLichen = true; break; }
                }
              } else {
                isLichen = Math.sin(jv * 3.0 + ang * 3.0) > 0.86 && rng() < g.lichenDensity * 0.34;
              }
            }

            const n = 0.90 + rng() * 0.16;
            if (isMoss) {
              localR *= 1.004;
              r = 0.10 * n; gr = 0.28 * n; bCol = 0.06 * n;
              glyphId = rng() < 0.5 ? 4 : 3;
              satinFlag = 0.58;
            } else if (isLichen) {
              localR *= 1.003;
              r = 0.62 * n; gr = 0.68 * n; bCol = 0.60 * n;
              glyphId = 4;
              satinFlag = 0.80;
            } else {
              localR *= (0.96 + 0.05 * plateRelief);
              r = mix(0.055, 0.28, plateRelief) * n;
              gr = mix(0.046, 0.25, plateRelief) * n;
              bCol = mix(0.042, 0.21, plateRelief) * n;
              glyphId = plateRelief < 0.36 ? 7 : (plateRelief < 0.68 ? 1 : 3);
              satinFlag = mix(0.36, 0.70, plateRelief);
            }
          } else {
            // Dark purplish-brown lenticelled outer alder twigs
            const isLent = rng() < 0.05;
            const n = 0.90 + rng() * 0.16;
            if (isLent) {
              r = 0.70; gr = 0.54; bCol = 0.34;
              glyphId = 10;
            } else {
              r = (order === 3 ? 0.28 : 0.31) * n;
              gr = (order === 3 ? 0.22 : 0.25) * n;
              bCol = (order === 3 ? 0.17 : 0.20) * n;
              glyphId = Math.abs(dy) < 0.45 ? 10 : 3;
            }
            satinFlag = 0.72;
          }

          pushPt(jx + nx * localR, jy + ny * localR, jz + nz * localR,
            nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT APPROVED BOTANICAL ORGANS (blackAlderBotanyLab.ts)
  // ===========================================================================

  // 2A. Volumetric 3D Obovate Black Alder Leaf Rosette Spray (4 broad rounded dark emerald leaves)
  const emitAlderLeafSpray = (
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
    const roll = rRange(-0.56, 0.56);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const rx = frame.u[0] * cr + frame.v[0] * sr;
    const ry = frame.u[1] * cr + frame.v[1] * sr;
    const rz = frame.u[2] * cr + frame.v[2] * sr;
    const ux = -frame.u[0] * sr + frame.v[0] * cr;
    const uy = -frame.u[1] * sr + frame.v[1] * cr;
    const uz = -frame.u[2] * sr + frame.v[2] * cr;

    // Local per-spray normal biased upward toward sky (prevents harsh 50/50 split lighting!)
    const [lnx, lny, lnz] = normalize3(
      ux * 0.45 + cloudNx * 0.35 + (rng() - 0.5) * 0.30,
      Math.max(0.20, uy * 0.45 + cloudNy * 0.35 + 0.34),
      uz * 0.45 + cloudNz * 0.35 + (rng() - 0.5) * 0.30
    );

    const hueVar = rng();
    const isLightBack = rng() < 0.16;
    const isSunTip = lightMix > 0.64 && hueVar > 0.46;
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    const offsets: [number, number, number][] = [
      [0.24, -1.0, 0.60],
      [0.48,  1.0, 0.64],
      [0.74, -1.0, 0.58],
      [1.00,  0.0, 0.60],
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

        const shadeT = clamp(Math.pow(lightMix, 1.15) * (0.76 + 0.24 * alongF + 0.10 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isLightBack) {
          lr = mix(0.08, 0.22, shadeT) * (0.88 + hueVar * 0.22);
          lg = mix(0.16, 0.38, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.04, 0.12, shadeT) * (0.88 + hueVar * 0.22);
        } else if (isSunTip) {
          lr = mix(0.048, 0.18, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.155, 0.39, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.036, 0.095, shadeT) * (0.86 + hueVar * 0.24);
        } else {
          // Iconic deep glossy forest-emerald Black Alder foliage (8940, 8941, 8947.jpg!)
          lr = mix(0.016, 0.095, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.072, 0.305, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.024, 0.088, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = (m === 2)
          ? edgeGlyphs[Math.floor(rng() * edgeGlyphs.length)]
          : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];
        const ptSize = (m === 1 ? 0.148 : 0.122) * rRange(0.84, 1.20);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Iconic Stalked Purplish-Brown Winter Buds (kind = 4)
  const emitTreeStalkedBuds = (sh: AlderShootAnchor) => {
    const pSeed = rng();
    pushPt(sh.x + sh.dx * 0.05, sh.y + sh.dy * 0.05, sh.z + sh.dz * 0.05,
      sh.dx, sh.dy, sh.dz, 0.44, 0.20, 0.28, 4, 3, 0.076, sh.flex, pSeed, 0.78);
    pushPt(sh.x + sh.dx * 0.10, sh.y + sh.dy * 0.10, sh.z + sh.dz * 0.10,
      sh.dx, sh.dy, sh.dz, 0.54, 0.36, 0.46, 4, 4, 0.068, sh.flex, pSeed, 0.82);
  };

  // 2C. Pendulous Early-Spring Yellow-Green & Red-Scaled Male Catkin Tassels (kind = 2 — Early Spring!)
  const emitTreeAlderCatkins = (sh: AlderShootAnchor) => {
    const pSeed = rng();
    const nCatkins = rng() < 0.55 ? 3 : 2;
    for (let c = 0; c < nCatkins; c++) {
      const ang = (c / nCatkins) * Math.PI * 2 + rng() * 0.7;
      const cx0 = sh.x + sh.dx * 0.12 + Math.cos(ang) * 0.08;
      const cy0 = sh.y + sh.dy * 0.10;
      const cz0 = sh.z + sh.dz * 0.12 + Math.sin(ang) * 0.08;
      const len = rRange(0.28, 0.44);
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const isScale = (k % 2 === 1);
        pushPt(cx0, cy0 - t * len, cz0, Math.cos(ang) * 0.4, 0.5, Math.sin(ang) * 0.4,
          isScale ? 0.54 : 0.88, isScale ? 0.20 : 0.84, isScale ? 0.14 : 0.18,
          2, isScale ? 4 : 8, 0.088, clamp(sh.flex + 0.16 + t * 0.14, 0.2, 1.0), pSeed, 0.84);
      }
    }
  };

  // 2D. Persistent Woody Pinecone-Like Black Alder Cone Cluster (kind = 3 — Green Summer -> Dark Charcoal Winter!)
  const emitTreeAlderCones = (sh: AlderShootAnchor) => {
    const pSeed = rng();
    const baseCx = sh.x + sh.dx * 0.10;
    const baseCy = sh.y + sh.dy * 0.08 - 0.10;
    const baseCz = sh.z + sh.dz * 0.10;
    const nCones = rng() < 0.60 ? 3 : 2;
    for (let c = 0; c < nCones; c++) {
      const ang = (c / nCones) * Math.PI * 2 + rng() * 0.8;
      const cx = baseCx + Math.cos(ang) * 0.10;
      const cy = baseCy - c * 0.035;
      const cz = baseCz + Math.sin(ang) * 0.10;
      // 7 spherical-ovoid woody scale points per alder cone so cones read clearly even on bare winter twigs (8944, 8946.jpg!)
      for (let k = 0; k < 7; k++) {
        const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 7));
        const th = k * 2.39996;
        const sx = Math.sin(phi) * Math.cos(th);
        const sy = Math.cos(phi);
        const sz = Math.sin(phi) * Math.sin(th);
        const [nx, ny, nz] = normalize3(sx, sy + 0.35, sz);
        pushPt(cx + sx * 0.052, cy + sy * 0.068, cz + sz * 0.052,
          nx, ny, nz, 0.28, 0.20, 0.14, 3, 3, 0.084,
          clamp(sh.flex + 0.12, 0.2, 1.0), pSeed, 0.78);
      }
    }
  };

  // --- 3. Grounded Riverside Fluted Root Buttresses ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 7 : 5;
  for (let r = 0; r < rootCount; r++) {
    const baseAng = (r / rootCount) * Math.PI * 2 + rRange(-0.26, 0.26);
    const rootLen = g.trunkRadius * rRange(2.4, 3.6);
    const startY = g.trunkRadius * rRange(1.0, 1.5);
    const startR = g.trunkRadius * rRange(0.44, 0.58);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.14, z: 0, r: startR * 0.90, flex: 0, v: 0, fluteAmt: 0 }];
    let px = Math.cos(baseAng) * g.trunkRadius * 0.32;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.32;
    let ang = baseAng;
    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      ang += rRange(-0.20, 0.20);
      px += Math.cos(ang) * (rootLen / 4);
      pz += Math.sin(ang) * (rootLen / 4);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.12 * t, z: pz, r: Math.max(0.036, startR * (1.0 - t * 0.84)), flex: 0, v: t * 1.8, fluteAmt: 0 });
    }
    emitAlderWoodSpine(nodes, 0, 0);
  }

  // --- 4. Strong Straight Monopodial Central Black Alder Trunk (running high into conical apex!) ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 16;
  let tx = 0, ty = -0.14, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.trunkHeight + 0.14) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.44 * Math.pow(1.0 - t, 2.6);
    // Monopodial taper all the way to a slender leader tip at the crown peak (8940, 8943, 8944.jpg!)
    const topTaper = mix(1.0, 0.14, Math.pow(t, 1.05));
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: Math.max(0.032, g.trunkRadius * flare * topTaper),
      flex: t * 0.14,
      v: ty,
      fluteAmt: g.trunkRadius * 0.24 * Math.pow(1.0 - t, 1.6),
    });
    if (i < trunkSteps) {
      const wiggle = g.age === 'ancient' ? 0.055 : 0.025;
      tdx += rRange(-wiggle, wiggle);
      tdz += rRange(-wiggle, wiggle);
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.90, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitAlderWoodSpine(trunkNodes, 0, rootCount);

  // --- 5. Tiered Conical-Pyramidal (Young/Mature) / Gnarled Veteran (Ancient) Skeleton ---
  const maxOrder = 3;

  const growAlderLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isLowerTier: boolean, embedDist: number, boughId: number
  ) => {
    const segs = order === 1 ? 6 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.16 : order === 2 ? 0.28 : 0.44), 0, 1);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.15, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const gn = g.gnarlStrength;
      const sinCurve = Math.sin(t * Math.PI * 1.6 + boughId * 1.7) * (0.14 + 0.18 * gn);
      const cosCurve = Math.cos(t * Math.PI * 1.5 + boughId * 1.1) * (0.12 + 0.16 * gn);
      if (isLowerTier) {
        // Lower alder tiers reach horizontally outward with a gentle upward lift at the sunlit tips (8940, 8943.jpg!)
        cdy += (t < 0.55 ? -0.05 : 0.06) + (rng() - 0.5) * (0.08 + 0.08 * gn);
      } else {
        cdy += (t < 0.45 ? 0.04 : -0.07) + (rng() - 0.5) * (0.09 + 0.08 * gn);
      }
      cdx += sinCurve * (order === 1 ? 0.85 : 1.10) + (rng() - 0.5) * (0.16 + 0.16 * gn) + g.windBiasX * 0.04;
      cdz += cosCurve * (order === 1 ? 0.85 : 1.10) + (rng() - 0.5) * (0.16 + 0.16 * gn) + g.windBiasZ * 0.04;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.24, 0.88), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.age === 'sapling' ? 1.25 : 1.85, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const taperPow = order === 1 ? 1.18 : 1.34;
      const minR = order === 1 ? 0.022 : order === 2 ? 0.011 : 0.006;
      const rCur = Math.max(minR, radius * Math.pow(1.0 - t * 0.68, taperPow));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      if (order === 1 && (s === 2 || s === 4 || s === 5)) {
        const side = (s % 2 === 0) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.52 + latX * rRange(0.58, 0.84),
          cdy * 0.42 + rRange(-0.04, 0.22),
          cdz * 0.52 + latZ * rRange(0.58, 0.84)
        );
        growAlderLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.46, 0.62), Math.max(0.016, rCur * rRange(0.48, 0.62)), 2, fCur, isLowerTier, rCur * 0.65, boughId);
      } else if (order === 2 && (s === 2 || s === 4)) {
        const side = (s === 2) ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * side, 0, cdx * side);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.52, 0.80),
          cdy * 0.40 + rRange(-0.08, 0.18),
          cdz * 0.56 + latZ * rRange(0.52, 0.80)
        );
        growAlderLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.42, 0.56), Math.max(0.009, rCur * rRange(0.46, 0.60)), 3, fCur, isLowerTier, rCur * 0.52, boughId);
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur, isTerminal: s === segs, boughId });
      }
    }

    emitAlderWoodSpine(nodes, order, 0);

    if (order < maxOrder) {
      for (const side of [-1, 1]) {
        const spreadAng = side * rRange(0.42, 0.68) + rRange(-0.10, 0.10);
        const ca = Math.cos(spreadAng), sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.72 + rRange(-0.06, 0.22), -0.18, 0.84), rotZ);
        growAlderLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.50, 0.64), Math.max(0.010, radius * 0.42), order + 1, flexEnd, isLowerTier, radius * 0.52, boughId);
      }
    }
  };

  // Spawn conical-pyramidal tiered primary boughs along the tall central trunk (8940, 8943, 8944, 8947.jpg!)
  const azBase = rRange(0, Math.PI * 2);
  let nextBoughId = 0;
  for (let i = 0; i < g.tierBoughCount; i++) {
    const frac = i / Math.max(1, g.tierBoughCount - 1);
    const hFrac = mix(g.crownBreakFrac, 0.94, frac);
    const nPos = hFrac * trunkSteps;
    const n0 = Math.min(trunkSteps - 1, Math.floor(nPos));
    const nf = nPos - n0;
    const bx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const by = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const bz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const bR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);

    const az = azBase + i * 2.39996 + rRange(-0.24, 0.24);
    const isLower = frac < 0.45;
    // Lower boughs spread nearly horizontal (14°-28°), upper tiers ascend smoothly (38°-66°) into conical spire!
    const pitch = mix(0.24, 1.08, Math.pow(frac, 1.05)) + rRange(-0.08, 0.08);
    // Conical-pyramidal envelope: widest near lower-middle (frac ~ 0.15-0.35), tapering gracefully to the pointed apex!
    const coneEnv = g.age === 'ancient'
      ? (0.72 + 0.34 * Math.sin(Math.pow(clamp(frac, 0.04, 0.96), 0.72) * Math.PI))
      : mix(1.08, 0.30, Math.pow(frac, 0.92)) * rRange(0.86, 1.14);
    const len = rRange(3.2, 4.1) * g.spreadScale * coneEnv;
    growAlderLimb(bx, by, bz, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.026, bR * rRange(0.46, 0.64)), 1, 0.05 + frac * 0.10, isLower, bR * 0.72, nextBoughId++);
  }

  // Slender apical leader crown closing the pointed-rounded Black Alder spire top!
  const topN = trunkNodes[trunkNodes.length - 1];
  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + (i / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.30, 0.30);
    const pitch = rRange(1.04, 1.32);
    const len = rRange(1.8, 2.5) * g.spreadScale * (i === 0 ? 1.14 : 0.92);
    growAlderLimb(topN.x, topN.y, topN.z, Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch),
      len, Math.max(0.024, topN.r * 0.72), 1, 0.14, false, topN.r * 0.72, nextBoughId++);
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
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 0.72, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 7. Populate Deep-Emerald Obovate Leaf Sprays + Spring Catkins + Persistent Woody Cones + Stalked Buds ---
  const targetLeafPts = Math.round(
    (g.age === 'sapling' ? 74000 : g.age === 'young' ? 148000 : g.age === 'ancient' ? 245000 : 198000) *
    g.foliageFullness
  );
  const spraysPerShoot = Math.max(6, Math.min(22, Math.round(targetLeafPts / (sCount * 12))));
  const goldenAng = 2.39996323;

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const bc = Math.max(1, boughCnt[sh.boughId]);
    const bCx = boughSumX[sh.boughId] / bc;
    const bCy = boughSumY[sh.boughId] / bc;
    const bCz = boughSumZ[sh.boughId] / bc;

    for (let f = 0; f < spraysPerShoot; f++) {
      const ang = f * goldenAng + rng() * 0.55;
      const distR = rRange(0.04, g.age === 'sapling' ? 0.38 : 0.66);
      const tipFwd = sh.isTerminal ? rRange(-0.04, 0.34) : rRange(-0.14, 0.16);
      const ox = sh.x + sh.dx * tipFwd + Math.cos(ang) * distR;
      const oy = sh.y + sh.dy * tipFwd + rRange(-0.36, 0.42);
      const oz = sh.z + sh.dz * tipFwd + Math.sin(ang) * distR;

      const outDx = Math.cos(ang) + (ox - bCx) * 0.28;
      const outDy = (oy - bCy) * 0.20;
      const outDz = Math.sin(ang) + (oz - bCz) * 0.28;

      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1) * 0.44 + (ox - bCx) * 0.56,
        (oy - crownCy) / (maxCrownDist + 0.1) * 0.40 + (oy - bCy) * 0.60 + 0.28,
        (oz - crownCz) / (maxCrownDist + 0.1) * 0.44 + (oz - bCz) * 0.56
      );
      const crownNorm = clamp(Math.hypot(ox - crownCx, (oy - crownCy) * 0.72, oz - crownCz) / (maxCrownDist + 0.45), 0, 1);
      const localOuter = clamp(Math.hypot(ox - bCx, oy - bCy, oz - bCz) / 1.7, 0, 1);
      const heightShade = clamp((oy - g.trunkHeight * g.crownBreakFrac) / (maxY - g.trunkHeight * g.crownBreakFrac + 0.5), 0, 1);
      const lightMix = clamp(0.16 + 0.36 * crownNorm + 0.24 * localOuter + 0.22 * heightShade, 0.12, 0.96);
      const sprayLen = (g.age === 'sapling' ? 0.38 : 0.54) * rRange(0.78, 1.24);
      const pSeed = clamp(lightMix * 0.46 + rng() * 0.54, 0, 1);

      emitAlderLeafSpray(ox, oy, oz, outDx, outDy, outDz, cNx, cNy, cNz, sprayLen, sh.flex, lightMix, pSeed, rng());
    }

    if (sh.isTerminal || rng() < 0.42) {
      emitTreeStalkedBuds(sh);
    }
    if (sh.isTerminal && rng() < g.coneAbundance * 0.92) {
      emitTreeAlderCatkins(sh);
    }
    if (sh.isTerminal && rng() < g.coneAbundance) {
      emitTreeAlderCones(sh);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / ALDER_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sky, Dappled Meadow Ground & 100% Pure 3D ASCII Black Alder!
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

  vec3 emeraldTurf = mix(vec3(0.055, 0.28, 0.068), vec3(0.19, 0.44, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.18, 0.24, 0.06), vec3(0.36, 0.28, 0.08), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.15, 0.16, 0.10), vec3(0.25, 0.22, 0.15), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.70);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.70, 2.3, r);
  col = mix(col, vec3(0.12, 0.09, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.62);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.46);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.32 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.42;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.26, uCrownRadius * 1.24 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.46, 0.78, noise2(shRel * 1.55 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.24, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.50) * 0.66 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.40, uCrownRadius * 0.70, r)) * 0.38;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Black Alder Shader ---
const PURE_ALDER_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.40, 0.84) : 0.48;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC ALNUS GLUTINOSA PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 2.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Stalked Purplish-Brown Winter Buds
      float winterVis = smoothstep(0.70, 0.82, uSeason) + (1.0 - smoothstep(0.08, 0.20, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // Persistent Woody Pinecone-Like Black Alder Cones:
      // Present year-round! Fresh green in Summer (0.24..0.58) -> dark charcoal-umber woody cones all Autumn & Winter!
      float greenCone = smoothstep(0.22 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason) * (1.0 - smoothstep(0.50 + pSeed * 0.05, 0.64 + pSeed * 0.05, uSeason));
      vec3 youngGreen = vec3(0.24, 0.46, 0.12);
      albedo = mix(aColor, youngGreen, greenCone * 0.88);
    } else if (kind > 1.5) {
      // Pendulous Early-Spring Male Catkins (0.00..0.22 — bloom before leaves expand, also visible late Winter!)
      float earlySpring = 1.0 - smoothstep(0.16 + pSeed * 0.04, 0.24 + pSeed * 0.04, uSeason);
      float lateWinter  = smoothstep(0.84 + pSeed * 0.05, 0.94 + pSeed * 0.04, uSeason);
      sizeScale = clamp(earlySpring + lateWinter * 0.72, 0.0, 1.0);
      if (sizeScale < 0.05) vDiscard = 1.0;
      // Tight purplish-brown in late Winter -> bright yellow-green pollen tassels in early Spring!
      albedo = mix(albedo, vec3(0.36, 0.18, 0.18), lateWinter * 0.82);
    } else {
      // Broadly Obovate Notched-Apex Black Alder Leaves:
      // Emerge after catkins -> deep glossy forest-emerald Summer ->
      // Nitrogen-fixing Alnus drops leaves LATE in Autumn while still mostly dark olive-green & bronzed-ochre!
      float budStart = 0.08 + pSeed * 0.08;
      float grow = smoothstep(budStart, budStart + 0.14, uSeason);

      float clumpShift = fract(sin(floor(pos.x * 0.70) * 91.7 + floor(pos.z * 0.70) * 213.3) * 43758.5453);
      float detachTime = 0.68 + (1.0 - pSeed) * 0.14 + clumpShift * 0.06;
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
          sin(pSeed * 24.0) * 1.5 + (0.6 + uWind * 2.8) * dropAvail * 0.28,
          0.0,
          cos(pSeed * 19.0) * 1.5 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 40.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.60 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.28;
          pos.z += cos(spiral) * 0.60 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      float springTint = 1.0 - smoothstep(0.14, 0.28, uSeason);
      albedo = mix(albedo, vec3(0.18, 0.52, 0.10) * (0.84 + 0.28 * pSeed), springTint * 0.56);

      // Authentic Black Alder Autumn: muted olive-green, bronzed-ochre & dark russet (NOT bright maple red!)
      float clumpPatch = fract(sin(floor(pos.x * 0.62) * 127.1 + floor(pos.z * 0.62) * 311.7 + floor(pos.y * 0.62) * 74.7) * 43758.5453);
      float autStart = 0.50 + clumpPatch * 0.14 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.16, uSeason);
      vec3 deepOlive   = vec3(0.16, 0.30, 0.08);
      vec3 bronzeOchre = vec3(0.48, 0.36, 0.09);
      vec3 dryUmber    = vec3(0.28, 0.18, 0.09);
      vec3 autCol = mix(deepOlive, bronzeOchre, smoothstep(0.15, 0.68, autProg + clumpPatch * 0.22));
      autCol = mix(autCol, dryUmber, clamp(smoothstep(0.76, 0.90, uSeason) + onGround * 0.62, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.84 + 0.30 * pSeed), clamp(autProg + onGround * 0.90, 0.0, 1.0) * 0.82);
    }
  }

  // --- 2. BREEZE SWAY + RAIN WETNESS + SNOW ---
  if (flex > 0.001) {
    float phase = pos.x * 0.55 + pos.z * 0.48 + pos.y * 0.26;
    float gust = sin(uTime * (1.46 + uWind * 1.9) + phase) * 0.64
               + sin(uTime * (2.92 + uWind * 2.5) + phase * 1.85) * 0.36;
    float sway = gust * (0.044 + uWind * 0.36) * flex;
    pos.x += sway;
    pos.z += sway * 0.56;
    pos.y -= abs(sway) * 0.12;
  }

  albedo *= mix(1.0, 0.76, uWet * 0.48);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. SOFT FILTERED SUNLIGHT + TRANSLUCENT BOUNCE (ZERO 50/50 SEAM!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.60) / 1.60, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float sss = isLeaf * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.26 + 0.34 * flex) + (1.0 - ndl) * 0.16) * max(L.y + 0.22, 0.0);

  vec3 leafHemi = mix(vec3(0.055, 0.105, 0.042), uSkyCol * 0.66 + vec3(0.08, 0.12, 0.05), N.y * 0.5 + 0.5) * 0.60;
  vec3 barkHemi = mix(vec3(0.13, 0.12, 0.12), uSkyCol * 0.62 + vec3(0.15), N.y * 0.5 + 0.5) * 0.68;
  vec3 hemi = mix(leafHemi, barkHemi, (kind < 0.5) ? 0.78 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.96 + wrapNdl * 0.22, ndl * 0.64 + wrapNdl * 0.38, isLeaf);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.44, 0.62, 0.18) * sss * uSunCol;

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

const PURE_ALDER_FS = `#version 300 es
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

export class BlackAlderLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AlderLabState) => void;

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

  private tree: GeneratedPureAsciiAlder;

  private orbitYaw = 0.42;
  private orbitPitch = 0.06;
  private orbitDist = 20.5;
  private orbitTarget: [number, number, number] = [0, 7.2, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: AlderLabState = {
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AlderLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Black Alder Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.treeProg = compileProgram(gl, PURE_ALDER_VS, PURE_ALDER_FS);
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
    this.tree = generatePureAsciiBlackAlder(this.state.seed, this.state.age);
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
    const strideBytes = ALDER_ASCII_STRIDE * 4;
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

  public regenerate(newSeed?: number, newAge?: AlderAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.tree = generatePureAsciiBlackAlder(this.state.seed, this.state.age);
    this.uploadTreeCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: AlderAgeStage): void {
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

  public setWeather(w: AlderWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: AlderTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: AlderAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: AlderCamPreset): void {
    this.state.camPreset = preset;
    const h = this.tree.maxY;
    const r = this.tree.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.06;
      this.orbitDist = Math.max(9.5, Math.max(h * 1.44, r * 2.45));
    } else if (preset === 'under') {
      this.orbitTarget = [0, h * 0.34, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.36;
      this.orbitDist = Math.max(3.6, r * 0.85);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, Math.min(2.4, h * 0.20), 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(2.0, this.tree.genome.trunkRadius * 6.8);
    } else {
      this.orbitTarget = [0, h * 0.52, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(9.5, r * 2.55);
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

    // 3. 100% Pure 3D ASCII Black Alder Point Cloud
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
