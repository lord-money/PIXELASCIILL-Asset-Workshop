// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 5. Wet Biofilm & Aquatic Moss (v2 Ultra-Hyper-Realistic)
// Wet Biofilm & Aquatic Moss (coating submerged cobbles, wet bank stones & sunken roots across y = -0.62 m to +0.28 m):
//   1. Willow Moss (Fontinalis antipyretica — thick, lush, braided glossy dark-bottle-emerald cascades clothed
//      in dense overlapping 3-ranked pointed keeled leaves, draping heavily off velvety moss-tufted river
//      boulders into clear flowing water — 9633, 9634, 9635, 9636.jpg)
//   2. Filamentous Green River Algae (Cladophora / Spirogyra — continuous silky combed river-hair curtains &
//      sweeping undulating locks of luminous chartreuse-gold to deep emerald filaments streaming off dark wet
//      submerged cobbles with trapped oxygen micro-bubbles — 9638, 9639, 9640, 9642.jpg)
//   3. Sunken Root & Log Moss (Solid capped gnarled waterlogged riverbank log & branching sunken roots
//      straddling y = 0.0 m, heavily draped in overlapping glistening dark-emerald Fontinalis curtains dipping
//      straight into clear amber-pebble water — 9637.jpg)
//   4. Biofilm Cobble Slicks (Sculptural dark river-worn cobbles blanketed in dense current-combed velvety
//      dark-olive-brown & emerald mossy-algal shag pelts, slippery biofilm sheen & silky emerald hair-algae
//      veils — 9638, 9641.jpg)
//   5. Biofilm Riffle (Complete stream-edge habitat uniting the moss-draped sunken log, velvety moss-capped
//      bank boulder with Fontinalis plumes, biofilm-pelted cobbles & sweeping silky Filamentous River Algae!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9633-9642.jpg):
//       1. Eliminated Geodesic Golf-Ball Dot Grids & Pale Grey Wash on River Boulders (00:03, 00:13, 00:20):
//          added organic stratified river-stone sculpting + angular phyllotaxis jitter + 1.55x fuller overlapping
//          point radii + deep wet warm-slate/ochre rock tones + raised 3D velvety moss-cap tuft micro-clusters
//          so every boulder & cobble reads as 100% solid wet river rock!
//       2. Fixed Hollow Open-Ended Cylinder Log in Sunken Root Moss (00:16, 00:18):
//          rebuilt emitSunkenLogAndRoot with solid concentric heartwood end-caps, jagged splintered bark rims,
//          natural organic taper/bend, deep longitudinal bark fissures, lush moss top-cushion & gnarled roots!
//       3. Eliminated Dotted Bead-Strings & Rake-Comb Strands on Willow Moss & River Algae (00:03, 00:15, 00:16):
//          tripled step overlap along every strand and grouped shoots into natural braided flowing locks &
//          billowing silky curtains (ZERO dotted necklaces, ZERO jellyfish tentacles — exact 9637, 9640, 9642.jpg!).
//       4. Rebuilt Cobble Biofilm Pelt from Matchstick Pins into a Lush Current-Combed Olive-Emerald Shag Rug (00:20-00:23):
//          packed 220+ dense overlapping current-swept micro-plumes tightly across the wet stone (exact 9641.jpg!).

export type WetBiofilmView = 'all' | 'riverbed' | 'willow_moss' | 'river_algae' | 'sunken_root' | 'cobble_biofilm';
export type WetBiofilmWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type WetBiofilmTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type WetBiofilmCamPreset = 'hero' | 'macro' | 'underwater' | 'top';
export type WetBiofilmAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface WetBiofilmLabState {
  seed: number;
  view: WetBiofilmView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: WetBiofilmWeather;
  timePreset: WetBiofilmTimePreset;
  camPreset: WetBiofilmCamPreset;
  asciiMode: WetBiofilmAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  strandCount: number;
  fps: number;
}

export const WET_BIOFILM_STRIDE = 15;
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

