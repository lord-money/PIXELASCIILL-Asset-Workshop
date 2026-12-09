// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 3. Floating Surface Plants
// Floating Surface Plants (calm stream backwaters & deeper damp valley pools, resting flush on y = 0.0 m):
//   1. White Water Lily (Nymphaea alba — large solid flat notched emerald pads with radial veins, subtle
//      burgundy rim flush, beaded water droplets, submerged anchoring petioles & multi-whorl snow-white
//      pointed star blooms with blazing golden stamen crowns — 9585, 9588.jpg)
//   2. Yellow Water Lily / Brandy-Bottle (Nuphar lutea — elongated oval-cordate floating pads with crisp
//      crisscrossing submerged petioles, natural late-summer golden-yellowing pads, stout stalks lifting
//      cupped golden brandy-bottle flowers & green flask seed pods — 9586, 9587.jpg)
//   3. Frogbit (Hydrocharis morsus-ranae — miniature heart-notched floating lily-like rosettes linked by
//      slender reddish/pale stolon runners & fine feathery submerged roots, accented with dainty 3-petal
//      snow-white yellow-eyed flowers — 9589, 9590, 9591.jpg)
//   4. Duckweed (Lemna minor — organic drifting micro-film of thousands of 2-to-3-lobed bright lime-emerald
//      frond rosettes hugging calm water edges with crisp ragged open-water channels & tiny pale flecks — 9592, 9593, 9594.jpg)
//   5. Mixed Backwater Pool (Natural calm valley pool uniting White & Yellow Water Lilies in deeper water,
//      linked Frogbit rosettes around the lily rim & lush lime-green Duckweed hugging the still margin!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), deep dark mirror-like calm backwater plane at y = 0.0 drawn AFTER the unified point
//     cloud (depth-tested, depthMask=false) so submerged petioles, stolons & feathery Frogbit roots peek through
//     translucent dark water while flush floating pads, blooms & duckweed stay crisp and luminous on top!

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

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y >= 0.005 = flush floating surface; y < 0.0 = submerged petioles, stolons & feathery roots!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = submerged petioles, Frogbit stolon runners & feathery roots (variant < 0.60),
//                              upright Yellow Lily flower stalks & glossy water droplets on pads (>= 0.60)
//                          1 = flat notched floating pads:
//                              variant < 0.34  -> White Water Lily circular notched emerald pads (burgundy rim)
//                              0.34..0.68      -> Yellow Water Lily oval-cordate pads (strong golden Autumn shift!)
//                              >= 0.68         -> Frogbit miniature heart-notched floating rosettes
//                          2 = Duckweed (Lemna minor) 2-to-3-lobed lime-emerald micro-film fronds (variant >= 0.88 = tiny pale flecks)
//                          3 = White Water Lily & Frogbit snow-white floating star blossoms:
//                              variant < 0.42  -> Pure snow-white pointed lotus petals (White Water Lily)
//                              0.42..0.72      -> Blazing golden-yellow stamen crown
//                              >= 0.72         -> Frogbit dainty 3-petal snow-white flower + yellow eye
//                          4 = Yellow Water Lily (Nuphar lutea) cupped golden brandy-bottle blooms (< 0.65) &
//                              green flask seed pods (>= 0.65)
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
  const rng = createRng(seed ^ 0x3b8e51a7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let padCount = 0;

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
  // SHARED HELPER 0: SUBMERGED SINUOUS WATER LILY PETIOLE (VISIBLE THROUGH DARK CLEAR WATER! 9587.jpg)
  // ===========================================================================
  const emitSubmergedPetiole = (
    px: number, pz: number,
    anchorX: number, anchorZ: number,
    depth: number, rad: number,
    col: [number, number, number], pSeed: number
  ) => {
    const segs = Math.max(8, Math.round(depth * 36.0 * sqrtDens));
    const bowPh = rng() * Math.PI * 2;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const wx = mix(px, anchorX, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * Math.cos(bowPh) * 0.05;
      const wy = -0.012 - t * depth;
      const wz = mix(pz, anchorZ, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * Math.sin(bowPh) * 0.05;
      pushPt(wx, wy, wz, 0.2, 0.94, 0.2,
        col[0], col[1], col[2], 0, 7, rad, (1.0 - t) * 0.25, pSeed, 0.24);
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: SOLID FLAT NOTCHED WATER LILY PAD (WHITE NYMPHAEA OR YELLOW NUPHAR — 9585, 9586, 9587, 9588.jpg!)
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
    const baseY = 0.009 + elevOffset; // Cleanly flush on top of y = 0.0 water plane!

    // Subtle submerged anchoring petiole descending from center hub to pool rhizome (9587.jpg!)
    emitSubmergedPetiole(cx, cz, anchorX, anchorZ, rRange(0.28, 0.44), 0.0068,
      isYellowSpecies ? [0.22, 0.16, 0.08] : [0.16, 0.14, 0.09], pSeed);

    const rings = Math.max(7, Math.round((rx > 0.16 ? 12 : 10) * sqrtDens));
    const burgundyRim = isYellowSpecies ? rRange(0.0, 0.18) : rRange(0.25, 0.72); // White Water Lily has iconic subtle purple-burgundy outer rim! (9585.jpg)
    const leafVar = isYellowSpecies ? (0.42 + goldenAge * 0.22) : 0.18;

    for (let rIdx = 0; rIdx <= rings; rIdx++) {
      const rf = rIdx / rings;
      const nAng = rIdx === 0 ? 1 : Math.max(10, Math.round(rIdx * 9.5));
      for (let j = 0; j < nAng; j++) {
        // Angle sweeps from +notchHalfAng around the full pad to 2*PI - notchHalfAng -> RAZOR-CRISP V-SHAPED SINUS NOTCH! (9585, 9587.jpg!)
        const a = (nAng === 1) ? Math.PI : mix(notchHalfAng, Math.PI * 2 - notchHalfAng, j / (nAng - 1));
        const edgeRipple = 1.0 + 0.022 * Math.sin(a * 7.0 + pSeed * 12.0);
        const rr = rf * edgeRipple;
        const lx = Math.cos(a) * rx * rr;
        const lz = Math.sin(a) * rz * rr;
        const wx = cx + lx * cyaw - lz * syaw;
        const wz = cz + lx * syaw + lz * cyaw;

        // Subtle upturned waterproof pad rim lip (+0.005 m) & shallow central petiole dimple (9585, 9586, 9588.jpg!)
        const rimLip = smoothstepJS(0.84, 1.0, rf) * 0.0055;
        const hubDimple = (1.0 - smoothstepJS(0.0, 0.18, rf)) * -0.0022;
        const waveCurl = Math.sin(a * 5.0 + pSeed * 9.0) * smoothstepJS(0.75, 1.0, rf) * 0.0025;
        const wy = baseY + rimLip + hubDimple + waveCurl;

        // Radial venation ribs (11–13 delicate slightly lighter veins fanning from the sinus hub — exact 9588.jpg!)
        const veinWave = Math.pow(0.5 + 0.5 * Math.cos(a * 13.0), 6.0) * smoothstepJS(0.08, 0.82, rf);
        const isRimEdge = (rf > 0.90);
        const isNotchEdge = (rIdx > 0 && (j === 0 || j === nAng - 1));
        const nTex = fbm3(wx * 9.5 + 2.1, 0.3, wz * 9.5 - 3.7);

        let cr: number, cg: number, cb: number;
        if (goldenAge > 0.55) {
          // Classic late-summer / autumn golden-yellowing lily pad with occasional russet-brown margin spots! (exact 9587.jpg!)
          const gMix = smoothstepJS(0.52, 0.96, goldenAge);
          cr = mix(0.28, 0.88, gMix);
          cg = mix(0.46, 0.74, gMix);
          cb = mix(0.06, 0.04, gMix);
          if (isRimEdge && nTex > 0.56) {
            cr *= 0.42; cg *= 0.32; cb *= 0.20;
          }
        } else if (isYellowSpecies) {
          // Yellow Water Lily (Nuphar lutea): rich sunlit olive-chartreuse emerald with pale yellowish-green central keel! (9586.jpg!)
          cr = mix(0.18, 0.28, nTex) + veinWave * 0.08;
          cg = mix(0.42, 0.56, nTex) + veinWave * 0.10;
          cb = mix(0.05, 0.09, nTex);
          if (isRimEdge && nTex > 0.68) { cr = 0.24; cg = 0.18; cb = 0.08; }
        } else {
          // White Water Lily (Nymphaea alba): lush deep glossy emerald with brighter radial veins & subtle purple-burgundy outer margin! (9585, 9588.jpg!)
          cr = mix(0.08, 0.16, nTex) + veinWave * 0.07;
          cg = mix(0.32, 0.48, nTex) + veinWave * 0.09;
          cb = mix(0.04, 0.09, nTex);
          if ((isRimEdge || isNotchEdge) && burgundyRim > 0.22) {
            cr = mix(cr, 0.30, burgundyRim * 0.72);
            cg = mix(cg, 0.14, burgundyRim * 0.62);
            cb = mix(cb, 0.22, burgundyRim * 0.68);
          }
        }

        // Gentle normal tilting slightly inward at upturned lip so sunlight catches the wet pad bevel!
        const lipTilt = smoothstepJS(0.84, 1.0, rf) * 0.24;
        const [nx, ny, nz] = normalize3(-Math.cos(a + yaw) * lipTilt, 1.0, -Math.sin(a + yaw) * lipTilt);
        const ptSz = clamp((rx / rings) * 1.48, 0.011, 0.025);
        pushPt(wx, wy, wz, nx, ny, nz, cr, cg, cb,
          1, (isRimEdge || isNotchEdge) ? 3 : 2, ptSz, 0.22, pSeed, leafVar);
      }
    }

    // Glossy beaded water droplets resting on the hydrophobic pad surface! (exact 9585, 9588.jpg!)
    if (withDroplets && rng() < 0.75) {
      const nDrops = Math.floor(rRange(4, 9));
      for (let d = 0; d < nDrops; d++) {
        const da = rRange(notchHalfAng + 0.35, Math.PI * 2 - notchHalfAng - 0.35);
        const dr = rRange(0.22, 0.78);
        const dlx = Math.cos(da) * rx * dr, dlz = Math.sin(da) * rz * dr;
        const dx = cx + dlx * cyaw - dlz * syaw;
        const dz = cz + dlx * syaw + dlz * cyaw;
        pushPt(dx, baseY + 0.0055, dz, 0.1, 0.99, 0.1,
          0.74, 0.88, 0.82, 0, 0, rRange(0.0055, 0.0095), 0.22, pSeed, 0.92);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: WHITE WATER LILY BLOSSOM (NYMPHAEA ALBA — MULTI-WHORL SNOW-WHITE STAR & GOLDEN CROWN! 9585, 9588.jpg!)
  // ===========================================================================
  const emitWhiteWaterLilyBlossom = (cx: number, cz: number, scale: number, yaw: number) => {
    const pSeed = rng();
    const baseY = 0.018;

    // 1. 4 Outer Greenish-White Calyx Sepals resting right on the water surface
    for (let s = 0; s < 4; s++) {
      const sa = yaw + (s / 4.0) * Math.PI * 2 + 0.35;
      const ca = Math.cos(sa), ss = Math.sin(sa);
      for (let k = 1; k <= 4; k++) {
        const kt = k / 4.0;
        const rOut = kt * 0.068 * scale;
        pushPt(cx + ca * rOut, baseY + kt * 0.005, cz + ss * rOut, ca * 0.2, 0.96, ss * 0.2,
          mix(0.28, 0.72, kt), mix(0.46, 0.78, kt), mix(0.22, 0.66, kt),
          3, 3, 0.011 * scale, 0.24, pSeed, 0.12);
      }
    }

    // 2. 3 Nested Sculptural Whorls of Pointed Pure Snow-White Cupped Lotus Petals! (8 outer + 8 mid + 7 inner = 23 petals! 9585, 9588.jpg!)
    const whorls: Array<{ n: number; len: number; maxW: number; lift: number; tilt: number; offA: number }> = [
      { n: 8, len: 0.072 * scale, maxW: 0.028 * scale, lift: 0.016 * scale, tilt: 0.25, offA: 0.0 },
      { n: 8, len: 0.062 * scale, maxW: 0.025 * scale, lift: 0.036 * scale, tilt: 0.56, offA: 0.39 },
      { n: 7, len: 0.050 * scale, maxW: 0.021 * scale, lift: 0.048 * scale, tilt: 0.82, offA: 0.20 },
    ];

    for (const wh of whorls) {
      for (let p = 0; p < wh.n; p++) {
        const pa = yaw + wh.offA + (p / wh.n) * Math.PI * 2 + rRange(-0.06, 0.06);
        const ca = Math.cos(pa), sa = Math.sin(pa);
        const sx = -sa, sz = ca;
        const steps = 6;
        for (let k = 1; k <= steps; k++) {
          const kt = k / steps;
          // Graceful inward-cupped pointed lotus petal silhouette!
          const rOut = (0.010 + Math.sin(kt * Math.PI * 0.54) * wh.len * (1.0 - wh.tilt * 0.34));
          const py = baseY + Math.pow(kt, 1.15) * wh.lift;
          // Pointed oval petal width: widest at mid-petal, tapering to a crisp lotus point at tip!
          const halfW = wh.maxW * 0.5 * Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.96);
          const cols = (k >= 2 && k <= 4) ? 3 : 1;
          const [nx, ny, nz] = normalize3(-ca * wh.tilt * 0.65, 0.90, -sa * wh.tilt * 0.65);

          for (let c = 0; c < cols; c++) {
            const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.74);
            // Warm creamy-ivory whisper at petal base -> dazzling snow-white at mid/tip (exact 9585, 9588.jpg!)
            const wr = mix(0.95, 1.00, kt);
            const wg = mix(0.93, 1.00, kt);
            const wb = mix(0.84, 0.99, kt);
            pushPt(cx + ca * rOut + sx * lat, py, cz + sa * rOut + sz * lat,
              nx, ny, nz, wr, wg, wb,
              3, k === steps ? 15 : 3, clamp(halfW * 1.12, 0.0068, 0.0125), 0.24, pSeed, 0.26);
          }
        }
      }
    }

    // 3. Blazing Dense Golden-Yellow Upright Stamen Crown! (exact 9585, 9588.jpg!)
    const nStamens = 46;
    for (let s = 0; s < nStamens; s++) {
      const f = (s + 0.3) / nStamens;
      const rf = Math.sqrt(f);
      const a = s * golden * 1.6;
      const r = rf * 0.022 * scale;
      const h = mix(0.020, 0.036, 1.0 - rf * 0.55) * scale;
      for (let m = 0; m < 2; m++) {
        const mt = m * 0.5 + 0.45;
        pushPt(cx + Math.cos(a) * r * (0.7 + mt * 0.45), baseY + 0.008 + h * mt, cz + Math.sin(a) * r * (0.7 + mt * 0.45),
          Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3,
          1.00, mix(0.76, 0.92, mt), mix(0.02, 0.12, mt),
          3, 8, (m === 1 ? 0.0054 : 0.0068) * scale, 0.26, pSeed, 0.56);
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: YELLOW WATER LILY / BRANDY-BOTTLE BLOSSOM & GREEN SEED FLASK (NUPHAR LUTEA — 9586.jpg!)
  // ===========================================================================
  const emitYellowBrandyBottleBloom = (cx: number, cz: number, scale: number, stalkH: number, isSeedPod: boolean) => {
    const pSeed = rng();
    // Smooth sturdy green aquatic stalk rising from submerged water (-0.28 m) to stalkH (+0.04..0.11 m above water! 9586.jpg!)
    const segs = 16;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const y = mix(-0.24, stalkH, t);
      pushPt(cx, y, cz, 0.2, 0.92, 0.2,
        mix(0.10, 0.22, t), mix(0.30, 0.52, t), mix(0.05, 0.08, t),
        0, 7, mix(0.0082, 0.0068, t), clamp((y + 0.05) * 2.5, 0.0, 0.36), pSeed, 0.72);
    }

    if (isSeedPod) {
      // Iconic green "brandy-bottle" flask seed capsule resting near water surface (9586.jpg bottom-left!)
      const podPts = 42;
      for (let i = 0; i < podPts; i++) {
        const u = (i + rng()) / podPts;
        const phi = Math.acos(clamp(1.0 - u * 1.9, -0.9, 1.0));
        const th = i * golden * 1.7;
        const sy = Math.cos(phi);
        const radEnv = sy > 0.2 ? mix(0.020, 0.011, (sy - 0.2) / 0.8) : 0.022 * Math.sin(phi);
        const r = radEnv * scale;
        pushPt(cx + Math.cos(th) * r, stalkH + (sy + 0.6) * 0.022 * scale, cz + Math.sin(th) * r,
          Math.cos(th) * 0.7, sy * 0.6 + 0.3, Math.sin(th) * 0.7,
          0.22, 0.44, 0.10, 4, 2, 0.0082 * scale, 0.26, pSeed, 0.82);
      }
      return;
    }

    // 5 Thick Rounded Cupped Buttercup-Yellow Globular Sepals forming the classic Nuphar goblet! (exact 9586.jpg!)
    const sc = scale * 1.15;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5.0) * Math.PI * 2 + pSeed * 6.0;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 1; k <= 5; k++) {
        const kt = k / 5.0;
        const rOut = Math.sin(kt * Math.PI * 0.62) * 0.028 * sc;
        const py = stalkH + Math.pow(kt, 0.92) * 0.032 * sc;
        const halfW = 0.018 * sc * Math.sin(kt * Math.PI * 0.92);
        const cols = (k >= 2 && k <= 4) ? 3 : 1;
        const [nx, ny, nz] = normalize3(ca * 0.65, 0.65, sa * 0.65);
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.74);
          // Warm green-gold sepal base -> intense glowing golden-yellow cupped rim! (9586.jpg!)
          pushPt(cx + ca * rOut + sx * lat, py, cz + sa * rOut + sz * lat,
            nx, ny, nz,
            mix(0.84, 1.00, kt), mix(0.76, 0.86, kt), mix(0.04, 0.02, kt),
            4, 3, clamp(halfW * 1.15, 0.0072, 0.0125), 0.30, pSeed, 0.28);
        }
      }
    }

    // Flat Star-Ridged Golden-Amber Stigma Disc & Stamen Ring nestled inside the goblet!
    for (let s = 0; s < 16; s++) {
      const a = s * golden;
      const r = Math.sqrt((s + 0.3) / 16.0) * 0.014 * sc;
      pushPt(cx + Math.cos(a) * r, stalkH + 0.018 * sc, cz + Math.sin(a) * r,
        0.1, 0.99, 0.1,
        0.92, 0.64, 0.04, 4, 8, 0.0062 * sc, 0.28, pSeed, 0.48);
    }
  };

  // ===========================================================================
  // SPECIES 3: FROGBIT (HYDROCHARIS MORSUS-RANAE — MINIATURE CONNECTED ROSETTES + FEATHERY ROOTS + 3-PETAL WHITE FLOWERS! 9589, 9590, 9591.jpg!)
  // ===========================================================================
  const emitFrogbitPad = (
    cx: number, cz: number,
    rad: number, yaw: number, pSeed: number
  ) => {
    padCount++;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const baseY = 0.008;
    const rings = 4;
    const notch = 0.42; // Wide heart-shaped Frogbit notch (exact 9589, 9591.jpg!)
    const bronzeTint = rng() < 0.24 ? rRange(0.28, 0.56) : 0.0; // Occasional warm coppery-olive older Frogbit pad (9589, 9591.jpg!)

    for (let rIdx = 0; rIdx <= rings; rIdx++) {
      const rf = rIdx / rings;
      const nA = rIdx === 0 ? 1 : (rIdx * 6 + 4);
      for (let j = 0; j < nA; j++) {
        const a = (nA === 1) ? Math.PI : mix(notch, Math.PI * 2 - notch, j / (nA - 1));
        const heart = 0.88 + 0.14 * Math.cos(a - Math.PI);
        const lx = Math.cos(a) * rad * rf * heart;
        const lz = Math.sin(a) * rad * rf * heart;
        const wx = cx + lx * cyaw - lz * syaw;
        const wz = cz + lx * syaw + lz * cyaw;
        const sh = mix(0.82, 1.14, rf * 0.65 + 0.2);
        const r = mix(0.16, 0.36, bronzeTint) * sh;
        const g = mix(0.46, 0.34, bronzeTint) * sh;
        const b = mix(0.10, 0.12, bronzeTint) * sh;
        pushPt(wx, baseY + smoothstepJS(0.8, 1.0, rf) * 0.0025, wz, 0.08, 0.99, 0.08,
          r, g, b, 1, rIdx === rings ? 3 : 2, clamp((rad / rings) * 1.48, 0.0062, 0.013), 0.24, pSeed, 0.84);
      }
    }
  };

  const emitFrogbitColony = (cx: number, cz: number, spreadR: number, rosetteCount: number) => {
    const pSeed = rng();
    const nRos = Math.max(5, Math.round(rosetteCount * dens));
    const centers: Array<[number, number]> = [];

    for (let i = 0; i < nRos; i++) {
      const f = (i + rng() * 0.6) / nRos;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.55;
      const rx = cx + Math.cos(a) * spreadR * rf;
      const rz = cz + Math.sin(a) * spreadR * rf;
      centers.push([rx, rz]);

      // 1. Delicate submerged feathery root curtain hanging beneath each Frogbit rosette! (exact 9589, 9591.jpg!)
      const nRoots = Math.max(3, Math.round(5 * sqrtDens));
      for (let rt = 0; rt < nRoots; rt++) {
        const ra = (rt / nRoots) * Math.PI * 2 + rng() * 0.5;
        const rLen = rRange(0.10, 0.22);
        for (let k = 0; k < 6; k++) {
          const kt = k / 5.0;
          pushPt(rx + Math.cos(ra) * (0.008 + kt * 0.024), -0.012 - kt * rLen, rz + Math.sin(ra) * (0.008 + kt * 0.024),
            0.1, 0.95, 0.1, 0.44, 0.46, 0.36, 0, 7, 0.0038, 0.30, pSeed, 0.32);
        }
      }

      // 2. Floating rosette of 4-5 miniature heart-notched Frogbit leaves on reddish underwater petioles! (exact 9589, 9590.jpg!)
      const nLeaves = Math.floor(rRange(4, 6));
      const baseYaw = rng() * Math.PI * 2;
      for (let l = 0; l < nLeaves; l++) {
        const la = baseYaw + (l / nLeaves) * Math.PI * 2 + rRange(-0.22, 0.22);
        const padRad = rRange(0.024, 0.044);
        const dist = padRad * rRange(0.95, 1.48);
        const lx = rx + Math.cos(la) * dist;
        const lz = rz + Math.sin(la) * dist;
        // Reddish-pink petiole connecting submerged rosette hub to floating heart notch! (9589, 9591.jpg!)
        for (let k = 0; k < 5; k++) {
          const kt = k / 4.0;
          pushPt(mix(rx, lx, kt), mix(-0.024, 0.002, kt), mix(rz, lz, kt),
            0.1, 0.96, 0.1, 0.46, 0.16, 0.14, 0, 7, 0.0040, 0.18, pSeed, 0.36);
        }
        emitFrogbitPad(lx, lz, padRad, la + Math.PI, rng());
      }

      // 3. Occasional dainty 3-petal snow-white Frogbit flower with golden center! (exact 9591.jpg!)
      if (i % 3 === 0) {
        const fy = 0.036;
        // Slender pinkish-green flower pedicel
        for (let k = 0; k < 4; k++) {
          pushPt(rx, mix(-0.012, fy, k / 3.0), rz, 0.1, 0.96, 0.1, 0.56, 0.24, 0.28, 0, 7, 0.0036, 0.22, pSeed, 0.78);
        }
        // Bright yellow center
        pushPt(rx, fy + 0.004, rz, 0.0, 1.0, 0.0, 0.98, 0.80, 0.06, 3, 8, 0.0062, 0.24, pSeed, 0.88);
        // 3 rounded overlapping snow-white cupped petals
        for (let p = 0; p < 3; p++) {
          const pa = baseYaw + (p / 3.0) * Math.PI * 2;
          const ca = Math.cos(pa), sa = Math.sin(pa);
          const sx = -sa, sz = ca;
          for (let m = 0; m < 4; m++) {
            const mt = (m + 1) / 4.0;
            const rOut = mt * 0.018;
            const cols = m === 2 ? 3 : 1;
            for (let c = 0; c < cols; c++) {
              const lat = cols === 1 ? 0.0 : ((c - 1) * 0.0068);
              pushPt(rx + ca * rOut + sx * lat, fy + mt * 0.005, rz + sa * rOut + sz * lat,
                -ca * 0.2, 0.97, -sa * 0.2, 0.98, 0.99, 0.97, 3, 3, 0.0074, 0.24, pSeed, 0.82);
            }
          }
        }
      }
    }

    // 4. Slender pale-reddish/whitish stolon runners linking neighboring Frogbit rosettes across the water! (exact 9589, 9590.jpg!)
    for (let i = 1; i < centers.length; i++) {
      // Connect each rosette to its nearest earlier neighbor
      let bestIdx = 0, bestD = 999;
      for (let j = 0; j < i; j++) {
        const d = Math.hypot(centers[i][0] - centers[j][0], centers[i][1] - centers[j][1]);
        if (d < bestD) { bestD = d; bestIdx = j; }
      }
      if (bestD < 0.65) {
        const [x0, z0] = centers[bestIdx], [x1, z1] = centers[i];
        const segs = Math.max(6, Math.round(bestD * 40.0));
        for (let k = 0; k < segs; k++) {
          const t = k / (segs - 1);
          pushPt(mix(x0, x1, t), -0.014 - Math.sin(t * Math.PI) * 0.016, mix(z0, z1, t),
            0.1, 0.96, 0.1, 0.52, 0.30, 0.24, 0, 7, 0.0038, 0.18, pSeed, 0.40);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: DUCKWEED MICRO-FILM (LEMNA MINOR — THOUSANDS OF 2-3-LOBED LIME-EMERALD FROND ROSETTES! 9592, 9593, 9594.jpg!)
  // ===========================================================================
  const emitDuckweedCarpet = (
    cx: number, cz: number,
    rx: number, rz: number,
    colonyBudget: number,
    isCrescentEdge: boolean
  ) => {
    const pSeed = rng();
    const nTries = Math.max(900, Math.round(colonyBudget * dens));
    const phase = rng() * Math.PI * 2;

    for (let i = 0; i < nTries; i++) {
      const f = (i + rng()) / nTries;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.42;
      const wx = cx + Math.cos(a) * rx * rf;
      const wz = cz + Math.sin(a) * rz * rf;

      // Crisp organic drifting surface film with dramatic open dark-water channels & ragged shoreline edges! (exact 9593, 9594.jpg!)
      const driftN = fbm3(wx * 2.2 + phase, 0.2, wz * 2.2 - phase * 0.7);
      const fineN  = fbm3(wx * 6.8 - 2.3, 0.4, wz * 6.8 + 4.1);
      let mask = driftN * 0.72 + fineN * 0.28 - rf * 0.24;
      if (isCrescentEdge) {
        // Hug calm outer backwater ring around the deeper lily pool!
        const ringBand = smoothstepJS(0.42, 0.68, rf) * (1.0 - smoothstepJS(0.88, 1.04, rf));
        mask = driftN * 0.70 + fineN * 0.30 - (1.0 - ringBand) * 0.58;
      }
      if (mask < 0.34) continue;

      // Individual 2-to-3-lobed miniature Lemna minor frond cluster (exact 9592.jpg macro silhouette!)
      const frondYaw = rng() * Math.PI * 2;
      const isPaleFleck = (rng() < 0.032); // Authentic ~3% tiny cream-white senescent fronds scattered in the lime carpet! (9593, 9594.jpg!)
      const lobes = (rng() < 0.62) ? 3 : 2;
      const baseSz = rRange(0.0056, 0.0094);
      const hue = rng();
      const cSeed = rng();

      for (let l = 0; l < lobes; l++) {
        const la = frondYaw + (l === 0 ? 0.0 : (l === 1 ? 2.15 : -2.15)) + rRange(-0.25, 0.25);
        const off = (l === 0) ? 0.0 : (baseSz * 0.92);
        const lobeSz = baseSz * (l === 0 ? 1.05 : rRange(0.70, 0.92));
        const fx = wx + Math.cos(la) * off;
        const fz = wz + Math.sin(la) * off;
        if (isPaleFleck && l === 0) {
          pushPt(fx, 0.0072, fz, 0.05, 0.99, 0.05,
            0.84, 0.88, 0.74, 2, 2, lobeSz, 0.26, cSeed, 0.92);
        } else {
          // Vivid electric lime-green -> fresh chartreuse-emerald! (exact 9592, 9593, 9594.jpg!)
          const sh = mix(0.78, 1.18, hue * 0.65 + (l === 0 ? 0.35 : 0.15));
          pushPt(fx, 0.0068 + (l === 0 ? 0.0008 : 0.0), fz, 0.08, 0.99, 0.08,
            mix(0.18, 0.34, hue) * sh,
            mix(0.50, 0.74, hue) * sh,
            mix(0.04, 0.10, hue) * sh,
            2, 2, lobeSz, 0.26, cSeed, 0.30 + hue * 0.45);
        }
      }
    }
  };

  // ===========================================================================
  // COMPOSITE STAND BUILDERS FOR EACH FLOATING SPECIES + MIXED BACKWATER POOL
  // ===========================================================================
  const buildWhiteWaterLilyCluster = (cx: number, cz: number, spreadR: number, padTotal: number, bloomTotal: number) => {
    const nPads = Math.max(8, Math.round(padTotal * dens));
    for (let i = 0; i < nPads; i++) {
      const f = (i + 0.35) / nPads;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const px = cx + Math.cos(a) * spreadR * rf;
      const pz = cz + Math.sin(a) * spreadR * rf;
      const rad = rRange(0.12, 0.21) * mix(1.06, 0.76, rf * 0.5);
      // Slight elevation stagger (0.000..0.006 m) so overlapping lily pads shingle cleanly without z-fighting!
      emitWaterLilyPad(px, pz, rad, rad * rRange(0.92, 1.04), rng() * Math.PI * 2,
        rRange(0.20, 0.30), false, 0.0, (i % 5) * 0.0014, true, cx, cz);
    }

    const nBlooms = Math.max(2, Math.round(bloomTotal * sqrtDens));
    for (let b = 0; b < nBlooms; b++) {
      const bf = (b + 0.35) / nBlooms;
      const ba = b * golden * 1.4 + 0.5;
      const br = spreadR * mix(0.12, 0.68, Math.sqrt(bf));
      emitWhiteWaterLilyBlossom(cx + Math.cos(ba) * br, cz + Math.sin(ba) * br, rRange(0.92, 1.24), rng() * Math.PI * 2);
    }
  };

  const buildYellowWaterLilyCluster = (cx: number, cz: number, spreadR: number, padTotal: number, bloomTotal: number) => {
    const nPads = Math.max(9, Math.round(padTotal * dens));
    for (let i = 0; i < nPads; i++) {
      const f = (i + 0.35) / nPads;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.48;
      const px = cx + Math.cos(a) * spreadR * rf;
      const pz = cz + Math.sin(a) * spreadR * rf;
      const rx = rRange(0.14, 0.23) * mix(1.06, 0.78, rf * 0.45);
      const rz = rx * rRange(0.72, 0.86); // Iconic elongated oval-cordate Yellow Water Lily pads! (9586.jpg!)
      // ~26% golden-yellowing pads for authentic late-summer / early-autumn variety (9587.jpg!)
      const goldenAge = (i % 4 === 0) ? rRange(0.62, 0.96) : rRange(0.0, 0.22);
      emitWaterLilyPad(px, pz, rx, rz, rng() * Math.PI * 2,
        rRange(0.22, 0.34), true, goldenAge, (i % 5) * 0.0014, true, cx, cz);
    }

    const nBlooms = Math.max(3, Math.round(bloomTotal * sqrtDens));
    for (let b = 0; b < nBlooms; b++) {
      const bf = (b + 0.3) / nBlooms;
      const ba = b * golden * 1.5 + 0.3;
      const br = spreadR * mix(0.14, 0.74, Math.sqrt(bf));
      const isPod = (b === nBlooms - 1 && nBlooms >= 4);
      emitYellowBrandyBottleBloom(cx + Math.cos(ba) * br, cz + Math.sin(ba) * br,
        rRange(0.92, 1.20), isPod ? 0.020 : rRange(0.055, 0.115), isPod);
    }
  };

  const buildMixedBackwaterPool = (cx: number, cz: number) => {
    // Deep calm backwater center: White & Yellow Water Lily clusters with floating star blooms & upright yellow goblets
    buildWhiteWaterLilyCluster(cx - 0.36, cz - 0.18, 0.62, 11, 3);
    buildYellowWaterLilyCluster(cx + 0.40, cz + 0.10, 0.64, 12, 4);
    // Sheltered quiet cove front-right: linked miniature Frogbit rosettes with delicate white 3-petal blooms
    emitFrogbitColony(cx - 0.14, cz + 0.62, 0.50, 13);
    // Still pool margins: vibrant lime-emerald Duckweed micro-film hugging the calm outer edge!
    emitDuckweedCarpet(cx, cz, 1.34, 1.20, 11500, true);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 FLOATING PLANTS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.04, centerZ = 0, radius = 1.42;
  let macroTarget: [number, number, number] = [-0.28, 0.04, -0.10];

  if (view === 'pool') {
    buildMixedBackwaterPool(0, 0);
    centerX = 0; centerY = 0.04; centerZ = 0.04; radius = 1.48;
    macroTarget = [-0.24, 0.04, -0.10];
  } else if (view === 'white_lily') {
    buildWhiteWaterLilyCluster(0, 0, 0.92, 20, 6);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 1.16;
    macroTarget = [0.06, 0.04, 0.08];
  } else if (view === 'yellow_lily') {
    buildYellowWaterLilyCluster(0, 0, 0.94, 22, 7);
    centerX = 0; centerY = 0.06; centerZ = 0; radius = 1.18;
    macroTarget = [0.08, 0.08, 0.06];
  } else if (view === 'frogbit') {
    emitFrogbitColony(0, 0, 0.82, 26);
    centerX = 0; centerY = 0.02; centerZ = 0; radius = 0.96;
    macroTarget = [0.06, 0.02, 0.08];
  } else if (view === 'duckweed') {
    emitDuckweedCarpet(0, 0, 1.06, 0.96, 15500, false);
    centerX = 0; centerY = 0.01; centerZ = 0; radius = 1.18;
    macroTarget = [0.16, 0.01, 0.14];
  } else {
    buildWhiteWaterLilyCluster(-1.42,  1.22, 0.68, 12, 3);
    buildYellowWaterLilyCluster(1.42,  1.22, 0.70, 13, 4);
    emitFrogbitColony(         -1.42, -1.22, 0.60, 11);
    emitDuckweedCarpet(         1.42, -1.22, 0.80, 0.72, 10500, false);
    centerX = 0; centerY = 0.04; centerZ = 0; radius = 2.72;
    macroTarget = [-1.36, 0.04, 1.24];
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
// Shaders — Pixel-ASCII Riparian Sky, Deep Dark Mirror Backwater & Pure 3D ASCII Floating Surface Plants!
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

// Calm Mirror-Like Deep Backwater Pool Surface (y = 0.0) — high-contrast dark olive-indigo pond water like 9585, 9586, 9590, 9594.jpg!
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

  // Ultra-calm sheltered backwater micro-ripples (ZERO fake concentric rings!)
  vec2 p1 = vWorldPos.xz * vec2(3.6, 5.2) + vec2(uTime * 0.16, uTime * 0.08);
  vec2 p2 = vWorldPos.xz * vec2(9.2, 7.4) - vec2(uTime * 0.12, -uTime * 0.22);
  vec2 p3 = vWorldPos.xz * vec2(19.0, 16.0) + vec2(uTime * 0.28, -uTime * 0.18);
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
  float fresnel = clamp(0.08 + 0.92 * pow(1.0 - max(dot(N, V), 0.0), 4.2), 0.0, 0.92);

  // Deep calm dark woodland-pond olive/espresso-indigo water so bright emerald lily pads, snow-white lilies & lime duckweed POP! (9585, 9586, 9593.jpg!)
  float depthNoise = noise2(vWorldPos.xz * 2.2);
  vec3 pondDeep = mix(vec3(0.010, 0.022, 0.018), vec3(0.022, 0.044, 0.032), depthNoise);
  vec3 waterBody = pondDeep * (uSkyCol * 0.38 + uSunCol * max(L.y, 0.0) * 0.54);

  // Shaded woodland sky reflection + crisp glassy sun glint
  vec3 skyRefl = mix(uHorizonCol, uZenithCol, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0)) * 0.72;
  float sunGlint = pow(max(dot(R, L), 0.0), 110.0) * 1.95 + pow(max(dot(R, L), 0.0), 22.0) * 0.14;
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.74) + uSunCol * sunGlint;

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.52);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.50, 0.20 + w3 * 0.26, uAtlas, uGlyphCount);

  // Translucent enough directly over submerged stems/roots (0.58 near center -> 0.95 further out) while keeping mirror depth!
  float alpha = mix(0.60, 0.95, clamp(smoothstep(0.9, 4.8, r) + fresnel * 0.36, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Floating Surface Plants Shader (Water-Flush Buoyant Bob + Waxy Pad Specular + 4-Season Phenology!) ---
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
  float aut = smoothstep(0.58 - pSeed * 0.08, 0.78 - pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON AQUATIC SURFACE PHENOLOGY ---
  if (kind < 0.5) {
    // kind=0: Submerged petioles/roots/stolons (< 0.60), upright Yellow Lily stalks & pad water droplets (>= 0.60)
    if (variant >= 0.60) {
      float emerge = smoothstep(0.14 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
      float dieOff = 1.0 - smoothstep(0.76 + pSeed * 0.06, 0.88 + pSeed * 0.04, uSeason);
      sizeScale = emerge * dieOff;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (kind < 1.5) {
    // kind=1: Water Lily Pads & Frogbit Rosettes!
    // Spring: young bronze-flushed pads uncurling slightly smaller; Summer: full lush emerald;
    // Autumn: classic 9587.jpg golden-yellowing & russet-spotted pads; Winter: die back to submerged rhizomes/turions!
    float emerge = smoothstep(0.06 + pSeed * 0.06, 0.24 + pSeed * 0.06, uSeason);
    float dieOff = 1.0 - smoothstep(0.82 + pSeed * 0.06, 0.94, uSeason);
    sizeScale = mix(0.62, 1.0, emerge) * dieOff;
    if (sizeScale < 0.12) vDiscard = 1.0;

    // Young Spring reddish-bronze flush on fresh pads
    albedo = mix(albedo, vec3(0.30, 0.24, 0.12), spr * 0.44);
    // Dramatic golden-yellowing & amber-russet Autumn pads (exact 9587.jpg!)
    vec3 autGold = mix(vec3(0.86, 0.72, 0.06), vec3(0.52, 0.34, 0.10), pSeed);
    albedo = mix(albedo, autGold, aut * 0.86);
  } else if (kind < 2.5) {
    // kind=2: Duckweed (Lemna minor) floating micro-film!
    // Expands rapidly in late Spring/Summer, thins into olive-amber streaks in Autumn, sparse dormant edge specks in Winter!
    float matCov = smoothstep(0.08 + pSeed * 0.10, 0.26 + pSeed * 0.10, uSeason)
                 * (1.0 - smoothstep(0.78 + pSeed * 0.10, 0.94, uSeason));
    if (matCov < 0.16 && pSeed > 0.22) vDiscard = 1.0;
    sizeScale = mix(0.70, 1.04, matCov);
    albedo = mix(albedo, vec3(0.40, 0.44, 0.12), aut * 0.65);
    albedo = mix(albedo, vec3(0.24, 0.30, 0.14), win * 0.75);
  } else if (kind < 3.5) {
    // kind=3: White Water Lily Star Blooms & Frogbit 3-Petal White Flowers (peak late Spring through Summer: 0.24..0.72!)
    float bloomIn  = smoothstep(0.22 + pSeed * 0.06, 0.34 + pSeed * 0.06, uSeason);
    float bloomOut = 1.0 - smoothstep(0.64 + pSeed * 0.06, 0.76 + pSeed * 0.05, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else {
    // kind=4: Yellow Water Lily (Nuphar) Golden Brandy-Bottle Blooms (< 0.65: 0.20..0.72) & Green Flask Seed Pods (>= 0.65: 0.48..0.88!)
    if (variant < 0.65) {
      float bloomIn  = smoothstep(0.18 + pSeed * 0.06, 0.30 + pSeed * 0.06, uSeason);
      float bloomOut = 1.0 - smoothstep(0.62 + pSeed * 0.06, 0.74 + pSeed * 0.05, uSeason);
      sizeScale = bloomIn * bloomOut;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      float podIn  = smoothstep(0.44 + pSeed * 0.05, 0.56 + pSeed * 0.05, uSeason);
      float podOut = 1.0 - smoothstep(0.80 + pSeed * 0.05, 0.90 + pSeed * 0.04, uSeason);
      sizeScale = podIn * podOut;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  }

  // --- 2. GENTLE BUOYANT WATER-SURFACE BOB & MICRO-DRIFT (FLUSH ABOVE y = 0.0!) ---
  if (flex > 0.001) {
    float w1 = sin(pos.x * 2.6 + pos.z * 2.1 - uTime * (1.2 + uWind * 2.4));
    float w2 = cos(pos.x * 4.2 - pos.z * 3.5 - uTime * (1.8 + uWind * 2.8));
    float bobY = (0.0018 + uWind * 0.0065) * flex * (w1 * 0.70 + w2 * 0.30);
    if (pos.y > 0.0) {
      // Never dip floating surface pads below y = 0.004!
      pos.y = max(0.0045, pos.y + bobY);
    }
    pos.x += (0.003 + uWind * 0.022) * flex * w1;
    pos.z += (0.003 + uWind * 0.018) * flex * w2;
  }

  // --- 3. UNDERWATER ATTENUATION FOR SUBMERGED PETIOLES, STOLONS & FEATHERY ROOTS (pos.y < 0.0) ---
  float subDepth = clamp(-pos.y * 3.4, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.46, 0.56, 0.44), subDepth * 0.72);
  albedo *= mix(1.0, 0.90, uWet * 0.42);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.55, 0.90, N.y) * smoothstep(0.005, 0.04, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.72);

  // --- 4. WAXY WATERPROOF LILY-PAD SPECULAR, LUMINOUS SNOW-WHITE PETALS & GOLDEN GLOW ---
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

  // Crisp glossy waterproof waxy sheen across Lily Pads & sparkling beaded water droplets (9585, 9588.jpg!)
  float padSpec   = (isPad * (0.38 + uWet * 0.36) + isDrop * 1.15) * pow(max(dot(N, H), 0.0), 26.0) * (1.0 - snowCoat);
  float whiteGlow = isWhiteFl * (rim * 0.24 + backLight * 0.44) * max(L.y + 0.25, 0.0);
  float yelGlow   = isYelFl * (rim * 0.26 + backLight * 0.46) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.016, 0.028, 0.020), uSkyCol * 0.34 + vec3(0.042, 0.062, 0.040), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.92, 0.99, 0.94) * padSpec * uSunCol
           + vec3(1.00, 0.99, 0.94) * whiteGlow * uSunCol
           + vec3(1.00, 0.88, 0.10) * yelGlow * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind > 1.5 && kind < 2.5) ? 9.5 : ((kind < 1.5) ? 16.5 : 13.5);
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 1.7, maxPx);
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
      // Crisp oval Duckweed micro-fronds!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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
    seasonPhase: 0.48, // Summer Bloom: peak snow-white star lilies, golden brandy-bottles, frogbit flowers & lime duckweed!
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
      this.orbitPitch = 0.64; // Elevated pond-side angle showcasing notched lily pads, lotus blooms & dark calm water!
      this.orbitDist = r * 2.24;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.56;
      this.orbitDist = 0.58;
    } else if (preset === 'water') {
      // Skimming pond-level view showcasing upright yellow brandy-bottle stalks & floating white lotus stars!
      this.orbitTarget = [cx, cy + 0.02, cz];
      this.orbitYaw = 0.54;
      this.orbitPitch = 0.16;
      this.orbitDist = r * 1.88;
    } else {
      // Top-down botanical overhead view (like 9585, 9590, 9593.jpg!)
      this.orbitTarget = [cx, 0.0, cz];
      this.orbitYaw = 0.24;
      this.orbitPitch = 1.44;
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

    // 2. 100% Pure 3D ASCII Floating Surface Plants (flush pads/blooms/duckweed above y=0 + submerged petioles/roots below y=0)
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

    // 3. Calm Mirror-Like Deep Backwater Surface (y = 0.0, blends cleanly over submerged stems/roots while depth-tested behind floating pads!)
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
