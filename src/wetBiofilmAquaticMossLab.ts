// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 5. Wet Biofilm & Aquatic Moss
// Wet Biofilm & Aquatic Moss (coating submerged cobbles, wet bank stones & sunken roots):
//   1. Willow Moss (Fontinalis antipyretica — dense velvety dark-emerald to deep-olive moss slicks hugging
//      submerged river cobbles and streaming downstream in lush, forked, tightly-leaved 3-ranked plumes)
//   2. Filamentous Green River Algae (Cladophora / Spirogyra — silky, glossy bright-emerald to chartreuse-lime
//      hair-like streaming strands anchored on pebbles & whipping sinuously in the river current, studded with
//      sparkling trapped photosynthetic oxygen micro-bubbles)
//   3. Sunken Root Encrustation (Gnarled dark waterlogged streamside driftwood root draped with velvety
//      emerald Willow Moss cushions, slick olive-amber biofilm & long trailing algae curtains)
//   4. Wet Bank Stones & Biofilm Slicks (Emergent-to-submerged riverbank boulders spanning -0.36 m to +0.28 m,
//      glazed with glossy dark-emerald & golden-brown diatom wet biofilm slicks in the splash zone)
//   5. Cobble Riffle Assemblage (Natural clear-water streambed uniting smooth river cobbles, half-submerged
//      sunken root wood, glossy epilithic biofilm, velvety Willow Moss plumes & silky green River Algae!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), dual-sided crystal-clear flowing chalk-stream water plane at y = 0.0 (translucent
//     from above; Snell's window sky from Underwater Eye below), live animated sunlit caustics, crisp wet
//     biofilm specular sheen, traveling downstream wave undulation & full 4-season aquatic phenology!