function smoothstepJS(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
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

export interface GeneratedWetBiofilmCloud {
  data: Float32Array;
  pointCount: number;
  strandCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateWetBiofilmAquaticMoss(seed: number, view: WetBiofilmView): GeneratedWetBiofilmCloud {
  const rng = createRng(seed ^ 0x84d27e51);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let strandCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.36 : 1.0;
  const radComp = isAll ? 1.24 : 1.0;
  const sqrtDens = Math.sqrt(dens);
  const golden = 2.39996323;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size * radComp, flex, phenoSeed, variant);
  };

  // ===========================================================================
  // SHARED HELPER 0: 100% SOLID ORGANIC RIVER-WORN BOULDER / COBBLE (ZERO GEODESIC DOT-GRID!)
  //    Uses jittered phyllotaxis + generous overlapping radii + deep wet warm river-stone tones +
  //    raised 3D fuzzy moss-cap micro-tufts (exact 9633, 9634, 9635, 9641.jpg!)
  // ===========================================================================
  const emitBiofilmBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, tiltZ: number,
    biofilmCover: number, mossCapCover: number,
    pointBudget: number, pSeed: number
  ) => {
    const nPts = Math.max(220, Math.round(pointBudget * dens));
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tiltZ), st = Math.sin(tiltZ);
    // Authentic dark wet river granite / warm ochre-slate tones (NOT pale metallic silver!)
    const baseTone = mix(0.085, 0.19, rng());
    const warmR = rRange(1.12, 1.34);
    const warmG = rRange(0.92, 1.04);
    const warmB = rRange(0.66, 0.80);
    const flatTop = rRange(0.76, 0.92); // River cobbles are slightly flattened & water-worn!

    for (let i = 0; i < nPts; i++) {
      // Jittered Fibonacci hemisphere -> destroys any regular geodesic soccer-ball pattern!
      const u = clamp((i + rng() * 0.95) / nPts, 0.001, 0.999);
      const sy0 = mix(1.0, -0.42, u);
      const rRing = Math.sqrt(Math.max(0.0, 1.0 - sy0 * sy0));
      const th = i * golden + (rng() - 0.5) * 0.42;
      const sx0 = Math.cos(th) * rRing;
      const sz0 = Math.sin(th) * rRing;

      // Multi-scale river-worn rock sculpting (broad facets + horizontal bedding + mineral grain)
      const nMacro = fbm3(sx0 * 1.85 + cx * 2.7 + pSeed * 7.0, sy0 * 2.1 + 1.3, sz0 * 1.85 - cz * 2.3);
      const nFine  = fbm3(sx0 * 6.8 - 2.1, sy0 * 6.8 + 4.3, sz0 * 6.8 + 1.7);
      const strata = Math.sin(sy0 * 7.5 + nMacro * 3.0) * 0.035;
      const disp = 0.84 + nMacro * 0.30 + strata + (nFine - 0.5) * 0.05;

      const lx0 = sx0 * rx * disp;
      const ly0 = sy0 * ry * disp * (sy0 > 0 ? flatTop : 1.0);
      const lz0 = sz0 * rz * disp;
      const lx1 = lx0 * ct - ly0 * st;
      const ly1 = lx0 * st + ly0 * ct;
      const wx = cx + lx1 * cyaw - lz0 * syaw;
      const wy = cy + ly1;
      const wz = cz + lx1 * syaw + lz0 * cyaw;

      const nx1 = sx0 * ct - sy0 * st;
      const ny1 = sx0 * st + sy0 * ct;
      const [nx, ny, nz] = normalize3(nx1 * cyaw - sz0 * syaw, ny1, nx1 * syaw + sz0 * cyaw);

      // Generous 1.55x overlapping point size so rock surface is 100% solid with ZERO pinholes!
      const avgR = (rx + ry + rz) * 0.333;
      const ptSz = clamp((avgR / Math.sqrt(nPts)) * 4.4, 0.019, 0.042);
      const wetZone = smoothstepJS(0.14, -0.02, wy);

      // Soft organic feathered moss-cap & biofilm masks (NO sharp camouflage edges!)
      const mossNoise = nMacro * 0.62 + nFine * 0.38;
      const mossMask = mossCapCover * smoothstepJS(0.28, 0.78, ny) * smoothstepJS(0.36, 0.68, mossNoise + 0.14);
      const bioMask = biofilmCover * smoothstepJS(0.08, 0.55, ny + 0.25) * smoothstepJS(0.30, 0.64, mossNoise) * wetZone;

      if (mossMask > 0.42) {
        // Raised velvety emerald bryophyte cap with 2-tier micro-tuft depth (exact 9633.jpg right half!)
        const sh = mix(0.62, 1.22, nFine);
        const lush = smoothstepJS(0.42, 0.85, mossMask);
        pushPt(wx + nx * 0.008, wy + ny * 0.008, wz + nz * 0.008, nx, ny, nz,
          mix(0.08, 0.14, lush) * sh,
          mix(0.26, 0.42, lush) * sh,
          mix(0.032, 0.052, lush) * sh,
          1, 3, ptSz * 0.88, 0.0, pSeed, 0.25);
        // Fuzzy raised green moss velvet tips on crown
        if (lush > 0.35 && rng() < 0.42) {
          pushPt(wx + nx * 0.018 + rRange(-0.006, 0.006), wy + ny * 0.018, wz + nz * 0.018 + rRange(-0.006, 0.006),
            nx, ny, nz, 0.16 * sh, 0.46 * sh, 0.055 * sh, 1, 15, ptSz * 0.58, 0.04, pSeed, 0.32);
        }
      } else if (bioMask > 0.38) {
        const sh = mix(0.58, 1.16, nFine);
        const isOliveBrown = (nMacro < 0.50);
        pushPt(wx + nx * 0.004, wy + ny * 0.004, wz + nz * 0.004, nx, ny, nz,
          (isOliveBrown ? 0.13 : 0.065) * sh,
          (isOliveBrown ? 0.21 : 0.27) * sh,
          (isOliveBrown ? 0.038 : 0.038) * sh,
          0, 2, ptSz, 0.0, pSeed, 0.86);
      } else {
        const sh = mix(0.50, 1.08, ny * 0.5 + 0.5) * mix(1.0, 0.58, wetZone);
        const speck = mix(0.76, 1.24, nFine);
        pushPt(wx, wy, wz, nx, ny, nz,
          baseTone * warmR * sh * speck,
          baseTone * warmG * sh * speck,
          baseTone * warmB * sh * speck,
          0, 2, ptSz, 0.0, pSeed, wetZone > 0.4 ? 0.28 : 0.14);
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: WILLOW MOSS (FONTINALIS ANTIPYRETICA — 9633, 9635, 9636, 9637.jpg!)
  //    Continuous braided glossy dark-bottle-emerald shoots (ZERO beaded dots!) clothed in dense
  //    3-ranked pointed overlapping keeled scales + branching side-fronds!
  // ===========================================================================
  const emitWillowMossShoot = (
    ax: number, ay: number, az: number,
    flowAz: number, len: number,
    drapeDrop: number, wavePh: number,
    isDarkWet: boolean, pSeed: number
  ) => {
    strandCount++;
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;
    // Ultra-dense longitudinal step sampling (~115 steps/m) so shoots read as 100% solid braided moss fronds!
    const segs = Math.max(36, Math.round(len * 115.0 * sqrtDens));
    const sSeed = rng();
    const waveAmp = rRange(0.022, 0.068);

    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const dist = t * len;
      const wiggle = Math.sin(t * 6.4 + wavePh) * waveAmp * smoothstepJS(0.08, 0.82, t);
      const dropCurve = 1.0 - Math.exp(-t * 3.6);
      const wx = ax + fCos * (dist * (0.28 + 0.72 * dropCurve)) + sCos * wiggle;
      const wy = ay - drapeDrop * dropCurve + Math.sin(t * 8.5 + wavePh) * 0.008 * t;
      const wz = az + fSin * (dist * (0.28 + 0.72 * dropCurve)) + sSin * wiggle;
      const flex = (wy < 0.015) ? clamp(Math.pow(t, 0.88) * 0.76, 0.04, 0.80) : clamp(t * 0.10, 0.0, 0.14);

      // Rich glossy dark bottle-green central braided core (ZERO bead gaps!)
      const darkMul = isDarkWet ? mix(0.42, 0.94, t) : mix(0.64, 1.12, t);
      pushPt(wx, wy, wz, 0.15, 0.95, 0.15,
        0.032 * darkMul, 0.13 * darkMul, 0.026 * darkMul,
        2, 7, mix(0.0115, 0.0076, t), flex, sSeed, 0.24);

      // Dense 3-ranked pointed keeled Fontinalis scales fanning forward along every segment! (exact 9636, 9637.jpg!)
      const scaleYaw = k * 2.0944 + sSeed * 6.0;
      const leafLen = mix(0.015, 0.024, Math.sin(t * Math.PI * 0.85)) * mix(1.0, 0.68, t * 0.45);
      const rCount = (k % 2 === 0) ? 3 : 2;
      for (let r = 0; r < rCount; r++) {
        const ra = scaleYaw + (r / rCount) * Math.PI * 2;
        const sideLat = Math.cos(ra) * leafLen * 0.56;
        const vertOff = Math.sin(ra) * leafLen * 0.36;
        const fwdOff = leafLen * 0.72;
        const lx = wx + fCos * fwdOff + sCos * sideLat;
        const ly = wy + vertOff - drapeDrop * 0.015;
        const lz = wz + fSin * fwdOff + sSin * sideLat;

        const tipGlow = smoothstepJS(0.48, 1.0, t) * 0.48 + (r === 0 ? 0.16 : 0.0);
        const cr = mix(0.032, 0.17, tipGlow) * darkMul;
        const cg = mix(0.18, 0.48, tipGlow) * darkMul;
        const cb = mix(0.026, 0.062, tipGlow) * darkMul;
        const [nx, ny, nz] = normalize3(sCos * Math.cos(ra) * 0.42, 0.88, sSin * Math.cos(ra) * 0.42);
        pushPt(lx, ly, lz, nx, ny, nz, cr, cg, cb,
          2, 15, mix(0.0115, 0.0082, t), flex, sSeed, 0.65 + t * 0.25);
      }

      if (k % 18 === 7 && rng() < 0.22) {
        pushPt(wx + sCos * 0.006, wy + 0.009, wz + sSin * 0.006, 0.0, 1.0, 0.0,
          0.92, 0.98, 1.00, 4, 8, 0.0052, flex, sSeed, 0.40);
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 2: FILAMENTOUS GREEN RIVER ALGAE SILKY BRAIDED CURTAINS (9638, 9639, 9640, 9642.jpg!)
  //    Continuous silky overlapping river-hair locks (ZERO beaded dots, ZERO jellyfish spacing!)
  //    grouped into cohesive sweeping chartreuse-gold to deep emerald currents!
  // ===========================================================================
  const emitFilamentousAlgaePlume = (
    ax: number, ay: number, az: number,
    flowAz: number, len: number, widthSpread: number,
    lockCount: number, strandsPerLock: number, chartreuseBias: number, pSeed: number
  ) => {
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;
    const sharedPh = rng() * Math.PI * 2;
    const nLocks = Math.max(3, lockCount);

    for (let lk = 0; lk < nLocks; lk++) {
      const lkFrac = (nLocks === 1) ? 0.0 : ((lk / (nLocks - 1)) * 2.0 - 1.0);
      const lkLat = lkFrac * widthSpread * 0.52 + rRange(-0.04, 0.04);
      const lkPh = sharedPh + lkFrac * 0.95 + rRange(-0.25, 0.25);
      const lkLen = len * rRange(0.76, 1.12);
      const lkHue = clamp(chartreuseBias + rRange(-0.20, 0.24), 0.0, 1.0);
      const nSub = Math.max(5, Math.round(strandsPerLock * dens));

      for (let s = 0; s < nSub; s++) {
        strandCount++;
        const sSeed = rng();
        const subOff = ((s / Math.max(1, nSub - 1)) * 2.0 - 1.0) * 0.055 + rRange(-0.015, 0.015);
        const sx0 = ax + sCos * (lkLat + subOff) + fCos * rRange(-0.03, 0.03);
        const sy0 = ay + rRange(-0.025, 0.025);
        const sz0 = az + sSin * (lkLat + subOff) + fSin * rRange(-0.03, 0.03);

        const sLen = lkLen * rRange(0.84, 1.08);
        const waveAmp = rRange(0.055, 0.125);
        const liftY = rRange(-0.03, 0.095);
        // Ultra-dense silky sampling (~105 steps/m) with overlapping point radii -> 100% smooth hair ribbons!
        const segs = Math.max(40, Math.round(sLen * 105.0 * sqrtDens));
        const hue = clamp(lkHue + rRange(-0.14, 0.14), 0.0, 1.0);

        for (let k = 0; k < segs; k++) {
          const t = k / (segs - 1);
          const dist = t * sLen;
          // Braided river-hair convergence: strands stay tightly combed inside each undulating lock, tapering to fine tips!
          const combWiggle = Math.sin(t * 6.8 + lkPh) * waveAmp * smoothstepJS(0.05, 0.72, t);
          const lockTaper = subOff * mix(0.85, 0.28, t) * (0.8 + 0.4 * Math.sin(t * Math.PI));
          const wx = sx0 + fCos * dist + sCos * (combWiggle + lockTaper);
          const wy = clamp(sy0 + Math.sin(t * Math.PI * 0.76) * liftY - t * t * 0.03, -0.56, -0.012);
          const wz = sz0 + fSin * dist + sSin * (combWiggle + lockTaper);
          const flex = clamp(Math.pow(t, 0.78) * 0.96, 0.04, 0.98);

          // Luminous sunlit chartreuse-lime upper locks over rich deep emerald shaded core (exact 9639, 9640, 9642.jpg!)
          const sh = mix(0.56, 1.24, t * 0.58 + hue * 0.42);
          const cr = mix(0.05, 0.40, hue * 0.72 + t * 0.28) * sh;
          const cg = mix(0.28, 0.68, hue * 0.50 + t * 0.50) * sh;
          const cb = mix(0.025, 0.075, hue) * sh;
          pushPt(wx, wy, wz, 0.12, 0.97, 0.12, cr, cg, cb,
            3, (k === segs - 1) ? 15 : 14, mix(0.0125, 0.0072, t), flex, sSeed, t);

          if (k > 6 && k % 26 === 9 && rng() < 0.20) {
            pushPt(wx, wy + 0.006, wz, 0.0, 1.0, 0.0,
              0.92, 0.99, 0.96, 4, 8, 0.0046, flex, sSeed, 0.75);
          }
        }
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 3: DENSE CURRENT-COMBED VELVETY OLIVE-EMERALD COBBLE SHAG PELT (exact 9641.jpg!)
  //    Replaces sparse matchsticks with 240+ tightly packed continuous overlapping algal-moss micro-locks!
  // ===========================================================================
  const emitCobbleMossPelt = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    flowAz: number, tuftCount: number, isOliveBrown: boolean, pSeed: number
  ) => {
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const nTufts = Math.max(95, Math.round(tuftCount * dens));
    for (let i = 0; i < nTufts; i++) {
      const u = clamp((i + rng() * 0.9) / nTufts, 0.01, 0.98);
      const sy = mix(0.98, 0.12, u);
      const rRing = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
      const th = i * golden + rRange(-0.35, 0.35);
      const bx = cx + Math.cos(th) * rRing * rx * 0.95;
      const by = cy + sy * ry * 0.92;
      const bz = cz + Math.sin(th) * rRing * rz * 0.95;
      const tLen = rRange(0.075, 0.165);
      const tSeed = rng();
      const hue = rng();

      // 10 tightly overlapping points per velvety pelt lock -> 100% lush continuous mossy-algal shag! (exact 9641.jpg!)
      for (let k = 0; k < 10; k++) {
        const kt = k / 9.0;
        const wx = bx + fCos * (kt * tLen);
        const wy = clamp(by + Math.sin(kt * Math.PI * 0.65) * 0.014 - kt * 0.022, -0.56, -0.010);
        const wz = bz + fSin * (kt * tLen) + Math.sin(kt * 4.5 + i * 0.7) * 0.010;
        const sh = mix(0.62, 1.22, kt * 0.58 + hue * 0.42);
        const cr = (isOliveBrown ? mix(0.24, 0.12, kt) : mix(0.045, 0.15, kt)) * sh;
        const cg = (isOliveBrown ? mix(0.26, 0.38, kt) : mix(0.26, 0.54, kt)) * sh;
        const cb = 0.038 * sh;
        pushPt(wx, wy, wz, 0.15, 0.96, 0.15, cr, cg, cb,
          1, k === 9 ? 15 : 3, mix(0.0145, 0.0085, kt), kt * 0.52, tSeed, 0.68);
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 4: SOLID CAPPED GNARLED WATERLOGGED SUNKEN LOG & ROOTS DRAPED IN WILLOW MOSS (exact 9637.jpg!)
  //    ZERO hollow open tube! Solid concentric heartwood end-caps + splintered bark + thick overhanging Fontinalis!
  // ===========================================================================
  const emitSunkenLogAndRoot = (cx: number, cz: number, flowAz: number, withDrapes: boolean) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    const logLen = 1.22;
    const logRad = 0.155;
    const rings = Math.max(46, Math.round(76 * sqrtDens));
    const perRing = Math.max(26, Math.round(44 * sqrtDens));

    const evalLogCenter = (t: number): [number, number, number, number] => {
      const axis = (t - 0.5) * logLen;
      const bow = Math.sin(t * Math.PI) * 0.10 - 0.14;
      const lcX = cx + sCos * axis + fCos * bow;
      const lcY = mix(0.15, -0.22, Math.pow(t, 1.12)) + Math.sin(t * Math.PI * 1.4) * 0.025;
      const lcZ = cz + sSin * axis + fSin * bow;
      const rad = logRad * mix(1.14, 0.70, t);
      return [lcX, lcY, lcZ, rad];
    };

    // 1. Solid deeply fissured waterlogged bark cylinder with organic jitter & top moss cushion
    for (let r = 0; r < rings; r++) {
      const t = r / (rings - 1);
      const [lcX, lcY, lcZ, rad] = evalLogCenter(t);
      for (let j = 0; j < perRing; j++) {
        const a = (j / perRing) * Math.PI * 2 + (rng() - 0.5) * 0.14;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Deep longitudinal wet bark ridges & furrows (9637.jpg!)
        const ridge = Math.sin(a * 11.0 + fbm3(t * 5.0, ca * 2.0, sa * 2.0) * 4.0) * 0.07;
        const barkFiss = fbm3(t * 7.5 + 1.2, ca * 3.2, sa * 3.2);
        const rr = rad * (0.90 + barkFiss * 0.16 + ridge);
        const wx = lcX + fCos * (ca * rr);
        const wy = lcY + sa * rr;
        const wz = lcZ + fSin * (ca * rr);
        const [nx, ny, nz] = normalize3(fCos * ca, sa, fSin * ca);

        const isWet = wy < 0.14;
        const sh = mix(0.48, 1.08, ny * 0.5 + 0.5) * (isWet ? 0.62 : 0.88);
        const mossPatch = smoothstepJS(0.32, 0.78, ny) * smoothstepJS(0.40, 0.66, barkFiss + 0.08);
        if (mossPatch > 0.38 && t < 0.80) {
          pushPt(wx, wy + 0.008, wz, nx, ny, nz, 0.085 * sh, 0.32 * sh, 0.036 * sh,
            1, 3, 0.022, 0.0, pSeed, 0.32);
        } else {
          pushPt(wx, wy, wz, nx, ny, nz,
            0.19 * sh, 0.145 * sh, 0.115 * sh,
            0, 2, 0.024, 0.0, pSeed, 0.56);
        }
      }
    }

    // 2. SOLID CONCENTRIC HEARTWOOD END-CAPS ON BOTH ENDS OF THE LOG (ELIMINATES HOLLOW PIPE COMPLETELY!)
    for (const endT of [0.0, 1.0]) {
      const [ecX, ecY, ecZ, eRad] = evalLogCenter(endT);
      const endSign = endT < 0.5 ? -1.0 : 1.0;
      const capPts = Math.max(90, Math.round(160 * sqrtDens));
      for (let i = 0; i < capPts; i++) {
        const rf = Math.sqrt((i + 0.4) / capPts) * 0.96;
        const a = i * golden;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rough = (fbm3(ca * 3.0 + endT * 5.0, sa * 3.0, rf * 4.0) - 0.5) * 0.035;
        const wx = ecX + fCos * (ca * eRad * rf) + sCos * (endSign * rough);
        const wy = ecY + sa * eRad * rf;
        const wz = ecZ + fSin * (ca * eRad * rf) + sSin * (endSign * rough);
        // Dark wet aged heartwood rings
        const ringTone = mix(0.11, 0.18, 0.5 + 0.5 * Math.sin(rf * 18.0));
        pushPt(wx, wy, wz, sCos * endSign * 0.85, 0.45, sSin * endSign * 0.85,
          ringTone * 1.12, ringTone * 0.84, ringTone * 0.62,
          0, 2, 0.022, 0.0, pSeed, 0.52);
      }
    }

    // 3. Three crooked gnarled submerged roots flaring organically into the riverbed!
    for (let br = 0; br < 3; br++) {
      const brDir = flowAz + (br === 0 ? 0.52 : (br === 1 ? -0.48 : 0.08));
      const bCos = Math.cos(brDir), bSin = Math.sin(brDir);
      const [bx0, by0, bz0] = evalLogCenter(0.76 + br * 0.08);
      const segs = 26;
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const rr = mix(0.056, 0.016, kt);
        const rx = bx0 + bCos * (kt * 0.52);
        const ry = by0 - kt * 0.26 + Math.sin(kt * Math.PI * 1.2) * 0.035;
        const rz = bz0 + bSin * (kt * 0.52);
        for (let m = 0; m < 10; m++) {
          const ma = (m / 10.0) * Math.PI * 2;
          pushPt(rx + Math.cos(ma) * rr, ry + Math.sin(ma) * rr, rz + Math.sin(ma) * rr * 0.5,
            Math.cos(ma) * 0.4, Math.max(0.25, Math.sin(ma)), 0.3,
            0.12, 0.095, 0.072, 0, 2, 0.018, 0.0, pSeed, 0.58);
        }
      }
    }

    if (withDrapes) {
      // Thick, rich, clustered glistening wet cascades of dark-emerald Fontinalis Willow Moss heavily draping the log! (exact 9637.jpg!)
      // Grouped into 3 lush overlapping hanging mats instead of a uniform comb!
      const mats: Array<[number, number, number]> = [
        [0.16, 0.42, 22],
        [0.36, 0.64, 24],
        [0.58, 0.84, 16],
      ];
      for (const [t0, t1, count] of mats) {
        const nShoots = Math.max(8, Math.round(count * dens));
        const matPh = rng() * Math.PI * 2;
        for (let i = 0; i < nShoots; i++) {
          const u = (i + rng() * 0.6) / nShoots;
          const t = mix(t0, t1, u);
          const [lcX, lcY, lcZ, rad] = evalLogCenter(t);
          // Start high on the crown & front-top shoulder of the log so the moss truly DRAPES over the wood! (exact 9637.jpg!)
          const ax = lcX + fCos * (rad * rRange(0.25, 0.85));
          const ay = lcY + rad * rRange(0.55, 1.05);
          const az = lcZ + fSin * (rad * rRange(0.25, 0.85));
          emitWillowMossShoot(ax, ay, az, flowAz + rRange(-0.18, 0.18),
            rRange(0.46, 0.86), clamp(ay + 0.34, 0.18, 0.52), matPh + rRange(-0.5, 0.5), true, pSeed);
        }
      }

      // Silky luminous emerald algae veil trailing off the submerged lower root end
      emitFilamentousAlgaePlume(cx + sCos * 0.44 + fCos * 0.06, -0.22, cz + sSin * 0.44 + fSin * 0.06,
        flowAz, 0.78, 0.24, 3, 7, 0.60, pSeed);
    }
  };

  // ===========================================================================
  // COMPOSITE SCENE BUILDERS FOR ALL 6 VIEWS!
  // ===========================================================================
  const buildWillowMossBoulder = (cx: number, cz: number, flowAz: number) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    // Solid wet dark river boulder with lush emerald moss cap + flanking submerged stones (9633, 9634, 9635.jpg!)
    emitBiofilmBoulder(cx - fCos * 0.24, -0.10, cz - fSin * 0.24, 0.42, 0.28, 0.36, flowAz + 0.2, 0.08, 0.85, 0.96, 2600, pSeed);
    emitBiofilmBoulder(cx + sCos * 0.42 - fCos * 0.05, -0.28, cz + sSin * 0.42 - fSin * 0.05, 0.24, 0.15, 0.20, 0.6, -0.05, 0.78, 0.45, 900, pSeed);
    emitBiofilmBoulder(cx - sCos * 0.44 + fCos * 0.12, -0.34, cz - sSin * 0.44 + fSin * 0.12, 0.26, 0.16, 0.22, 1.8, 0.04, 0.82, 0.35, 900, pSeed);
    emitBiofilmBoulder(cx + fCos * 0.38 - sCos * 0.10, -0.44, cz + fSin * 0.38 - sSin * 0.10, 0.22, 0.13, 0.18, 2.4, 0.0, 0.72, 0.14, 700, pSeed);

    // Rich braided cascading plumes of 3-ranked glossy dark-emerald Fontinalis Willow Moss! (exact 9633, 9635, 9636.jpg!)
    const nShoots = Math.max(28, Math.round(58 * dens));
    const sharedPh = rng() * Math.PI * 2;
    for (let i = 0; i < nShoots; i++) {
      const f = ((i + rng() * 0.5) / nShoots) * 2.0 - 1.0;
      const ax = cx - fCos * 0.06 + sCos * (f * 0.30) + fCos * rRange(-0.08, 0.08);
      const ay = mix(0.11, -0.14, Math.abs(f)) + rRange(-0.04, 0.04);
      const az = cz - fSin * 0.06 + sSin * (f * 0.30) + fSin * rRange(-0.08, 0.08);
      emitWillowMossShoot(ax, ay, az, flowAz + f * 0.24 + rRange(-0.08, 0.08),
        rRange(0.56, 1.12), clamp(ay + 0.34, 0.08, 0.44), sharedPh + f * 0.8, (i % 3 !== 0), pSeed);
    }
  };

  const buildFilamentousAlgaeRiffle = (cx: number, cz: number, flowAz: number) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    const stones: Array<[number, number, number, number, number, number]> = [
      [-0.48,  0.00, -0.34, 0.28, 0.18, 0.24],
      [-0.42, -0.38, -0.36, 0.25, 0.17, 0.21],
      [-0.36,  0.38, -0.32, 0.24, 0.16, 0.22],
      [-0.08, -0.20, -0.44, 0.22, 0.14, 0.19],
      [ 0.18,  0.22, -0.46, 0.20, 0.12, 0.18],
      [-0.64,  0.18, -0.28, 0.22, 0.15, 0.18],
    ];
    for (const [ox, oz, sy, rx, ry, rz] of stones) {
      const wx = cx + fCos * ox + sCos * oz;
      const wz = cz + fSin * ox + sSin * oz;
      emitBiofilmBoulder(wx, sy, wz, rx, ry, rz, rng() * Math.PI * 2, rRange(-0.18, 0.18), 0.94, 0.28, 780, pSeed);
    }

    // Lush, continuous, silky braided chartreuse-emerald river-hair banners billowing 1.4–1.7 m downstream! (exact 9639, 9640, 9642.jpg!)
    emitFilamentousAlgaePlume(cx - fCos * 0.48, -0.22, cz - fSin * 0.48, flowAz, 1.62, 0.44, 6, 12, 0.74, pSeed);
    emitFilamentousAlgaePlume(cx - fCos * 0.42 - sCos * 0.36, -0.24, cz - fSin * 0.42 - sSin * 0.36, flowAz - 0.08, 1.44, 0.38, 5, 11, 0.50, pSeed);
    emitFilamentousAlgaePlume(cx - fCos * 0.36 + sCos * 0.36, -0.20, cz - fSin * 0.36 + sSin * 0.36, flowAz + 0.08, 1.48, 0.38, 5, 11, 0.86, pSeed);
  };

  const buildCobbleBiofilmSlicks = (cx: number, cz: number, flowAz: number) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    // Hero wet river cobbles blanketed in dense current-combed dark olive-brown & emerald velvety shag pelts (exact 9641.jpg!)
    emitBiofilmBoulder(cx - fCos * 0.14, -0.24, cz - fSin * 0.14, 0.34, 0.22, 0.28, flowAz + 0.35, 0.22, 0.96, 0.48, 1900, pSeed);
    emitCobbleMossPelt(cx - fCos * 0.14, -0.22, cz - fSin * 0.14, 0.33, 0.22, 0.27, flowAz, 220, true, pSeed);

    emitBiofilmBoulder(cx + sCos * 0.44 + fCos * 0.12, -0.28, cz + sSin * 0.44 + fSin * 0.12, 0.28, 0.18, 0.24, 1.2, -0.12, 0.94, 0.34, 1300, pSeed);
    emitCobbleMossPelt(cx + sCos * 0.44 + fCos * 0.12, -0.26, cz + sSin * 0.44 + fSin * 0.12, 0.27, 0.18, 0.22, flowAz + 0.1, 165, false, pSeed);

    // Tall slanted mossy stone with continuous silky emerald hair-algae veil streaming off its crest! (exact 9638.jpg!)
    emitBiofilmBoulder(cx - sCos * 0.38 - fCos * 0.04, -0.22, cz - sSin * 0.38 - fSin * 0.04, 0.16, 0.24, 0.14, flowAz - 0.3, 0.44, 0.96, 0.72, 1200, pSeed);
    emitFilamentousAlgaePlume(cx - sCos * 0.38 - fCos * 0.04, -0.09, cz - sSin * 0.38 - fSin * 0.04, flowAz, 0.84, 0.18, 4, 10, 0.70, pSeed);

    for (let p = 0; p < 6; p++) {
      const pa = p * golden + 0.4;
      const pr = rRange(0.46, 0.76);
      emitBiofilmBoulder(cx + Math.cos(pa) * pr, -0.38, cz + Math.sin(pa) * pr,
        rRange(0.14, 0.22), rRange(0.08, 0.13), rRange(0.12, 0.19), rng() * Math.PI * 2, 0.0, 0.82, 0.18, 520, pSeed);
    }
  };

  const buildMixedBiofilmMossRiffle = (cx: number, cz: number) => {
    const flowAz = 0.22;
    emitSunkenLogAndRoot(cx - 0.46, cz - 0.46, flowAz, true);
    buildWillowMossBoulder(cx + 0.10, cz + 0.44, flowAz);
    emitBiofilmBoulder(cx - 0.16, -0.30, cz + 0.02, 0.26, 0.17, 0.22, 0.8, 0.12, 0.95, 0.42, 1000, rng());
    emitCobbleMossPelt(cx - 0.16, -0.28, cz + 0.02, 0.25, 0.16, 0.21, flowAz, 130, true, rng());
    emitFilamentousAlgaePlume(cx - 0.12, -0.22, cz + 0.02, flowAz, 1.54, 0.48, 6, 11, 0.74, rng());
  };

  let centerX = 0, centerY = -0.14, centerZ = 0, radius = 1.48;
  let macroTarget: [number, number, number] = [0.12, -0.08, 0.34];

  if (view === 'riverbed') {
    buildMixedBiofilmMossRiffle(0, 0);
    centerX = 0.04; centerY = -0.14; centerZ = 0.02; radius = 1.54;
    macroTarget = [0.14, -0.08, 0.34];
  } else if (view === 'willow_moss') {
    buildWillowMossBoulder(0, 0, 0.22);
    centerX = 0.12; centerY = -0.12; centerZ = 0.02; radius = 1.16;
    macroTarget = [0.18, -0.06, 0.04];
  } else if (view === 'river_algae') {
    buildFilamentousAlgaeRiffle(0, 0, 0.22);
    centerX = 0.16; centerY = -0.24; centerZ = 0.04; radius = 1.42;
    macroTarget = [0.16, -0.18, 0.04];
  } else if (view === 'sunken_root') {
    emitSunkenLogAndRoot(0, 0, 0.22, true);
    centerX = 0.08; centerY = -0.08; centerZ = 0.02; radius = 1.12;
    macroTarget = [0.12, 0.02, 0.04];
  } else if (view === 'cobble_biofilm') {
    buildCobbleBiofilmSlicks(0, 0, 0.22);
    centerX = 0.02; centerY = -0.24; centerZ = 0.0; radius = 1.08;
    macroTarget = [-0.04, -0.18, 0.0];
  } else {
    buildWillowMossBoulder(-1.32,  1.08, 0.22);
    buildFilamentousAlgaeRiffle(1.32,  1.08, 0.22);
    emitSunkenLogAndRoot(-1.32, -1.08, 0.22, true);
    buildCobbleBiofilmSlicks(1.32, -1.08, 0.22);
    centerX = 0; centerY = -0.18; centerZ = 0; radius = 2.75;
    macroTarget = [-1.22, -0.08, 1.10];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / WET_BIOFILM_STRIDE,
    strandCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders (100% Pure ASCII, ZERO GLSL ES 3.00 reserved keywords!)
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
uniform vec3 uCamPos;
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

  if (uCamPos.y < 0.0) {
    float up = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 deepCol = vec3(0.015, 0.056, 0.050);
    vec3 midCol  = vec3(0.044, 0.155, 0.145) * (0.35 + 0.65 * max(uSunDir.y + 0.25, 0.1));
    vec3 topCol  = mix(vec3(0.11, 0.36, 0.40), uZenithCol * 0.85, 0.45);
    vec3 uw = mix(deepCol, midCol, smoothstep(0.0, 0.55, up));
    uw = mix(uw, topCol, smoothstep(0.55, 0.98, up));
    uw = uw / (uw + vec3(0.85));
    vec3 srgb = pow(clamp(uw, 0.0, 1.0), vec3(1.0 / 2.2));
    srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.46, 0.20, uAtlas, uGlyphCount);
    outColor = vec4(srgb, 1.0);
    return;
  }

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
    sky = mix(uHorizonCol, vec3(0.016, 0.036, 0.024), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

const WATER_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vWorldPos;
void main() {
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const WATER_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform float uTime;
uniform float uFlow;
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

  vec2 flowDir = vec2(0.976, 0.218);
  vec2 p1 = vWorldPos.xz * vec2(3.4, 6.4) - flowDir * (uTime * (0.65 + uFlow * 1.15));
  vec2 p2 = vWorldPos.xz * vec2(8.8, 7.8) - flowDir * (uTime * (1.05 + uFlow * 1.65)) + vec2(1.7, -3.1);
  vec2 p3 = vWorldPos.xz * vec2(18.0, 16.0) - flowDir * (uTime * (1.45 + uFlow * 2.05));
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.11 + uFlow * 0.16;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  if (uCamPos.y < 0.0) {
    vec3 Ndown = normalize(vec3(nx, -1.0, nz));
    float cosTheta = max(dot(Ndown, V), 0.0);
    float snell = smoothstep(0.32, 0.72, cosTheta + (w2 - 0.5) * 0.18);
    vec3 skyWin = mix(uHorizonCol, uZenithCol, clamp(cosTheta, 0.0, 1.0)) * 1.15;
    vec3 totalInt = vec3(0.03, 0.13, 0.15) * (0.4 + 0.6 * max(L.y + 0.2, 0.1));
    vec3 lit = mix(totalInt, skyWin, snell) + uSunCol * pow(max(dot(reflect(-V, Ndown), -L), 0.0), 40.0) * 0.45;
    float edgeFade = smoothstep(14.0, 28.0, r);
    lit = lit / (lit + vec3(0.85));
    vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
    srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.42, 0.22 + w3 * 0.28, uAtlas, uGlyphCount);
    outColor = vec4(srgb, (0.58 + snell * 0.28) * (1.0 - edgeFade));
    return;
  }

  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.6), 0.0, 0.86);

  float bedN = noise2(vWorldPos.xz * 2.0) * 0.65 + noise2(vWorldPos.xz * 5.2) * 0.35;
  vec3 streamCol = mix(vec3(0.018, 0.032, 0.022), vec3(0.048, 0.068, 0.040), bedN) * (uSkyCol * 0.44 + uSunCol * max(L.y, 0.0) * 0.62);
  vec3 skyRefl = mix(uHorizonCol * 0.62, uZenithCol * 0.66, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
  float sunGlint = pow(max(dot(R, L), 0.0), 175.0) * 1.65 + pow(max(dot(R, L), 0.0), 40.0) * 0.05;
  float rippleSpark = smoothstep(0.70, 0.92, w2 * 0.55 + w3 * 0.45) * 0.09 * max(L.y + 0.2, 0.0);
  vec3 lit = mix(streamCol, skyRefl, fresnel * 0.58) + uSunCol * (sunGlint + rippleSpark);

  if (uSnow > 0.2) {
    float icePatch = noise2(vWorldPos.xz * 0.48 + vec2(2.4, -1.7));
    float iceMask = uSnow * smoothstep(0.42, 0.76, icePatch) * smoothstep(1.8, 5.5, r);
    lit = mix(lit, vec3(0.68, 0.80, 0.92) * (uSkyCol * 0.45 + uSunCol * max(L.y, 0.12) * 0.55), iceMask * 0.46);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.44, 0.20 + w3 * 0.26, uAtlas, uGlyphCount);

  float alpha = mix(0.22, 0.86, clamp(smoothstep(2.0, 7.6, r) + fresnel * 0.42, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

const PURE_BIOFILM_VS = `#version 300 es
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
uniform float uFlow;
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

  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  float aut = smoothstep(0.56 - pSeed * 0.05, 0.72 - pSeed * 0.04, uSeason) * (1.0 - win * 0.85);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // 1. 4-Season Aquatic Biofilm and Willow Moss Phenology
  if (kind < 0.5) {
    if (variant >= 0.72) {
      albedo = mix(albedo, albedo * vec3(1.12, 1.24, 0.84), spr * 0.45);
      albedo = mix(albedo, vec3(0.24, 0.22, 0.07), aut * 0.55);
      albedo = mix(albedo, vec3(0.08, 0.16, 0.08), win * 0.65);
    }
  } else if (kind < 1.5) {
    albedo = mix(albedo, albedo * vec3(1.10, 1.22, 0.84), spr * 0.45);
    albedo = mix(albedo, vec3(0.26, 0.24, 0.07), aut * 0.52);
    albedo = mix(albedo, vec3(0.08, 0.24, 0.08), win * 0.62);
  } else if (kind < 2.5) {
    albedo = mix(albedo, albedo * vec3(1.12, 1.22, 0.82), spr * 0.42);
    albedo = mix(albedo, albedo * vec3(1.18, 0.96, 0.72), aut * 0.42);
    albedo = mix(albedo, vec3(0.04, 0.22, 0.08), win * 0.65);
  } else if (kind < 3.5) {
    albedo = mix(albedo, albedo * vec3(1.18, 1.20, 0.76), spr * 0.50);
    albedo = mix(albedo, vec3(0.36, 0.34, 0.07), aut * 0.68);
    albedo = mix(albedo, vec3(0.09, 0.20, 0.09), win * 0.84);
    if (win > 0.25 && variant > mix(1.0, 0.36, win)) {
      vDiscard = 1.0;
    }
    sizeScale = mix(1.0, 0.78, win);
  } else {
    float sparkleAmt = (1.0 - win * 0.75) * smoothstep(0.15, 0.45, uSunDir.y);
    sizeScale = sparkleAmt;
    if (sizeScale < 0.15) vDiscard = 1.0;
  }

  // 2. Silky Downstream Current Wave Motion
  if (flex > 0.001) {
    float flowSpeed = 2.0 + uFlow * 3.6;
    float along  = pos.x * 0.976 + pos.z * 0.218;
    float across = -pos.x * 0.218 + pos.z * 0.976;
    float w1 = sin(along * 3.2 - uTime * flowSpeed + across * 1.6);
    float w2 = cos(along * 6.0 - uTime * (flowSpeed * 1.38) - across * 2.5);
    float latAmp = (0.018 + uFlow * 0.062) * flex;
    float verAmp = (0.006 + uFlow * 0.022) * flex;

    pos.x += (-0.218) * latAmp * (w1 * 0.72 + w2 * 0.28) + 0.976 * (uFlow * 0.028 * flex);
    pos.z += ( 0.976) * latAmp * (w1 * 0.72 + w2 * 0.28) + 0.218 * (uFlow * 0.028 * flex);
    if (pos.y < 0.0) {
      pos.y = min(-0.008, pos.y + verAmp * (w2 * 0.70 + w1 * 0.30));
    }
  }

  // 3. Sunlit Underwater Caustics + Depth Absorption + Snow on Dry Tops
  vec3 L = normalize(uSunDir);
  vec3 N = normalize(aNormal);
  float subDepth = clamp(-pos.y, 0.0, 1.5);
  float isUnderwater = (pos.y < 0.0) ? 1.0 : 0.0;

  float cFlow = uTime * (0.9 + uFlow * 1.6);
  float caust1 = sin(pos.x * 9.5 + pos.z * 6.0 - cFlow) * sin(pos.x * 6.2 - pos.z * 8.8 - cFlow * 0.85);
  float caust2 = cos(pos.x * 13.0 - pos.z * 11.0 + cFlow * 1.15);
  float caustic = smoothstep(0.18, 0.92, caust1 * 0.65 + caust2 * 0.35 + 0.32)
                * isUnderwater * max(L.y, 0.0) * exp(-subDepth * 1.35);

  vec3 waterAbsorb = exp(-subDepth * vec3(1.12, 0.38, 0.54));
  albedo *= mix(vec3(1.0), waterAbsorb, isUnderwater * 0.74);

  float snowCoat = uSnow * smoothstep(0.50, 0.88, N.y) * smoothstep(0.05, 0.16, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.76);

  // 4. Crisp Wet Specular Highlights (NO broad metallic wash!) + Silky Backlit Algae Glow
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isWetGloss = ((kind < 0.5 && variant >= 0.70) || (kind > 1.5 && kind < 2.5)) ? 1.0 : 0.0;
  float isWetRock  = (kind < 0.5 && variant >= 0.24 && variant < 0.70) ? 1.0 : 0.0;
  float isAlgae    = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isSparkle  = (kind > 3.5) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  float wetSpec = (isWetGloss * (0.48 + uWet * 0.30) + isWetRock * (0.20 + uWet * 0.20))
                * pow(max(dot(N, H), 0.0), 64.0) * (1.0 - isUnderwater * 0.65) * (1.0 - snowCoat);
  float algaeGlow = isAlgae * (rim * 0.34 + backLight * 0.58) * max(L.y + 0.25, 0.0) * exp(-subDepth * 0.85);

  vec3 hemi = mix(vec3(0.014, 0.028, 0.022), uSkyCol * 0.34 + vec3(0.042, 0.068, 0.048), N.y * 0.5 + 0.5) * 0.46;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.20 + caustic * 0.66);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.92, 0.99, 0.95) * wetSpec * uSunCol
           + vec3(0.42, 0.82, 0.16) * algaeGlow * uSunCol
           + vec3(0.95, 1.00, 0.98) * isSparkle * 0.85 * uSunCol;

  if (uCamPos.y < 0.0) {
    float uwDist = length(pos - uCamPos);
    float uwFog = 1.0 - exp(-uwDist * 0.34);
    vec3 uwFogCol = vec3(0.032, 0.135, 0.125) * (0.35 + 0.65 * max(L.y + 0.2, 0.1));
    lit = mix(lit, uwFogCol, clamp(uwFog, 0.0, 0.88));
  }

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind < 0.5) ? 22.0 : ((kind > 2.5 && kind < 3.5) ? 13.0 : 16.5);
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

const PURE_BIOFILM_FS = `#version 300 es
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

    if (vKind > 2.5 && vKind < 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.39) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.48) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.10 + vec3(0.010), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.43) discard;
      outColor = vec4(mix(vColor * 0.85, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.34) discard;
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
uniform float uFlow;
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
    p.x += t * (1.0 + uFlow * 2.4);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.5, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uFlow * 1.8;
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

export class WetBiofilmAquaticMossLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WetBiofilmLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private bioProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private bioVao: WebGLVertexArrayObject;
  private bioVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedWetBiofilmCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.56;
  private orbitDist = 3.2;
  private orbitTarget: [number, number, number] = [0.04, -0.14, 0.02];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WetBiofilmLabState = {
    seed: 20261230,
    view: 'riverbed',
    seasonPhase: 0.48,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    strandCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WetBiofilmLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Wet Biofilm & Aquatic Moss Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.bioProg = compileProgram(gl, PURE_BIOFILM_VS, PURE_BIOFILM_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.bioVao = mkVao();
    this.bioVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateWetBiofilmAquaticMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initWaterMesh(): void {
    const gl = this.gl;
    const s = 30.0;
    const verts = new Float32Array([
      -s, 0, -s,   s, 0, -s,   s, 0,  s,
      -s, 0, -s,   s, 0,  s,  -s, 0,  s,
    ]);
    gl.bindVertexArray(this.waterVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    gl.bindVertexArray(null);
  }

  private initParticles(): void {
    const gl = this.gl;
    const rng = createRng(99981);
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
    const strideBytes = WET_BIOFILM_STRIDE * 4;
    gl.bindVertexArray(this.bioVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bioVbo);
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
    this.state.strandCount = this.cloud.strandCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: WetBiofilmView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWetBiofilmAquaticMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: WetBiofilmView): void {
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

  public setWeather(w: WetBiofilmWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: WetBiofilmTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: WetBiofilmAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: WetBiofilmCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.56;
      this.orbitDist = r * 2.12;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.52;
      this.orbitDist = 0.64;
    } else if (preset === 'underwater') {
      this.orbitTarget = [cx, -0.22, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = -0.14;
      this.orbitDist = Math.min(1.58, r * 1.15);
    } else {
      this.orbitTarget = [cx, -0.14, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 1.42;
      this.orbitDist = r * 2.12;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.28, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.28, 1.52);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.28, 14.0);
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
    let sunDir: [number, number, number] = [0.42, 0.72, 0.55];
    let sunCol: [number, number, number] = [1.62, 1.56, 1.40];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.84, 0.28, 0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.62, 0.26, -0.74];
      sunCol = [1.88, 1.36, 0.74];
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
    const eyeY = Math.max(-0.54, this.orbitTarget[1] + sp * this.orbitDist);
    const eye: [number, number, number] = [
      this.orbitTarget[0] + sy * cp * this.orbitDist,
      eyeY,
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.03, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const flow =
      this.state.weather === 'clear' ? 0.18 :
      this.state.weather === 'breeze' ? 0.52 :
      this.state.weather === 'rain' ? 0.70 :
      this.state.weather === 'snow' ? 0.24 : 1.00;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.25;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0.02, 0.04, 0.04, 1.0);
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
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamPos'), eye);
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

    // 2. 100% Pure 3D ASCII Wet Biofilm, River Cobbles, Sunken Log, Willow Moss & Filamentous Algae v2
    gl.disable(gl.BLEND);
    gl.useProgram(this.bioProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.bioProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.bioProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uFlow'), flow);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.bioProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.bioProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.bioProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.bioProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.bioProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.bioVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 3. Dual-Sided Crystal-Clear Flowing Stream Surface (y = 0.0)
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.waterProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.waterProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.waterProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.waterProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.waterProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uCamPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uZenithCol'), light.zenithCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uFlow'), flow);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uSnow'), snow);
    gl.bindVertexArray(this.waterVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);

    // 4. Rain / Snow Particles
    let pMode = 0.0;
    if (eyeY > 0.0) {
      if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
      else if (this.state.weather === 'snow') pMode = 3.0;
    }

    if (pMode > 1.5) {
      gl.depthMask(false);
      gl.useProgram(this.partProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.partProg, 'uViewProj'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uProjScale'), projScale);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uMode'), pMode);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uFlow'), flow);
      gl.uniform1i(gl.getUniformLocation(this.partProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
      gl.bindVertexArray(this.partVao);
      gl.drawArrays(gl.POINTS, 0, this.partCount);
      gl.depthMask(true);
    }
    gl.disable(gl.BLEND);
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
