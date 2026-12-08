// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 1: Base Carpet
// Perennial Ryegrass (Lolium perenne), White/Red Clover Mats (Trifolium repens / T. pratense),
// Creeping Thyme (Thymus polytrichus) & Wild Strawberry Runners (Fragaria vesca)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Turf Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on humus/runners/blades/clovers/thyme/blossoms/strawberries:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on dark moist meadow humus soil crumbs,
//     creeping reddish strawberry stolons, fine woody thyme runners & glossy ruby-red wild strawberries;
//     crisp slender/leafy ASCII cutouts (ZERO circular '@' bubbles!) on Perennial Ryegrass blades,
//     trifoliate White/Red Clover rosettes with pale silvery-white V-chevron watermarks, billowing
//     lime-emerald Creeping Thyme micro-leaves, pleated serrated Wild Strawberry fronds, spherical
//     white & rosy-magenta clover pom-poms, misty lilac thyme tufts & 5-petal white strawberry flowers!
//   - Authentic Tier 1 Height (0.05 – 0.15 m) & Traveling Meadow Wind-Wave Motion (9207-9216.jpg):
//       * Perennial Ryegrass: Dense slender arching emerald blades (0.07–0.15 m) shooting up cleanly
//         through lower clover mats, rippling in continuous traveling wind waves across the turf!
//       * White & Red Clover Mats: Overlapping 120° trifoliate rosettes with signature pale V-chevron
//         leaf markings, topped with spherical creamy-white & rosy-magenta clover pom-pom flower heads!
//       * Creeping Thyme: Ultra-low (0.03–0.08 m) aromatic cushion of tiny opposite bright yellow-green
//         oval micro-leaves & woody runners spilling over rich dark humus, bursting with lilac-pink blooms!
//       * Wild Strawberry Runners: Creeping reddish stolons threading through grass and dark humus,
//         bearing pleated serrated 3-leaflet fronds, 5-petal pure white blooms with golden centers, and
//         glossy nodding conical ruby-red wild strawberries dotted with golden achenes!
//   - 4 Distinct Ecological Turf Patches (+ Cleanly Spaced All 4 Turf Showcase):
//       1. Mixed Carpet (Default): Authentic 0°–24° meadow base combining Ryegrass, Clover, Thyme & Strawberry.
//       2. Rye & Clover: Lush emerald Perennial Ryegrass interwoven with White/Red Clover & pom-pom blooms.
//       3. Creeping Thyme: Billowing lime-emerald thyme mat with tiny woody runners over dark humus & lilac blooms.
//       4. Wild Strawberry: Creeping stolon runners with white 5-petal blossoms, ruby strawberries & short grass.

