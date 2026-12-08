// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 2: Mid Meadow (v2 Ultra-Hyper-Realistic)
// Meadow Fescue (Festuca pratensis), Sweet Vernal Grass (Anthoxanthum odoratum) & Cocksfoot (Dactylis glomerata)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Pasture Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on humus/thatch/culms/blades/spikelets/panicles:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), ground-flush buried root thatch, continuous 10-to-12 segment razor-slender
//     arched emerald & chartreuse grass ribbons (ZERO boxy rectangular brick blades!), and distinct
//     delicate species-accurate seedheads rising gracefully above the sweeping pasture waves!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9237-9246.jpg):
//       1. Silky Needle-Thin Arched Grass Ribbons (eliminating dark vertical brick bars!): tightened
//          fragment blade core (abs(c.x) <= 0.085), slimmer tapered widths (0.012 -> 0.006 m), 10-12
//          tightly overlapping segments, longer wind-swept parabolic ribbons & radiant emerald/chartreuse tips!
//       2. Fixed Cocksfoot Hollow Donut Rings: blades & culms distribute uniformly across the ENTIRE
//          tussock core + edges with coherent wind-flow lean (ZERO hollow white rings!), and panicles
//          render as crisp airy chartreuse-green & cream-tipped one-sided sprays (9241, 9242, 9243.jpg!).
//       3. Authentic 80% Lush Grass / 20% Airy Seedheads Balance: calibrated Fescue (~9%), Sweet Vernal
//          (~12%) & Cocksfoot (~16%) flowering ratios so sunlit arched emerald waves lead visually instead
//          of a solid cotton-ball carpet, and fixed Fescue spikelets to true olive-gold & deep wine-bronze
//          (eliminating pastel pink lavender fuzz — matching 9237, 9238, 9239, 9240, 9244, 9245.jpg!).
//       4. Organic Multi-Lobed Windswept Pasture Drifts (no hard circular doormat outline!) + buried
//          fine root thatch (no dark spring specks) + vivid sunlit Noon default & glowing Golden sunset!

