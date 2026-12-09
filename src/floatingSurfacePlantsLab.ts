// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 3. Floating Surface Plants (v2 Ultra-Hyper-Realistic)
// Floating Surface Plants (calm stream backwaters & deeper damp valley pools, resting flush on y = 0.0 m):
//   1. White Water Lily (Nymphaea alba — velvety smooth phyllotaxis-filled notched emerald pads with radial
//      venation, subtle burgundy rim flush, beaded water droplets, submerged petioles & sculptural 25-petal
//      multi-whorl snow-white star blooms with blazing golden stamen crowns — 9585, 9588.jpg)
//   2. Yellow Water Lily / Brandy-Bottle (Nuphar lutea — smooth elongated oval-cordate floating pads with
//      natural emerald-to-late-summer-gold variety, crisscrossing submerged petioles, stout stalks lifting
//      bold cupped golden brandy-bottle goblets & glossy green flask seed pods — 9586, 9587.jpg)
//   3. Frogbit (Hydrocharis morsus-ranae — organic clustered overlapping mats & drifting chains of varied-size
//      miniature heart-notched floating rosettes linked by slender pale/reddish stolons & delicate feathery
//      submerged roots, dotted with crisp 3-petal snow-white yellow-eyed flowers — 9589, 9590, 9591.jpg)
//   4. Duckweed (Lemna minor — lush, solid interlocking lime-emerald micro-film sheets & wind-drifted cove
//      rafts of 2-to-3-lobed fronds with crisp ragged dark-water openings & tiny pale flecks — 9592, 9593, 9594.jpg)
//   5. Mixed Backwater Pool (Natural calm valley pool with asymmetric wind-drifted Duckweed hugging the
//      sheltered cove margin, linked Frogbit chains & White + Yellow Water Lilies in the glassy dark center!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9585-9594.jpg):
//       1. Eliminated Concentric Dotted "Crochet-Doily" Rings on Lily Pads (00:01, 00:06, 00:10, 00:26, 00:33):
//          replaced regular concentric point rings with phyllotaxis golden-angle disk sampling + crisp solid
//          beveled rim perimeter + generous overlapping point radii so every lily pad is 100% velvety-solid
//          with razor-sharp V-shaped sinus notches and subtle radiating venation (exact 9585, 9588.jpg!).
//       2. Destroyed Artificial Circular Duckweed Hula-Hoop & Confetti Dots (00:01, 00:05, 00:08, 00:18):
//          rebuilt Duckweed as tightly packed interlocking lime-emerald sheets & asymmetric wind-drifted cove
//          blankets with dramatic ragged dark-water openings (exact 9593, 9594.jpg! ZERO circular donut halo!).
//       3. Rebuilt Frogbit from Evenly-Spaced 4-Leaf Clovers into Dense Organic Clustered Mats (00:15-00:25):
//          grouped varied baby-to-mature heart-notched Frogbit rosettes into rich overlapping clumps & linked
//          drifting chains with pale/reddish stolons, feathery submerged roots & bolder 3-petal white flowers (9589, 9590.jpg!).
//       4. Enlarged Sculptural Yellow Brandy-Bottle Goblets & Snow-White Star Lilies + Rich Autumn/Winter Ponds:
//          scaled Nuphar golden blooms 1.45x on sturdy stalks and Nymphaea star blooms 1.25x, timed blooms cleanly
//          out before Autumn Gold (0.76) for authentic 9587.jpg emerald+gold+russet pads, kept weathered frosted
//          remnant pads in Winter Rest, and removed milky water washout glare in WATER_FS!

export type FloatingPlantView = 'all' | 'pool' | 'white_lily' | 'yellow_lily' | 'frogbit' | 'duckweed';
export type FloatingPlantWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type FloatingPlantTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type FloatingPlantCamPreset = 'hero' | 'macro' | 'water' | 'top';
export type FloatingPlantAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface FloatingPlantLabState {
  seed: number;
  view: FloatingPlantView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: FloatingPlantWeather;
  timePreset: FloatingPlantTimePreset;
  camPreset: FloatingPlantCamPreset;
  asciiMode: FloatingPlantAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  padCount: number;
  fps: number;
}

export const FLOATING_PLANT_STRIDE = 15;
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

