// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 4. Submerged Underwater Flora
// Submerged Underwater Flora (streambed -1.8 m to -0.2 m visible through crystal-clear translucent flowing water):
//   1. River Water-Crowfoot (Ranunculus fluitans / R. penicillatus — long pale-green sinuous stems & lush
//      feathery hair-like emerald-green tresses streaming downstream with the river current, popping crisp
//      5-petal snow-white yellow-centered buttercup blossoms right onto the 0.0 m water surface — 9617, 9618, 9619, 9620.jpg)
//   2. Stream Pondweed (Potamogeton perfoliatus / P. crispus — long flexible golden-olive stems rising and
//      sweeping downstream, carrying ruffled translucent emerald-to-bronze clasping lance leaves etched with
//      crisp pale parallel longitudinal veins & emerging tan beaded flower spikes — 9621, 9622, 9623.jpg)
//   3. Waterweed (Elodea canadensis / Egeria densa — dense submarine bottle-brush forests of flexible stems
//      packed with tight repeating whorls of 3–4 curved bright lime-emerald translucent leaves spiraling
//      from the gravel bed up into sunlit water — 9624, 9625, 9626.jpg)
//   4. Mixed Streambed Riffle (Clear chalk-stream gravel & smooth river cobbles uniting upright/sweeping
//      Elodea bottle-brush thickets, parallel-veined undulating Stream Pondweed ribbons & long flowing
//      River Water-Crowfoot tresses topped with sparkling white surface blossoms!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), crystal-clear dual-sided animated chalk-stream water plane at y = 0.0 (translucent
//     from above with sky glint & ripples; shimmering Snell's-window blue sky from Underwater Eye below!),
//     live animated sunlit underwater caustic shimmer projected onto leaves & river cobbles, traveling
//     downstream current wave motion, and full 4-season aquatic phenology!