export type BaseCarpetView = 'all' | 'mixed' | 'clover' | 'thyme' | 'strawberry';
export type BaseCarpetWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BaseCarpetTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BaseCarpetCamPreset = 'hero' | 'macro' | 'top' | 'wind';
export type BaseCarpetAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BaseCarpetLabState {
  seed: number;
  view: BaseCarpetView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BaseCarpetWeather;
  timePreset: BaseCarpetTimePreset;
  camPreset: BaseCarpetCamPreset;
  asciiMode: BaseCarpetAsciiMode;
  bareHumus: boolean;
  pointCount: number;
  tuftCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = dark moist humus soil crumbs, creeping reddish strawberry stolons & woody thyme stems
//                          1 = Perennial Ryegrass slender emerald blades (0.07-0.15 m) & fine seed spikes
//                          2 = White/Red Clover trifoliate leaves (with pale V-chevrons) & Creeping Thyme micro-leaves
//                          3 = Wild Strawberry pleated serrated trifoliate leaves (crimson-bronze in Autumn!)
//                          4 = White Clover creamy-white pom-poms, Red Clover rosy-magenta heads & lilac Thyme blooms
//                          5 = Wild Strawberry 5-petal pure white blooms + glowing golden center (Spring/Early Summer)
//                          6 = Glossy ruby-red nodding Wild Strawberries with tiny golden achenes (Summer)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BASE_CARPET_STRIDE = 15;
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

export interface GeneratedBaseCarpetCloud {
  data: Float32Array;
  pointCount: number;
  tuftCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateTier1BaseCarpet(seed: number, view: BaseCarpetView): GeneratedBaseCarpetCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let tuftCount = 0;

  // High detail solo (~185k-235k pts), buttery mobile 60 FPS in All 4 Turf (~430k pts)
  const dens = view === 'all' ? 0.44 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Gentle organic meadow micro-undulation (0°–12° micro-hummocks so turf feels genuinely alive!)
  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dist = Math.hypot(wx - cx, wz - cz) / Math.max(0.4, rad);
    const edgeFade = clamp(1.0 - Math.pow(dist, 2.6), 0, 1);
    const h = (fbm3(wx * 1.15 + 2.1, 0.3, wz * 1.15 - 1.7) - 0.35) * 0.055;
    return Math.max(0.0, h * edgeFade);
  };

  // ===========================================================================
  // 1. RICH DARK MEADOW HUMUS BED & FINE PEAT CRUMBS (peeking through gaps — 9214, 9216.jpg!)
  // ===========================================================================
  const emitDarkHumusBed = (cx: number, cz: number, rad: number, budget: number) => {
    const nPts = Math.round(budget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const rf = Math.sqrt((i + rng()) / nPts);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const lobe = 1.0 + 0.14 * Math.sin(a * 3.0 + cx) + 0.08 * Math.cos(a * 5.0 - cz);
      const wx = cx + Math.cos(a) * rad * rf * lobe;
      const wz = cz + Math.sin(a) * rad * rf * lobe;
      const gy = microY(wx, wz, cx, cz, rad);
      const n = fbm3(wx * 4.2, 0.5, wz * 4.2);
      const grain = 0.82 + rng() * 0.28;
      // Rich moist dark brown-black humus loam with tiny dry root/peat flecks (9214, 9216.jpg!)
      const isDryLitter = n > 0.66 && rng() < 0.30;
      const r = (isDryLitter ? 0.17 : mix(0.032, 0.095, n)) * grain;
      const g = (isDryLitter ? 0.12 : mix(0.024, 0.068, n)) * grain;
      const b = (isDryLitter ? 0.065 : mix(0.015, 0.042, n)) * grain;
      pushPt(wx, gy + 0.004 + rng() * 0.008, wz,
        (rng() - 0.5) * 0.25, 0.96, (rng() - 0.5) * 0.25,
        r, g, b, 0, isDryLitter ? 7 : 3, rRange(0.022, 0.034), 0.0, rng(), 0.48);
    }
  };

  // ===========================================================================
  // 2. SPECIES-ACCURATE TIER 1 BOTANICAL EMITTERS (0.05 – 0.15 m EXACT SCALE!)
  // ===========================================================================

  // 2A. PERENNIAL RYEGRASS TUFT (Lolium perenne — 9207, 9211, 9213.jpg!)
  //     Slender, glossy, sharply pointed emerald blades curving gracefully (0.07 – 0.15 m) with deep shaded bases!
  const emitRyegrassTuft = (wx: number, gy: number, wz: number, blades: number, heightScale: number, sunMix: number) => {
    tuftCount++;
    const pSeed = rng();
    const hueShift = rng();
    for (let b = 0; b < blades; b++) {
      const a = (b / blades) * Math.PI * 2 + rRange(-0.45, 0.45);
      const ca = Math.cos(a), sa = Math.sin(a);
      const bx0 = wx + ca * rRange(0.004, 0.028);
      const bz0 = wz + sa * rRange(0.004, 0.028);
      const bladeH = rRange(0.068, 0.148) * heightScale;
      const arch = bladeH * rRange(0.32, 0.82);
      const isSeedSpike = (b === 0 && heightScale > 0.95 && rng() < 0.05);
      const segs = 4;

      for (let k = 1; k <= segs; k++) {
        const t = k / segs;
        const px = bx0 + ca * (t * t * arch);
        const py = gy + Math.sin(t * Math.PI * 0.58) * bladeH;
        const pz = bz0 + sa * (t * t * arch);
        const [nx, ny, nz] = normalize3(ca * t * 0.45, 0.90, sa * t * 0.45);
        // Deep dark shadowed humus base -> glossy vibrant emerald ryegrass blade tip (9207, 9213.jpg!)
        const sh = clamp(Math.pow(sunMix, 1.35) * mix(0.18, 1.12, Math.pow(t, 0.85)), 0.08, 1.18);
        const r = (isSeedSpike && k >= 3 ? 0.44 : mix(0.015, 0.145, t) * (0.86 + hueShift * 0.26)) * sh;
        const g = (isSeedSpike && k >= 3 ? 0.46 : mix(0.055, 0.385, t) * (0.88 + hueShift * 0.22)) * sh;
        const bl = (isSeedSpike && k >= 3 ? 0.10 : mix(0.008, 0.048, t) * (0.86 + hueShift * 0.24)) * sh;

        // Crisp vertical/slender blade glyphs ('|', 'I', '^', 'v') — ZERO circular blobs!
        const gId = isSeedSpike && k >= 3 ? 8 : (k === segs ? 15 : (k === 1 ? 7 : 12));
        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          1, gId, mix(0.014, 0.009, t), t * t * 0.92, pSeed, isSeedSpike ? 0.92 : hueShift * 0.72);
      }
    }
  };

  // 2B. TRIFOLIATE WHITE / RED CLOVER ROSETTE + PALE V-CHEVRON MARKINGS + SPHERICAL POM-POM BLOOMS (9207, 9208, 9210, 9212, 9213, 9215.jpg!)
  const emitCloverRosette = (
    wx: number, gy: number, wz: number,
    isRedClover: boolean,
    withBloom: boolean,
    sunMix: number
  ) => {
    tuftCount++;
    const pSeed = rng();
    const hue = rng();
    const leafH = gy + (isRedClover ? rRange(0.062, 0.105) : rRange(0.036, 0.074));
    const leafletR = isRedClover ? rRange(0.022, 0.032) : rRange(0.015, 0.024);
    const rot0 = rng() * Math.PI * 2;
    const flex = clamp((leafH - gy) * 4.5, 0.15, 0.65);
    const leafGlyphs = [2, 3, 4, 8, 9];

    // Slender dark-green petiole stalk rising from the dark humus mat
    pushPt(wx, mix(gy, leafH, 0.50), wz, 0, 0.85, 0.25,
      0.018 * sunMix, 0.085 * sunMix, 0.012 * sunMix,
      2, 7, 0.008, flex * 0.45, pSeed, 0.40);

    // 3 Signature Trifoliate Leaflets at exact 120° spacing (9207, 9212, 9213, 9215.jpg!)
    for (let l = 0; l < 3; l++) {
      const la = rot0 + (l / 3) * Math.PI * 2 + (rng() - 0.5) * 0.12;
      const ca = Math.cos(la), sa = Math.sin(la);
      const tiltY = rRange(-0.004, 0.008);
      const [lnx, lny, lnz] = normalize3(ca * 0.26, 0.94, sa * 0.26);

      // Leaflet outer green blade + unmistakable pale silvery-white V-chevron watermark in the middle (9213, 9215.jpg!)
      const sh = clamp(Math.pow(sunMix, 1.30) * rRange(0.74, 1.08), 0.18, 1.15);
      const baseR = (isRedClover ? 0.052 : 0.062) * (0.86 + hue * 0.24) * sh;
      const baseG = (isRedClover ? 0.245 : 0.285) * (0.88 + hue * 0.22) * sh;
      const baseB = (isRedClover ? 0.042 : 0.044) * (0.86 + hue * 0.24) * sh;

      // Inner pale V-chevron crescent highlight (variant = 0.78 marks chevron!)
      const cx = wx + ca * (leafletR * 0.52);
      const cy = leafH + tiltY * 0.5 + 0.002;
      const cz = wz + sa * (leafletR * 0.52);
      pushPt(cx, cy, cz, lnx, lny, lnz,
        mix(baseR, 0.46 * sh, 0.55), mix(baseG, 0.60 * sh, 0.55), mix(baseB, 0.36 * sh, 0.55),
        2, 15, leafletR * 0.72, flex, pSeed, 0.78);

      // Outer rounded emerald clover leaflet blade
      const ox = wx + ca * (leafletR * 1.05);
      const oy = leafH + tiltY;
      const oz = wz + sa * (leafletR * 1.05);
      pushPt(ox, oy, oz, lnx, lny, lnz, baseR, baseG, baseB,
        2, leafGlyphs[(l + Math.floor(hue * 5)) % leafGlyphs.length],
        leafletR * 1.08, flex, pSeed, 0.50);
    }

    // Spherical Clover Flower Pom-Pom perched cleanly above the trifoliate mat (9208, 9210, 9212, 9215.jpg!)
    if (withBloom) {
      const stemLeanX = (rng() - 0.5) * 0.026, stemLeanZ = (rng() - 0.5) * 0.026;
      const bloomH = leafH + (isRedClover ? rRange(0.032, 0.056) : rRange(0.024, 0.048));
      const bx = wx + stemLeanX, bz = wz + stemLeanZ;
      const bFlex = clamp((bloomH - gy) * 5.2, 0.28, 0.85);

      // Thin upright flower stalk
      pushPt(mix(wx, bx, 0.5), mix(leafH, bloomH, 0.5), mix(wz, bz, 0.5),
        0, 0.9, 0.2, 0.04 * sunMix, 0.16 * sunMix, 0.025 * sunMix,
        4, 7, 0.007, bFlex * 0.6, pSeed, isRedClover ? 0.62 : 0.18);

      // 8-point fluffy spherical clover pom-pom head!
      //   White Clover (Trifolium repens): luminous creamy-white florets with subtle blush-pink/sage base (9208, 9212.jpg!)
      //   Red Clover (Trifolium pratense): rich fluffy rosy-magenta / violet-pink globular dome (9215.jpg!)
      const headRad = isRedClover ? rRange(0.016, 0.022) : rRange(0.011, 0.016);
      const nFl = isRedClover ? 10 : 7;
      for (let f = 0; f < nFl; f++) {
        const fa = f * 2.39996 + rng() * 0.4;
        const elev = (f === 0) ? 1.0 : mix(-0.15, 0.85, f / nFl);
        const hRad = Math.sqrt(Math.max(0, 1.0 - elev * elev)) * headRad;
        const fx = bx + Math.cos(fa) * hRad;
        const fy = bloomH + elev * headRad * (isRedClover ? 1.18 : 0.92);
        const fz = bz + Math.sin(fa) * hRad;
        const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.5, Math.max(0.35, elev), Math.sin(fa) * 0.5);

        let r: number, g: number, b: number;
        if (isRedClover) {
          // Vibrant rosy-magenta -> pale lavender-pink tips (9215.jpg!)
          const tip = clamp(elev * 0.6 + 0.4, 0, 1);
          r = mix(0.66, 0.94, tip);
          g = mix(0.16, 0.46, tip);
          b = mix(0.52, 0.78, tip);
        } else {
          // Creamy ivory-white florets with subtle warm pinkish/sage tint at base (9208, 9210, 9212.jpg!)
          const isBlush = (f >= nFl - 2 && rng() < 0.55);
          r = isBlush ? 0.94 : 0.99;
          g = isBlush ? 0.78 : 0.97;
          b = isBlush ? 0.78 : 0.88;
        }
        pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
          4, (f === 0 ? 8 : 9), headRad * 0.98, bFlex, pSeed, isRedClover ? 0.68 : 0.25);
      }
    }
  };

  // 2C. BILLOWING CREEPING THYME MICRO-LEAF MAT (Thymus polytrichus — 9214.jpg!)
  //     Ultra-low (0.025 – 0.085 m) aromatic cushion of tiny opposite bright yellow-green oval micro-leaves
  //     & threadlike woody creeping runners spilling over dark moist humus, dotted with misty lilac blooms!
  const emitCreepingThymePatch = (cx: number, cz: number, radX: number, radZ: number, patchCenterX: number, patchCenterZ: number, patchRad: number, densityMult = 1.0) => {
    const nShoots = Math.round(2400 * dens * densityMult * clamp((radX * radZ) / 0.85, 0.35, 1.8));
    const golden = 2.39996323;
    const microGlyphs = [2, 3, 4, 8, 9, 14, 15];

    // Fine threadlike woody creeping thyme runners visible at the dark humus perimeter (exact 9214.jpg edge detail!)
    const nRunners = Math.round(18 * Math.sqrt(dens));
    for (let r = 0; r < nRunners; r++) {
      const a = (r / nRunners) * Math.PI * 2 + rng() * 0.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      const len = rRange(0.88, 1.18);
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const rx = cx + ca * radX * (0.45 + 0.68 * t * len) + Math.sin(t * 5.0 + r) * 0.03;
        const rz = cz + sa * radZ * (0.45 + 0.68 * t * len) + Math.cos(t * 4.5 + r) * 0.03;
        const gy = microY(rx, rz, patchCenterX, patchCenterZ, patchRad);
        pushPt(rx, gy + 0.010, rz, 0, 0.95, 0.1, 0.20, 0.14, 0.10, 0, 7, 0.008, 0.0, rng(), 0.56);
      }
    }

    for (let i = 0; i < nShoots; i++) {
      const rf = Math.sqrt((i + rng()) / nShoots);
      const a = i * golden + (rng() - 0.5) * 0.48;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lobe = 1.0 + 0.22 * Math.sin(a * 3.0 + cx * 2.1) + 0.14 * Math.cos(a * 5.0 - cz * 1.9);
      const wx = cx + ca * radX * rf * lobe;
      const wz = cz + sa * radZ * rf * lobe;
      const gy = microY(wx, wz, patchCenterX, patchCenterZ, patchRad);

      const pillow = fbm3(wx * 4.2 + 1.3, 0.4, wz * 4.2 - 2.1);
      const dome = Math.pow(Math.max(0, Math.cos(rf * Math.PI * 0.5)), 0.68);
      const topY = gy + 0.018 + dome * 0.056 * (0.62 + 0.55 * pillow);
      const [nx, ny, nz] = normalize3(ca * rf * 0.45, mix(0.96, 0.48, rf), sa * rf * 0.45);
      const ao = clamp(0.14 + 0.48 * pillow + 0.38 * dome, 0.10, 0.98);
      const pSeed = rng();
      const hue = rng();
      const flex = clamp(0.08 + 0.24 * dome, 0.06, 0.32);

      // Deep shaded under-foliage core (hides gaps in the thick thyme cushion)
      const coreT = clamp(Math.pow(ao, 2.15) * 0.42, 0, 1);
      pushPt(wx, topY - 0.012, wz, nx, ny, nz,
        mix(0.012, 0.065, coreT), mix(0.032, 0.135, coreT), mix(0.005, 0.020, coreT),
        2, 3, 0.022, flex * 0.6, pSeed, 0.12);

      // 4 tiny crisp opposite oval bright lime-to-emerald thyme micro-leaves (exact 9214.jpg foliage!)
      const rot = rng() * Math.PI;
      for (let m = 0; m < 4; m++) {
        const ma = rot + m * 1.5708 + (rng() - 0.5) * 0.25;
        const md = rRange(0.007, 0.017);
        const mx = wx + Math.cos(ma) * md;
        const my = topY + (m >= 2 ? 0.008 : 0.002) + rng() * 0.006;
        const mz = wz + Math.sin(ma) * md;
        const sh = clamp(Math.pow(ao, 1.55) * (m >= 2 ? 1.04 : 0.78), 0.15, 1.15);
        // Signature bright fresh yellow-green / lime-emerald thyme leaf palette (9214.jpg!)
        const r = mix(0.045, 0.245, sh) * (0.86 + hue * 0.24);
        const g = mix(0.115, 0.445, sh) * (0.88 + hue * 0.22);
        const b = mix(0.012, 0.055, sh) * (0.86 + hue * 0.24);
        pushPt(mx, my, mz, nx, ny, nz, r, g, b,
          2, microGlyphs[(i + m) % microGlyphs.length], rRange(0.012, 0.017), flex, pSeed, 0.16);
      }

      // Misty lilac-pink summer Creeping Thyme flower clusters dotting the sunlit crests (variant = 0.88 marks thyme bloom!)
      if (pillow > 0.52 && dome > 0.35 && rng() < 0.14) {
        for (let tf = 0; tf < 3; tf++) {
          const ta = tf * 2.1 + rng() * 0.6;
          pushPt(wx + Math.cos(ta) * 0.009, topY + 0.016 + (tf === 0 ? 0.005 : 0.0), wz + Math.sin(ta) * 0.009,
            nx * 0.4, 0.94, nz * 0.4,
            mix(0.76, 0.92, hue), mix(0.32, 0.54, hue), mix(0.68, 0.88, hue),
            4, 9, 0.012, flex + 0.12, pSeed, 0.88);
        }
      }
    }
  };

  // 2D. WILD STRAWBERRY RUNNER PLANTLET (Fragaria vesca — 9209, 9216.jpg!)
  //     Reddish creeping stolon runners, pleated finely-serrated bright-green 3-leaflet fronds,
  //     5-petal pure white saucer blooms with glowing golden centers & glossy ruby-red wild strawberries!
  const emitWildStrawberryPlant = (
    wx: number, gy: number, wz: number,
    sunMix: number,
    withBloom: boolean,
    withBerry: boolean
  ) => {
    tuftCount++;
    const pSeed = rng();
    const hue = rng();
    const leafGlyphs = [1, 2, 3, 4, 5, 8, 9];
    const nFronds = rng() < 0.6 ? 5 : 4;
    const rotBase = rng() * Math.PI * 2;

    // 1. 4-to-5 Pleated Serrated Trifoliate Wild Strawberry Fronds (0.05 – 0.13 m tall — 9209, 9216.jpg!)
    for (let f = 0; f < nFronds; f++) {
      const fa = rotBase + (f / nFronds) * Math.PI * 2 + rRange(-0.28, 0.28);
      const ca = Math.cos(fa), sa = Math.sin(fa);
      const reach = rRange(0.055, 0.105);
      const fH = gy + rRange(0.048, 0.118);
      const hubX = wx + ca * reach, hubZ = wz + sa * reach;
      const flex = clamp((fH - gy) * 4.2, 0.18, 0.68);

      // Slender reddish-green strawberry petiole stem
      for (let st = 1; st <= 2; st++) {
        const tm = st / 3;
        pushPt(mix(wx, hubX, tm), mix(gy + 0.008, fH, tm), mix(wz, hubZ, tm),
          0, 0.9, 0.2, 0.16, 0.20, 0.07, 0, 7, 0.007, flex * tm, pSeed, 0.62);
      }

      // 3 Pleated Broadly Oval Serrated Leaflets per frond (middle + left + right — 9216.jpg!)
      const sideX = -sa, sideZ = ca;
      const leafletDirs: Array<[number, number, number]> = [
        [ca, sa, 0.036],
        [ca * 0.25 + sideX * 0.96, sa * 0.25 + sideZ * 0.96, 0.032],
        [ca * 0.25 - sideX * 0.96, sa * 0.25 - sideZ * 0.96, 0.032],
      ];
      for (let l = 0; l < 3; l++) {
        const [ldx, ldz, lLen] = leafletDirs[l];
        const [lnx, lny, lnz] = normalize3(ldx * 0.28, 0.92, ldz * 0.28);
        for (let m = 0; m < 2; m++) {
          const tm = (m + 0.45) / 2;
          const sh = clamp(Math.pow(sunMix, 1.35) * mix(0.68, 1.08, tm), 0.18, 1.15);
          // Fresh bright yellow-emerald pleated strawberry leaf (9209, 9216.jpg!)
          const r = mix(0.042, 0.155, tm) * (0.86 + hue * 0.24) * sh;
          const g = mix(0.145, 0.365, tm) * (0.88 + hue * 0.22) * sh;
          const b = mix(0.018, 0.052, tm) * (0.86 + hue * 0.24) * sh;
          pushPt(hubX + ldx * (tm * lLen), fH + (m === 0 ? 0.003 : -0.004), hubZ + ldz * (tm * lLen),
            lnx, lny, lnz, r, g, b,
            3, m === 1 ? 14 : leafGlyphs[(f + l) % leafGlyphs.length],
            m === 0 ? 0.025 : 0.019, flex, pSeed, hue);
        }
      }
    }

    // 2. Signature 5-Petal Pure White Wild Strawberry Blooms with Glowing Golden Centers (9216.jpg!)
    if (withBloom) {
      const nBlooms = rng() < 0.55 ? 2 : 1;
      for (let bl = 0; bl < nBlooms; bl++) {
        const ba = rng() * Math.PI * 2;
        const bx = wx + Math.cos(ba) * rRange(0.03, 0.085);
        const bz = wz + Math.sin(ba) * rRange(0.03, 0.085);
        const by = gy + rRange(0.082, 0.132);
        const bFlex = 0.65;
        const bRad = rRange(0.016, 0.022);
        // Flower stalk
        pushPt(mix(wx, bx, 0.5), mix(gy + 0.02, by, 0.5), mix(wz, bz, 0.5),
          0, 0.9, 0.2, 0.10, 0.24, 0.05, 5, 7, 0.007, 0.35, pSeed, 0.10);
        // Bright sunny golden-yellow central boss (variant = 0.18 marks gold center!)
        pushPt(bx, by + 0.003, bz, 0, 1, 0, 1.00, 0.80, 0.04, 5, 0, 0.012, bFlex, pSeed, 0.18);
        // 5 distinct pure-white saucer petals at exact 72° spacing!
        const r0 = rng() * Math.PI * 2;
        for (let p = 0; p < 5; p++) {
          const pa = r0 + (p / 5) * Math.PI * 2;
          pushPt(bx + Math.cos(pa) * bRad, by + 0.001, bz + Math.sin(pa) * bRad,
            Math.cos(pa) * 0.22, 0.96, Math.sin(pa) * 0.22,
            1.00, 0.99, 0.96, 5, 8, 0.014, bFlex, pSeed, 0.88);
        }
      }
    }

    // 3. Nodding Glossy Conical Ruby-Red Wild Strawberries on Arching Pink-Red Pedicels (exact 9209.jpg detail!)
    if (withBerry) {
      const nBerries = rng() < 0.60 ? 2 : 1;
      for (let br = 0; br < nBerries; br++) {
        const ba = rng() * Math.PI * 2;
        const ca = Math.cos(ba), sa = Math.sin(ba);
        const dist = rRange(0.055, 0.115);
        const bx = wx + ca * dist;
        const bz = wz + sa * dist;
        const topY = gy + rRange(0.052, 0.088);
        const bFlex = 0.50;
        // Arching reddish fruit pedicel
        pushPt(mix(wx, bx, 0.55), topY + 0.018, mix(wz, bz, 0.55),
          0, 0.9, 0.2, 0.42, 0.14, 0.10, 6, 7, 0.007, 0.30, pSeed, 0.12);
        // Tiny green star calyx cap on top of berry
        pushPt(bx, topY + 0.008, bz, 0, 1, 0, 0.12, 0.34, 0.06, 6, 8, 0.012, bFlex, pSeed, 0.18);
        // 4-point plump glossy conical ruby-red wild strawberry (9209.jpg!)
        for (let k = 0; k < 4; k++) {
          const tf = k / 3;
          const isSeed = (k === 1 && rng() < 0.45);
          pushPt(bx + (k === 1 ? 0.004 : (k === 2 ? -0.004 : 0.0)), topY - tf * 0.022, bz,
            ca * 0.45, 0.72, sa * 0.45,
            isSeed ? 0.96 : 0.96,
            isSeed ? 0.72 : mix(0.10, 0.04, tf),
            isSeed ? 0.14 : 0.06,
            6, 0, mix(0.016, 0.009, tf), bFlex, pSeed, 0.92);
        }
      }
    }
  };

  // Creeping reddish Fragaria stolon runner linking daughter strawberry plantlets across the humus!
  const emitStrawberryRunnerLine = (x0: number, z0: number, x1: number, z1: number, cx: number, cz: number, rad: number) => {
    const steps = 10;
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const rx = mix(x0, x1, t) + Math.sin(t * Math.PI) * (rng() - 0.5) * 0.04;
      const rz = mix(z0, z1, t) + Math.sin(t * Math.PI) * (rng() - 0.5) * 0.04;
      const gy = microY(rx, rz, cx, cz, rad) + 0.014 + Math.sin(t * Math.PI) * 0.016;
      pushPt(rx, gy, rz, 0, 0.95, 0.2, 0.44, 0.14, 0.12, 0, 7, 0.008, 0.10, rng(), 0.72);
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL TIER 1 TURF PATCHES (+ ALL 4 TURF!)
  // ===========================================================================
  const buildMixedCarpetPatch = (cx: number, cz: number, rad: number) => {
    // Rich living 0°–24° meadow base carpet: dark humus bed + Perennial Ryegrass + White/Red Clover + Creeping Thyme + Wild Strawberry!
    emitDarkHumusBed(cx, cz, rad, 9500);
    const golden = 2.39996323;

    // 1. Dense Perennial Ryegrass emerald matrix with subtle organic gaps where clover & thyme shine!
    const nGrass = Math.round(2350 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const lobe = 1.0 + 0.12 * Math.sin(a * 3.0 + cx) + 0.07 * Math.cos(a * 5.0 - cz);
      const wx = cx + Math.cos(a) * rad * rf * lobe;
      const wz = cz + Math.sin(a) * rad * rf * lobe;
      const thymeZone = Math.hypot(wx - (cx - rad * 0.44), wz - (cz + rad * 0.34));
      if (thymeZone < rad * 0.36 && rng() < 0.78) continue; // Let the Creeping Thyme cushion breathe cleanly!
      const gy = microY(wx, wz, cx, cz, rad);
      const patchNoise = fbm3(wx * 2.2, 0.4, wz * 2.2);
      const sunMix = clamp(0.45 + 0.55 * patchNoise, 0.28, 1.0);
      emitRyegrassTuft(wx, gy, wz, rng() < 0.55 ? 4 : 3, mix(0.76, 1.12, patchNoise), sunMix);
    }

    // 2. Lush interlocking White & Red Clover mat woven right through the ryegrass (9207, 9208, 9210.jpg!)
    const nClover = Math.round(1650 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.50;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const thymeZone = Math.hypot(wx - (cx - rad * 0.44), wz - (cz + rad * 0.34));
      if (thymeZone < rad * 0.34) continue;
      const cloverDrift = fbm3(wx * 1.9 + 4.1, 0.5, wz * 1.9 - 3.2);
      if (cloverDrift < 0.26) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const isRed = cloverDrift > 0.64 && rng() < 0.45;
      emitCloverRosette(wx, gy, wz, isRed, rng() < (isRed ? 0.16 : 0.14), clamp(0.55 + 0.45 * cloverDrift, 0.4, 1.0));
    }

    // 3. Aromatic Creeping Thyme cushion spilling over a dark humus pocket on the front-left shoulder (9214.jpg!)
    emitCreepingThymePatch(cx - rad * 0.44, cz + rad * 0.34, rad * 0.42, rad * 0.36, cx, cz, rad, 0.92);

    // 4. Creeping Wild Strawberry runner colony threading through the front-right turf (9209, 9216.jpg!)
    const nStraw = Math.round(44 * Math.sqrt(dens));
    let prevX = cx + rad * 0.38, prevZ = cz + rad * 0.22;
    for (let i = 0; i < nStraw; i++) {
      const a = (i / nStraw) * Math.PI * 2 + rng() * 0.5;
      const dist = Math.sqrt(rng()) * rad * 0.46;
      const sx = cx + rad * 0.36 + Math.cos(a) * dist;
      const sz = cz + rad * 0.18 + Math.sin(a) * dist;
      const gy = microY(sx, sz, cx, cz, rad);
      emitWildStrawberryPlant(sx, gy, sz, rRange(0.72, 1.0), rng() < 0.65, rng() < 0.72);
      if (i > 0 && Math.hypot(sx - prevX, sz - prevZ) < 0.42) {
        emitStrawberryRunnerLine(prevX, prevZ, sx, sz, cx, cz, rad);
      }
      prevX = sx; prevZ = sz;
    }
  };

  const buildRyeCloverPatch = (cx: number, cz: number, rad: number) => {
    // Classic Perennial Ryegrass + White & Red Clover tapestry (9207, 9208, 9210, 9211, 9213, 9215.jpg!)
    emitDarkHumusBed(cx, cz, rad, 8500);
    const golden = 2.39996323;

    const nGrass = Math.round(2850 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const lobe = 1.0 + 0.11 * Math.sin(a * 3.0 + cx) + 0.06 * Math.cos(a * 5.0 - cz);
      const wx = cx + Math.cos(a) * rad * rf * lobe;
      const wz = cz + Math.sin(a) * rad * rf * lobe;
      const gy = microY(wx, wz, cx, cz, rad);
      const pNoise = fbm3(wx * 2.1, 0.3, wz * 2.1);
      emitRyegrassTuft(wx, gy, wz, rng() < 0.60 ? 4 : 3, mix(0.80, 1.15, pNoise), clamp(0.48 + 0.52 * pNoise, 0.3, 1.0));
    }

    const nClover = Math.round(2350 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.50;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const gy = microY(wx, wz, cx, cz, rad);
      const cNoise = fbm3(wx * 1.8 - 2.4, 0.5, wz * 1.8 + 3.1);
      const isRed = cNoise > 0.56 && rng() < 0.48;
      emitCloverRosette(wx, gy, wz, isRed, rng() < (isRed ? 0.18 : 0.16), clamp(0.55 + 0.45 * cNoise, 0.4, 1.0));
    }
  };

  const buildCreepingThymePatch = (cx: number, cz: number, rad: number) => {
    // Aromatic Creeping Thyme mat spilling over rich dark brown humus with fine woody edge runners (exact 9214.jpg!)
    emitDarkHumusBed(cx, cz, rad * 1.06, 12500);
    emitCreepingThymePatch(cx - rad * 0.08, cz - rad * 0.06, rad * 0.88, rad * 0.78, cx, cz, rad, 1.85);
    emitCreepingThymePatch(cx + rad * 0.34, cz + rad * 0.24, rad * 0.56, rad * 0.52, cx, cz, rad, 1.15);
    // Occasional fine meadow grass blades poking naturally around the dark humus perimeter
    const nEdgeGrass = Math.round(320 * dens);
    for (let i = 0; i < nEdgeGrass; i++) {
      const a = rng() * Math.PI * 2;
      const rf = rRange(0.76, 1.04);
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const gy = microY(wx, wz, cx, cz, rad);
      emitRyegrassTuft(wx, gy, wz, 3, rRange(0.65, 0.95), rRange(0.65, 0.95));
    }
  };

  const buildWildStrawberryPatch = (cx: number, cz: number, rad: number) => {
    // Creeping Wild Strawberry colony with reddish stolons, white 5-petal flowers, ruby berries & short grass (9209, 9216.jpg!)
    emitDarkHumusBed(cx, cz, rad * 1.02, 11000);
    const golden = 2.39996323;

    // Short airy Perennial Ryegrass & clover understory
    const nGrass = Math.round(1350 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const gy = microY(wx, wz, cx, cz, rad);
      emitRyegrassTuft(wx, gy, wz, 3, rRange(0.62, 0.96), rRange(0.50, 0.92));
    }
    const nClover = Math.round(480 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.5;
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const gy = microY(wx, wz, cx, cz, rad);
      emitCloverRosette(wx, gy, wz, false, rng() < 0.14, rRange(0.55, 0.95));
    }

    // Lush interconnected Wild Strawberry runner colony (9209, 9216.jpg!)
    const nPlants = Math.round(145 * dens);
    let prevX = cx, prevZ = cz;
    for (let i = 0; i < nPlants; i++) {
      const rf = Math.sqrt((i + rng()) / nPlants);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const sx = cx + Math.cos(a) * rad * rf * 0.92;
      const sz = cz + Math.sin(a) * rad * rf * 0.92;
      const gy = microY(sx, sz, cx, cz, rad);
      emitWildStrawberryPlant(sx, gy, sz, rRange(0.70, 1.0), rng() < 0.72, rng() < 0.78);
      if (i > 0 && Math.hypot(sx - prevX, sz - prevZ) < 0.48) {
        emitStrawberryRunnerLine(prevX, prevZ, sx, sz, cx, cz, rad);
      }
      prevX = sx; prevZ = sz;
    }
  };

  let centerX = 0, centerY = 0.08, centerZ = 0, radius = 1.25;
  let macroTarget: [number, number, number] = [0.22, 0.08, 0.25];

  if (view === 'mixed') {
    buildMixedCarpetPatch(0, 0, 1.15);
    centerX = 0; centerY = 0.08; centerZ = 0; radius = 1.20;
    macroTarget = [0.26, 0.08, 0.22];
  } else if (view === 'clover') {
    buildRyeCloverPatch(0, 0, 1.15);
    centerX = 0; centerY = 0.08; centerZ = 0; radius = 1.20;
    macroTarget = [0.18, 0.08, 0.22];
  } else if (view === 'thyme') {
    buildCreepingThymePatch(0, 0, 1.08);
    centerX = 0; centerY = 0.06; centerZ = 0; radius = 1.14;
    macroTarget = [-0.28, 0.06, 0.48];
  } else if (view === 'strawberry') {
    buildWildStrawberryPatch(0, 0, 1.12);
    centerX = 0; centerY = 0.08; centerZ = 0; radius = 1.18;
    macroTarget = [0.22, 0.08, 0.24];
  } else {
    // Cleanly spaced All 4 Turf 2x2 showcase
    buildMixedCarpetPatch(-1.45,  1.25, 1.05);
    buildRyeCloverPatch(   1.45,  1.25, 1.05);
    buildCreepingThymePatch(-1.45, -1.25, 1.02);
    buildWildStrawberryPatch(1.45, -1.25, 1.05);
    centerX = 0; centerY = 0.08; centerZ = 0; radius = 2.65;
    macroTarget = [-1.25, 0.08, 1.45];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BASE_CARPET_STRIDE,
    tuftCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sunny Meadow Sky, Dark Humus Ground & Pure 3D ASCII Tier 1 Carpet!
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
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.08, 0.03), clamp(-rd.y * 4.0, 0.0, 1.0));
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
  if (r > 18.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.9);
  float n2 = noise2(vWorldPos.xz * 4.5);
  float grit = noise2(vWorldPos.xz * 26.0);

  // Rich dark meadow humus beneath the Tier 1 patch transitioning into sunny emerald meadow beyond!
  float inPatch = 1.0 - smoothstep(1.15, 3.25, r);
  vec3 darkHumus = mix(vec3(0.042, 0.032, 0.020), vec3(0.115, 0.082, 0.048), n2 * 0.55 + grit * 0.45);
  vec3 outerMeadow = mix(vec3(0.055, 0.22, 0.040), vec3(0.16, 0.34, 0.062), n1 * 0.6 + grit * 0.4);
  vec3 col = mix(outerMeadow, darkHumus, inPatch * 0.85);

  float aut = smoothstep(0.60, 0.82, uSeason) * (1.0 - smoothstep(0.90, 0.98, uSeason));
  float win = clamp(smoothstep(0.84, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.14, 0.11, 0.04), vec3(0.26, 0.19, 0.06), n2), aut * (1.0 - inPatch * 0.5) * 0.65);
  col = mix(col, vec3(0.10, 0.10, 0.065), win * (1.0 - inPatch * 0.4) * 0.55);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  float contactAo = 1.0 - inPatch * 0.35;
  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(9.0, 17.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 1 Base Carpet Shader (with Traveling Wind Waves!) ---
const PURE_BASE_CARPET_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 5.5) ? clamp(variant, 0.46, 0.92) : 0.54;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC TIER 1 MEADOW TURF SEASONAL LIFECYCLE ---
  if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind > 5.5) {
      // kind=6: Glossy Ruby-Red Wild Strawberries (ripen Early Summer -> Late Summer 0.30..0.74!)
      float grow = smoothstep(0.28 + pSeed * 0.05, 0.38 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.76 + pSeed * 0.06, uSeason);
      sizeScale = grow * fade;
      if (variant > 0.50) {
        float ripen = smoothstep(0.32 + pSeed * 0.05, 0.44 + pSeed * 0.05, uSeason);
        vec3 paleUnripe = vec3(0.68, 0.78, 0.42);
        albedo = mix(paleUnripe, aColor, ripen);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Wild Strawberry 5-Petal Pure White Blooms (Spring -> Early Summer 0.12..0.48!)
      float open = smoothstep(0.10 + pSeed * 0.05, 0.19 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.40 + pSeed * 0.07, 0.50 + pSeed * 0.07, uSeason);
      sizeScale = open * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: White/Red Clover Pom-Poms (0.20..0.72) & Misty Lilac Creeping Thyme Blooms (0.36..0.74)!
      float isThymeBloom = step(0.80, variant);
      float startB = mix(0.18, 0.34, isThymeBloom);
      float endB   = mix(0.66, 0.70, isThymeBloom);
      float open = smoothstep(startB + pSeed * 0.05, startB + 0.09 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(endB + pSeed * 0.06, endB + 0.12 + pSeed * 0.06, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Wild Strawberry Pleated Serrated Leaves (fresh spring emerald -> crimson-russet Autumn!)
      float flush = smoothstep(0.05 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason);
      float winDie = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.94 + pSeed * 0.05, uSeason) * 0.55;
      sizeScale = clamp(flush * winDie, 0.25, 1.0);
      float autRed = smoothstep(0.62 + pSeed * 0.06, 0.80 + pSeed * 0.06, uSeason);
      vec3 strawAut = mix(vec3(0.58, 0.14, 0.06), vec3(0.44, 0.24, 0.05), variant);
      albedo = mix(albedo, strawAut, autRed * 0.82);
    } else if (kind > 1.5) {
      // kind=2: Trifoliate White/Red Clover & Evergreen Creeping Thyme Cushion
      float aut = smoothstep(0.64, 0.84, uSeason);
      float win = clamp(smoothstep(0.84, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      float isThyme = 1.0 - step(0.28, variant);
      // Clover shrinks slightly & mellows olive-bronze in Winter; Thyme stays evergreen with warm purple-bronze winter tips!
      sizeScale = mix(1.0 - win * 0.28, 1.0, isThyme);
      albedo = mix(albedo, mix(vec3(0.22, 0.24, 0.07), vec3(0.16, 0.18, 0.09), isThyme), aut * 0.42);
      albedo = mix(albedo, mix(vec3(0.11, 0.16, 0.06), vec3(0.16, 0.14, 0.10), isThyme), win * 0.52);
    } else {
      // kind=1: Perennial Ryegrass Emerald Blades (lush Spring/Summer -> golden-olive Autumn -> compact frost Winter!)
      float spr = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.48, uSeason));
      float aut = smoothstep(0.62 + pSeed * 0.06, 0.80 + pSeed * 0.06, uSeason);
      float win = clamp(smoothstep(0.85, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      sizeScale = 1.0 - win * 0.22;
      albedo = mix(albedo, vec3(0.14, 0.42, 0.05), spr * 0.22);
      albedo = mix(albedo, vec3(0.36, 0.32, 0.08), aut * 0.48);
      albedo = mix(albedo, vec3(0.14, 0.19, 0.08), win * 0.54);
    }
  }

  // --- 2. CONTINUOUS TRAVELING MEADOW WIND-WAVE MOTION ---
  // Creates realistic shimmering emerald gusts rolling smoothly across the ankle-high grass & clover!
  if (flex > 0.001) {
    float waveCoord = pos.x * 2.8 + pos.z * 1.4;
    float travelingWave = sin(waveCoord - uTime * (2.2 + uWind * 3.8)) * 0.65
                        + sin(waveCoord * 1.9 - uTime * (3.6 + uWind * 4.5) + pos.z * 2.1) * 0.35;
    float gustBias = 0.25 + 0.75 * (0.5 + 0.5 * travelingWave);
    float bend = (0.008 + uWind * 0.062) * flex * gustBias;
    pos.x += bend;
    pos.z += bend * 0.42;
    pos.y -= bend * bend * 2.2;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.65 : 0.82), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.30, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.88);

  // --- 3. SUNNY MEADOW LIGHTING + SUBSURFACE BLADE GLOW + GLOSSY RUBY STRAWBERRIES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);
  float isGreen  = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isFlower = (kind > 3.5 && kind < 5.5) ? 1.0 : 0.0;
  float isBerry  = (kind > 5.5 && variant > 0.5) ? 1.0 : 0.0;

  float sss = (isGreen + isFlower) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.4) * (0.20 + 0.26 * flex) + (1.0 - ndl) * 0.14) * max(L.y + 0.24, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 22.0) * 1.35 * (1.0 - snowCoat);

  vec3 greenHemi  = mix(vec3(0.008, 0.024, 0.006), uSkyCol * 0.36 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 flowerHemi = mix(vec3(0.28, 0.24, 0.26), uSkyCol * 0.54 + vec3(0.30, 0.26, 0.28), N.y * 0.5 + 0.5) * 0.74;
  vec3 soilHemi   = mix(vec3(0.03, 0.025, 0.02), uSkyCol * 0.34 + vec3(0.05, 0.04, 0.03), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(mix(greenHemi, flowerHemi, isFlower), soilHemi, (kind < 0.5 || kind > 5.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.26, isGreen + isFlower);
  vec3 sssTint = mix(vec3(0.28, 0.56, 0.10), vec3(0.74, 0.62, 0.66), isFlower);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(1.0, 0.95, 0.92) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (kind < 0.5 || kind > 5.5) ? 20.0 : 18.0;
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

const PURE_BASE_CARPET_FS = `#version 300 es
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

    if (vKind < 0.5 || vKind > 5.5) {
      // Solid opaque satin-aware cells on rich dark humus crumbs, creeping runners & glossy ruby wild strawberries!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      float bgMult = mix(0.50, 0.86, vSatin);
      float fgMult = mix(1.20, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      // Creamy-white & rosy-magenta Clover pom-poms, lilac Thyme tufts & 5-petal white Wild Strawberry flowers!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.28 && ink < 0.30) discard;
      vec3 bgFl = vColor * 0.86;
      vec3 fgFl = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgFl, fgFl, smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Ultra-crisp slender Perennial Ryegrass blades: strictly glyph-shaped with NO circular blob fallback!
      if (ink < 0.30) discard;
      vec3 col = mix(vColor * 0.76, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink));
      outColor = vec4(col, 1.0);
    } else {
      // Trifoliate Clover leaflets, Creeping Thyme micro-leaves & pleated Strawberry fronds (crisp leafy cutout!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.16 && ink < 0.32) discard;
      vec3 col = mix(vColor * 0.76, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink));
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
    p.y = mix(6.0, 0.0, t);
    p.x += t * (0.9 + uWind * 2.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.06 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.8;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.7;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.055 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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

export class BaseCarpetLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BaseCarpetLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private carpetProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private carpetVao: WebGLVertexArrayObject;
  private carpetVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 700;

  private cloud: GeneratedBaseCarpetCloud;

  private orbitYaw = 0.36;
  private orbitPitch = 0.38;
  private orbitDist = 2.15;
  private orbitTarget: [number, number, number] = [0, 0.08, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BaseCarpetLabState = {
    seed: 20261210,
    view: 'mixed',
    seasonPhase: 0.40, // Peak June Meadow: lush Ryegrass + White/Red Clover pom-poms + Thyme + Strawberry blooms & berries!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareHumus: false,
    pointCount: 0,
    tuftCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BaseCarpetLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tier 1 Base Carpet Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.carpetProg = compileProgram(gl, PURE_BASE_CARPET_VS, PURE_BASE_CARPET_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.carpetVao = mkVao();
    this.carpetVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateTier1BaseCarpet(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 20.0;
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
    const rng = createRng(98214);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 5.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 5.0;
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
    const strideBytes = BASE_CARPET_STRIDE * 4;
    gl.bindVertexArray(this.carpetVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.carpetVbo);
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
    this.state.tuftCount = this.cloud.tuftCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: BaseCarpetView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTier1BaseCarpet(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: BaseCarpetView): void {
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

  public setWeather(w: BaseCarpetWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BaseCarpetTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BaseCarpetAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareHumus(): void {
    this.state.bareHumus = !this.state.bareHumus;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BaseCarpetCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.36;
      this.orbitPitch = 0.40;
      this.orbitDist = r * 1.82;
    } else if (preset === 'macro') {
      // Eye-level blade-skimming close-up like 9207.jpg & 9209.jpg!
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 0.68;
    } else if (preset === 'top') {
      // Exact top-down botanical tapestry inspection like 9208.jpg & 9210.jpg!
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.78;
    } else {
      // Low grazing wind-wave view across the rippling emerald carpet!
      this.orbitTarget = [cx, cy + 0.02, cz];
      this.orbitYaw = 0.85;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.48;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.36, 12.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.06, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.36, 12.0);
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
    let sunDir: [number, number, number] = [0.56, 0.72, 0.40];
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
      Math.max(0.08, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.04, 120.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.42 :
      this.state.weather === 'rain' ? 0.55 :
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

    // 2. Dark Humus & Meadow Ground Disc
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

    // 3. 100% Pure 3D ASCII Tier 1 Base Carpet Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.carpetProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.carpetProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.carpetProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uBareMode'), this.state.bareHumus ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.carpetProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.carpetProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.carpetProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.carpetProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.carpetProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.carpetVao);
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
