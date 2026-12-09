// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 2. Waterline Herbs
// Waterline Herbs (wet darkened silt edges & shallow puddle rims, right at the 0.0 m waterline):
//   1. Marsh Marigold (Caltha palustris — thick glossy dark-green kidney-shaped reniform leaves on stout
//      bronze-tinted stalks crowned by bright waxy buttercup-gold 5-petal cupped Spring blooms — 9573, 9574.jpg)
//   2. Water Mint (Mentha aquatica — billowing riverbank cushions of opposite paired crinkled ovate leaves
//      with purple-bronze flush on sunlit shoots & upright square stems topped with fuzzy lavender-lilac
//      pom-pom flower whorls — 9570, 9571, 9572.jpg)
//   3. Watercress (Nasturtium officinale — glistening sprawling emerald mats of compound pinnate rounded
//      succulent leaflets trailing over dark wet silt into shallow water, dotted with crisp 4-petal
//      snow-white crucifer flower clusters — 9575, 9576, 9577.jpg)
//   4. Brooklime (Veronica beccabunga — fleshy reddish-bronze creeping stems in stony shallows with
//      ultra-glossy opposite oval leaves & axillary racemes of bright cobalt-blue white-eyed flowers — 9578, 9579.jpg)
//   5. Mixed Waterline Bank (Natural 0.0 m stream-edge assemblage right on wet darkened silt & river pebbles!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), wet darkened silt/pebble bank with mossy tuft edges drawn before crisp multi-octave
//     translucent rippling stream water, dense solid overlapping leaf geometry with glossy specular sheen,
//     connected continuous fleshy/square stems & full 4-season phenology (Spring Gold -> Summer Mint -> Autumn -> Winter)!