export interface GeneratedFloatingPlantCloud {
  data: Float32Array;
  pointCount: number;
  padCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateFloatingSurfacePlants(seed: number, view: FloatingPlantView): GeneratedFloatingPlantCloud {
  const rng = createRng(seed ^ 0x3b8e51a7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let padCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.42 : 1.0;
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
  // SHARED HELPER 0: SUBMERGED SINUOUS WATER LILY PETIOLE (VISIBLE THROUGH DARK CLEAR WATER! 9587.jpg)
  // ===========================================================================
  const emitSubmergedPetiole = (
    px: number, pz: number,
    anchorX: number, anchorZ: number,
    depth: number, rad: number,
    col: [number, number, number], pSeed: number
  ) => {
    const segs = Math.max(9, Math.round(depth * 36.0 * sqrtDens));
    const bowPh = rng() * Math.PI * 2;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const wx = mix(px, anchorX, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * Math.cos(bowPh) * 0.05;
      const wy = -0.012 - t * depth;
      const wz = mix(pz, anchorZ, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * Math.sin(bowPh) * 0.05;
      pushPt(wx, wy, wz, 0.2, 0.94, 0.2,
        col[0], col[1], col[2], 0, 7, rad, (1.0 - t) * 0.22, pSeed, 0.24);
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: VELVETY-SOLID PHYLLOTAXIS-FILLED NOTCHED WATER LILY PAD
  //    (ZERO concentric dotted crochet rings! Exact 9585, 9586, 9587, 9588.jpg smooth organic lamina!)
  // ===========================================================================
  const emitWaterLilyPad = (
    cx: number, cz: number,
    rx: number, rz: number,
    yaw: number, notchHalfAng: number,
    isYellowSpecies: boolean, goldenAge: number,
    elevOffset: number, withDroplets: boolean,
    anchorX: number, anchorZ: number
  ) => {
    padCount++;
    const pSeed = rng();
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const baseY = 0.009 + elevOffset;

    emitSubmergedPetiole(cx, cz, anchorX, anchorZ, rRange(0.28, 0.44), 0.0072,
      isYellowSpecies ? [0.22, 0.16, 0.08] : [0.16, 0.14, 0.09], pSeed);

    const burgundyRim = isYellowSpecies ? rRange(0.0, 0.16) : rRange(0.28, 0.78);
    const leafVar = isYellowSpecies ? (0.42 + goldenAge * 0.22) : 0.18;
    const avgR = (rx + rz) * 0.5;

    const emitPadSample = (rf: number, a: number, isRimEdge: boolean, isNotchEdge: boolean, ptSz: number) => {
      const edgeRipple = 1.0 + 0.020 * Math.sin(a * 7.0 + pSeed * 12.0);
      const rr = rf * edgeRipple;
      const lx = Math.cos(a) * rx * rr;
      const lz = Math.sin(a) * rz * rr;
      const wx = cx + lx * cyaw - lz * syaw;
      const wz = cz + lx * syaw + lz * cyaw;

      const rimLip = smoothstepJS(0.84, 1.0, rf) * 0.0052;
      const hubDimple = (1.0 - smoothstepJS(0.0, 0.16, rf)) * -0.0020;
      const waveCurl = Math.sin(a * 5.0 + pSeed * 9.0) * smoothstepJS(0.74, 1.0, rf) * 0.0022;
      const wy = baseY + rimLip + hubDimple + waveCurl;

      // Delicate radiating primary veins fanning naturally from the central sinus hub (exact 9588.jpg!)
      const veinWave = Math.pow(0.5 + 0.5 * Math.cos((a - Math.PI) * 11.0), 8.0) * smoothstepJS(0.06, 0.85, rf) * (1.0 - smoothstepJS(0.85, 1.0, rf));
      const nTex = fbm3(wx * 9.5 + 2.1, 0.3, wz * 9.5 - 3.7);
      const midrib = (Math.abs(a - Math.PI) < 0.09) ? smoothstepJS(0.04, 0.88, rf) * 0.12 : 0.0;

      let cr: number, cg: number, cb: number;
      if (goldenAge > 0.55) {
        const gMix = smoothstepJS(0.52, 0.96, goldenAge);
        cr = mix(0.28, 0.88, gMix) + (nTex - 0.5) * 0.10;
        cg = mix(0.46, 0.74, gMix) + (nTex - 0.5) * 0.10;
        cb = mix(0.06, 0.04, gMix);
        if (isRimEdge && nTex > 0.54) { cr *= 0.44; cg *= 0.34; cb *= 0.20; }
      } else if (isYellowSpecies) {
        cr = mix(0.16, 0.28, nTex) + veinWave * 0.09 + midrib;
        cg = mix(0.40, 0.56, nTex) + veinWave * 0.12 + midrib * 1.1;
        cb = mix(0.045, 0.085, nTex);
        if (isRimEdge && nTex > 0.66) { cr = 0.24; cg = 0.18; cb = 0.08; }
      } else {
        cr = mix(0.065, 0.15, nTex) + veinWave * 0.08 + midrib;
        cg = mix(0.30, 0.48, nTex) + veinWave * 0.11 + midrib * 1.2;
        cb = mix(0.038, 0.085, nTex);
        if ((isRimEdge || isNotchEdge) && burgundyRim > 0.22) {
          cr = mix(cr, 0.34, burgundyRim * 0.76);
          cg = mix(cg, 0.13, burgundyRim * 0.66);
          cb = mix(cb, 0.24, burgundyRim * 0.72);
        }
      }

      const lipTilt = smoothstepJS(0.84, 1.0, rf) * 0.24;
      const [nx, ny, nz] = normalize3(-Math.cos(a + yaw) * lipTilt, 1.0, -Math.sin(a + yaw) * lipTilt);
      pushPt(wx, wy, wz, nx, ny, nz, cr, cg, cb,
        1, (isRimEdge || isNotchEdge) ? 3 : 2, ptSz, 0.20, pSeed, leafVar);
    };

    // 1. Phyllotaxis Golden-Angle Interior Fill (completely eliminates concentric dotted crochet rings!)
    const nInterior = Math.max(240, Math.round((avgR > 0.15 ? 580 : 420) * dens));
    const interiorSz = clamp(avgR * 0.175, 0.017, 0.032);
    for (let i = 0; i < nInterior; i++) {
      const rf = Math.sqrt((i + 0.5) / nInterior) * 0.96;
      const rawA = (i * golden) % (Math.PI * 2);
      // Clip out the razor-sharp V-shaped sinus notch!
      if (rawA < notchHalfAng || rawA > Math.PI * 2 - notchHalfAng) continue;
      emitPadSample(rf, rawA, rf > 0.90, false, interiorSz * rRange(0.92, 1.12));
    }

    // 2. Crisp Continuous Outer Rim Bevel + Sharp V-Notch Edges! (exact 9585, 9588.jpg silhouette!)
    const nRim = Math.max(44, Math.round(78 * sqrtDens));
    const rimSz = clamp(avgR * 0.135, 0.013, 0.023);
    for (let j = 0; j < nRim; j++) {
      const a = mix(notchHalfAng, Math.PI * 2 - notchHalfAng, j / (nRim - 1));
      emitPadSample(0.99, a, true, false, rimSz);
    }
    const nNotch = Math.max(10, Math.round(16 * sqrtDens));
    for (const sideA of [notchHalfAng, Math.PI * 2 - notchHalfAng]) {
      for (let k = 0; k < nNotch; k++) {
        const rf = mix(0.05, 0.98, k / (nNotch - 1));
        emitPadSample(rf, sideA, false, true, rimSz * 0.92);
      }
    }

    // 3. Sparkling Beaded Water Droplets on Hydrophobic Pad Surface! (9585, 9588.jpg!)
    if (withDroplets && rng() < 0.78) {
      const nDrops = Math.floor(rRange(4, 9));
      for (let d = 0; d < nDrops; d++) {
        const da = rRange(notchHalfAng + 0.35, Math.PI * 2 - notchHalfAng - 0.35);
        const dr = rRange(0.20, 0.78);
        const dlx = Math.cos(da) * rx * dr, dlz = Math.sin(da) * rz * dr;
        const dx = cx + dlx * cyaw - dlz * syaw;
        const dz = cz + dlx * syaw + dlz * cyaw;
        pushPt(dx, baseY + 0.006, dz, 0.1, 0.99, 0.1,
          0.74, 0.88, 0.82, 0, 0, rRange(0.0062, 0.0105), 0.20, pSeed, 0.92);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: WHITE WATER LILY BLOSSOM (NYMPHAEA ALBA — 1.25x FULLER 25-PETAL SNOW-WHITE STAR & GOLDEN CROWN! 9585, 9588.jpg!)
  // ===========================================================================
  const emitWhiteWaterLilyBlossom = (cx: number, cz: number, scale: number, yaw: number) => {
    const pSeed = rng();
    const sc = scale * 1.25;
    const baseY = 0.020;

    for (let s = 0; s < 4; s++) {
      const sa = yaw + (s / 4.0) * Math.PI * 2 + 0.35;
      const ca = Math.cos(sa), ss = Math.sin(sa);
      for (let k = 1; k <= 4; k++) {
        const kt = k / 4.0;
        const rOut = kt * 0.072 * sc;
        pushPt(cx + ca * rOut, baseY + kt * 0.005, cz + ss * rOut, ca * 0.2, 0.96, ss * 0.2,
          mix(0.28, 0.72, kt), mix(0.46, 0.78, kt), mix(0.22, 0.66, kt),
          3, 3, 0.012 * sc, 0.22, pSeed, 0.12);
      }
    }

    const whorls: Array<{ n: number; len: number; maxW: number; lift: number; tilt: number; offA: number }> = [
      { n: 9, len: 0.075 * sc, maxW: 0.030 * sc, lift: 0.018 * sc, tilt: 0.24, offA: 0.0 },
      { n: 9, len: 0.064 * sc, maxW: 0.026 * sc, lift: 0.038 * sc, tilt: 0.56, offA: 0.35 },
      { n: 7, len: 0.052 * sc, maxW: 0.022 * sc, lift: 0.052 * sc, tilt: 0.84, offA: 0.18 },
    ];

    for (const wh of whorls) {
      for (let p = 0; p < wh.n; p++) {
        const pa = yaw + wh.offA + (p / wh.n) * Math.PI * 2 + rRange(-0.05, 0.05);
        const ca = Math.cos(pa), sa = Math.sin(pa);
        const sx = -sa, sz = ca;
        const steps = 6;
        for (let k = 1; k <= steps; k++) {
          const kt = k / steps;
          const rOut = (0.010 + Math.sin(kt * Math.PI * 0.54) * wh.len * (1.0 - wh.tilt * 0.34));
          const py = baseY + Math.pow(kt, 1.15) * wh.lift;
          const halfW = wh.maxW * 0.5 * Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.96);
          const cols = (k >= 2 && k <= 4) ? 3 : 1;
          const [nx, ny, nz] = normalize3(-ca * wh.tilt * 0.65, 0.90, -sa * wh.tilt * 0.65);

          for (let c = 0; c < cols; c++) {
            const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.72);
            pushPt(cx + ca * rOut + sx * lat, py, cz + sa * rOut + sz * lat,
              nx, ny, nz, mix(0.96, 1.00, kt), mix(0.94, 1.00, kt), mix(0.86, 0.99, kt),
              3, k === steps ? 15 : 3, clamp(halfW * 1.16, 0.0078, 0.0145), 0.22, pSeed, 0.26);
          }
        }
      }
    }

    const nStamens = 52;
    for (let s = 0; s < nStamens; s++) {
      const f = (s + 0.3) / nStamens;
      const rf = Math.sqrt(f);
      const a = s * golden * 1.6;
      const r = rf * 0.024 * sc;
      const h = mix(0.022, 0.040, 1.0 - rf * 0.55) * sc;
      for (let m = 0; m < 2; m++) {
        const mt = m * 0.5 + 0.45;
        pushPt(cx + Math.cos(a) * r * (0.7 + mt * 0.45), baseY + 0.008 + h * mt, cz + Math.sin(a) * r * (0.7 + mt * 0.45),
          Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3,
          1.00, mix(0.76, 0.92, mt), mix(0.02, 0.12, mt),
          3, 8, (m === 1 ? 0.0062 : 0.0076) * sc, 0.24, pSeed, 0.56);
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: YELLOW WATER LILY / BRANDY-BOTTLE BLOSSOM & GREEN SEED FLASK (1.45x BOLDER GOBLETS! 9586.jpg!)
  // ===========================================================================
  const emitYellowBrandyBottleBloom = (cx: number, cz: number, scale: number, stalkH: number, isSeedPod: boolean) => {
    const pSeed = rng();
    const segs = 20;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const y = mix(-0.26, stalkH, t);
      pushPt(cx, y, cz, 0.2, 0.92, 0.2,
        mix(0.10, 0.22, t), mix(0.32, 0.54, t), mix(0.05, 0.08, t),
        0, 7, mix(0.010, 0.0082, t), clamp((y + 0.05) * 2.4, 0.0, 0.34), pSeed, 0.72);
    }

    if (isSeedPod) {
      const sc = scale * 1.35;
      const podPts = 54;
      for (let i = 0; i < podPts; i++) {
        const u = (i + rng()) / podPts;
        const phi = Math.acos(clamp(1.0 - u * 1.9, -0.9, 1.0));
        const th = i * golden * 1.7;
        const sy = Math.cos(phi);
        const radEnv = sy > 0.2 ? mix(0.022, 0.012, (sy - 0.2) / 0.8) : 0.024 * Math.sin(phi);
        const r = radEnv * sc;
        pushPt(cx + Math.cos(th) * r, stalkH + (sy + 0.6) * 0.024 * sc, cz + Math.sin(th) * r,
          Math.cos(th) * 0.7, sy * 0.6 + 0.3, Math.sin(th) * 0.7,
          0.22, 0.46, 0.10, 4, 2, 0.010 * scale, 0.24, pSeed, 0.82);
      }
      return;
    }

    // 5 Thick Sculptural Cupped Golden-Yellow Globular Sepals forming the unmistakable Nuphar goblet! (exact 9586.jpg!)
    const sc = scale * 1.48;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5.0) * Math.PI * 2 + pSeed * 6.0;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 1; k <= 6; k++) {
        const kt = k / 6.0;
        const rOut = Math.sin(kt * Math.PI * 0.62) * 0.030 * sc;
        const py = stalkH + Math.pow(kt, 0.90) * 0.036 * sc;
        const halfW = 0.020 * sc * Math.sin(kt * Math.PI * 0.92);
        const cols = (k >= 2 && k <= 5) ? 3 : 1;
        const [nx, ny, nz] = normalize3(ca * 0.62, 0.68, sa * 0.62);
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.72);
          pushPt(cx + ca * rOut + sx * lat, py, cz + sa * rOut + sz * lat,
            nx, ny, nz,
            mix(0.86, 1.00, kt), mix(0.76, 0.88, kt), mix(0.03, 0.02, kt),
            4, 3, clamp(halfW * 1.18, 0.0088, 0.0155), 0.28, pSeed, 0.28);
        }
      }
    }

    for (let s = 0; s < 20; s++) {
      const a = s * golden;
      const r = Math.sqrt((s + 0.3) / 20.0) * 0.016 * sc;
      pushPt(cx + Math.cos(a) * r, stalkH + 0.020 * sc, cz + Math.sin(a) * r,
        0.1, 0.99, 0.1,
        0.95, 0.66, 0.03, 4, 8, 0.0075 * sc, 0.26, pSeed, 0.48);
    }
  };

  // ===========================================================================
  // SPECIES 3: FROGBIT (HYDROCHARIS MORSUS-RANAE — DENSE ORGANIC CLUSTERED MATS & LINKED DRIFTING CHAINS! 9589, 9590, 9591.jpg!)
  // ===========================================================================
  const emitFrogbitPad = (
    cx: number, cz: number,
    rad: number, yaw: number, elevOff: number, pSeed: number
  ) => {
    padCount++;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const baseY = 0.0085 + elevOff;
    const notch = 0.44;
    const bronzeTint = rng() < 0.26 ? rRange(0.26, 0.56) : 0.0;

    // Smooth phyllotaxis-filled heart-notched miniature pad (ZERO concentric dotted rings!)
    const nInt = Math.max(36, Math.round(76 * dens));
    const ptSz = clamp(rad * 0.34, 0.0080, 0.0165);
    for (let i = 0; i < nInt; i++) {
      const rf = Math.sqrt((i + 0.5) / nInt) * 0.98;
      const rawA = (i * golden) % (Math.PI * 2);
      if (rawA < notch || rawA > Math.PI * 2 - notch) continue;
      const heart = 0.88 + 0.14 * Math.cos(rawA - Math.PI);
      const lx = Math.cos(rawA) * rad * rf * heart;
      const lz = Math.sin(rawA) * rad * rf * heart;
      const wx = cx + lx * cyaw - lz * syaw;
      const wz = cz + lx * syaw + lz * cyaw;
      const sh = mix(0.80, 1.15, rf * 0.65 + 0.2);
      pushPt(wx, baseY + smoothstepJS(0.8, 1.0, rf) * 0.0022, wz, 0.08, 0.99, 0.08,
        mix(0.18, 0.38, bronzeTint) * sh,
        mix(0.48, 0.36, bronzeTint) * sh,
        mix(0.10, 0.12, bronzeTint) * sh,
        1, rf > 0.85 ? 3 : 2, ptSz, 0.22, pSeed, 0.84);
    }
  };

  const emitFrogbitColony = (cx: number, cz: number, spreadR: number, rosetteCount: number) => {
    const pSeed = rng();
    const nRos = Math.max(12, Math.round(rosetteCount * dens));
    const centers: Array<[number, number]> = [];

    // Cluster rosettes into 3-4 organic overlapping sub-mats & trailing chains (exact 9589, 9590.jpg — ZERO uniform polka-dot grid!)
    const nSubMats = 4;
    const matCenters: Array<[number, number, number]> = [];
    for (let m = 0; m < nSubMats; m++) {
      const ma = (m / nSubMats) * Math.PI * 2 + rng() * 0.7;
      const mr = (m === 0) ? 0.0 : spreadR * rRange(0.36, 0.64);
      matCenters.push([cx + Math.cos(ma) * mr, cz + Math.sin(ma) * mr, spreadR * rRange(0.28, 0.44)]);
    }

    for (let i = 0; i < nRos; i++) {
      const [mx, mz, mRad] = matCenters[i % nSubMats];
      const rf = Math.pow(rng(), 0.72);
      const a = i * golden + rRange(-0.5, 0.5);
      const rx = mx + Math.cos(a) * mRad * rf;
      const rz = mz + Math.sin(a) * mRad * rf;
      centers.push([rx, rz]);

      // 1. Delicate feathery submerged roots hanging underneath each Frogbit rosette (9589, 9591.jpg!)
      const nRoots = Math.max(3, Math.round(5 * sqrtDens));
      for (let rt = 0; rt < nRoots; rt++) {
        const ra = (rt / nRoots) * Math.PI * 2 + rng() * 0.5;
        const rLen = rRange(0.10, 0.22);
        for (let k = 0; k < 6; k++) {
          const kt = k / 5.0;
          pushPt(rx + Math.cos(ra) * (0.008 + kt * 0.024), -0.012 - kt * rLen, rz + Math.sin(ra) * (0.008 + kt * 0.024),
            0.1, 0.95, 0.1, 0.48, 0.50, 0.40, 0, 7, 0.0044, 0.28, pSeed, 0.32);
        }
      }

      // 2. Varied-size overlapping Frogbit leaf rosette (baby 2 cm + mature 5.5 cm pads — exact 9590.jpg!)
      const nLeaves = Math.floor(rRange(4, 7));
      const baseYaw = rng() * Math.PI * 2;
      const rosetteScale = rRange(0.75, 1.35);
      for (let l = 0; l < nLeaves; l++) {
        const la = baseYaw + (l / nLeaves) * Math.PI * 2 + rRange(-0.30, 0.30);
        const padRad = rRange(0.024, 0.052) * rosetteScale;
        const dist = padRad * rRange(0.78, 1.35);
        const lx = rx + Math.cos(la) * dist;
        const lz = rz + Math.sin(la) * dist;
        for (let k = 0; k < 5; k++) {
          const kt = k / 4.0;
          pushPt(mix(rx, lx, kt), mix(-0.022, 0.002, kt), mix(rz, lz, kt),
            0.1, 0.96, 0.1, 0.50, 0.18, 0.15, 0, 7, 0.0044, 0.18, pSeed, 0.36);
        }
        emitFrogbitPad(lx, lz, padRad, la + Math.PI, ((i + l) % 5) * 0.0010, rng());
      }

      // 3. Crisp 3-petal snow-white yellow-eyed Frogbit flower! (1.35x fuller — exact 9591.jpg!)
      if (i % 4 === 0) {
        const fy = 0.042;
        for (let k = 0; k < 5; k++) {
          pushPt(rx, mix(-0.012, fy, k / 4.0), rz, 0.1, 0.96, 0.1, 0.56, 0.24, 0.28, 0, 7, 0.0042, 0.22, pSeed, 0.78);
        }
        pushPt(rx, fy + 0.005, rz, 0.0, 1.0, 0.0, 1.00, 0.82, 0.05, 3, 8, 0.0085, 0.22, pSeed, 0.88);
        for (let p = 0; p < 3; p++) {
          const pa = baseYaw + (p / 3.0) * Math.PI * 2;
          const ca = Math.cos(pa), sa = Math.sin(pa);
          const sx = -sa, sz = ca;
          for (let m = 0; m < 4; m++) {
            const mt = (m + 1) / 4.0;
            const rOut = mt * 0.024;
            const cols = (m === 1 || m === 2) ? 3 : 1;
            for (let c = 0; c < cols; c++) {
              const lat = cols === 1 ? 0.0 : ((c - 1) * 0.0092);
              pushPt(rx + ca * rOut + sx * lat, fy + mt * 0.006, rz + sa * rOut + sz * lat,
                -ca * 0.2, 0.97, -sa * 0.2, 0.98, 0.99, 0.97, 3, 3, 0.0095, 0.22, pSeed, 0.82);
            }
          }
        }
      }
    }

    // 4. Slender pale-pinkish/whitish stolon runners bridging between rosettes & sub-mats! (exact 9589, 9590.jpg!)
    for (let i = 1; i < centers.length; i++) {
      let bestIdx = 0, bestD = 999;
      for (let j = 0; j < i; j++) {
        const d = Math.hypot(centers[i][0] - centers[j][0], centers[i][1] - centers[j][1]);
        if (d < bestD) { bestD = d; bestIdx = j; }
      }
      if (bestD < 0.75) {
        const [x0, z0] = centers[bestIdx], [x1, z1] = centers[i];
        const segs = Math.max(7, Math.round(bestD * 44.0));
        for (let k = 0; k < segs; k++) {
          const t = k / (segs - 1);
          pushPt(mix(x0, x1, t), -0.012 - Math.sin(t * Math.PI) * 0.014, mix(z0, z1, t),
            0.1, 0.96, 0.1, 0.62, 0.42, 0.34, 0, 7, 0.0044, 0.18, pSeed, 0.40);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: DUCKWEED MICRO-FILM (LEMNA MINOR — SOLID INTERLOCKING LIME-EMERALD SHEETS & WIND-DRIFTED COVES! 9592, 9593, 9594.jpg!)
  //    (ZERO circular hula-hoop donut! Organic asymmetric calm-cove rafts with razor-crisp dark-water openings!)
  // ===========================================================================
  const emitDuckweedCarpet = (
    cx: number, cz: number,
    rx: number, rz: number,
    colonyBudget: number,
    isCoveDrift: boolean
  ) => {
    const nTries = Math.max(1800, Math.round(colonyBudget * dens));
    const phase = rng() * Math.PI * 2;

    for (let i = 0; i < nTries; i++) {
      const f = (i + rng()) / nTries;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.40;
      const wx = cx + Math.cos(a) * rx * rf;
      const wz = cz + Math.sin(a) * rz * rf;

      const driftN = fbm3(wx * 2.1 + phase, 0.2, wz * 2.1 - phase * 0.7);
      const fineN  = fbm3(wx * 6.5 - 2.3, 0.4, wz * 6.5 + 4.1);
      let mask: number;
      if (isCoveDrift) {
        // Natural wind-drifted cove blanket hugging the back-left & side sheltered bank (NO circular hula-hoop ring!)
        const coveSide = smoothstepJS(-0.65, 0.55, -(wx - cx) * 0.65 - (wz - cz) * 0.76);
        const edgeFade = 1.0 - smoothstepJS(0.76, 1.02, rf);
        mask = (driftN * 0.72 + fineN * 0.28) * (0.45 + 0.75 * coveSide) * edgeFade;
      } else {
        // Solo Duckweed showcase: lush dense contiguous sheet with dramatic sinuous dark-water river bay! (exact 9593, 9594.jpg!)
        const bayCut = smoothstepJS(-0.12, 0.34, (wx - cx) * 0.65 + (wz - cz) * 0.75 - (driftN - 0.5) * 0.85);
        mask = (driftN * 0.68 + fineN * 0.32) * (1.0 - bayCut * 0.92) * (1.0 - smoothstepJS(0.82, 1.02, rf));
      }
      if (mask < 0.30) continue;

      // Crisp 2-to-3-lobed Lemna minor frond rosettes tightly interlocking into a solid velvety micro-film! (9592, 9593, 9594.jpg!)
      const frondYaw = rng() * Math.PI * 2;
      const isPaleFleck = (rng() < 0.035);
      const lobes = (rng() < 0.66) ? 3 : 2;
      const baseSz = rRange(0.0085, 0.0135);
      const hue = rng();
      const cSeed = rng();

      for (let l = 0; l < lobes; l++) {
        const la = frondYaw + (l === 0 ? 0.0 : (l === 1 ? 2.12 : -2.12)) + rRange(-0.22, 0.22);
        const off = (l === 0) ? 0.0 : (baseSz * 0.78);
        const lobeSz = baseSz * (l === 0 ? 1.08 : rRange(0.74, 0.94));
        const fx = wx + Math.cos(la) * off;
        const fz = wz + Math.sin(la) * off;
        if (isPaleFleck && l === 0) {
          pushPt(fx, 0.0074, fz, 0.05, 0.99, 0.05,
            0.86, 0.90, 0.76, 2, 2, lobeSz, 0.22, cSeed, 0.92);
        } else {
          const sh = mix(0.78, 1.18, hue * 0.65 + (l === 0 ? 0.35 : 0.15));
          pushPt(fx, 0.0068 + (l === 0 ? 0.0008 : 0.0), fz, 0.08, 0.99, 0.08,
            mix(0.18, 0.36, hue) * sh,
            mix(0.52, 0.76, hue) * sh,
            mix(0.035, 0.095, hue) * sh,
            2, 2, lobeSz, 0.22, cSeed, 0.30 + hue * 0.45);
        }
      }
    }
  };

  // ===========================================================================
  // COMPOSITE STAND BUILDERS FOR EACH FLOATING SPECIES + MIXED BACKWATER POOL
  // ===========================================================================
  const buildWhiteWaterLilyCluster = (cx: number, cz: number, spreadR: number, padTotal: number, bloomTotal: number) => {
    const nPads = Math.max(9, Math.round(padTotal * dens));
    for (let i = 0; i < nPads; i++) {
      const f = (i + 0.35) / nPads;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const px = cx + Math.cos(a) * spreadR * rf;
      const pz = cz + Math.sin(a) * spreadR * rf;
      const rad = rRange(0.13, 0.22) * mix(1.06, 0.78, rf * 0.45);
      emitWaterLilyPad(px, pz, rad, rad * rRange(0.92, 1.04), rng() * Math.PI * 2,
        rRange(0.19, 0.28), false, 0.0, (i % 5) * 0.0014, true, cx, cz);
    }

    const nBlooms = Math.max(3, Math.round(bloomTotal * sqrtDens));
    for (let b = 0; b < nBlooms; b++) {
      const bf = (b + 0.35) / nBlooms;
      const ba = b * golden * 1.4 + 0.5;
      const br = spreadR * mix(0.12, 0.68, Math.sqrt(bf));
      emitWhiteWaterLilyBlossom(cx + Math.cos(ba) * br, cz + Math.sin(ba) * br, rRange(0.95, 1.24), rng() * Math.PI * 2);
    }
  };

  const buildYellowWaterLilyCluster = (cx: number, cz: number, spreadR: number, padTotal: number, bloomTotal: number) => {
    const nPads = Math.max(10, Math.round(padTotal * dens));
    for (let i = 0; i < nPads; i++) {
      const f = (i + 0.35) / nPads;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.48;
      const px = cx + Math.cos(a) * spreadR * rf;
      const pz = cz + Math.sin(a) * spreadR * rf;
      const rx = rRange(0.15, 0.24) * mix(1.06, 0.80, rf * 0.42);
      const rz = rx * rRange(0.72, 0.86);
      const goldenAge = (i % 4 === 0) ? rRange(0.62, 0.96) : rRange(0.0, 0.22);
      emitWaterLilyPad(px, pz, rx, rz, rng() * Math.PI * 2,
        rRange(0.21, 0.32), true, goldenAge, (i % 5) * 0.0014, true, cx, cz);
    }

    const nBlooms = Math.max(4, Math.round(bloomTotal * sqrtDens));
    for (let b = 0; b < nBlooms; b++) {
      const bf = (b + 0.28) / nBlooms;
      const ba = b * golden * 1.5 + 0.3;
      const br = spreadR * mix(0.14, 0.74, Math.sqrt(bf));
      const isPod = (b >= nBlooms - 2 && nBlooms >= 5);
      emitYellowBrandyBottleBloom(cx + Math.cos(ba) * br, cz + Math.sin(ba) * br,
        rRange(0.95, 1.22), isPod ? 0.022 : rRange(0.065, 0.130), isPod);
    }
  };

  const buildMixedBackwaterPool = (cx: number, cz: number) => {
    // Wind-drifted Duckweed cove raft hugging the calm back-left sheltered edge (NO circular hula-hoop!)
    emitDuckweedCarpet(cx - 0.26, cz - 0.28, 1.38, 1.18, 13000, true);
    // Calm deeper open water: White & Yellow Water Lily clusters with bold floating star blooms & upright yellow goblets
    buildWhiteWaterLilyCluster(cx - 0.32, cz - 0.06, 0.64, 12, 4);
    buildYellowWaterLilyCluster(cx + 0.42, cz + 0.14, 0.66, 13, 5);
    // Sheltered quiet foreground cove: organic clustered Frogbit mat & linked drifting chains!
    emitFrogbitColony(cx - 0.22, cz + 0.68, 0.56, 20);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 FLOATING PLANTS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.04, centerZ = 0, radius = 1.44;
  let macroTarget: [number, number, number] = [-0.26, 0.04, -0.04];

  if (view === 'pool') {
    buildMixedBackwaterPool(0, 0);
    centerX = 0; centerY = 0.04; centerZ = 0.04; radius = 1.48;
    macroTarget = [-0.24, 0.04, -0.04];
  } else if (view === 'white_lily') {
    buildWhiteWaterLilyCluster(0, 0, 0.92, 18, 6);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 1.16;
    macroTarget = [0.06, 0.04, 0.08];
  } else if (view === 'yellow_lily') {
    buildYellowWaterLilyCluster(0, 0, 0.94, 20, 7);
    centerX = 0; centerY = 0.06; centerZ = 0; radius = 1.18;
    macroTarget = [0.08, 0.09, 0.06];
  } else if (view === 'frogbit') {
    emitFrogbitColony(0, 0, 0.86, 38);
    centerX = 0; centerY = 0.02; centerZ = 0; radius = 1.02;
    macroTarget = [0.04, 0.02, 0.06];
  } else if (view === 'duckweed') {
    emitDuckweedCarpet(0, 0, 1.06, 0.96, 17000, false);
    centerX = 0; centerY = 0.01; centerZ = 0; radius = 1.18;
    macroTarget = [-0.14, 0.01, -0.14];
  } else {
    buildWhiteWaterLilyCluster(-1.32,  1.12, 0.68, 12, 4);
    buildYellowWaterLilyCluster(1.32,  1.12, 0.70, 13, 5);
    emitFrogbitColony(         -1.32, -1.12, 0.68, 28);
    emitDuckweedCarpet(         1.32, -1.12, 0.84, 0.76, 11500, false);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 2.54;
    macroTarget = [-1.26, 0.04, 1.14];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / FLOATING_PLANT_STRIDE,
    padCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Rich Dark Glassy Backwater & Floating Surface Plants v2!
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
    sky = mix(uHorizonCol, vec3(0.02, 0.04, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Calm Deep Woodland-Pond Water Surface (y = 0.0) — crisp pinpoint sparkle, ZERO milky glare washout! (9585, 9586, 9593.jpg!)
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
uniform float uWind;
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

  vec2 p1 = vWorldPos.xz * vec2(3.8, 5.6) + vec2(uTime * 0.16, uTime * 0.08);
  vec2 p2 = vWorldPos.xz * vec2(9.6, 7.8) - vec2(uTime * 0.12, -uTime * 0.22);
  vec2 p3 = vWorldPos.xz * vec2(21.0, 18.0) + vec2(uTime * 0.28, -uTime * 0.18);
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.055 + uWind * 0.14;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 4.6), 0.0, 0.88);

  // Rich dark calm woodland-pond olive/deep-slate water (exact 9585, 9586, 9589, 9593.jpg!)
  float depthNoise = noise2(vWorldPos.xz * 2.2);
  vec3 pondDeep = mix(vec3(0.008, 0.018, 0.014), vec3(0.018, 0.036, 0.026), depthNoise);
  vec3 waterBody = pondDeep * (uSkyCol * 0.34 + uSunCol * max(L.y, 0.0) * 0.48);

  // Tinted canopy-shaded sky reflection + crisp tight pinpoint sun glint (ZERO milky grey wash!)
  vec3 skyRefl = mix(uHorizonCol * 0.62, uZenithCol * 0.58, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
  float sunGlint = pow(max(dot(R, L), 0.0), 175.0) * 1.45 + pow(max(dot(R, L), 0.0), 48.0) * 0.05;
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.58) + uSunCol * sunGlint;

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.74, 0.84, 0.94) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.52);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.48, 0.20 + w3 * 0.26, uAtlas, uGlyphCount);

  float alpha = mix(0.62, 0.95, clamp(smoothstep(0.9, 4.8, r) + fresnel * 0.32, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Floating Surface Plants Shader v2 ---
const PURE_FLOATING_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..4), y=glyphId, z=size, w=flex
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

  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  float aut = smoothstep(0.56 - pSeed * 0.08, 0.76 - pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON AQUATIC SURFACE PHENOLOGY ---
  if (kind < 0.5) {
    if (variant >= 0.60) {
      float emerge = smoothstep(0.14 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
      float dieOff = 1.0 - smoothstep(0.76 + pSeed * 0.06, 0.88 + pSeed * 0.04, uSeason);
      sizeScale = emerge * dieOff;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (kind < 1.5) {
    // Water Lily Pads & Frogbit Rosettes:
    // Spring = bronze-flushed emerging pads; Summer = lush emerald; Autumn = 9587.jpg emerald+gold+russet mosaic;
    // Winter = ~82% die back while ~18% sink low as weathered dark olive-russet winter remnants!
    float emerge = smoothstep(0.06 + pSeed * 0.06, 0.24 + pSeed * 0.06, uSeason);
    float dieOff = 1.0 - smoothstep(0.82 + pSeed * 0.06, 0.92, uSeason);
    float winterRemnant = (pSeed < 0.18) ? 0.72 : 0.0;
    sizeScale = mix(0.64, 1.0, emerge) * max(dieOff, winterRemnant);
    if (sizeScale < 0.12) vDiscard = 1.0;

    albedo = mix(albedo, vec3(0.30, 0.24, 0.12), spr * 0.44);
    // Authentic 9587.jpg Autumn mosaic: keep ~35% emerald-olive, ~40% blazing yellow-gold, ~25% russet-bronze!
    vec3 autTone = (pSeed < 0.35) ? mix(albedo, vec3(0.24, 0.42, 0.10), 0.5)
                 : ((pSeed < 0.75) ? vec3(0.92, 0.78, 0.06) : vec3(0.46, 0.28, 0.10));
    albedo = mix(albedo, autTone, aut * 0.88);
    albedo = mix(albedo, vec3(0.18, 0.17, 0.09), win * 0.90);
    if (win > 0.3 && pSeed < 0.18) pos.y = mix(pos.y, 0.004, win * 0.8);
  } else if (kind < 2.5) {
    float matCov = smoothstep(0.08 + pSeed * 0.10, 0.26 + pSeed * 0.10, uSeason)
                 * (1.0 - smoothstep(0.78 + pSeed * 0.10, 0.94, uSeason));
    if (matCov < 0.16 && pSeed > 0.22) vDiscard = 1.0;
    sizeScale = mix(0.72, 1.04, matCov);
    albedo = mix(albedo, vec3(0.42, 0.46, 0.12), aut * 0.65);
    albedo = mix(albedo, vec3(0.24, 0.30, 0.14), win * 0.78);
  } else if (kind < 3.5) {
    // White Water Lily Star Blooms & Frogbit 3-Petal White Flowers: fade cleanly BEFORE Autumn Gold (0.76)!
    float bloomIn  = smoothstep(0.22 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.60 + pSeed * 0.05, 0.71 + pSeed * 0.03, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else {
    if (variant < 0.65) {
      // Yellow Water Lily Golden Brandy-Bottle Blooms: peak Summer, fade cleanly before Autumn Gold (0.76)!
      float bloomIn  = smoothstep(0.18 + pSeed * 0.05, 0.30 + pSeed * 0.05, uSeason);
      float bloomOut = 1.0 - smoothstep(0.58 + pSeed * 0.05, 0.70 + pSeed * 0.03, uSeason);
      sizeScale = bloomIn * bloomOut;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // Green Brandy-Bottle Flask Seed Pods persist through Autumn Gold!
      float podIn  = smoothstep(0.44 + pSeed * 0.05, 0.56 + pSeed * 0.05, uSeason);
      float podOut = 1.0 - smoothstep(0.82 + pSeed * 0.04, 0.91, uSeason);
      sizeScale = podIn * podOut;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  }

  // --- 2. GENTLE BUOYANT WATER-SURFACE BOB & MICRO-DRIFT ---
  if (flex > 0.001) {
    float w1 = sin(pos.x * 2.6 + pos.z * 2.1 - uTime * (1.2 + uWind * 2.4));
    float w2 = cos(pos.x * 4.2 - pos.z * 3.5 - uTime * (1.8 + uWind * 2.8));
    float bobY = (0.0018 + uWind * 0.0065) * flex * (w1 * 0.70 + w2 * 0.30);
    if (pos.y > 0.0) {
      pos.y = max(0.0045, pos.y + bobY);
    }
    pos.x += (0.003 + uWind * 0.020) * flex * w1;
    pos.z += (0.003 + uWind * 0.016) * flex * w2;
  }

  float subDepth = clamp(-pos.y * 3.4, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.46, 0.56, 0.44), subDepth * 0.72);
  albedo *= mix(1.0, 0.90, uWet * 0.42);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.55, 0.90, N.y) * smoothstep(0.005, 0.04, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.72);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isPad     = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isDrop    = (kind < 0.5 && variant > 0.80) ? 1.0 : 0.0;
  float isWhiteFl = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isYelFl   = (kind > 3.5 && variant < 0.65) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  float padSpec   = (isPad * (0.36 + uWet * 0.36) + isDrop * 1.15) * pow(max(dot(N, H), 0.0), 26.0) * (1.0 - snowCoat);
  float whiteGlow = isWhiteFl * (rim * 0.24 + backLight * 0.44) * max(L.y + 0.25, 0.0);
  float yelGlow   = isYelFl * (rim * 0.26 + backLight * 0.48) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.016, 0.028, 0.020), uSkyCol * 0.34 + vec3(0.042, 0.062, 0.040), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.92, 0.99, 0.94) * padSpec * uSunCol
           + vec3(1.00, 0.99, 0.94) * whiteGlow * uSunCol
           + vec3(1.00, 0.88, 0.08) * yelGlow * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind > 1.5 && kind < 2.5) ? 10.5 : ((kind < 1.5) ? 18.0 : 14.5);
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

const PURE_FLOATING_FS = `#version 300 es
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

    if (vKind > 1.5 && vKind < 2.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.11 + vec3(0.010), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.014), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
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

export class FloatingSurfacePlantsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: FloatingPlantLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private plantProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private plantVao: WebGLVertexArrayObject;
  private plantVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedFloatingPlantCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.64;
  private orbitDist = 3.2;
  private orbitTarget: [number, number, number] = [0, 0.04, 0.04];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: FloatingPlantLabState = {
    seed: 20261228,
    view: 'pool',
    seasonPhase: 0.48,
    autoCycle: false,
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    padCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: FloatingPlantLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Floating Surface Plants Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.plantProg = compileProgram(gl, PURE_FLOATING_VS, PURE_FLOATING_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.plantVao = mkVao();
    this.plantVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateFloatingSurfacePlants(this.state.seed, this.state.view);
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
    const rng = createRng(99985);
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
    const strideBytes = FLOATING_PLANT_STRIDE * 4;
    gl.bindVertexArray(this.plantVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.plantVbo);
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
    this.state.padCount = this.cloud.padCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: FloatingPlantView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateFloatingSurfacePlants(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: FloatingPlantView): void {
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

  public setWeather(w: FloatingPlantWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: FloatingPlantTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: FloatingPlantAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: FloatingPlantCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.64;
      this.orbitDist = r * 2.22;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.56;
      this.orbitDist = 0.58;
    } else if (preset === 'water') {
      this.orbitTarget = [cx, cy + 0.02, cz];
      this.orbitYaw = 0.54;
      this.orbitPitch = 0.16;
      this.orbitDist = r * 1.88;
    } else {
      this.orbitTarget = [cx, 0.0, cz];
      this.orbitYaw = 0.24;
      this.orbitPitch = 1.44;
      this.orbitDist = r * 2.16;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.26, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.06, 1.52);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.26, 14.0);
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
    let sunDir: [number, number, number] = [0.46, 0.66, 0.58];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.38];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.84, 0.24, 0.48];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.62, 0.24, -0.74];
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
    const eye: [number, number, number] = [
      this.orbitTarget[0] + sy * cp * this.orbitDist,
      Math.max(0.08, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.03, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.10 :
      this.state.weather === 'breeze' ? 0.40 :
      this.state.weather === 'rain' ? 0.56 :
      this.state.weather === 'snow' ? 0.28 : 0.96;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0.02, 0.03, 0.05, 1.0);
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

    // 2. 100% Pure 3D ASCII Floating Surface Plants v2
    gl.disable(gl.BLEND);
    gl.useProgram(this.plantProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.plantProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.plantProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.plantProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.plantProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.plantProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.plantProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.plantProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.plantVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 3. Calm Glassy Dark Woodland-Pond Water Surface (y = 0.0)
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
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uSnow'), snow);
    gl.bindVertexArray(this.waterVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);

    // 4. Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;

    if (pMode > 1.5) {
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
