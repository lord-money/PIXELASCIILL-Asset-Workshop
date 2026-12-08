// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 1: Base Carpet (v2 Ultra-Hyper-Realistic)
// Perennial Ryegrass (Lolium perenne), White/Red Clover Mats (Trifolium repens / T. pratense),
// Creeping Thyme (Thymus polytrichus) & Wild Strawberry Runners (Fragaria vesca)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Turf Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on humus/runners/blades/clovers/thyme/blossoms/strawberries:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on flush granular dark meadow humus
//     (ZERO floating brown sod-pancake lips & ZERO giant boxy 'M' soil tiles!), creeping reddish
//     strawberry stolons, fine woody thyme runners & plump glossy ruby-red wild strawberries;
//     unbroken 7-segment slender ASCII grass blades, readable 120° trifoliate White/Red Clover
//     rosettes with pale silvery-white V-chevrons, billowing lime-emerald Creeping Thyme micro-leaf
//     mounds, pleated serrated Wild Strawberry fronds, natural dotted clover pom-poms & 5-petal
//     white wild strawberry flowers!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9207-9216.jpg):
//       1. Zero Floating Sod Pancake & Zero Brown Edge Ears: humus sits strictly flush on the ground
//          (0.001-0.005 m) with feathered organic perimeter tapering (no hard disc wall!), using fine
//          granular humus crumbs (maxPx <= 10 px, subtle ':'/'~'/'#' glyphs — zero boxy 'M' wall!).
//       2. Continuous Unbroken 7-Segment Perennial Ryegrass Blades: anchored right into the dark
//          humus (y=0.002 m) with rich overlapping taper so zero floating 'I' letters appear at grazing angles!
//       3. Natural Lush Emerald Dominance: calibrated clover flower density (~3.5-5% vs 16% snow-carpet)
//          so rich sunlit emerald Ryegrass & readable 3-leaflet V-chevron Clovers lead visually, dotted
//          naturally with crisp creamy-white & fluffy rosy-magenta pom-pom clover heads (9207-9215.jpg!).
//       4. Organic fBm-Blended Creeping Thyme (no circular cutout crater in Mixed Carpet!) + multi-mounded
//          billowing lime-emerald Creeping Thyme cushions with delicate woody edge runners (9214.jpg!).
//       5. Unmistakable Plump Glossy Ruby-Red Wild Strawberries: arching on pink-red pedicels with
//          golden achenes & green star calyxes alongside clean 5-petal white flowers (9209, 9216.jpg!).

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
//                          0 = flush granular dark humus crumbs (variant < 0.55) / creeping strawberry stolons & thyme woody runners (variant >= 0.55)
//                          1 = Perennial Ryegrass continuous 7-segment emerald blades (0.06-0.15 m) & fine seed spikes
//                          2 = White/Red Clover 120° trifoliate leaves (with pale V-chevrons) & Creeping Thyme micro-leaves
//                          3 = Wild Strawberry pleated serrated trifoliate leaves (crimson-russet in Autumn!)
//                          4 = White Clover creamy-white pom-poms, Red Clover rosy-magenta heads & lilac Thyme blooms
//                          5 = Wild Strawberry 5-petal pure white blooms + glowing golden center (Spring/Early Summer)
//                          6 = Plump glossy ruby-red nodding Wild Strawberries with tiny golden achenes (Summer)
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

  // Plush solo detail (~185k-235k pts), smooth mobile 60 FPS in All 4 Turf (~275k pts)
  const dens = view === 'all' ? 0.34 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Shared organic patch mask: soft feathered natural boundary (ZERO hard circular wall or sticking-out brown ears!)
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const nEdge = (fbm3(wx * 1.45 + 3.1, 0.2, wz * 1.45 - 2.7) - 0.5) * 0.34;
    const normD = dist / Math.max(0.25, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.62) / 0.42), 0, 1);
  };

  // Very subtle ground-flush micro-relief (0..1.8cm max -> NEVER looks like a floating elevated cake/pancake!)
  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.6 + 2.1, 0.3, wz * 1.6 - 1.7) - 0.32) * 0.022;
    return h * ef;
  };

  // ===========================================================================
  // 1. GROUND-FLUSH GRANULAR DARK MEADOW HUMUS CRUMBS (STRICTLY INSIDE PATCH!)
  //    Tiny subtle crumbs (0.010-0.016 m, glyphs ':' '~' '#') flush on y=0.001..0.005 m -> ZERO floating lip or boxy 'M' tiles!
  // ===========================================================================
  const emitDarkHumusBed = (cx: number, cz: number, rad: number, budget: number) => {
    const nPts = Math.round(budget * dens);
    const golden = 2.39996323;
    const soilGlyphs = [1, 10, 11, 8]; // # ~ : * (fine granular earth, NEVER boxy 'M'!)
    for (let i = 0; i < nPts; i++) {
      const rf = Math.sqrt((i + rng()) / nPts);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.05 || rng() > ef * 1.15) continue; // Feathered humus stays strictly underneath foliage!
      const gy = microY(wx, wz, cx, cz, rad);
      const n = fbm3(wx * 4.8, 0.5, wz * 4.8);
      const grain = 0.80 + rng() * 0.30;
      const isFineTwig = n > 0.68 && rng() < 0.25;
      const r = (isFineTwig ? 0.14 : mix(0.024, 0.075, n)) * grain;
      const g = (isFineTwig ? 0.10 : mix(0.018, 0.054, n)) * grain;
      const b = (isFineTwig ? 0.055 : mix(0.012, 0.032, n)) * grain;
      // variant = 0.30 marks ground-flush soil crumb so VS caps its maxPx tightly to 9px!
      pushPt(wx, gy + 0.001 + rng() * 0.004, wz,
        (rng() - 0.5) * 0.22, 0.97, (rng() - 0.5) * 0.22,
        r, g, b, 0, soilGlyphs[i % soilGlyphs.length], rRange(0.010, 0.016), 0.0, rng(), 0.30);
    }
  };

  // ===========================================================================
  // 2. SPECIES-ACCURATE TIER 1 BOTANICAL EMITTERS (0.05 – 0.15 m EXACT SCALE!)
  // ===========================================================================

  // 2A. CONTINUOUS 7-SEGMENT PERENNIAL RYEGRASS TUFT (Lolium perenne — 9207, 9211, 9213.jpg!)
  //     Anchored right into dark humus (y=0.002 m) with unbroken tapered overlapping blade strokes (ZERO floating 'I' letters!)
  const emitRyegrassTuft = (wx: number, gy: number, wz: number, blades: number, heightScale: number, sunMix: number) => {
    tuftCount++;
    const pSeed = rng();
    const hueShift = rng();
    for (let b = 0; b < blades; b++) {
      const a = (b / blades) * Math.PI * 2 + rRange(-0.48, 0.48);
      const ca = Math.cos(a), sa = Math.sin(a);
      const bx0 = wx + ca * rRange(0.003, 0.024);
      const bz0 = wz + sa * rRange(0.003, 0.024);
      const bladeH = rRange(0.055, 0.142) * heightScale;
      const arch = bladeH * rRange(0.32, 0.85);
      const isSeedSpike = (b === 0 && heightScale > 0.96 && rng() < 0.04);
      const segs = 7;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.20) / segs;
        const px = bx0 + ca * (t * t * arch);
        const py = gy + 0.002 + Math.sin(t * Math.PI * 0.58) * bladeH;
        const pz = bz0 + sa * (t * t * arch);
        const [nx, ny, nz] = normalize3(ca * t * 0.42, 0.91, sa * t * 0.42);
        // Deep dark shadowed humus rootline -> lush glossy sunlit emerald ryegrass blade tip (9207, 9213.jpg!)
        const sh = clamp(Math.pow(sunMix, 1.25) * mix(0.14, 1.18, Math.pow(t, 0.82)), 0.06, 1.24);
        const r = (isSeedSpike && k >= 5 ? 0.46 : mix(0.010, 0.135, t) * (0.86 + hueShift * 0.26)) * sh;
        const g = (isSeedSpike && k >= 5 ? 0.50 : mix(0.045, 0.425, t) * (0.88 + hueShift * 0.22)) * sh;
        const bl = (isSeedSpike && k >= 5 ? 0.09 : mix(0.006, 0.042, t) * (0.86 + hueShift * 0.24)) * sh;

        const gId = isSeedSpike && k >= 5 ? 8 : (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12));
        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          1, gId, mix(0.019, 0.011, t), t * t * 0.92, pSeed, isSeedSpike ? 0.92 : hueShift * 0.72);
      }
    }
  };

  // 2B. READABLE 120° TRIFOLIATE WHITE / RED CLOVER ROSETTE + PALE V-CHEVRON + NATURAL DOTTED POM-POMS (9207, 9208, 9210, 9212, 9213, 9215.jpg!)
  const emitCloverRosette = (
    wx: number, gy: number, wz: number,
    isRedClover: boolean,
    withBloom: boolean,
    sunMix: number,
    scaleMult = 1.0
  ) => {
    tuftCount++;
    const pSeed = rng();
    const hue = rng();
    const leafH = gy + (isRedClover ? rRange(0.058, 0.102) : rRange(0.032, 0.072)) * scaleMult;
    const leafletR = (isRedClover ? rRange(0.024, 0.034) : rRange(0.018, 0.027)) * scaleMult;
    const rot0 = rng() * Math.PI * 2;
    const flex = clamp((leafH - gy) * 4.5, 0.14, 0.62);
    const leafGlyphs = [2, 3, 4, 8, 9];

    // Slender dark-emerald petiole stalk anchored straight into humus
    for (let st = 1; st <= 2; st++) {
      const tm = st / 3;
      pushPt(wx, mix(gy + 0.002, leafH, tm), wz, 0, 0.88, 0.22,
        0.016 * sunMix, 0.095 * sunMix, 0.012 * sunMix,
        2, 7, 0.010, flex * tm, pSeed, 0.40);
    }

    // 3 Unmistakable Trifoliate Leaflets at exact 120° spacing (9207, 9212, 9213, 9215.jpg!)
    for (let l = 0; l < 3; l++) {
      const la = rot0 + (l / 3) * Math.PI * 2 + (rng() - 0.5) * 0.10;
      const ca = Math.cos(la), sa = Math.sin(la);
      const tiltY = rRange(-0.003, 0.007);
      const [lnx, lny, lnz] = normalize3(ca * 0.24, 0.95, sa * 0.24);

      const sh = clamp(Math.pow(sunMix, 1.22) * rRange(0.76, 1.12), 0.20, 1.18);
      const baseR = (isRedClover ? 0.044 : 0.054) * (0.86 + hue * 0.24) * sh;
      const baseG = (isRedClover ? 0.265 : 0.325) * (0.88 + hue * 0.22) * sh;
      const baseB = (isRedClover ? 0.038 : 0.038) * (0.86 + hue * 0.24) * sh;

      // Crisp pale silvery-white V-chevron watermark band across leaflet middle (9213, 9215.jpg!)
      const cx = wx + ca * (leafletR * 0.54);
      const cy = leafH + tiltY * 0.5 + 0.0025;
      const cz = wz + sa * (leafletR * 0.54);
      pushPt(cx, cy, cz, lnx, lny, lnz,
        mix(baseR, 0.56 * sh, 0.62), mix(baseG, 0.72 * sh, 0.62), mix(baseB, 0.42 * sh, 0.62),
        2, 15, leafletR * 0.78, flex, pSeed, 0.78);

      // Rounded rich-emerald clover leaflet blade
      const ox = wx + ca * (leafletR * 1.06);
      const oy = leafH + tiltY;
      const oz = wz + sa * (leafletR * 1.06);
      pushPt(ox, oy, oz, lnx, lny, lnz, baseR, baseG, baseB,
        2, leafGlyphs[(l + Math.floor(hue * 5)) % leafGlyphs.length],
        leafletR * 1.16, flex, pSeed, 0.50);
    }

    // Crisp Dotted Clover Flower Pom-Pom (natural abundance, never overcrowded snow-carpet!)
    if (withBloom) {
      const stemLeanX = (rng() - 0.5) * 0.028, stemLeanZ = (rng() - 0.5) * 0.028;
      const bloomH = leafH + (isRedClover ? rRange(0.030, 0.056) : rRange(0.022, 0.044));
      const bx = wx + stemLeanX, bz = wz + stemLeanZ;
      const bFlex = clamp((bloomH - gy) * 5.0, 0.26, 0.82);

      // Upright green flower stalk
      for (let st = 1; st <= 2; st++) {
        const tm = st / 3;
        pushPt(mix(wx, bx, tm), mix(leafH, bloomH, tm), mix(wz, bz, tm),
          0, 0.9, 0.2, 0.04 * sunMix, 0.18 * sunMix, 0.025 * sunMix,
          4, 7, 0.008, bFlex * tm, pSeed, isRedClover ? 0.62 : 0.18);
      }

      const headRad = isRedClover ? rRange(0.015, 0.021) : rRange(0.010, 0.015);
      const nFl = isRedClover ? 11 : 8;
      for (let f = 0; f < nFl; f++) {
        const fa = f * 2.39996 + rng() * 0.4;
        const elev = (f === 0) ? 1.0 : mix(-0.15, 0.85, f / nFl);
        const hRad = Math.sqrt(Math.max(0, 1.0 - elev * elev)) * headRad;
        const fx = bx + Math.cos(fa) * hRad;
        const fy = bloomH + elev * headRad * (isRedClover ? 1.18 : 0.90);
        const fz = bz + Math.sin(fa) * hRad;
        const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.5, Math.max(0.35, elev), Math.sin(fa) * 0.5);

        let r: number, g: number, b: number;
        if (isRedClover) {
          // Rich rosy-magenta -> pale blush-lavender tips (9215.jpg!)
          const tip = clamp(elev * 0.6 + 0.4, 0, 1);
          r = mix(0.68, 0.96, tip);
          g = mix(0.14, 0.42, tip);
          b = mix(0.54, 0.80, tip);
        } else {
          // Crisp warm ivory-cream clover florets with subtle sage-cream center & occasional rosy-blush petal (9208, 9210, 9212.jpg!)
          const isCenter = (f === 0);
          const isBlush = (!isCenter && f >= nFl - 2 && rng() < 0.45);
          r = isCenter ? 0.94 : (isBlush ? 0.96 : 1.00);
          g = isCenter ? 0.93 : (isBlush ? 0.78 : 0.98);
          b = isCenter ? 0.76 : (isBlush ? 0.80 : 0.88);
        }
        pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
          4, (f === 0 ? 8 : 9), headRad * 0.92, bFlex, pSeed, isRedClover ? 0.68 : 0.25);
      }
    }
  };

  // 2C. BILLOWING LIME-EMERALD CREEPING THYME MICRO-LEAF CUSHION (Thymus polytrichus — 9214.jpg!)
  //     Multi-mounded aromatic cushion (0.02-0.095 m) with deep dark shadow crevices, opposite bright yellow-green
  //     oval micro-leaves, delicate woody edge runners & soft lilac blooms (ZERO sunken crater or floating brown lip!)
  const emitCreepingThymeRegion = (
    cx: number, cz: number, radX: number, radZ: number,
    patchCx: number, patchCz: number, patchRad: number,
    shootCount: number, isSolo: boolean
  ) => {
    const nShoots = Math.round(shootCount * dens);
    const golden = 2.39996323;
    const microGlyphs = [2, 3, 4, 8, 9, 14, 15];

    // Fine threadlike woody creeping thyme runners extending gently onto dark humus at the edge (9214.jpg!)
    if (isSolo) {
      const nRunners = Math.round(28 * Math.sqrt(dens));
      for (let r = 0; r < nRunners; r++) {
        const a = (r / nRunners) * Math.PI * 2 + rng() * 0.4;
        const ca = Math.cos(a), sa = Math.sin(a);
        const len = rRange(0.82, 1.06);
        for (let k = 0; k <= 7; k++) {
          const t = k / 7;
          const rx = cx + ca * radX * (0.55 + 0.50 * t * len) + Math.sin(t * 5.0 + r) * 0.03;
          const rz = cz + sa * radZ * (0.55 + 0.50 * t * len) + Math.cos(t * 4.5 + r) * 0.03;
          const gy = microY(rx, rz, patchCx, patchCz, patchRad);
          pushPt(rx, gy + 0.008, rz, 0, 0.95, 0.1, 0.20, 0.14, 0.095, 0, 7, 0.007, 0.0, rng(), 0.65);
        }
      }
    }

    for (let i = 0; i < nShoots; i++) {
      const rf = Math.sqrt((i + rng()) / nShoots);
      const a = i * golden + (rng() - 0.5) * 0.52;
      const ca = Math.cos(a), sa = Math.sin(a);
      const wx = cx + ca * radX * rf;
      const wz = cz + sa * radZ * rf;
      const ef = patchEdgeFactor(wx, wz, cx, cz, Math.max(radX, radZ));
      if (ef <= 0.04) continue;

      const gy = microY(wx, wz, patchCx, patchCz, patchRad);
      // Multi-mounded billowing thyme pillows with distinct deep shadowed crevices between cushions (9214.jpg!)
      const mound = fbm3(wx * 3.8 + 1.3, 0.4, wz * 3.8 - 2.1);
      const micro = fbm3(wx * 9.5 - 4.2, 0.8, wz * 9.5 + 3.1);
      const dome = Math.pow(ef, 0.58);
      const topY = gy + 0.014 + dome * 0.068 * (0.48 + 0.68 * mound) + (micro - 0.5) * 0.012;
      const [nx, ny, nz] = normalize3(ca * rf * 0.48 + (micro - 0.5) * 0.35, mix(0.95, 0.45, rf), sa * rf * 0.48 + (mound - 0.5) * 0.35);
      const ao = clamp(0.08 + 0.52 * mound + 0.40 * dome * micro, 0.06, 0.99);
      const pSeed = rng();
      const hue = rng();
      const flex = clamp(0.08 + 0.22 * dome, 0.06, 0.30);

      // Deep shaded olive-pine underbelly (creates authentic dark crevices between thyme sprigs!)
      const coreT = clamp(Math.pow(ao, 2.30) * 0.40, 0, 1);
      pushPt(wx, Math.max(0.004, topY - 0.014), wz, nx, ny, nz,
        mix(0.008, 0.052, coreT), mix(0.024, 0.115, coreT), mix(0.004, 0.016, coreT),
        2, 3, 0.022, flex * 0.55, pSeed, 0.12);

      // 4 crisp opposite oval bright yellow-green / lime-emerald thyme micro-leaves (9214.jpg!)
      const rot = rng() * Math.PI;
      for (let m = 0; m < 4; m++) {
        const ma = rot + m * 1.5708 + (rng() - 0.5) * 0.25;
        const md = rRange(0.007, 0.018);
        const mx = wx + Math.cos(ma) * md;
        const my = topY + (m >= 2 ? 0.010 : 0.002) + rng() * 0.006;
        const mz = wz + Math.sin(ma) * md;
        const sh = clamp(Math.pow(ao, 1.55) * (m >= 2 ? 1.10 : 0.74), 0.12, 1.22);
        const r = mix(0.042, 0.265, sh) * (0.86 + hue * 0.24);
        const g = mix(0.115, 0.485, sh) * (0.88 + hue * 0.22);
        const b = mix(0.010, 0.052, sh) * (0.86 + hue * 0.24);
        pushPt(mx, my, mz, nx, ny, nz, r, g, b,
          2, microGlyphs[(i + m) % microGlyphs.length], rRange(0.012, 0.018), flex, pSeed, 0.16);
      }

      // Soft misty lilac-pink summer Creeping Thyme flower tufts dotting sunlit crests!
      if (mound > 0.54 && dome > 0.38 && rng() < 0.085) {
        for (let tf = 0; tf < 3; tf++) {
          const ta = tf * 2.1 + rng() * 0.6;
          pushPt(wx + Math.cos(ta) * 0.009, topY + 0.016 + (tf === 0 ? 0.006 : 0.0), wz + Math.sin(ta) * 0.009,
            nx * 0.4, 0.94, nz * 0.4,
            mix(0.76, 0.94, hue), mix(0.30, 0.52, hue), mix(0.70, 0.90, hue),
            4, 9, 0.012, flex + 0.12, pSeed, 0.88);
        }
      }
    }
  };

  // 2D. WILD STRAWBERRY RUNNER PLANTLET WITH PLUMP GLOSSY RUBY-RED STRAWBERRIES (Fragaria vesca — 9209, 9216.jpg!)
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

    // 1. 4-to-5 Pleated Broad Serrated Trifoliate Wild Strawberry Fronds (0.05 – 0.14 m — 9209, 9216.jpg!)
    for (let f = 0; f < nFronds; f++) {
      const fa = rotBase + (f / nFronds) * Math.PI * 2 + rRange(-0.28, 0.28);
      const ca = Math.cos(fa), sa = Math.sin(fa);
      const reach = rRange(0.055, 0.112);
      const fH = gy + rRange(0.052, 0.128);
      const hubX = wx + ca * reach, hubZ = wz + sa * reach;
      const flex = clamp((fH - gy) * 4.0, 0.18, 0.65);

      for (let st = 1; st <= 2; st++) {
        const tm = st / 3;
        pushPt(mix(wx, hubX, tm), mix(gy + 0.004, fH, tm), mix(wz, hubZ, tm),
          0, 0.9, 0.2, 0.18, 0.22, 0.07, 0, 7, 0.008, flex * tm, pSeed, 0.66);
      }

      const sideX = -sa, sideZ = ca;
      const leafletDirs: Array<[number, number, number]> = [
        [ca, sa, 0.042],
        [ca * 0.25 + sideX * 0.96, sa * 0.25 + sideZ * 0.96, 0.036],
        [ca * 0.25 - sideX * 0.96, sa * 0.25 - sideZ * 0.96, 0.036],
      ];
      for (let l = 0; l < 3; l++) {
        const [ldx, ldz, lLen] = leafletDirs[l];
        const [lnx, lny, lnz] = normalize3(ldx * 0.28, 0.92, ldz * 0.28);
        for (let m = 0; m < 2; m++) {
          const tm = (m + 0.45) / 2;
          const sh = clamp(Math.pow(sunMix, 1.28) * mix(0.68, 1.12, tm), 0.20, 1.18);
          const r = mix(0.040, 0.165, tm) * (0.86 + hue * 0.24) * sh;
          const g = mix(0.155, 0.405, tm) * (0.88 + hue * 0.22) * sh;
          const b = mix(0.016, 0.048, tm) * (0.86 + hue * 0.24) * sh;
          pushPt(hubX + ldx * (tm * lLen), fH + (m === 0 ? 0.004 : -0.004), hubZ + ldz * (tm * lLen),
            lnx, lny, lnz, r, g, b,
            3, m === 1 ? 14 : leafGlyphs[(f + l) % leafGlyphs.length],
            m === 0 ? 0.030 : 0.022, flex, pSeed, hue);
        }
      }
    }

    // 2. Crisp 5-Petal Pure White Wild Strawberry Flower with Glowing Golden Center (9216.jpg!)
    if (withBloom) {
      const ba = rng() * Math.PI * 2;
      const bx = wx + Math.cos(ba) * rRange(0.03, 0.09);
      const bz = wz + Math.sin(ba) * rRange(0.03, 0.09);
      const by = gy + rRange(0.088, 0.138);
      const bFlex = 0.62;
      const bRad = rRange(0.018, 0.024);
      pushPt(mix(wx, bx, 0.5), mix(gy + 0.02, by, 0.5), mix(wz, bz, 0.5),
        0, 0.9, 0.2, 0.10, 0.24, 0.05, 5, 7, 0.008, 0.35, pSeed, 0.10);
      pushPt(bx, by + 0.004, bz, 0, 1, 0, 1.00, 0.78, 0.02, 5, 0, 0.014, bFlex, pSeed, 0.18);
      const r0 = rng() * Math.PI * 2;
      for (let p = 0; p < 5; p++) {
        const pa = r0 + (p / 5) * Math.PI * 2;
        pushPt(bx + Math.cos(pa) * bRad, by + 0.001, bz + Math.sin(pa) * bRad,
          Math.cos(pa) * 0.22, 0.96, Math.sin(pa) * 0.22,
          1.00, 0.99, 0.96, 5, 8, 0.016, bFlex, pSeed, 0.88);
      }
    }

    // 3. UNMISTAKABLE PLUMP GLOSSY RUBY-RED WILD STRAWBERRIES ARCHING PROUDLY OVER FOLIAGE (exact 9209.jpg highlight!)
    if (withBerry) {
      const nBerries = rng() < 0.65 ? 2 : 1;
      for (let br = 0; br < nBerries; br++) {
        const ba = rng() * Math.PI * 2;
        const ca = Math.cos(ba), sa = Math.sin(ba);
        const dist = rRange(0.065, 0.135);
        const bx = wx + ca * dist;
        const bz = wz + sa * dist;
        // Held high enough in the sunlit upper foliage (0.065-0.115 m) so ruby berries gleam immediately from hero & macro!
        const topY = gy + rRange(0.065, 0.112);
        const bFlex = 0.50;
        // Arching reddish strawberry fruit stalk
        pushPt(mix(wx, bx, 0.55), topY + 0.022, mix(wz, bz, 0.55),
          0, 0.9, 0.2, 0.48, 0.14, 0.10, 6, 7, 0.008, 0.30, pSeed, 0.12);
        // Star green calyx hull crowning the ruby berry
        pushPt(bx, topY + 0.010, bz, 0, 1, 0, 0.12, 0.38, 0.06, 6, 8, 0.016, bFlex, pSeed, 0.18);
        // 5-point plump glossy conical ruby-red wild strawberry with warm golden achenes!
        for (let k = 0; k < 5; k++) {
          const tf = k / 4;
          const ox = (k === 1 ? 0.006 : (k === 2 ? -0.006 : 0.0));
          const oz = (k === 3 ? 0.004 : 0.0);
          const isAchene = (k === 1 && rng() < 0.40);
          pushPt(bx + ox, topY - tf * 0.030, bz + oz,
            ca * 0.45, 0.72, sa * 0.45,
            isAchene ? 1.00 : 0.98,
            isAchene ? 0.74 : mix(0.08, 0.02, tf),
            isAchene ? 0.10 : 0.05,
            6, 0, mix(0.022, 0.011, tf), bFlex, pSeed, 0.92);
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
      const gy = microY(rx, rz, cx, cz, rad) + 0.012 + Math.sin(t * Math.PI) * 0.014;
      pushPt(rx, gy, rz, 0, 0.95, 0.2, 0.48, 0.14, 0.12, 0, 7, 0.008, 0.10, rng(), 0.72);
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL TIER 1 TURF PATCHES (+ ALL 4 TURF!)
  // ===========================================================================
  const buildMixedCarpetPatch = (cx: number, cz: number, rad: number) => {
    emitDarkHumusBed(cx, cz, rad, 14000);
    const golden = 2.39996323;

    // 1. Lush emerald Perennial Ryegrass carpet tapering organically at the perimeter!
    const nGrass = Math.round(5400 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.52;
      const wx = cx + Math.cos(a) * rad * rf * 1.05;
      const wz = cz + Math.sin(a) * rad * rf * 1.05;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;

      // Organic fBm drift for Creeping Thyme (NO hard circular cutout hole!)
      const thymeDrift = fbm3((wx - cx) * 1.65 - 1.4, 0.3, (wz - cz) * 1.65 + 1.1);
      const inThymeDrift = (wx < cx + rad * 0.05 && wz > cz - rad * 0.10 && thymeDrift > 0.58);
      if (inThymeDrift && rng() < 0.72) continue;

      const gy = microY(wx, wz, cx, cz, rad);
      const pNoise = fbm3(wx * 2.2, 0.4, wz * 2.2);
      const edgeShorten = mix(0.58, 1.0, ef);
      emitRyegrassTuft(wx, gy, wz, rng() < 0.55 ? 4 : 3, mix(0.76, 1.12, pNoise) * edgeShorten, clamp(0.45 + 0.55 * pNoise, 0.30, 1.0));
    }

    // 2. Interlocking trifoliate White & Red Clover mat dotted naturally with crisp blooms (~4% bloom rate!)
    const nClover = Math.round(4200 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.96);
      if (ef <= 0.08 || rng() > ef * 1.2) continue;

      const cloverDrift = fbm3(wx * 1.9 + 4.1, 0.5, wz * 1.9 - 3.2);
      if (cloverDrift < 0.24) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const isRed = cloverDrift > 0.64 && rng() < 0.45;
      // Natural dotted clover blooms (4.2% red, 3.6% white -> lush emerald dominates like 9207, 9208, 9212.jpg!)
      emitCloverRosette(wx, gy, wz, isRed, rng() < (isRed ? 0.044 : 0.036), clamp(0.55 + 0.45 * cloverDrift, 0.42, 1.0), mix(0.75, 1.05, ef));
    }

    // 3. Organic Creeping Thyme drift weaving naturally through the front-left shoulder
    emitCreepingThymeRegion(cx - rad * 0.36, cz + rad * 0.28, rad * 0.46, rad * 0.40, cx, cz, rad, 5600, false);

    // 4. Wild Strawberry runner colony with gleaming ruby-red strawberries on the front-right shoulder!
    const nStraw = Math.round(88 * dens);
    let prevX = cx + rad * 0.34, prevZ = cz + rad * 0.18;
    for (let i = 0; i < nStraw; i++) {
      const a = (i / Math.max(1, nStraw)) * Math.PI * 2 + rng() * 0.5;
      const dist = Math.sqrt(rng()) * rad * 0.46;
      const sx = cx + rad * 0.32 + Math.cos(a) * dist;
      const sz = cz + rad * 0.16 + Math.sin(a) * dist;
      if (patchEdgeFactor(sx, sz, cx, cz, rad * 0.92) < 0.15) continue;
      const gy = microY(sx, sz, cx, cz, rad);
      emitWildStrawberryPlant(sx, gy, sz, rRange(0.75, 1.0), rng() < 0.34, rng() < 0.72);
      if (i > 0 && Math.hypot(sx - prevX, sz - prevZ) < 0.42) {
        emitStrawberryRunnerLine(prevX, prevZ, sx, sz, cx, cz, rad);
      }
      prevX = sx; prevZ = sz;
    }
  };

  const buildRyeCloverPatch = (cx: number, cz: number, rad: number) => {
    emitDarkHumusBed(cx, cz, rad, 13000);
    const golden = 2.39996323;

    const nGrass = Math.round(5800 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.52;
      const wx = cx + Math.cos(a) * rad * rf * 1.05;
      const wz = cz + Math.sin(a) * rad * rf * 1.05;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const pNoise = fbm3(wx * 2.1, 0.3, wz * 2.1);
      emitRyegrassTuft(wx, gy, wz, rng() < 0.60 ? 4 : 3, mix(0.80, 1.15, pNoise) * mix(0.60, 1.0, ef), clamp(0.48 + 0.52 * pNoise, 0.32, 1.0));
    }

    const nClover = Math.round(5200 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 1.0;
      const wz = cz + Math.sin(a) * rad * rf * 1.0;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.96);
      if (ef <= 0.06 || rng() > ef * 1.2) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const cNoise = fbm3(wx * 1.8 - 2.4, 0.5, wz * 1.8 + 3.1);
      const isRed = cNoise > 0.56 && rng() < 0.48;
      // Crisp dotted White & Red Clover blooms (~4.5%) across lush emerald V-chevron foliage (9208, 9210, 9212, 9215.jpg!)
      emitCloverRosette(wx, gy, wz, isRed, rng() < (isRed ? 0.048 : 0.042), clamp(0.55 + 0.45 * cNoise, 0.42, 1.0), mix(0.78, 1.08, ef));
    }
  };

  const buildCreepingThymePatch = (cx: number, cz: number, rad: number) => {
    emitDarkHumusBed(cx, cz, rad * 1.02, 18000);
    // Multi-mounded billowing lime-emerald Creeping Thyme cushions (matching 9214.jpg!)
    emitCreepingThymeRegion(cx - rad * 0.06, cz - rad * 0.04, rad * 0.96, rad * 0.88, cx, cz, rad, 19500, true);
    emitCreepingThymeRegion(cx + rad * 0.28, cz + rad * 0.22, rad * 0.62, rad * 0.56, cx, cz, rad, 9500, false);
    // Soft meadow ryegrass blades feathering the outer edge naturally into the turf
    const nEdgeGrass = Math.round(950 * dens);
    for (let i = 0; i < nEdgeGrass; i++) {
      const a = rng() * Math.PI * 2;
      const rf = rRange(0.72, 1.04);
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.05) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitRyegrassTuft(wx, gy, wz, 3, rRange(0.58, 0.92) * mix(0.6, 1.0, ef), rRange(0.65, 0.95));
    }
  };

  const buildWildStrawberryPatch = (cx: number, cz: number, rad: number) => {
    emitDarkHumusBed(cx, cz, rad, 16000);
    const golden = 2.39996323;

    // Short lush Perennial Ryegrass & clover understory
    const nGrass = Math.round(4200 * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / nGrass);
      const a = i * golden + (rng() - 0.5) * 0.52;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.05 || rng() > ef * 1.2) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitRyegrassTuft(wx, gy, wz, 3, rRange(0.58, 0.92) * mix(0.58, 1.0, ef), rRange(0.52, 0.95));
    }
    const nClover = Math.round(1600 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + (rng() - 0.5) * 0.52;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.96);
      if (ef <= 0.08) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitCloverRosette(wx, gy, wz, false, rng() < 0.032, rRange(0.55, 0.95), mix(0.75, 1.0, ef));
    }

    // Lush Wild Strawberry runner colony: pleated fronds, crisp dotted 5-petal white flowers & gleaming ruby-red berries (9209, 9216.jpg!)
    const nPlants = Math.round(320 * dens);
    let prevX = cx, prevZ = cz;
    for (let i = 0; i < nPlants; i++) {
      const rf = Math.sqrt((i + rng()) / nPlants);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const sx = cx + Math.cos(a) * rad * rf * 0.92;
      const sz = cz + Math.sin(a) * rad * rf * 0.92;
      if (patchEdgeFactor(sx, sz, cx, cz, rad * 0.92) < 0.14) continue;
      const gy = microY(sx, sz, cx, cz, rad);
      emitWildStrawberryPlant(sx, gy, sz, rRange(0.72, 1.0), rng() < 0.32, rng() < 0.78);
      if (i > 0 && Math.hypot(sx - prevX, sz - prevZ) < 0.45) {
        emitStrawberryRunnerLine(prevX, prevZ, sx, sz, cx, cz, rad);
      }
      prevX = sx; prevZ = sz;
    }
  };

  let centerX = 0, centerY = 0.07, centerZ = 0, radius = 1.20;
  let macroTarget: [number, number, number] = [0.24, 0.07, 0.22];

  if (view === 'mixed') {
    buildMixedCarpetPatch(0, 0, 1.15);
    centerX = 0; centerY = 0.07; centerZ = 0; radius = 1.18;
    macroTarget = [0.26, 0.07, 0.20];
  } else if (view === 'clover') {
    buildRyeCloverPatch(0, 0, 1.15);
    centerX = 0; centerY = 0.07; centerZ = 0; radius = 1.18;
    macroTarget = [0.18, 0.07, 0.20];
  } else if (view === 'thyme') {
    buildCreepingThymePatch(0, 0, 1.08);
    centerX = 0; centerY = 0.05; centerZ = 0; radius = 1.12;
    macroTarget = [-0.22, 0.05, 0.36];
  } else if (view === 'strawberry') {
    buildWildStrawberryPatch(0, 0, 1.12);
    centerX = 0; centerY = 0.07; centerZ = 0; radius = 1.16;
    macroTarget = [0.22, 0.07, 0.22];
  } else {
    buildMixedCarpetPatch(-1.42,  1.22, 1.05);
    buildRyeCloverPatch(   1.42,  1.22, 1.05);
    buildCreepingThymePatch(-1.42, -1.22, 1.02);
    buildWildStrawberryPatch(1.42, -1.22, 1.05);
    centerX = 0; centerY = 0.07; centerZ = 0; radius = 2.60;
    macroTarget = [-1.20, 0.07, 1.40];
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
// Shaders — Pixel-ASCII Sunny Meadow Sky, Seamless Meadow Ground & Pure 3D ASCII Tier 1 Carpet!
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

  float n1 = noise2(vWorldPos.xz * 0.85);
  float n2 = noise2(vWorldPos.xz * 3.8);
  float grit = noise2(vWorldPos.xz * 26.0);

  // Subtle dark shadowed soil right under turf, seamlessly blending into sunlit emerald meadow turf!
  vec3 darkHumus = mix(vec3(0.036, 0.030, 0.018), vec3(0.088, 0.068, 0.038), n2 * 0.55 + grit * 0.45);
  vec3 outerMeadow = mix(vec3(0.055, 0.22, 0.038), vec3(0.155, 0.34, 0.058), n1 * 0.6 + grit * 0.4);
  float soilPocket = smoothstep(0.42, 0.78, n2) * 0.35;
  vec3 col = mix(outerMeadow, darkHumus, soilPocket);

  float aut = smoothstep(0.60, 0.82, uSeason) * (1.0 - smoothstep(0.90, 0.98, uSeason));
  float win = clamp(smoothstep(0.84, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.14, 0.12, 0.04), vec3(0.26, 0.20, 0.06), n2), aut * 0.55);
  col = mix(col, vec3(0.10, 0.11, 0.065), win * 0.50);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(9.0, 17.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 1 Base Carpet Shader v2 (Continuous Blades + Traveling Wind Waves!) ---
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
      // kind=6: Plump Glossy Ruby-Red Wild Strawberries (Early Summer -> Late Summer 0.28..0.76!)
      float grow = smoothstep(0.26 + pSeed * 0.05, 0.35 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.76 + pSeed * 0.06, uSeason);
      sizeScale = grow * fade;
      if (variant > 0.50) {
        float ripen = smoothstep(0.30 + pSeed * 0.05, 0.40 + pSeed * 0.05, uSeason);
        vec3 paleUnripe = vec3(0.70, 0.80, 0.42);
        albedo = mix(paleUnripe, aColor, ripen);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Wild Strawberry 5-Petal Pure White Blooms (Spring -> Early Summer 0.10..0.50!)
      float open = smoothstep(0.10 + pSeed * 0.05, 0.19 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.42 + pSeed * 0.07, 0.52 + pSeed * 0.07, uSeason);
      sizeScale = open * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: White/Red Clover Pom-Poms (0.18..0.74) & Misty Lilac Creeping Thyme Blooms (0.34..0.76)!
      float isThymeBloom = step(0.80, variant);
      float startB = mix(0.18, 0.34, isThymeBloom);
      float endB   = mix(0.68, 0.72, isThymeBloom);
      float open = smoothstep(startB + pSeed * 0.05, startB + 0.09 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(endB + pSeed * 0.06, endB + 0.12 + pSeed * 0.06, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Wild Strawberry Pleated Serrated Leaves (emerald -> crimson-russet Autumn!)
      float flush = smoothstep(0.05 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason);
      float winDie = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.94 + pSeed * 0.05, uSeason) * 0.55;
      sizeScale = clamp(flush * winDie, 0.25, 1.0);
      float autRed = smoothstep(0.62 + pSeed * 0.06, 0.80 + pSeed * 0.06, uSeason);
      vec3 strawAut = mix(vec3(0.60, 0.14, 0.06), vec3(0.44, 0.24, 0.05), variant);
      albedo = mix(albedo, strawAut, autRed * 0.82);
    } else if (kind > 1.5) {
      // kind=2: Trifoliate White/Red Clover & Evergreen Creeping Thyme Cushion
      float aut = smoothstep(0.64, 0.84, uSeason);
      float win = clamp(smoothstep(0.84, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      float isThyme = 1.0 - step(0.28, variant);
      sizeScale = mix(1.0 - win * 0.28, 1.0, isThyme);
      albedo = mix(albedo, mix(vec3(0.22, 0.24, 0.07), vec3(0.16, 0.18, 0.09), isThyme), aut * 0.40);
      albedo = mix(albedo, mix(vec3(0.11, 0.16, 0.06), vec3(0.16, 0.14, 0.10), isThyme), win * 0.50);
    } else {
      // kind=1: Perennial Ryegrass Emerald Blades (vibrant emerald Spring/Summer -> warm olive-gold Autumn -> compact frost Winter!)
      float spr = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.48, uSeason));
      float aut = smoothstep(0.62 + pSeed * 0.06, 0.80 + pSeed * 0.06, uSeason);
      float win = clamp(smoothstep(0.85, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      sizeScale = 1.0 - win * 0.20;
      albedo = mix(albedo, vec3(0.14, 0.46, 0.05), spr * 0.24);
      albedo = mix(albedo, vec3(0.38, 0.34, 0.08), aut * 0.46);
      albedo = mix(albedo, vec3(0.14, 0.20, 0.08), win * 0.52);
    }
  }

  // --- 2. CONTINUOUS TRAVELING MEADOW WIND-WAVE MOTION ---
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

  // --- 3. SUNNY MEADOW LIGHTING + SUBSURFACE EMERALD GLOW + GLOSSY RUBY STRAWBERRIES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);
  float isGreen  = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isFlower = (kind > 3.5 && kind < 5.5) ? 1.0 : 0.0;
  float isBerry  = (kind > 5.5 && variant > 0.5) ? 1.0 : 0.0;

  float sss = (isGreen + isFlower) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.4) * (0.22 + 0.26 * flex) + (1.0 - ndl) * 0.14) * max(L.y + 0.24, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 20.0) * 1.45 * (1.0 - snowCoat);

  vec3 greenHemi  = mix(vec3(0.008, 0.026, 0.006), uSkyCol * 0.36 + vec3(0.03, 0.07, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 flowerHemi = mix(vec3(0.30, 0.26, 0.28), uSkyCol * 0.54 + vec3(0.32, 0.28, 0.30), N.y * 0.5 + 0.5) * 0.76;
  vec3 berryHemi  = mix(vec3(0.28, 0.04, 0.04), uSkyCol * 0.38 + vec3(0.32, 0.06, 0.06), N.y * 0.5 + 0.5) * 0.68;
  vec3 soilHemi   = mix(vec3(0.03, 0.025, 0.02), uSkyCol * 0.32 + vec3(0.04, 0.035, 0.025), N.y * 0.5 + 0.5) * 0.42;
  vec3 hemi = mix(mix(greenHemi, flowerHemi, isFlower), mix(soilHemi, berryHemi, isBerry), (kind < 0.5 || kind > 5.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.26, isGreen + isFlower);
  vec3 sssTint = mix(vec3(0.26, 0.60, 0.09), vec3(0.76, 0.66, 0.70), isFlower);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(1.0, 0.95, 0.92) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  // CRITICAL: Tight cap (9 px) on dark humus crumbs prevents giant boxy 'M' soil squares in macro close-ups!
  float isHumusCrumb = (kind < 0.5 && variant < 0.50) ? 1.0 : 0.0;
  float maxPx = (isHumusCrumb > 0.5) ? 9.0 : ((kind > 5.5) ? 20.0 : 17.0);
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
      // Soft rounded granular soil crumbs, creeping runners & glossy ruby wild strawberries!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
      float bgMult = mix(0.56, 0.88, vSatin);
      float fgMult = mix(1.16, 1.10, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      // Creamy-white & rosy-magenta Clover pom-poms, lilac Thyme tufts & 5-petal white Wild Strawberry flowers!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.28 && ink < 0.30) discard;
      vec3 bgFl = vColor * 0.88;
      vec3 fgFl = min(vColor * 1.12 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgFl, fgFl, smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Continuous slender Perennial Ryegrass blades (crisp blade stroke with tiny core stem to eliminate mid-blade gaps!)
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.22 && ink < 0.30) discard;
      vec3 col = mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink));
      outColor = vec4(col, 1.0);
    } else {
      // Trifoliate Clover leaflets, Creeping Thyme micro-leaves & pleated Strawberry fronds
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
  private orbitTarget: [number, number, number] = [0, 0.07, 0];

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
    seasonPhase: 0.42, // Peak June Meadow: lush emerald Ryegrass + V-chevron Clover + gleaming Ruby Strawberries!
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
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 0.66;
    } else if (preset === 'top') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.78;
    } else {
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

    // 2. Meadow Ground Disc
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
