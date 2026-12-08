// PIXELASCIILL Asset Workshop — 4. Wildflowers, Forbs & Broadleaf Meadow Herbs — 4. Broadleaf Ground Herbs
// Broad-Leaved Dock (Rumex obtusifolius), Ribwort Plantain (Plantago lanceolata), Wild Sorrel (Rumex acetosa),
// Stinging Nettle (Urtica dioica) & Wild Garlic / Ramsons (Allium ursinum)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Ground-Herb Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on soil/leaves/midribs/stems/spikes/tassels/umbels:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), richly sculpted 2D parametric broad leaf blades with crisp pale midribs,
//     parallel ribs, serrated margins & waxy specular sheen (breaking up fine grass uniformity!),
//     unbroken 14-to-22 segment stems, and unified seasonal phenology!
//   - Five Iconic Broadleaf Ground-Herb Species (matching reference photos 9390-9399.jpg):
//       * Broad-Leaved Dock (Rumex obtusifolius): Wide rosette of huge paddle/heart-shaped rumpled
//         emerald leaves (0.22–0.36 m) with bold pale-cream midribs & wavy edges, sending up tall
//         rusty-mahogany tiered seed panicle spires (0.55–0.96 m — 9390, 9391.jpg).
//       * Ribwort Plantain (Plantago lanceolata): Ground-hugging rosette of narrow lance-shaped dark
//         emerald leaves etched with bold pale parallel longitudinal ribs, plus slender upright stalks
//         (0.24–0.46 m) crowned with dark umber cylindrical spikes ringed by a delicate halo of
//         protruding creamy-white stamens (9392, 9393.jpg).
//       * Wild Sorrel (Rumex acetosa): Loose tufts of fresh apple-green arrow-shaped (hastate) leaves
//         with unmistakable backward-pointing basal lobes & slender reddish-bronze panicles (9394.jpg).
//       * Stinging Nettle (Urtica dioica): Dense upright rich-hollow clusters (0.45–0.92 m) with
//         decussate (90° alternating) opposite pairs of deeply serrated, pointed heart-based emerald
//         leaves & subtle hanging pale-green flower tassels (9395, 9398.jpg).
//       * Wild Garlic / Ramsons (Allium ursinum): Lush shaded woodland carpets of broad, glossy, smooth
//         lance-elliptic emerald leaves erupting in Spring into starry 6-petal pure-white spherical
//         umbel clusters on slender stalks (0.24–0.44 m — 9396, 9397, 9398, 9399.jpg).
//   - 4 Distinct Ecological Ground-Herb Forms (+ Cleanly Spaced All 4 Herbs Showcase):
//       1. Herb Verge (Default): Meadow-margin & hollow edge uniting Dock, Plantain, Sorrel, Nettle & Wild Garlic.
//       2. Dock & Plantain: Bold paddle-leafed Dock rosettes with rusty spires, ribbed Plantain & arrow-leafed Sorrel.
//       3. Nettle Hollow: Dense upright serrated Stinging Nettle stand in a rich damp woodland hollow.
//       4. Wild Garlic Carpet: Lush glossy shaded Ramsons carpet bursting with starry white spring umbels.

export type BroadleafHerbView = 'all' | 'verge' | 'dock' | 'nettle' | 'garlic';
export type BroadleafHerbWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BroadleafHerbTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BroadleafHerbCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type BroadleafHerbAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BroadleafHerbLabState {
  seed: number;
  view: BroadleafHerbView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BroadleafHerbWeather;
  timePreset: BroadleafHerbTimePreset;
  camPreset: BroadleafHerbCamPreset;
  asciiMode: BroadleafHerbAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  clumpCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = Broad-Leaved Dock, Ribwort Plantain & Wild Sorrel broad veined rosette leaves
//                              (variant >= 0.72 marks pale midrib/parallel rib veins!)
//                          1 = unbroken slender herb stalks, nettle square stems & sparse background grass blades
//                          2 = Stinging Nettle deeply serrated decussate dark-emerald leaf pairs & pale green tassels
//                          3 = Wild Garlic / Ramsons glossy broad lance-elliptic emerald shade leaves (waxy sheen!)
//                          4 = Wild Garlic starry 6-petal pure-white spring umbel clusters
//                          5 = Broad-Leaved Dock rusty-mahogany tiered seed spires (variant >= 0.45) &
//                              Wild Sorrel airy reddish-bronze flowering panicles (variant < 0.45)
//                          6 = Ribwort Plantain dark umber cylindrical spikes (variant < 0.45) &
//                              delicate protruding creamy-white stamen rings (variant >= 0.45)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BROADLEAF_HERBS_STRIDE = 15;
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

function hash3(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz),     n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz), n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1), n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1), n111 = hash3(ix + 1, iy + 1, iz + 1);
  return mix(
    mix(mix(n000, n100, ux), mix(n010, n110, ux), uy),
    mix(mix(n001, n101, ux), mix(n011, n111, ux), uy),
    uz
  );
}

function fbm3(x: number, y: number, z: number): number {
  return vnoise3(x, y, z) * 0.56
       + vnoise3(x * 2.07 + 11.3, y * 2.07 - 5.1, z * 2.07 + 7.7) * 0.29
       + vnoise3(x * 4.31 - 3.7, y * 4.31 + 9.2, z * 4.31 - 13.4) * 0.15;
}

export interface GeneratedBroadleafHerbCloud {
  data: Float32Array;
  pointCount: number;
  clumpCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateBroadleafGroundHerbs(seed: number, view: BroadleafHerbView): GeneratedBroadleafHerbCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let clumpCount = 0;

