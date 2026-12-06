// PIXELASCIILL Asset Workshop — Living Botanical Engine #2: Silver Birch (Betula pendula)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on the tree: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque bark/catkins/cones/buds
//     at macro zoom, and crisp ASCII cutouts on lacy doubly-serrated leaves & butterfly samara seeds.
//   - Exact Botany Ported Directly from Silver Birch Botanical Specimen Study (silverBirchBotanyLab.ts):
//       1. Gleaming Chalky Silvery-White Bark (Sapling coppery-bronze -> Mature/Ancient luminous white)
//          with crisp horizontal dark charcoal lenticels, black diamond base fissures (8710.jpg),
//          triangular branch-collar scars, and 3D raggedly torn golden-cinnamon curling papery peels!
//       2. Tall, Slender, Graceful Silhouette (W/H ~ 0.48-0.58, matching 8711-8715.jpg): sinuous white
//          central leader, slender ascending white primary limbs transitioning into delicate whip-thin
//          reddish-brown warty twigs and graceful cascading weeping curtains.
//       3. Sculpted Doubly-Serrated Diamond-Ovate Acuminate Birch Leaves with pale midribs & petioles,
//          paired 3D cylindrical checkered golden-and-brown Spring Male Catkins, 3D cylindrical-ovoid
//          Female Seed Cones (green -> papery brown), pointed reddish-brown Axillary Buds, and
//          wind-dispersed Double-Winged Butterfly Samara Seeds!