export type MidMeadowView = 'all' | 'pasture' | 'fescue' | 'vernal' | 'cocksfoot';
export type MidMeadowWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type MidMeadowTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type MidMeadowCamPreset = 'hero' | 'heads' | 'wind' | 'top';
export type MidMeadowAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface MidMeadowLabState {
  seed: number;
  view: MidMeadowView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: MidMeadowWeather;
  timePreset: MidMeadowTimePreset;
  camPreset: MidMeadowCamPreset;
  asciiMode: MidMeadowAsciiMode;
  bareThatch: boolean;
  pointCount: number;
  culmCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = buried fine dark humus & dry basal grass thatch (maxPx <= 7 px)
//                          1 = Meadow Fescue fine arching emerald blades & slender flowering culms (0.20-0.42 m)
//                          2 = Cocksfoot broad cascading blue-green / emerald tussock blades & tall stems (0.22-0.45 m)
//                          3 = Sweet Vernal Grass fine upright-arching yellow-green blades & wiry stalks (0.18-0.38 m)
//                          4 = Meadow Fescue airy branched panicles (pointed olive-gold & deep bronze-plum lance spikelets)
//                          5 = Sweet Vernal Grass slender pointed cylindrical golden-wheat / amber-honey flower spikes
//                          6 = Cocksfoot airy one-sided lobed "cock's foot" panicle clusters (chartreuse-cream + subtle plum)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const MID_MEADOW_STRIDE = 15;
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

export interface GeneratedMidMeadowCloud {
  data: Float32Array;
  pointCount: number;
  culmCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  headTarget: [number, number, number];
}

export function generateTier2MidMeadow(seed: number, view: MidMeadowView): GeneratedMidMeadowCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let culmCount = 0;

  // Plush silky detail solo (~160k-210k pts), buttery mobile 60 FPS in All 4 Pasture (~235k pts)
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

  // Multi-lobed organic windswept pasture drift mask (eliminates neat round doormat edges!)
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.18 * Math.sin(ang * 2.0 + cx * 0.7) + 0.13 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 1.1 + 3.1, 0.2, wz * 1.1 - 2.7) - 0.5) * 0.42 + harmonic;
    const normD = dist / Math.max(0.35, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.46) / 0.58), 0, 1);
  };

  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.2 + 2.1, 0.3, wz * 1.2 - 1.7) - 0.32) * 0.020;
    return h * ef;
  };

  // ===========================================================================
  // 1. BURIED FINE ROOT THATCH & OLIVE-LOAM CROWN (strictly inside root base -> zero spring specks!)
  // ===========================================================================
  const emitRootThatchBed = (cx: number, cz: number, rad: number, budget: number) => {
    const nPts = Math.round(budget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const rf = Math.sqrt((i + rng()) / nPts);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.86;
      const wz = cz + Math.sin(a) * rad * rf * 0.86;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.84);
      if (ef <= 0.12 || rng() > ef * 1.1) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const n = fbm3(wx * 4.2, 0.5, wz * 4.2);
      const grain = 0.84 + rng() * 0.24;
      const isDryThatch = n > 0.52 && rng() < 0.55;
      const r = (isDryThatch ? 0.16 : mix(0.036, 0.085, n)) * grain;
      const g = (isDryThatch ? 0.16 : mix(0.042, 0.095, n)) * grain;
      const b = (isDryThatch ? 0.055 : mix(0.016, 0.036, n)) * grain;
      pushPt(wx, gy + 0.002 + rng() * 0.004, wz,
        (rng() - 0.5) * 0.20, 0.98, (rng() - 0.5) * 0.20,
        r, g, b, 0, isDryThatch ? 10 : 11,
        rRange(0.009, 0.014), 0.0, rng(), isDryThatch ? 0.58 : 0.28);
    }
  };

  // ===========================================================================
  // 2. RAZOR-SLENDER CONTINUOUS ARCHING GRASS RIBBONS (10-12 SEGMENTS — ZERO BRICK BARS!)
  // ===========================================================================
  const emitArchedBlade = (
    bx: number, gy: number, bz: number,
    az: number, bladeH: number, archReach: number,
    baseWidth: number, kind: number,
    colBase: [number, number, number], colTip: [number, number, number],
    sunMix: number, pSeed: number, variant: number, segs = 10, windFlowBias = 0.42
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    // Coherent windswept pasture drift (+X/+Z flow like 9237, 9244, 9246.jpg!) while preserving natural organic splay!
    const dirX = ca * (1.0 - windFlowBias) + windFlowBias * 0.94;
    const dirZ = sa * (1.0 - windFlowBias) + windFlowBias * 0.34;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const lx = dirX / dLen, lz = dirZ / dLen;

    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      const bendCurve = Math.pow(t, 1.52);
      const px = bx + lx * (bendCurve * archReach);
      // Graceful long arching ribbon: rises cleanly, arcs over smoothly at 65% height so tips catch raking sunlight!
      const py = gy + 0.002 + Math.sin(t * Math.PI * 0.64) * bladeH;
      const pz = bz + lz * (bendCurve * archReach);

      // Blade arch normal tilts up along the sweeping curve -> luminous sunlit wave crest highlights!
      const [nx, ny, nz] = normalize3(lx * (0.18 + 0.32 * t), mix(0.76, 0.98, t), lz * (0.18 + 0.32 * t));
      // Deep shadowed pasture base -> radiant vibrant sunlit emerald-chartreuse blade tip!
      const sh = clamp(Math.pow(sunMix, 1.15) * mix(0.18, 1.24, Math.pow(t, 0.72)), 0.08, 1.28);
      const r = mix(colBase[0], colTip[0], Math.pow(t, 0.85)) * sh;
      const g = mix(colBase[1], colTip[1], Math.pow(t, 0.78)) * sh;
      const b = mix(colBase[2], colTip[2], Math.pow(t, 0.90)) * sh;

      // Slender blade glyphs ('|', 'I', '^', 'v')
      const gId = (k === segs - 1) ? 15 : (k <= 2 ? 7 : 12);
      const flex = Math.pow(t, 1.38) * 0.96;
      pushPt(px, py, pz, nx, ny, nz, r, g, b,
        kind, gId, mix(baseWidth, baseWidth * 0.46, t), flex, pSeed, variant);
    }
  };

  // 2A. MEADOW FESCUE (Festuca pratensis — 9238, 9239, 9246.jpg!)
  //     Lush fine sweeping emerald blades + slender tall culms carrying airy branched olive-gold & deep bronze-plum lance spikelets!
  const emitMeadowFescueClump = (
    wx: number, gy: number, wz: number,
    heightScale: number, sunMix: number, withPanicle: boolean, bladeCount: number
  ) => {
    culmCount++;
    const pSeed = rng();
    const hue = rng();

    // 1. Silky slender sweeping emerald & chartreuse blades (0.18-0.36 m)
    for (let b = 0; b < bladeCount; b++) {
      const az = (b / Math.max(1, bladeCount)) * Math.PI * 2 + rRange(-0.48, 0.48);
      const ox = wx + Math.cos(az) * rRange(0.004, 0.042);
      const oz = wz + Math.sin(az) * rRange(0.004, 0.042);
      const bH = rRange(0.19, 0.35) * heightScale;
      const arch = bH * rRange(0.68, 1.28);
      emitArchedBlade(
        ox, gy, oz, az, bH, arch, 0.0135, 1,
        [0.014 * (0.86 + hue * 0.24), 0.068 * (0.88 + hue * 0.22), 0.008],
        [0.205 * (0.86 + hue * 0.24), 0.495 * (0.88 + hue * 0.22), 0.046],
        sunMix, pSeed, hue, 10, 0.44
      );
    }

    // 2. Slender Upright Flowering Culm + Delicate Airy Olive-Gold & Bronze-Plum Panicle (9238, 9239.jpg!)
    if (withPanicle) {
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const lx = ca * 0.38 + 0.62, lz = sa * 0.38 + 0.20;
      const ll = Math.hypot(lx, lz) || 1;
      const dirX = lx / ll, dirZ = lz / ll;

      const culmH = rRange(0.32, 0.46) * heightScale;
      const bow = culmH * rRange(0.34, 0.62);
      const segs = 12;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.15) / segs;
        const frac = t * 0.70;
        const px = wx + dirX * (Math.pow(frac, 1.48) * bow);
        const py = gy + 0.002 + frac * culmH;
        const pz = wz + dirZ * (Math.pow(frac, 1.48) * bow);
        const sh = mix(0.22, 1.10, t) * sunMix;
        pushPt(px, py, pz, dirX * 0.22, 0.95, dirZ * 0.22,
          mix(0.02, 0.22, t) * sh, mix(0.09, 0.44, t) * sh, mix(0.01, 0.05, t) * sh,
          1, 7, mix(0.011, 0.007, t), Math.pow(frac, 1.38) * 0.96, pSeed, hue);
      }

      // Airy branched panicle with elongated pointed olive-green & bronze-wine lance spikelets (NEVER pink cotton!)
      const panLen = culmH * 0.34;
      const bronzeTone = rng(); // 0 = olive-chartreuse-gold (9238.jpg), 1 = olive-bronze with subtle wine glume keel (9239.jpg!)
      for (let node = 0; node < 5; node++) {
        const nf = node / 4;
        const nFrac = 0.70 + nf * 0.30;
        const nx0 = wx + dirX * (Math.pow(nFrac, 1.48) * bow);
        const ny0 = gy + 0.002 + nFrac * culmH;
        const nz0 = wz + dirZ * (Math.pow(nFrac, 1.48) * bow);
        const nFlex = Math.pow(nFrac, 1.38) * 0.98;

        pushPt(nx0, ny0, nz0, dirX * 0.25, 0.95, dirZ * 0.25,
          0.18, 0.36, 0.07, 4, 7, 0.007, nFlex, pSeed, 0.15);

        const nBranches = node < 3 ? 2 : 1;
        for (let br = 0; br < nBranches; br++) {
          const ba = az + (node * 2.2 + br * 2.8) + rng() * 0.5;
          const bLen = panLen * mix(0.42, 0.12, nf) * rRange(0.75, 1.22);
          const bdx = Math.cos(ba) * 0.62 + dirX * 0.48;
          const bdz = Math.sin(ba) * 0.62 + dirZ * 0.48;
          const bx1 = nx0 + bdx * bLen;
          const by1 = ny0 + bLen * rRange(0.24, 0.56);
          const bz1 = nz0 + bdz * bLen;

          for (let sp = 0; sp < 3; sp++) {
            const sf = sp / 2;
            const sx = mix(nx0, bx1, 0.52 + sf * 0.48);
            const sy = mix(ny0, by1, 0.52 + sf * 0.48) + sf * 0.011;
            const sz = mix(nz0, bz1, 0.52 + sf * 0.48);
            // Authentic Meadow Fescue palette: olive-chartreuse & golden-bronze with deep wine-plum keel (9238, 9239.jpg!)
            const r = mix(0.32, 0.46, bronzeTone) * mix(0.78, 1.10, sf);
            const g = mix(0.46, 0.34, bronzeTone) * mix(0.78, 1.08, sf);
            const b = mix(0.08, 0.16, bronzeTone) * mix(0.78, 1.10, sf);
            pushPt(sx, sy, sz, bdx * 0.35, 0.90, bdz * 0.35,
              r, g, b, 4, sp === 2 ? 15 : 14, mix(0.013, 0.008, sf), nFlex, pSeed, bronzeTone);
          }
        }
      }
    }
  };

  // 2B. SWEET VERNAL GRASS (Anthoxanthum odoratum — 9240, 9245.jpg!)
  //     Vibrant slender emerald-yellow-green blades + distinct pointed cylindrical GOLDEN-WHEAT spikes rising cleanly above!
  const emitSweetVernalClump = (
    wx: number, gy: number, wz: number,
    heightScale: number, sunMix: number, withSpike: boolean, bladeCount: number
  ) => {
    culmCount++;
    const pSeed = rng();
    const hue = rng();

    // 1. Vibrant fine sweeping emerald-to-chartreuse meadow blades
    for (let b = 0; b < bladeCount; b++) {
      const az = (b / Math.max(1, bladeCount)) * Math.PI * 2 + rRange(-0.48, 0.48);
      const ox = wx + Math.cos(az) * rRange(0.004, 0.036);
      const oz = wz + Math.sin(az) * rRange(0.004, 0.036);
      const bH = rRange(0.16, 0.29) * heightScale;
      const arch = bH * rRange(0.50, 0.96);
      emitArchedBlade(
        ox, gy, oz, az, bH, arch, 0.0125, 3,
        [0.018 * (0.86 + hue * 0.24), 0.078 * (0.88 + hue * 0.22), 0.008],
        [0.235 * (0.86 + hue * 0.24), 0.510 * (0.88 + hue * 0.22), 0.048],
        sunMix, pSeed, hue, 9, 0.40
      );
    }

    // 2. Distinct Slender Pointed Cylindrical Golden-Wheat / Amber-Honey Spike (exact 9240, 9245.jpg!)
    if (withSpike) {
      const az = rng() * Math.PI * 2;
      const sx0 = wx + Math.cos(az) * rRange(0.004, 0.030);
      const sz0 = wz + Math.sin(az) * rRange(0.004, 0.030);
      const stemH = rRange(0.26, 0.41) * heightScale;
      const leanX = Math.cos(az) * 0.035 + 0.075;
      const leanZ = Math.sin(az) * 0.035 + 0.025;
      const segs = 10;

      let hx = sx0, hy = gy, hz = sz0;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.15) / segs;
        const px = sx0 + leanX * Math.pow(t, 1.42);
        const py = gy + 0.002 + t * stemH;
        const pz = sz0 + leanZ * Math.pow(t, 1.42);
        const sh = mix(0.24, 1.08, t) * sunMix;
        pushPt(px, py, pz, 0.18, 0.96, 0.18,
          mix(0.03, 0.28, t) * sh, mix(0.11, 0.44, t) * sh, mix(0.01, 0.06, t) * sh,
          3, 7, mix(0.0095, 0.0065, t), Math.pow(t, 1.38) * 0.92, pSeed, hue);
        hx = px; hy = py; hz = pz;
      }

      // Slimmer, sharper bristling golden-wheat spindle (4.2-6.2 cm long, 12 crisp glumes — 9240.jpg!)
      const spikeLen = rRange(0.044, 0.064) * heightScale;
      const spikeRad = rRange(0.007, 0.010);
      const goldTone = rng();
      const sFlex = 0.94;
      for (let f = 0; f < 12; f++) {
        const tf = f / 11;
        const profile = Math.sin(Math.pow(tf, 0.78) * Math.PI);
        const fa = f * 2.39996 + rng() * 0.3;
        const rOut = spikeRad * (0.24 + 0.78 * profile);
        const fx = hx + leanX * (tf * 0.35) + Math.cos(fa) * rOut;
        const fy = hy + tf * spikeLen;
        const fz = hz + leanZ * (tf * 0.35) + Math.sin(fa) * rOut;
        const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.50, 0.84, Math.sin(fa) * 0.50);

        const tipGlow = mix(0.76, 1.12, tf);
        const r = mix(0.84, 0.98, goldTone) * tipGlow;
        const g = mix(0.58, 0.76, goldTone) * tipGlow;
        const b = mix(0.11, 0.22, goldTone) * tipGlow;
        pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
          5, tf > 0.76 ? 15 : ((f & 1) ? 14 : 8),
          mix(0.012, 0.008, tf) * (0.75 + 0.35 * profile), sFlex, pSeed, goldTone);
      }
    }
  };

  // 2C. COCKSFOOT / ORCHARD GRASS FOUNTAIN TUSSOCK (Dactylis glomerata — 9241, 9242, 9243.jpg!)
  //     SOLID lush cascading emerald/blue-green fountain (NO hollow center donut rings!) crowned with
  //     delicate airy one-sided chartreuse-green & cream-tipped "cock's foot" lobed spikelet sprays!
  const emitCocksfootTussock = (
    cx: number, gy: number, cz: number,
    clumpRad: number, heightScale: number, sunMix: number, bladeCount: number, stemCount: number
  ) => {
    culmCount += stemCount;
    const pSeed = rng();
    const hue = rng();

    // 1. Solid uniform-disk cascading emerald/blue-green fountain blades (center rises upright, outer cascades gracefully — 9241.jpg!)
    for (let b = 0; b < bladeCount; b++) {
      const rf = Math.sqrt(rng());
      const az = rng() * Math.PI * 2;
      const bx = cx + Math.cos(az) * clumpRad * rf;
      const bz = cz + Math.sin(az) * clumpRad * rf;
      const bH = mix(rRange(0.28, 0.42), rRange(0.18, 0.30), rf) * heightScale;
      const arch = bH * mix(rRange(0.36, 0.68), rRange(0.82, 1.32), rf);
      // Slight glaucous emerald-blue-green Cocksfoot sheen
      emitArchedBlade(
        bx, gy, bz, az, bH, arch, 0.0155, 2,
        [0.012 * (0.86 + hue * 0.24), 0.064 * (0.88 + hue * 0.22), 0.018],
        [0.135 * (0.86 + hue * 0.24), 0.425 * (0.88 + hue * 0.22), 0.092],
        sunMix, pSeed, hue, 10, 0.32
      );
    }

    // 2. Tall Upright-to-Gently-Sweeping Flowering Culms Distributed Across the WHOLE Clump (ZERO donut ring!)
    for (let s = 0; s < stemCount; s++) {
      const rf = Math.sqrt(rng()); // Uniform across center AND rim!
      const az = rng() * Math.PI * 2;
      const sx0 = cx + Math.cos(az) * clumpRad * rf * 0.88;
      const sz0 = cz + Math.sin(az) * clumpRad * rf * 0.88;
      // Coherent wind-swept direction with gentle organic spread (NOT radiating away from the center!)
      const leanAngle = rRange(-0.55, 0.55) + 0.34; // leans predominantly downwind + gentle natural jitter
      const lx = Math.cos(leanAngle) * 0.72 + Math.cos(az) * (0.28 * rf);
      const lz = Math.sin(leanAngle) * 0.72 + Math.sin(az) * (0.28 * rf);
      const dl = Math.hypot(lx, lz) || 1;
      const dirX = lx / dl, dirZ = lz / dl;

      const stemH = mix(rRange(0.36, 0.48), rRange(0.28, 0.40), rf) * heightScale;
      const bow = stemH * rRange(0.20, 0.42);
      const segs = 11;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.15) / segs;
        const frac = t * 0.73;
        const px = sx0 + dirX * (Math.pow(frac, 1.45) * bow);
        const py = gy + 0.002 + frac * stemH;
        const pz = sz0 + dirZ * (Math.pow(frac, 1.45) * bow);
        const sh = mix(0.22, 1.06, t) * sunMix;
        pushPt(px, py, pz, dirX * 0.22, 0.95, dirZ * 0.22,
          mix(0.018, 0.14, t) * sh, mix(0.08, 0.38, t) * sh, mix(0.02, 0.08, t) * sh,
          2, 7, mix(0.012, 0.008, t), Math.pow(frac, 1.38) * 0.94, pSeed, hue);
      }

      // Airy One-Sided Lobed "Cock's Foot" Panicle: glowing chartreuse-green glumes + pale cream rim + subtle plum anthers (9242, 9243.jpg!)
      const hasRoseAnthers = rng() < 0.32;
      const lobeCount = 4;
      for (let lb = 0; lb < lobeCount; lb++) {
        const lf = lb / (lobeCount - 1);
        const nFrac = 0.72 + lf * 0.28;
        const ax = sx0 + dirX * (Math.pow(nFrac, 1.45) * bow);
        const ay = gy + 0.002 + nFrac * stemH;
        const azPos = sz0 + dirZ * (Math.pow(nFrac, 1.45) * bow);
        const lFlex = Math.pow(nFrac, 1.38) * 0.96;

        const sideReach = mix(0.044, 0.007, lf) * heightScale;
        const sideAz = leanAngle + (lb === 0 ? 0.55 : (lb === 1 ? -0.45 : 0.18));
        const lobeCx = ax + Math.cos(sideAz) * sideReach;
        const lobeCy = ay + (lb === lobeCount - 1 ? 0.012 : 0.003);
        const lobeCz = azPos + Math.sin(sideAz) * sideReach;

        if (sideReach > 0.014) {
          pushPt(mix(ax, lobeCx, 0.5), mix(ay, lobeCy, 0.5), mix(azPos, lobeCz, 0.5),
            0.2, 0.95, 0.2, 0.12, 0.34, 0.07, 6, 7, 0.007, lFlex, pSeed, 0.10);
        }

        // Crisp 6-point triangular lobe — true backlit chartreuse-green & pale lime-cream (NEVER solid white cauliflower!)
        const lobeRad = mix(0.018, 0.011, lf);
        for (let g = 0; g < 6; g++) {
          const ga = g * 2.39996 + rng() * 0.4;
          const gr = (g === 0) ? 0.0 : lobeRad * rRange(0.42, 1.0);
          const gx = lobeCx + Math.cos(ga) * gr;
          const gyPt = lobeCy + (g === 0 ? 0.009 : (g / 5 - 0.35) * lobeRad * 1.35);
          const gz = lobeCz + Math.sin(ga) * gr;
          const [gnx, gny, gnz] = normalize3(Math.cos(ga) * 0.42, 0.88, Math.sin(ga) * 0.42);

          const isPlumTip = hasRoseAnthers && (g >= 4);
          const isSunlitRim = !isPlumTip && (g <= 1);
          const r = isPlumTip ? 0.48 : (isSunlitRim ? 0.64 : 0.32);
          const grn = isPlumTip ? 0.24 : (isSunlitRim ? 0.76 : 0.54);
          const b = isPlumTip ? 0.28 : (isSunlitRim ? 0.34 : 0.16);
          pushPt(gx, gyPt, gz, gnx, gny, gnz, r, grn, b,
            6, (g === 0 || g === 5) ? 15 : 8,
            mix(0.013, 0.009, lf), lFlex, pSeed, isPlumTip ? 0.85 : 0.42);
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL TIER 2 MID-MEADOW PASTURE FORMS
  // ===========================================================================
  const buildOpenPasturePatch = (cx: number, cz: number, rad: number) => {
    // Rolling backlit emerald pasture swell: 80% sweeping emerald blades + delicate airy Fescue, Sweet Vernal & Cocksfoot seedheads!
    emitRootThatchBed(cx, cz, rad, 7000);
    const golden = 2.39996323;

    // 1. Dominant flowing Meadow Fescue emerald carpet (airy olive-bronze panicles on ~8% of clumps)
    const nFescue = Math.round(4350 * dens);
    for (let i = 0; i < nFescue; i++) {
      const rf = Math.sqrt((i + rng()) / nFescue);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.12;
      const wz = cz + Math.sin(a) * rad * rf * 1.12;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.5, 0.3, wz * 1.5);
      const hScale = mix(0.50, 1.08, ef) * mix(0.84, 1.16, swell);
      emitMeadowFescueClump(wx, gy, wz, hScale, clamp(0.48 + 0.52 * swell, 0.35, 1.0), rng() < 0.075, rng() < 0.55 ? 4 : 3);
    }

    // 2. Natural drifts of Sweet Vernal Grass with crisp golden-wheat spikes (~10% spike ratio)
    const nVernal = Math.round(1950 * dens);
    for (let i = 0; i < nVernal; i++) {
      const rf = Math.sqrt((i + rng()) / nVernal);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.02;
      const wz = cz + Math.sin(a) * rad * rf * 1.02;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.96);
      if (ef <= 0.06) continue;
      const drift = fbm3(wx * 1.6 + 4.4, 0.4, wz * 1.6 - 3.1);
      if (drift < 0.30) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitSweetVernalClump(wx, gy, wz, mix(0.58, 1.08, ef), clamp(0.54 + 0.46 * drift, 0.40, 1.0), rng() < 0.11, 3);
    }

    // 3. Irregular organic Cocksfoot fountain tussocks embedded across the pasture swell (NO hollow donuts!)
    const nCocks = Math.max(4, Math.round(10 * Math.sqrt(dens)));
    for (let i = 0; i < nCocks; i++) {
      const a = i * golden + rng() * 0.6;
      const rf = Math.sqrt((i + 0.4) / nCocks) * 0.72;
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const gy = microY(wx, wz, cx, cz, rad);
      emitCocksfootTussock(wx, gy, wz, rRange(0.22, 0.34), rRange(0.86, 1.12), rRange(0.72, 1.0),
        Math.round(125 * Math.sqrt(dens)), Math.round(12 * Math.sqrt(dens)));
    }
  };

  const buildMeadowFescuePatch = (cx: number, cz: number, rad: number) => {
    // Sweeping sunlit Meadow Fescue pasture: rich emerald arched ribbons + airy olive-gold & bronze-plum panicles (9238, 9239, 9246.jpg!)
    emitRootThatchBed(cx, cz, rad, 6500);
    const golden = 2.39996323;
    const nFescue = Math.round(6400 * dens);
    for (let i = 0; i < nFescue; i++) {
      const rf = Math.sqrt((i + rng()) / nFescue);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.12;
      const wz = cz + Math.sin(a) * rad * rf * 1.12;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.45, 0.3, wz * 1.45);
      emitMeadowFescueClump(wx, gy, wz, mix(0.52, 1.12, ef) * mix(0.85, 1.16, swell),
        clamp(0.50 + 0.50 * swell, 0.36, 1.0), rng() < 0.095, rng() < 0.58 ? 4 : 3);
    }
  };

  const buildSweetVernalPatch = (cx: number, cz: number, rad: number) => {
    // Fragrant Sweet Vernal stand: lush emerald-lime blades studded with distinct golden-wheat spikes (9240, 9245.jpg!)
    emitRootThatchBed(cx, cz, rad, 6500);
    const golden = 2.39996323;
    const nVernal = Math.round(6100 * dens);
    for (let i = 0; i < nVernal; i++) {
      const rf = Math.sqrt((i + rng()) / nVernal);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.12;
      const wz = cz + Math.sin(a) * rad * rf * 1.12;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.55 - 2.2, 0.4, wz * 1.55 + 1.8);
      emitSweetVernalClump(wx, gy, wz, mix(0.52, 1.10, ef) * mix(0.84, 1.14, swell),
        clamp(0.52 + 0.48 * swell, 0.38, 1.0), rng() < 0.14, 4);
    }
  };

  const buildCocksfootPatch = (cx: number, cz: number, rad: number) => {
    // Vigorous solid Cocksfoot fountain clump: organic asymmetric tussocks (NO hollow white donuts!) + airy chartreuse/plum sprays (9241, 9242, 9243.jpg!)
    emitRootThatchBed(cx, cz, rad * 0.90, 6000);
    // Main hero tussock + 5 organic irregular staggered tussocks overlapping seamlessly into one living meadow clump!
    emitCocksfootTussock(cx - 0.06, microY(cx - 0.06, cz + 0.04, cx, cz, rad), cz + 0.04, 0.48, 1.12, 0.96,
      Math.round(1500 * dens), Math.round(95 * dens));
    const offsets: Array<[number, number, number, number]> = [
      [ 0.46,  0.22, 0.36, 0.96],
      [-0.48,  0.28, 0.34, 0.90],
      [ 0.32, -0.44, 0.38, 0.98],
      [-0.42, -0.36, 0.35, 0.92],
      [ 0.05,  0.56, 0.30, 0.84],
    ];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oz, cRad, hS] = offsets[i];
      const sx = cx + ox * (rad / 1.42);
      const sz = cz + oz * (rad / 1.42);
      const gy = microY(sx, sz, cx, cz, rad);
      emitCocksfootTussock(sx, gy, sz, cRad, hS, rRange(0.76, 1.0),
        Math.round(780 * dens), Math.round(44 * dens));
    }
    // Fine natural pasture grass blades feathering organically around the Cocksfoot base
    const nEdge = Math.round(2350 * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nEdge; i++) {
      const rf = Math.sqrt((i + rng()) / nEdge);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 1.10;
      const wz = cz + Math.sin(a) * rad * rf * 1.10;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.05) continue;
      emitMeadowFescueClump(wx, microY(wx, wz, cx, cz, rad), wz, rRange(0.46, 0.80) * mix(0.55, 1.0, ef), 0.80, false, 3);
    }
  };

  let centerX = 0, centerY = 0.22, centerZ = 0, radius = 1.65;
  let headTarget: [number, number, number] = [0.24, 0.34, 0.20];

  if (view === 'pasture') {
    buildOpenPasturePatch(0, 0, 1.55);
    centerX = 0; centerY = 0.22; centerZ = 0; radius = 1.64;
    headTarget = [0.24, 0.34, 0.20];
  } else if (view === 'fescue') {
    buildMeadowFescuePatch(0, 0, 1.50);
    centerX = 0; centerY = 0.22; centerZ = 0; radius = 1.60;
    headTarget = [0.22, 0.36, 0.20];
  } else if (view === 'vernal') {
    buildSweetVernalPatch(0, 0, 1.48);
    centerX = 0; centerY = 0.20; centerZ = 0; radius = 1.56;
    headTarget = [0.18, 0.33, 0.22];
  } else if (view === 'cocksfoot') {
    buildCocksfootPatch(0, 0, 1.42);
    centerX = 0; centerY = 0.24; centerZ = 0; radius = 1.52;
    headTarget = [0.14, 0.38, 0.16];
  } else {
    buildOpenPasturePatch(-1.95,  1.65, 1.42);
    buildMeadowFescuePatch( 1.95,  1.65, 1.40);
    buildSweetVernalPatch(-1.95, -1.65, 1.40);
    buildCocksfootPatch(   1.95, -1.65, 1.34);
    centerX = 0; centerY = 0.22; centerZ = 0; radius = 3.55;
    headTarget = [-1.65, 0.34, 1.85];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / MID_MEADOW_STRIDE,
    culmCount,
    centerX,
    centerY,
    centerZ,
    radius,
    headTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Pasture Sky, Rolling Meadow Ground & Pure 3D ASCII Tier 2 Mid Meadow v2!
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
  if (r > 24.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.55);
  float n2 = noise2(vWorldPos.xz * 2.8);
  float grit = noise2(vWorldPos.xz * 22.0);

  vec3 pastureTurf = mix(vec3(0.055, 0.22, 0.036), vec3(0.165, 0.36, 0.055), n1 * 0.6 + grit * 0.4);
  vec3 earthPocket = mix(vec3(0.042, 0.036, 0.020), vec3(0.092, 0.078, 0.038), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(pastureTurf, earthPocket, smoothstep(0.48, 0.82, n2) * 0.24);

  float hay = smoothstep(0.52, 0.72, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.82, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.20, 0.18, 0.055), vec3(0.36, 0.29, 0.08), n2), hay * 0.60);
  col = mix(col, vec3(0.13, 0.125, 0.075), win * 0.55);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(13.0, 23.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 2: Mid Meadow Shader v2 (Silky Ribbons + Sweeping Wind Ripples!) ---
const PURE_MID_MEADOW_VS = `#version 300 es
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
  vSatin = (kind < 0.5) ? clamp(variant, 0.44, 0.85) : 0.54;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC TIER 2 MID-MEADOW SEASONAL LIFECYCLE ---
  if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    float spr = smoothstep(0.06, 0.20, uSeason) * (1.0 - smoothstep(0.30, 0.44, uSeason));
    float hay = smoothstep(0.50 + pSeed * 0.06, 0.68 + pSeed * 0.06, uSeason);
    float aut = smoothstep(0.68 + pSeed * 0.06, 0.84 + pSeed * 0.06, uSeason);
    float win = clamp(smoothstep(0.84, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

    if (kind > 3.5) {
      // Seedheads & Panicles (kind=4 Fescue, kind=5 Sweet Vernal, kind=6 Cocksfoot)
      float isVernalHead = (kind > 4.5 && kind < 5.5) ? 1.0 : 0.0;
      float startEmerge = mix(0.22, 0.11, isVernalHead);
      float emerge = smoothstep(startEmerge + pSeed * 0.05, startEmerge + 0.11 + pSeed * 0.05, uSeason);
      float winterShatter = 1.0 - smoothstep(0.86 + pSeed * 0.06, 0.96 + pSeed * 0.03, uSeason) * 0.72;
      sizeScale = emerge * winterShatter;

      vec3 ripeWheat = mix(vec3(0.82, 0.66, 0.22), vec3(0.66, 0.50, 0.20), variant);
      albedo = mix(albedo, ripeWheat, hay * 0.74);
      albedo = mix(albedo, vec3(0.42, 0.33, 0.16), win * 0.65);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // Silky Mid-Meadow Blades (kind=1 Fescue, kind=2 Cocksfoot, kind=3 Sweet Vernal)
      float springGrow = mix(0.64, 1.0, smoothstep(0.04, 0.22, uSeason));
      float winterMat  = 1.0 - win * 0.26;
      pos.y *= springGrow * winterMat;
      albedo = mix(albedo, vec3(0.14, 0.48, 0.05), spr * 0.24);
      vec3 hayGold = mix(vec3(0.48, 0.44, 0.09), vec3(0.58, 0.46, 0.11), variant);
      albedo = mix(albedo, hayGold, hay * 0.58 * (0.45 + 0.55 * flex));
      albedo = mix(albedo, vec3(0.40, 0.28, 0.09), aut * 0.62);
      albedo = mix(albedo, vec3(0.24, 0.21, 0.10), win * 0.68);
    }
  }

  // --- 2. SWEEPING TRAVELING WIND RIPPLES ACROSS THE 0.20-0.45 m PASTURE (9237, 9244, 9246.jpg!) ---
  float rippleCrest = 0.0;
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.95 + pos.z * 0.85;
    float primaryWave = sin(waveCoord - uTime * (1.85 + uWind * 3.4));
    float crossGust   = sin(waveCoord * 1.85 - uTime * (3.1 + uWind * 4.2) + pos.z * 1.65);
    float gustEnv     = 0.22 + 0.78 * (0.5 + 0.5 * (primaryWave * 0.68 + crossGust * 0.32));
    rippleCrest = clamp(0.5 + 0.5 * primaryWave, 0.0, 1.0) * flex;

    float bend = (0.016 + uWind * 0.148) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.32, bend * bend * 1.40);
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.65 : 0.82), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. LUMINOUS RAKING SUNLIGHT + SILKY WAVE-CREST SHEEN (9237, 9244, 9246.jpg!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);
  float isBlade = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isHead  = (kind > 3.5) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.3);
  float rimSheen  = pow(1.0 - abs(dot(N, V)), 2.2) * max(L.y + 0.25, 0.0);
  // Subtle sunlit shimmer rides right along the bending wind-ripple crests!
  float sss = (isBlade * 1.05 + isHead * 0.90) * (backLight * (0.28 + 0.34 * flex) + rimSheen * (0.14 + 0.22 * rippleCrest)) * max(L.y + 0.26, 0.0);

  vec3 bladeHemi = mix(vec3(0.008, 0.026, 0.006), uSkyCol * 0.36 + vec3(0.04, 0.09, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 headHemi  = mix(vec3(0.14, 0.14, 0.09), uSkyCol * 0.44 + vec3(0.18, 0.18, 0.11), N.y * 0.5 + 0.5) * 0.58;
  vec3 soilHemi  = mix(vec3(0.03, 0.028, 0.018), uSkyCol * 0.32 + vec3(0.04, 0.038, 0.022), N.y * 0.5 + 0.5) * 0.42;
  vec3 hemi = mix(mix(bladeHemi, headHemi, isHead), soilHemi, (kind < 0.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.26, isBlade + isHead);
  vec3 sssTint = mix(vec3(0.42, 0.76, 0.10), vec3(0.78, 0.68, 0.28), isHead);
  vec3 lit = albedo * (hemi + direct) + (albedo * 0.72 + vec3(0.10, 0.15, 0.03) * isBlade) * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  // Tight 7px cap on buried root thatch & 13px cap on fine blades keeps every grass ribbon razor-delicate!
  float maxPx = (kind < 0.5) ? 7.0 : ((kind > 3.5) ? 14.0 : 13.0);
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

const PURE_MID_MEADOW_FS = `#version 300 es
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
    } else if (vKind > 3.5) {
      // Crisp feathery glume cutouts for Fescue lance spikelets, Sweet Vernal wheat spikes & Cocksfoot lobes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.18 && ink < 0.34) discard;
      vec3 bgHead = vColor * 0.82;
      vec3 fgHead = min(vColor * 1.15 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgHead, fgHead, smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Razor-slender continuous grass ribbon (tight 0.085 filament eliminates boxy vertical brick bars!)
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.085 && ink < 0.36) discard;
      vec3 col = mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink));
      outColor = vec4(col, 1.0);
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
    float t = fract(ph + uTime * 0.09);
    p.y = 0.25 + sin(uTime * 1.2 + ph * 14.0) * 0.25 + t * 1.2;
    p.x += sin(uTime * 1.4 + ph * 20.0) * 0.5 + t * (0.8 + uWind * 2.2);
    p.z += cos(uTime * 1.1 + ph * 16.0) * 0.4;
    vColor = vec3(1.00, 0.94, 0.72);
    vGlyphId = 11.0;
    gl_PointSize = clamp((0.032 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 1.8, 4.0);
  } else if (uMode < 2.5) {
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

export class MidMeadowLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: MidMeadowLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private meadowProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private meadowVao: WebGLVertexArrayObject;
  private meadowVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedMidMeadowCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.24;
  private orbitDist = 3.0;
  private orbitTarget: [number, number, number] = [0, 0.22, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: MidMeadowLabState = {
    seed: 20261211,
    view: 'pasture',
    seasonPhase: 0.38,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon', // Crisp sun-drenched afternoon sky so emerald blades & golden spikes pop vividly!
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareThatch: false,
    pointCount: 0,
    culmCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: MidMeadowLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tier 2 Mid Meadow Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.meadowProg = compileProgram(gl, PURE_MID_MEADOW_VS, PURE_MID_MEADOW_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.meadowVao = mkVao();
    this.meadowVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateTier2MidMeadow(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 26.0;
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
    const rng = createRng(99311);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 6.0;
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
    const strideBytes = MID_MEADOW_STRIDE * 4;
    gl.bindVertexArray(this.meadowVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meadowVbo);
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
    this.state.culmCount = this.cloud.culmCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: MidMeadowView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTier2MidMeadow(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: MidMeadowView): void {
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

  public setWeather(w: MidMeadowWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: MidMeadowTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: MidMeadowAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareThatch(): void {
    this.state.bareThatch = !this.state.bareThatch;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: MidMeadowCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.44;
      this.orbitPitch = 0.24;
      this.orbitDist = r * 1.80;
    } else if (preset === 'heads') {
      this.orbitTarget = [...this.cloud.headTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.14;
      this.orbitDist = 0.85;
    } else if (preset === 'wind') {
      this.orbitTarget = [cx, cy + 0.04, cz];
      this.orbitYaw = 0.96;
      this.orbitPitch = 0.10;
      this.orbitDist = r * 1.40;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.90;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.45, 16.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.45, 16.0);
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
    // Crisp sunlit afternoon angle: illuminates arched blades & triggers subtle backlit translucency!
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
      this.state.weather === 'clear' ? 0.16 :
      this.state.weather === 'breeze' ? 0.48 :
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

    // 2. Rolling Meadow Ground Disc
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

    // 3. 100% Pure 3D ASCII Tier 2 Mid Meadow Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.meadowProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.meadowProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.meadowProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uBareMode'), this.state.bareThatch ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.meadowProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.meadowProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.meadowProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.meadowProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.meadowProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.meadowVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Sunlit Meadow Pollen Motes OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.bareThatch && this.state.seasonPhase > 0.25 && this.state.seasonPhase < 0.70) pMode = 1.0;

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