  // Plush tactile broad leaves solo (~115k-140k pts), buttery mobile 60 FPS in All 4 Herbs (~135k pts)
  const dens = view === 'all' ? 0.27 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Multi-lobed organic ground-herb drift mask
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.22 * Math.sin(ang * 2.0 + cx * 0.7) + 0.16 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.90 + 3.1, 0.2, wz * 0.90 - 2.7) - 0.5) * 0.48 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.30) / 0.74), 0, 1);
  };

  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.1 + 2.1, 0.3, wz * 1.1 - 1.7) - 0.32) * 0.022;
    return h * ef;
  };

  // Sparse low accent grass wisps so broadleaf rosettes remain the unmistakable visual stars!
  const emitSparseAccentGrass = (cx: number, cz: number, rad: number, bladeBudget: number) => {
    const nBlades = Math.round(bladeBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.18;
      const wz = cz + Math.sin(a) * rad * rf * 1.18;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.03 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const az = rng() * Math.PI * 2;
      const lx = Math.cos(az), lz = Math.sin(az);
      const bH = rRange(0.10, 0.24) * mix(0.40, 1.05, ef);
      const arch = bH * rRange(0.55, 1.05);
      const hue = rng();
      const pSeed = rng();
      const segs = 10;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.12) / segs;
        const sh = mix(0.24, 1.10, Math.pow(t, 0.74));
        pushPt(wx + lx * (Math.pow(t, 1.45) * arch), gy + 0.002 + Math.sin(t * Math.PI * 0.62) * bH,
          wz + lz * (Math.pow(t, 1.45) * arch),
          lx * 0.24, 0.94, lz * 0.24,
          mix(0.02, 0.15, t) * (0.86 + hue * 0.22) * sh,
          mix(0.08, 0.36, t) * (0.88 + hue * 0.22) * sh,
          mix(0.015, 0.04, t) * sh,
          1, (k === segs - 1 ? 15 : 12), mix(0.011, 0.0055, t), Math.pow(t, 1.38) * 0.58, pSeed, hue);
      }
    }
  };

  // ===========================================================================
  // 1. FIVE SCULPTED BROADLEAF GROUND HERB SPECIES (matching photos 9390-9399.jpg!)
  // ===========================================================================

  // 1A. BROAD-LEAVED DOCK (Rumex obtusifolius — 9390, 9391.jpg!)
  //     Wide rosette of 10-12 HUGE broad paddle/heart-shaped rumpled emerald leaves (0.20-0.36 m long,
  //     0.10-0.17 m wide) with bold pale-cream central midribs & wavy edges, plus 1-2 tall upright
  //     branching rusty-mahogany tiered seed panicle spires (0.55-0.96 m)!
  const emitBroadLeavedDock = (wx: number, gy: number, wz: number, hScale: number, hasSeedSpire: boolean) => {
    clumpCount++;
    const pSeed = rng();
    const hue = rng();
    const nLeaves = Math.floor(rRange(9, 13));
    const baseAz = rng() * Math.PI * 2;

    // 1. Sculpted 2D Parametric Paddle/Heart-Shaped Rumpled Dock Leaves (exact 9390.jpg!)
    for (let l = 0; l < nLeaves; l++) {
      const isInner = (l < 4);
      const la = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.24, 0.24);
      const ca = Math.cos(la), sa = Math.sin(la);
      const sideX = -sa, sideZ = ca;
      const petioleLen = rRange(0.045, 0.095) * hScale;
      const bladeLen = (isInner ? rRange(0.15, 0.23) : rRange(0.22, 0.35)) * hScale;
      const maxHalfW = bladeLen * rRange(0.26, 0.34); // Wide unmistakable Dock paddle!
      const pitchLift = isInner ? rRange(0.14, 0.24) : rRange(0.06, 0.14);
      const leafHue = rng();

      // Sturdy grooved petiole stalk from crown to heart-shaped blade base
      const b0x = wx + ca * petioleLen, b0y = gy + 0.015 + pitchLift * 0.42, b0z = wz + sa * petioleLen;
      for (let pk = 0; pk < 5; pk++) {
        const pt = pk / 4;
        pushPt(mix(wx, b0x, pt), mix(gy + 0.008, b0y, pt), mix(wz, b0z, pt),
          ca * 0.2, 0.96, sa * 0.2, 0.14, 0.34, 0.05, 1, 7, 0.011 * hScale, pt * 0.16, pSeed, hue);
      }

      // 11 longitudinal x 7 transverse sculpted leaf surface points (solid velvety rumpled paddle with bold pale midrib!)
      const nU = 11;
      const nV = 7;
      for (let iu = 0; iu < nU; iu++) {
        const u = iu / (nU - 1);
        // Classic Broad-Leaved Dock silhouette: rounded heart-lobed base -> broad belly -> blunt rounded paddle tip!
        const wEnv = Math.sin(Math.pow(u, 0.62) * Math.PI) * (u < 0.18 ? (0.72 + (u / 0.18) * 0.28) : 1.0);
        const archY = Math.sin(u * Math.PI * 0.72) * pitchLift - u * u * (isInner ? 0.03 : 0.08);
        const fwdDist = u * bladeLen;

        for (let iv = 0; iv < nV; iv++) {
          const v = (iv / (nV - 1)) * 2.0 - 1.0; // -1..+1 across leaf width
          const absV = Math.abs(v);
          const lat = v * maxHalfW * wEnv;
          // Subtle natural rumpled waves along blade margin & gentle V-trough cross-section (9390.jpg!)
          const rumple = Math.sin(u * 14.0 + iv * 1.4 + l * 2.3) * 0.006 * absV;
          const vTrough = absV * absV * 0.016;
          const px = b0x + ca * fwdDist + sideX * lat;
          const py = Math.max(gy + 0.008, b0y + archY + vTrough + rumple);
          const pz = b0z + sa * fwdDist + sideZ * lat;

          const [nx, ny, nz] = normalize3(
            ca * (u - 0.35) * 0.42 + sideX * (-v * 0.32),
            0.92,
            sa * (u - 0.35) * 0.42 + sideZ * (-v * 0.32)
          );

          const isMidrib = (iv === 3 && u < 0.88);
          const isSideVein = (!isMidrib && (iu % 3 === 1) && absV < 0.72);
          const sh = mix(0.68, 1.12, Math.pow(u, 0.55)) * mix(0.86, 1.06, absV);

          let r: number, g: number, b: number;
          if (isMidrib) {
            // Signature pale cream-chartreuse raised central Dock midrib (exact 9390.jpg!)
            r = 0.48 * sh; g = 0.64 * sh; b = 0.22 * sh;
          } else if (isSideVein) {
            r = 0.18 * sh; g = 0.46 * sh; b = 0.09 * sh;
          } else {
            // Rich lush rumpled broad Dock emerald green
            r = mix(0.045, 0.125, leafHue) * sh;
            g = mix(0.26, 0.42, leafHue) * sh;
            b = mix(0.032, 0.068, leafHue) * sh;
          }
          pushPt(px, py, pz, nx, ny, nz, r, g, b,
            0, isMidrib ? 7 : 3, (0.017 + 0.008 * wEnv) * hScale,
            u * (isInner ? 0.26 : 0.18), pSeed, isMidrib ? 0.84 : 0.35);
        }
      }
    }

    // 2. Tall Upright Rusty-Mahogany Tiered Dock Seed Panicle Spires (exact 9391.jpg!)
    if (hasSeedSpire) {
      const nSpires = rng() < 0.55 ? 2 : 1;
      const golden = 2.39996323;
      for (let sp = 0; sp < nSpires; sp++) {
        const spH = rRange(0.56, 0.96) * hScale;
        const sa = baseAz + sp * 2.5 + rng() * 0.6;
        const leanX = Math.cos(sa) * rRange(0.03, 0.10);
        const leanZ = Math.sin(sa) * rRange(0.03, 0.10);
        const segs = 20;

        // Sturdy reddish-green grooved upright Dock flower stalk
        for (let k = 0; k < segs; k++) {
          const t = (k + 0.10) / segs;
          const px = wx + leanX * Math.pow(t, 1.35);
          const py = gy + 0.004 + t * spH;
          const pz = wz + leanZ * Math.pow(t, 1.35);
          pushPt(px, py, pz, 0.15, 0.96, 0.15,
            mix(0.22, 0.34, t), mix(0.24, 0.14, t), mix(0.06, 0.05, t),
            1, 7, mix(0.015, 0.0075, t), Math.pow(t, 1.40) * 0.68, pSeed, hue);
        }

        // Dense Whorled Rusty-Mahogany & Chestnut Papery Seed Clusters Along Upper 62% (9391.jpg!)
        const nClusters = 52;
        for (let c = 0; c < nClusters; c++) {
          const cf = c / (nClusters - 1);
          const stT = mix(0.38, 1.0, cf);
          const ax = wx + leanX * Math.pow(stT, 1.35);
          const ay = gy + 0.004 + stT * spH;
          const azPos = wz + leanZ * Math.pow(stT, 1.35);
          const ca = c * golden + rng() * 0.4;
          const rOut = mix(0.048, 0.008, Math.pow(cf, 0.85)) * rRange(0.55, 1.15) * hScale;
          const px = ax + Math.cos(ca) * rOut;
          const pz = azPos + Math.sin(ca) * rOut;
          const isBrightRust = (c % 3 === 0);
          pushPt(px, ay, pz, Math.cos(ca) * 0.6, 0.78, Math.sin(ca) * 0.6,
            isBrightRust ? 0.56 : 0.34,
            isBrightRust ? 0.22 : 0.12,
            isBrightRust ? 0.08 : 0.05,
            5, 8, mix(0.013, 0.0075, cf), Math.pow(stT, 1.40) * 0.72, pSeed, 0.82); // variant >= 0.45 -> Dock seed spire!
        }
      }
    }
  };

  // 1B. RIBWORT PLANTAIN (Plantago lanceolata — 9392, 9393.jpg!)
  //     Flat radiating rosette of 12 narrow lance-shaped dark-emerald leaves etched with bold pale parallel
  //     longitudinal ribs, sending up 4-6 slender upright stalks (0.24-0.46 m) topped with dark umber-brown
  //     cylindrical flower spikes ringed by a delicate halo of creamy-white stamens!
  const emitRibwortPlantain = (wx: number, gy: number, wz: number, hScale: number) => {
    clumpCount++;
    const pSeed = rng();
    const hue = rng();
    const nLeaves = 12;
    const baseAz = rng() * Math.PI * 2;

    // 1. Radiating Lance-Shaped Ribbed Rosette Leaves (exact 9392.jpg!)
    for (let l = 0; l < nLeaves; l++) {
      const isInner = (l < 4);
      const la = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.18, 0.18);
      const ca = Math.cos(la), sa = Math.sin(la);
      const sideX = -sa, sideZ = ca;
      const leafLen = (isInner ? rRange(0.11, 0.17) : rRange(0.17, 0.28)) * hScale;
      const maxHalfW = leafLen * 0.135; // Narrow pointed Plantain lance!
      const lift = isInner ? rRange(0.07, 0.13) : rRange(0.025, 0.055);

      const nU = 10;
      const nV = 5;
      for (let iu = 0; iu < nU; iu++) {
        const u = (iu + 0.2) / nU;
        const wEnv = Math.sin(Math.pow(u, 0.78) * Math.PI);
        const archY = Math.sin(u * Math.PI * 0.70) * lift;
        const fwd = u * leafLen;
        for (let iv = 0; iv < nV; iv++) {
          const v = (iv / (nV - 1)) * 2.0 - 1.0;
          const lat = v * maxHalfW * wEnv;
          // Iconic parallel longitudinal ribs (center iv=2 + flanking ribs iv=1,3!)
          const isParallelRib = (iv === 2 || iv === 1 || iv === 3) && (u < 0.90);
          const ribBump = (iv === 2 ? 0.004 : (isParallelRib ? 0.0025 : 0.0));
          const px = wx + ca * fwd + sideX * lat;
          const py = gy + 0.006 + archY + ribBump;
          const pz = wz + sa * fwd + sideZ * lat;
          const sh = mix(0.62, 1.10, u);
          const r = isParallelRib ? 0.26 * sh : 0.036 * sh;
          const g = isParallelRib ? 0.48 * sh : 0.235 * sh;
          const b = isParallelRib ? 0.14 * sh : 0.032 * sh;
          pushPt(px, py, pz, ca * 0.18, 0.96, sa * 0.18, r, g, b,
            0, isParallelRib ? 7 : 12, (0.0105 + 0.004 * wEnv) * hScale,
            u * 0.16, pSeed, isParallelRib ? 0.80 : 0.30);
        }
      }
    }

    // 2. 4-to-6 Slender Upright Stalks -> Dark Umber-Brown Spikes Ringed with Delicate Creamy-White Stamens (exact 9393.jpg!)
    const nSpikes = Math.floor(rRange(4, 7));
    const golden = 2.39996323;
    for (let s = 0; s < nSpikes; s++) {
      const sa = baseAz + s * 1.45 + rng() * 0.5;
      const stalkH = rRange(0.24, 0.46) * hScale;
      const leanX = Math.cos(sa) * rRange(0.03, 0.10);
      const leanZ = Math.sin(sa) * rRange(0.03, 0.10);
      const segs = 16;

      let hx = wx, hy = gy, hz = wz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        hx = wx + leanX * Math.pow(t, 1.38);
        hy = gy + 0.004 + t * stalkH;
        hz = wz + leanZ * Math.pow(t, 1.38);
        pushPt(hx, hy, hz, 0.15, 0.96, 0.15,
          0.08, 0.28, 0.05, 1, 7, mix(0.0085, 0.0062, t), Math.pow(t, 1.38) * 0.72, pSeed, hue);
      }

      // Dark Umber-Brown Oval-Cylindrical Plantain Seed Head (2-4 cm tall — 9393.jpg!)
      const headH = rRange(0.022, 0.042) * hScale;
      const headRad = 0.0075 * hScale;
      const flex = clamp((stalkH / 0.48) * 0.76, 0.35, 0.80);
      for (let m = 0; m < 16; m++) {
        const mf = m / 15;
        const ma = m * golden;
        const rH = headRad * Math.sin(Math.pow(mf, 0.72) * Math.PI * 0.92 + 0.12);
        const isDarkBract = (m % 2 === 0);
        pushPt(hx + Math.cos(ma) * rH, hy + mf * headH, hz + Math.sin(ma) * rH,
          Math.cos(ma) * 0.65, 0.74, Math.sin(ma) * 0.65,
          isDarkBract ? 0.24 : 0.42, isDarkBract ? 0.16 : 0.28, isDarkBract ? 0.10 : 0.16,
          6, 3, 0.0085 * hScale, flex, pSeed, 0.22); // variant < 0.45 -> dark umber spike core!
      }

      // Signature Delicate Halo Ring of Protruding Creamy-White Plantain Stamens (exact 9393.jpg!)
      const ringElev = rRange(0.35, 0.75) * headH;
      for (let st = 0; st < 12; st++) {
        const sta = (st / 12) * Math.PI * 2 + rng() * 0.3;
        const rHalo = headRad * rRange(1.75, 2.55);
        pushPt(hx + Math.cos(sta) * rHalo, hy + ringElev + rRange(-0.004, 0.007), hz + Math.sin(sta) * rHalo,
          Math.cos(sta) * 0.5, 0.85, Math.sin(sta) * 0.5,
          0.98, 0.97, 0.88, 6, 8, 0.0068 * hScale, flex + 0.04, pSeed, 0.85); // variant >= 0.45 -> white stamen halo!
      }
    }
  };

  // 1C. WILD SORREL (Rumex acetosa — 9394.jpg!)
  //     Tufts of 8-10 fresh bright apple-green ARROW-SHAPED (hastate) leaves with unmistakable
  //     backward-pointing basal lobes & slender airy reddish-bronze flowering panicles!
  const emitWildSorrel = (wx: number, gy: number, wz: number, hScale: number) => {
    clumpCount++;
    const pSeed = rng();
    const hue = rng();
    const nLeaves = 9;
    const baseAz = rng() * Math.PI * 2;

    for (let l = 0; l < nLeaves; l++) {
      const la = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.26, 0.26);
      const ca = Math.cos(la), sa = Math.sin(la);
      const sideX = -sa, sideZ = ca;
      const petLen = rRange(0.05, 0.10) * hScale;
      const bladeLen = rRange(0.11, 0.18) * hScale;
      const maxHalfW = bladeLen * 0.28;
      const lift = rRange(0.08, 0.17);
      const b0x = wx + ca * petLen, b0y = gy + lift * 0.60, b0z = wz + sa * petLen;

      for (let pk = 0; pk < 4; pk++) {
        const pt = pk / 3;
        pushPt(mix(wx, b0x, pt), mix(gy + 0.006, b0y, pt), mix(wz, b0z, pt),
          ca * 0.2, 0.96, sa * 0.2, 0.16, 0.40, 0.06, 1, 7, 0.008 * hScale, pt * 0.18, pSeed, hue);
      }

      // Iconic Backward-Pointing Arrowhead (Hastate) Basal Lobes (exact 9394.jpg!)
      for (const side of [-1, 1]) {
        for (let lb = 1; lb <= 3; lb++) {
          const lt = lb / 3;
          const lx = b0x - ca * (lt * bladeLen * 0.24) + sideX * (side * maxHalfW * mix(0.45, 0.92, lt));
          const ly = b0y - lt * 0.008;
          const lz = b0z - sa * (lt * bladeLen * 0.24) + sideZ * (side * maxHalfW * mix(0.45, 0.92, lt));
          pushPt(lx, ly, lz, ca * 0.1, 0.96, sa * 0.1,
            0.16, 0.46, 0.07, 0, 3, 0.011 * hScale, 0.20, pSeed, 0.42);
        }
      }

      // Bright Fresh Apple-Green Arrow Blade (8 x 5 sculpted grid)
      for (let iu = 0; iu < 8; iu++) {
        const u = iu / 7;
        const wEnv = Math.pow(1.0 - u * 0.92, 0.65);
        const archY = Math.sin(u * Math.PI * 0.68) * (lift * 0.45);
        const fwd = u * bladeLen;
        for (let iv = 0; iv < 5; iv++) {
          const v = (iv / 4) * 2.0 - 1.0;
          const lat = v * maxHalfW * wEnv;
          const isMid = (iv === 2 && u < 0.85);
          const sh = mix(0.76, 1.12, u);
          pushPt(b0x + ca * fwd + sideX * lat, Math.max(gy + 0.008, b0y + archY), b0z + sa * fwd + sideZ * lat,
            ca * 0.18, 0.96, sa * 0.18,
            isMid ? 0.44 * sh : 0.15 * sh,
            isMid ? 0.62 * sh : 0.45 * sh,
            isMid ? 0.20 * sh : 0.075 * sh,
            0, isMid ? 7 : 3, (0.011 + 0.004 * wEnv) * hScale, u * 0.24, pSeed, isMid ? 0.80 : 0.42);
        }
      }
    }

    // Slender Airy Reddish-Bronze Wild Sorrel Flower Panicle (0.38-0.66 m)
    if (rng() < 0.72) {
      const spH = rRange(0.38, 0.66) * hScale;
      const leanX = Math.cos(baseAz) * 0.07, leanZ = Math.sin(baseAz) * 0.07;
      for (let k = 0; k < 16; k++) {
        const t = (k + 0.10) / 16;
        pushPt(wx + leanX * Math.pow(t, 1.35), gy + 0.004 + t * spH, wz + leanZ * Math.pow(t, 1.35),
          0.15, 0.96, 0.15, mix(0.18, 0.42, t), mix(0.30, 0.16, t), 0.07,
          1, 7, 0.0075, Math.pow(t, 1.38) * 0.74, pSeed, hue);
      }
      const golden = 2.39996323;
      for (let m = 0; m < 28; m++) {
        const mf = m / 27;
        const stT = mix(0.48, 1.0, mf);
        const ma = m * golden;
        const rOut = mix(0.042, 0.006, mf) * rRange(0.45, 1.15) * hScale;
        pushPt(wx + leanX * Math.pow(stT, 1.35) + Math.cos(ma) * rOut,
          gy + 0.004 + stT * spH,
          wz + leanZ * Math.pow(stT, 1.35) + Math.sin(ma) * rOut,
          Math.cos(ma) * 0.5, 0.82, Math.sin(ma) * 0.5,
          0.62, 0.24, 0.16, 5, 9, 0.0085, Math.pow(stT, 1.38) * 0.78, pSeed, 0.25); // variant < 0.45 -> Sorrel panicle!
      }
    }
  };

  // 1D. STINGING NETTLE (Urtica dioica — 9395, 9398.jpg!)
  //     Upright square stem (0.45-0.92 m) clothed from bottom to top in DECUSSATE (90° alternating)
  //     opposite pairs of deeply serrated, pointed ovate-cordate quilted dark-emerald leaves + hanging catkins!
  const emitStingingNettleStalk = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    clumpCount++;
    const pSeed = rng();
    const hue = rng();
    const az0 = rng() * Math.PI * 2;
    const stalkH = rRange(0.44, 0.90) * hScale;
    const leanX = Math.cos(az0) * rRange(0.02, 0.09) + 0.02;
    const leanZ = Math.sin(az0) * rRange(0.02, 0.09) + 0.01;
    const segs = 18;

    // 1. Unbroken 18-Segment Upright Square Nettle Stem
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      const sh = mix(0.32, 1.08, t) * sunMix;
      pushPt(wx + leanX * Math.pow(t, 1.35), gy + 0.002 + t * stalkH, wz + leanZ * Math.pow(t, 1.35),
        0.15, 0.96, 0.15, 0.045 * sh, 0.24 * sh, 0.038 * sh,
        1, 7, mix(0.012, 0.0072, t), Math.pow(t, 1.38) * 0.68, pSeed, hue);
    }

    // 2. 6-to-7 Decussate (90° Alternating) Opposite Pairs of Serrated Pointed Quilted Nettle Leaves (exact 9395.jpg!)
    const nNodes = 7;
    for (let nd = 0; nd < nNodes; nd++) {
      const nf = nd / (nNodes - 1);
      const stT = mix(0.24, 0.98, nf);
      const nx0 = wx + leanX * Math.pow(stT, 1.35);
      const ny0 = gy + 0.002 + stT * stalkH;
      const nz0 = wz + leanZ * Math.pow(stT, 1.35);
      const nFlex = Math.pow(stT, 1.38) * 0.70;
      const nodeAz = az0 + nd * (Math.PI * 0.5) + rRange(-0.14, 0.14); // Signature 90° decussate cross!
      const leafLen = mix(0.115, 0.042, Math.pow(nf, 1.15)) * hScale;
      const maxHalfW = leafLen * 0.42;

      for (const side of [-1, 1]) {
        const la = nodeAz + (side < 0 ? Math.PI : 0.0);
        const ca = Math.cos(la), sa = Math.sin(la);
        const perpX = -sa, perpZ = ca;
        const droop = mix(-0.025, 0.028, nf); // Lower leaves droop slightly; crown leaves lift into a sharp rosette star!

        // 6 longitudinal x 5 transverse sculpted serrated ovate-pointed leaf blade
        for (let iu = 0; iu < 6; iu++) {
          const u = (iu + 0.15) / 6;
          // Broad heart-ovate base tapering to a sharp pointed acuminate tip + sawtooth margin!
          const sawTooth = (iu % 2 === 0) ? 1.14 : 0.88;
          const wEnv = Math.sin(Math.pow(u, 0.58) * Math.PI) * sawTooth;
          const fwd = 0.012 + u * leafLen;
          const yOff = droop * u - u * u * 0.014;

          for (let iv = 0; iv < 5; iv++) {
            const v = (iv / 4) * 2.0 - 1.0;
            const absV = Math.abs(v);
            const lat = v * maxHalfW * wEnv;
            const isEdgeTooth = (absV > 0.75);
            const px = nx0 + ca * fwd + perpX * lat;
            const py = ny0 + yOff + absV * 0.004;
            const pz = nz0 + sa * fwd + perpZ * lat;
            const sh = mix(0.55, 1.15, nf * 0.65 + u * 0.35) * sunMix;
            // Rich authentic Stinging Nettle blue-emerald / fresh chartreuse crown (exact 9395.jpg!)
            const r = mix(0.028, isEdgeTooth ? 0.16 : 0.095, nf) * sh;
            const g = mix(0.22, isEdgeTooth ? 0.48 : 0.42, nf) * sh;
            const b = mix(0.055, 0.095, nf) * sh;
            pushPt(px, py, pz, ca * 0.25, 0.94, sa * 0.25, r, g, b,
              2, isEdgeTooth ? 14 : 3, (0.012 + 0.005 * wEnv) * hScale, nFlex, pSeed, isEdgeTooth ? 0.80 : 0.40);
          }
        }
      }

      // Subtle hanging pale-chartreuse Nettle catkin tassels from upper leaf axils (nodes 3..5)
      if (nd >= 3 && nd <= 5 && rng() < 0.60) {
        const ta = nodeAz + 0.78;
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(nx0 + Math.cos(ta) * (0.015 + mt * 0.032), ny0 - mt * 0.036, nz0 + Math.sin(ta) * (0.015 + mt * 0.032),
            0.2, 0.85, 0.2, 0.34, 0.48, 0.16, 2, 10, 0.007, nFlex, pSeed, 0.15); // variant < 0.25 -> catkin tassel!
        }
      }
    }
  };

  // 1E. WILD GARLIC / RAMSONS (Allium ursinum — 9396, 9397, 9398, 9399.jpg!)
  //     Lush arching cluster of 5-7 broad, smooth, glossy lance-elliptic emerald leaves (0.18-0.30 m long)
  //     catching waxy shade-canopy sheen, plus 1-2 slender stalks (0.24-0.44 m) crowned with starry 6-petal
  //     pure-white spherical umbel clusters!
  const emitWildGarlicClump = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    clumpCount++;
    const pSeed = rng();
    const hue = rng();
    const nLeaves = Math.floor(rRange(5, 8));
    const baseAz = rng() * Math.PI * 2;

    // 1. Broad Smooth Glossy Arching Lance-Elliptic Ramsons Leaves (exact 9396, 9397.jpg!)
    for (let l = 0; l < nLeaves; l++) {
      const la = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.28, 0.28);
      const ca = Math.cos(la), sa = Math.sin(la);
      const sideX = -sa, sideZ = ca;
      const leafLen = rRange(0.18, 0.30) * hScale;
      const maxHalfW = leafLen * rRange(0.20, 0.27); // Broad smooth pointed ellipse!
      const archH = rRange(0.11, 0.20) * hScale;
      const leafHue = rng();

      const nU = 10;
      const nV = 5;
      for (let iu = 0; iu < nU; iu++) {
        const u = (iu + 0.15) / nU;
        const wEnv = Math.sin(Math.pow(u, 0.72) * Math.PI);
        const fwd = u * leafLen;
        // Graceful arching Ramsons ribbon: rises steeply from bulb, curves smoothly outward & down at tip!
        const pyBase = gy + 0.008 + Math.sin(u * Math.PI * 0.78) * archH;
        for (let iv = 0; iv < nV; iv++) {
          const v = (iv / (nV - 1)) * 2.0 - 1.0;
          const lat = v * maxHalfW * wEnv;
          const px = wx + ca * fwd + sideX * lat;
          const py = Math.max(gy + 0.006, pyBase + v * v * 0.008);
          const pz = wz + sa * fwd + sideZ * lat;
          const [nx, ny, nz] = normalize3(ca * (u - 0.38) * 0.55 + sideX * (-v * 0.28), 0.90, sa * (u - 0.38) * 0.55 + sideZ * (-v * 0.28));
          const isMid = (iv === 2);
          const sh = mix(0.45, 1.15, Math.pow(u, 0.60)) * sunMix;
          // Rich saturated glossy woodland Ramsons emerald green (9396, 9397.jpg!)
          const r = (isMid ? 0.16 : mix(0.042, 0.105, leafHue)) * sh;
          const g = (isMid ? 0.48 : mix(0.28, 0.44, leafHue)) * sh;
          const b = (isMid ? 0.06 : mix(0.032, 0.062, leafHue)) * sh;
          pushPt(px, py, pz, nx, ny, nz, r, g, b,
            3, isMid ? 7 : 3, (0.015 + 0.007 * wEnv) * hScale, u * 0.28, pSeed, isMid ? 0.78 : 0.45);
        }
      }
    }

    // 2. 1-to-2 Slender Stalks Crowned with Starry 6-Petal Pure-White Ramsons Umbels (exact 9397, 9398, 9399.jpg!)
    const nUmbels = rng() < 0.58 ? 2 : 1;
    const golden = 2.39996323;
    for (let uIdx = 0; uIdx < nUmbels; uIdx++) {
      const ua = baseAz + uIdx * 2.6 + rng() * 0.6;
      const stalkH = rRange(0.24, 0.44) * hScale;
      const leanX = Math.cos(ua) * rRange(0.03, 0.10);
      const leanZ = Math.sin(ua) * rRange(0.03, 0.10);
      const segs = 14;

      let hx = wx, hy = gy, hz = wz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        hx = wx + leanX * Math.pow(t, 1.38);
        hy = gy + 0.004 + t * stalkH;
        hz = wz + leanZ * Math.pow(t, 1.38);
        pushPt(hx, hy, hz, 0.15, 0.96, 0.15,
          0.06, 0.30, 0.04, 1, 7, mix(0.009, 0.0065, t), Math.pow(t, 1.38) * 0.66, pSeed, hue);
      }

      const flex = clamp((stalkH / 0.46) * 0.70, 0.32, 0.74);
      const umbRad = rRange(0.026, 0.038) * hScale;
      // 11 starry pure-white 6-petal florets radiating in a hemispherical bouquet (9397.jpg!)
      const nStars = 11;
      for (let st = 0; st < nStars; st++) {
        const sf = (st + 0.5) / nStars;
        const elev = mix(0.10, 0.98, sf);
        const rXZ = Math.sqrt(Math.max(0, 1.0 - elev * elev)) * umbRad;
        const sa = st * golden + rng() * 0.3;
        const fx = hx + Math.cos(sa) * rXZ;
        const fy = hy + elev * umbRad * 0.85;
        const fz = hz + Math.sin(sa) * rXZ;

        // Pale green-white ovary center + 3 pointed starry white petal rays per floret!
        pushPt(fx, fy, fz, Math.cos(sa) * 0.4, 0.90, Math.sin(sa) * 0.4,
          0.86, 0.94, 0.80, 4, 8, 0.0072 * hScale, flex, pSeed, 0.25);
        for (let p = 0; p < 3; p++) {
          const pa = sa + p * 2.094 + rng() * 0.2;
          const pLen = 0.0095 * hScale;
          pushPt(fx + Math.cos(pa) * pLen, fy + 0.003, fz + Math.sin(pa) * pLen,
            Math.cos(pa) * 0.4, 0.92, Math.sin(pa) * 0.4,
            1.00, 1.00, 0.98, 4, 15, 0.0078 * hScale, flex, pSeed, 0.88);
        }
      }
    }
  };

  // ===========================================================================
  // 2. ASSEMBLE THE 4 DISTINCT ECOLOGICAL BROADLEAF GROUND HERB FORMS!
  // ===========================================================================
  const buildHerbVergePatch = (cx: number, cz: number, rad: number) => {
    // Rich meadow-margin & damp hollow edge uniting all 5 broadleaf ground herbs!
    emitSparseAccentGrass(cx, cz, rad, 3400);
    const golden = 2.39996323;

    // 1. Broad-Leaved Dock hero rosettes (left-back)
    const nDock = Math.round(14 * dens);
    for (let i = 0; i < nDock; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nDock));
      const a = i * golden + (rng() - 0.5) * 0.6;
      const wx = cx - 0.35 + Math.cos(a) * rad * rf * 0.72;
      const wz = cz - 0.25 + Math.sin(a) * rad * rf * 0.72;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.14) continue;
      emitBroadLeavedDock(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.12, ef), rng() < 0.65);
    }

    // 2. Ribwort Plantain rosettes with white-haloed dark spikes (front-center)
    const nPlantain = Math.round(20 * dens);
    for (let i = 0; i < nPlantain; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nPlantain));
      const a = i * golden + 1.5 + (rng() - 0.5) * 0.6;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + 0.25 + Math.sin(a) * rad * rf * 0.80;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitRibwortPlantain(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.12, ef));
    }

    // 3. Wild Sorrel arrow-leafed tufts scattered through the verge
    const nSorrel = Math.round(18 * dens);
    for (let i = 0; i < nSorrel; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nSorrel));
      const a = i * golden + 3.0 + (rng() - 0.5) * 0.6;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitWildSorrel(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.12, ef));
    }

    // 4. Stinging Nettle pocket (back-right rich hollow)
    const nNettle = Math.round(46 * dens);
    for (let i = 0; i < nNettle; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nNettle));
      const a = i * golden + 4.2;
      const wx = cx + 0.58 + Math.cos(a) * 0.68 * rf;
      const wz = cz - 0.42 + Math.sin(a) * 0.64 * rf;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.14) continue;
      emitStingingNettleStalk(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.10, ef), rRange(0.78, 1.0));
    }

    // 5. Wild Garlic / Ramsons glossy carpet with starry white umbels (front-right shaded edge)
    const nGarlic = Math.round(32 * dens);
    for (let i = 0; i < nGarlic; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nGarlic));
      const a = i * golden + 5.1;
      const wx = cx + 0.42 + Math.cos(a) * 0.85 * rf;
      const wz = cz + 0.42 + Math.sin(a) * 0.72 * rf;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitWildGarlicClump(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.12, ef), rRange(0.78, 1.0));
    }
  };

  const buildDockPlantainPatch = (cx: number, cz: number, rad: number) => {
    // Classic pasture broadleaf weed-herb patch: Broad-Leaved Dock, Ribwort Plantain & Wild Sorrel (9390-9394.jpg!)
    emitSparseAccentGrass(cx, cz, rad, 3600);
    const golden = 2.39996323;

    const nDock = Math.round(28 * dens);
    for (let i = 0; i < nDock; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nDock));
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.90;
      const wz = cz + Math.sin(a) * rad * rf * 0.90;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitBroadLeavedDock(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.14, ef), rng() < 0.68);
    }

    const nPlantain = Math.round(42 * dens);
    for (let i = 0; i < nPlantain; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nPlantain));
      const a = i * golden + 1.8 + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitRibwortPlantain(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.14, ef));
    }

    const nSorrel = Math.round(34 * dens);
    for (let i = 0; i < nSorrel; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nSorrel));
      const a = i * golden + 3.6 + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitWildSorrel(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.14, ef));
    }
  };

  const buildNettleHollowPatch = (cx: number, cz: number, rad: number) => {
    // Lush dense Stinging Nettle stand in a rich damp woodland hollow (exact 9395.jpg!)
    emitSparseAccentGrass(cx, cz, rad, 2800);
    const golden = 2.39996323;

    const nNettle = Math.round(165 * dens);
    for (let i = 0; i < nNettle; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nNettle));
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitStingingNettleStalk(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.68, 1.16, ef), rRange(0.76, 1.0));
    }

    // Occasional Broad-Leaved Dock growing right beside Stinging Nettle (classic folk-ecology pairing!)
    const nDock = Math.round(7 * dens);
    for (let i = 0; i < nDock; i++) {
      const a = i * golden + 1.2;
      const wx = cx + Math.cos(a) * rad * rRange(0.55, 0.88);
      const wz = cz + Math.sin(a) * rad * rRange(0.55, 0.88);
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitBroadLeavedDock(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.80, 1.08, ef), false);
    }
  };

  const buildWildGarlicCarpetPatch = (cx: number, cz: number, rad: number) => {
    // Shaded oak/birch woodland carpet of glossy broad Wild Garlic / Ramsons leaves + starry white umbels (9396-9399.jpg!)
    emitSparseAccentGrass(cx, cz, rad, 2200);
    const golden = 2.39996323;

    const nGarlic = Math.round(155 * dens);
    for (let i = 0; i < nGarlic; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nGarlic));
      const a = i * golden + (rng() - 0.5) * 0.64;
      const wx = cx + Math.cos(a) * rad * rf * 1.02;
      const wz = cz + Math.sin(a) * rad * rf * 1.02;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitWildGarlicClump(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.16, ef), rRange(0.78, 1.0));
    }

    // Subtle woodland Stinging Nettle stems peeking through the Ramsons carpet (exact 9398.jpg!)
    const nNettle = Math.round(16 * dens);
    for (let i = 0; i < nNettle; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nNettle));
      const a = i * golden + 2.4;
      const wx = cx + Math.cos(a) * rad * rf * 0.82;
      const wz = cz + Math.sin(a) * rad * rf * 0.82;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.16) continue;
      emitStingingNettleStalk(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.68, 0.96, ef), rRange(0.78, 1.0));
    }
  };

  let centerX = 0, centerY = 0.30, centerZ = 0, radius = 1.72;
  let macroTarget: [number, number, number] = [0.16, 0.30, 0.22];

  if (view === 'verge') {
    buildHerbVergePatch(0, 0, 1.66);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 1.78;
    macroTarget = [0.22, 0.32, 0.26];
  } else if (view === 'dock') {
    buildDockPlantainPatch(0, 0, 1.62);
    centerX = 0; centerY = 0.30; centerZ = 0; radius = 1.74;
    macroTarget = [0.14, 0.28, 0.22];
  } else if (view === 'nettle') {
    buildNettleHollowPatch(0, 0, 1.58);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.70;
    macroTarget = [0.14, 0.52, 0.18];
  } else if (view === 'garlic') {
    buildWildGarlicCarpetPatch(0, 0, 1.62);
    centerX = 0; centerY = 0.24; centerZ = 0; radius = 1.74;
    macroTarget = [0.16, 0.28, 0.20];
  } else {
    buildHerbVergePatch(      -2.16,  1.82, 1.48);
    buildDockPlantainPatch(    2.16,  1.82, 1.44);
    buildNettleHollowPatch(   -2.16, -1.82, 1.42);
    buildWildGarlicCarpetPatch(2.16, -1.82, 1.44);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 3.92;
    macroTarget = [-1.92, 0.32, 2.04];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BROADLEAF_HERBS_STRIDE,
    clumpCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland-Edge Sky, Humus Ground & Pure 3D ASCII Broadleaf Ground Herbs!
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
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.48));

  if (rd.y > 0.02) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.02, 0.20, rd.y);
    vec3 cloudCol = mix(vec3(0.96, 0.97, 1.00), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 20.0) * 0.34 + pow(sunDot, 240.0) * 1.5) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol, vec3(0.05, 0.11, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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
  if (r > 29.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.50);
  float n2 = noise2(vWorldPos.xz * 2.6);
  float grit = noise2(vWorldPos.xz * 20.0);

  // Rich damp woodland humus & dark emerald verge moss (makes bright broadleaf herbs pop!)
  vec3 dampTurf  = mix(vec3(0.038, 0.155, 0.028), vec3(0.115, 0.255, 0.042), n1 * 0.6 + grit * 0.4);
  vec3 richHumus = mix(vec3(0.050, 0.038, 0.020), vec3(0.110, 0.082, 0.040), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(dampTurf, richHumus, smoothstep(0.38, 0.78, n2) * 0.42);

  float aut = smoothstep(0.66, 0.84, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.16, 0.12, 0.045), vec3(0.26, 0.19, 0.060), n2), aut * 0.60);
  col = mix(col, vec3(0.11, 0.11, 0.070), win * 0.52);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(15.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Broadleaf Ground Herbs Shader (Glossy Ramsons Sheen + Rich Seasonal Phenology!) ---
const PURE_BROADLEAF_HERBS_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..6), y=glyphId, z=size, w=flex
layout(location = 4) in vec2 aLife; // x=phenoSeed, y=variant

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
out float vVariant;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vVariant = variant;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC BROADLEAF GROUND-HERB SEASONAL PHENOLOGY ---
  float spr = smoothstep(0.05, 0.20, uSeason) * (1.0 - smoothstep(0.32, 0.46, uSeason));
  float aut = smoothstep(0.64 + pSeed * 0.06, 0.82 + pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  // Unified seasonal vertical growth (keeps spikes, umbels & leaves seated cleanly!)
  float springGrow = mix(0.68, 1.0, smoothstep(0.04, 0.22, uSeason));
  float winterMat  = 1.0 - win * 0.30;
  if (kind > 0.5) {
    pos.y *= springGrow * winterMat;
  }

  if (kind > 3.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind < 4.5) {
      // kind=4: Wild Garlic / Ramsons starry white spring umbels (peak Spring -> Early Summer 0.14..0.54!)
      float open = smoothstep(0.12 + pSeed * 0.05, 0.20 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.46 + pSeed * 0.06, 0.58 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 5.5) {
      // kind=5: Broad-Leaved Dock rusty seed spires (>=0.45) & Wild Sorrel panicles (<0.45)
      if (variant >= 0.45) {
        // Dock spires emerge green-russet in Summer & persist as rich rusty-mahogany spires into Winter!
        float open = smoothstep(0.28 + pSeed * 0.06, 0.38 + pSeed * 0.06, uSeason);
        float hold = 1.0 - smoothstep(0.90 + pSeed * 0.04, 0.98, uSeason) * 0.45;
        sizeScale = open * hold;
        albedo = mix(vec3(0.24, 0.36, 0.10), aColor, smoothstep(0.36, 0.56, uSeason));
        albedo = mix(albedo, vec3(0.32, 0.14, 0.06), aut * 0.65);
      } else {
        float open = smoothstep(0.24 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason);
        float fade = 1.0 - smoothstep(0.68 + pSeed * 0.06, 0.80 + pSeed * 0.05, uSeason);
        sizeScale = open * fade;
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=6: Ribwort Plantain dark umber spikes (<0.45) & white stamen halos (>=0.45)
      if (variant >= 0.45) {
        float open = smoothstep(0.20 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
        float fade = 1.0 - smoothstep(0.58 + pSeed * 0.06, 0.70 + pSeed * 0.05, uSeason);
        sizeScale = open * fade;
      } else {
        float open = smoothstep(0.18 + pSeed * 0.05, 0.26 + pSeed * 0.05, uSeason);
        float hold = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.95, uSeason) * 0.60;
        sizeScale = open * hold;
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else {
    // Broadleaf foliage phenology (Dock/Plantain/Sorrel stay semi-evergreen; Ramsons die back late summer!)
    if (kind > 2.5 && kind < 3.5) {
      // Wild Garlic / Ramsons leaves flourish Spring -> Early Summer, then yellow & die back in High Summer
      float garlicDie = smoothstep(0.54 + pSeed * 0.06, 0.72 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.46, 0.44, 0.12), garlicDie * 0.82);
      sizeScale = 1.0 - smoothstep(0.68 + pSeed * 0.06, 0.84, uSeason) * 0.72;
      if (sizeScale < 0.12) vDiscard = 1.0;
    } else {
      albedo = mix(albedo, vec3(0.12, 0.44, 0.06), spr * 0.18);
      // Dock & Sorrel rosettes flush warm russet-red/amber edges in Autumn!
      vec3 autCol = (kind < 0.5) ? vec3(0.42, 0.22, 0.08) : vec3(0.32, 0.26, 0.08);
      albedo = mix(albedo, autCol, aut * 0.52);
      albedo = mix(albedo, vec3(0.16, 0.20, 0.08), win * 0.58);
    }
  }

  // --- 2. GENTLE BROADLEAF RUSTLE & TALL SPIRE SWAY ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.65 + pos.z * 0.78;
    float wave = sin(waveCoord - uTime * (1.75 + uWind * 3.2)) * 0.68
               + sin(waveCoord * 1.9 - uTime * (3.0 + uWind * 4.2) + pos.z * 1.5) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.013 + uWind * 0.15) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.22, bend * bend * 0.80);
  }

  albedo *= mix(1.0, 0.82, uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. TACTILE BROADLEAF VEIN RELIEF, GLOSSY RAMSONS SHEEN & TRANSLUCENT LEAVES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);
  float isLeaf   = (kind < 3.5) ? 1.0 : 0.0;
  float isGarlicLeaf = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isBloom  = (kind > 3.5) ? 1.0 : 0.0;

  // Signature smooth waxy specular sheen on Wild Garlic / Ramsons leaves & Dock blades (9390, 9396, 9397.jpg!)
  float waxySpec = (isGarlicLeaf * 0.55 + (kind < 0.5 ? 0.24 : 0.0)) * pow(max(dot(N, H), 0.0), 18.0) * (1.0 - snowCoat);
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.2);
  float sss = (isLeaf * 0.85 + isBloom * 0.90) * (backLight * (0.20 + 0.28 * flex) + (1.0 - ndl) * 0.10) * max(L.y + 0.25, 0.0);

  vec3 foliHemi  = mix(vec3(0.010, 0.028, 0.008), uSkyCol * 0.36 + vec3(0.035, 0.08, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 bloomHemi = mix(vec3(0.18, 0.18, 0.16), uSkyCol * 0.48 + vec3(0.22, 0.22, 0.18), N.y * 0.5 + 0.5) * 0.58;
  vec3 hemi = mix(foliHemi, bloomHemi, isBloom);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.16, ndl * 0.78 + wrapNdl * 0.26, isBloom);
  vec3 sssTint = mix(vec3(0.32, 0.68, 0.12), vec3(0.92, 0.90, 0.80), isBloom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.86, 0.96, 0.84) * waxySpec * uSunCol;

  lit = lit / (lit + vec3(0.82));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float isBroadLeaf = (kind < 0.5 || (kind > 1.5 && kind < 3.5)) ? 1.0 : 0.0;
  float maxPx = (isBroadLeaf > 0.5) ? 14.0 : ((kind < 1.5) ? 11.0 : 11.5);
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 1.8, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_BROADLEAF_HERBS_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vVariant;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || (vKind > 1.5 && vKind < 3.5)) {
      // Solid lush overlapping broad leaf cells (Dock, Plantain, Sorrel, Nettle & glossy Wild Garlic!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.14 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Slender unbroken herb stalks & sparse grass blades
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.098 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      // Starry Wild Garlic umbels, rusty Dock seed spires & white-haloed Plantain spikes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.25 && ink < 0.30) discard;
      vec3 bgFl = vColor * 0.84;
      vec3 fgFl = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgFl, fgFl, smoothstep(0.26, 0.72, ink)), 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.30) discard;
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
    p.y = mix(6.5, 0.0, t);
    p.x += t * (1.0 + uWind * 2.6);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.5, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.9;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.7;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.060 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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
  if (texture(uAtlas, vec2(u, v)).r < 0.42) discard;
  outColor = vec4(vColor, 0.90);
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