export type BirchAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type BirchWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BirchTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BirchCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type BirchAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BirchGenome {
  seed: number;
  age: BirchAgeStage;
  ageYears: number;
  trunkHeight: number;
  trunkRadius: number;
  crownStartFrac: number;
  spreadScale: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  sinuosity: number;
  primaryBranchCount: number;
  droopStrength: number;
  foliageFullness: number;
  baseFissureHeight: number;
  peelAmount: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface BirchLabState {
  seed: number;
  age: BirchAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BirchWeather;
  timePreset: BirchTimePreset;
  camPreset: BirchCamPreset;
  asciiMode: BirchAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig, 1=leaf, 2=male catkin, 3=female cone, 4=bud, 5=samara seed),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BIRCH_ASCII_STRIDE = 15;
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

export function createBirchGenome(seed: number, age: BirchAgeStage): BirchGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.07);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(4, 9)),
      trunkHeight: rRange(7.4, 8.8),
      trunkRadius: rRange(0.085, 0.115),
      crownStartFrac: rRange(0.30, 0.38),
      spreadScale: rRange(0.36, 0.44),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      sinuosity: rRange(0.24, 0.40),
      primaryBranchCount: Math.floor(rRange(14, 18)),
      droopStrength: rRange(0.42, 0.58),
      foliageFullness: rRange(0.90, 1.04),
      baseFissureHeight: rRange(0.15, 0.35),
      peelAmount: rRange(0.08, 0.18),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(15, 28)),
      trunkHeight: rRange(12.8, 14.6),
      trunkRadius: rRange(0.16, 0.21),
      crownStartFrac: rRange(0.28, 0.36),
      spreadScale: rRange(0.56, 0.66),
      trunkLeanX: rRange(-0.04, 0.04),
      trunkLeanZ: rRange(-0.04, 0.04),
      sinuosity: rRange(0.32, 0.48),
      primaryBranchCount: Math.floor(rRange(18, 23)),
      droopStrength: rRange(0.68, 0.85),
      foliageFullness: rRange(0.96, 1.08),
      baseFissureHeight: rRange(0.85, 1.35),
      peelAmount: rRange(0.36, 0.55),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(75, 115)),
      trunkHeight: rRange(18.6, 20.8),
      trunkRadius: rRange(0.34, 0.44),
      crownStartFrac: rRange(0.24, 0.32),
      spreadScale: rRange(0.78, 0.90),
      trunkLeanX: rRange(-0.07, 0.07),
      trunkLeanZ: rRange(-0.07, 0.07),
      sinuosity: rRange(0.55, 0.78),
      primaryBranchCount: Math.floor(rRange(24, 29)),
      droopStrength: rRange(0.95, 1.18),
      foliageFullness: rRange(1.04, 1.18),
      baseFissureHeight: rRange(2.20, 3.10),
      peelAmount: rRange(0.72, 0.96),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  // Default: 'mature' — Tall, slender, graceful Betula pendula (W/H ~ 0.52-0.58 matching 8711-8715.jpg!)
  return {
    seed, age,
    ageYears: Math.round(rRange(38, 62)),
    trunkHeight: rRange(16.2, 18.2),
    trunkRadius: rRange(0.24, 0.31),
    crownStartFrac: rRange(0.25, 0.33),
    spreadScale: rRange(0.66, 0.78),
    trunkLeanX: rRange(-0.05, 0.05),
    trunkLeanZ: rRange(-0.05, 0.05),
    sinuosity: rRange(0.40, 0.58),
    primaryBranchCount: Math.floor(rRange(21, 26)),
    droopStrength: rRange(0.84, 1.05),
    foliageFullness: rRange(1.00, 1.14),
    baseFissureHeight: rRange(1.45, 2.05),
    peelAmount: rRange(0.55, 0.80),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

interface WeepCurtain {
  pts: [number, number, number][];
  flexStart: number;
  flexEnd: number;
  heightFrac: number;
  isLowInspectable: boolean;
}

export interface GeneratedPureAsciiBirch {
  genome: BirchGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiSilverBirch(seed: number, age: BirchAgeStage): GeneratedPureAsciiBirch {
  const g = createBirchGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const curtains: WeepCurtain[] = [];
  const branchShoots: { x: number; y: number; z: number; dx: number; dy: number; dz: number; flex: number; heightFrac: number }[] = [];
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
    r: number; flex: number; v: number;
  }

  // Crisp, thin horizontal dark charcoal lenticels (like 8710.jpg & 8720.jpg — NOT thick black bands!)
  const lenticels: { y: number; ang: number; halfAng: number; halfH: number }[] = [];
  const lentCount = Math.round(g.trunkHeight * 16);
  for (let l = 0; l < lentCount; l++) {
    lenticels.push({
      y: 0.35 + rng() * (g.trunkHeight - 0.7),
      ang: rng() * Math.PI * 2,
      halfAng: 0.08 + rng() * 0.22,
      halfH: 0.011 + rng() * 0.017,
    });
  }

  // ===========================================================================
  // 1. SOLID CHALKY SILVERY-WHITE BARK & DELICATE WARTY CHESTNUT TWIGS
  // ===========================================================================
  const emitBirchWoodSpine = (
    nodes: SpineNode[],
    order: number, // 0=trunk/root, 1=white ascending primary limb, 2=fine chestnut secondary, 3=delicate weeping twig
    isRoot = false
  ) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.058 : order === 1 ? 0.064 : order === 2 ? 0.072 : 0.082;
    const ptSize = order === 0 ? 0.165 : order === 1 ? 0.118 : order === 2 ? 0.068 : 0.036;
    const stepC = order === 0 ? 0.056 : order === 1 ? 0.062 : 0.070;
    const isSapling = g.age === 'sapling';

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s];
      const b = nodes[s + 1];
      const segDx = b.x - a.x;
      const segDy = b.y - a.y;
      const segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.014) continue;
      const [dx, dy, dz] = [segDx / segLen, segDy / segLen, segDz / segLen];
      const { u, v } = tangentFrame(dx, dy, dz);

      const subSteps = Math.max(1, Math.ceil(segLen / stepL));
      for (let k = 0; k < subSteps; k++) {
        const tSeg = k / subSteps;
        const tSpine = (s + tSeg) / (nodes.length - 1);
        const cx = a.x + segDx * tSeg;
        const cy = a.y + segDy * tSeg;
        const cz = a.z + segDz * tSeg;
        const rad = mix(a.r, b.r, tSeg);
        const flex = mix(a.flex, b.flex, tSeg);
        const vCoord = mix(a.v, b.v, tSeg);

        const circ = 2 * Math.PI * Math.max(rad, 0.018);
        const around = order === 3 ? 3 : Math.max(order === 2 ? 5 : 8, Math.min(48, Math.ceil(circ / stepC)));
        const stagger = ((s + k) & 1) * (Math.PI / around);

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + stagger + (rng() - 0.5) * 0.12;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          let localR = rad;
          let r = 0.24, gr = 0.13, bCol = 0.085;
          let glyphId = 1;
          let isWhiteBark = 0.0; // stored in variant > 0.75 so shader preserves bright chalky white!

          // White bark climbs the full central leader AND 72% of ascending primary limbs (exact 8713.jpg!)
          const isWhiteZone = !isRoot && (order === 0 || (order === 1 && tSpine < 0.72 && rad > 0.032));

          if (isRoot) {
            const crag = 0.42 + 0.58 * (Math.sin(ang * 10.0 + vCoord * 3.0) * 0.5 + 0.5);
            localR = rad * (0.94 + 0.10 * crag);
            r = 0.16 * crag; gr = 0.135 * crag; bCol = 0.105 * crag;
            glyphId = crag < 0.65 ? 7 : 1;
          } else if (isWhiteZone) {
            if (isSapling) {
              // Authentic young Silver Birch sapling: smooth coppery-bronze bark with pale horizontal lenticels!
              const isLent = Math.sin(cy * 26.0 + Math.sin(ang * 2.0)) > 0.87;
              const n = 0.90 + rng() * 0.20;
              if (isLent) {
                r = 0.76 * n; gr = 0.62 * n; bCol = 0.46 * n;
                glyphId = 10;
              } else {
                r = 0.44 * n; gr = 0.24 * n; bCol = 0.14 * n;
                glyphId = rng() < 0.5 ? 3 : 1;
              }
            } else {
              // 1. Iconic Black Diamond Fissures strictly hugging the trunk base (exact 8710.jpg!)
              const diamondWave = Math.abs(Math.sin(ang * 4.5 + cy * 3.4)) * Math.abs(Math.sin(ang * 4.5 - cy * 3.4));
              const baseFrac = clamp(1.0 - cy / Math.max(0.35, g.baseFissureHeight), 0, 1);
              const isBaseDiamond = order === 0 && (baseFrac > 0.06) && (diamondWave < baseFrac * 0.62 + 0.06 * Math.sin(ang * 8.0 + cy * 4.0));

              // 2. Dark chevron branch-collar scars spaced naturally along the white trunk (8710.jpg!)
              const scarWave = Math.sin(cy * 1.85 + ang * 1.0) * Math.cos(cy * 3.10 - ang * 2.0);
              const isKnotScar = order === 0 && cy > g.baseFissureHeight * 0.85 && scarWave > 0.92;

              // 3. Crisp, thin horizontal dark lenticel slits!
              let isLenticel = false;
              if (order === 0) {
                for (let l = 0; l < lenticels.length; l++) {
                  const lt = lenticels[l];
                  const dyL = Math.abs(cy - lt.y);
                  if (dyL > lt.halfH) continue;
                  let da = Math.abs(ang - lt.ang);
                  if (da > Math.PI) da = Math.PI * 2 - da;
                  if (da < lt.halfAng) {
                    const taper = 1.0 - da / lt.halfAng;
                    if (dyL < lt.halfH * Math.sqrt(Math.max(0.08, taper))) {
                      isLenticel = true;
                      break;
                    }
                  }
                }
              } else {
                isLenticel = Math.sin(vCoord * 16.0 + Math.cos(ang * 2.0)) > 0.90;
              }

              if (isBaseDiamond || isKnotScar) {
                const crag = 0.34 + 0.66 * (Math.sin(ang * 20.0 + cy * 8.0) * 0.5 + 0.5);
                localR = rad * (0.94 + 0.11 * crag);
                r = 0.14 * crag; gr = 0.12 * crag; bCol = 0.10 * crag;
                glyphId = crag < 0.60 ? 7 : 1;
              } else if (isLenticel) {
                localR = rad * 0.992;
                r = 0.16; gr = 0.135; bCol = 0.11;
                glyphId = 10; // '~' horizontal dark lenticel slit
              } else {
                // LUMINOUS CHALKY SILVERY-WHITE BIRCH BARK (variant = 0.92 flags bright papery backing in FS!)
                const paperBand = 0.95 + Math.sin(cy * 14.0 + Math.sin(ang * 3.0) * 0.9) * 0.04;
                const n = 0.95 + rng() * 0.08;
                r = 0.94 * paperBand * n;
                gr = 0.92 * paperBand * n;
                bCol = 0.88 * paperBand * n;
                glyphId = rng() < 0.45 ? 3 : (rng() < 0.75 ? 6 : 0); // 'M', 'H', '@'
                isWhiteBark = 0.92;
              }
            }
          } else {
            // Delicate reddish-brown warty Betula pendula twigs (8713.jpg & silverBirchBotanyLab.ts!)
            const isWart = rng() < 0.06;
            const n = 0.88 + rng() * 0.24;
            if (isWart) {
              localR = rad * 1.18;
              r = 0.62; gr = 0.56; bCol = 0.42;
              glyphId = 8; // '*' pale resinous birch wart
            } else {
              r = (order === 3 ? 0.36 : 0.29) * n; gr = (order === 3 ? 0.25 : 0.18) * n; bCol = (order === 3 ? 0.14 : 0.11) * n;
              glyphId = order === 3 ? 7 : (Math.abs(dy) < 0.45 ? 10 : 1);
            }
          }

          const px = cx + nx * localR;
          const py = cy + ny * localR;
          const pz = cz + nz * localR;
          pushPt(px, py, pz, nx, ny, nz, r, gr, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), isWhiteBark > 0.5 ? 0.92 : 0.20);
        }
      }
    }
  };

  // ===========================================================================
  // 2. EXACT BOTANICAL ORGAN GENERATORS PORTED DIRECTLY FROM silverBirchBotanyLab.ts!
  // ===========================================================================

  // 2A. Sculpted 3D Doubly-Serrated Diamond-Ovate Acuminate Silver Birch Leaf (with petiole, pale midrib & 3D volume normals!)
  const emitTreeBirchLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    crownNx: number, crownNy: number, crownNz: number,
    leafLen: number,
    flex: number,
    lightMix: number,
    pSeed: number,
    variant: number,
    highDetail: boolean
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const frame = tangentFrame(fx, fy, fz);
    const rx = frame.u[0], ry = frame.u[1], rz = frame.u[2];
    const ux = frame.v[0], uy = frame.v[1], uz = frame.v[2];

    // Blend local blade normal with outward crown-dome normal for rich, sculpted 3D light/shadow volume!
    const [lnx, lny, lnz] = normalize3(
      ux * 0.42 + crownNx * 0.58,
      uy * 0.42 + crownNy * 0.58,
      uz * 0.42 + crownNz * 0.58
    );

    const petLen = leafLen * 0.26;
    pushPt(
      ox + fx * (petLen * 0.5), oy + fy * (petLen * 0.5), oz + fz * (petLen * 0.5),
      lnx, lny, lnz, 0.14, 0.26, 0.06, 1, 7, 0.055, flex * 0.85, pSeed, variant
    );

    const bx = ox + fx * petLen;
    const by = oy + fy * petLen;
    const bz = oz + fz * petLen;

    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];
    const hueVar = rng();
    const isUnderside = lny < -0.18;
    const isWarmTip = lightMix > 0.68 && hueVar > 0.48;

    const rows = highDetail ? 6 : 4;
    for (let ir = 0; ir < rows; ir++) {
      const t = (ir + 0.45) / rows;
      // Authentic Betula pendula diamond-ovate acuminate contour (widest at t=0.26, long sharp acuminate tip!)
      const env = t < 0.26 ? Math.pow(t / 0.26, 0.58) : Math.pow(1.0 - (t - 0.26) / 0.74, 1.38);
      const ser = 0.84 + 0.24 * (1.0 - ((t * 6.5) % 1.0));
      const hw = leafLen * 0.37 * env * ser;
      const arch = Math.sin(t * Math.PI) * leafLen * 0.07;

      const cols = (ir === rows - 1) ? [0] : (highDetail && ir >= 1 && ir <= 3 ? [-1, -0.45, 0, 0.45, 1] : [-1, 0, 1]);
      for (let cIdx = 0; cIdx < cols.length; cIdx++) {
        const sFrac = cols[cIdx];
        const lat = sFrac * hw;
        const isMid = Math.abs(sFrac) < 0.05;
        const isEdge = Math.abs(sFrac) > 0.85;

        const px = bx + fx * (t * leafLen) + rx * lat + ux * arch;
        const py = by + fy * (t * leafLen) + ry * lat + uy * arch;
        const pz = bz + fz * (t * leafLen) + rz * lat + uz * arch;

        // Authentic 4-stop Silver Birch foliage palette (NO flat milky pastel mint!):
        //   1. Deep shaded inner-crown forest emerald-olive: [0.014, 0.068, 0.012]
        //   2. Rich natural mid-birch leaf green:            [0.085, 0.285, 0.036]
        //   3. Warm sunlit olive-gold outer crown tips:      [0.320, 0.460, 0.082]
        //   4. Subtle silvery-sage underside shimmer:        [0.065, 0.175, 0.078]
        const shadeT = clamp(Math.pow(lightMix, 1.28) * (0.76 + 0.34 * t), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isUnderside) {
          lr = mix(0.035, 0.15, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.105, 0.28, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.048, 0.13, shadeT) * (0.88 + hueVar * 0.24);
        } else if (isWarmTip) {
          lr = mix(0.095, 0.34, shadeT) * (0.88 + hueVar * 0.24);
          lg = mix(0.220, 0.48, shadeT) * (0.88 + hueVar * 0.24);
          lb = mix(0.024, 0.082, shadeT) * (0.86 + hueVar * 0.26);
        } else {
          lr = mix(0.014, 0.175, shadeT * shadeT * 0.45 + shadeT * 0.55) * (0.84 + hueVar * 0.30);
          lg = mix(0.068, 0.380, shadeT) * (0.86 + hueVar * 0.26);
          lb = mix(0.012, 0.056, shadeT) * (0.84 + hueVar * 0.28);
        }

        if (isMid && highDetail) {
          lr = mix(lr, 0.32, 0.42);
          lg = mix(lg, 0.48, 0.42);
          lb = mix(lb, 0.12, 0.42);
        }

        const glyphId = isMid
          ? 7 // '|' pale midrib
          : isEdge
            ? edgeGlyphs[(ir + cIdx) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        // Crisp, feathery birch leaf point sizes so individual diamond leaves read cleanly!
        const ptSize = (highDetail ? 0.112 : 0.152) * rRange(0.84, 1.20);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Real 3D Cylindrical Checkered Pendulous Male Catkin (ported from silverBirchBotanyLab.ts!)
  const emitTreeMaleCatkin = (
    ox: number, oy: number, oz: number,
    length: number, radius: number,
    curveX: number, curveZ: number,
    flex: number, pSeed: number
  ) => {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ox + Math.sin(t * Math.PI * 0.85) * curveX;
      const cy = oy - t * length;
      const cz = oz + Math.sin(t * Math.PI * 0.85) * curveZ;
      const rad = radius * (0.48 + 0.58 * Math.pow(Math.sin(clamp(t, 0.03, 0.98) * Math.PI), 0.36));
      for (let j = 0; j < 4; j++) {
        const ang = (j / 4) * Math.PI * 2 + i * 0.72;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const isDarkTip = ((i + j) % 2 === 1);
        const cr = isDarkTip ? 0.24 : 0.82;
        const cg = isDarkTip ? 0.14 : 0.72;
        const cb = isDarkTip ? 0.05 : 0.16;
        pushPt(cx + ca * rad, cy, cz + sa * rad, ca, -0.15, sa, cr, cg, cb, 2, isDarkTip ? 15 : 8, 0.064, flex * (0.4 + 0.6 * t), pSeed, isDarkTip ? 0.15 : 0.85);
      }
    }
  };

  // 2C. Real 3D Cylindrical-Ovoid Female Fruiting Seed Cone (ported from silverBirchBotanyLab.ts!)
  const emitTreeFemaleCone = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number, pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ox + fx * (t * length);
      const cy = oy + fy * (t * length);
      const cz = oz + fz * (t * length);
      const rad = radius * Math.pow(Math.sin(clamp(t, 0.02, 0.98) * Math.PI), 0.28);
      for (let j = 0; j < 5; j++) {
        const ang = (j / 5) * Math.PI * 2 + i * 0.78;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        const bump = (i + j) % 2 === 0 ? 0.92 : 0.72;
        pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, 0.24 * bump, 0.46 * bump, 0.10 * bump, 3, bump > 0.8 ? 15 : 3, 0.044, flex, pSeed, bump);
      }
    }
  };

  // 2D. Real 5-Point Double-Winged Butterfly Samara Seed (golden nutlet + twin translucent wings!)
  const emitTreeSamaraSeed = (ox: number, oy: number, oz: number, pSeed: number) => {
    const v = rng();
    // Central oval golden-brown nutlet
    pushPt(ox, oy, oz, 0, 1, 0, 0.48, 0.29, 0.10, 5, 0, 0.056, 0.95, pSeed, 0.15);
    // Twin rounded papery butterfly wings left & right
    pushPt(ox - 0.055, oy + 0.01, oz, 0, 1, 0, 0.84, 0.86, 0.56, 5, 10, 0.062, 0.95, pSeed, 0.80);
    pushPt(ox + 0.055, oy + 0.01, oz, 0, 1, 0, 0.84, 0.86, 0.56, 5, 10, 0.062, 0.95, pSeed, 0.80);
    pushPt(ox - 0.035, oy - 0.02, oz, 0, 1, 0, 0.80, 0.82, 0.52, 5, 4, 0.054, 0.95, pSeed, v);
    pushPt(ox + 0.035, oy - 0.02, oz, 0, 1, 0, 0.80, 0.82, 0.52, 5, 4, 0.054, 0.95, pSeed, v);
  };

  // 2E. Real Pointed Ovoid Reddish-Brown Axillary Bud
  const emitTreeAxillaryBud = (ox: number, oy: number, oz: number, flex: number) => {
    const pSeed = rng();
    pushPt(ox, oy, oz, 0, 0.6, 0.8, 0.36, 0.18, 0.09, 4, 0, 0.058, flex, pSeed, 0.2);
    pushPt(ox, oy + 0.045, oz, 0, 0.8, 0.6, 0.46, 0.24, 0.11, 4, 15, 0.048, flex, pSeed, 0.8);
  };

  // --- 3. Grounded Dark Charcoal Root Collar ---
  const rootCount = g.age === 'sapling' ? 4 : g.age === 'ancient' ? 7 : 5;
  for (let r = 0; r < rootCount; r++) {
    const ang = (r / rootCount) * Math.PI * 2 + rRange(-0.28, 0.28);
    const rootLen = g.trunkRadius * rRange(1.9, 2.8);
    const startY = g.trunkRadius * rRange(0.95, 1.45);
    const startR = g.trunkRadius * rRange(0.40, 0.54);
    const nodes: SpineNode[] = [{ x: 0, y: startY + 0.15, z: 0, r: startR * 0.9, flex: 0, v: 0 }];
    let px = Math.cos(ang) * g.trunkRadius * 0.3;
    let pz = Math.sin(ang) * g.trunkRadius * 0.3;
    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      px += Math.cos(ang + rRange(-0.15, 0.15)) * (rootLen / 4);
      pz += Math.sin(ang + rRange(-0.15, 0.15)) * (rootLen / 4);
      nodes.push({ x: px, y: startY * Math.pow(1.0 - t, 2.2) - 0.14 * t, z: pz, r: Math.max(0.032, startR * (1.0 - t * 0.82)), flex: 0, v: t * 1.6 });
    }
    emitBirchWoodSpine(nodes, 0, true);
  }

  // --- 4. Tall, Slender, Gleaming White Sinuous Central Trunk ---
  const trunkNodes: SpineNode[] = [];
  const trunkSegs = 24;
  let tx = 0, ty = -0.15, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const segLen = (g.trunkHeight + 0.15) / trunkSegs;
  const sinPhaseX = rRange(0, Math.PI * 2);
  const sinPhaseZ = rRange(0, Math.PI * 2);

  for (let i = 0; i <= trunkSegs; i++) {
    const t = i / trunkSegs;
    const baseFlare = 1.0 + 0.40 * Math.pow(1.0 - t, 3.2);
    const rad = Math.max(0.020, g.trunkRadius * baseFlare * Math.pow(1.0 - t * 0.92, 0.82));
    trunkNodes.push({ x: tx, y: ty, z: tz, r: rad, flex: Math.pow(t, 1.8) * 0.28, v: ty });
    if (i < trunkSegs) {
      tdx += Math.sin(t * 4.8 + sinPhaseX) * 0.032 * g.sinuosity + g.windBiasX * 0.02;
      tdz += Math.cos(t * 4.2 + sinPhaseZ) * 0.032 * g.sinuosity + g.windBiasZ * 0.02;
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.93, tdy), tdz);
      tx += tdx * segLen;
      ty += tdy * segLen;
      tz += tdz * segLen;
    }
  }
  emitBirchWoodSpine(trunkNodes, 0, false);

  // --- 5. REAL 3D RAGGEDLY TORN GOLDEN-CINNAMON CURLING PAPERY BARK PEELS (from silverBirchBotanyLab.ts!) ---
  if (g.age !== 'sapling') {
    const peelCount = Math.round(5 + g.peelAmount * 7);
    for (let pIdx = 0; pIdx < peelCount; pIdx++) {
      const pyFrac = rRange(0.11, 0.48);
      const nodeIdx = Math.min(trunkNodes.length - 1, Math.floor(pyFrac * trunkNodes.length));
      const tn = trunkNodes[nodeIdx];
      const baseAng = (pIdx / peelCount) * Math.PI * 2 + rRange(-0.4, 0.4);
      const curlDir = (pIdx % 2 === 0) ? 1 : -1;
      const peelH = rRange(0.24, 0.42);
      const reach = rRange(0.18, 0.30);
      const tiltY = rRange(-0.14, 0.08);
      const turns = rRange(0.95, 1.30);

      const outX = Math.cos(baseAng), outZ = Math.sin(baseAng);
      const tanX = -outZ * curlDir, tanZ = outX * curlDir;
      const anchorX = tn.x + outX * (tn.r + 0.008);
      const anchorZ = tn.z + outZ * (tn.r + 0.008);

      const uSteps = 18;
      const vSteps = 7;
      for (let iu = 0; iu <= uSteps; iu++) {
        const uf = iu / uSteps;
        const raggedW = peelH * (1.0 - uf * 0.48) * (0.84 + 0.22 * Math.sin(uf * 10.0 + pIdx * 2.1));
        const spAng = uf * Math.PI * 2 * turns;
        const curlR = 0.085 * (1.0 - uf * 0.50);

        for (let iv = 0; iv <= vSteps; iv++) {
          const vf = iv / vSteps;
          if (uf > 0.72 && Math.sin(vf * 14.0 + pIdx * 3.7) > (1.1 - uf)) continue;

          const outDist = uf * reach + Math.sin(spAng) * curlR;
          const tanDist = (1.0 - Math.cos(spAng)) * curlR + (vf - 0.5) * 0.06;
          const px = anchorX + outX * outDist + tanX * tanDist;
          const py = tn.y + (vf - 0.5) * raggedW + uf * tiltY;
          const pz = anchorZ + outZ * outDist + tanZ * tanDist;
          const [nx, ny, nz] = normalize3(outX * Math.cos(spAng) + tanX * Math.sin(spAng), 0.16, outZ * Math.cos(spAng) + tanZ * Math.sin(spAng));

          const hasDash = (Math.sin(py * 38.0 + uf * 5.0) > 0.80 && Math.cos(uf * 22.0) > 0.2);
          let cr: number, cg: number, cb: number, glyphId: number;
          if (hasDash) {
            cr = 0.24; cg = 0.12; cb = 0.05;
            glyphId = 10; // '~'
          } else {
            const warm = 0.90 + rng() * 0.16;
            cr = mix(0.88, 0.80, uf) * warm;
            cg = mix(0.68, 0.46, uf) * warm;
            cb = mix(0.38, 0.17, uf) * warm;
            glyphId = rng() < 0.5 ? 4 : 3;
          }
          // variant = 0.88 so papery golden-cinnamon peels stay bright & luminous!
          pushPt(px, py, pz, nx, ny, nz, cr, cg, cb, 0, glyphId, 0.062, tn.flex + 0.04 * uf, 0.5, 0.88);
        }
      }
    }
  }

  // --- 6. Helper: Spawn a Delicate Whip-Thin Pendulous Weeping Birch Curtain ---
  const spawnWeepingCurtain = (
    sx: number, sy: number, sz: number,
    outDx: number, outDz: number,
    curtainLen: number,
    flexStart: number,
    heightFrac: number,
    isLowInspectable: boolean
  ) => {
    const segs = 6;
    const step = curtainLen / segs;
    const nodes: SpineNode[] = [];
    const pts: [number, number, number][] = [];
    let cx = sx, cy = sy, cz = sz;
    let [dx, dy, dz] = normalize3(outDx * 0.65 + (rng() - 0.5) * 0.32, 0.18, outDz * 0.65 + (rng() - 0.5) * 0.32);

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      nodes.push({ x: cx, y: cy, z: cz, r: mix(0.014, 0.006, t), flex: clamp(flexStart + t * 0.45, 0.3, 1.0), v: t * curtainLen });
      pts.push([cx, cy, cz]);
      if (i < segs) {
        dy = mix(dy, -0.96, 0.44);
        dx = dx * 0.70 + g.windBiasX * 0.14 + (rng() - 0.5) * 0.10;
        dz = dz * 0.70 + g.windBiasZ * 0.14 + (rng() - 0.5) * 0.10;
        [dx, dy, dz] = normalize3(dx, dy, dz);
        cx += dx * step;
        cy = Math.max(1.4, cy + dy * step);
        cz += dz * step;
      }
    }
    emitBirchWoodSpine(nodes, 3, false);
    curtains.push({ pts, flexStart, flexEnd: clamp(flexStart + 0.48, 0.35, 1.0), heightFrac, isLowInspectable });
  };

  // --- 7. Slender Ascending White Primary Limbs -> Delicate Chestnut Secondary Twigs -> Weeping Curtains ---
  const goldenAngle = 2.39996323;
  const azOffset = rRange(0, Math.PI * 2);

  for (let i = 0; i < g.primaryBranchCount; i++) {
    const frac = i / Math.max(1, g.primaryBranchCount - 1);
    const hFrac = mix(g.crownStartFrac, 0.96, frac);
    const nodePos = hFrac * trunkSegs;
    const n0 = Math.min(trunkSegs - 1, Math.floor(nodePos));
    const nf = nodePos - n0;
    const sx = mix(trunkNodes[n0].x, trunkNodes[n0 + 1].x, nf);
    const sy = mix(trunkNodes[n0].y, trunkNodes[n0 + 1].y, nf);
    const sz = mix(trunkNodes[n0].z, trunkNodes[n0 + 1].z, nf);
    const parentR = mix(trunkNodes[n0].r, trunkNodes[n0 + 1].r, nf);
    const parentFlex = mix(trunkNodes[n0].flex, trunkNodes[n0 + 1].flex, nf);

    // Tall, narrow, graceful ovate Silver Birch crown envelope (W/H ~ 0.50-0.58, matching 8711 & 8712.jpg!)
    const crownEnv = Math.sin(Math.pow(clamp(frac, 0.04, 0.98), 0.78) * Math.PI);
    const limbLen = (1.3 + 2.75 * crownEnv) * g.spreadScale * rRange(0.84, 1.16);
    const limbR = Math.max(0.018, parentR * rRange(0.32, 0.46));

    const az = azOffset + i * goldenAngle + rRange(-0.22, 0.22);
    // Ascending graceful birch angle (40° lower -> 68° upper — NOT horizontal octopus arms!)
    const pitch = mix(0.70, 1.18, frac) + rRange(-0.08, 0.08);
    let dx = Math.cos(az) * Math.cos(pitch);
    let dy = Math.sin(pitch);
    let dz = Math.sin(az) * Math.cos(pitch);

    const pSegs = 6;
    const pStep = limbLen / pSegs;
    const pNodes: SpineNode[] = [];
    pNodes.push({ x: sx - dx * parentR * 0.4, y: sy - dy * parentR * 0.4, z: sz - dz * parentR * 0.4, r: limbR * 1.12, flex: parentFlex, v: -0.1 });
    let cx = sx, cy = sy, cz = sz;

    const isLowInspectable = frac < 0.36;

    for (let s = 0; s <= pSegs; s++) {
      const t = s / pSegs;
      const rCur = Math.max(0.012, limbR * Math.pow(1.0 - t * 0.74, 1.05));
      const fCur = clamp(parentFlex + t * 0.28, 0.05, 0.95);
      pNodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: t * limbLen });

      if (s >= 2 && s < pSegs) {
        const subCount = (s >= 4) ? 2 : 1;
        for (let sb = 0; sb < subCount; sb++) {
          const side = (sb === 0 ? 1 : -1) * ((s & 1) === 0 ? 1 : -1);
          const [latX, , latZ] = normalize3(-dz * side, 0, dx * side);
          const [sdx, sdy, sdz] = normalize3(
            dx * 0.58 + latX * rRange(0.46, 0.76),
            dy * 0.42 + rRange(0.02, 0.26),
            dz * 0.58 + latZ * rRange(0.46, 0.76)
          );
          const subLen = limbLen * rRange(0.28, 0.42);
          const subNodes: SpineNode[] = [];
          let bx = cx, by = cy, bz = cz;
          let [bdx, bdy, bdz] = [sdx, sdy, sdz];
          for (let bs = 0; bs <= 3; bs++) {
            const bt = bs / 3;
            subNodes.push({ x: bx, y: by, z: bz, r: mix(rCur * 0.56, 0.010, bt), flex: clamp(fCur + bt * 0.22, 0.1, 1.0), v: bt * subLen });
            if (bs < 3) {
              bdy -= 0.14 * g.droopStrength;
              [bdx, bdy, bdz] = normalize3(bdx, bdy, bdz);
              bx += bdx * (subLen / 3);
              by += bdy * (subLen / 3);
              bz += bdz * (subLen / 3);
            }
          }
          emitBirchWoodSpine(subNodes, 2, false);
          branchShoots.push({ x: cx, y: cy, z: cz, dx: sdx, dy: sdy, dz: sdz, flex: fCur, heightFrac: hFrac });
          branchShoots.push({ x: (cx + bx) * 0.5, y: (cy + by) * 0.5, z: (cz + bz) * 0.5, dx: bdx, dy: bdy, dz: bdz, flex: clamp(fCur + 0.14, 0.15, 1.0), heightFrac: hFrac });

          const cLen = rRange(1.55, 2.85) * g.droopStrength * (0.65 + 0.45 * crownEnv);
          spawnWeepingCurtain(bx, by, bz, bdx, bdz, cLen, clamp(fCur + 0.22, 0.2, 1.0), hFrac, isLowInspectable);
        }
      }

      if (s < pSegs) {
        // Ascending inner bough gently arches over only at its outer tip!
        dy -= (0.06 + t * 0.22) * g.droopStrength;
        dx += (rng() - 0.5) * 0.14;
        dz += (rng() - 0.5) * 0.14;
        [dx, dy, dz] = normalize3(dx, dy, dz);
        cx += dx * pStep;
        cy += dy * pStep;
        cz += dz * pStep;
      }
    }
    emitBirchWoodSpine(pNodes, 1, false);

    const tipCurtains = frac < 0.85 ? 2 : 1;
    for (let tc = 0; tc < tipCurtains; tc++) {
      const cLen = rRange(1.65, 2.85) * g.droopStrength * (0.62 + 0.45 * crownEnv);
      spawnWeepingCurtain(
        cx + (rng() - 0.5) * 0.14, cy, cz + (rng() - 0.5) * 0.14,
        dx + (rng() - 0.5) * 0.35, dz + (rng() - 0.5) * 0.35,
        cLen, clamp(parentFlex + 0.34, 0.3, 1.0), hFrac, isLowInspectable
      );
    }
  }

  // Graceful feathery crown apex sprays
  const topNode = trunkNodes[trunkNodes.length - 1];
  for (let a = 0; a < 5; a++) {
    const ang = (a / 5) * Math.PI * 2 + rng() * 0.5;
    spawnWeepingCurtain(topNode.x, topNode.y, topNode.z, Math.cos(ang), Math.sin(ang), rRange(1.1, 1.75) * g.droopStrength, 0.45, 0.98, false);
  }

  // --- 8. Crown Bounding Center & Radius ---
  let sumX = 0, sumY = 0, sumZ = 0, cCount = 0;
  for (const c of curtains) {
    const mid = c.pts[Math.floor(c.pts.length / 2)];
    sumX += mid[0]; sumY += mid[1]; sumZ += mid[2]; cCount++;
  }
  const crownCx = sumX / Math.max(1, cCount);
  const crownCy = sumY / Math.max(1, cCount);
  const crownCz = sumZ / Math.max(1, cCount);
  let maxCrownDist = 1.0;
  for (const c of curtains) {
    for (const p of c.pts) {
      const d = Math.hypot(p[0] - crownCx, p[2] - crownCz);
      if (d > maxCrownDist) maxCrownDist = d;
    }
  }

  // --- 9. Populate Lush Sculpted Silver Birch Leaves (Weeping Curtains + Interior Crown Sprays) + Catkins + Cones + Samaras + Buds! ---
  const targetLeafPts = Math.round(
    (g.age === 'sapling' ? 92000 : g.age === 'young' ? 185000 : g.age === 'ancient' ? 285000 : 240000) *
    g.foliageFullness
  );
  // 70% of leaves clothe the cascading weeping curtains; 30% fill the lush interior crown along ascending limbs!
  const leavesPerCurtain = Math.max(22, Math.min(48, Math.round((targetLeafPts * 0.70) / (Math.max(1, curtains.length) * 12))));
  const leavesPerBranchShoot = Math.max(10, Math.min(26, Math.round((targetLeafPts * 0.30) / (Math.max(1, branchShoots.length) * 11))));

  for (let ci = 0; ci < curtains.length; ci++) {
    const curt = curtains[ci];
    const pts = curt.pts;
    const highDetail = curt.isLowInspectable;

    for (let li = 0; li < leavesPerCurtain; li++) {
      const along = (li + rng() * 0.75) / leavesPerCurtain;
      const segF = clamp(along, 0, 0.999) * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(segF));
      const f = segF - i0;
      const sx = mix(pts[i0][0], pts[i0 + 1][0], f);
      const sy = mix(pts[i0][1], pts[i0 + 1][1], f);
      const sz = mix(pts[i0][2], pts[i0 + 1][2], f);
      const flex = mix(curt.flexStart, curt.flexEnd, along);

      // Lush leafy veil wrapping tightly around each weeping curtain (like 8714_2.jpg & 8715_2.jpg!)
      const radAng = li * goldenAngle + rng() * 0.6;
      const radDist = rRange(0.03, 0.44);
      const ox = sx + Math.cos(radAng) * radDist;
      const oy = sy + (rng() - 0.5) * 0.18;
      const oz = sz + Math.sin(radAng) * radDist;

      const ldx = Math.cos(radAng) + (ox - crownCx) * 0.14;
      const ldy = rRange(-0.52, 0.30);
      const ldz = Math.sin(radAng) + (oz - crownCz) * 0.14;

      const crownNorm = clamp(Math.hypot(ox - crownCx, oz - crownCz) / (maxCrownDist + 0.35), 0, 1);
      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1),
        (oy - crownCy) / (g.trunkHeight * 0.42) + 0.18,
        (oz - crownCz) / (maxCrownDist + 0.1)
      );
      // Strong exterior-vs-interior self-shadowing: deep shaded cavities inside, sunlit foliage outside!
      const lightMix = clamp(0.06 + 0.54 * crownNorm + 0.34 * curt.heightFrac + (along < 0.35 ? 0.08 : -0.06), 0.04, 1.0);
      const leafLen = (g.age === 'sapling' ? 0.26 : 0.35) * rRange(0.78, 1.28);
      const pSeed = clamp(lightMix * 0.45 + rng() * 0.55, 0, 1);

      emitTreeBirchLeaf(ox, oy, oz, ldx, ldy, ldz, cNx, cNy, cNz, leafLen, flex, lightMix, pSeed, rng(), highDetail);
    }

    // A. Pointed Reddish-Brown Axillary Winter/Spring Buds along the weeping twig (kind = 4)
    for (let bi = 1; bi < pts.length; bi += 2) {
      const bp = pts[bi];
      emitTreeAxillaryBud(bp[0], bp[1], bp[2], mix(curt.flexStart, curt.flexEnd, bi / pts.length));
    }

    // B. Paired 3D Checkered Golden-and-Brown Spring Male Catkins hanging from weeping twig tips (kind = 2)
    if (rng() < 0.52) {
      const tip = pts[pts.length - 1];
      const pSeed = rng();
      emitTreeMaleCatkin(tip[0] - 0.045, tip[1], tip[2] - 0.02, rRange(0.36, 0.52), 0.036, -0.05, 0.03, curt.flexEnd, pSeed);
      emitTreeMaleCatkin(tip[0] + 0.045, tip[1], tip[2] + 0.03, rRange(0.32, 0.46), 0.034,  0.05, 0.04, curt.flexEnd, clamp(pSeed + 0.08, 0, 1));
    }

    // C. 3D Cylindrical-Ovoid Female Seed Cones (kind = 3) & Double-Winged Butterfly Samara Seeds (kind = 5)
    if (rng() < 0.42) {
      const mid = pts[Math.floor(pts.length * 0.55)];
      const pSeed = rng();
      emitTreeFemaleCone(mid[0], mid[1], mid[2], rRange(-0.25, 0.25), 0.85, rRange(-0.25, 0.25), rRange(0.18, 0.24), 0.032, curt.flexEnd * 0.85, pSeed);
      emitTreeSamaraSeed(mid[0] + rRange(-0.08, 0.08), mid[1], mid[2] + rRange(-0.08, 0.08), pSeed);
      emitTreeSamaraSeed(mid[0] + rRange(-0.08, 0.08), mid[1] + 0.08, mid[2] + rRange(-0.08, 0.08), clamp(pSeed + 0.10, 0, 1));
    }
  }

  // Interior crown leafy birch sprays along ascending limbs & secondary forks (fills mid/upper crown like 8711_2.jpg!)
  for (let bi = 0; bi < branchShoots.length; bi++) {
    const bs = branchShoots[bi];
    for (let li = 0; li < leavesPerBranchShoot; li++) {
      const ang = li * goldenAngle + rng() * 0.7;
      const distR = rRange(0.08, 0.72);
      const ox = bs.x + Math.cos(ang) * distR;
      const oy = bs.y + rRange(-0.36, 0.42);
      const oz = bs.z + Math.sin(ang) * distR;

      const ldx = Math.cos(ang) + bs.dx * 0.35;
      const ldy = rRange(-0.35, 0.42);
      const ldz = Math.sin(ang) + bs.dz * 0.35;

      const crownNorm = clamp(Math.hypot(ox - crownCx, oz - crownCz) / (maxCrownDist + 0.35), 0, 1);
      const [cNx, cNy, cNz] = normalize3(
        (ox - crownCx) / (maxCrownDist + 0.1),
        (oy - crownCy) / (g.trunkHeight * 0.42) + 0.15,
        (oz - crownCz) / (maxCrownDist + 0.1)
      );
      // Interior crown sprays sit deeper in shadow so the canopy reads with rich 3D depth!
      const lightMix = clamp(0.03 + 0.44 * crownNorm + 0.30 * bs.heightFrac, 0.02, 0.82);
      const leafLen = (g.age === 'sapling' ? 0.24 : 0.33) * rRange(0.78, 1.24);
      const pSeed = clamp(lightMix * 0.45 + rng() * 0.55, 0, 1);

      emitTreeBirchLeaf(ox, oy, oz, ldx, ldy, ldz, cNx, cNy, cNz, leafLen, bs.flex, lightMix, pSeed, rng(), false);
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / BIRCH_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// Shaders — Atmospheric Pixel-ASCII Sky, Dappled Meadow Ground & 100% Pure 3D ASCII Birch!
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

  vec3 emeraldTurf = mix(vec3(0.055, 0.28, 0.068), vec3(0.20, 0.45, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.22, 0.26, 0.07), vec3(0.42, 0.34, 0.09), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.14, 0.16, 0.10), vec3(0.24, 0.23, 0.16), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.72);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.45, 1.5, r);
  col = mix(col, vec3(0.10, 0.08, 0.05) * (0.75 + 0.5 * fibers), rootMulch * 0.62);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.60);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.30 + vec2(4.2, -1.9)) - 0.5) * uCrownRadius * 0.42;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.25, uCrownRadius * 1.25 + outlineWarp, shDist);
  float sunFlecks = smoothstep(0.48, 0.76, noise2(shRel * 1.45 + vec2(7.1, 3.3)));
  float canopyDensity = mix(1.0, 0.24, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.58) * 0.56 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.32, uCrownRadius * 0.68, r)) * 0.32;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Silver Birch Shader ---