export type WaterlineHerbView = 'all' | 'bank' | 'marigold' | 'mint' | 'cress' | 'brooklime';
export type WaterlineHerbWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type WaterlineHerbTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type WaterlineHerbCamPreset = 'hero' | 'macro' | 'water' | 'top';
export type WaterlineHerbAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface WaterlineHerbLabState {
  seed: number;
  view: WaterlineHerbView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: WaterlineHerbWeather;
  timePreset: WaterlineHerbTimePreset;
  camPreset: WaterlineHerbCamPreset;
  asciiMode: WaterlineHerbAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  clusterCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y = 0.0 is the stream waterline; y < 0.0 = wet submerged silt, pebbles & submerged stems!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = wet darkened silt/pebble bank & damp mossy rim (variant < 0.45),
//                              continuous fleshy Brooklime/Watercress/Marigold stalks & square Mint stems (>= 0.45)
//                          1 = lush glossy waterline herb foliage:
//                              variant < 0.25  -> Marsh Marigold dark glossy kidney-shaped (reniform) leaves
//                              0.25..0.50      -> Water Mint crinkled opposite ovate leaves (0.38..0.50 = purple-bronze flush!)
//                              0.50..0.75      -> Watercress succulent bright-emerald rounded pinnate leaflets
//                              >= 0.75         -> Brooklime ultra-glossy fleshy oval leaves
//                          2 = Marsh Marigold bright waxy buttercup-gold 5-petal Spring blooms:
//                              variant < 0.55  -> Waxy cupped golden petals
//                              0.55..0.80      -> Dense golden-orange stamen tufts
//                              >= 0.80         -> Glossy round green-and-gold buds
//                          3 = Water Mint fuzzy spherical pale lavender-lilac Summer pom-pom whorls:
//                              variant < 0.74  -> Fluffy lavender-lilac floret bristles
//                              >= 0.74         -> Tight green-lilac unopened bud spheres
//                          4 = Watercress & Brooklime delicate blossoms:
//                              variant < 0.48  -> Watercress crisp 4-petal snow-white crucifer clusters
//                              0.48..0.78      -> Brooklime vibrant cobalt/sky-blue 4-petal speedwell flowers
//                              >= 0.78         -> Brooklime crisp bright white eye center + buds
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const WATERLINE_HERB_STRIDE = 15;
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

export interface GeneratedWaterlineHerbCloud {
  data: Float32Array;
  pointCount: number;
  clusterCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateWaterlineHerbs(seed: number, view: WaterlineHerbView): GeneratedWaterlineHerbCloud {
  const rng = createRng(seed ^ 0x57b3c941);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let clusterCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.44 : 1.0;
  const radComp = isAll ? 1.22 : 1.0;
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
  // SHARED HELPER 0: WET DARKENED SILT MARGIN, MOSSY BANK RIM & SUBMERGED RIVER PEBBLES (9573, 9575, 9578.jpg!)
  // ===========================================================================
  const emitWetSiltRim = (
    cx: number, cz: number,
    rx: number, rz: number,
    crestY: number, subBaseY: number,
    budget: number, cobbleCount: number, withMossEdge: boolean, pSeed: number
  ) => {
    const nPts = Math.max(500, Math.round(budget * dens));
    const phase = rng() * Math.PI * 2;
    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const ang = i * golden + (rng() - 0.5) * 0.34;
      const wobble = 1.0 + 0.16 * Math.sin(ang * 2.0 + phase) + 0.10 * Math.cos(ang * 3.0 - phase);
      const wx = cx + Math.cos(ang) * rx * wobble * rf;
      const wz = cz + Math.sin(ang) * rz * wobble * rf;
      const nM = fbm3(wx * 3.2 + 1.9, 0.2, wz * 3.2 - 2.7);
      const nF = fbm3(wx * 12.0 - 3.1, 0.4, wz * 12.0 + 5.3);
      // Gently raised wet darkened silt cushion at center/back, dipping cleanly below y = 0 into shallow water!
      const bankSlope = smoothstepJS(1.0, 0.0, rf);
      const wy = mix(subBaseY, crestY, Math.pow(bankSlope, 0.72)) + (nM - 0.5) * 0.042 + (nF - 0.5) * 0.015;
      const isMossyRim = withMossEdge && wy > 0.025 && nM > 0.54;
      if (isMossyRim) {
        const sh = mix(0.65, 1.12, nF);
        pushPt(wx, wy + 0.008, wz, (nF - 0.5) * 0.25, 0.96, (nM - 0.5) * 0.25,
          0.14 * sh, 0.28 * sh, 0.045 * sh, 0, 3, rRange(0.012, 0.018), 0.0, pSeed, 0.38);
      } else {
        // Rich darkened wet riparian silt/mud right along the 0.0 m waterline! (9575, 9576.jpg!)
        const wetDark = wy < 0.045 ? 0.54 : 0.86;
        const st = mix(0.065, 0.18, nF * 0.50 + nM * 0.50) * wetDark;
        pushPt(wx, wy, wz, (nF - 0.5) * 0.28, 0.96, (nM - 0.5) * 0.28,
          st * 1.14, st * 0.88, st * 0.62, 0, 2, rRange(0.014, 0.021), 0.0, pSeed, wy < 0.0 ? 0.12 : 0.26);
      }
    }

    // Smooth wet submerged & waterline stream pebbles (9578.jpg!)
    const nCobbles = Math.max(5, Math.round(cobbleCount * sqrtDens));
    for (let c = 0; c < nCobbles; c++) {
      const ca = c * golden + rRange(-0.4, 0.4);
      const rf = mix(0.24, 0.86, rng());
      const px = cx + Math.cos(ca) * rx * rf;
      const pz = cz + Math.sin(ca) * rz * rf;
      const pyBase = mix(crestY * 0.72, -0.055, rf);
      const crx = rRange(0.038, 0.088), cry = crx * rRange(0.34, 0.54), crz = crx * rRange(0.68, 1.15);
      const colTone = mix(0.11, 0.28, rng());
      const cPts = Math.max(18, Math.round(42 * sqrtDens));
      for (let k = 0; k < cPts; k++) {
        const u = (k + rng()) / cPts;
        const phi = Math.acos(clamp(1.0 - u, 0, 1));
        const th = k * golden;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        const shade = mix(0.58, 1.08, sy);
        pushPt(px + sx * crx, pyBase + sy * cry, pz + sz * crz, sx * 0.55, Math.max(0.45, sy), sz * 0.55,
          colTone * shade * 1.05, colTone * shade * 0.96, colTone * shade * 0.84,
          0, 2, rRange(0.0095, 0.0145), 0.0, pSeed, 0.24);
      }
    }
  };

  // Continuous solid stem helper connecting origin to target with natural botanical arch
  const emitCurvedStem = (
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    archY: number, rad0: number, rad1: number,
    col0: [number, number, number], col1: [number, number, number],
    flexTop: number, pSeed: number
  ) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const segs = Math.max(8, Math.round(len * 65.0));
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const px = mix(x0, x1, t);
      const py = mix(y0, y1, t) + Math.sin(t * Math.PI) * archY;
      const pz = mix(z0, z1, t);
      pushPt(px, py, pz, 0.2, 0.94, 0.2,
        mix(col0[0], col1[0], t), mix(col0[1], col1[1], t), mix(col0[2], col1[2], t),
        0, 7, mix(rad0, rad1, t), flexTop * t * t, pSeed, 0.72);
    }
  };

  // ===========================================================================
  // SPECIES 1: MARSH MARIGOLD (CALTHA PALUSTRIS — 9573, 9574.jpg!)
  //    Thick glossy dark-green kidney-shaped (reniform) basal leaves + waxy golden 5-petal cupped Spring blooms!
  // ===========================================================================
  const emitMarigoldKidneyLeaf = (
    cx: number, cy: number, cz: number,
    outAz: number, radius: number, tiltUp: number,
    flex: number, pSeed: number
  ) => {
    const ca = Math.cos(outAz), sa = Math.sin(outAz);
    const sx = -sa, sz = ca;
    const tiltS = Math.sin(tiltUp), tiltC = Math.cos(tiltUp);
    const [nx0, ny0, nz0] = normalize3(-ca * tiltS, tiltC, -sa * tiltS);

    // Classic reniform (heart/kidney) cardioid outline with crisp basal cleft where petiole joins! (9573, 9574.jpg!)
    const rings = 5;
    for (let rIdx = 0; rIdx <= rings; rIdx++) {
      const rf = rIdx / rings;
      const nAng = rIdx === 0 ? 1 : (rIdx * 8 + 5);
      for (let j = 0; j < nAng; j++) {
        // Angle around leaf plane: 0 = forward rounded apex, +/-PI = overlapping basal heart lobes!
        const a = (nAng === 1) ? 0.0 : mix(-Math.PI * 0.86, Math.PI * 0.86, j / (nAng - 1));
        const heartEnv = 0.76 + 0.34 * Math.cos(a) - 0.14 * Math.cos(a * 2.0);
        const scallop = 1.0 + 0.045 * Math.cos(a * 12.0);
        const rr = radius * rf * heartEnv * scallop;
        const fwd = Math.cos(a) * rr + radius * 0.24 * rf;
        const lat = Math.sin(a) * rr;
        const cupY = (rf * rf) * (radius * 0.16); // Slight glossy upward dish!

        const wx = cx + ca * (fwd * tiltC) + sx * lat;
        const wy = cy + fwd * tiltS + cupY;
        const wz = cz + sa * (fwd * tiltC) + sz * lat;

        // Subtle lighter radiating veins + deep glossy forest-jade blade! (9573, 9574.jpg!)
        const isVein = (rIdx <= 2) || (Math.abs(Math.sin(a * 3.0)) < 0.16 && rIdx === 3);
        const sh = mix(0.76, 1.14, rf * 0.65 + (isVein ? 0.25 : 0.0));
        pushPt(wx, wy, wz, nx0, ny0, nz0,
          (isVein ? 0.10 : 0.045) * sh, (isVein ? 0.32 : 0.22) * sh, (isVein ? 0.05 : 0.042) * sh,
          1, rIdx === rings ? 3 : 2, mix(0.011, 0.0082, rf) * (radius / 0.046), flex, pSeed, 0.14);
      }
    }
  };

  const emitMarigoldGoldenBloom = (
    fx: number, fy: number, fz: number,
    yaw: number, scale: number, tiltX: number, tiltZ: number,
    flex: number, pSeed: number
  ) => {
    const sc = scale;
    // 5-6 broad overlapping waxy buttercup-gold cupped sepal-petals! (exact 9573, 9574.jpg!)
    const nPetals = (rng() < 0.35) ? 6 : 5;
    for (let p = 0; p < nPetals; p++) {
      const pa = yaw + (p / nPetals) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      const pLen = 0.028 * sc;
      const pMaxW = 0.024 * sc;

      for (let k = 1; k <= 5; k++) {
        const kt = k / 5.0;
        const rOut = kt * pLen;
        // Classic shallow saucer-cup upward curve of Marsh Marigold blooms (9573.jpg!)
        const cupY = Math.pow(kt, 1.45) * (0.013 * sc) + (ca * tiltX + sa * tiltZ) * rOut;
        const halfW = pMaxW * 0.5 * Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.94);
        const [nx, ny, nz] = normalize3(-ca * 0.35 + tiltX, 0.92, -sa * 0.35 + tiltZ);
        const cols = (k >= 2 && k <= 4) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.76);
          // Rich saturated golden-yellow waxy petals (slightly deeper warm chrome-gold toward center)
          pushPt(fx + ca * rOut + sx * lat, fy + cupY, fz + sa * rOut + sz * lat,
            nx, ny, nz,
            mix(0.96, 1.00, kt), mix(0.72, 0.88, kt), mix(0.01, 0.05, kt),
            2, 3, clamp(halfW * 1.15, 0.0068, 0.0115) * sc, flex, pSeed, 0.25);
        }
      }
    }

    // Lush dense tuft of warm golden-amber stamens crowding the flower center (9573, 9574.jpg!)
    for (let s = 0; s < 10; s++) {
      const a = s * golden;
      const rr = Math.sqrt((s + 0.4) / 10.0) * 0.0095 * sc;
      pushPt(fx + Math.cos(a) * rr, fy + 0.0065 * sc + (s < 3 ? 0.002 : 0.0), fz + Math.sin(a) * rr,
        Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3,
        0.92, 0.62, 0.02, 2, 8, 0.0052 * sc, flex, pSeed, 0.68);
    }
  };

  const emitMarshMarigoldClump = (
    cx: number, cz: number,
    spreadR: number, leafCount: number, bloomCount: number,
    withShoal: boolean
  ) => {
    clusterCount++;
    const pSeed = rng();
    if (withShoal) {
      emitWetSiltRim(cx, cz, spreadR * 1.35, spreadR * 1.25, 0.055, -0.16, 2800, 12, true, pSeed);
    }

    // 1. Dense Mound of Thick Glossy Kidney-Shaped Leaves on Stout Bronze-Green Hollow Petioles (9573, 9574.jpg!)
    const nLeaves = Math.max(14, Math.round(leafCount * dens));
    for (let i = 0; i < nLeaves; i++) {
      const f = (i + rng()) / nLeaves;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.42;
      const bx = cx + Math.cos(a) * spreadR * 0.36 * rf;
      const bz = cz + Math.sin(a) * spreadR * 0.36 * rf;
      const by = rRange(-0.04, 0.02);

      const reach = spreadR * mix(0.24, 1.02, rf);
      const lx = cx + Math.cos(a) * reach;
      const ly = mix(0.20, 0.055, rf * rf) + rRange(-0.025, 0.035);
      const lz = cz + Math.sin(a) * reach;

      emitCurvedStem(bx, by, bz, lx, ly, lz, 0.022, 0.0062, 0.0044,
        [0.14, 0.18, 0.07], [0.10, 0.28, 0.06], 0.16, pSeed);
      emitMarigoldKidneyLeaf(lx, ly, lz, a, rRange(0.038, 0.058), rRange(0.10, 0.42), 0.18, pSeed);
    }

    // 2. Stout Purplish-Bronze Flowering Stems rising above the glossy foliage with Golden 5-Petal Cups & Round Buds! (9573, 9574.jpg!)
    const nBlooms = Math.max(10, Math.round(bloomCount * dens));
    for (let i = 0; i < nBlooms; i++) {
      const f = (i + 0.4) / nBlooms;
      const rf = Math.sqrt(f);
      const a = i * golden * 1.3 + (rng() - 0.5) * 0.45;
      const bx = cx + Math.cos(a) * spreadR * 0.32 * rf;
      const bz = cz + Math.sin(a) * spreadR * 0.32 * rf;
      const by = rRange(-0.03, 0.02);

      const reach = spreadR * mix(0.18, 0.96, rf);
      const fx = cx + Math.cos(a) * reach;
      const fy = mix(0.34, 0.14, rf * rf) + rRange(-0.03, 0.05);
      const fz = cz + Math.sin(a) * reach;
      const fSeed = rng();

      emitCurvedStem(bx, by, bz, fx, fy, fz, 0.030, 0.0068, 0.0046,
        [0.18, 0.14, 0.08], [0.16, 0.30, 0.06], 0.28, fSeed);
      emitMarigoldGoldenBloom(fx, fy, fz, rng() * Math.PI * 2, rRange(0.88, 1.24),
        Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.32, fSeed);

      // Glossy round green-and-gold unopened Marsh Marigold bud sprouting right beside lower bloom forks! (9573, 9574.jpg!)
      if (i % 3 === 0) {
        const bdx = fx + Math.cos(a + 0.6) * 0.032;
        const bdy = fy - 0.042;
        const bdz = fz + Math.sin(a + 0.6) * 0.032;
        for (let k = 0; k < 6; k++) {
          const ba = k * golden;
          const isTop = k >= 3;
          pushPt(bdx + Math.cos(ba) * 0.006, bdy + (isTop ? 0.005 : 0.0), bdz + Math.sin(ba) * 0.006,
            Math.cos(ba) * 0.4, 0.9, Math.sin(ba) * 0.4,
            isTop ? 0.86 : 0.22, isTop ? 0.72 : 0.44, 0.05,
            2, 2, 0.0072, 0.25, fSeed, 0.88);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: WATER MINT (MENTHA AQUATICA — 9570, 9571, 9572.jpg!)
  //    Billowing riverbank mounds of opposite paired crinkled ovate leaves (with purple-bronze flush!)
  //    & square stems topped with fuzzy spherical lavender-lilac pom-pom flower heads!
  // ===========================================================================
  const emitMintOvateLeaf = (
    px: number, py: number, pz: number,
    az: number, len: number, maxW: number,
    purpleFlush: number, flex: number, pSeed: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    const steps = 6;
    for (let k = 0; k < steps; k++) {
      const kt = (k + 0.5) / steps;
      const outR = kt * len;
      const archY = Math.sin(kt * Math.PI * 0.85) * (len * 0.16) - kt * kt * (len * 0.22);
      const halfW = maxW * 0.5 * Math.sin(Math.pow(kt, 0.68) * Math.PI * 0.96);
      const cols = (k >= 1 && k <= 4) ? 3 : 1;
      for (let c = 0; c < cols; c++) {
        const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.78);
        // Crinkled Mint leaf relief: slight midrib valley + raised vein lobes (9570, 9571.jpg!)
        const crinkleY = (cols === 3 && c !== 1) ? 0.003 : 0.0;
        const isVein = (cols === 3 && c === 1);
        const shade = isVein ? 0.88 : 1.06;
        // Classic matte mint-green blending into authentic burgundy-purple flush on exposed shoots! (9571.jpg!)
        const r = mix(mix(0.11, 0.22, kt), mix(0.28, 0.36, kt), purpleFlush) * shade;
        const g = mix(mix(0.32, 0.50, kt), mix(0.18, 0.24, kt), purpleFlush) * shade;
        const b = mix(mix(0.08, 0.14, kt), mix(0.22, 0.28, kt), purpleFlush) * shade;
        const [nx, ny, nz] = normalize3(ca * 0.22 + sx * (c - 1) * 0.25, 0.94, sa * 0.22 + sz * (c - 1) * 0.25);
        pushPt(px + ca * outR + sx * lat, py + archY + crinkleY, pz + sa * outR + sz * lat,
          nx, ny, nz, r, g, b,
          1, k === steps - 1 ? 15 : 3, clamp(halfW * 1.15, 0.0062, 0.0115), flex, pSeed,
          purpleFlush > 0.45 ? 0.44 : 0.32);
      }
    }
  };

  const emitMintLavenderPomPom = (
    fx: number, fy: number, fz: number,
    rad: number, isBudOnly: boolean, flex: number, pSeed: number
  ) => {
    const nPts = isBudOnly ? 18 : 54;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.75, -0.75, 1.0));
      const th = i * golden * 1.8;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      const bristle = isBudOnly ? 1.0 : (0.76 + 0.42 * rng()); // Fuzzy protruding lavender stamens! (exact 9572.jpg!)
      const r = rad * bristle;
      if (isBudOnly) {
        pushPt(fx + sx * r, fy + sy * r * 0.95, fz + sz * r, sx, sy, sz,
          0.32, 0.50, 0.24, 3, 2, 0.0056, flex, pSeed, 0.86);
      } else {
        const isTip = bristle > 1.04;
        pushPt(fx + sx * r, fy + sy * r * 1.10, fz + sz * r, sx, sy, sz,
          isTip ? 0.84 : 0.68, isTip ? 0.76 : 0.58, isTip ? 0.94 : 0.84,
          3, isTip ? 15 : 8, isTip ? 0.0046 : 0.0068, flex, pSeed, 0.35);
      }
    }
  };

  const emitWaterMintMound = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    stemCount: number, withShoal: boolean
  ) => {
    clusterCount++;
    const pSeed = rng();
    if (withShoal) {
      emitWetSiltRim(cx, cz, spreadX * 1.24, spreadZ * 1.24, 0.075, -0.15, 3000, 10, true, pSeed);
    }

    const nStems = Math.max(18, Math.round(stemCount * dens));
    for (let i = 0; i < nStems; i++) {
      const f = (i + rng()) / nStems;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.48;
      const bx = cx + Math.cos(a) * spreadX * rf;
      const bz = cz + Math.sin(a) * spreadZ * rf;
      const by = mix(0.05, -0.02, rf * rf);

      // Billowing riverbank cushion dome: taller flowering stems at center (0.28..0.44 m), sprawling shoots dipping to waterline at rim! (9570.jpg!)
      const dome = Math.cos(rf * Math.PI * 0.46);
      const h = mix(0.09, 0.38, dome) * rRange(0.84, 1.18);
      const lean = mix(0.04, 0.14, rf);
      const tx = bx + Math.cos(a) * lean;
      const ty = by + h;
      const tz = bz + Math.sin(a) * lean;
      const sSeed = rng();

      // Characteristic purple-reddish square Mint stems on ~35% of sunlit shoots (exact 9571.jpg!)
      const purpleFlush = (rf > 0.52 && (i % 3 === 0)) ? rRange(0.55, 0.92) : rRange(0.0, 0.18);
      emitCurvedStem(bx, by, bz, tx, ty, tz, 0.014, 0.0052, 0.0038,
        purpleFlush > 0.45 ? [0.28, 0.10, 0.14] : [0.16, 0.30, 0.10],
        purpleFlush > 0.45 ? [0.34, 0.14, 0.18] : [0.20, 0.40, 0.12],
        0.26, sSeed);

      // Opposite decussate (90-degree alternating) paired crinkled ovate leaves along each Mint stem! (9570, 9571, 9572.jpg!)
      const nPairs = Math.max(3, Math.round(h * 15.0));
      const baseYaw = rng() * Math.PI * 2;
      for (let p = 0; p < nPairs; p++) {
        const pt = mix(0.24, 0.94, p / Math.max(1, nPairs - 1));
        const nx = mix(bx, tx, pt), ny = mix(by, ty, pt) + Math.sin(pt * Math.PI) * 0.014, nz = mix(bz, tz, pt);
        const pairYaw = baseYaw + p * (Math.PI * 0.5);
        const leafLen = rRange(0.034, 0.056) * mix(1.08, 0.68, pt);
        const leafW = leafLen * 0.68;
        const flex = clamp(pt * 0.28, 0.04, 0.30);
        emitMintOvateLeaf(nx, ny, nz, pairYaw, leafLen, leafW, purpleFlush * mix(0.4, 1.0, pt), flex, sSeed);
        emitMintOvateLeaf(nx, ny, nz, pairYaw + Math.PI, leafLen, leafW, purpleFlush * mix(0.4, 1.0, pt), flex, sSeed);
      }

      // Fuzzy spherical pale lavender-lilac terminal pom-pom whorl + lower axillary sub-whorl! (exact 9572.jpg!)
      if (dome > 0.35 && (i % 3 !== 2)) {
        const isBud = (i % 5 === 0);
        emitMintLavenderPomPom(tx, ty + 0.012, tz, rRange(0.017, 0.025), isBud, 0.34, sSeed);
        if (!isBud && dome > 0.62) {
          // Second stacked axillary lavender whorl slightly below apex (signature Water Mint double-tier pom-pom! 9572.jpg!)
          const mx = mix(bx, tx, 0.80), my = mix(by, ty, 0.80), mz = mix(bz, tz, 0.80);
          emitMintLavenderPomPom(mx, my, mz, rRange(0.014, 0.019), false, 0.28, sSeed);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 3: WATERCRESS (NASTURTIUM OFFICINALE — 9575, 9576, 9577.jpg!)
  //    Glistening sprawling emerald mats of compound pinnate rounded succulent leaflets + crisp 4-petal white flower clusters!
  // ===========================================================================
  const emitRoundedGlossyLeaflet = (
    cx: number, cy: number, cz: number,
    az: number, rx: number, rz: number,
    colBase: [number, number, number], colEdge: [number, number, number],
    leafVar: number, flex: number, pSeed: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    // Solid concentric rounded-oval succulent leaflet (ZERO gaps!)
    for (let rIdx = 0; rIdx <= 3; rIdx++) {
      const rf = rIdx / 3.0;
      const nA = rIdx === 0 ? 1 : (rIdx === 1 ? 6 : (rIdx === 2 ? 10 : 12));
      for (let j = 0; j < nA; j++) {
        const a = (j / nA) * Math.PI * 2;
        const fwd = (Math.cos(a) * rf + 0.45) * rx;
        const lat = Math.sin(a) * rf * rz;
        const cupY = (rf * rf) * (rx * 0.16);
        const sh = mix(0.84, 1.14, rf * 0.7 + 0.2);
        pushPt(cx + ca * fwd + sx * lat, cy + cupY, cz + sa * fwd + sz * lat,
          ca * 0.12, 0.98, sa * 0.12,
          mix(colBase[0], colEdge[0], rf) * sh,
          mix(colBase[1], colEdge[1], rf) * sh,
          mix(colBase[2], colEdge[2], rf) * sh,
          1, rIdx === 2 ? 3 : 2, clamp(rx * 0.46, 0.0054, 0.0096), flex, pSeed, leafVar);
      }
    }
  };

  const emitWatercressWhiteCluster = (fx: number, fy: number, fz: number, flex: number, pSeed: number) => {
    // 4-6 crisp snow-white 4-petal cross-shaped (Brassicaceae) blossoms + green central bud head! (exact 9577.jpg!)
    pushPt(fx, fy + 0.004, fz, 0.0, 1.0, 0.0, 0.24, 0.48, 0.10, 4, 2, 0.0058, flex, pSeed, 0.36);
    const nFl = 5;
    for (let f = 0; f < nFl; f++) {
      const fa = (f / nFl) * Math.PI * 2 + pSeed * 6.0;
      const fr = 0.011 + (f % 2) * 0.004;
      const bx = fx + Math.cos(fa) * fr, by = fy + 0.005 + (f % 2) * 0.003, bz = fz + Math.sin(fa) * fr;
      // 4 crisp white petals arranged in a tiny cross + warm yellow-olive stamen center (9577.jpg!)
      pushPt(bx, by + 0.001, bz, 0.0, 1.0, 0.0, 0.58, 0.58, 0.16, 4, 0, 0.0032, flex, pSeed, 0.30);
      for (let p = 0; p < 4; p++) {
        const pa = fa + p * (Math.PI * 0.5);
        pushPt(bx + Math.cos(pa) * 0.0048, by, bz + Math.sin(pa) * 0.0048,
          Math.cos(pa) * 0.2, 0.98, Math.sin(pa) * 0.2,
          0.98, 0.99, 0.96, 4, 3, 0.0046, flex, pSeed, 0.20);
      }
    }
  };

  const emitWatercressBed = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    runnerCount: number, withShoal: boolean
  ) => {
    clusterCount++;
    const pSeed = rng();
    if (withShoal) {
      emitWetSiltRim(cx, cz, spreadX * 1.24, spreadZ * 1.24, 0.042, -0.15, 2900, 10, false, pSeed);
    }

    const nRunners = Math.max(20, Math.round(runnerCount * dens));
    for (let i = 0; i < nRunners; i++) {
      const f = (i + rng()) / nRunners;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.46;
      const bx = cx + Math.cos(a) * spreadX * rf * 0.72;
      const bz = cz + Math.sin(a) * spreadZ * rf * 0.72;
      const by = mix(0.035, -0.015, rf);

      // Trailing succulent hollow stems spilling right out over the 0.0 m water's edge! (exact 9575, 9576.jpg!)
      const creepLen = rRange(0.14, 0.28);
      const creepAz = a + rRange(-0.55, 0.55);
      const tx = bx + Math.cos(creepAz) * creepLen;
      const ty = mix(0.14, 0.025, rf * rf) + rRange(0.0, 0.045);
      const tz = bz + Math.sin(creepAz) * creepLen;
      const sSeed = rng();

      emitCurvedStem(bx, by, bz, tx, ty, tz, 0.016, 0.0046, 0.0036,
        [0.14, 0.34, 0.07], [0.18, 0.44, 0.09], 0.16, sSeed);

      // Compound pinnate Watercress sprays: 2-3 paired rounded lateral leaflets + 1 larger glossy rounded terminal leaflet! (9575, 9577.jpg!)
      const nSprays = 3;
      for (let sp = 0; sp < nSprays; sp++) {
        const st = mix(0.32, 0.96, sp / (nSprays - 1));
        const px = mix(bx, tx, st), py = mix(by, ty, st) + Math.sin(st * Math.PI) * 0.016, pz = mix(bz, tz, st);
        const spAz = creepAz + (sp === 2 ? 0.0 : ((sp % 2 === 0 ? 1 : -1) * 0.85)) + rRange(-0.25, 0.25);
        const ca = Math.cos(spAz), sa = Math.sin(spAz);
        const flex = clamp(st * 0.18, 0.04, 0.22);

        // Paired lateral rounded leaflets
        emitRoundedGlossyLeaflet(px + ca * 0.018, py + 0.004, pz + sa * 0.018, spAz + 1.15, 0.013, 0.011,
          [0.09, 0.34, 0.05], [0.18, 0.54, 0.08], 0.62, flex, sSeed);
        emitRoundedGlossyLeaflet(px + ca * 0.018, py + 0.004, pz + sa * 0.018, spAz - 1.15, 0.013, 0.011,
          [0.09, 0.34, 0.05], [0.18, 0.54, 0.08], 0.62, flex, sSeed);
        // Large glossy vibrant-emerald terminal rounded leaflet! (9575, 9577.jpg!)
        emitRoundedGlossyLeaflet(px + ca * 0.036, py + 0.008, pz + sa * 0.036, spAz, 0.020, 0.017,
          [0.10, 0.38, 0.05], [0.22, 0.58, 0.09], 0.65, flex, sSeed);
      }

      // Crisp 4-petal snow-white Watercress flower clusters dotting upper shoot tips! (9576, 9577.jpg!)
      if (rf < 0.78 && (i % 3 === 0)) {
        emitWatercressWhiteCluster(tx, ty + 0.014, tz, 0.22, sSeed);
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: BROOKLIME (VERONICA BECCABUNGA — 9578, 9579.jpg!)
  //    Fleshy reddish-bronze creeping stems in stony shallows with ultra-glossy opposite oval leaves
  //    & axillary racemes of bright cobalt/sky-blue 4-petal white-eyed flowers!
  // ===========================================================================
  const emitBrooklimeBlueFlower = (fx: number, fy: number, fz: number, outAz: number, flex: number, pSeed: number) => {
    // Crisp bright white eye center (exact 9579.jpg!)
    pushPt(fx, fy + 0.001, fz, 0.1, 0.99, 0.1, 0.96, 0.98, 1.00, 4, 0, 0.0044, flex, pSeed, 0.86);
    // 4 vivid cobalt/sky-blue Veronica petals radiating symmetrically!
    for (let p = 0; p < 4; p++) {
      const pa = outAz + p * (Math.PI * 0.5);
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const pr = (p === 2) ? 0.0056 : 0.0072; // Authentic slightly smaller lower Veronica petal!
      pushPt(fx + ca * pr, fy, fz + sa * pr, ca * 0.22, 0.96, sa * 0.22,
        0.16, 0.36, 0.96, 4, 3, 0.0062, flex, pSeed, 0.62);
    }
  };

  const emitBrooklimePatch = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    stemCount: number, withShoal: boolean
  ) => {
    clusterCount++;
    const pSeed = rng();
    if (withShoal) {
      emitWetSiltRim(cx, cz, spreadX * 1.24, spreadZ * 1.24, 0.040, -0.15, 2900, 14, true, pSeed);
    }

    const nStems = Math.max(16, Math.round(stemCount * dens));
    for (let i = 0; i < nStems; i++) {
      const f = (i + rng()) / nStems;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const bx = cx + Math.cos(a) * spreadX * rf * 0.78;
      const bz = cz + Math.sin(a) * spreadZ * rf * 0.78;
      const by = mix(0.025, -0.025, rf);

      // Thick succulent reddish-bronze creeping-then-ascending Brooklime stems (exact 9578, 9579.jpg!)
      const h = rRange(0.11, 0.26) * mix(1.08, 0.68, rf);
      const lean = rRange(0.07, 0.16);
      const tx = bx + Math.cos(a) * lean;
      const ty = by + h;
      const tz = bz + Math.sin(a) * lean;
      const sSeed = rng();

      emitCurvedStem(bx, by, bz, tx, ty, tz, 0.018, 0.0066, 0.0046,
        [0.34, 0.16, 0.10], [0.22, 0.32, 0.10], 0.18, sSeed);

      // Opposite fleshy ultra-glossy oval-elliptic Brooklime leaves (exact 9578, 9579.jpg!)
      const nPairs = 4;
      const baseYaw = rng() * Math.PI * 2;
      for (let p = 0; p < nPairs; p++) {
        const pt = mix(0.28, 0.96, p / (nPairs - 1));
        const nx = mix(bx, tx, pt), ny = mix(by, ty, pt) + Math.sin(pt * Math.PI) * 0.018, nz = mix(bz, tz, pt);
        const pairYaw = baseYaw + p * (Math.PI * 0.5);
        const rx = rRange(0.020, 0.032) * mix(1.06, 0.76, pt);
        const rz = rx * 0.66;
        const flex = clamp(pt * 0.18, 0.04, 0.22);
        emitRoundedGlossyLeaflet(nx, ny, nz, pairYaw, rx, rz,
          [0.08, 0.30, 0.07], [0.16, 0.48, 0.11], 0.88, flex, sSeed);
        emitRoundedGlossyLeaflet(nx, ny, nz, pairYaw + Math.PI, rx, rz,
          [0.08, 0.30, 0.07], [0.16, 0.48, 0.11], 0.88, flex, sSeed);

        // Signature paired axillary flowering racemes emerging from upper leaf axils with cobalt-blue blooms & bud tips! (exact 9579.jpg!)
        if (p >= 2 && (i % 2 === 0)) {
          const racAz = pairYaw + (p === 2 ? 0.5 : -0.5);
          const racLen = rRange(0.055, 0.095);
          const rx1 = nx + Math.cos(racAz) * racLen * 0.75;
          const ry1 = ny + racLen * 0.82;
          const rz1 = nz + Math.sin(racAz) * racLen * 0.75;
          emitCurvedStem(nx, ny, nz, rx1, ry1, rz1, 0.008, 0.0032, 0.0022,
            [0.24, 0.22, 0.12], [0.16, 0.34, 0.10], 0.26, sSeed);
          // 2 open bright cobalt-blue white-eyed flowers along the mid-raceme + clustered bud spike at apex! (9579.jpg!)
          emitBrooklimeBlueFlower(mix(nx, rx1, 0.52), mix(ny, ry1, 0.52) + 0.006, mix(nz, rz1, 0.52), racAz, 0.24, sSeed);
          emitBrooklimeBlueFlower(mix(nx, rx1, 0.78), mix(ny, ry1, 0.78) + 0.006, mix(nz, rz1, 0.78), racAz + 0.8, 0.26, sSeed);
          pushPt(rx1, ry1 + 0.005, rz1, 0.1, 0.98, 0.1, 0.30, 0.38, 0.46, 4, 2, 0.0052, 0.28, sSeed, 0.90);
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 5: MIXED WATERLINE BANK (NATURAL 0.0 m STREAM-EDGE ASSEMBLAGE!)
  // ===========================================================================
  const buildMixedWaterlineBank = (cx: number, cz: number) => {
    const pSeed = rng();
    emitWetSiltRim(cx, cz - 0.06, 1.32, 1.04, 0.085, -0.18, 4200, 16, true, pSeed);
    // Back damp silty bank rim: billowing aromatic Water Mint mound
    emitWaterMintMound(cx - 0.26, cz - 0.36, 0.62, 0.48, 46, false);
    // Mossy waterline promontory: blazing golden Marsh Marigold clump right at y = 0.0 m
    emitMarshMarigoldClump(cx + 0.42, cz - 0.02, 0.48, 32, 26, false);
    // Shallow dark silt front-left: glistening trailing Watercress mat spilling into stream water
    emitWatercressBed(cx - 0.40, cz + 0.36, 0.58, 0.44, 38, false);
    // Clear stony shallow front-right: succulent glossy Brooklime with bright cobalt-blue racemes!
    emitBrooklimePatch(cx + 0.30, cz + 0.44, 0.52, 0.40, 30, false);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 HERBS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.16, centerZ = 0, radius = 1.25;
  let macroTarget: [number, number, number] = [0.34, 0.22, 0.04];

  if (view === 'bank') {
    buildMixedWaterlineBank(0, 0);
    centerX = 0; centerY = 0.16; centerZ = 0.02; radius = 1.36;
    macroTarget = [0.38, 0.22, 0.02];
  } else if (view === 'marigold') {
    emitMarshMarigoldClump(0, 0, 0.64, 52, 42, true);
    centerX = 0; centerY = 0.18; centerZ = 0; radius = 0.92;
    macroTarget = [0.06, 0.24, 0.08];
  } else if (view === 'mint') {
    emitWaterMintMound(0, 0, 0.74, 0.62, 74, true);
    centerX = 0; centerY = 0.20; centerZ = 0; radius = 1.02;
    macroTarget = [0.04, 0.30, 0.06];
  } else if (view === 'cress') {
    emitWatercressBed(0, 0, 0.76, 0.62, 62, true);
    centerX = 0; centerY = 0.10; centerZ = 0; radius = 1.02;
    macroTarget = [0.06, 0.14, 0.08];
  } else if (view === 'brooklime') {
    emitBrooklimePatch(0, 0, 0.74, 0.60, 52, true);
    centerX = 0; centerY = 0.14; centerZ = 0; radius = 0.98;
    macroTarget = [0.06, 0.20, 0.08];
  } else {
    emitMarshMarigoldClump(-1.45,  1.20, 0.52, 26, 22, true);
    emitWaterMintMound(     1.45,  1.20, 0.60, 0.50, 38, true);
    emitWatercressBed(     -1.45, -1.20, 0.62, 0.50, 36, true);
    emitBrooklimePatch(     1.45, -1.20, 0.58, 0.48, 30, true);
    centerX = 0; centerY = 0.16; centerZ = 0; radius = 2.75;
    macroTarget = [-1.40, 0.22, 1.24];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / WATERLINE_HERB_STRIDE,
    clusterCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Crisp Rippling Shallow Stream & Pure 3D ASCII Waterline Herbs!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.07, 0.06), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Crisp Clear Shallow Stream Water Surface (y = 0.0) showing darkened silt bed, pebbles & sparkling ripples! (9574, 9575, 9578.jpg!)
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

  vec2 p1 = vWorldPos.xz * vec2(5.0, 7.6) + vec2(uTime * 0.45, uTime * 0.22);
  vec2 p2 = vWorldPos.xz * vec2(12.0, 9.0) - vec2(uTime * 0.34, -uTime * 0.56);
  vec2 p3 = vWorldPos.xz * vec2(26.0, 22.0) + vec2(uTime * 0.72, -uTime * 0.48);
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);
  float meniscus = sin(r * 18.0 - uTime * 2.5) * exp(-r * 0.72) * 0.13;

  float ripAmp = 0.15 + uWind * 0.17;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp + meniscus * (vWorldPos.x / max(r, 0.2));
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp + meniscus * (vWorldPos.z / max(r, 0.2));
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.14 + 0.86 * pow(1.0 - max(dot(N, V), 0.0), 3.6), 0.0, 0.94);

  // Darkened tannin-rich shallow silt bed near waterline -> clear teal brook further out (exact 9574, 9575.jpg!)
  float bedN = noise2(vWorldPos.xz * 7.5);
  vec3 siltBed   = mix(vec3(0.052, 0.036, 0.022), vec3(0.102, 0.074, 0.044), bedN);
  vec3 deepWater = vec3(0.024, 0.072, 0.092);
  vec3 waterBody = mix(siltBed, deepWater, smoothstep(1.0, 5.8, r)) * (uSkyCol * 0.46 + uSunCol * max(L.y, 0.0) * 0.76);

  vec3 skyRefl = mix(uHorizonCol, uZenithCol, clamp(pow(max(R.y, 0.0), 0.52), 0.0, 1.0)) * 0.94;
  float sunGlint = pow(max(dot(R, L), 0.0), 92.0) * 1.90 + pow(max(dot(R, L), 0.0), 18.0) * 0.20;
  float waveSheen = smoothstep(0.60, 0.86, w2 * 0.55 + w3 * 0.45) * 0.16 * max(L.y + 0.2, 0.0);
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.78) + uSunCol * (sunGlint + waveSheen);

  float clumpRefl = exp(-r * r * 0.55) * 0.30;
  lit = mix(lit, vec3(0.026, 0.056, 0.028) * (uSkyCol * 0.6 + uSunCol * 0.3), clumpRefl);

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.45);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.56, 0.25 + w3 * 0.34, uAtlas, uGlyphCount);

  float alpha = mix(0.56, 0.95, clamp(smoothstep(0.7, 4.4, r) + fresnel * 0.42, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Waterline Herbs Shader (Waxy Glossy Specular + 4-Season Bloom Phenology!) ---
const PURE_WATERLINE_VS = `#version 300 es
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

  float spr = smoothstep(0.04, 0.20, uSeason) * (1.0 - smoothstep(0.36, 0.50, uSeason));
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON WATERLINE HERB PHENOLOGY ---
  if (kind > 0.5 && kind < 1.5) {
    // kind=1: Glossy waterline herb foliage
    albedo = mix(albedo, albedo * vec3(1.12, 1.18, 0.84), spr * 0.42);
    if (variant < 0.25) {
      // Marsh Marigold: lush glossy Spring/Summer leaves -> yellow-amber Autumn -> dies back in Winter!
      albedo = mix(albedo, vec3(0.46, 0.36, 0.08), aut * 0.78);
      float live = 1.0 - smoothstep(0.82 + pSeed * 0.05, 0.92 + pSeed * 0.04, uSeason);
      float emerge = smoothstep(0.04 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason);
      sizeScale = emerge * live;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (variant < 0.50) {
      // Water Mint: deeper burgundy-purple Autumn flush -> dies down to low winter stolons
      albedo = mix(albedo, vec3(0.34, 0.16, 0.18), aut * 0.74);
      float live = 1.0 - smoothstep(0.84 + pSeed * 0.04, 0.94, uSeason);
      float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      sizeScale = mix(0.25, 1.0, emerge * live);
      pos.y = mix(min(pos.y, 0.06), pos.y, emerge * live);
    } else {
      // Watercress & Brooklime: hardy semi-evergreen waterline mats persisting into Winter with darker olive-bronze frost tint!
      albedo = mix(albedo, albedo * vec3(1.10, 0.92, 0.74), aut * 0.45);
      albedo = mix(albedo, albedo * vec3(0.76, 0.84, 0.78), win * 0.65);
    }
  } else if (kind > 1.5 && kind < 2.5) {
    // kind=2: Marsh Marigold BRIGHT WAXY GOLD SPRING BLOOMS (peak Spring 0.08..0.46!)
    float bloomIn  = smoothstep(0.06 + pSeed * 0.05, 0.16 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.38 + pSeed * 0.06, 0.50 + pSeed * 0.05, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 2.5 && kind < 3.5) {
    // kind=3: Water Mint FUZZY LAVENDER-LILAC SUMMER POM-POM WHORLS (peak Summer..early Autumn 0.34..0.78!)
    float bloomIn  = smoothstep(0.30 + pSeed * 0.05, 0.42 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.72 + pSeed * 0.05, 0.82 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 3.5) {
    // kind=4: Watercress 4-petal white clusters (< 0.48) & Brooklime cobalt-blue white-eyed flowers (>= 0.48) — late Spring through Summer (0.18..0.76)!
    float bloomIn  = smoothstep(0.16 + pSeed * 0.05, 0.25 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.76 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  }

  // --- 2. GENTLE WATERLINE BREEZE & CURRENT BOBBING ---
  if (flex > 0.001) {
    float wave1 = sin(pos.x * 3.2 + pos.z * 2.6 - uTime * (1.8 + uWind * 3.0));
    float wave2 = cos(pos.x * 5.0 - pos.z * 4.2 - uTime * (2.6 + uWind * 3.4));
    float sway = (0.004 + uWind * 0.042) * flex * (wave1 * 0.72 + wave2 * 0.28);
    pos.x += sway;
    pos.z += sway * 0.48;
  }

  // --- 3. UNDERWATER ATTENUATION BELOW y = 0.0, RAIN & SNOW ---
  float subDepth = clamp(-pos.y * 5.0, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.42, 0.50, 0.44), subDepth * 0.68);
  albedo *= mix(1.0, (kind < 0.5 ? 0.74 : 0.92), uWet * 0.45);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.45, 0.85, N.y) * smoothstep(0.01, 0.10, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.78);

  // --- 4. GLOSSY WATERLINE SPECULAR SHEEN, WAXY MARIGOLD PETALS & BACKLIT LEAVES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isLeaf    = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isGlossy  = isLeaf * ((variant < 0.25 || variant >= 0.50) ? 1.0 : 0.22); // Marigold, Watercress & Brooklime are ultra-glossy; Mint is softer matte!
  float isGold    = (kind > 1.5 && kind < 2.5 && variant < 0.55) ? 1.0 : 0.0;
  float isMintFl  = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Crisp glossy sunlight reflection on wet Brooklime, Watercress & Marsh Marigold leaves (exact 9573, 9575, 9578.jpg!)
  float glossySpec = (isGlossy * (0.46 + uWet * 0.36) + isGold * 0.52) * pow(max(dot(N, H), 0.0), 22.0) * (1.0 - snowCoat);
  float leafSss    = isLeaf * (rim * 0.18 + backLight * 0.30) * max(L.y + 0.25, 0.0);
  float goldGlow   = isGold * (rim * 0.26 + backLight * 0.44) * max(L.y + 0.25, 0.0);
  float mintFuzzy  = isMintFl * (rim * 0.48 + backLight * 0.42) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.018, 0.030, 0.020), uSkyCol * 0.34 + vec3(0.042, 0.062, 0.040), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.90, 0.98, 0.92) * glossySpec * uSunCol
           + vec3(0.24, 0.62, 0.10) * leafSss * uSunCol
           + vec3(1.00, 0.84, 0.06) * goldGlow * uSunCol
           + vec3(0.84, 0.74, 0.98) * mintFuzzy * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind < 0.5) ? 15.5 : ((kind > 2.5) ? 11.5 : 14.0);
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

const PURE_WATERLINE_FS = `#version 300 es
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

    if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.41) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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

export class WaterlineHerbsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WaterlineHerbLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private herbProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private herbVao: WebGLVertexArrayObject;
  private herbVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedWaterlineHerbCloud;

  private orbitYaw = 0.48;
  private orbitPitch = 0.44;
  private orbitDist = 3.1;
  private orbitTarget: [number, number, number] = [0, 0.16, 0.02];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WaterlineHerbLabState = {
    seed: 20261227,
    view: 'bank',
    seasonPhase: 0.28, // Spring Gold: blazing Marsh Marigold + fresh glossy Watercress, Brooklime & lush Water Mint!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    clusterCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WaterlineHerbLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Waterline Herbs Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.herbProg = compileProgram(gl, PURE_WATERLINE_VS, PURE_WATERLINE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.herbVao = mkVao();
    this.herbVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateWaterlineHerbs(this.state.seed, this.state.view);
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
    const rng = createRng(99987);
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
    const strideBytes = WATERLINE_HERB_STRIDE * 4;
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
    this.state.clusterCount = this.cloud.clusterCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: WaterlineHerbView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWaterlineHerbs(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: WaterlineHerbView): void {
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

  public setWeather(w: WaterlineHerbWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: WaterlineHerbTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: WaterlineHerbAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: WaterlineHerbCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.48;
      this.orbitPitch = 0.44;
      this.orbitDist = r * 2.38;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.42;
      this.orbitDist = 0.64;
    } else if (preset === 'water') {
      this.orbitTarget = [cx, cy * 0.72, cz];
      this.orbitYaw = 0.58;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.92;
    } else {
      this.orbitTarget = [cx, cy * 0.5, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 2.28;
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
    let sunDir: [number, number, number] = [0.50, 0.60, 0.62];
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
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.44 :
      this.state.weather === 'rain' ? 0.58 :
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

    // 2. 100% Pure 3D ASCII Waterline Herbs + Wet Darkened Silt Rim & Submerged Pebbles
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

    // 3. Translucent Rippling Shallow Stream Water Surface (y = 0.0)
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