export type WetBiofilmView = 'all' | 'cobble_riffle' | 'willow_moss' | 'river_algae' | 'sunken_root' | 'bank_biofilm';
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

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y < 0.0 = submerged cobbles, roots, moss & algae; y >= 0.0 = wet splash-zone bank stones!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = smooth wet river cobbles (variant < 0.45) & gnarled waterlogged sunken root wood (>= 0.45)
//                          1 = wet epilithic biofilm slicks:
//                              variant < 0.48  -> slick dark emerald-teal wet moss-algae biofilm coating
//                              >= 0.48         -> glistening olive-amber diatom/periphyton wet sheen
//                          2 = Willow Moss (Fontinalis antipyretica):
//                              variant < 0.42  -> dense velvety dark-emerald stone-hugging moss slick cushion
//                              >= 0.42         -> forked streaming 3-ranked keeled dark-olive-to-emerald moss plumes
//                          3 = Filamentous Green River Algae (Cladophora / Spirogyra) silky trailing emerald-lime hair wisps
//                          4 = tiny sparkling trapped photosynthetic oxygen micro-bubbles (< 0.65) &
//                              glistening splash-zone droplets on wet bank stones (>= 0.65)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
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
  const rng = createRng(seed ^ 0x4b92e371);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let strandCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.38 : 1.0;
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
  // SHARED HELPER 0: ULTRA-SOLID SCULPTED WET RIVER COBBLE WITH EPILITHIC BIOFILM & VELVET MOSS CAP
  //    (Smooth phyllotaxis-sampled water-worn stone shell — ZERO stippled gaps, rich glossy wet slick!)
  // ===========================================================================
  const emitBiofilmCobble = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, biofilmCover: number, velvetMossCover: number,
    withSplashDrops: boolean, pSeed: number
  ) => {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const avgR = (rx + ry + rz) / 3.0;
    const nPts = Math.max(95, Math.round(avgR * 1850.0 * dens));
    const stoneTone = rRange(0.11, 0.26);
    const warmBias = rRange(0.94, 1.18);
    const ptSz = clamp(avgR * 0.145, 0.014, 0.028);

    for (let i = 0; i < nPts; i++) {
      // Upper 72% of ellipsoid exposed above gravel bed -> dense solid smooth river stone!
      const u = (i + 0.5) / nPts;
      const cosPhi = mix(1.0, -0.38, u);
      const sinPhi = Math.sqrt(Math.max(0.0, 1.0 - cosPhi * cosPhi));
      const th = i * golden;

      const lx0 = sinPhi * Math.cos(th);
      const ly0 = cosPhi;
      const lz0 = sinPhi * Math.sin(th);

      // Subtle natural water-worn facet undulation
      const fN = fbm3(lx0 * 2.4 + cx * 3.1, ly0 * 2.4 + cy * 3.1, lz0 * 2.4 + cz * 3.1);
      const disp = 0.90 + fN * 0.20;
      const lx = lx0 * rx * disp;
      const ly = ly0 * ry * disp;
      const lz = lz0 * rz * disp;

      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;

      const [nx, ny, nz] = normalize3(
        (lx0 / rx) * cyaw - (lz0 / rz) * syaw,
        ly0 / ry,
        (lx0 / rx) * syaw + (lz0 / rz) * cyaw
      );

      // Biofilm & velvety moss mask: thrives on sunlit upper shoulders & wet waterline splash band!
      const mTex = fbm3(wx * 6.2 + 2.3, wy * 6.2 - 1.1, wz * 6.2 + 4.7);
      const fTex = fbm3(wx * 15.0 - 3.7, wy * 15.0 + 2.8, wz * 15.0 - 5.2);
      const wetZone = smoothstepJS(0.24, -0.02, wy); // Wet splash zone up to +0.24 m, full wet below 0.0!
      const topBias = smoothstepJS(-0.08, 0.62, ny);
      const mossScore = topBias * mTex * velvetMossCover * (0.45 + 0.55 * wetZone);
      const bioScore  = (0.28 + 0.72 * topBias) * (mTex * 0.65 + fTex * 0.35) * biofilmCover * (0.35 + 0.65 * wetZone);

      if (mossScore > 0.36) {
        // Dense velvety dark-emerald Willow Moss / aquatic moss slick hugging the wet stone contour!
        const sh = mix(0.68, 1.22, fTex * 0.60 + topBias * 0.40);
        const lift = 0.008 + fTex * 0.010;
        pushPt(wx + nx * lift, wy + ny * lift, wz + nz * lift, nx, ny, nz,
          mix(0.035, 0.095, fTex) * sh,
          mix(0.22, 0.44, fTex) * sh,
          mix(0.038, 0.085, fTex) * sh,
          2, 3, ptSz * 0.94, 0.04, pSeed, 0.24);
      } else if (bioScore > 0.28) {
        // Slick glossy wet epilithic biofilm: dark emerald-teal OR warm golden-brown diatom sheen!
        const isDiatom = (fTex > 0.54 && wy < 0.08);
        const sh = mix(0.72, 1.18, fTex * 0.5 + topBias * 0.5);
        if (isDiatom) {
          pushPt(wx + nx * 0.004, wy + ny * 0.004, wz + nz * 0.004, nx, ny, nz,
            0.22 * sh, 0.24 * sh, 0.065 * sh, 1, 2, ptSz * 1.02, 0.0, pSeed, 0.72);
        } else {
          pushPt(wx + nx * 0.004, wy + ny * 0.004, wz + nz * 0.004, nx, ny, nz,
            0.045 * sh, 0.175 * sh, 0.075 * sh, 1, 2, ptSz * 1.02, 0.0, pSeed, 0.26);
        }
      } else {
        // Smooth water-darkened wet granite/slate/amber river cobble
        const wetDark = wy < 0.08 ? 0.64 : mix(0.68, 1.0, smoothstepJS(0.08, 0.24, wy));
        const sh = mix(0.62, 1.12, fTex * 0.45 + topBias * 0.55) * wetDark;
        pushPt(wx, wy, wz, nx, ny, nz,
          stoneTone * sh * warmBias, stoneTone * sh * 0.96, stoneTone * sh * 0.84,
          0, 2, ptSz, 0.0, pSeed, 0.20);
      }

      // Glistening splash-zone water beads on emergent wet bank boulders
      if (withSplashDrops && wy > 0.025 && ny > 0.60 && (i % 29 === 0)) {
        pushPt(wx + nx * 0.008, wy + ny * 0.008, wz + nz * 0.008, nx, ny, nz,
          0.82, 0.94, 0.96, 4, 0, rRange(0.0055, 0.0090), 0.0, pSeed, 0.86);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: WILLOW MOSS (FONTINALIS ANTIPYRETICA)
  //    Forked trailing dark-olive-to-emerald stems tightly shingled in 3-ranked keeled boat-shaped
  //    leaves streaming downstream off submerged river cobbles & sunken roots!
  // ===========================================================================
  const emitWillowMossPlume = (
    ax: number, ay: number, az: number,
    flowAz: number, len: number, width: number,
    bedY: number, pSeed: number
  ) => {
    strandCount++;
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;
    const wavePh = rng() * Math.PI * 2;
    const hue = rng();

    // Main trailing Fontinalis shoot + 2–3 graceful dichotomous side-forks!
    const emitBranch = (
      bx0: number, by0: number, bz0: number,
      bLen: number, bYawOff: number, flexBase: number, depthDrop: number, isMain: boolean
    ) => {
      const bAz = flowAz + bYawOff;
      const bc = Math.cos(bAz), bs = Math.sin(bAz);
      const sc = -bs, ss = bc;
      const segs = Math.max(12, Math.round(bLen * 56.0 * sqrtDens));

      for (let k = 0; k < segs; k++) {
        const t = k / Math.max(1, segs - 1);
        const dist = t * bLen;
        const wiggle = Math.sin(t * 6.4 + wavePh) * (0.028 * t);
        const px = bx0 + bc * dist + sc * wiggle;
        // Gently follows current buoyancy while staying submerged below y = -0.012!
        const py = clamp(by0 + depthDrop * t + Math.sin(t * 5.0 + wavePh) * 0.010, bedY + 0.015, -0.012);
        const pz = bz0 + bs * dist + ss * wiggle;
        const flex = clamp(flexBase + Math.pow(t, 0.95) * (isMain ? 0.78 : 0.62), 0.06, 0.94);

        // Dark bronzed-olive central wiry Fontinalis stem spine
        pushPt(px, py, pz, 0.1, 0.98, 0.1,
          0.08, 0.18, 0.04, 2, 7, 0.0058, flex, pSeed, 0.56);

        // Signature 3-ranked keeled overlapping boat-shaped Willow Moss leaves sheathing the shoot!
        const rankYaw = k * 2.0944 + wavePh; // 120-degree 3-ranked phyllotaxis!
        const leafRad = width * mix(0.88, 1.15, Math.sin(t * Math.PI * 0.85)) * mix(1.0, 0.68, t);
        for (let r = 0; r < 3; r++) {
          const ra = rankYaw + r * 2.0944;
          const outLat = Math.cos(ra) * leafRad;
          const outVer = Math.sin(ra) * leafRad * 0.55;
          const sh = mix(0.68, 1.24, t * 0.52 + hue * 0.30 + (r === 0 ? 0.18 : 0.0));
          // Deep lush dark-emerald base -> luminous vibrant fresh-emerald growing tips!
          const cr = mix(0.030, 0.125, t) * sh;
          const cg = mix(0.18, 0.44, t) * sh;
          const cb = mix(0.032, 0.075, t) * sh;
          const [nx, ny, nz] = normalize3(sc * Math.cos(ra) * 0.45, 0.88, ss * Math.cos(ra) * 0.45);
          pushPt(px + bc * 0.008 + sc * outLat, clamp(py + outVer, bedY + 0.01, -0.008), pz + bs * 0.008 + ss * outLat,
            nx, ny, nz, cr, cg, cb,
            2, (k === segs - 1) ? 15 : 3, clamp(leafRad * 0.92, 0.0068, 0.0115), flex, pSeed, 0.58 + t * 0.38);
        }

        // Fork secondary Willow Moss plume off mid-stem!
        if (isMain && (k === Math.floor(segs * 0.34) || k === Math.floor(segs * 0.62))) {
          const side = (k % 2 === 0 ? 1 : -1) * rRange(0.16, 0.34);
          emitBranch(px, py, pz, bLen * rRange(0.42, 0.58), side, flex * 0.85, depthDrop * 0.5, false);
        }
      }
    };

    emitBranch(ax, ay, az, len, rRange(-0.14, 0.14), 0.04, rRange(-0.04, 0.06), true);
  };

  // ===========================================================================
  // SPECIES 2: FILAMENTOUS GREEN RIVER ALGAE (CLADOPHORA / SPIROGYRA)
  //    Silky, glossy gossamer-fine bright-emerald to chartreuse-lime streaming hair strands
  //    combed downstream in shimmering curtains & studded with tiny trapped oxygen micro-bubbles!
  // ===========================================================================
  const emitRiverAlgaeCurtain = (
    ax: number, ay: number, az: number,
    flowAz: number, len: number, fanWidth: number,
    strandsInTuft: number, bedY: number, pSeed: number
  ) => {
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;
    const nStrands = Math.max(5, Math.round(strandsInTuft * dens));
    const sharedPh = rng() * Math.PI * 2;

    for (let s = 0; s < nStrands; s++) {
      strandCount++;
      const sSeed = rng();
      const sLat = ((s / Math.max(1, nStrands - 1)) * 2.0 - 1.0) * fanWidth * 0.5 + rRange(-0.015, 0.015);
      const sx0 = ax + sCos * sLat * 0.35;
      const sz0 = az + sSin * sLat * 0.35;
      const sLen = len * rRange(0.70, 1.12);
      const waveAmp = rRange(0.025, 0.075);
      const riseY = rRange(-0.03, 0.12);
      const hue = rng();
      const segs = Math.max(22, Math.round(sLen * 58.0 * sqrtDens));

      for (let k = 0; k < segs; k++) {
        const t = k / Math.max(1, segs - 1);
        const dist = t * sLen;
        // Silky braided downstream ribboning: fans gently mid-stream, tapers into gossamer tips!
        const braid = sLat * mix(0.45, 1.35, Math.sin(t * Math.PI * 0.80));
        const wiggle = Math.sin(t * 8.2 + sharedPh + s * 0.32) * waveAmp * smoothstepJS(0.05, 0.72, t) + braid;
        const px = sx0 + fCos * dist + sCos * wiggle;
        const py = clamp(ay + Math.pow(t, 0.65) * riseY + Math.sin(t * 9.5 + sharedPh) * 0.012, bedY + 0.012, -0.008);
        const pz = sz0 + fSin * dist + sSin * wiggle;
        const flex = clamp(Math.pow(t, 0.82) * 0.98, 0.04, 1.0);

        // Translucent silky bright emerald-green to sunlit golden-chartreuse Spirogyra/Cladophora filaments!
        const sh = mix(0.72, 1.28, t * 0.52 + hue * 0.48);
        const cr = mix(0.09, 0.34, hue * 0.55 + t * 0.45) * sh;
        const cg = mix(0.42, 0.78, hue * 0.45 + t * 0.55) * sh;
        const cb = mix(0.04, 0.11, hue) * sh;

        pushPt(px, py, pz, 0.12, 0.97, 0.12, cr, cg, cb,
          3, (k === segs - 1) ? 15 : 14, mix(0.0076, 0.0044, t), flex, sSeed, t);

        // Sparkling trapped photosynthetic oxygen micro-bubbles inside sunlit filamentous algae mats!
        if (t > 0.18 && t < 0.88 && (k % 15 === 6) && rng() < 0.24) {
          pushPt(px, py + 0.006, pz, 0.05, 0.99, 0.05,
            0.88, 0.99, 0.94, 4, 0, rRange(0.0042, 0.0072), flex, sSeed, 0.30);
        }
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: GNARLED SUBMERGED DRIFTWOOD ROOT COATED IN BIOFILM, MOSS & ALGAE
  // ===========================================================================
  const emitSunkenRootSystem = (
    cx: number, cz: number, bedY: number, flowAz: number,
    rootLen: number, withCobbles: boolean
  ) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    if (withCobbles) {
      emitBiofilmCobble(cx - 0.34, bedY + 0.06, cz + 0.24, 0.26, 0.15, 0.20, 0.4, 0.92, 0.78, false, pSeed);
      emitBiofilmCobble(cx + 0.28, bedY + 0.04, cz - 0.28, 0.22, 0.13, 0.18, 1.5, 0.88, 0.62, false, pSeed);
      emitBiofilmCobble(cx - 0.12, bedY + 0.03, cz - 0.38, 0.18, 0.10, 0.15, 2.3, 0.84, 0.72, false, pSeed);
    }

    // Build 1 thick gnarled main submerged willow/alder root + 4 twisting forked sub-roots!
    const emitRootTube = (
      x0: number, y0: number, z0: number,
      dirAz: number, len: number, rStart: number, rEnd: number,
      yRiseEnd: number, curveBias: number, isMain: boolean
    ) => {
      const dc = Math.cos(dirAz), ds = Math.sin(dirAz);
      const sc = -ds, ss = dc;
      const segs = Math.max(22, Math.round(len * 48.0 * sqrtDens));
      const ringN = isMain ? 12 : 8;
      const ph = rng() * Math.PI * 2;

      for (let k = 0; k < segs; k++) {
        const t = k / Math.max(1, segs - 1);
        const dist = t * len;
        const bend = Math.sin(t * Math.PI * 1.15 + ph) * 0.10 * t + curveBias * t * t * len;
        const rx = x0 + dc * dist + sc * bend;
        const ry = mix(y0, yRiseEnd, Math.pow(t, 0.75)) + Math.sin(t * 4.5 + ph) * 0.024;
        const rz = z0 + ds * dist + ss * bend;
        const rad = mix(rStart, rEnd, Math.pow(t, 0.82));

        for (let j = 0; j < ringN; j++) {
          const a = (j / ringN) * Math.PI * 2 + k * 0.26;
          const ca = Math.cos(a), sa = Math.sin(a);
          const wx = rx + sc * (ca * rad);
          const wy = ry + sa * rad;
          const wz = rz + ss * (ca * rad);
          const [nx, ny, nz] = normalize3(sc * ca, sa, ss * ca);

          const barkN = fbm3(wx * 9.5 + 1.4, wy * 9.5 - 2.2, wz * 9.5 + 3.1);
          const isMossCap = (ny > 0.34 && barkN > 0.44);
          const isBioSlick = (ny > -0.10 && barkN > 0.36);

          if (isMossCap) {
            const sh = mix(0.70, 1.22, barkN);
            pushPt(wx + nx * 0.008, wy + ny * 0.008, wz + nz * 0.008, nx, ny, nz,
              0.04 * sh, 0.28 * sh, 0.045 * sh, 2, 3, clamp(rad * 0.48, 0.011, 0.022), 0.04, pSeed, 0.26);
          } else if (isBioSlick) {
            const sh = mix(0.68, 1.16, barkN);
            pushPt(wx + nx * 0.003, wy + ny * 0.003, wz + nz * 0.003, nx, ny, nz,
              0.065 * sh, 0.17 * sh, 0.060 * sh, 1, 2, clamp(rad * 0.48, 0.011, 0.022), 0.0, pSeed, 0.34);
          } else {
            // Waterlogged dark walnut/charcoal sunken root bark!
            const sh = mix(0.56, 1.08, barkN);
            pushPt(wx, wy, wz, nx, ny, nz,
              0.125 * sh, 0.088 * sh, 0.056 * sh, 0, 2, clamp(rad * 0.50, 0.011, 0.023), 0.0, pSeed, 0.72);
          }
        }

        // Trail velvety Willow Moss plumes & silky green River Algae off submerged root ridges & tips!
        if (ry < -0.04 && (k % 5 === 2)) {
          if (rng() < 0.58) {
            emitWillowMossPlume(rx, ry + rad * 0.4, rz, flowAz, rRange(0.28, 0.54), rRange(0.015, 0.022), bedY, rng());
          } else {
            emitRiverAlgaeCurtain(rx, ry + rad * 0.3, rz, flowAz, rRange(0.42, 0.80), 0.14, 7, bedY, rng());
          }
        }

        // Spawn gnarled sub-roots branching off the main trunk root
        if (isMain && (k === Math.floor(segs * 0.24) || k === Math.floor(segs * 0.48) || k === Math.floor(segs * 0.72))) {
          const side = (k % 2 === 0 ? 1 : -1);
          emitRootTube(rx, ry, rz, dirAz + side * rRange(0.42, 0.78), len * rRange(0.38, 0.54),
            rad * 0.74, 0.014, clamp(bedY + rRange(0.04, 0.14), bedY + 0.03, -0.06), side * 0.12, false);
        }
      }

      // Rich streaming algae veil off the very end of every submerged root tip!
      const tipX = x0 + dc * len + sc * (curveBias * len);
      const tipZ = z0 + ds * len + ss * (curveBias * len);
      emitRiverAlgaeCurtain(tipX, Math.min(-0.06, yRiseEnd), tipZ, flowAz, rRange(0.46, 0.84), 0.16, 9, bedY, rng());
    };

    // Main root enters slightly above the upstream bank waterline (+0.08 m) and dives gnarled down into the stream bed!
    emitRootTube(
      cx - fCos * rootLen * 0.44 - sCos * 0.14,
      0.06,
      cz - fSin * rootLen * 0.44 - sSin * 0.14,
      flowAz + 0.18, rootLen, 0.085, 0.020, bedY + 0.08, -0.06, true
    );
  };

  // ===========================================================================
  // VIEW BUILDERS FOR ALL 5 AQUATIC MOSS & BIOFILM SCENES
  // ===========================================================================
  const buildWillowMossCobbles = (cx: number, cz: number, bedY: number, flowAz: number, scale: number) => {
    const pSeed = rng();
    const cobbles: Array<[number, number, number, number, number, number, number]> = [
      [-0.24, bedY + 0.12, -0.06, 0.34, 0.21, 0.28, 0.35],
      [ 0.16, bedY + 0.08,  0.24, 0.26, 0.16, 0.22, 1.40],
      [-0.46, bedY + 0.07,  0.28, 0.22, 0.14, 0.19, 2.20],
      [ 0.10, bedY + 0.06, -0.34, 0.24, 0.14, 0.20, 0.85],
      [-0.08, bedY + 0.05,  0.44, 0.18, 0.11, 0.16, 1.95],
      [-0.54, bedY + 0.05, -0.26, 0.20, 0.12, 0.17, 2.80],
    ];
    for (const [ox, oy, oz, rx, ry, rz, yaw] of cobbles) {
      const wx = cx + ox * scale, wz = cz + oz * scale;
      emitBiofilmCobble(wx, oy, wz, rx * scale, ry * scale, rz * scale, yaw, 0.88, 1.38, false, pSeed);
      // Multiple thick forked velvety Fontinalis plumes streaming downstream off each mossy river cobble!
      const nPlumes = rx > 0.25 ? 7 : 4;
      for (let p = 0; p < nPlumes; p++) {
        const a = p * golden;
        const px = wx + Math.cos(a) * rx * scale * 0.52;
        const pz = wz + Math.sin(a) * rz * scale * 0.52;
        const py = clamp(oy + ry * scale * rRange(0.45, 0.88), bedY + 0.04, -0.04);
        emitWillowMossPlume(px, py, pz, flowAz, rRange(0.42, 0.82) * scale, rRange(0.017, 0.026), bedY, rng());
      }
    }
  };

  const buildRiverAlgaeBed = (cx: number, cz: number, bedY: number, flowAz: number, scale: number) => {
    const pSeed = rng();
    const stones: Array<[number, number, number, number, number, number, number]> = [
      [-0.44, bedY + 0.08,  0.00, 0.28, 0.15, 0.24, 0.25],
      [-0.36, bedY + 0.06,  0.34, 0.22, 0.12, 0.18, 1.25],
      [-0.32, bedY + 0.06, -0.34, 0.24, 0.13, 0.19, 2.05],
      [-0.08, bedY + 0.05,  0.14, 0.20, 0.11, 0.17, 0.90],
      [-0.14, bedY + 0.05, -0.18, 0.18, 0.10, 0.15, 2.65],
      [ 0.18, bedY + 0.04,  0.30, 0.16, 0.09, 0.14, 1.70],
    ];
    for (const [ox, oy, oz, rx, ry, rz, yaw] of stones) {
      const wx = cx + ox * scale, wz = cz + oz * scale;
      emitBiofilmCobble(wx, oy, wz, rx * scale, ry * scale, rz * scale, yaw, 1.18, 0.42, false, pSeed);
      // Long silky emerald-to-chartreuse Filamentous Algae curtains whipping far downstream!
      const nTufts = rx > 0.22 ? 3 : 2;
      for (let t = 0; t < nTufts; t++) {
        const px = wx + rRange(-0.08, 0.08) * scale;
        const pz = wz + (t - (nTufts - 1) * 0.5) * rz * scale * 0.85;
        const py = clamp(oy + ry * scale * 0.72, bedY + 0.04, -0.04);
        emitRiverAlgaeCurtain(px, py, pz, flowAz, rRange(0.75, 1.38) * scale, 0.22 * scale, 11, bedY, rng());
      }
    }
  };

  const buildWetBankBiofilmStones = (cx: number, cz: number, flowAz: number, scale: number) => {
    const pSeed = rng();
    // Partially emergent riverbank boulders spanning -0.34 m underwater up to +0.26 m glistening splash zone!
    const boulders: Array<[number, number, number, number, number, number, number]> = [
      [-0.16, -0.02, -0.12, 0.44, 0.28, 0.36, 0.42],
      [ 0.30, -0.06,  0.18, 0.34, 0.22, 0.28, 1.55],
      [-0.48, -0.08,  0.26, 0.28, 0.18, 0.24, 2.40],
      [ 0.18, -0.14, -0.40, 0.26, 0.16, 0.22, 0.95],
      [-0.08, -0.18,  0.42, 0.24, 0.14, 0.20, 1.90],
    ];
    for (const [ox, oy, oz, rx, ry, rz, yaw] of boulders) {
      const wx = cx + ox * scale, wz = cz + oz * scale;
      emitBiofilmCobble(wx, oy, wz, rx * scale, ry * scale, rz * scale, yaw, 1.48, 1.24, true, pSeed);
      // Submerged Willow Moss & silky algae skirts trailing off the underwater flanks of the bank boulders!
      for (let k = 0; k < 3; k++) {
        const a = flowAz + (k - 1) * 0.65;
        const px = wx + Math.cos(a) * rx * scale * 0.72;
        const pz = wz + Math.sin(a) * rz * scale * 0.72;
        if (k === 1) {
          emitRiverAlgaeCurtain(px, -0.09, pz, flowAz, rRange(0.48, 0.85) * scale, 0.16 * scale, 8, -0.42, rng());
        } else {
          emitWillowMossPlume(px, -0.10, pz, flowAz, rRange(0.32, 0.56) * scale, 0.018, -0.42, rng());
        }
      }
    }
  };

  const buildMixedCobbleRiffle = (cx: number, cz: number) => {
    const bedY = -0.48;
    const flowAz = 0.20;
    // Left-rear wet half-emergent bank boulder with glossy biofilm & emerald moss cap
    emitBiofilmCobble(cx - 0.58, -0.05, cz - 0.42, 0.36, 0.22, 0.30, 0.5, 1.45, 1.25, true, rng());
    // Central gnarled sunken root arching down across submerged cobbles
    emitSunkenRootSystem(cx - 0.12, cz - 0.16, bedY, flowAz, 1.08, true);
    // Mid-front smooth mossy cobbles trailing velvety Willow Moss plumes
    buildWillowMossCobbles(cx + 0.08, cz + 0.34, bedY, flowAz, 0.78);
    // Downstream-flowing silky green River Algae curtains anchoring off mid-channel pebbles!
    buildRiverAlgaeBed(cx - 0.18, cz + 0.06, bedY, flowAz, 0.82);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 FORMS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = -0.18, centerZ = 0, radius = 1.44;
  let macroTarget: [number, number, number] = [0.06, -0.12, 0.08];

  if (view === 'cobble_riffle') {
    buildMixedCobbleRiffle(0, 0);
    centerX = 0.06; centerY = -0.16; centerZ = 0.02; radius = 1.48;
    macroTarget = [0.04, -0.10, 0.06];
  } else if (view === 'willow_moss') {
    buildWillowMossCobbles(0, 0, -0.46, 0.20, 1.12);
    centerX = 0.10; centerY = -0.22; centerZ = 0.02; radius = 1.22;
    macroTarget = [0.08, -0.16, 0.04];
  } else if (view === 'river_algae') {
    buildRiverAlgaeBed(0, 0, -0.46, 0.20, 1.06);
    centerX = 0.20; centerY = -0.22; centerZ = 0.04; radius = 1.34;
    macroTarget = [0.18, -0.14, 0.04];
  } else if (view === 'sunken_root') {
    emitSunkenRootSystem(0, 0, -0.46, 0.20, 1.32, true);
    centerX = 0.12; centerY = -0.18; centerZ = 0.0; radius = 1.28;
    macroTarget = [0.04, -0.12, 0.02];
  } else if (view === 'bank_biofilm') {
    buildWetBankBiofilmStones(0, 0, 0.20, 1.10);
    centerX = 0.04; centerY = -0.04; centerZ = 0.02; radius = 1.22;
    macroTarget = [-0.08, 0.08, -0.06];
  } else {
    buildWillowMossCobbles(-1.35,  1.05, -0.46, 0.20, 0.88);
    buildRiverAlgaeBed(     1.22,  1.05, -0.46, 0.20, 0.86);
    emitSunkenRootSystem(  -1.30, -1.05, -0.46, 0.20, 1.08, true);
    buildWetBankBiofilmStones(1.30, -1.05, 0.20, 0.88);
    centerX = 0; centerY = -0.16; centerZ = 0; radius = 2.75;
    macroTarget = [-1.25, -0.16, 1.08];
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
// Shaders — Pixel-ASCII Sky, Dual-Sided Crystal Chalk-Stream Water & Wet Biofilm / Aquatic Moss!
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
    vec3 deepCol = vec3(0.015, 0.056, 0.062);
    vec3 midCol  = vec3(0.042, 0.155, 0.175) * (0.35 + 0.65 * max(uSunDir.y + 0.25, 0.1));
    vec3 topCol  = mix(vec3(0.10, 0.34, 0.42), uZenithCol * 0.85, 0.45);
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
    sky = mix(uHorizonCol, vec3(0.014, 0.032, 0.024), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Crystal-Clear Dual-Sided Flowing Chalk-Stream Surface (y = 0.0)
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

  vec2 flowDir = vec2(0.980, 0.199);
  vec2 p1 = vWorldPos.xz * vec2(3.4, 6.4) - flowDir * (uTime * (0.65 + uFlow * 1.15));
  vec2 p2 = vWorldPos.xz * vec2(8.8, 7.8) - flowDir * (uTime * (1.05 + uFlow * 1.65)) + vec2(1.7, -3.1);
  vec2 p3 = vWorldPos.xz * vec2(18.5, 16.5) - flowDir * (uTime * (1.45 + uFlow * 2.05));
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.12 + uFlow * 0.17;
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
    vec3 totalInt = vec3(0.03, 0.14, 0.18) * (0.4 + 0.6 * max(L.y + 0.2, 0.1));
    vec3 lit = mix(totalInt, skyWin, snell) + uSunCol * pow(max(dot(reflect(-V, Ndown), -L), 0.0), 40.0) * 0.45;
    float edgeFade = smoothstep(14.0, 28.0, r);
    lit = lit / (lit + vec3(0.85));
    vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
    srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.42, 0.22 + w3 * 0.28, uAtlas, uGlyphCount);
    outColor = vec4(srgb, (0.58 + snell * 0.28) * (1.0 - edgeFade));
    return;
  }

  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.4), 0.0, 0.88);

  float bedN = noise2(vWorldPos.xz * 1.8) * 0.65 + noise2(vWorldPos.xz * 4.5) * 0.35;
  vec3 streamCol = mix(vec3(0.014, 0.036, 0.028), vec3(0.032, 0.064, 0.048), bedN) * (uSkyCol * 0.44 + uSunCol * max(L.y, 0.0) * 0.62);
  vec3 skyRefl = mix(uHorizonCol * 0.66, uZenithCol * 0.68, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
  float sunGlint = pow(max(dot(R, L), 0.0), 165.0) * 1.75 + pow(max(dot(R, L), 0.0), 36.0) * 0.06;
  float rippleSpark = smoothstep(0.68, 0.90, w2 * 0.55 + w3 * 0.45) * 0.11 * max(L.y + 0.2, 0.0);
  vec3 lit = mix(streamCol, skyRefl, fresnel * 0.62) + uSunCol * (sunGlint + rippleSpark);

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

  float alpha = mix(0.24, 0.88, clamp(smoothstep(2.0, 7.6, r) + fresnel * 0.44, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Wet Biofilm & Aquatic Moss Shader (Glossy Biofilm Specular + Silky Algae Whip + Caustics!) ---
const PURE_BIOFILM_VS = `#version 300 es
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
  float aut = smoothstep(0.56 - pSeed * 0.05, 0.74 - pSeed * 0.04, uSeason) * (1.0 - win * 0.85);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON AQUATIC MOSS & BIOFILM PHENOLOGY ---
  if (kind > 0.5 && kind < 1.5) {
    // kind=1: Wet epilithic biofilm slicks (emerald-teal & golden diatom sheen)
    albedo = mix(albedo, albedo * vec3(1.10, 1.24, 0.86), spr * 0.45);
    albedo = mix(albedo, vec3(0.24, 0.22, 0.08), aut * 0.55);
    albedo = mix(albedo, vec3(0.07, 0.14, 0.09), win * 0.65);
  } else if (kind >= 1.5 && kind < 2.5) {
    // kind=2: Willow Moss (Fontinalis antipyretica — hardy perennial dark-emerald aquatic moss!)
    albedo = mix(albedo, albedo * vec3(1.14, 1.24, 0.84), spr * 0.48);
    albedo = mix(albedo, vec3(0.14, 0.24, 0.06), aut * 0.52);
    albedo = mix(albedo, vec3(0.06, 0.19, 0.08), win * 0.68);
  } else if (kind >= 2.5 && kind < 3.5) {
    // kind=3: Filamentous Green River Algae (lush Spring/Summer bloom -> muted olive Autumn -> thinned dormant Winter strands!)
    albedo = mix(albedo, vec3(0.24, 0.72, 0.10), spr * 0.52);
    albedo = mix(albedo, vec3(0.22, 0.34, 0.08), aut * 0.62);
    albedo = mix(albedo, vec3(0.09, 0.20, 0.08), win * 0.82);
    if (win > 0.25) {
      // Thin long outer algae tails naturally in cold winter water
      if (variant > 0.52 && pSeed > 0.38) vDiscard = 1.0;
      sizeScale = mix(1.0, 0.72, win);
    }
  } else if (kind >= 3.5) {
    // kind=4: Photosynthetic oxygen micro-bubbles (< 0.65, peak sunny Spring/Summer) & splash droplets (>= 0.65)
    if (variant < 0.65) {
      float bubLive = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.76, 0.88, uSeason));
      sizeScale = bubLive;
      if (sizeScale < 0.12) vDiscard = 1.0;
    }
  }

  // --- 2. SINUOUS DOWNSTREAM CURRENT WHIP & TRAILING STRAND MOTION ---
  if (flex > 0.001) {
    float flowSpeed = 2.0 + uFlow * 3.8;
    float along  = pos.x * 0.980 + pos.z * 0.199;
    float across = -pos.x * 0.199 + pos.z * 0.980;
    float w1 = sin(along * 3.4 - uTime * flowSpeed + across * 1.8);
    float w2 = cos(along * 6.4 - uTime * (flowSpeed * 1.4) - across * 2.6);
    float latAmp = (0.018 + uFlow * 0.062) * flex;
    float verAmp = (0.007 + uFlow * 0.022) * flex;

    pos.x += (-0.199) * latAmp * (w1 * 0.70 + w2 * 0.30) + 0.980 * (uFlow * 0.032 * flex);
    pos.z += ( 0.980) * latAmp * (w1 * 0.70 + w2 * 0.30) + 0.199 * (uFlow * 0.032 * flex);
    pos.y = min(-0.006, pos.y + verAmp * (w2 * 0.68 + w1 * 0.32));
  }

  // --- 3. SUNLIT UNDERWATER CAUSTICS, WET BIOFILM GLOSS & SNOW ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 N = normalize(aNormal);
  vec3 H = normalize(L + V);

  float subDepth = clamp(-pos.y, 0.0, 1.5);
  float isUnderwater = (pos.y < 0.0) ? 1.0 : 0.0;

  float cFlow = uTime * (0.9 + uFlow * 1.6);
  float caust1 = sin(pos.x * 9.2 + pos.z * 5.8 - cFlow) * sin(pos.x * 6.0 - pos.z * 8.4 - cFlow * 0.85);
  float caust2 = cos(pos.x * 12.6 - pos.z * 10.8 + cFlow * 1.15);
  float caustic = smoothstep(0.18, 0.92, caust1 * 0.65 + caust2 * 0.35 + 0.32)
                * isUnderwater * max(L.y, 0.0) * exp(-subDepth * 1.35);

  vec3 waterAbsorb = exp(-subDepth * vec3(1.08, 0.38, 0.52));
  albedo *= mix(vec3(1.0), waterAbsorb, isUnderwater * 0.74);

  // Light frost/snow dusting ONLY on emergent dry/upper boulder crests above y = +0.06 m
  float snowCoat = uSnow * smoothstep(0.50, 0.86, N.y) * smoothstep(0.05, 0.16, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.78);

  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);

  float isBiofilm = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isWetRock = (kind < 0.5 && pos.y < 0.14) ? 1.0 : 0.0;
  float isMoss    = (kind >= 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isAlgae   = (kind >= 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isBubble  = (kind >= 3.5) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Signature glossy slimy wet biofilm sheen on wet bank stones & submerged cobbles + sparkling bubbles!
  float wetSpec = ((isBiofilm * 0.88 + isWetRock * 0.55) * (1.0 - snowCoat) + isBubble * 1.45)
                * pow(max(dot(N, H), 0.0), 28.0) * exp(-subDepth * 0.9);
  float algaeSilky = isAlgae * (rim * 0.32 + backLight * 0.56) * max(L.y + 0.25, 0.0) * exp(-subDepth * 0.8);
  float mossVelvet = isMoss * (rim * 0.22 + backLight * 0.32) * max(L.y + 0.25, 0.0) * exp(-subDepth * 0.9);

  vec3 hemi = mix(vec3(0.016, 0.036, 0.030), uSkyCol * 0.36 + vec3(0.044, 0.072, 0.056), N.y * 0.5 + 0.5) * 0.48;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.20 + caustic * 0.64);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.90, 0.98, 0.94) * wetSpec * uSunCol
           + vec3(0.36, 0.86, 0.16) * algaeSilky * uSunCol
           + vec3(0.16, 0.56, 0.12) * mossVelvet * uSunCol;

  if (uCamPos.y < 0.0) {
    float uwDist = length(pos - uCamPos);
    float uwFog = 1.0 - exp(-uwDist * 0.34);
    vec3 uwFogCol = vec3(0.032, 0.145, 0.155) * (0.35 + 0.65 * max(L.y + 0.2, 0.1));
    lit = mix(lit, uwFogCol, clamp(uwFog, 0.0, 0.88));
  }

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind < 1.5) ? 17.0 : ((kind >= 2.5 && kind < 3.5) ? 10.5 : ((kind >= 3.5) ? 8.0 : 14.0));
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

    if (vKind >= 2.5 && vKind < 3.5) {
      // Silky fine filamentous algae wisps
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.15 + vec3(0.014), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind >= 3.5) {
      // Crisp round sparkling oxygen micro-bubbles & splash droplets
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.28) discard;
      outColor = vec4(min(vColor * 1.14 + vec3(0.05), vec3(1.0)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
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
  private mossProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private mossVao: WebGLVertexArrayObject;
  private mossVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedWetBiofilmCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.58;
  private orbitDist = 3.1;
  private orbitTarget: [number, number, number] = [0.06, -0.16, 0.02];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WetBiofilmLabState = {
    seed: 20261230,
    view: 'cobble_riffle',
    seasonPhase: 0.50, // Summer Lush: peak velvety emerald Willow Moss, silky River Algae & glossy biofilm!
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
    this.mossProg = compileProgram(gl, PURE_BIOFILM_VS, PURE_BIOFILM_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.mossVao = mkVao();
    this.mossVbo = mkBuf();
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
    gl.bindVertexArray(this.mossVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mossVbo);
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
      this.orbitPitch = 0.58;
      this.orbitDist = r * 2.12;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.32;
      this.orbitPitch = 0.62;
      this.orbitDist = 0.68;
    } else if (preset === 'underwater') {
      this.orbitTarget = [cx, -0.22, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = -0.14;
      this.orbitDist = Math.min(1.52, r * 1.10);
    } else {
      this.orbitTarget = [cx, -0.14, cz];
      this.orbitYaw = 0.16;
      this.orbitPitch = 1.44;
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
    let sunDir: [number, number, number] = [0.44, 0.70, 0.56];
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
    const eyeY = Math.max(-0.44, this.orbitTarget[1] + sp * this.orbitDist);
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
      this.state.weather === 'breeze' ? 0.50 :
      this.state.weather === 'rain' ? 0.68 :
      this.state.weather === 'snow' ? 0.22 : 1.00;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0.02, 0.04, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    // 1. Sky Dome (or Underwater Water-Column Backdrop when submerged!)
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

    // 2. 100% Pure 3D ASCII Wet Biofilm, Willow Moss, River Algae, Cobbles & Sunken Roots
    gl.disable(gl.BLEND);
    gl.useProgram(this.mossProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.mossProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uFlow'), flow);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.mossProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.mossVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 3. Dual-Sided Crystal-Clear Chalk Stream Water Surface (y = 0.0)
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

    // 4. Rain / Snow Particles (above water only)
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
