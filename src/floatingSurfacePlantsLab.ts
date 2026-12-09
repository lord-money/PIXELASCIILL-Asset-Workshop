// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 3. Floating Surface Plants
// Floating Surface Plants (calm stream backwaters & deeper damp valley pools, flush on y = 0.0 water plane):
//   1. White Water Lily (Nymphaea alba — large circular notched emerald floating pads with radial palmate veins,
//      slight bronze-red juvenile rims, submerged flexible petioles & sculptural multi-tiered snow-white starry
//      blossoms with glowing golden stamen crowns)
//   2. Yellow Water Lily (Nuphar lutea / Spatterdock — broad elongated oval-heart notched floating pads with
//      crisp central midrib & globular cupped bright butter-yellow 5-sepal blossoms with green-gold stigmatic
//      discs held slightly above the water surface on stout curved stalks)
//   3. European Frogbit (Hydrocharis morsus-ranae — miniature glossy kidney-round notched lily-pad rosettes
//      linked by floating stolons, feathery dangling underwater root curtains & delicate 3-petal white flowers
//      with golden-yellow centers)
//   4. Duckweed Micro-Film (Lemna minor — fine organic swirling chartreuse-lime & emerald surface micro-film
//      of tiny paired floating fronds hugging calm edges & weaving into lacy backwater eddies)
//   5. Backwater Pool (Natural calm stream-backwater assemblage combining White & Yellow Water Lilies,
//      drifting Frogbit clusters & edge-hugging Duckweed micro-film on a dark mirror-like valley pool!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), depth-sorted against animated calm backwater plane so floating pads/blossoms/duckweed
//     sit crisp & unwashed ON the water surface (y > 0.0) while submerged petioles, feathery Frogbit roots &
//     darkened silt rims (y < 0.0) peek softly through the translucent mirror water!