export type SubmergedFloraView = 'all' | 'riffle' | 'crowfoot' | 'pondweed' | 'elodea';
export type SubmergedFloraWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type SubmergedFloraTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type SubmergedFloraCamPreset = 'hero' | 'macro' | 'underwater' | 'top';
export type SubmergedFloraAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface SubmergedFloraLabState {
  seed: number;
  view: SubmergedFloraView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: SubmergedFloraWeather;
  timePreset: SubmergedFloraTimePreset;
  camPreset: SubmergedFloraCamPreset;
  asciiMode: SubmergedFloraAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  strandCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y = -0.80..-0.01 = submerged streambed & streaming ribbons; y = 0.008..0.055 = surface Crowfoot blossoms!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = sunlit river-gravel & smooth streambed cobbles (variant < 0.45),
//                              sinuous pale-green Water-Crowfoot runners, Pondweed stalks & Elodea stems (>= 0.45)
//                          1 = River Water-Crowfoot (Ranunculus) long feathery hair-like emerald streaming tresses
//                          2 = Stream Pondweed (Potamogeton) ruffled translucent clasping lance leaves:
//                              variant < 0.55   -> translucent olive-emerald to amber-bronze lamina
//                              0.55..0.82       -> crisp pale-chartreuse parallel longitudinal veins (9623.jpg!)
//                              >= 0.82          -> emerging beaded tan-gold flower spike (9622.jpg!)
//                          3 = Waterweed (Elodea) dense bottle-brush whorls of 3-4 small curved bright lime-emerald leaves
//                          4 = River Water-Crowfoot surface-popping 5-petal snow-white blossoms (< 0.55) &
//                              luminous lemon-yellow buttercup stamen centers (>= 0.55)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const SUBMERGED_FLORA_STRIDE = 15;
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

export interface GeneratedSubmergedFloraCloud {
  data: Float32Array;
  pointCount: number;
  strandCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateSubmergedUnderwaterFlora(seed: number, view: SubmergedFloraView): GeneratedSubmergedFloraCloud {
  const rng = createRng(seed ^ 0x6c4a91d3);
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
  // SHARED HELPER 0: SUNLIT CHALK-STREAM GRAVEL BED & SMOOTH RIVER COBBLES (-0.72 m to -0.34 m)
  // ===========================================================================
  const emitStreambedGravel = (
    cx: number, cz: number,
    rx: number, rz: number,
    bedY: number, budget: number, cobbleCount: number, pSeed: number
  ) => {
    const nPts = Math.max(480, Math.round(budget * dens));
    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.36;
      const wx = cx + Math.cos(a) * rx * rf;
      const wz = cz + Math.sin(a) * rz * rf;
      const nM = fbm3(wx * 2.2 + 1.5, 0.2, wz * 2.2 - 2.3);
      const nF = fbm3(wx * 9.5 - 3.1, 0.5, wz * 9.5 + 4.4);
      const wy = bedY + (nM - 0.5) * 0.08 + (nF - 0.5) * 0.025;
      // Warm amber-olive river gravel & chalk pebbles visible through clear water (9620.jpg!)
      const st = mix(0.11, 0.30, nF * 0.55 + nM * 0.45);
      pushPt(wx, wy, wz, (nF - 0.5) * 0.25, 0.96, (nM - 0.5) * 0.25,
        st * 1.18, st * 1.00, st * 0.72, 0, 2, rRange(0.024, 0.036), 0.0, pSeed, 0.16);
    }

    const nCobbles = Math.max(6, Math.round(cobbleCount * sqrtDens));
    for (let c = 0; c < nCobbles; c++) {
      const ca = c * golden + rRange(-0.4, 0.4);
      const rf = mix(0.15, 0.88, rng());
      const px = cx + Math.cos(ca) * rx * rf;
      const pz = cz + Math.sin(ca) * rz * rf;
      const crx = rRange(0.06, 0.14), cry = crx * rRange(0.36, 0.55), crz = crx * rRange(0.72, 1.15);
      const tone = mix(0.14, 0.34, rng());
      const mossyTop = rng() < 0.45;
      const cPts = Math.max(20, Math.round(44 * sqrtDens));
      for (let k = 0; k < cPts; k++) {
        const u = (k + rng()) / cPts;
        const phi = Math.acos(clamp(1.0 - u, 0, 1));
        const th = k * golden;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        const sh = mix(0.62, 1.08, sy);
        const r = (mossyTop && sy > 0.65) ? 0.14 * sh : tone * sh * 1.12;
        const g = (mossyTop && sy > 0.65) ? 0.24 * sh : tone * sh * 0.98;
        const b = (mossyTop && sy > 0.65) ? 0.07 * sh : tone * sh * 0.78;
        pushPt(px + sx * crx, bedY + sy * cry, pz + sz * crz, sx * 0.55, Math.max(0.45, sy), sz * 0.55,
          r, g, b, 0, 2, rRange(0.014, 0.022), 0.0, pSeed, 0.26);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: RIVER WATER-CROWFOOT (RANUNCULUS FLUITANS — 9617, 9618, 9619, 9620.jpg!)
  //    Long pale-green sinuous trailing stems + dense streaming feathery emerald hair-like tresses
  //    sweeping downstream in parallel ribbons, popping crisp 5-petal white yellow-eyed blossoms onto y = 0.0!
  // ===========================================================================
  const emitCrowfootSurfaceBlossom = (fx: number, fy: number, fz: number, yaw: number, scale: number, pSeed: number) => {
    const sc = scale * 1.18;
    // Bright lemon-yellow buttercup stamen center (exact 9619, 9620.jpg!)
    for (let s = 0; s < 7; s++) {
      const sa = s * golden;
      const sr = (s === 0 ? 0.0 : 0.0055 * sc);
      pushPt(fx + Math.cos(sa) * sr, fy + 0.003 * sc, fz + Math.sin(sa) * sr,
        0.1, 0.99, 0.1, 0.96, 0.88, 0.10, 4, 8, 0.0062 * sc, 0.42, pSeed, 0.76);
    }

    // 5 crisp rounded cupped pure snow-white buttercup petals with faint lemon nectar base! (9619, 9620.jpg!)
    for (let p = 0; p < 5; p++) {
      const pa = yaw + (p / 5.0) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 1; k <= 4; k++) {
        const kt = k / 4.0;
        const rOut = (0.005 + kt * 0.017) * sc;
        const cupY = Math.pow(kt, 1.35) * 0.0055 * sc;
        const halfW = 0.0095 * sc * Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.94);
        const cols = (k === 2 || k === 3) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.72);
          // Faint warm yellow glow at inner base -> dazzling crisp snow-white outer rounded petal!
          const isBase = (k === 1);
          pushPt(fx + ca * rOut + sx * lat, fy + cupY, fz + sa * rOut + sz * lat,
            -ca * 0.25, 0.96, -sa * 0.25,
            isBase ? 0.98 : 0.99, isBase ? 0.95 : 1.00, isBase ? 0.48 : 0.98,
            4, 3, clamp(halfW * 1.15, 0.0062, 0.0102) * scale, 0.44, pSeed, 0.25);
        }
      }
    }
  };

  const emitWaterCrowfootBed = (
    cx: number, cz: number,
    bedY: number, flowAz: number,
    streamLen: number, widthSpread: number,
    runnerCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    if (withBed) {
      emitStreambedGravel(cx, cz, streamLen * 0.65, widthSpread * 1.25, bedY, 2600, 12, pSeed);
    }

    const nRunners = Math.max(12, Math.round(runnerCount * dens));
    for (let r = 0; r < nRunners; r++) {
      strandCount++;
      const rSeed = rng();
      // Anchor upstream near -0.42*streamLen, then stream gracefully downstream in undulating parallel ropes! (exact 9618.jpg!)
      const latOff = ((r / Math.max(1, nRunners - 1)) * 2.0 - 1.0) * widthSpread * 0.85 + rRange(-0.08, 0.08);
      const upOff = rRange(-0.48, -0.22) * streamLen;
      const ax = cx + fCos * upOff + sCos * latOff;
      const az = cz + fSin * upOff + sSin * latOff;
      const len = streamLen * rRange(0.72, 1.08);
      const wavePh = rng() * Math.PI * 2;
      const waveAmp = rRange(0.05, 0.14);
      const riseToSurface = rRange(-0.08, -0.025); // Trailing ribbons rise smoothly up just under the sunlit surface!

      const segs = Math.max(36, Math.round(len * 44.0 * sqrtDens));
      const evalRunner = (t: number) => {
        const dist = t * len;
        const wiggle = Math.sin(t * 7.2 + wavePh) * waveAmp * smoothstepJS(0.05, 0.75, t);
        // Anchored in gravel bed at t=0, sweeping rapidly upward with current buoyancy to skim right beneath y = 0.0!
        const y = mix(bedY + 0.03, riseToSurface, Math.pow(t, 0.45)) + Math.sin(t * 9.0 + wavePh) * 0.014;
        return {
          x: ax + fCos * dist + sCos * wiggle,
          y,
          z: az + fSin * dist + sSin * wiggle,
          flex: clamp(Math.pow(t, 0.85) * 0.92, 0.0, 0.95),
        };
      };

      // 1. Pale Yellow-Green Sinuous Main Crowfoot Stem Rope (distinct bright sunlit ropes visible in 9618.jpg!)
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const p = evalRunner(t);
        pushPt(p.x, p.y, p.z, 0.1, 0.98, 0.1,
          mix(0.28, 0.56, t), mix(0.48, 0.74, t), mix(0.12, 0.22, t),
          0, 7, mix(0.0085, 0.0056, t), p.flex, rSeed, 0.66);

        // 2. Feathery Bifurcating Hair-Like Submerged Emerald Leaf Tassels streaming downstream from stem nodes! (9618, 9619, 9620.jpg!)
        if (k > 2 && k % 2 === 0) {
          const nFilaments = 4;
          for (let fl = 0; fl < nFilaments; fl++) {
            const side = ((fl % 2 === 0) ? 1 : -1) * rRange(0.12, 0.48);
            const fLen = rRange(0.11, 0.24) * mix(0.65, 1.15, t);
            const fDepth = rRange(-0.045, 0.015);
            const hue = rng();
            const fSteps = 6;
            for (let m = 1; m <= fSteps; m++) {
              const mt = m / fSteps;
              const fx = p.x + fCos * (mt * fLen) + sCos * (side * Math.sin(mt * Math.PI * 0.78) * 0.12);
              const fy = clamp(p.y + fDepth * mt - mt * mt * 0.015, bedY + 0.02, -0.008);
              const fz = p.z + fSin * (mt * fLen) + sSin * (side * Math.sin(mt * Math.PI * 0.78) * 0.12);
              const sh = mix(0.68, 1.18, mt * 0.55 + hue * 0.45);
              // Rich dark-to-vibrant sunlit chalk-stream emerald threads (9618, 9619.jpg!)
              pushPt(fx, fy, fz, 0.15, 0.96, 0.15,
                mix(0.05, 0.16, hue) * sh,
                mix(0.32, 0.58, hue) * sh,
                mix(0.04, 0.10, hue) * sh,
                1, m === fSteps ? 15 : 14, mix(0.0075, 0.0046, mt),
                clamp(p.flex + mt * 0.12, 0.08, 1.0), rSeed, clamp(t * 0.7 + mt * 0.3, 0, 1));
            }
          }
        }

        // 3. Crisp Surface-Popping 5-Petal White Water-Crowfoot Blossoms on Short Emergent Pedicels! (exact 9617, 9618, 9619, 9620.jpg!)
        if (t > 0.22 && t < 0.94 && (k % 10 === 4) && rng() < 0.62) {
          const flX = p.x + sCos * rRange(-0.04, 0.04);
          const flZ = p.z + sSin * rRange(-0.04, 0.04);
          const flY = rRange(0.016, 0.042); // Pops cleanly above the y = 0.0 water plane!
          // Slender green flower pedicel rising from submerged runner through the water meniscus
          for (let j = 0; j < 5; j++) {
            const jt = j / 4.0;
            pushPt(mix(p.x, flX, jt), mix(p.y, flY, jt), mix(p.z, flZ, jt),
              0.2, 0.95, 0.2, 0.22, 0.52, 0.12, 0, 7, 0.0045, p.flex * 0.65, rSeed, 0.72);
          }
          emitCrowfootSurfaceBlossom(flX, flY, flZ, rng() * Math.PI * 2, rRange(0.88, 1.24), rng());
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: STREAM PONDWEED (POTAMOGETON PERFOLIATUS / CRISPUS — 9621, 9622, 9623.jpg!)
  //    Flexible olive-golden stems sweeping downstream, carrying undulating translucent bronze-emerald
  //    lance/clasping leaves etched with crisp pale parallel longitudinal veins & emerging beaded flower spikes!
  // ===========================================================================
  const emitPondweedLeaf = (
    px: number, py: number, pz: number,
    az: number, len: number, maxW: number,
    pitchUp: number, bronzeTint: number,
    flex: number, pSeed: number, bedY: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    const steps = 11;
    const dt = 1.0 / (steps - 1);
    const rufflePh = rng() * Math.PI * 2;

    for (let k = 0; k < steps; k++) {
      const ktBase = k * dt;
      // Elongated undulating Pondweed ribbon-lance profile (9622, 9623.jpg!)
      const wEnv = Math.sin(Math.pow(ktBase, 0.68) * Math.PI * 0.96);
      const halfW = maxW * 0.5 * clamp(wEnv, 0.18, 1.0);
      // 5 points across wide ruffled Pondweed leaf so the pale parallel longitudinal veins shine clearly! (exact 9623.jpg!)
      const cols = (k >= 1 && k <= steps - 2) ? 5 : 3;

      for (let c = 0; c < cols; c++) {
        const cf = (cols === 1) ? 0.0 : ((c / (cols - 1)) * 2.0 - 1.0); // -1..+1 across leaf width
        const kt = clamp(ktBase + ((c % 2 === 0) ? 0.0 : dt * 0.35), 0.0, 1.0);
        const outR = kt * len;
        // Signature sinusoidal crinkled/ruffled Potamogeton margin waves! (9621, 9623.jpg!)
        const ruffleY = Math.sin(kt * 11.0 + rufflePh) * (0.008 * Math.abs(cf)) + Math.sin(kt * Math.PI * 0.85) * (len * 0.10);
        const lat = cf * halfW;

        const wx = px + ca * outR + sx * lat;
        const wy = clamp(py + outR * pitchUp + ruffleY, bedY + 0.02, -0.008);
        const wz = pz + sa * outR + sz * lat;

        // Crisp pale-chartreuse parallel longitudinal veins running the full length of the translucent blade (c = center & mid-flanks — exact 9623.jpg!)
        const isVein = (cols === 5 && (c === 2 || c === 1 || c === 3) && (c === 2 || (k % 2 === 0)));
        const [nx, ny, nz] = normalize3(ca * 0.18 + sx * cf * 0.32, 0.94, sa * 0.18 + sz * cf * 0.32);

        let cr: number, cg: number, cb: number;
        if (isVein && c === 2) {
          // Bright luminous pale yellow-green central midrib vein (9623.jpg!)
          cr = 0.68; cg = 0.80; cb = 0.34;
        } else if (isVein) {
          // Fine pale parallel lateral longitudinal veins (9623.jpg!)
          cr = 0.52; cg = 0.68; cb = 0.24;
        } else {
          // Translucent olive-emerald blending into warm bronze-amber on mature/sunlit leaves (9622, 9623.jpg!)
          const sh = mix(0.82, 1.14, kt);
          cr = mix(0.14, 0.38, bronzeTint) * sh;
          cg = mix(0.42, 0.44, bronzeTint) * sh;
          cb = mix(0.07, 0.10, bronzeTint) * sh;
        }

        pushPt(wx, wy, wz, nx, ny, nz, cr, cg, cb,
          2, (k === steps - 1) ? 15 : 3, clamp(halfW * 0.62, 0.0062, 0.0135),
          clamp(flex + kt * 0.16, 0.06, 1.0), pSeed, isVein ? 0.70 : 0.30);
      }
    }
  };

  const emitStreamPondweedBed = (
    cx: number, cz: number,
    bedY: number, flowAz: number,
    streamLen: number, widthSpread: number,
    stemCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);
    const sCos = -fSin, sSin = fCos;

    if (withBed) {
      emitStreambedGravel(cx, cz, streamLen * 0.62, widthSpread * 1.25, bedY, 2600, 12, pSeed);
    }

    const nStems = Math.max(10, Math.round(stemCount * dens));
    for (let s = 0; s < nStems; s++) {
      strandCount++;
      const sSeed = rng();
      const rf = Math.sqrt((s + rng()) / nStems);
      const a = s * golden + rRange(-0.45, 0.45);
      const ax = cx + fCos * (-0.34 * streamLen + Math.cos(a) * streamLen * 0.24 * rf) + sCos * (Math.sin(a) * widthSpread * rf);
      const az = cz + fSin * (-0.34 * streamLen + Math.cos(a) * streamLen * 0.24 * rf) + sSin * (Math.sin(a) * widthSpread * rf);

      const len = streamLen * rRange(0.58, 0.96);
      const topY = rRange(-0.10, -0.025);
      const wavePh = rng() * Math.PI * 2;
      const bronzeTint = rng() < 0.42 ? rRange(0.35, 0.82) : rRange(0.0, 0.22);
      const segs = Math.max(28, Math.round(len * 40.0 * sqrtDens));

      const evalStem = (t: number) => {
        const dist = Math.pow(t, 1.18) * len;
        const wiggle = Math.sin(t * 5.8 + wavePh) * 0.08 * t;
        const y = mix(bedY + 0.03, topY, Math.pow(t, 0.56));
        return {
          x: ax + fCos * dist + sCos * wiggle,
          y,
          z: az + fSin * dist + sSin * wiggle,
          flex: clamp(Math.pow(t, 1.05) * 0.88, 0.0, 0.92),
        };
      };

      // 1. Flexible Pale Golden-Tan/Olive Cylindrical Pondweed Stem (exact 9621, 9622, 9623.jpg!)
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const p = evalStem(t);
        pushPt(p.x, p.y, p.z, 0.2, 0.95, 0.2,
          mix(0.46, 0.66, t), mix(0.48, 0.64, t), mix(0.20, 0.30, t),
          0, 7, mix(0.0085, 0.0058, t), p.flex, sSeed, 0.78);
      }

      // 2. Alternating Ruffled Translucent Parallel-Veined Clasping Pondweed Leaves trailing downstream! (9621, 9622, 9623.jpg!)
      const nLeaves = Math.max(7, Math.round(rRange(9, 14) * sqrtDens));
      for (let l = 0; l < nLeaves; l++) {
        const lt = mix(0.16, 0.96, l / Math.max(1, nLeaves - 1));
        const p = evalStem(lt);
        const side = (l % 2 === 0) ? 1.0 : -1.0;
        // Leaves splay alternately off the stem while sweeping gracefully downstream with the current!
        const leafAz = flowAz + side * rRange(0.24, 0.72);
        const lLen = rRange(0.14, 0.24) * mix(0.82, 1.10, lt);
        const lW = rRange(0.036, 0.058);
        emitPondweedLeaf(p.x, p.y, p.z, leafAz, lLen, lW, rRange(-0.08, 0.14),
          bronzeTint * mix(0.6, 1.0, lt), p.flex, sSeed, bedY);
      }

      // 3. Occasional Emerging Beaded Tan-Gold Pondweed Flower Spike poking near/just above the water surface! (exact 9622.jpg!)
      if (s % 4 === 0) {
        const tip = evalStem(0.92);
        const spLen = rRange(0.065, 0.105);
        for (let k = 0; k < 10; k++) {
          const kt = k / 9.0;
          const sx = tip.x + fCos * (kt * spLen * 0.72);
          const sy = mix(tip.y, 0.022, kt);
          const sz = tip.z + fSin * (kt * spLen * 0.72);
          pushPt(sx, sy, sz, 0.2, 0.96, 0.2,
            0.70, 0.60, 0.22, 2, 8, (k % 2 === 0) ? 0.0085 : 0.0058, 0.55, sSeed, 0.92);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 3: WATERWEED (ELODEA CANADENSIS / EGERIA DENSA — 9624, 9625, 9626.jpg!)
  //    Dense submarine bottle-brush forest of flexible stems tightly wrapped from base to apex
  //    in repeating whorls of 3–4 small curved bright lime-emerald translucent leaves!
  // ===========================================================================
  const emitElodeaForest = (
    cx: number, cz: number,
    bedY: number, flowAz: number,
    spreadX: number, spreadZ: number,
    stemCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    const fCos = Math.cos(flowAz), fSin = Math.sin(flowAz);

    if (withBed) {
      emitStreambedGravel(cx, cz, spreadX * 1.24, spreadZ * 1.24, bedY, 2600, 12, pSeed);
    }

    const nStems = Math.max(18, Math.round(stemCount * dens));
    for (let s = 0; s < nStems; s++) {
      strandCount++;
      const sSeed = rng();
      const rf = Math.sqrt((s + rng()) / nStems);
      const a = s * golden + rRange(-0.45, 0.45);
      const bx = cx + Math.cos(a) * spreadX * rf;
      const bz = cz + Math.sin(a) * spreadZ * rf;

      // Tall lush Elodea stems rising almost to the water surface and bending smoothly downstream! (9624, 9626.jpg!)
      const stemH = clamp(Math.abs(bedY) * rRange(0.68, 0.96), 0.34, 0.68);
      const sweep = stemH * rRange(0.42, 0.95);
      const driftAz = flowAz + rRange(-0.34, 0.34);
      const dCos = Math.cos(driftAz), dSin = Math.sin(driftAz);
      const wavePh = rng() * Math.PI * 2;
      const hue = rng();

      // Tightly spaced whorls every ~0.017 m along stem -> UNMISTAKABLE Elodea bottle-brush texture! (exact 9624, 9625, 9626.jpg!)
      const nWhorls = Math.max(16, Math.round((stemH + sweep * 0.45) * 34.0 * sqrtDens));
      for (let w = 0; w < nWhorls; w++) {
        const t = w / Math.max(1, nWhorls - 1);
        const arc = Math.pow(t, 1.55) * sweep;
        const wiggle = Math.sin(t * 5.0 + wavePh) * 0.025 * t;
        const wx = bx + dCos * arc - dSin * wiggle;
        const wy = clamp(bedY + 0.02 + t * stemH * (1.0 - t * 0.14), bedY + 0.02, -0.014);
        const wz = bz + dSin * arc + dCos * wiggle;
        const flex = clamp(Math.pow(t, 1.15) * 0.84, 0.0, 0.88);

        // Pale translucent yellow-green central Elodea stem core (9625.jpg!)
        pushPt(wx, wy, wz, 0.1, 0.98, 0.1,
          0.42, 0.62, 0.22, 0, 7, 0.0056, flex, sSeed, 0.86);

        // 4 small curved bright lime-emerald leaves radiating in a crisp tight whorl (rotated 45 deg each node — exact 9625, 9626.jpg!)
        const whorlYaw = w * 0.7854 + sSeed * 6.0;
        const lLen = rRange(0.020, 0.032) * mix(0.86, 1.12, Math.sin(t * Math.PI * 0.82));
        for (let l = 0; l < 4; l++) {
          const la = whorlYaw + (l / 4.0) * Math.PI * 2;
          const ca = Math.cos(la), sa = Math.sin(la);
          // 2 overlapping points per tiny lance leaf -> lush continuous curved bottle-brush bristle!
          for (let m = 1; m <= 2; m++) {
            const mt = m * 0.5;
            const outR = mt * lLen;
            // Characteristic slight downward/outward recurve of Elodea whorl leaves (9625.jpg!)
            const dropY = (m === 2) ? -0.0045 : 0.0025;
            const sh = mix(0.76, 1.24, t * 0.55 + mt * 0.30 + hue * 0.15);
            pushPt(wx + ca * outR, wy + dropY, wz + sa * outR,
              ca * 0.45, 0.86, sa * 0.45,
              mix(0.14, 0.32, t) * sh,
              mix(0.42, 0.68, t) * sh,
              mix(0.05, 0.12, t) * sh,
              3, m === 2 ? 15 : 3, m === 2 ? 0.0068 : 0.0082, flex, sSeed, t);
          }
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 4: MIXED STREAMBED RIFFLE (AUTHENTIC CLEAR-WATER CHALK STREAM ECOLOGY!)
  // ===========================================================================
  const buildMixedStreambedRiffle = (cx: number, cz: number) => {
    const pSeed = rng();
    const bedY = -0.62;
    const flowAz = 0.22; // Stream flows smoothly left-to-right / diagonally across frame!
    emitStreambedGravel(cx, cz, 1.55, 1.20, bedY, 3400, 16, pSeed);
    // Deep upstream left pocket: dense bottle-brush Elodea forest rising into sunlight
    emitElodeaForest(cx - 0.52, cz - 0.36, bedY, flowAz, 0.58, 0.46, 26, false);
    // Mid-channel riffle right: undulating parallel-veined Stream Pondweed ribbons sweeping downstream
    emitStreamPondweedBed(cx + 0.12, cz + 0.36, bedY, flowAz, 1.52, 0.44, 15, false);
    // Main central chalk-stream run: long streaming River Water-Crowfoot emerald tresses popping white blossoms onto y = 0.0!
    emitWaterCrowfootBed(cx + 0.06, cz - 0.06, bedY, flowAz, 1.95, 0.58, 22, false);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 3 SPECIES SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = -0.22, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.22, -0.02, -0.04];

  if (view === 'riffle') {
    buildMixedStreambedRiffle(0, 0);
    centerX = 0.04; centerY = -0.22; centerZ = 0.0; radius = 1.68;
    macroTarget = [0.26, -0.02, -0.04];
  } else if (view === 'crowfoot') {
    emitWaterCrowfootBed(0, 0, -0.58, 0.22, 2.05, 0.72, 28, true);
    centerX = 0.14; centerY = -0.18; centerZ = 0.04; radius = 1.56;
    macroTarget = [0.28, 0.00, 0.06];
  } else if (view === 'pondweed') {
    emitStreamPondweedBed(0, 0, -0.64, 0.22, 1.75, 0.68, 22, true);
    centerX = 0.10; centerY = -0.26; centerZ = 0.02; radius = 1.46;
    macroTarget = [0.18, -0.14, 0.02];
  } else if (view === 'elodea') {
    emitElodeaForest(0, 0, -0.66, 0.22, 0.86, 0.74, 42, true);
    centerX = 0.08; centerY = -0.32; centerZ = 0.02; radius = 1.24;
    macroTarget = [0.10, -0.24, 0.04];
  } else {
    emitWaterCrowfootBed(-1.55,  1.15, -0.58, 0.22, 1.65, 0.56, 20, true);
    emitStreamPondweedBed(1.55,  1.15, -0.62, 0.22, 1.50, 0.54, 16, true);
    emitElodeaForest(    -1.55, -1.15, -0.64, 0.22, 0.74, 0.62, 30, true);
    buildMixedStreambedRiffle(1.55, -1.15);
    centerX = 0; centerY = -0.24; centerZ = 0; radius = 3.25;
    macroTarget = [-1.35, -0.02, 1.18];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / SUBMERGED_FLORA_STRIDE,
    strandCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Dual-Sided Crystal-Clear Chalk Stream Water & Submerged Flora!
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

  // If camera dives into Underwater Eye (uCamPos.y < 0.0), render rich translucent emerald-teal underwater water column! (9621, 9624.jpg!)
  if (uCamPos.y < 0.0) {
    float up = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 deepCol = vec3(0.015, 0.062, 0.068);
    vec3 midCol  = vec3(0.042, 0.165, 0.185) * (0.35 + 0.65 * max(uSunDir.y + 0.25, 0.1));
    vec3 topCol  = mix(vec3(0.10, 0.36, 0.44), uZenithCol * 0.85, 0.45);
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
    sky = mix(uHorizonCol, vec3(0.02, 0.05, 0.04), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Crystal-Clear Dual-Sided Flowing Chalk-Stream Surface (y = 0.0)
//   Above water: ultra-clear sunlit stream (alpha 0.30..0.46 over plants!) with flowing riffle ripples & crisp sun glints (9617, 9618, 9620.jpg!)
//   Below water: shimmering Snell's window looking up at the bright blue sky through rippling water! (9621.jpg!)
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

  // Flowing directional chalk-stream ripples moving smoothly downstream along (+0.98, +0.22)!
  vec2 flowDir = vec2(0.976, 0.218);
  vec2 p1 = vWorldPos.xz * vec2(3.6, 6.8) - flowDir * (uTime * (0.65 + uFlow * 1.15));
  vec2 p2 = vWorldPos.xz * vec2(9.2, 8.0) - flowDir * (uTime * (1.05 + uFlow * 1.65)) + vec2(1.7, -3.1);
  vec2 p3 = vWorldPos.xz * vec2(21.0, 18.0) - flowDir * (uTime * (1.45 + uFlow * 2.05));
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.14 + uFlow * 0.18;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  // UNDERWATER VIEW (uCamPos.y < 0.0): Shimmering Snell's window bright sky overhead! (exact 9621.jpg!)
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
  float fresnel = clamp(0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 4.2), 0.0, 0.90);

  // Ultra-clear sunlit chalk-stream water so submerged emerald ribbons & river cobbles shine through crisply! (9617, 9618, 9620.jpg!)
  float bedN = noise2(vWorldPos.xz * 4.5);
  vec3 streamCol = mix(vec3(0.015, 0.048, 0.044), vec3(0.034, 0.088, 0.078), bedN) * (uSkyCol * 0.45 + uSunCol * max(L.y, 0.0) * 0.65);
  vec3 skyRefl = mix(uHorizonCol * 0.74, uZenithCol * 0.72, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
  float sunGlint = pow(max(dot(R, L), 0.0), 140.0) * 1.95 + pow(max(dot(R, L), 0.0), 28.0) * 0.10;
  float rippleSpark = smoothstep(0.66, 0.88, w2 * 0.55 + w3 * 0.45) * 0.14 * max(L.y + 0.2, 0.0);
  vec3 lit = mix(streamCol, skyRefl, fresnel * 0.68) + uSunCol * (sunGlint + rippleSpark);

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.48);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.46, 0.22 + w3 * 0.30, uAtlas, uGlyphCount);

  // Crystal-clear transparency (0.28 right over the streambed -> 0.88 further out / grazing angles) so underwater flora pops!
  float alpha = mix(0.28, 0.90, clamp(smoothstep(1.8, 7.2, r) + fresnel * 0.46, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Submerged Underwater Flora Shader (Downstream Current Waves + Live Caustics + 4-Season Phenology!) ---
const PURE_SUBMERGED_VS = `#version 300 es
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
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON SUBMERGED STREAM PHENOLOGY ---
  if (kind < 0.5) {
    // kind=0: Streambed gravel/cobbles (< 0.45), submerged stems (>= 0.45)
    if (variant >= 0.45 && win > 0.25) {
      // Pondweed stalks & Crowfoot runners shorten naturally in Winter cold
      if (variant >= 0.70 && variant < 0.82) {
        // Pondweed dies back low to dormant turions in Winter
        float live = 1.0 - smoothstep(0.82 + pSeed * 0.05, 0.92, uSeason);
        sizeScale = mix(0.35, 1.0, live);
        pos.y = mix(pos.y, min(pos.y, -0.45), win * 0.72);
      } else if (variant < 0.70 && pos.y > -0.10) {
        // Hide surface flower pedicels in Autumn/Winter
        float pedLive = smoothstep(0.14, 0.24, uSeason) * (1.0 - smoothstep(0.60, 0.72, uSeason));
        if (pedLive < 0.1) vDiscard = 1.0;
      }
    }
  } else if (kind < 1.5) {
    // kind=1: River Water-Crowfoot feathery emerald tresses
    albedo = mix(albedo, albedo * vec3(1.12, 1.20, 0.84), spr * 0.45);
    albedo = mix(albedo, vec3(0.14, 0.28, 0.08), aut * 0.62);
    albedo = mix(albedo, vec3(0.09, 0.20, 0.07), win * 0.75);
    if (win > 0.2 && variant > 0.55) {
      sizeScale = mix(1.0, 0.52, win);
    }
  } else if (kind < 2.5) {
    // kind=2: Stream Pondweed ruffled parallel-veined leaves (< 0.82) & emerging beaded flower spikes (>= 0.82)
    if (variant >= 0.82) {
      float spLive = smoothstep(0.26 + pSeed * 0.05, 0.36 + pSeed * 0.05, uSeason)
                   * (1.0 - smoothstep(0.62 + pSeed * 0.05, 0.72, uSeason));
      sizeScale = spLive;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      albedo = mix(albedo, albedo * vec3(1.06, 1.16, 0.86), spr * 0.40);
      // Warm translucent bronze-amber Autumn Pondweed!
      albedo = mix(albedo, vec3(0.46, 0.32, 0.08), aut * 0.76);
      float live = 1.0 - smoothstep(0.82 + pSeed * 0.06, 0.92, uSeason);
      sizeScale = mix(0.28, 1.0, live);
      if (sizeScale < 0.32 && pSeed > 0.35) vDiscard = 1.0;
    }
  } else if (kind < 3.5) {
    // kind=3: Waterweed (Elodea) hardy evergreen bottle-brush submarine forest!
    albedo = mix(albedo, albedo * vec3(1.14, 1.20, 0.82), spr * 0.45);
    albedo = mix(albedo, vec3(0.18, 0.32, 0.09), aut * 0.50);
    albedo = mix(albedo, vec3(0.10, 0.26, 0.10), win * 0.65);
  } else {
    // kind=4: River Water-Crowfoot 5-petal snow-white surface blossoms (peak late Spring & Summer: 0.16..0.68!)
    float bloomIn  = smoothstep(0.14 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.58 + pSeed * 0.06, 0.70 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  }

  // --- 2. TRAVELING DOWNSTREAM RIVER-CURRENT UNDULATION (SINUOUS STREAMING MOTION!) ---
  if (flex > 0.001) {
    float flowSpeed = 1.9 + uFlow * 3.4;
    float along = pos.x * 0.976 + pos.z * 0.218;
    float across = -pos.x * 0.218 + pos.z * 0.976;
    float w1 = sin(along * 2.8 - uTime * flowSpeed + across * 1.4);
    float w2 = cos(along * 5.2 - uTime * (flowSpeed * 1.35) - across * 2.2);
    float latAmp = (0.022 + uFlow * 0.068) * flex;
    float verAmp = (0.008 + uFlow * 0.026) * flex;

    if (pos.y > 0.0) {
      // Surface-popping Crowfoot blossoms bob gently without dipping beneath the surface!
      pos.x += (-0.218) * (latAmp * 0.36) * w1;
      pos.z += ( 0.976) * (latAmp * 0.36) * w1;
      pos.y = max(0.010, pos.y + verAmp * 0.25 * w2);
    } else {
      // Submerged ribbons stream & whip sinuously in the river current, staying beneath y = -0.006!
      pos.x += (-0.218) * latAmp * (w1 * 0.72 + w2 * 0.28) + 0.976 * (uFlow * 0.035 * flex);
      pos.z += ( 0.976) * latAmp * (w1 * 0.72 + w2 * 0.28) + 0.218 * (uFlow * 0.035 * flex);
      pos.y = min(-0.006, pos.y + verAmp * (w2 * 0.70 + w1 * 0.30));
    }
  }

  // --- 3. SUNLIT UNDERWATER CAUSTICS + DEPTH-BASED AQUATIC ABSORPTION (pos.y < 0.0) ---
  vec3 L = normalize(uSunDir);
  float subDepth = clamp(-pos.y, 0.0, 1.5);
  float isUnderwater = (pos.y < 0.0) ? 1.0 : 0.0;

  // Animated dancing chalk-stream sunlight caustics across river cobbles & submerged emerald ribbons!
  float cFlow = uTime * (0.9 + uFlow * 1.6);
  float caust1 = sin(pos.x * 9.5 + pos.z * 6.0 - cFlow) * sin(pos.x * 6.2 - pos.z * 8.8 - cFlow * 0.85);
  float caust2 = cos(pos.x * 13.0 - pos.z * 11.0 + cFlow * 1.15);
  float caustic = smoothstep(0.18, 0.92, caust1 * 0.65 + caust2 * 0.35 + 0.32)
                * isUnderwater * max(L.y, 0.0) * exp(-subDepth * 1.35);

  // Realistic red-channel underwater light attenuation (shallow water stays vibrant emerald; deeper bed cools to teal-olive)
  vec3 waterAbsorb = exp(-subDepth * vec3(1.15, 0.42, 0.56));
  albedo *= mix(vec3(1.0), waterAbsorb, isUnderwater * 0.78);

  vec3 N = normalize(aNormal);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isTranslucent = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isBlossom = (kind > 3.5) ? 1.0 : 0.0;
  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Translucent underwater backlit glow on Pondweed, Elodea & Water-Crowfoot ribbons (9621, 9624, 9625.jpg!)
  float leafGlow    = isTranslucent * (rim * 0.26 + backLight * 0.46) * max(L.y + 0.25, 0.0) * exp(-subDepth * 0.9);
  float blossomGlow = isBlossom * (rim * 0.22 + backLight * 0.38) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.016, 0.036, 0.030), uSkyCol * 0.36 + vec3(0.044, 0.072, 0.056), N.y * 0.5 + 0.5) * 0.48;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.20 + caustic * 0.62);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.32, 0.72, 0.18) * leafGlow * uSunCol
           + vec3(1.00, 0.98, 0.90) * blossomGlow * uSunCol;

  // Underwater distance visibility tint when camera is submerged in Underwater Eye!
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
  float maxPx = (kind < 0.5) ? 16.5 : ((kind > 0.5 && kind < 1.5) ? 10.5 : 14.5);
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

const PURE_SUBMERGED_FS = `#version 300 es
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

    if (vKind > 0.5 && vKind < 1.5) {
      // Feathery hair-like Water-Crowfoot filaments
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 0.5) {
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

export class SubmergedUnderwaterFloraLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: SubmergedFloraLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private floraProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private floraVao: WebGLVertexArrayObject;
  private floraVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedSubmergedFloraCloud;

  private orbitYaw = 0.36;
  private orbitPitch = 0.62;
  private orbitDist = 3.6;
  private orbitTarget: [number, number, number] = [0.04, -0.22, 0.0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: SubmergedFloraLabState = {
    seed: 20261229,
    view: 'riffle',
    seasonPhase: 0.46, // Summer Riffle: peak white Water-Crowfoot surface blooms, lush Pondweed & Elodea!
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: SubmergedFloraLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Submerged Underwater Flora Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.floraProg = compileProgram(gl, PURE_SUBMERGED_VS, PURE_SUBMERGED_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.floraVao = mkVao();
    this.floraVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateSubmergedUnderwaterFlora(this.state.seed, this.state.view);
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
    const rng = createRng(99983);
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
    const strideBytes = SUBMERGED_FLORA_STRIDE * 4;
    gl.bindVertexArray(this.floraVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.floraVbo);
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

  public regenerate(newSeed?: number, newView?: SubmergedFloraView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateSubmergedUnderwaterFlora(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: SubmergedFloraView): void {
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

  public setWeather(w: SubmergedFloraWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: SubmergedFloraTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: SubmergedFloraAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: SubmergedFloraCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.36;
      this.orbitPitch = 0.62; // Sunlit bank-side view looking down through crystal-clear flowing stream!
      this.orbitDist = r * 2.18;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.68;
      this.orbitDist = 0.72;
    } else if (preset === 'underwater') {
      // Dive directly beneath the water surface (negative pitch looking gently UP through swaying Elodea & Pondweed toward Snell's window!)
      this.orbitTarget = [cx, -0.26, cz];
      this.orbitYaw = 0.54;
      this.orbitPitch = -0.14;
      this.orbitDist = Math.min(1.65, r * 1.15);
    } else {
      this.orbitTarget = [cx, -0.18, cz];
      this.orbitYaw = 0.16;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.30, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      // Allow diving smoothly below the water plane (-0.28 rad) to inspect Underwater Eye!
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.30, 14.0);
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
    const eyeY = Math.max(-0.56, this.orbitTarget[1] + sp * this.orbitDist);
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

    // 2. 100% Pure 3D ASCII Submerged Underwater Flora + River Cobbles + Surface-Popping Crowfoot Blossoms
    gl.disable(gl.BLEND);
    gl.useProgram(this.floraProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.floraProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uFlow'), flow);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.floraProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.floraVao);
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