const PURE_BIRCH_VS = `#version 300 es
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
out float vBrightPapery;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vBrightPapery = (kind < 0.5 && variant > 0.75) ? 1.0 : 0.0;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. LIVING SILVER BIRCH ANNUAL PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && (kind < 3.5 || kind > 4.5)) {
      vDiscard = 1.0;
    }

    if (kind > 4.5) {
      // Double-Winged Butterfly Samara Seeds: glide out of ripening cones on the Autumn wind!
      float releaseT = 0.56 + pSeed * 0.16;
      float flight = max(0.0, uSeason - releaseT);
      float vis = step(0.001, flight) * (1.0 - smoothstep(0.84, 0.94, uSeason));
      sizeScale = vis;
      if (sizeScale < 0.05) vDiscard = 1.0;
      float drop = min(flight * 48.0, max(0.0, pos.y - 0.06));
      pos.y -= drop;
      float spin = flight * 44.0 + pSeed * 30.0;
      pos.x += sin(spin) * 1.1 + flight * (8.0 + uWind * 18.0);
      pos.z += cos(spin) * 1.1 + flight * (3.0 + uWind * 7.0);
    } else if (kind > 3.5) {
      // Pointed Reddish-Brown Axillary Winter/Spring Buds
      float winterVis = smoothstep(0.68, 0.80, uSeason) + (1.0 - smoothstep(0.08, 0.20, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // 3D Cylindrical-Ovoid Female Seed Cones: fresh green -> papery tan-brown in Autumn!
      float bud = smoothstep(0.10 + pSeed * 0.06, 0.28 + pSeed * 0.06, uSeason);
      float ripe = smoothstep(0.48 + pSeed * 0.06, 0.64 + pSeed * 0.06, uSeason);
      float shed = 1.0 - smoothstep(0.78 + pSeed * 0.08, 0.88 + pSeed * 0.08, uSeason);
      sizeScale = bud * shed;
      if (sizeScale < 0.05) vDiscard = 1.0;
      vec3 greenCone = vec3(0.22, 0.48, 0.10);
      vec3 brownCone = mix(vec3(0.40, 0.26, 0.12), vec3(0.58, 0.42, 0.22), variant);
      albedo = mix(greenCone, brownCone, ripe);
    } else if (kind > 1.5) {
      // 3D Paired Checkered Male Catkins: hang & sway in Spring (0.02..0.28), then detach under gravity!
      float bud = smoothstep(0.01 + pSeed * 0.04, 0.09 + pSeed * 0.04, uSeason);
      float dropT = max(0.0, uSeason - (0.18 + pSeed * 0.05));
      float fade = 1.0 - smoothstep(0.26, 0.32, uSeason);
      sizeScale = bud * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y -= dropT * 28.0;
    } else {
      // Doubly-Serrated Diamond Birch Leaves: Spring budburst -> Summer emerald -> Golden Autumn -> Gravity fall!
      float budStart = 0.02 + pSeed * 0.08;
      float grow = smoothstep(budStart, budStart + 0.14, uSeason);

      float clumpShift = fract(sin(floor(pos.x * 0.7) * 91.7 + floor(pos.z * 0.7) * 213.3) * 43758.5453);
      float detachTime = 0.54 + (1.0 - pSeed) * 0.18 + clumpShift * 0.08;
      float fallElapsed = max(0.0, uSeason - detachTime);
      float fallDist = 0.5 * 500.0 * fallElapsed * fallElapsed + fallElapsed * 130.0;
      float targetGroundY = 0.05 + variant * 0.06;
      float dropAvail = max(0.0, pos.y - targetGroundY);
      float actualDrop = min(fallDist, dropAvail);
      float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
      float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
      float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);
      float decompose = 1.0 - smoothstep(0.88, 0.98, uSeason) * onGround;

      sizeScale = grow * decompose;
      if (sizeScale < 0.04) vDiscard = 1.0;

      if (onGround > 0.5) {
        vec3 drift = vec3(
          sin(pSeed * 24.0) * 1.9 + (0.7 + uWind * 3.0) * dropAvail * 0.34,
          0.0,
          cos(pSeed * 19.0) * 1.9 + uWind * 1.2 * dropAvail * 0.24
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 42.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.72 * sin(airFrac * 3.14159) + (0.7 + uWind * 3.0) * actualDrop * 0.34;
          pos.z += cos(spiral) * 0.72 * sin(airFrac * 3.14159) + uWind * 1.2 * actualDrop * 0.24;
        }
      }

      float springTint = 1.0 - smoothstep(0.10, 0.26, uSeason);
      albedo = mix(albedo, vec3(0.28, 0.58, 0.09) * (0.80 + 0.34 * pSeed), springTint * 0.65);

      float clumpPatch = fract(sin(floor(pos.x * 0.55) * 127.1 + floor(pos.z * 0.55) * 311.7 + floor(pos.y * 0.55) * 74.7) * 43758.5453);
      float autStart = 0.44 + clumpPatch * 0.14 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.15, uSeason);
      vec3 lemonGold  = vec3(0.88, 0.76, 0.10);
      vec3 brightGold = vec3(0.95, 0.70, 0.08);
      vec3 warmAmber  = vec3(0.72, 0.44, 0.08);
      vec3 autCol = mix(lemonGold, brightGold, smoothstep(0.10, 0.60, autProg));
      autCol = mix(autCol, warmAmber, clamp(smoothstep(0.72, 0.88, uSeason) + onGround * 0.55, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.78 + 0.36 * pSeed), clamp(autProg + onGround * 0.92, 0.0, 1.0) * 0.96);
    }
  }

  // --- 2. FLUID WEEPING-CURTAIN WIND SWAY + RAIN WETNESS + SNOW ---
  if (flex > 0.001) {
    float phase = pos.x * 0.52 + pos.z * 0.44 + pos.y * 0.28;
    float gust = sin(uTime * (1.55 + uWind * 2.0) + phase) * 0.62
               + sin(uTime * (3.10 + uWind * 2.6) + phase * 1.8) * 0.38;
    float sway = gust * (0.06 + uWind * 0.46) * flex;
    pos.x += sway;
    pos.z += sway * 0.58;
    pos.y -= abs(sway) * 0.12;
  }

  albedo *= mix(1.0, 0.80, uWet * 0.42);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.92, 0.96, 1.00), snowCoat * 0.86);

  // --- 3. LUMINOUS DIRECTIONAL LIGHTING (Preserves Gleaming Chalky White Bark on All Sides!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.42) / 1.42, 0.0, 1.0);
  float sss = (kind > 0.5 && kind < 1.5) ? pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.26 + 0.38 * flex) * max(L.y + 0.2, 0.0) : 0.0;

  // Keep strong bright diffuse sky fill STRICTLY on chalky white bark (vBrightPapery);
  // give leaves crisp, rich natural botanical shadow contrast (deep shaded cavities vs sunlit emerald tips!)
  vec3 leafHemi = mix(vec3(0.035, 0.060, 0.028), uSkyCol * 0.62, N.y * 0.5 + 0.5) * 0.44;
  vec3 whiteHemi = mix(vec3(0.16, 0.19, 0.18), uSkyCol * 0.92 + vec3(0.30), N.y * 0.5 + 0.5) * 0.92;
  vec3 hemi = mix(leafHemi, whiteHemi, vBrightPapery);
  vec3 direct = uSunCol * (ndl * 1.05 + wrapNdl * 0.18);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.52, 0.68, 0.14) * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.45);
  float maxPx = (kind < 0.5) ? 68.0 : 34.0;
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

// 100% Pure 3D ASCII Fragment Shader:
// - Chalky white bark & golden peels use BRIGHT papery cell backing (vColor * 0.78) so white bark stays gleaming WHITE!
// - Dark fissures, twigs, catkins, cones & buds use solid dark-recessed cell backing (vColor * 0.40) -> zero see-through on zoom!
// - Lacy diamond birch leaves & butterfly samara wings keep crisp ASCII cutouts so blue sky filters through!
const PURE_BIRCH_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vBrightPapery;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || (vKind > 1.5 && vKind < 4.5)) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = (vKind > 2.5 && vKind < 3.5) ? 0.68 : mix(0.40, 0.78, vBrightPapery);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * 1.18 + vec3(0.02), vec3(1.0));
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

export class SilverBirchLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BirchLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private birchProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private birchVao: WebGLVertexArrayObject;
  private birchVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private birch: GeneratedPureAsciiBirch;

  private orbitYaw = 0.42;
  private orbitPitch = 0.06;
  private orbitDist = 23.0;
  private orbitTarget: [number, number, number] = [0, 8.2, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BirchLabState = {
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BirchLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Silver Birch Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.birchProg = compileProgram(gl, PURE_BIRCH_VS, PURE_BIRCH_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.birchVao = mkVao();
    this.birchVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.birch = generatePureAsciiSilverBirch(this.state.seed, this.state.age);
    this.uploadBirchCloud();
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

  private uploadBirchCloud(): void {
    const gl = this.gl;
    const strideBytes = BIRCH_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.birchVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.birchVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.birch.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.birch.pointCount;
    this.state.branchCount = this.birch.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: BirchAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.birch = generatePureAsciiSilverBirch(this.state.seed, this.state.age);
    this.uploadBirchCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: BirchAgeStage): void {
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

  public setWeather(w: BirchWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BirchTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BirchAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BirchCamPreset): void {
    this.state.camPreset = preset;
    const h = this.birch.maxY;
    const r = this.birch.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.48, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.05;
      this.orbitDist = Math.max(12.0, h * 1.44);
    } else if (preset === 'under') {
      this.orbitTarget = [0, h * 0.46, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.58;
      this.orbitDist = Math.max(4.6, r * 0.92);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, Math.max(1.4, this.birch.genome.baseFissureHeight * 1.15), 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(2.4, this.birch.genome.trunkRadius * 9.5);
    } else {
      this.orbitTarget = [0, h * 0.55, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.28;
      this.orbitDist = Math.max(12.0, h * 1.15);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.6, 56.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.6, 56.0);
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
      this.state.weather === 'breeze' ? 0.36 :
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
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.birch.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII Silver Birch Point Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.birchProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.birchProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.birchProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.birchProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.birchProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.birchProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.birchProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.birchProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.birchVao);
    gl.drawArrays(gl.POINTS, 0, this.birch.pointCount);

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
