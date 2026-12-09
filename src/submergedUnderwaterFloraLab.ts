// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 4. Submerged Underwater Flora
// Submerged Underwater Flora (streambed -1.8 m to -0.2 m visible through translucent flowing river water):
//   1. River Water-Crowfoot (Ranunculus fluitans / R. aquatilis — long trailing pale-green stems & dense
//      feathery hair-like emerald-green tassels streaming downstream in undulating ribbons with the current,
//      popping crisp 5-petal snow-white yellow-eyed buttercup blossoms right onto the surface — 9617, 9618, 9619, 9620.jpg)
//   2. Stream Pondweed (Potamogeton perfoliatus / P. crispus / P. nodosus — flexible pale amber-green stems
//      rising from the gravel bed with broad undulating ruffled translucent olive-emerald to bronze ribbon
//      leaves striped with pale-gold parallel longitudinal veins & small surface flower spikes — 9621, 9622, 9623.jpg)
//   3. Waterweed (Elodea canadensis — dense underwater thickets of curving bottlebrush shoots arching with
//      the current, packed tightly with repeating 3-to-4-leaf whorls of bright translucent emerald-lime
//      slightly recurved oblong leaves & sunlit golden-green tips — 9624, 9625, 9626.jpg)
//   4. Mixed Streambed Drift (Authentic chalk-stream gravel & cobble riverbed combining streaming Water-Crowfoot
//      ribbons with surface blossoms, broad veined Stream Pondweed plumes & dense arching Elodea beds!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), pebbled chalk-stream riverbed with animated sunlit underwater caustics, traveling
//     downstream river-current ribbon wave physics, crystal-clear translucent flowing water plane at y = 0.0
//     (with Snell's window underside when camera dips into Underwater Eye view!), surface-popping Water-Crowfoot
//     blossoms & full 4-season aquatic phenology!