export type FloatingPlantView = 'all' | 'pool' | 'whitelily' | 'yellowlily' | 'frogbit' | 'duckweed';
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

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y > 0.0 = floating flush ON water surface; y < 0.0 = underwater petioles, Frogbit roots & pool edge!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = submerged dark silt/pebble backwater rim & mossy edge (variant < 0.45),
//                              underwater lily petioles, Frogbit stolons & dangling feathery water-roots (>= 0.45)
//                          1 = floating notched emerald pads & Frogbit leaves:
//                              variant < 0.36  -> White Water Lily (Nymphaea) circular notched pads (0.28..0.36 = bronze-tinged young pads)
//                              0.36..0.70      -> Yellow Water Lily (Nuphar) oval-heart notched pads
//                              >= 0.70         -> European Frogbit (Hydrocharis) glossy miniature kidney rosettes
//                          2 = fine chartreuse-emerald Duckweed (Lemna minor) surface micro-film (variant = frond hue/edge persistence)
//                          3 = White Water Lily & Frogbit pure snow-white blossoms:
//                              variant < 0.45  -> White Water Lily multi-tier starry petals
//                              0.45..0.68      -> White Water Lily glowing golden stamen crown & buds
//                              0.68..0.88      -> Frogbit delicate 3-petal snow-white petals
//                              >= 0.88         -> Frogbit bright golden-yellow center blotch
//                          4 = Yellow Water Lily (Nuphar lutea) globular cupped golden blooms:
//                              variant < 0.58  -> Thick waxy concave bright butter-yellow sepals
//                              0.58..0.82      -> Central green-gold star-rayed stigmatic disc & stamens
//                              >= 0.82         -> Green-yellow rounded submerged-to-emergent buds
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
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
  const rng = createRng(seed ^ 0x6b2f91a5);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let padCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.38 : 1.0;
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
  // SHARED HELPER 0: SUBMERGED BACKWATER EDGE SHELF / SUNKEN TWIG & MOSSY BANK RIM
  //    (Provides authentic still-pool edge anchor for Duckweed micro-film & submerged petioles!)
  // ===========================================================================
  const emitBackwaterEdgeBank = (
    cx: number, cz: number,
    arcCenterAng: number, arcHalfSpan: number,
    innerR: number, outerR: number,
    budget: number, pSeed: number
  ) => {
    const nPts = Math.max(480, Math.round(budget * dens));
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const ang = arcCenterAng + mix(-arcHalfSpan, arcHalfSpan, u) + (rng() - 0.5) * 0.06;
      const rf = Math.pow(rng(), 0.72);
      const r = mix(innerR, outerR, rf);
      const wx = cx + Math.cos(ang) * r;
      const wz = cz + Math.sin(ang) * r;
      const nM = fbm3(wx * 3.0 + 2.1, 0.2, wz * 3.0 - 1.7);
      const nF = fbm3(wx * 11.0 - 4.2, 0.5, wz * 11.0 + 3.1);
      // Smoothly slopes from underwater silt (-0.18 m) up to low damp mossy edge (+0.075 m)
      const edgeT = smoothstepJS(0.0, 1.0, rf);
      const wy = mix(-0.18, 0.075, edgeT) + (nM - 0.5) * 0.036 + (nF - 0.5) * 0.014;
      const isMoss = (wy > 0.016 && nM > 0.44);
      if (isMoss) {
        const sh = mix(0.58, 1.08, nF);
        pushPt(wx, wy + 0.006, wz, (nF - 0.5) * 0.22, 0.97, (nM - 0.5) * 0.22,
          0.09 * sh, 0.24 * sh, 0.038 * sh, 0, 3, rRange(0.017, 0.025), 0.0, pSeed, 0.38);
      } else {
        const st = mix(0.055, 0.16, nF * 0.5 + nM * 0.5) * (wy < 0.02 ? 0.58 : 0.88);
        pushPt(wx, wy, wz, (nF - 0.5) * 0.25, 0.96, (nM - 0.5) * 0.25,
          st * 1.10, st * 0.90, st * 0.65, 0, 2, rRange(0.018, 0.027), 0.0, pSeed, wy < 0.0 ? 0.14 : 0.28);
      }
    }
  };

  // Underwater sinuous stem / petiole descending from floating pad/flower center down to pool bed!
  const emitSubmergedPetiole = (
    tx: number, ty: number, tz: number,
    bedY: number, driftX: number, driftZ: number,
    rad: number, pSeed: number
  ) => {
    const segs = 12;
    const wPh = rng() * Math.PI * 2;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const px = tx + driftX * t + Math.sin(t * 4.0 + wPh) * 0.018 * t;
      const py = mix(ty - 0.008, bedY, t);
      const pz = tz + driftZ * t + Math.cos(t * 3.5 + wPh) * 0.018 * t;
      pushPt(px, py, pz, 0.2, 0.95, 0.2,
        mix(0.16, 0.09, t), mix(0.24, 0.14, t), mix(0.08, 0.06, t),
        0, 7, rad, (1.0 - t) * 0.25, pSeed, 0.62);
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: ULTRA-HYPER-REALISTIC FLAT NOTCHED EMERALD WATER LILY PAD
  //    (Solid multi-ring disc resting flush at y = +0.010..+0.016 m with crisp V-shaped basal sinus notch,
  //     palmate radiating veins, upturned bronzed/emerald rim & subtle organic surface undulation!)
  // ===========================================================================
  const emitWaterLilyPad = (
    cx: number, cz: number,
    baseY: number, radX: number, radZ: number,
    notchAz: number, notchHalfAngle: number,
    isYellowSpecies: boolean, bronzeJuvenile: number,
    pSeed: number
  ) => {
    padCount++;
    const ca = Math.cos(notchAz), sa = Math.sin(notchAz);
    const sx = -sa, sz = ca;
    const rings = isYellowSpecies ? 8 : 8;
    const maxSpan = Math.PI - notchHalfAngle; // Clean sharp V-notch opening at angle = +/-PI (pointing toward notchAz + PI)!

    // Submerged curved petiole anchoring pad center down to the calm pool floor
    emitSubmergedPetiole(cx, baseY, cz, -0.32, Math.cos(notchAz + Math.PI) * 0.08, Math.sin(notchAz + Math.PI) * 0.08, 0.0068, pSeed);

    for (let rIdx = 0; rIdx <= rings; rIdx++) {
      const rf = rIdx / rings;
      const nAng = rIdx === 0 ? 1 : Math.max(8, Math.round((rIdx * 9 + 5) * sqrtDens));
      for (let j = 0; j < nAng; j++) {
        // Angle 0 = rounded front apex; +/-maxSpan = crisp V-notch edges!
        const a = (nAng === 1) ? 0.0 : mix(-maxSpan, maxSpan, j / (nAng - 1));
        const sinA = Math.sin(a), cosA = Math.cos(a);

        // Nymphaea alba (White) is nearly circular; Nuphar lutea (Yellow) is slightly elongated oval-heart!
        const heartSwell = isYellowSpecies
          ? (1.0 + 0.14 * cosA - 0.05 * Math.cos(a * 2.0))
          : (1.0 + 0.04 * cosA + 0.025 * Math.sin(a * 5.0 + pSeed * 12.0));
        // Slight organic edge wave & subtle tiny natural rim curl (just 2-6 mm above the flat water plane!)
        const edgeRimLift = smoothstepJS(0.84, 1.0, rf) * (0.0045 + 0.003 * Math.sin(a * 4.0 + pSeed * 9.0));
        const notchFade = smoothstepJS(0.0, 0.14, maxSpan - Math.abs(a));
        const rr = rf * heartSwell * mix(0.95, 1.0, notchFade);

        const lx = cosA * rr * radX;
        const lz = sinA * rr * radZ;
        const wx = cx + ca * lx + sx * lz;
        const wz = cz + sa * lx + sz * lz;
        const wy = baseY + edgeRimLift;

        // Crisp palmate radiating venation (White Lily) or prominent central midrib + lateral ribs (Yellow Lily)!
        const isMidrib = (Math.abs(a) < 0.09 && rIdx <= 6);
        const isRadialVein = (rIdx <= 6) && (Math.abs(Math.sin(a * 7.0)) < 0.11);
        const isVein = isYellowSpecies ? (isMidrib || (isRadialVein && rIdx <= 5)) : (isRadialVein || rIdx <= 1);
        const isOuterRim = (rIdx === rings);

        const nTex = fbm3(wx * 14.0 + 1.3, 0.1, wz * 14.0 - 2.1);
        const sh = mix(0.80, 1.14, nTex * 0.55 + rf * 0.35 + (isVein ? 0.16 : 0.0));

        // Authentic emerald-jade surface with warm bronzed-burgundy flush on young White Lily pads & outer edges!
        const rimBronze = isOuterRim ? (isYellowSpecies ? 0.18 : 0.42) : (bronzeJuvenile * (0.45 + 0.55 * rf));
        const baseR = isYellowSpecies ? mix(0.055, 0.11, rf) : mix(0.032, 0.075, rf);
        const baseG = isYellowSpecies ? mix(0.28, 0.44, rf) : mix(0.24, 0.38, rf);
        const baseB = isYellowSpecies ? mix(0.042, 0.068, rf) : mix(0.055, 0.088, rf);

        const veinR = isVein ? 0.13 : baseR;
        const veinG = isVein ? 0.44 : baseG;
        const veinB = isVein ? 0.075 : baseB;

        const r = mix(veinR, 0.28, rimBronze) * sh;
        const g = mix(veinG, 0.18, rimBronze) * sh;
        const b = mix(veinB, 0.09, rimBronze) * sh;

        const rimTilt = isOuterRim ? 0.24 : 0.04;
        const [nx, ny, nz] = normalize3(-(ca * cosA + sx * sinA) * rimTilt, 1.0, -(sa * cosA + sz * sinA) * rimTilt);
        const ptSz = clamp((radX / rings) * mix(1.05, 0.92, rf), 0.0085, 0.021);
        const padVar = isYellowSpecies ? 0.52 : (bronzeJuvenile > 0.35 ? 0.32 : 0.18);

        pushPt(wx, wy, wz, nx, ny, nz, r, g, b,
          1, isOuterRim ? 3 : 2, ptSz, 0.42, pSeed, padVar);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: WHITE WATER LILY BLOSSOM (NYMPHAEA ALBA)
  //    Multi-tiered lotus-like starry pure snow-white petals opening around a glowing golden stamen crown!
  // ===========================================================================
  const emitWhiteWaterLilyBloom = (
    fx: number, fy: number, fz: number,
    yaw: number, scale: number, isUnopenedBud: boolean, pSeed: number
  ) => {
    emitSubmergedPetiole(fx, fy, fz, -0.34, rRange(-0.04, 0.04), rRange(-0.04, 0.04), 0.0072, pSeed);

    if (isUnopenedBud) {
      // Pointed conical glossy green sepal cup with peeking snow-white tip floating flush on water
      for (let k = 0; k < 5; k++) {
        const kt = k / 4.0;
        const rad = Math.sin(kt * Math.PI * 0.88) * 0.022 * scale;
        const nA = k === 4 ? 1 : 8;
        for (let j = 0; j < nA; j++) {
          const a = (j / nA) * Math.PI * 2 + yaw;
          const isWhiteTip = kt > 0.52;
          pushPt(fx + Math.cos(a) * rad, fy + kt * 0.056 * scale, fz + Math.sin(a) * rad,
            Math.cos(a) * 0.65, 0.72, Math.sin(a) * 0.65,
            isWhiteTip ? 0.96 : 0.12, isWhiteTip ? 0.97 : 0.32, isWhiteTip ? 0.94 : 0.08,
            3, isWhiteTip ? 3 : 2, 0.0095 * scale, 0.48, pSeed, isWhiteTip ? 0.25 : 0.64);
        }
      }
      return;
    }

    // 4 outer olive-green supporting sepals resting on the water surface beneath the white petals
    for (let s = 0; s < 4; s++) {
      const sa = yaw + (s / 4.0) * Math.PI * 2;
      const ca = Math.cos(sa), ss = Math.sin(sa);
      for (let k = 1; k <= 4; k++) {
        const kt = k / 4.0;
        pushPt(fx + ca * (kt * 0.068 * scale), fy + 0.004 + kt * 0.008 * scale, fz + ss * (kt * 0.068 * scale),
          ca * 0.2, 0.98, ss * 0.2, 0.11, 0.30, 0.07, 1, 3, 0.011 * scale, 0.44, pSeed, 0.16);
      }
    }

    // 3 concentric tiers of pointed starry snow-white petals (outer flat-open -> mid cupped -> inner upright!)
    const tiers = [
      { count: 10, len: 0.074 * scale, maxW: 0.022 * scale, lift: 0.020 * scale, yawOff: 0.0 },
      { count: 9,  len: 0.060 * scale, maxW: 0.019 * scale, lift: 0.036 * scale, yawOff: 0.34 },
      { count: 8,  len: 0.044 * scale, maxW: 0.015 * scale, lift: 0.046 * scale, yawOff: 0.68 },
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let p = 0; p < tr.count; p++) {
        const pa = yaw + tr.yawOff + (p / tr.count) * Math.PI * 2;
        const ca = Math.cos(pa), sa = Math.sin(pa);
        const sx = -sa, sz = ca;
        for (let k = 1; k <= 5; k++) {
          const kt = k / 5.0;
          const rOut = (0.010 + kt * tr.len);
          // Graceful upward spoon-petal curve
          const py = fy + 0.008 + Math.pow(kt, 1.35) * tr.lift;
          const halfW = tr.maxW * 0.5 * Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.96);
          const cols = (k >= 2 && k <= 4) ? 3 : 1;
          const [nx, ny, nz] = normalize3(-ca * (0.28 + ti * 0.18), 0.92, -sa * (0.28 + ti * 0.18));
          for (let c = 0; c < cols; c++) {
            const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.76);
            // Warm creamy-ivory glow near inner throat -> luminous pure snow-white pointed tips!
            const r = mix(0.98, 1.00, kt);
            const g = mix(0.96, 1.00, kt);
            const b = mix(0.86, 0.98, kt);
            pushPt(fx + ca * rOut + sx * lat, py, fz + sa * rOut + sz * lat,
              nx, ny, nz, r, g, b,
              3, k === 5 ? 15 : 3, clamp(halfW * 1.18, 0.0068, 0.0115), 0.48, pSeed, 0.22);
          }
        }
      }
    }

    // Blazing dense golden-amber stamen crown glowing at the center of the snow-white lotus cup!
    for (let s = 0; s < 26; s++) {
      const a = s * golden;
      const rf = Math.sqrt((s + 0.3) / 26.0);
      const rr = rf * 0.022 * scale;
      const sy = fy + 0.018 + (1.0 - rf * 0.45) * 0.018 * scale;
      pushPt(fx + Math.cos(a) * rr, sy, fz + Math.sin(a) * rr,
        Math.cos(a) * 0.35, 0.93, Math.sin(a) * 0.35,
        1.00, mix(0.68, 0.86, rf), mix(0.02, 0.08, rf),
        3, 8, 0.0062 * scale, 0.50, pSeed, 0.56);
    }
  };

  const emitWhiteWaterLilyColony = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    nPads: number, nBlooms: number
  ) => {
    const pSeed = rng();
    const placed: Array<{ x: number; z: number; r: number }> = [];
    const targetPads = Math.max(5, Math.round(nPads * dens));

    for (let i = 0; i < targetPads; i++) {
      const rf = Math.sqrt((i + 0.4) / targetPads);
      const a = i * golden + rRange(-0.32, 0.32);
      const rad = rRange(0.11, 0.175); // 22-35 cm iconic floating Nymphaea pads!
      let px = cx + Math.cos(a) * spreadX * rf;
      let pz = cz + Math.sin(a) * spreadZ * rf;
      // Gently nudge pads apart so they form natural puzzle-like floating rafts with slight organic overlaps!
      for (const prev of placed) {
        const dx = px - prev.x, dz = pz - prev.z;
        const d = Math.hypot(dx, dz) || 0.01;
        const minD = (rad + prev.r) * 0.86;
        if (d < minD) {
          const push = (minD - d) * 0.65;
          px += (dx / d) * push;
          pz += (dz / d) * push;
        }
      }
      placed.push({ x: px, z: pz, r: rad });
      const notchAz = rng() * Math.PI * 2;
      const isYoungBronze = (i % 4 === 3) ? rRange(0.45, 0.82) : rRange(0.0, 0.16);
      // Slight vertical layering (+0.009..+0.015 m) so overlapping pad rims cleanly stack without z-fighting!
      const padY = 0.010 + (i % 5) * 0.0014;
      emitWaterLilyPad(px, pz, padY, rad, rad * rRange(0.92, 1.04), notchAz, 0.16, false, isYoungBronze, rng());
    }

    // Place starry snow-white Nymphaea blooms & buds nestled gracefully in open pockets between pads!
    const targetBlooms = Math.max(2, Math.round(nBlooms * sqrtDens));
    for (let b = 0; b < targetBlooms; b++) {
      const ba = b * golden * 1.4 + 0.4;
      const rf = mix(0.10, 0.72, (b + 0.3) / targetBlooms);
      const fx = cx + Math.cos(ba) * spreadX * rf;
      const fz = cz + Math.sin(ba) * spreadZ * rf;
      const isBud = (b === targetBlooms - 1 && targetBlooms >= 3);
      emitWhiteWaterLilyBloom(fx, 0.016, fz, rng() * Math.PI * 2, rRange(0.92, 1.18), isBud, rng());
    }
  };

  // ===========================================================================
  // SPECIES 2: YELLOW WATER LILY / SPATTERDOCK (NUPHAR LUTEA)
  //    Broad oval-heart emerald floating pads + globular cupped bright butter-yellow 5-sepal blooms on stout stalks!
  // ===========================================================================
  const emitYellowWaterLilyBloom = (
    fx: number, topY: number, fz: number,
    yaw: number, scale: number, pSeed: number
  ) => {
    // Stout upright-curved emerald flower stalk lifting the yellow cup 0.04..0.11 m above the water plane!
    const bx = fx + Math.cos(yaw) * 0.03;
    const bz = fz + Math.sin(yaw) * 0.03;
    const segs = 14;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const sy = mix(-0.28, topY, t);
      const sx = mix(bx, fx, t * t);
      const sz = mix(bz, fz, t * t);
      pushPt(sx, sy, sz, 0.2, 0.94, 0.2, 0.12, 0.34, 0.07, 0, 7, mix(0.0085, 0.0068, t), t * 0.45, pSeed, 0.65);
    }

    // 5 thick concave globular butter-yellow cupped sepals forming the iconic "brandy-bottle" chalice!
    const cupR = 0.034 * scale;
    const cupH = 0.036 * scale;
    for (let p = 0; p < 5; p++) {
      const pa = yaw + (p / 5.0) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 0; k <= 5; k++) {
        const kt = k / 5.0;
        // Deep inward-cupping bowl profile (bulges out at kt=0.55, curves gently inward at rim!)
        const rOut = Math.sin(kt * Math.PI * 0.78) * cupR + 0.006 * scale;
        const py = topY + Math.pow(kt, 0.85) * cupH;
        const halfW = 0.022 * scale * Math.sin(Math.pow(kt, 0.65) * Math.PI * 0.94);
        const cols = (k >= 1 && k <= 4) ? 3 : 1;
        const [nx, ny, nz] = normalize3(ca * 0.62, 0.78, sa * 0.62);
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.72);
          // Olive-greenish outer base transitioning into rich saturated waxy butter-yellow cup!
          const r = mix(0.54, 1.00, smoothstepJS(0.0, 0.38, kt));
          const g = mix(0.58, 0.86, smoothstepJS(0.0, 0.38, kt));
          const b = mix(0.06, 0.03, kt);
          pushPt(fx + ca * rOut + sx * lat, py, fz + sa * rOut + sz * lat,
            nx, ny, nz, r, g, b,
            4, 3, clamp(halfW * 1.15, 0.0075, 0.0125), 0.50, pSeed, 0.28);
        }
      }
    }

    // Iconic central green-gold flat star-rayed stigmatic disc surrounded by dense golden stamens!
    for (let s = 0; s < 18; s++) {
      const a = s * golden;
      const rf = Math.sqrt((s + 0.3) / 18.0);
      const rr = rf * 0.018 * scale;
      const isDisc = rf < 0.56;
      pushPt(fx + Math.cos(a) * rr, topY + cupH * 0.78 + (isDisc ? 0.004 : 0.0), fz + Math.sin(a) * rr,
        0.1, 0.99, 0.1,
        isDisc ? 0.56 : 0.98, isDisc ? 0.68 : 0.74, isDisc ? 0.08 : 0.02,
        4, isDisc ? 2 : 8, 0.0064 * scale, 0.50, pSeed, 0.70);
    }
  };

  const emitYellowWaterLilyColony = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    nPads: number, nBlooms: number
  ) => {
    const pSeed = rng();
    const placed: Array<{ x: number; z: number; r: number }> = [];
    const targetPads = Math.max(5, Math.round(nPads * dens));

    for (let i = 0; i < targetPads; i++) {
      const rf = Math.sqrt((i + 0.4) / targetPads);
      const a = i * golden + rRange(-0.34, 0.34);
      const radL = rRange(0.125, 0.19);
      const radW = radL * rRange(0.76, 0.88);
      let px = cx + Math.cos(a) * spreadX * rf;
      let pz = cz + Math.sin(a) * spreadZ * rf;
      for (const prev of placed) {
        const dx = px - prev.x, dz = pz - prev.z;
        const d = Math.hypot(dx, dz) || 0.01;
        const minD = (radW + prev.r) * 0.88;
        if (d < minD) {
          const push = (minD - d) * 0.65;
          px += (dx / d) * push;
          pz += (dz / d) * push;
        }
      }
      placed.push({ x: px, z: pz, r: radW });
      const padY = 0.011 + (i % 5) * 0.0014;
      emitWaterLilyPad(px, pz, padY, radL, radW, rng() * Math.PI * 2, 0.24, true, 0.08, rng());
    }

    const targetBlooms = Math.max(3, Math.round(nBlooms * sqrtDens));
    for (let b = 0; b < targetBlooms; b++) {
      const ba = b * golden * 1.3 + 0.6;
      const rf = mix(0.12, 0.76, (b + 0.3) / targetBlooms);
      const fx = cx + Math.cos(ba) * spreadX * rf;
      const fz = cz + Math.sin(ba) * spreadZ * rf;
      emitYellowWaterLilyBloom(fx, rRange(0.055, 0.115), fz, rng() * Math.PI * 2, rRange(0.95, 1.24), rng());
    }
  };

  // ===========================================================================
  // SPECIES 3: EUROPEAN FROGBIT (HYDROCHARIS MORSUS-RANAE)
  //    Miniature glossy notched kidney-pad rosettes linked by floating stolons, feathery dangling
  //    underwater root curtains & delicate 3-petal snow-white flowers with bright golden centers!
  // ===========================================================================
  const emitFrogbitMiniLeaf = (
    cx: number, cy: number, cz: number,
    notchAz: number, rad: number, pSeed: number
  ) => {
    padCount++;
    const ca = Math.cos(notchAz), sa = Math.sin(notchAz);
    const sx = -sa, sz = ca;
    const maxSpan = Math.PI - 0.28;
    for (let rIdx = 0; rIdx <= 3; rIdx++) {
      const rf = rIdx / 3.0;
      const nA = rIdx === 0 ? 1 : (rIdx * 6 + 4);
      for (let j = 0; j < nA; j++) {
        const a = nA === 1 ? 0.0 : mix(-maxSpan, maxSpan, j / (nA - 1));
        const rr = rad * rf * (0.94 + 0.12 * Math.cos(a));
        const lx = Math.cos(a) * rr, lz = Math.sin(a) * rr;
        const sh = mix(0.84, 1.16, rf * 0.75 + 0.15);
        pushPt(cx + ca * lx + sx * lz, cy + (rf * rf) * 0.0025, cz + sa * lx + sz * lz,
          0.06, 0.99, 0.06,
          0.07 * sh, 0.36 * sh, 0.065 * sh,
          1, rIdx === 3 ? 3 : 2, clamp(rad * 0.36, 0.0062, 0.0105), 0.56, pSeed, 0.85);
      }
    }
  };

  const emitFrogbitWhiteFlower = (fx: number, fy: number, fz: number, yaw: number, pSeed: number) => {
    // Slender green pedicel holding the delicate 3-petal blossom 2-4 cm above the water surface
    for (let k = 0; k < 5; k++) {
      const kt = k / 4.0;
      pushPt(fx, mix(0.010, fy, kt), fz, 0.1, 0.99, 0.1, 0.14, 0.38, 0.08, 0, 7, 0.0036, 0.58, pSeed, 0.72);
    }
    // Bright golden-yellow center blotch & stamens
    pushPt(fx, fy + 0.002, fz, 0.0, 1.0, 0.0, 1.00, 0.82, 0.04, 3, 8, 0.0072, 0.60, pSeed, 0.94);
    // 3 broad delicate papery snow-white petals!
    for (let p = 0; p < 3; p++) {
      const pa = yaw + (p / 3.0) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 1; k <= 3; k++) {
        const kt = k / 3.0;
        const rOut = 0.005 + kt * 0.019;
        const halfW = 0.014 * Math.sin(kt * Math.PI * 0.88);
        const cols = (k === 2) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.75);
          pushPt(fx + ca * rOut + sx * lat, fy + kt * 0.004, fz + sa * rOut + sz * lat,
            ca * 0.15, 0.98, sa * 0.15,
            0.98, 0.99, 0.97, 3, 3, 0.0068, 0.60, pSeed, 0.78);
        }
      }
    }
  };

  const emitFrogbitDriftCluster = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    rosetteCount: number
  ) => {
    const nRos = Math.max(6, Math.round(rosetteCount * dens));
    const centers: Array<[number, number]> = [];

    for (let r = 0; r < nRos; r++) {
      const rf = Math.sqrt((r + 0.35) / nRos);
      const a = r * golden + rRange(-0.42, 0.42);
      const rx = cx + Math.cos(a) * spreadX * rf;
      const rz = cz + Math.sin(a) * spreadZ * rf;
      centers.push([rx, rz]);
      const rSeed = rng();

      // 4-6 miniature glossy kidney-round leaves fanning from each Frogbit rosette!
      const nLeaves = Math.floor(rRange(4, 7));
      const baseYaw = rng() * Math.PI * 2;
      for (let l = 0; l < nLeaves; l++) {
        const la = baseYaw + (l / nLeaves) * Math.PI * 2 + rRange(-0.22, 0.22);
        const lRad = rRange(0.022, 0.036);
        const off = lRad * rRange(0.95, 1.35);
        emitFrogbitMiniLeaf(rx + Math.cos(la) * off, 0.010 + (l % 3) * 0.0012, rz + Math.sin(la) * off, la, lRad, rSeed);
      }

      // Feathery dangling submerged water-roots hanging beneath each Frogbit rosette (visible through clear water!)
      for (let rt = 0; rt < 3; rt++) {
        const rta = rt * 2.1 + rSeed * 6.0;
        const rLen = rRange(0.11, 0.22);
        for (let k = 1; k <= 7; k++) {
          const kt = k / 7.0;
          pushPt(rx + Math.cos(rta) * (0.015 * kt), -0.012 - kt * rLen, rz + Math.sin(rta) * (0.015 * kt),
            0.2, 0.9, 0.2, 0.48, 0.52, 0.38, 0, 14, mix(0.0046, 0.0028, kt), (1.0 - kt) * 0.55, rSeed, 0.75);
        }
      }

      // Delicate 3-petal snow-white golden-centered Frogbit blossom on ~40% of rosettes
      if (r % 5 < 2) {
        emitFrogbitWhiteFlower(rx, rRange(0.026, 0.044), rz, rng() * Math.PI * 2, rSeed);
      }
    }

    // Slender submerged-to-surface stolon runners linking neighboring Frogbit rosettes!
    for (let i = 1; i < centers.length; i++) {
      const [x0, z0] = centers[i - 1];
      const [x1, z1] = centers[i];
      if (Math.hypot(x1 - x0, z1 - z0) > 0.38) continue;
      for (let k = 1; k < 7; k++) {
        const kt = k / 7.0;
        pushPt(mix(x0, x1, kt), -0.006, mix(z0, z1, kt), 0.0, 1.0, 0.0,
          0.18, 0.36, 0.12, 0, 7, 0.0042, 0.50, rng(), 0.72);
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: DUCKWEED MICRO-FILM (LEMNA MINOR)
  //    Fine organic swirling bright-chartreuse & emerald floating frond film hugging still edges & backwater eddies!
  // ===========================================================================
  const emitDuckweedMicroFilm = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    frondClusterCount: number, edgeBias: boolean
  ) => {
    const nClusters = Math.max(260, Math.round(frondClusterCount * dens));
    const phase = rng() * Math.PI * 2;
    let emitted = 0;

    for (let attempt = 0; attempt < nClusters * 4 && emitted < nClusters; attempt++) {
      const a = attempt * golden + (rng() - 0.5) * 0.55;
      const rf = edgeBias ? mix(0.32, 1.04, Math.pow(rng(), 0.62)) : Math.sqrt(rng());
      const wx = cx + Math.cos(a) * spreadX * rf;
      const wz = cz + Math.sin(a) * spreadZ * rf;

      // Swirling organic fluid-drift noise creates authentic lacy backwater eddies & open dark-water windows!
      const swirlX = wx * 2.6 + Math.sin(wz * 2.2 + phase) * 0.65;
      const swirlZ = wz * 2.6 + Math.cos(wx * 2.1 - phase) * 0.65;
      const filmN = fbm3(swirlX, 0.2, swirlZ);
      const edgeHug = edgeBias ? smoothstepJS(0.35, 0.92, rf) * 0.26 : 0.0;
      if (filmN + edgeHug < 0.44) continue;

      emitted++;
      const hue = rng();
      const denseCore = smoothstepJS(0.46, 0.78, filmN + edgeHug);
      // 2-3 tiny paired oval bright chartreuse-lime & vibrant green Lemna fronds per micro-cluster!
      const nFronds = denseCore > 0.45 ? 3 : 2;
      const pSeed = rng();
      for (let f = 0; f < nFronds; f++) {
        const fa = hue * Math.PI * 2 + f * 2.1;
        const off = f === 0 ? 0.0 : rRange(0.0045, 0.0095);
        const sh = mix(0.76, 1.18, hue * 0.6 + denseCore * 0.4);
        // Signature bright fresh lime-chartreuse & yellow-green Duckweed micro-film tint!
        const r = mix(0.18, 0.38, hue) * sh;
        const g = mix(0.46, 0.72, hue) * sh;
        const b = mix(0.05, 0.11, hue) * sh;
        pushPt(wx + Math.cos(fa) * off, 0.0085, wz + Math.sin(fa) * off,
          0.04, 0.998, 0.04, r, g, b,
          2, (f === 0) ? 2 : 3, rRange(0.0052, 0.0096), 0.72, pSeed, clamp(denseCore * 0.6 + hue * 0.4, 0.0, 1.0));
      }
    }
  };

  // ===========================================================================
  // VIEW 5: CALM BACKWATER POOL (COMPLETE ECOLOGICAL SURFACE ASSEMBLAGE!)
  // ===========================================================================
  const buildCalmBackwaterPool = (cx: number, cz: number) => {
    const pSeed = rng();
    // Low damp mossy/silty backwater rim hugging the rear crescent (-PI*0.85 .. -PI*0.15)
    emitBackwaterEdgeBank(cx, cz, -Math.PI * 0.55, 1.15, 0.78, 1.32, 2200, pSeed);
    // Fine bright chartreuse Duckweed micro-film hugging the still mossy rear edge & drifting into quiet pockets!
    emitDuckweedMicroFilm(cx - 0.10, cz - 0.36, 1.18, 0.76, 1250, true);
    // Hero White Water Lily colony floating across left-center calm water
    emitWhiteWaterLilyColony(cx - 0.38, cz + 0.16, 0.56, 0.46, 9, 4);
    // Hero Yellow Water Lily (Spatterdock) colony floating across right-center calm water
    emitYellowWaterLilyColony(cx + 0.44, cz + 0.06, 0.52, 0.44, 8, 4);
    // Drifting miniature Frogbit rosette clusters linking the shallow front-center pocket!
    emitFrogbitDriftCluster(cx + 0.04, cz + 0.56, 0.46, 0.34, 14);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 FLOATERS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.04, centerZ = 0, radius = 1.38;
  let macroTarget: [number, number, number] = [-0.30, 0.05, 0.18];

  if (view === 'pool') {
    buildCalmBackwaterPool(0, 0);
    centerX = 0; centerY = 0.04; centerZ = 0.04; radius = 1.46;
    macroTarget = [-0.30, 0.06, 0.18];
  } else if (view === 'whitelily') {
    emitWhiteWaterLilyColony(0, 0, 0.74, 0.64, 15, 6);
    emitDuckweedMicroFilm(0, 0, 0.88, 0.78, 320, true);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 1.06;
    macroTarget = [0.06, 0.05, 0.08];
  } else if (view === 'yellowlily') {
    emitYellowWaterLilyColony(0, 0, 0.74, 0.64, 14, 7);
    emitDuckweedMicroFilm(0, 0, 0.88, 0.78, 300, true);
    centerX = 0; centerY = 0.06; centerZ = 0; radius = 1.06;
    macroTarget = [0.06, 0.08, 0.06];
  } else if (view === 'frogbit') {
    emitFrogbitDriftCluster(0, 0, 0.68, 0.56, 26);
    emitDuckweedMicroFilm(0, 0, 0.82, 0.68, 340, true);
    centerX = 0; centerY = 0.03; centerZ = 0; radius = 0.96;
    macroTarget = [0.05, 0.04, 0.06];
  } else if (view === 'duckweed') {
    emitBackwaterEdgeBank(0, 0, -Math.PI * 0.55, 1.35, 0.66, 1.18, 2200, rng());
    emitDuckweedMicroFilm(0, 0, 1.06, 0.92, 3400, false);
    emitFrogbitDriftCluster(0.18, 0.22, 0.34, 0.28, 7);
    centerX = 0; centerY = 0.02; centerZ = 0; radius = 1.24;
    macroTarget = [0.10, 0.03, 0.10];
  } else {
    emitWhiteWaterLilyColony(-1.38,  1.12, 0.58, 0.48, 10, 4);
    emitYellowWaterLilyColony( 1.38,  1.12, 0.58, 0.48, 10, 5);
    emitFrogbitDriftCluster(  -1.38, -1.12, 0.56, 0.46, 18);
    emitBackwaterEdgeBank(     1.38, -1.12, -Math.PI * 0.5, 1.15, 0.48, 0.88, 1200, rng());
    emitDuckweedMicroFilm(     1.38, -1.12, 0.76, 0.64, 1800, false);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 2.68;
    macroTarget = [-1.32, 0.05, 1.16];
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
// Shaders — Pixel-ASCII Riparian Sky, Calm Mirror Backwater Pool & Floating Surface Plants!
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
    sky = mix(uHorizonCol, vec3(0.02, 0.05, 0.05), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Calm Mirror-Like Stream Backwater / Valley Pool Plane (y = 0.0)
// Rich dark tannin-emerald depth makes emerald pads, chartreuse Duckweed & snow-white/gold blooms pop!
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

  // Calm glassy backwater micro-ripples (much calmer than fast stream — authentic lily-pond tranquility!)
  vec2 p1 = vWorldPos.xz * vec2(3.6, 4.8) + vec2(uTime * 0.18, uTime * 0.08);
  vec2 p2 = vWorldPos.xz * vec2(8.8, 7.2) - vec2(uTime * 0.14, -uTime * 0.22);
  vec2 p3 = vWorldPos.xz * vec2(19.0, 17.0) + vec2(uTime * 0.34, -uTime * 0.24);
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.06 + uWind * 0.14;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.10 + 0.90 * pow(1.0 - max(dot(N, V), 0.0), 3.8), 0.0, 0.92);

  // Deep calm woodland pool: dark olive-teal & shaded tannin depth so floating emerald pads & bright blooms glow!
  float bedN = noise2(vWorldPos.xz * 4.5);
  vec3 poolDepth = mix(vec3(0.014, 0.036, 0.032), vec3(0.034, 0.064, 0.056), bedN);
  vec3 waterBody = poolDepth * (uSkyCol * 0.44 + uSunCol * max(L.y, 0.0) * 0.68);

  vec3 skyRefl = mix(uHorizonCol, uZenithCol, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0)) * 0.88;
  float sunGlint = pow(max(dot(R, L), 0.0), 110.0) * 1.65 + pow(max(dot(R, L), 0.0), 22.0) * 0.14;
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.72) + uSunCol * sunGlint;

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.28, 0.74, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.55);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.22 + w3 * 0.28, uAtlas, uGlyphCount);

  // Translucent over submerged petioles & dangling Frogbit roots while depth-tested behind floating y > 0.0 pads!
  float alpha = mix(0.68, 0.96, clamp(smoothstep(0.9, 4.8, r) + fresnel * 0.36, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Floating Surface Plants Shader ---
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

  float spr = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  float aut = smoothstep(0.60 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON AQUATIC FLOATING PHENOLOGY ---
  if (kind < 0.5) {
    // kind=0: Submerged edge bank (< 0.45) persists; petioles & Frogbit roots (>= 0.45) die back into winter rhizomes/turions
    if (variant >= 0.45) {
      float live = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.82, 0.92, uSeason));
      sizeScale = live;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (kind < 1.5) {
    // kind=1: Water Lily Pads & Frogbit rosettes
    float emerge = smoothstep(0.08 + pSeed * 0.05, 0.22 + pSeed * 0.05, uSeason);
    float sink   = 1.0 - smoothstep(0.80 + pSeed * 0.05, 0.91 + pSeed * 0.04, uSeason);
    sizeScale = emerge * sink;
    if (sizeScale < 0.08) vDiscard = 1.0;
    // Spring: young unfurling lily pads carry warm bronzed-copper edges!
    albedo = mix(albedo, albedo * vec3(1.38, 0.96, 0.76), spr * 0.55);
    // Autumn: mottled golden-amber & russet-crimson cooling lily pads!
    vec3 autPad = mix(vec3(0.46, 0.34, 0.06), vec3(0.38, 0.14, 0.06), pSeed);
    albedo = mix(albedo, autPad, aut * 0.82);
  } else if (kind < 2.5) {
    // kind=2: Fine bright-chartreuse Duckweed micro-film (expands lushly in Summer, thins to hardy olive winter edge-skim!)
    float bloomFilm = smoothstep(0.10, 0.28, uSeason) * (1.0 - smoothstep(0.82, 0.94, uSeason));
    // Keep ~35% hardy edge-hugging overwintering fronds in Winter
    if (win > 0.25 && variant < 0.65) {
      sizeScale = mix(1.0, 0.0, smoothstep(0.25, 0.75, win));
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      sizeScale = mix(0.68, 1.08, bloomFilm);
    }
    albedo = mix(albedo, vec3(0.28, 0.34, 0.10), aut * 0.65);
    albedo = mix(albedo, vec3(0.18, 0.24, 0.10), win * 0.80);
  } else if (kind < 3.5) {
    // kind=3: White Water Lily starry blossoms & Frogbit 3-petal white flowers (peak late Spring through Summer: 0.26..0.74!)
    float bloomIn  = smoothstep(0.22 + pSeed * 0.06, 0.34 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.76 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else {
    // kind=4: Yellow Water Lily (Nuphar) globular golden cups (late Spring through Summer: 0.22..0.74!)
    float bloomIn  = smoothstep(0.18 + pSeed * 0.06, 0.30 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.76 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  }

  // --- 2. GENTLE WATER-WAVE VERTICAL BOBBING & SURFACE DRIFT (FLUSH ON ANIMATED WATER!) ---
  if (flex > 0.001) {
    float ripple1 = sin(pos.x * 2.6 + pos.z * 2.1 - uTime * (1.2 + uWind * 2.2));
    float ripple2 = cos(pos.x * 4.4 - pos.z * 3.5 - uTime * (1.7 + uWind * 2.6));
    float bob = (0.0020 + uWind * 0.0075) * flex * (ripple1 * 0.68 + ripple2 * 0.32);
    float drift = (0.003 + uWind * 0.024) * flex * ripple1;
    // Keep floating pads strictly above y = +0.005 so they never dip underneath the water plane!
    if (pos.y > 0.002) {
      pos.y = max(0.006, pos.y + bob);
    }
    pos.x += drift;
    pos.z += drift * 0.55;
  }

  // --- 3. UNDERWATER ATTENUATION BELOW y = 0.0, RAIN & SNOW ---
  float subDepth = clamp(-pos.y * 4.2, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.36, 0.48, 0.42), subDepth * 0.76);
  albedo *= mix(1.0, (kind < 0.5 ? 0.74 : 0.92), uWet * 0.42);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.45, 0.85, N.y) * smoothstep(0.004, 0.025, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.72);

  // --- 4. WAXY WATER-REPELLENT LILY PAD SPECULAR, LUMINOUS WHITE LOTUS PETALS & GOLDEN CUPS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isPad    = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isWhite  = (kind > 2.5 && kind < 3.5 && (variant < 0.45 || (variant >= 0.68 && variant < 0.88))) ? 1.0 : 0.0;
  float isGold   = ((kind > 3.5 && variant < 0.58) || (kind > 2.5 && kind < 3.5 && ((variant >= 0.45 && variant < 0.68) || variant >= 0.88))) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Crisp waxy water-beading sheen across flat floating lily pads & Frogbit rosettes!
  float padSpec   = isPad * (0.44 + uWet * 0.36) * pow(max(dot(N, H), 0.0), 26.0) * (1.0 - snowCoat);
  float whiteGlow = isWhite * (rim * 0.24 + backLight * 0.38) * max(L.y + 0.25, 0.0);
  float goldGlow  = isGold * (rim * 0.26 + backLight * 0.42) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.018, 0.030, 0.022), uSkyCol * 0.34 + vec3(0.042, 0.062, 0.044), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.88, 0.98, 0.90) * padSpec * uSunCol
           + vec3(1.00, 0.99, 0.95) * whiteGlow * uSunCol
           + vec3(1.00, 0.84, 0.08) * goldGlow * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind > 1.5 && kind < 2.5) ? 9.5 : ((kind < 0.5) ? 16.0 : 15.5);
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
      // Fine oval Duckweed micro-film fronds
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.43) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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
  private orbitPitch = 0.56;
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
    seasonPhase: 0.48, // Summer Bloom: lush flat notched emerald pads, starry White Lilies, golden Yellow Lilies, Frogbit & Duckweed!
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
      this.orbitPitch = 0.56;
      this.orbitDist = r * 2.26;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.50;
      this.orbitDist = 0.58;
    } else if (preset === 'water') {
      this.orbitTarget = [cx, cy + 0.02, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.84;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.42;
      this.orbitDist = r * 2.18;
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
    let sunDir: [number, number, number] = [0.48, 0.62, 0.62];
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
      this.state.weather === 'breeze' ? 0.42 :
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

    // 2. 100% Pure 3D ASCII Floating Surface Plants (Pads/Blooms/Duckweed at y > 0.0 write depth ON TOP of water; submerged petioles/roots at y < 0.0 lie BEHIND water!)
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

    // 3. Calm Translucent Backwater Surface Plane (y = 0.0)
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
