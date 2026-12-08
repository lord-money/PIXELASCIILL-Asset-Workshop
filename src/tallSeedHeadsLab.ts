// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 3: Tall Seed-Heads
// Timothy Grass (Phleum pratense), Meadow Foxtail (Alopecurus pratensis), Quaking Grass (Briza media / B. maxima)
// & Feather Oat-Grass (Arrhenatherum elatius / Stipa-like feathery plumes)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on thatch/blades/culms/panicles/spikes/lockets/plumes:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), buried ground-flush root thatch (ZERO floating sod lips), continuous
//     razor-slender 10-to-14 segment arched emerald blades & tall curved stalks (0.50 – 1.05 m),
//     and four distinct, botanically sculpted tall seed-head architectures catching raking sunlight!
//   - Authentic Tier 3 Height (0.50 – 1.05 m) & Distinct Species Kinematics (matching 9255-9264.jpg):
//       * Timothy Grass (Phleum pratense): Tall slender pale-green/glaucous stems (0.62–1.05 m)
//         topped with long, crisp, uniform tightly-packed cylindrical "cat's tail" bottle-brush spikes
//         ripening from fresh sage-green to glowing honey-wheat (9255, 9260.jpg).
//       * Meadow Foxtail (Alopecurus pratensis): Tall arching stalks (0.55–0.92 m) carrying soft,
//         silky, tapered fuzzy foxtail plumes bursting with creamy-yellow & warm cinnamon-rust anthers
//         and radiant silver backlit rim halos (9256, 9261, 9263.jpg).
//       * Quaking Grass (Briza media & B. maxima): Delicate hair-fine purplish branching panicles
//         (0.50–0.84 m) suspending puffed heart/shield-shaped purplish-rose & cream (ripening to
//         translucent champagne-parchment) locket pendants that tremble with a signature high-frequency
//         breeze quiver! (9257, 9259.jpg).
//       * Feather Oat-Grass (Arrhenatherum elatius & sweeping silky feather plumes): Tall curving
//         stalks (0.65–1.05 m) crowned with airy tiered silver-ivory awned spikelet flags and long
//         sweeping silky silver-gold curving feather plumes cascading in wind waves! (9258, 9262, 9264.jpg).
//   - 4 Distinct Ecological Hill-Slope Margin Forms (+ Cleanly Spaced All 4 Margin Showcase):
//       1. Sunlit Margin (Default): Unwalked hillside margin weaving all 4 tall seed-head species together.
//       2. Timothy & Foxtail: Stately upright Timothy bottle-brushes & velvety backlit cinnamon-gold Foxtail plumes.
//       3. Quaking Grass: Airy cloud of trembling heart-shaped purplish-cream & golden-parchment lockets.
//       4. Feather Oat-Grass: Tall silvery awned oat flags & sweeping silky silver-gold feather plumes.