export class BroadleafGroundHerbsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BroadleafHerbLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private herbProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private herbVao: WebGLVertexArrayObject;
  private herbVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedBroadleafHerbCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.30;
  private orbitDist = 3.1;
  private orbitTarget: [number, number, number] = [0, 0.32, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BroadleafHerbLabState = {
    seed: 20261217,
    view: 'verge',
    seasonPhase: 0.38, // Late Spring Lushness: Wild Garlic starry umbels, white-haloed Plantain spikes, Dock & Sorrel rosettes + lush Nettle!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    clumpCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BroadleafHerbLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Broadleaf Ground Herbs Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.herbProg = compileProgram(gl, PURE_BROADLEAF_HERBS_VS, PURE_BROADLEAF_HERBS_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.herbVao = mkVao();
    this.herbVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateBroadleafGroundHerbs(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 30.0;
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
    const rng = createRng(99901);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 6.5;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 5.5;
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

  private uploadCloud(): void {
    const gl = this.gl;
    const strideBytes = BROADLEAF_HERBS_STRIDE * 4;
    gl.bindVertexArray(this.herbVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.herbVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.cloud.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.cloud.pointCount;
    this.state.clumpCount = this.cloud.clumpCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: BroadleafHerbView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateBroadleafGroundHerbs(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: BroadleafHerbView): void {
    this.regenerate(this.state.seed, view);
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

  public setWeather(w: BroadleafHerbWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BroadleafHerbTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BroadleafHerbAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BroadleafHerbCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.34;
      this.orbitDist = r * 1.72;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.28;
      this.orbitDist = 0.85;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.90;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.38;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.85;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.42, 16.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.05, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.42, 16.0);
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
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.030) % 1.0;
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
    let sunDir: [number, number, number] = [0.56, 0.58, -0.58];
    let sunCol: [number, number, number] = [1.60, 1.54, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.08];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.66, 0.24, -0.71];
      sunCol = [1.84, 1.36, 0.76];
      skyCol = [0.44, 0.60, 0.96];
      zenithCol = [0.16, 0.36, 0.76];
      horizonCol = [0.94, 0.74, 0.48];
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
      Math.max(0.14, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.05, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.44 :
      this.state.weather === 'rain' ? 0.56 :
      this.state.weather === 'snow' ? 0.32 : 0.98;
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

    // 2. Damp Woodland Humus Ground Disc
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
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII Broadleaf Ground Herbs Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.herbProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.herbProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.herbProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.herbVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Rain / Snow Particles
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