export type SubmergedFloraView = 'all' | 'drift' | 'crowfoot' | 'pondweed' | 'elodea';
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
//   loc0: aPos   (vec3) -> x, y, z  (y < 0.0 = submerged gravel riverbed & streaming ribbons; y > 0.0 = surface Crowfoot blooms!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = pebbled river gravel bed & smooth cobbles (variant < 0.45),
//                              submerged trailing Crowfoot/Pondweed/Elodea stems & pedicels (>= 0.45)
//                          1 = River Water-Crowfoot finely dissected feathery emerald-green hair tassels
//                          2 = Stream Pondweed broad undulating ruffled leaves with pale-gold parallel veins
//                              (variant >= 0.85 = tiny tan Pondweed flower spikes)
//                          3 = Waterweed (Elodea) dense 3-to-4-leaf bottlebrush whorls (variant: base -> sunlit tip!)
//                          4 = River Water-Crowfoot tiny crisp 5-petal snow-white blossoms popping onto y = +0.02 m
//                              (variant < 0.65 = snow-white petals; >= 0.65 = bright golden-yellow center stamens)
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
  const rng = createRng(seed ^ 0x6c4a82e9);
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
  // SHARED HELPER 0: SUBMERGED CHALK-STREAM GRAVEL & COBBLE RIVERBED (y = -0.82 m to -0.58 m)
  // ===========================================================================
  const emitRiverbedShoal = (
    cx: number, cz: number,
    rx: number, rz: number,
    bedY: number, budget: number, cobbleCount: number, pSeed: number
  ) => {
    const nPts = Math.max(480, Math.round(budget * dens));
    const phase = rng() * Math.PI * 2;
    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.35;
      const wob = 1.0 + 0.14 * Math.sin(a * 2.0 + phase) + 0.08 * Math.cos(a * 3.0 - phase);
      const wx = cx + Math.cos(a) * rx * wob * rf;
      const wz = cz + Math.sin(a) * rz * wob * rf;
      const nM = fbm3(wx * 2.2 + 3.1, 0.2, wz * 2.2 - 1.7);
      const nF = fbm3(wx * 9.5 - 2.1, 0.5, wz * 9.5 + 4.3);
      const wy = bedY + (1.0 - rf * rf) * 0.075 + (nM - 0.5) * 0.065 + (nF - 0.5) * 0.025;
      const sh = mix(0.11, 0.30, nF * 0.52 + nM * 0.48);
      pushPt(wx, wy, wz, (nF - 0.5) * 0.28, 0.96, (nM - 0.5) * 0.28,
        sh * 1.16, sh * 0.96, sh * 0.72, 0, 2, rRange(0.022, 0.034), 0.0, pSeed, 0.20);
    }

    const nCobbles = Math.max(6, Math.round(cobbleCount * sqrtDens));
    for (let c = 0; c < nCobbles; c++) {
      const ca = c * golden + rRange(-0.4, 0.4);
      const rf = mix(0.16, 0.88, rng());
      const px = cx + Math.cos(ca) * rx * rf;
      const pz = cz + Math.sin(ca) * rz * rf;
      const py = bedY + (1.0 - rf * rf) * 0.06;
      const crx = rRange(0.055, 0.125), cry = crx * rRange(0.32, 0.50), crz = crx * rRange(0.70, 1.15);
      const colTone = mix(0.14, 0.36, rng());
      const mossy = rng() < 0.35;
      const cPts = Math.max(22, Math.round(48 * sqrtDens));
      for (let k = 0; k < cPts; k++) {
        const u = (k + rng()) / cPts;
        const phi = Math.acos(clamp(1.0 - u, 0, 1));
        const th = k * golden;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        const shade = mix(0.60, 1.12, sy);
        const cr = (mossy && sy > 0.55) ? colTone * 0.65 * shade : colTone * 1.12 * shade;
        const cg = (mossy && sy > 0.55) ? colTone * 1.25 * shade : colTone * 1.00 * shade;
        const cb = (mossy && sy > 0.55) ? colTone * 0.45 * shade : colTone * 0.80 * shade;
        pushPt(px + sx * crx, py + sy * cry, pz + sz * crz, sx * 0.55, Math.max(0.45, sy), sz * 0.55,
          cr, cg, cb, 0, 2, rRange(0.014, 0.021), 0.0, pSeed, 0.28);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: RIVER WATER-CROWFOOT (RANUNCULUS FLUITANS / R. AQUATILIS — 9617, 9618, 9619, 9620.jpg!)
  //    Long trailing pale-green stems & dense feathery hair-like emerald tassels streaming downstream (+X),
  //    popping crisp 5-petal snow-white yellow-eyed blossoms right onto y = +0.025 m!
  // ===========================================================================
  const emitCrowfootSurfaceBlossom = (fx: number, fy: number, fz: number, yaw: number, scale: number, pSeed: number) => {
    const sc = scale * 1.28; // Crisp unmistakable 5-petal white buttercup-like star on rushing water! (9617, 9618, 9619, 9620.jpg!)
    // Bright lemon-gold stamen ring & greenish-yellow center boss (exact 9620.jpg!)
    pushPt(fx, fy + 0.004, fz, 0.0, 1.0, 0.0, 0.72, 0.86, 0.16, 4, 0, 0.0062 * sc, 0.52, pSeed, 0.78);
    for (let s = 0; s < 7; s++) {
      const sa = (s / 7.0) * Math.PI * 2 + yaw;
      pushPt(fx + Math.cos(sa) * 0.0065 * sc, fy + 0.0045, fz + Math.sin(sa) * 0.0065 * sc,
        Math.cos(sa) * 0.2, 0.98, Math.sin(sa) * 0.2,
        1.00, 0.86, 0.08, 4, 8, 0.0054 * sc, 0.52, pSeed, 0.84);
    }
    // 5 rounded slightly cupped pure snow-white petals with tiny golden honey-nectar base! (9619, 9620.jpg!)
    for (let p = 0; p < 5; p++) {
      const pa = yaw + (p / 5.0) * Math.PI * 2 + rRange(-0.08, 0.08);
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      for (let k = 1; k <= 3; k++) {
        const kt = k / 3.0;
        const rOut = (0.005 + kt * 0.017) * sc;
        const lift = kt * 0.0045 * sc;
        const cols = (k === 2) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * 0.0058 * sc);
          const isNectar = (k === 1);
          pushPt(fx + ca * rOut + sx * lat, fy + lift, fz + sa * rOut + sz * lat,
            -ca * 0.2, 0.97, -sa * 0.2,
            isNectar ? 0.98 : 0.99, isNectar ? 0.92 : 1.00, isNectar ? 0.42 : 0.98,
            4, 3, (k === 2 ? 0.0082 : 0.0068) * sc, 0.52, pSeed, 0.26);
        }
      }
    }
  };

  const emitWaterCrowfootStreamBed = (
    cx: number, cz: number,
    bedY: number, ribbonCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    if (withBed) {
      emitRiverbedShoal(cx + 0.35, cz, 1.65, 1.05, bedY, 2200, 12, pSeed);
    }

    // Multiple undulating braided emerald-green ribbon plumes anchored upstream (-X) & streaming far downstream (+X)! (9618, 9617.jpg!)
    const nRibbons = Math.max(12, Math.round(ribbonCount * dens));
    for (let r = 0; r < nRibbons; r++) {
      strandCount++;
      const sSeed = rng();
      const laneZ = cz + mix(-0.62, 0.62, (r + rng()) / nRibbons) + rRange(-0.06, 0.06);
      const rootX = cx - rRange(0.72, 1.12);
      const rootY = bedY + rRange(0.0, 0.08);
      const streamLen = rRange(1.55, 2.55);
      // Rise swiftly from gravel bed to hover just below the rippling water surface (-0.015 to -0.14 m) like 9618.jpg!
      const surfDepth = -rRange(0.016, 0.14);
      const wigglePh = rng() * Math.PI * 2;
      const wiggleAmp = rRange(0.045, 0.125);

      const segs = Math.max(30, Math.round(streamLen * 28.0 * sqrtDens));
      const evalRibbon = (t: number) => {
        const rise = 1.0 - Math.pow(1.0 - t, 2.35);
        return {
          x: rootX + t * streamLen,
          y: mix(rootY, surfDepth, rise) + Math.sin(t * 7.0 + wigglePh) * 0.016 * t,
          z: laneZ + Math.sin(t * 5.2 + wigglePh) * wiggleAmp * t,
          flex: clamp(Math.pow(t, 0.85), 0.08, 1.0),
        };
      };

      // 1. Long Pale-Chartreuse/Cream Trailing Underwater Stem (signature bright strands weaving through 9618.jpg!)
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const p = evalRibbon(t);
        const isBrightStrand = (r % 3 === 0);
        pushPt(p.x, p.y, p.z, 0.0, 0.98, 0.15,
          isBrightStrand ? mix(0.32, 0.56, t) : mix(0.14, 0.28, t),
          isBrightStrand ? mix(0.54, 0.72, t) : mix(0.34, 0.50, t),
          isBrightStrand ? mix(0.12, 0.20, t) : mix(0.06, 0.10, t),
          0, 7, mix(0.011, 0.0072, t), p.flex, sSeed, 0.68);
      }

      // 2. Dense Streaming Feathery Hair-Leaf Tassels fanned downstream from every node! (exact 9618, 9619, 9620.jpg!)
      const nTassels = Math.max(10, Math.round(streamLen * 9.5 * sqrtDens));
      for (let n = 1; n < nTassels; n++) {
        const nt = n / nTassels;
        const node = evalRibbon(nt);
        const nHairs = Math.max(4, Math.round(7 * sqrtDens));
        const tasselLen = rRange(0.14, 0.26) * mix(0.75, 1.15, nt);
        const isDarkDeep = (node.y < -0.10);

        for (let h = 0; h < nHairs; h++) {
          const spreadZ = ((h / Math.max(1, nHairs - 1)) * 2.0 - 1.0) * rRange(0.042, 0.082);
          const spreadY = rRange(-0.030, 0.022);
          const hSegs = 5;
          for (let m = 1; m <= hSegs; m++) {
            const mt = m / hSegs;
            const hx = node.x + mt * tasselLen;
            const hy = Math.min(-0.008, node.y + spreadY * mt);
            const hz = node.z + spreadZ * Math.pow(mt, 0.78);
            const tone = mix(0.72, 1.18, mt * 0.65 + (isDarkDeep ? 0.0 : 0.28));
            // Lush dark-forest-to-vibrant-emerald feathery filaments (with subtle olive-amber sunlit tips like 9619.jpg!)
            pushPt(hx, hy, hz, 0.05, 0.96, spreadZ * 2.0,
              mix(0.045, 0.14, mt) * tone,
              mix(0.24, 0.50, mt) * tone,
              mix(0.035, 0.075, mt) * tone,
              1, m === hSegs ? 15 : 14, mix(0.0095, 0.0062, mt), clamp(node.flex + mt * 0.08, 0.12, 1.0),
              sSeed, clamp(nt * 0.6 + mt * 0.4, 0.0, 1.0));
          }
        }

        // 3. Popping Snow-White 5-Petal Water-Crowfoot Blossoms emerging through surface tension! (exact 9617, 9618, 9619, 9620.jpg!)
        if (node.y > -0.16 && nt > 0.22 && nt < 0.92 && ((r + n) % 3 === 0)) {
          const flX = node.x + rRange(0.02, 0.08);
          const flZ = node.z + rRange(-0.04, 0.04);
          const flY = rRange(0.016, 0.042); // Perched crisply above y = 0.0 water plane!
          // Slender upright green flower pedicel piercing the water surface! (9618, 9620.jpg!)
          for (let k = 0; k < 6; k++) {
            const kt = k / 5.0;
            pushPt(mix(node.x, flX, kt), mix(node.y, flY, kt), mix(node.z, flZ, kt),
              0.1, 0.98, 0.1, 0.20, 0.52, 0.10, 0, 7, 0.0054, node.flex * 0.72, sSeed, 0.82);
          }
          emitCrowfootSurfaceBlossom(flX, flY, flZ, rng() * Math.PI * 2, rRange(0.86, 1.18), sSeed);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: STREAM PONDWEED (POTAMOGETON — BROAD UNDULATING VEINED RIBBON LEAVES! 9621, 9622, 9623.jpg!)
  // ===========================================================================
  const emitPondweedVeinedLeaf = (
    px: number, py: number, pz: number,
    az: number, len: number, maxW: number,
    bronzeTint: number, flex: number, pSeed: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    const steps = 11;
    const ruffPh = rng() * Math.PI * 2;
    const dt = 1.0 / (steps - 1);

    for (let k = 0; k < steps; k++) {
      const tBase = k * dt;
      const wEnv = Math.sin(Math.pow(tBase, 0.68) * Math.PI * 0.96);
      const halfW = maxW * 0.5 * clamp(wEnv, 0.18, 1.0);
      // 5 columns across broad translucent Potamogeton blade so pale parallel veins read sharply! (exact 9623.jpg!)
      const cols = (halfW > 0.013 && tBase > 0.10 && tBase < 0.86) ? 5 : ((tBase > 0.05 && tBase < 0.92) ? 3 : 1);

      for (let c = 0; c < cols; c++) {
        const cNorm = (cols === 1) ? 0.0 : ((c / (cols - 1)) * 2.0 - 1.0); // -1..+1
        const t = clamp(tBase + (c % 2 === 0 ? 0.0 : dt * 0.35), 0.0, 1.0);
        const outR = t * len;
        // Signature Potamogeton wavy ruffled leaf margin & gentle fluid S-undulation! (9621, 9622, 9623.jpg!)
        const waveY = Math.sin(t * 7.5 + ruffPh) * 0.012 + Math.abs(cNorm) * Math.sin(t * 14.0 + ruffPh) * 0.008;
        const lat = cNorm * halfW;

        const wx = px + ca * outR + sx * lat;
        const wy = Math.min(-0.010, py + waveY - t * 0.012);
        const wz = pz + sa * outR + sz * lat;

        // Crisp luminous pale-gold longitudinal parallel veins (midrib cNorm=0 + twin lateral ribs |cNorm|=0.5)! (exact 9623.jpg!)
        const isVein = (cols === 5 && (c === 1 || c === 2 || c === 3))
                     ? (c === 2 || (Math.abs(cNorm) > 0.42 && Math.abs(cNorm) < 0.58))
                     : (cols === 3 && c === 1);
        const sh = isVein ? 1.24 : mix(0.86, 1.08, t);
        const cr = (isVein ? mix(0.46, 0.58, bronzeTint) : mix(0.14, 0.42, bronzeTint)) * sh;
        const cg = (isVein ? mix(0.68, 0.60, bronzeTint) : mix(0.42, 0.36, bronzeTint)) * sh;
        const cb = (isVein ? 0.16 : mix(0.06, 0.08, bronzeTint)) * sh;

        const [nx, ny, nz] = normalize3(ca * 0.16 + sx * cNorm * 0.32, 0.94, sa * 0.16 + sz * cNorm * 0.32);
        pushPt(wx, wy, wz, nx, ny, nz, cr, cg, cb,
          2, k === steps - 1 ? 15 : 3, clamp(halfW * (cols === 5 ? 0.62 : 0.96), 0.0068, 0.0155),
          clamp(flex + t * 0.14, 0.12, 1.0), pSeed, clamp(0.18 + bronzeTint * 0.55, 0.0, 0.80));
      }
    }
  };

  const emitStreamPondweedBed = (
    cx: number, cz: number,
    bedY: number, shootCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    if (withBed) {
      emitRiverbedShoal(cx + 0.25, cz, 1.48, 1.05, bedY, 2200, 12, pSeed);
    }

    const nShoots = Math.max(10, Math.round(shootCount * dens));
    for (let s = 0; s < nShoots; s++) {
      strandCount++;
      const sSeed = rng();
      const rf = Math.sqrt((s + rng()) / nShoots);
      const a = s * golden + rRange(-0.4, 0.4);
      const rx = cx - 0.52 + Math.cos(a) * 0.58 * rf;
      const rz = cz + Math.sin(a) * 0.68 * rf;
      const ry = bedY + rRange(0.0, 0.07);

      const shootLen = rRange(1.05, 1.85);
      const topY = -rRange(0.018, 0.16);
      const driftZ = rRange(-0.18, 0.18);
      const bowPh = rng() * Math.PI * 2;
      const bronzeTint = (s % 4 === 0) ? rRange(0.42, 0.78) : rRange(0.0, 0.28);

      const segs = Math.max(26, Math.round(shootLen * 26.0 * sqrtDens));
      const evalShoot = (t: number) => {
        const rise = 1.0 - Math.pow(1.0 - t, 1.75);
        return {
          x: rx + Math.pow(t, 1.18) * shootLen,
          y: mix(ry, topY, rise),
          z: rz + driftZ * t + Math.sin(t * 4.5 + bowPh) * 0.06 * t,
          flex: clamp(Math.pow(t, 0.92), 0.06, 0.96),
        };
      };

      // 1. Pale Golden-Straw Flexible Cylindrical Pondweed Stem (exact 9621, 9622, 9623.jpg!)
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const p = evalShoot(t);
        pushPt(p.x, p.y, p.z, 0.1, 0.96, 0.1,
          mix(0.42, 0.68, t), mix(0.46, 0.66, t), mix(0.18, 0.28, t),
          0, 7, mix(0.0105, 0.0072, t), p.flex, sSeed, 0.64);
      }

      // 2. Alternating Clasping Broad Undulating Veined Ribbon Leaves along upper 75% of stem! (9621, 9622, 9623.jpg!)
      const nLeaves = Math.max(6, Math.round(shootLen * 6.5 * sqrtDens));
      for (let l = 0; l < nLeaves; l++) {
        const lt = mix(0.22, 0.96, l / Math.max(1, nLeaves - 1));
        const p = evalShoot(lt);
        const side = (l % 2 === 0) ? 1.0 : -1.0;
        // Sweep downstream (+X) with alternating left/right clasps like 9622, 9623.jpg!
        const leafAz = side * rRange(0.24, 0.68);
        const leafLen = rRange(0.16, 0.28) * mix(0.82, 1.12, lt);
        const leafW = rRange(0.042, 0.068);
        emitPondweedVeinedLeaf(p.x, p.y, p.z, leafAz, leafLen, leafW, bronzeTint, p.flex, sSeed);
      }

      // 3. Occasional Small Pale-Gold Pondweed Flower Spike near the water surface (exact 9622.jpg!)
      if (s % 4 === 0 && topY > -0.10) {
        const tip = evalShoot(0.94);
        for (let k = 0; k < 10; k++) {
          const kt = k / 9.0;
          const aFl = k * golden * 2.0;
          pushPt(tip.x + kt * 0.075 + Math.cos(aFl) * 0.008, Math.min(0.012, tip.y + kt * 0.032), tip.z + Math.sin(aFl) * 0.008,
            0.1, 0.98, 0.1, 0.72, 0.66, 0.26, 2, 8, 0.0078, 0.82, sSeed, 0.92);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 3: WATERWEED (ELODEA CANADENSIS — DENSE ARCHING BOTTLEBRUSH WHORLS! 9624, 9625, 9626.jpg!)
  // ===========================================================================
  const emitElodeaWaterweedBed = (
    cx: number, cz: number,
    bedY: number, shootCount: number, withBed: boolean
  ) => {
    const pSeed = rng();
    if (withBed) {
      emitRiverbedShoal(cx + 0.15, cz, 1.32, 1.05, bedY, 2200, 11, pSeed);
    }

    const nShoots = Math.max(18, Math.round(shootCount * dens));
    for (let s = 0; s < nShoots; s++) {
      strandCount++;
      const sSeed = rng();
      const rf = Math.sqrt((s + rng()) / nShoots);
      const a = s * golden + rRange(-0.45, 0.45);
      const rx = cx - 0.28 + Math.cos(a) * 0.76 * rf;
      const rz = cz + Math.sin(a) * 0.72 * rf;
      const ry = bedY + rRange(0.0, 0.06);

      // Dense arching bottlebrush shoots curving gracefully downstream (exact 9624, 9626.jpg!)
      const hRise = rRange(0.42, 0.68);
      const downstreamLean = rRange(0.32, 0.78);
      const latLean = rRange(-0.18, 0.18);
      const segs = Math.max(18, Math.round(28 * sqrtDens));

      const evalStem = (t: number) => {
        const bend = Math.pow(t, 1.65);
        return {
          x: rx + bend * downstreamLean,
          y: Math.min(-0.025, ry + Math.pow(t, 0.85) * hRise),
          z: rz + bend * latLean,
          flex: clamp(Math.pow(t, 1.15) * 0.88, 0.04, 0.92),
        };
      };

      // 1. Pale Translucent Greenish-Cream Central Elodea Stem (exact 9625.jpg!)
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const p = evalStem(t);
        pushPt(p.x, p.y, p.z, 0.1, 0.96, 0.1,
          mix(0.32, 0.56, t), mix(0.46, 0.68, t), mix(0.14, 0.20, t),
          0, 7, mix(0.0085, 0.0060, t), p.flex, sSeed, 0.62);
      }

      // 2. Signature Repeating 3-to-4-Leaf Whorls tightly stacked up every Elodea shoot! (exact 9624, 9625, 9626.jpg!)
      const nWhorls = Math.max(14, Math.round(26 * sqrtDens));
      const whorlBaseA = rng() * Math.PI * 2;
      for (let w = 1; w < nWhorls; w++) {
        const wt = w / (nWhorls - 1);
        const p = evalStem(wt);
        // Tighter crown rosette at growing shoot apex (wt > 0.85 — exact 9624.jpg bright bottlebrush tips!)
        const nLeaves = (wt > 0.84) ? 4 : 3;
        const leafLen = rRange(0.028, 0.044) * mix(0.88, 1.06, Math.sin(wt * Math.PI * 0.85));
        const rotA = whorlBaseA + w * 1.05;

        for (let l = 0; l < nLeaves; l++) {
          const la = rotA + (l / nLeaves) * Math.PI * 2 + rRange(-0.14, 0.14);
          const ca = Math.cos(la), sa = Math.sin(la);
          // 2 overlapping points per small recurved oblong Elodea leaf -> crisp individual bottlebrush whorl blades!
          for (let m = 1; m <= 2; m++) {
            const mt = m * 0.5;
            const outR = mt * leafLen;
            // Slight characteristic downward recurve near leaf tip (exact 9625, 9626.jpg!)
            const recurveY = (m === 1 ? 0.003 : -0.005) + (wt > 0.85 ? 0.008 : 0.0);
            const brightTip = smoothstepJS(0.65, 1.0, wt);
            const sh = mix(0.76, 1.24, wt * 0.65 + mt * 0.35);
            pushPt(p.x + ca * outR, Math.min(-0.015, p.y + recurveY), p.z + sa * outR,
              ca * 0.35, 0.90, sa * 0.35,
              mix(0.10, 0.32, brightTip) * sh,
              mix(0.36, 0.66, brightTip) * sh,
              mix(0.04, 0.10, brightTip) * sh,
              3, m === 2 ? 15 : 3, m === 1 ? 0.0105 : 0.0085, clamp(p.flex + 0.06, 0.06, 0.95),
              sSeed, clamp(wt, 0.0, 1.0));
          }
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 4: MIXED STREAMBED DRIFT (CHALK-STREAM GRAVEL BED WITH ALL 3 SUBMERGED SPECIES!)
  // ===========================================================================
  const buildMixedStreambedDrift = (cx: number, cz: number, bedY: number) => {
    const pSeed = rng();
    emitRiverbedShoal(cx + 0.25, cz, 1.85, 1.32, bedY, 2800, 16, pSeed);
    // Center fast run: long feathery River Water-Crowfoot ribbons popping white 5-petal stars onto the surface!
    emitWaterCrowfootStreamBed(cx - 0.05, cz - 0.04, bedY, 16, false);
    // Left deeper run: broad ruffled veined Stream Pondweed undulating cleanly in the current!
    emitStreamPondweedBed(cx - 0.12, cz - 0.62, bedY - 0.04, 11, false);
    // Right gravel shoal flank: dense arching bottlebrush Elodea Waterweed thicket!
    emitElodeaWaterweedBed(cx + 0.18, cz + 0.66, bedY + 0.03, 28, false);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 BEDS SHOWCASE!)
  // ===========================================================================
  const defaultBedY = -0.78;
  let centerX = 0.22, centerY = -0.34, centerZ = 0, radius = 1.62;
  let macroTarget: [number, number, number] = [0.24, -0.04, -0.02];

  if (view === 'drift') {
    buildMixedStreambedDrift(0, 0, defaultBedY);
    centerX = 0.22; centerY = -0.32; centerZ = 0.02; radius = 1.72;
    macroTarget = [0.22, -0.02, -0.04];
  } else if (view === 'crowfoot') {
    emitWaterCrowfootStreamBed(0, 0, -0.68, 22, true);
    centerX = 0.30; centerY = -0.24; centerZ = 0; radius = 1.56;
    macroTarget = [0.32, 0.01, 0.02]; // Close-up on surface white 5-petal blossoms & feathery streaming hair-leaves!
  } else if (view === 'pondweed') {
    emitStreamPondweedBed(0, 0, -0.82, 18, true);
    centerX = 0.26; centerY = -0.36; centerZ = 0; radius = 1.48;
    macroTarget = [0.34, -0.14, 0.04]; // Close-up on ruffled broad leaves with pale-gold parallel longitudinal veins!
  } else if (view === 'elodea') {
    emitElodeaWaterweedBed(0, 0, -0.74, 46, true);
    centerX = 0.14; centerY = -0.36; centerZ = 0; radius = 1.32;
    macroTarget = [0.16, -0.24, 0.04]; // Close-up on dense repeating 3-4-leaf bottlebrush whorls!
  } else {
    emitWaterCrowfootStreamBed(-1.75,  1.35, -0.68, 16, true);
    emitStreamPondweedBed(      1.75,  1.35, -0.80, 14, true);
    emitElodeaWaterweedBed(    -1.75, -1.35, -0.74, 34, true);
    buildMixedStreambedDrift(   1.75, -1.35, -0.76);
    centerX = 0.18; centerY = -0.34; centerZ = 0; radius = 3.55;
    macroTarget = [-1.45, 0.01, 1.35];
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
// Shaders — Dual-Perspective Sky/Underwater Column, Crystal Flowing Stream Water & Caustic Submerged Flora!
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
  vec3 sky;

  if (uCamPos.y < 0.0) {
    // Rich sunlit underwater blue-teal water column when inspecting from Underwater Eye! (exact 9621, 9624.jpg!)
    float upU = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 deepTeal = vec3(0.020, 0.115, 0.145);
    vec3 midTeal  = vec3(0.055, 0.280, 0.340);
    vec3 topBlue  = vec3(0.18, 0.56, 0.72);
    sky = mix(deepTeal, midTeal, smoothstep(0.15, 0.62, upU));
    sky = mix(sky, topBlue, smoothstep(0.62, 0.96, upU));
    // Soft sunlit underwater shafts
    float shaft = noise2(vec2(rd.x * 5.0 + uTime * 0.15, rd.z * 5.0)) * smoothstep(0.0, 0.85, rd.y);
    sky += uSunCol * shaft * 0.08;
    sky *= (0.28 + 0.72 * max(uSunDir.y + 0.25, 0.15));
  } else {
    float up = clamp(rd.y, 0.0, 1.0);
    sky = mix(uHorizonCol, uZenithCol, pow(up, 0.48));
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
      sky = mix(uHorizonCol, vec3(0.025, 0.068, 0.072), clamp(-rd.y * 4.5, 0.0, 1.0));
    }
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.50, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Crystal-Clear Flowing Chalk-Stream Surface (y = 0.0):
//   - Viewed from ABOVE: crystal translucent directly over the submerged flora (alpha 0.24..0.48) with crisp flowing
//     sunlit stream ripples so submerged ribbons & gravel shine vividly underneath while Crowfoot blossoms float above!
//   - Viewed from UNDERWATER (uCamPos.y < 0.0): authentic Snell's Window sky dome & silver-rippled total-internal-reflection ceiling! (9621.jpg!)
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

  // Flowing river current ripples streaming swiftly in +X!
  float flowSpd = 0.65 + uWind * 0.75;
  vec2 p1 = vWorldPos.xz * vec2(2.6, 5.8) - vec2(uTime * flowSpd, uTime * 0.10);
  vec2 p2 = vWorldPos.xz * vec2(7.8, 11.2) - vec2(uTime * flowSpd * 1.35, -uTime * 0.24);
  vec2 p3 = vWorldPos.xz * vec2(18.0, 22.0) - vec2(uTime * flowSpd * 1.7, uTime * 0.30);
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);

  float ripAmp = 0.14 + uWind * 0.18;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp;
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  if (uCamPos.y < 0.0) {
    // UNDERWATER VIEW: looking UP at rippling Snell's Window sky ceiling! (exact 9621.jpg!)
    vec3 Ndown = -N;
    float cosTheta = max(dot(Ndown, V), 0.0);
    float snell = smoothstep(0.42, 0.74, cosTheta);
    vec3 snellSky = mix(uHorizonCol, uZenithCol, clamp(cosTheta, 0.0, 1.0)) * 1.15;
    vec3 tirSilver = vec3(0.06, 0.26, 0.34) * (0.45 + 0.55 * w2) + vec3(0.42, 0.68, 0.78) * smoothstep(0.62, 0.88, w1 * 0.5 + w3 * 0.5) * 0.5;
    vec3 lit = mix(tirSilver, snellSky, snell);
    lit = lit / (lit + vec3(0.85));
    vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
    srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.42, 0.22 + w2 * 0.25, uAtlas, uGlyphCount);
    outColor = vec4(srgb, mix(0.84, 0.52, snell));
    return;
  }

  // ABOVE-WATER VIEW: crystal-clear translucent chalk stream revealing submerged ribbons clearly underneath!
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 4.0), 0.0, 0.90);

  vec3 riverDepth = mix(vec3(0.014, 0.048, 0.044), vec3(0.022, 0.068, 0.072), w1);
  vec3 waterBody  = riverDepth * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.62);

  vec3 skyRefl = mix(uHorizonCol * 0.76, uZenithCol * 0.74, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
  float sunGlint = pow(max(dot(R, L), 0.0), 150.0) * 1.75 + pow(max(dot(R, L), 0.0), 32.0) * 0.08;
  float rippleStreak = smoothstep(0.64, 0.88, w2 * 0.55 + w3 * 0.45) * 0.14 * max(L.y + 0.2, 0.0);

  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.68) + uSunCol * (sunGlint + rippleStreak);

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.42);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.48, 0.22 + w3 * 0.30, uAtlas, uGlyphCount);

  // Crystal-clear window directly over the submerged flora (0.28..0.52) -> opaque reflective river further out!
  float alpha = mix(0.28, 0.94, clamp(smoothstep(1.2, 5.2, r) + fresnel * 0.52, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Submerged Underwater Flora Shader (Downstream Current Wave + Animated Caustics + 4-Season Phenology!) ---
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
uniform float uWind; // Drives river current speed!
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

  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.34, 0.48, uSeason));
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON SUBMERGED RIVER PHENOLOGY ---
  if (kind < 0.5) {
    if (variant >= 0.78) {
      // Water-Crowfoot flower pedicels appear with Spring/Summer blossoms
      float fl = smoothstep(0.16 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason)
               * (1.0 - smoothstep(0.60 + pSeed * 0.05, 0.72 + pSeed * 0.04, uSeason));
      sizeScale = fl;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (variant >= 0.45 && win > 0.25) {
      // Submerged stems shorten closer to the gravel bed in deep Winter
      pos.y = mix(pos.y, min(pos.y, -0.45), win * 0.65);
    }
  } else if (kind < 1.5) {
    // kind=1: River Water-Crowfoot feathery streaming tassels (vivid lime-emerald Spring -> lush emerald Summer -> dark olive Autumn -> low Winter mats)
    albedo = mix(albedo, albedo * vec3(1.16, 1.24, 0.82), spr * 0.45);
    albedo = mix(albedo, vec3(0.14, 0.26, 0.06), aut * 0.65);
    albedo = mix(albedo, vec3(0.08, 0.18, 0.06), win * 0.80);
    if (win > 0.25) {
      pos.y = mix(pos.y, min(pos.y, -0.42), win * 0.72);
      if (pSeed > 0.48 && win > 0.6) vDiscard = 1.0;
    }
  } else if (kind < 2.5) {
    // kind=2: Stream Pondweed broad ruffled veined leaves (emerald -> warm bronze-amber Autumn -> dies back to winter rhizomes!)
    albedo = mix(albedo, albedo * vec3(1.12, 1.18, 0.85), spr * 0.35);
    albedo = mix(albedo, vec3(0.46, 0.32, 0.08), aut * 0.78);
    float winDie = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.92, uSeason);
    float sprUp  = smoothstep(0.06 + pSeed * 0.06, 0.20 + pSeed * 0.06, uSeason);
    sizeScale = mix(0.25, 1.0, sprUp * winDie);
    if (sprUp * winDie < 0.10 && pSeed > 0.24) vDiscard = 1.0;
  } else if (kind < 3.5) {
    // kind=3: Waterweed (Elodea) hardy evergreen underwater bottlebrushes!
    albedo = mix(albedo, albedo * vec3(1.14, 1.22, 0.80), spr * 0.42);
    albedo = mix(albedo, vec3(0.18, 0.32, 0.08), aut * 0.55);
    albedo = mix(albedo, vec3(0.12, 0.24, 0.08), win * 0.75);
    if (win > 0.30) pos.y = mix(pos.y, min(pos.y, -0.34), win * 0.55);
  } else {
    // kind=4: River Water-Crowfoot tiny 5-petal snow-white surface blossoms (peak late Spring through Summer: 0.16..0.72!)
    float bloomIn  = smoothstep(0.16 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.60 + pSeed * 0.05, 0.72 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  }

  // --- 2. TRAVELING DOWNSTREAM RIVER-CURRENT RIBBON WAVE (+X FLOW!) ---
  if (flex > 0.001) {
    float spd = 2.0 + uWind * 3.4;
    float ph1 = pos.x * 2.8 - uTime * spd + pSeed * 6.2831;
    float ph2 = pos.x * 5.2 + pos.z * 2.4 - uTime * (spd * 1.45);
    float waveZ = (0.022 + uWind * 0.075) * flex * (sin(ph1) * 0.72 + cos(ph2) * 0.28);
    float waveY = (0.008 + uWind * 0.026) * flex * cos(ph1 * 1.15);
    pos.z += waveZ;
    if (kind > 3.5) {
      // Surface-popping Water-Crowfoot blossoms bob cleanly right above y = 0.009!
      pos.y = max(0.010, pos.y + waveY * 0.45);
      pos.x += waveZ * 0.35;
    } else if (pos.y < 0.0) {
      // Keep submerged ribbons strictly below the water surface (-0.008 m)!
      pos.y = min(-0.008, pos.y + waveY);
    }
  }

  // --- 3. UNDERWATER DEPTH TINT & ANIMATED SUNLIT CAUSTIC SHIMMER ---
  float depth = max(0.0, -pos.y);
  float caustic = 0.0;
  if (depth > 0.005) {
    // Shimmering animated chalk-stream sunlight caustic bands dancing across riverbed & submerged ribbons!
    float c1 = sin(pos.x * 6.5 + pos.z * 4.2 - uTime * 2.4) * cos(pos.x * 4.0 - pos.z * 7.0 + uTime * 1.9);
    float c2 = sin(pos.x * 11.0 - pos.z * 8.5 + uTime * 3.1);
    caustic = smoothstep(0.32, 0.92, c1 * 0.65 + c2 * 0.35) * exp(-depth * 1.15) * max(uSunDir.y, 0.0);
    // Gentle clear-stream blue-green water absorption with depth (stays bright & legible!)
    vec3 waterTint = mix(vec3(1.0), vec3(0.56, 0.78, 0.74), clamp(depth * 0.92, 0.0, 0.78));
    albedo *= waterTint;
  }

  vec3 N = normalize(aNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isFlora  = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isBlossom = (kind > 3.5) ? 1.0 : 0.0;
  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Translucent emerald underwater backlit glow (exact 9621, 9624, 9625.jpg!)
  float transGlow = isFlora * (rim * 0.24 + backLight * 0.42) * max(L.y + 0.25, 0.0);
  float petalGlow = isBlossom * (rim * 0.22 + backLight * 0.40) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.020, 0.046, 0.044), uSkyCol * 0.38 + vec3(0.050, 0.088, 0.074), N.y * 0.5 + 0.5) * 0.48;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.22 + caustic * 0.55);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.32, 0.72, 0.22) * transGlow * uSunCol
           + vec3(1.00, 0.98, 0.88) * petalGlow * uSunCol;

  // Soft underwater depth haze when viewing from Underwater Eye
  if (uCamPos.y < 0.0) {
    float uwDist = length(pos - uCamPos);
    float uwFog = clamp(1.0 - exp(-uwDist * 0.28), 0.0, 0.78);
    lit = mix(lit, vec3(0.035, 0.16, 0.19) * (0.3 + 0.7 * max(L.y, 0.1)), uwFog);
  }

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind < 0.5) ? 16.5 : ((kind > 3.5) ? 12.5 : 14.5);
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
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.15 + vec3(0.014), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 0.5) {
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

  private orbitYaw = 0.56;
  private orbitPitch = 0.62;
  private orbitDist = 3.6;
  private orbitTarget: [number, number, number] = [0.22, -0.32, 0.02];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: SubmergedFloraLabState = {
    seed: 20261229,
    view: 'drift',
    seasonPhase: 0.46, // Summer Bloom: peak flowing emerald ribbons & white Water-Crowfoot blossoms on the surface!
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
      this.orbitTarget = [cx, cy * 0.55, cz];
      this.orbitYaw = 0.52;
      this.orbitPitch = 0.64; // Elevated bank-side angle peering right through translucent flowing water!
      this.orbitDist = r * 2.15;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.38;
      this.orbitPitch = 0.52;
      this.orbitDist = 0.66;
    } else if (preset === 'underwater') {
      // Submerged diving mask perspective looking right through the streaming underwater forest & up at Snell's window! (9621, 9624.jpg!)
      this.orbitTarget = [cx, -0.34, cz];
      this.orbitYaw = 0.62;
      this.orbitPitch = -0.10;
      this.orbitDist = Math.min(2.1, r * 1.15);
    } else {
      this.orbitTarget = [cx, -0.15, cz];
      this.orbitYaw = 0.16;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.28, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      // Allow dipping pitch smoothly underwater (-0.42 rad) to overhead (+1.52 rad)!
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.42, 1.52);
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
    let sunCol: [number, number, number] = [1.60, 1.54, 1.40];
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
    const rawEyeY = this.orbitTarget[1] + sp * this.orbitDist;
    // Keep eye cleanly out of the exact z-plane singularity (|y| >= 0.04) and above riverbed (-0.68 m)
    const clampedY = Math.max(-0.64, rawEyeY);
    const eyeY = (Math.abs(clampedY) < 0.04) ? (clampedY >= 0 ? 0.04 : -0.04) : clampedY;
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
    const wind =
      this.state.weather === 'clear' ? 0.18 :
      this.state.weather === 'breeze' ? 0.50 :
      this.state.weather === 'rain' ? 0.64 :
      this.state.weather === 'snow' ? 0.28 : 1.00;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0.02, 0.04, 0.06, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    // 1. Sky Dome / Underwater Column Backdrop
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

    // 2. 100% Pure 3D ASCII Submerged Flora + Riverbed Gravel & Surface-Popping Crowfoot Blossoms
    gl.disable(gl.BLEND);
    gl.useProgram(this.floraProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.floraProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uWind'), wind);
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

    // 3. Crystal-Clear Translucent Flowing River Water Plane (y = 0.0, two-sided for above-water & Underwater Eye!)
    gl.disable(gl.CULL_FACE);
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

    // 4. Rain / Snow Particles (above-water only)
    let pMode = 0.0;
    if (eye[1] > 0.0) {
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