export type TallSeedView = 'all' | 'margin' | 'timothy' | 'quaking' | 'oatgrass';
export type TallSeedWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type TallSeedTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type TallSeedCamPreset = 'hero' | 'plumes' | 'wind' | 'top';
export type TallSeedAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface TallSeedLabState {
  seed: number;
  view: TallSeedView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: TallSeedWeather;
  timePreset: TallSeedTimePreset;
  camPreset: TallSeedCamPreset;
  asciiMode: TallSeedAsciiMode;
  bareStalks: boolean;
  pointCount: number;
  stalkCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = buried fine olive-loam root thatch (maxPx <= 7 px)
//                          1 = tall slender arched emerald/glaucous basal blades & curved flower stalks (0.50-1.05 m)
//                          2 = hair-fine purplish-rose Quaking Grass & Oat-Grass branching panicle threads
//                          3 = Timothy Grass tightly packed cylindrical sage-green -> golden-straw bottle-brush spikes
//                          4 = Meadow Foxtail velvety tapered fuzzy plumes (yellow & cinnamon-rust anthers + backlit halo)
//                          5 = Quaking Grass hanging heart-shaped lockets (purplish-cream -> parchment gold + rapid quiver!)
//                          6 = Feather Oat-Grass silvery-ivory awned spikelet flags & long curving silky feather plumes
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const TALL_SEED_HEADS_STRIDE = 15;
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

export interface GeneratedTallSeedCloud {
  data: Float32Array;
  pointCount: number;
  stalkCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  plumeTarget: [number, number, number];
}

export function generateTier3TallSeedHeads(seed: number, view: TallSeedView): GeneratedTallSeedCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let stalkCount = 0;

  // Plush silky detail solo (~145k-175k pts), smooth mobile 60 FPS in All 4 Margin (~195k pts)
  const dens = view === 'all' ? 0.30 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Multi-lobed organic windswept hillside drift mask (ZERO neat circular doormat edge!)
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.18 * Math.sin(ang * 2.0 + cx * 0.7) + 0.13 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.95 + 3.1, 0.2, wz * 0.95 - 2.7) - 0.5) * 0.44 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.45) / 0.58), 0, 1);
  };

  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.05 + 2.1, 0.3, wz * 1.05 - 1.7) - 0.32) * 0.025;
    return h * ef;
  };

  // ===========================================================================
  // 1. BURIED FINE ROOT THATCH & OLIVE-LOAM CROWN (strictly tucked under stems!)
  // ===========================================================================
  const emitRootThatchBed = (cx: number, cz: number, rad: number, budget: number) => {
    const nPts = Math.round(budget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const rf = Math.sqrt((i + rng()) / nPts);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.84;
      const wz = cz + Math.sin(a) * rad * rf * 0.84;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.82);
      if (ef <= 0.12 || rng() > ef * 1.1) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const n = fbm3(wx * 3.8, 0.5, wz * 3.8);
      const grain = 0.84 + rng() * 0.24;
      const isDryThatch = n > 0.52 && rng() < 0.55;
      const r = (isDryThatch ? 0.17 : mix(0.036, 0.085, n)) * grain;
      const g = (isDryThatch ? 0.16 : mix(0.042, 0.095, n)) * grain;
      const b = (isDryThatch ? 0.055 : mix(0.016, 0.036, n)) * grain;
      pushPt(wx, gy + 0.002 + rng() * 0.004, wz,
        (rng() - 0.5) * 0.20, 0.98, (rng() - 0.5) * 0.20,
        r, g, b, 0, isDryThatch ? 10 : 11,
        rRange(0.010, 0.015), 0.0, rng(), isDryThatch ? 0.58 : 0.28);
    }
  };

  // ===========================================================================
  // 2. RAZOR-SLENDER CONTINUOUS ARCHING BASAL MEADOW BLADES (0.28 – 0.56 m skirt)
  // ===========================================================================
  const emitBasalBlade = (
    bx: number, gy: number, bz: number,
    az: number, bladeH: number, archReach: number,
    baseWidth: number, isGlaucous: boolean, sunMix: number, pSeed: number, hue: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const dirX = ca * 0.62 + 0.36;
    const dirZ = sa * 0.62 + 0.12;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const lx = dirX / dLen, lz = dirZ / dLen;
    const segs = 10;

    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      const bendCurve = Math.pow(t, 1.50);
      const px = bx + lx * (bendCurve * archReach);
      const py = gy + 0.002 + Math.sin(t * Math.PI * 0.63) * bladeH;
      const pz = bz + lz * (bendCurve * archReach);
      const [nx, ny, nz] = normalize3(lx * (0.18 + 0.30 * t), mix(0.76, 0.98, t), lz * (0.18 + 0.30 * t));
      const sh = clamp(Math.pow(sunMix, 1.15) * mix(0.18, 1.20, Math.pow(t, 0.72)), 0.08, 1.26);

      const r = mix(0.014, isGlaucous ? 0.155 : 0.195, Math.pow(t, 0.85)) * (0.86 + hue * 0.24) * sh;
      const g = mix(0.068, isGlaucous ? 0.435 : 0.485, Math.pow(t, 0.78)) * (0.88 + hue * 0.22) * sh;
      const b = mix(0.010, isGlaucous ? 0.115 : 0.048, Math.pow(t, 0.88)) * (0.86 + hue * 0.24) * sh;
      const gId = (k === segs - 1) ? 15 : (k <= 2 ? 7 : 12);
      pushPt(px, py, pz, nx, ny, nz, r, g, b,
        1, gId, mix(baseWidth, baseWidth * 0.48, t), Math.pow(t, 1.38) * 0.78, pSeed, hue);
    }
  };

  // ===========================================================================
  // 3. FOUR ICONIC TIER 3 TALL SEED-HEAD SPECIES (0.50 – 1.05 m EXACT SCALE!)
  // ===========================================================================

  // 3A. TIMOTHY GRASS (Phleum pratense — 9255, 9260.jpg!)
  //     Tall, graceful, straight-to-gently-leaning glaucous stems (0.62–1.04 m) with clasp-like upper flag leaf
  //     and a long, crisp, uniform tightly-packed cylindrical bottle-brush "cat's tail" spike (8–14 cm long)!
  const emitTimothyStalk = (wx: number, gy: number, wz: number, heightScale: number, sunMix: number) => {
    stalkCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const lx = Math.cos(az) * 0.35 + 0.65;
    const lz = Math.sin(az) * 0.35 + 0.18;
    const ll = Math.hypot(lx, lz) || 1;
    const dirX = lx / ll, dirZ = lz / ll;

    const totalH = rRange(0.62, 1.04) * heightScale;
    const spikeLen = rRange(0.085, 0.145) * heightScale;
    const stalkH = totalH - spikeLen;
    const bow = stalkH * rRange(0.14, 0.32); // Timothy stands tall and stately with a gentle breeze arc (9255, 9260.jpg!)

    // 1. Tall slender pale-glaucous stalk (14 continuous segments)
    const segs = 14;
    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.15) / segs;
      const px = wx + dirX * (Math.pow(t, 1.55) * bow);
      const py = gy + 0.002 + t * stalkH;
      const pz = wz + dirZ * (Math.pow(t, 1.55) * bow);
      const sh = mix(0.24, 1.10, t) * sunMix;
      pushPt(px, py, pz, dirX * 0.22, 0.95, dirZ * 0.22,
        mix(0.025, 0.20, t) * sh, mix(0.09, 0.42, t) * sh, mix(0.02, 0.12, t) * sh,
        1, 7, mix(0.014, 0.009, t), Math.pow(t, 1.35) * 0.88, pSeed, hue);
      hx = px; hy = py; hz = pz;

      // Signature narrow ascending pale-green flag leaf sheathing halfway up the Timothy stem (9255.jpg!)
      if (k === 5 || k === 8) {
        const fAz = az + (k === 5 ? 1.4 : -1.5);
        const fdx = Math.cos(fAz), fdz = Math.sin(fAz);
        const fLen = rRange(0.12, 0.22);
        for (let f = 1; f <= 5; f++) {
          const ft = f / 5;
          pushPt(px + fdx * (ft * fLen), py + Math.sin(ft * Math.PI * 0.65) * (fLen * 0.48), pz + fdz * (ft * fLen),
            fdx * 0.3, 0.90, fdz * 0.3,
            0.14 * sh, 0.39 * sh, 0.10 * sh,
            1, f === 5 ? 15 : 12, mix(0.013, 0.007, ft), Math.pow(t, 1.35) * 0.88 + ft * 0.08, pSeed, hue);
        }
      }
    }

    // 2. Signature Uniform Tightly-Packed Cylindrical Timothy "Cat's Tail" Spike (9255, 9260.jpg!)
    //    Straight blunt-rounded cylinder (9-12 mm diameter, 8.5-14.5 cm tall) packed with tiny bristling glumes!
    const spikeRad = rRange(0.0085, 0.0115);
    const tangentX = dirX * (bow * 1.55 / Math.max(0.25, stalkH));
    const tangentZ = dirZ * (bow * 1.55 / Math.max(0.25, stalkH));
    const tLen = Math.hypot(tangentX, 1.0, tangentZ) || 1;
    const sdx = tangentX / tLen, sdy = 1.0 / tLen, sdz = tangentZ / tLen;
    const spikePts = 28;
    const golden = 2.39996323;
    const strawHue = rng();

    for (let i = 0; i < spikePts; i++) {
      const tf = i / (spikePts - 1);
      // Uniform cylinder with cleanly rounded ends (distinct from Meadow Foxtail's tapered spindle!)
      const cap = (tf < 0.08) ? (0.55 + (tf / 0.08) * 0.45) : (tf > 0.92 ? (0.55 + ((1.0 - tf) / 0.08) * 0.45) : 1.0);
      const fa = i * golden + rng() * 0.25;
      const rOut = spikeRad * cap * rRange(0.75, 1.08);
      const fx = hx + sdx * (tf * spikeLen) + Math.cos(fa) * rOut;
      const fy = hy + sdy * (tf * spikeLen);
      const fz = hz + sdz * (tf * spikeLen) + Math.sin(fa) * rOut;
      const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.72, 0.62, Math.sin(fa) * 0.72);

      // Fresh sage-pistachio green with silvery-white glume cilia (9255.jpg), ripening honey-wheat in shader (9260.jpg!)
      const rim = 0.82 + 0.28 * ((i & 1) ? 1.0 : 0.4);
      const r = mix(0.28, 0.42, strawHue) * rim;
      const g = mix(0.52, 0.56, strawHue) * rim;
      const b = mix(0.22, 0.26, strawHue) * rim;
      pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
        3, (i % 3 === 0) ? 8 : 3, mix(0.013, 0.011, tf) * cap, 0.90 + tf * 0.08, pSeed, strawHue);
    }
  };

  // 3B. MEADOW FOXTAIL (Alopecurus pratensis — 9256, 9261, 9263.jpg!)
  //     Tall gracefully nodding stalks (0.54–0.92 m) carrying soft velvety tapered fuzzy cylindrical plumes
  //     studded with dangling creamy-yellow & warm cinnamon-orange anthers + luminous silver backlit rim fuzz!
  const emitMeadowFoxtailStalk = (wx: number, gy: number, wz: number, heightScale: number, sunMix: number) => {
    stalkCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const lx = Math.cos(az) * 0.38 + 0.62;
    const lz = Math.sin(az) * 0.38 + 0.16;
    const ll = Math.hypot(lx, lz) || 1;
    const dirX = lx / ll, dirZ = lz / ll;

    const totalH = rRange(0.54, 0.92) * heightScale;
    const plumeLen = rRange(0.068, 0.115) * heightScale;
    const stalkH = totalH - plumeLen;
    const bow = stalkH * rRange(0.22, 0.46); // Foxtail nods more gracefully than stiff Timothy (9256, 9261.jpg!)

    const segs = 13;
    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.15) / segs;
      const px = wx + dirX * (Math.pow(t, 1.52) * bow);
      const py = gy + 0.002 + t * stalkH;
      const pz = wz + dirZ * (Math.pow(t, 1.52) * bow);
      const sh = mix(0.22, 1.08, t) * sunMix;
      pushPt(px, py, pz, dirX * 0.24, 0.94, dirZ * 0.24,
        mix(0.02, 0.18, t) * sh, mix(0.085, 0.41, t) * sh, mix(0.012, 0.06, t) * sh,
        1, 7, mix(0.013, 0.008, t), Math.pow(t, 1.38) * 0.90, pSeed, hue);
      hx = px; hy = py; hz = pz;
    }

    // Velvety Tapered Meadow Foxtail Plume with Creamy-Yellow & Cinnamon-Rust Anthers + Silvery Fuzz (9256, 9261.jpg!)
    const plumeRad = rRange(0.012, 0.016);
    const tangentX = dirX * (bow * 1.52 / Math.max(0.22, stalkH));
    const tangentZ = dirZ * (bow * 1.52 / Math.max(0.22, stalkH));
    const tLen = Math.hypot(tangentX, 1.0, tangentZ) || 1;
    const sdx = tangentX / tLen, sdy = 1.0 / tLen, sdz = tangentZ / tLen;
    const maturity = rng(); // 0 = fresh lime-cream anthers, 1 = mature warm cinnamon-orange/rust anthers (exact 9256.jpg mix!)
    const golden = 2.39996323;
    const pts = 32;

    for (let i = 0; i < pts; i++) {
      const tf = i / (pts - 1);
      // Softly tapered spindle ends (characteristic silky foxtail silhouette!)
      const taper = Math.pow(Math.sin(Math.pow(tf, 0.85) * Math.PI), 0.58);
      const fa = i * golden + rng() * 0.35;
      const isOuterAnther = (i % 3 !== 0);
      const rOut = plumeRad * (0.28 + 0.82 * taper) * (isOuterAnther ? rRange(0.90, 1.22) : 0.48);
      const fx = hx + sdx * (tf * plumeLen) + Math.cos(fa) * rOut;
      const fy = hy + sdy * (tf * plumeLen);
      const fz = hz + sdz * (tf * plumeLen) + Math.sin(fa) * rOut;
      const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.78, 0.54, Math.sin(fa) * 0.78);

      let r: number, g: number, b: number, gId: number;
      if (!isOuterAnther) {
        // Silvery-green velvety inner glume core (creates dark-core backlit rim contrast like 9261.jpg!)
        r = 0.24; g = 0.36; b = 0.14;
        gId = 3;
      } else if (maturity > 0.42 && tf > 0.18) {
        // Warm cinnamon-orange / rusty terracotta extruded anthers (exact 9256.jpg hero detail!)
        r = mix(0.76, 0.90, rng());
        g = mix(0.36, 0.50, rng());
        b = mix(0.11, 0.18, rng());
        gId = 8;
      } else {
        // Fresh pale creamy-lemon / silky silver-gold young anthers & fine awns (9256, 9261.jpg!)
        r = mix(0.84, 0.96, rng());
        g = mix(0.82, 0.92, rng());
        b = mix(0.40, 0.58, rng());
        gId = 15;
      }
      pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
        4, gId, isOuterAnther ? rRange(0.013, 0.017) : 0.012,
        0.92 + tf * 0.07, pSeed, isOuterAnther ? 0.86 : 0.22);
    }
  };

  // 3C. QUAKING GRASS (Briza media & B. maxima — 9257, 9259.jpg!)
  //     Slender arching stems (0.50–0.85 m) opening into delicate hair-fine reddish-purple zig-zag panicle
  //     threads suspending puffed heart/shield-shaped trembling lockets that quiver continuously in the breeze!
  const emitQuakingGrassStalk = (wx: number, gy: number, wz: number, heightScale: number, sunMix: number) => {
    stalkCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const lx = Math.cos(az) * 0.42 + 0.58;
    const lz = Math.sin(az) * 0.42 + 0.16;
    const ll = Math.hypot(lx, lz) || 1;
    const dirX = lx / ll, dirZ = lz / ll;

    const stemH = rRange(0.46, 0.78) * heightScale;
    const bow = stemH * rRange(0.28, 0.56);
    const segs = 12;

    // 1. Hair-slender green-to-reddish-purple lower culm
    let basePanX = wx, basePanY = gy, basePanZ = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.15) / segs;
      const frac = t * 0.72;
      const px = wx + dirX * (Math.pow(frac, 1.50) * bow);
      const py = gy + 0.002 + frac * stemH;
      const pz = wz + dirZ * (Math.pow(frac, 1.50) * bow);
      const sh = mix(0.24, 1.06, t) * sunMix;
      // Stem blushes delicate wine-rose near the upper panicle (exact 9257.jpg!)
      const blush = clamp((t - 0.55) / 0.45, 0, 1);
      pushPt(px, py, pz, dirX * 0.2, 0.95, dirZ * 0.2,
        mix(0.05, 0.36, blush) * sh, mix(0.32, 0.18, blush) * sh, mix(0.06, 0.20, blush) * sh,
        1, 7, mix(0.010, 0.0065, t), Math.pow(frac, 1.38) * 0.90, pSeed, hue);
      basePanX = px; basePanY = py; basePanZ = pz;
    }

    // 2. Open Airy Hair-Thin Branching Panicle + 7-to-10 Trembling Heart-Shaped Locket Pendants (9257, 9259.jpg!)
    const panH = rRange(0.14, 0.24) * heightScale;
    const isParchmentMaxima = rng() < 0.38; // 38% luminous champagne-parchment Briza maxima (9259.jpg), 62% purplish-rose & cream Briza media (9257.jpg!)
    const nNodes = 4;

    for (let nd = 0; nd < nNodes; nd++) {
      const nf = nd / (nNodes - 1);
      const ax = basePanX + dirX * (nf * bow * 0.42);
      const ay = basePanY + nf * panH;
      const azPos = basePanZ + dirZ * (nf * bow * 0.42);
      const nFlex = 0.88 + nf * 0.10;

      // Hair-fine purplish panicle main axis
      pushPt(ax, ay, azPos, 0.1, 0.96, 0.1, 0.38, 0.16, 0.22, 2, 7, 0.006, nFlex, pSeed, 0.5);

      const nArms = (nd < 3) ? 2 : 1;
      for (let arm = 0; arm < nArms; arm++) {
        const armAz = az + nd * 2.1 + arm * 3.0 + rng() * 0.55;
        const armLen = mix(0.105, 0.036, nf) * heightScale * rRange(0.75, 1.25);
        const adx = Math.cos(armAz) * 0.78 + dirX * 0.34;
        const adz = Math.sin(armAz) * 0.78 + dirZ * 0.34;

        // Delicate arched hair-thin pedicel thread (3 tiny points)
        const tipX = ax + adx * armLen;
        const tipY = ay + armLen * 0.28 - armLen * 0.42; // arches up then droops gracefully at tip!
        const tipZ = azPos + adz * armLen;
        for (let m = 1; m <= 3; m++) {
          const mt = m / 4;
          const tx = mix(ax, tipX, mt);
          const ty = mix(ay, tipY, mt) + Math.sin(mt * Math.PI) * 0.022;
          const tz = mix(azPos, tipZ, mt);
          pushPt(tx, ty, tz, 0.1, 0.95, 0.1, 0.42, 0.18, 0.24, 2, 10, 0.0055, nFlex, pSeed, 0.5);
        }

        // Sculpted Puffed Heart-Shaped Hanging Quaking-Grass Locket (5 overlapping scaled points — 9257, 9259.jpg!)
        const locketSize = isParchmentMaxima ? rRange(0.015, 0.021) : rRange(0.011, 0.015);
        const lSeed = rng(); // Independent per-locket quiver phase so every heart shimmers individually!
        const sideX = -adz, sideZ = adx;
        const sl = Math.hypot(sideX, sideZ) || 1;
        const sx = sideX / sl, sz = sideZ / sl;

        // Heart/shield shape: twin rounded upper shoulders, plump mid-belly, pointed hanging tip!
        const lOffsets: Array<[number, number, number]> = [
          [-0.45, -0.002, 0.92], // left upper heart shoulder
          [ 0.45, -0.002, 0.92], // right upper heart shoulder
          [ 0.00, -0.008, 1.05], // plump striated center belly
          [ 0.00, -0.015, 0.76], // lower tapered locket belly
          [ 0.00, -0.021, 0.56], // delicate pointed hanging tip
        ];
        for (let p = 0; p < lOffsets.length; p++) {
          const [lat, dy, sc] = lOffsets[p];
          const px = tipX + sx * (lat * locketSize);
          const py = tipY + dy * (locketSize / 0.015);
          const pz = tipZ + sz * (lat * locketSize);
          const [pnx, pny, pnz] = normalize3(adx * 0.35, 0.82, adz * 0.35);

          let r: number, g: number, b: number;
          if (isParchmentMaxima) {
            // Glowing translucent champagne-gold & warm toasted parchment veined heart (exact 9259.jpg!)
            const isVein = (p === 2);
            r = isVein ? 0.76 : 0.98;
            g = isVein ? 0.52 : 0.80;
            b = isVein ? 0.30 : 0.54;
          } else {
            // Signature Briza media alternating deep purplish-claret & creamy-green scale bands (exact 9257.jpg!)
            const isCreamBand = (p === 2 || p === 4);
            r = isCreamBand ? 0.90 : 0.54;
            g = isCreamBand ? 0.86 : 0.16;
            b = isCreamBand ? 0.70 : 0.34;
          }
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            5, (p === 4 ? 14 : (p === 2 ? 3 : 4)),
            locketSize * sc * 0.88, clamp(nFlex + 0.04, 0.85, 1.0), lSeed, isParchmentMaxima ? 0.88 : 0.25);
        }
      }
    }
  };

  // 3D. FEATHER OAT-GRASS (Arrhenatherum elatius + sweeping silky golden-silver feather plumes — 9258, 9262, 9264.jpg!)
  //     Tall gracefully curved stems (0.65–1.05 m) producing EITHER:
  //       * Airy tiered Tall Oat-Grass panicles with papery silver-ivory & mauve awned lance-flags (9258, 9262.jpg), OR
  //       * Dramatic long sweeping silky silver-gold curving feather plumes cascading in wind waves (9264.jpg)!
  const emitFeatherOatStalk = (
    wx: number, gy: number, wz: number,
    heightScale: number, sunMix: number, isSilkyFeatherPlume: boolean
  ) => {
    stalkCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    // Strong graceful hillside wind-cascade alignment (+X/+Z like 9264.jpg!)
    const flowBias = isSilkyFeatherPlume ? 0.78 : 0.58;
    const lx = Math.cos(az) * (1.0 - flowBias) + flowBias * 0.94;
    const lz = Math.sin(az) * (1.0 - flowBias) + flowBias * 0.34;
    const ll = Math.hypot(lx, lz) || 1;
    const dirX = lx / ll, dirZ = lz / ll;

    const stalkH = (isSilkyFeatherPlume ? rRange(0.56, 0.88) : rRange(0.68, 1.04)) * heightScale;
    const bow = stalkH * (isSilkyFeatherPlume ? rRange(0.55, 0.92) : rRange(0.28, 0.52));
    const segs = 13;

    let topX = wx, topY = gy, topZ = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      const frac = isSilkyFeatherPlume ? t : (t * 0.68);
      const px = wx + dirX * (Math.pow(frac, 1.48) * bow);
      const py = gy + 0.002 + Math.sin(frac * Math.PI * 0.62) * stalkH;
      const pz = wz + dirZ * (Math.pow(frac, 1.48) * bow);
      const sh = mix(0.22, 1.12, t) * sunMix;
      const warmStraw = isSilkyFeatherPlume ? 0.55 : 0.20;
      pushPt(px, py, pz, dirX * 0.25, 0.94, dirZ * 0.25,
        mix(0.03, mix(0.20, 0.44, warmStraw), t) * sh,
        mix(0.09, mix(0.42, 0.38, warmStraw), t) * sh,
        mix(0.015, 0.08, t) * sh,
        1, 7, mix(0.012, 0.007, t), Math.pow(frac, 1.35) * 0.94, pSeed, hue);
      topX = px; topY = py; topZ = pz;
    }

    if (isSilkyFeatherPlume) {
      // Dramatic sweeping silky silver-gold curving feather plume tail (exact 9264.jpg flowing waves!)
      const plumeArcLen = rRange(0.26, 0.46) * heightScale;
      const nTails = 2;
      for (let tl = 0; tl < nTails; tl++) {
        const splay = (tl === 0 ? 0.0 : rRange(-0.35, 0.35));
        const pdx = dirX * Math.cos(splay) - dirZ * Math.sin(splay);
        const pdz = dirX * Math.sin(splay) + dirZ * Math.cos(splay);
        const pSegs = 14;
        for (let m = 0; m < pSegs; m++) {
          const mt = m / (pSegs - 1);
          // Graceful cascading whip-arch: lifts slightly then streams horizontally/downward like combed silk!
          const px = topX + pdx * (mt * plumeArcLen);
          const py = topY + Math.sin(mt * Math.PI * 0.72) * 0.065 - mt * mt * 0.14;
          const pz = topZ + pdz * (mt * plumeArcLen);
          const [pnx, pny, pnz] = normalize3(pdx * 0.25, 0.95, pdz * 0.25);

          // Luminous silky champagne-silver & pale golden-ivory feather sheen (9264.jpg!)
          const sheen = mix(0.76, 1.18, Math.sin(mt * Math.PI * 0.85));
          const r = mix(0.74, 0.98, mt) * sheen;
          const g = mix(0.64, 0.92, mt) * sheen;
          const b = mix(0.32, 0.72, mt) * sheen;
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            6, (m >= pSegs - 3) ? 15 : 10,
            mix(0.013, 0.007, mt), clamp(0.92 + mt * 0.08, 0.90, 1.0), pSeed, 0.88);
        }
      }
    } else {
      // Airy Tiered Tall Oat-Grass Panicle with Papery Silver-Ivory & Mauve Awned Flags (exact 9258, 9262.jpg!)
      const panNodes = 6;
      const mauveTint = rng();
      for (let nd = 0; nd < panNodes; nd++) {
        const nf = nd / (panNodes - 1);
        const nFrac = 0.66 + nf * 0.34;
        const nx0 = wx + dirX * (Math.pow(nFrac, 1.48) * bow);
        const ny0 = gy + 0.002 + Math.sin(nFrac * Math.PI * 0.62) * stalkH;
        const nz0 = wz + dirZ * (Math.pow(nFrac, 1.48) * bow);
        const nFlex = Math.pow(nFrac, 1.35) * 0.96;

        pushPt(nx0, ny0, nz0, dirX * 0.2, 0.95, dirZ * 0.2, 0.22, 0.38, 0.10, 2, 7, 0.0065, nFlex, pSeed, 0.2);

        const nFlags = (nd < 4) ? 2 : 1;
        for (let fl = 0; fl < nFlags; fl++) {
          const fa = az + nd * 1.9 + fl * 2.9 + rng() * 0.4;
          const fReach = mix(0.095, 0.025, nf) * heightScale * rRange(0.75, 1.25);
          const fdx = Math.cos(fa) * 0.55 + dirX * 0.62;
          const fdz = Math.sin(fa) * 0.55 + dirZ * 0.62;
          const fx1 = nx0 + fdx * fReach;
          const fy1 = ny0 + fReach * rRange(0.18, 0.48);
          const fz1 = nz0 + fdz * fReach;

          // Elongated papery silver-ivory & pale mauve-rose oat spikelet + fine dark protruding awn (9258, 9262.jpg!)
          for (let sp = 0; sp < 4; sp++) {
            const sf = sp / 3;
            const sx = mix(nx0, fx1, 0.45 + sf * 0.62);
            const sy = mix(ny0, fy1, 0.45 + sf * 0.62) + sf * 0.010;
            const sz = mix(nz0, fz1, 0.45 + sf * 0.62);
            const isAwn = (sp === 3);
            const r = isAwn ? 0.42 : mix(0.84, 0.96, sf) * mix(1.0, 0.88, mauveTint);
            const g = isAwn ? 0.34 : mix(0.84, 0.94, sf) * mix(1.0, 0.74, mauveTint);
            const b = isAwn ? 0.24 : mix(0.68, 0.86, sf) * mix(0.95, 0.92, mauveTint);
            pushPt(sx, sy, sz, fdx * 0.35, 0.90, fdz * 0.35, r, g, b,
              6, isAwn ? 15 : 14, isAwn ? 0.008 : mix(0.014, 0.010, sf), nFlex, pSeed, 0.32);
          }
        }
      }
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT ECOLOGICAL TIER 3 HILL-SLOPE MARGIN FORMS
  // ===========================================================================
  const emitBasalMeadowSkirt = (cx: number, cz: number, rad: number, bladeTotal: number, glaucousRatio: number) => {
    const nBlades = Math.round(bladeTotal * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.08;
      const wz = cz + Math.sin(a) * rad * rf * 1.08;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.05 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.3, 0.3, wz * 1.3);
      const bH = rRange(0.24, 0.48) * mix(0.55, 1.08, ef) * mix(0.85, 1.15, swell);
      emitBasalBlade(wx, gy, wz, rng() * Math.PI * 2, bH, bH * rRange(0.62, 1.18), 0.0145,
        rng() < glaucousRatio, clamp(0.48 + 0.52 * swell, 0.35, 1.0), rng(), rng());
    }
  };

  const buildSunlitMarginPatch = (cx: number, cz: number, rad: number) => {
    // Rich unwalked hill-slope margin weaving ALL 4 Tier 3 tall seed-head species (0.50-1.05 m!)
    emitRootThatchBed(cx, cz, rad, 5500);
    emitBasalMeadowSkirt(cx, cz, rad, 16800, 0.35);
    const golden = 2.39996323;

    const nStalks = Math.round(980 * dens);
    for (let i = 0; i < nStalks; i++) {
      const rf = Math.sqrt((i + rng()) / nStalks);
      const a = i * golden + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.25 + 2.4, 0.4, wz * 1.25 - 1.9);
      const hScale = mix(0.68, 1.06, ef) * mix(0.88, 1.12, swell);
      const sun = clamp(0.55 + 0.45 * swell, 0.42, 1.0);

      // Organic species drifts across the unwalked hillside margin!
      const speciesNoise = fbm3(wx * 0.95 - 3.1, 0.2, wz * 0.95 + 4.3);
      if (speciesNoise < 0.34) {
        emitTimothyStalk(wx, gy, wz, hScale, sun);
      } else if (speciesNoise < 0.52) {
        emitMeadowFoxtailStalk(wx, gy, wz, hScale, sun);
      } else if (speciesNoise < 0.72) {
        emitQuakingGrassStalk(wx, gy, wz, hScale, sun);
      } else {
        emitFeatherOatStalk(wx, gy, wz, hScale, sun, rng() < 0.55);
      }
    }
  };

  const buildTimothyFoxtailPatch = (cx: number, cz: number, rad: number) => {
    // Stately stand of upright Timothy bottle-brush spikes & velvety backlit Meadow Foxtail plumes (9255, 9256, 9260, 9261, 9263.jpg!)
    emitRootThatchBed(cx, cz, rad, 5500);
    emitBasalMeadowSkirt(cx, cz, rad, 17400, 0.45);
    const golden = 2.39996323;

    const nStalks = Math.round(980 * dens);
    for (let i = 0; i < nStalks; i++) {
      const rf = Math.sqrt((i + rng()) / nStalks);
      const a = i * golden + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.2, 0.3, wz * 1.2);
      const hScale = mix(0.68, 1.08, ef) * mix(0.86, 1.12, swell);
      const sun = clamp(0.55 + 0.45 * swell, 0.42, 1.0);
      if (swell > 0.48) emitTimothyStalk(wx, gy, wz, hScale, sun);
      else emitMeadowFoxtailStalk(wx, gy, wz, hScale, sun);
    }
  };

  const buildQuakingGrassPatch = (cx: number, cz: number, rad: number) => {
    // Shimmering airy cloud of trembling heart-shaped purplish-cream & champagne-parchment Quaking Grass lockets (9257, 9259.jpg!)
    emitRootThatchBed(cx, cz, rad, 5000);
    emitBasalMeadowSkirt(cx, cz, rad, 16200, 0.25);
    const golden = 2.39996323;

    const nStalks = Math.round(740 * dens);
    for (let i = 0; i < nStalks; i++) {
      const rf = Math.sqrt((i + rng()) / nStalks);
      const a = i * golden + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.3 - 1.5, 0.4, wz * 1.3 + 2.2);
      emitQuakingGrassStalk(wx, gy, wz, mix(0.68, 1.08, ef) * mix(0.86, 1.12, swell), clamp(0.55 + 0.45 * swell, 0.42, 1.0));
    }
  };

  const buildFeatherOatPatch = (cx: number, cz: number, rad: number) => {
    // Dramatic windswept hill slope of Tall Oat-Grass silver-ivory flags & sweeping silky feather plumes (9258, 9262, 9264.jpg!)
    emitRootThatchBed(cx, cz, rad, 5500);
    emitBasalMeadowSkirt(cx, cz, rad, 16800, 0.28);
    const golden = 2.39996323;

    const nStalks = Math.round(920 * dens);
    for (let i = 0; i < nStalks; i++) {
      const rf = Math.sqrt((i + rng()) / nStalks);
      const a = i * golden + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.2 + 3.2, 0.3, wz * 1.2 - 2.6);
      emitFeatherOatStalk(wx, gy, wz, mix(0.68, 1.08, ef) * mix(0.86, 1.14, swell),
        clamp(0.55 + 0.45 * swell, 0.42, 1.0), rng() < 0.56);
    }
  };

  let centerX = 0, centerY = 0.48, centerZ = 0, radius = 1.95;
  let plumeTarget: [number, number, number] = [0.28, 0.72, 0.24];

  if (view === 'margin') {
    buildSunlitMarginPatch(0, 0, 1.85);
    centerX = 0; centerY = 0.48; centerZ = 0; radius = 1.96;
    plumeTarget = [0.28, 0.72, 0.22];
  } else if (view === 'timothy') {
    buildTimothyFoxtailPatch(0, 0, 1.80);
    centerX = 0; centerY = 0.50; centerZ = 0; radius = 1.92;
    plumeTarget = [0.24, 0.76, 0.20];
  } else if (view === 'quaking') {
    buildQuakingGrassPatch(0, 0, 1.75);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.86;
    plumeTarget = [0.22, 0.66, 0.22];
  } else if (view === 'oatgrass') {
    buildFeatherOatPatch(0, 0, 1.82);
    centerX = 0; centerY = 0.50; centerZ = 0; radius = 1.94;
    plumeTarget = [0.34, 0.74, 0.20];
  } else {
    buildSunlitMarginPatch(-2.35,  1.95, 1.65);
    buildTimothyFoxtailPatch(2.35,  1.95, 1.62);
    buildQuakingGrassPatch(-2.35, -1.95, 1.58);
    buildFeatherOatPatch(    2.35, -1.95, 1.62);
    centerX = 0; centerY = 0.48; centerZ = 0; radius = 4.25;
    plumeTarget = [-2.05, 0.72, 2.15];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / TALL_SEED_HEADS_STRIDE,
    stalkCount,
    centerX,
    centerY,
    centerZ,
    radius,
    plumeTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Hillside Sky, Sunlit Slope Ground & Pure 3D ASCII Tier 3 Tall Seed-Heads!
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
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.52));

  if (rd.y > 0.03) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.96, 0.97, 1.00), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 20.0) * 0.34 + pow(sunDot, 240.0) * 1.5) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.06, 0.10, 0.03), clamp(-rd.y * 4.0, 0.0, 1.0));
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
  if (r > 28.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.50);
  float n2 = noise2(vWorldPos.xz * 2.6);
  float grit = noise2(vWorldPos.xz * 20.0);

  vec3 hillTurf = mix(vec3(0.055, 0.21, 0.036), vec3(0.165, 0.35, 0.055), n1 * 0.6 + grit * 0.4);
  vec3 earthPocket = mix(vec3(0.042, 0.036, 0.020), vec3(0.095, 0.078, 0.038), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(hillTurf, earthPocket, smoothstep(0.48, 0.82, n2) * 0.24);

  float hay = smoothstep(0.54, 0.74, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.82, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.22, 0.18, 0.055), vec3(0.38, 0.30, 0.08), n2), hay * 0.64);
  col = mix(col, vec3(0.14, 0.13, 0.08), win * 0.55);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(16.0, 27.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 3: Tall Seed-Heads Shader (Sweeping Plume Arcs + Quaking-Grass Quiver + Backlit Halos!) ---
const PURE_TALL_SEED_VS = `#version 300 es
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
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vSatin = (kind < 0.5) ? clamp(variant, 0.44, 0.84) : 0.54;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC TIER 3 TALL SEED-HEAD ANNUAL LIFECYCLE ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 2.5) {
      vDiscard = 1.0;
    }

    float spr = smoothstep(0.06, 0.20, uSeason) * (1.0 - smoothstep(0.30, 0.44, uSeason));
    float hay = smoothstep(0.52 + pSeed * 0.06, 0.70 + pSeed * 0.06, uSeason);
    float aut = smoothstep(0.70 + pSeed * 0.06, 0.85 + pSeed * 0.06, uSeason);
    float win = clamp(smoothstep(0.84, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

    if (kind > 2.5) {
      // Seed-heads & plumes (kind=3 Timothy, kind=4 Foxtail, kind=5 Quaking Grass, kind=6 Feather Oat-Grass):
      // Foxtail emerges earliest (0.14), Quaking/Oat/Timothy peak June -> Late Summer -> golden parchment autumn!
      float isFoxtail = (kind > 3.5 && kind < 4.5) ? 1.0 : 0.0;
      float startEmerge = mix(0.22, 0.13, isFoxtail);
      float emerge = smoothstep(startEmerge + pSeed * 0.05, startEmerge + 0.11 + pSeed * 0.05, uSeason);
      float winterPersist = 1.0 - smoothstep(0.86 + pSeed * 0.05, 0.96 + pSeed * 0.03, uSeason) * 0.52;
      sizeScale = emerge * winterPersist;

      if (kind < 3.5) {
        // Timothy Grass: fresh sage-green -> glowing honey-wheat gold (9260.jpg) -> pale weathered straw
        albedo = mix(albedo, vec3(0.84, 0.68, 0.28), hay * 0.85);
        albedo = mix(albedo, vec3(0.54, 0.46, 0.28), win * 0.72);
      } else if (kind < 4.5) {
        // Meadow Foxtail: fresh cream/cinnamon anthers -> golden-buff -> bleached silver-tan winter plumes
        albedo = mix(albedo, vec3(0.76, 0.56, 0.24), hay * 0.65);
        albedo = mix(albedo, vec3(0.52, 0.44, 0.30), win * 0.72);
      } else if (kind < 5.5) {
        // Quaking Grass: purplish-cream lockets ripen into luminous golden champagne-parchment pendants (9259.jpg!)
        albedo = mix(albedo, vec3(0.94, 0.76, 0.46), hay * 0.82);
        albedo = mix(albedo, vec3(0.56, 0.46, 0.32), win * 0.68);
      } else {
        // Feather Oat-Grass: silver-ivory flags & silky golden-silver feather plumes gleam warm champagne in Late Summer!
        albedo = mix(albedo, vec3(0.96, 0.84, 0.52), hay * 0.65);
        albedo = mix(albedo, vec3(0.66, 0.58, 0.42), win * 0.65);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // Tall curved stalks, panicle threads & basal meadow skirt (kind=1, 2)
      float springGrow = mix(0.60, 1.0, smoothstep(0.05, 0.24, uSeason));
      float winterMat  = 1.0 - win * 0.22;
      pos.y *= springGrow * winterMat;
      if (kind < 1.5) {
        albedo = mix(albedo, vec3(0.14, 0.48, 0.05), spr * 0.22);
        vec3 goldenStalk = mix(vec3(0.54, 0.46, 0.12), vec3(0.64, 0.50, 0.16), variant);
        albedo = mix(albedo, goldenStalk, hay * 0.68 * (0.40 + 0.60 * flex));
        albedo = mix(albedo, vec3(0.46, 0.34, 0.12), aut * 0.66);
        albedo = mix(albedo, vec3(0.32, 0.26, 0.14), win * 0.72);
      } else {
        albedo = mix(albedo, vec3(0.64, 0.48, 0.26), hay * 0.65);
      }
    }
  }

  // --- 2. SWEEPING LONG-STALK WIND BOWING + SIGNATURE QUAKING-GRASS RAPID QUIVER! ---
  float rippleCrest = 0.0;
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.45 + pos.z * 0.65;
    float primaryWave = sin(waveCoord - uTime * (1.55 + uWind * 2.9));
    float crossGust   = sin(waveCoord * 1.85 - uTime * (2.6 + uWind * 3.8) + pos.z * 1.4);
    float gustEnv     = 0.20 + 0.80 * (0.5 + 0.5 * (primaryWave * 0.68 + crossGust * 0.32));
    rippleCrest = clamp(0.5 + 0.5 * primaryWave, 0.0, 1.0) * flex;

    float bend = (0.028 + uWind * 0.26) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.30, bend * bend * 0.68);

    // Signature Briza (Quaking Grass) rapid micro-quiver on every individual hanging heart locket!
    if (kind > 4.5 && kind < 5.5) {
      float qFreq = 8.5 + uWind * 9.0;
      float qAmp = (0.004 + uWind * 0.011);
      pos.x += sin(uTime * qFreq + pSeed * 41.0) * qAmp;
      pos.z += cos(uTime * (qFreq * 1.17) + pSeed * 29.0) * qAmp;
      pos.y += sin(uTime * (qFreq * 1.45) + pSeed * 19.0) * (qAmp * 0.45);
    }
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.65 : 0.82), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. RADIANT BACKLIT PLUME HALOS & RAKING SUNLIGHT (9259, 9260, 9261, 9264.jpg!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);
  float isStalk = (kind > 0.5 && kind < 2.5) ? 1.0 : 0.0;
  float isPlume = (kind > 2.5) ? 1.0 : 0.0;

  // Foxtail & Feather plumes catch intense luminous silver-gold backlit halos like 9261.jpg & 9264.jpg!
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.2);
  float rimHalo   = pow(1.0 - abs(dot(N, V)), 1.9) * max(L.y + 0.26, 0.0);
  float haloBoost = (kind > 3.5) ? 1.30 : 1.0;
  float sss = (isStalk * 0.95 + isPlume * haloBoost) * (backLight * (0.28 + 0.38 * flex) + rimHalo * (0.16 + 0.24 * rippleCrest)) * max(L.y + 0.26, 0.0);

  vec3 stalkHemi = mix(vec3(0.008, 0.026, 0.006), uSkyCol * 0.36 + vec3(0.04, 0.09, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 plumeHemi = mix(vec3(0.16, 0.14, 0.10), uSkyCol * 0.48 + vec3(0.22, 0.20, 0.14), N.y * 0.5 + 0.5) * 0.62;
  vec3 soilHemi  = mix(vec3(0.03, 0.028, 0.018), uSkyCol * 0.32 + vec3(0.04, 0.038, 0.022), N.y * 0.5 + 0.5) * 0.42;
  vec3 hemi = mix(mix(stalkHemi, plumeHemi, isPlume), soilHemi, (kind < 0.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.28, isStalk + isPlume);
  vec3 sssTint = mix(vec3(0.42, 0.74, 0.12), vec3(0.96, 0.86, 0.54), isPlume);
  vec3 lit = albedo * (hemi + direct) + (albedo * 0.72 + vec3(0.12, 0.14, 0.06) * isPlume) * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.18);
  float maxPx = (kind < 0.5) ? 7.0 : ((kind > 1.5 && kind < 2.5) ? 8.0 : ((kind > 2.5) ? 15.0 : 12.0));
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

const PURE_TALL_SEED_FS = `#version 300 es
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

    if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      float bgMult = mix(0.58, 0.86, vSatin);
      float fgMult = mix(1.14, 1.08, vSatin);
      outColor = vec4(mix(vColor * bgMult, min(vColor * fgMult + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 2.5) {
      // Razor-slender continuous tall grass blades, curved stalks & hair-fine panicle threads!
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.085 && ink < 0.36) discard;
      vec3 col = mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink));
      outColor = vec4(col, 1.0);
    } else if (vKind > 4.5 && vKind < 5.5) {
      // Quaking Grass puffed papery heart lockets (opaque rounded shield with striated glyph sheen!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.30 && ink < 0.28) discard;
      vec3 bgLk = vColor * 0.84;
      vec3 fgLk = min(vColor * 1.16 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgLk, fgLk, smoothstep(0.24, 0.70, ink)), 1.0);
    } else {
      // Crisp fuzzy Timothy spikes, velvety Meadow Foxtail plumes & feathery Oat-Grass awns/plumes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.18 && ink < 0.34) discard;
      vec3 bgPl = vColor * 0.82;
      vec3 fgPl = min(vColor * 1.16 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPl, fgPl, smoothstep(0.26, 0.72, ink)), 1.0);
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
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode < 1.5) {
    float t = fract(ph + uTime * 0.08);
    p.y = 0.45 + sin(uTime * 1.2 + ph * 14.0) * 0.30 + t * 1.4;
    p.x += sin(uTime * 1.4 + ph * 20.0) * 0.6 + t * (0.9 + uWind * 2.4);
    p.z += cos(uTime * 1.1 + ph * 16.0) * 0.5;
    vColor = vec3(1.00, 0.95, 0.76);
    vGlyphId = 11.0;
    gl_PointSize = clamp((0.036 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 1.8, 4.2);
  } else if (uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(7.0, 0.0, t);
    p.x += t * (1.0 + uWind * 2.8);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.07 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(7.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.9 + t * uWind * 2.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.8;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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

export class TallSeedHeadsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: TallSeedLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private seedProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private seedVao: WebGLVertexArrayObject;
  private seedVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedTallSeedCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.22;
  private orbitDist = 3.5;
  private orbitTarget: [number, number, number] = [0, 0.48, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: TallSeedLabState = {
    seed: 20261212,
    view: 'margin',
    seasonPhase: 0.40, // Peak June Margin: Timothy cat's-tails, cinnamon/cream Foxtail, trembling Quaking lockets & silky Feather Oat plumes!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareStalks: false,
    pointCount: 0,
    stalkCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: TallSeedLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tier 3 Tall Seed-Heads Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.seedProg = compileProgram(gl, PURE_TALL_SEED_VS, PURE_TALL_SEED_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.seedVao = mkVao();
    this.seedVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateTier3TallSeedHeads(this.state.seed, this.state.view);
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
    const rng = createRng(99417);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 7.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 6.0;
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
    const strideBytes = TALL_SEED_HEADS_STRIDE * 4;
    gl.bindVertexArray(this.seedVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.seedVbo);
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
    this.state.stalkCount = this.cloud.stalkCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: TallSeedView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTier3TallSeedHeads(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: TallSeedView): void {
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

  public setWeather(w: TallSeedWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: TallSeedTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: TallSeedAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareStalks(): void {
    this.state.bareStalks = !this.state.bareStalks;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: TallSeedCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.22;
      this.orbitDist = r * 1.82;
    } else if (preset === 'plumes') {
      // Macro close-up right at seed-head height (0.66-0.76 m) showing Timothy, Foxtail, Quaking lockets & Oat plumes!
      this.orbitTarget = [...this.cloud.plumeTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.12;
      this.orbitDist = 1.05;
    } else if (preset === 'wind') {
      // Sweeping low-angle sunlit hillside view across the nodding plumes (9261, 9264.jpg!)
      this.orbitTarget = [cx, cy + 0.08, cz];
      this.orbitYaw = 0.94;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.44;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.92;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.50, 18.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.04, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.50, 18.0);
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
    let horizonCol: [number, number, number] = [0.68, 0.83, 0.96];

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
      Math.max(0.18, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.06, 150.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.16 :
      this.state.weather === 'breeze' ? 0.46 :
      this.state.weather === 'rain' ? 0.58 :
      this.state.weather === 'snow' ? 0.34 : 0.98;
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

    // 2. Sunlit Hill-Slope Ground Disc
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

    // 3. 100% Pure 3D ASCII Tier 3 Tall Seed-Heads Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.seedProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.seedProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.seedProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uBareMode'), this.state.bareStalks ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.seedProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.seedProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.seedProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.seedProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.seedProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.seedVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Sunlit Seed/Pollen Motes OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.bareStalks && this.state.seasonPhase > 0.25 && this.state.seasonPhase < 0.72) pMode = 1.0;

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
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
      gl.bindVertexArray(this.partVao);
      gl.drawArrays(gl.POINTS, 0, pMode < 1.5 ? 160 : this.partCount);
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
