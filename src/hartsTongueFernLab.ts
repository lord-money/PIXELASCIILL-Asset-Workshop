// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 3. Hart's-Tongue Fern
// Hart's-Tongue Fern (Asplenium scolopendrium — glossy, undivided, undulating strap-like emerald fronds
// jutting out of wet weathered limestone crevices, mossy ledges & shaded karst fissures)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Fern Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on limestone, moss, humus, stipes, strap blades, sori & croziers:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), solid micro-jittered 2D parametric undivided strap blades (16x7 to 20x9,
//     zero pegboard dots!), wavy ruffled margins, heart-lobed (cordate) bases, dark purplish-mahogany
//     basal stipes transitioning to pale central midribs, parallel oblique underside mahogany sori
//     stripes, plump glossy Spring tongue croziers, stratified wet karst limestone crevices with
//     velvety moss cushions, and true evergreen winter phenology!
//   - Botanical Anatomy (matching reference photos 9444-9453.jpg):
//       * Glossy Undivided Strap Fronds (0.24–0.58 m long x 0.042–0.074 m wide): Leathery, smooth,
//         waxy emerald-green ribbons with ruffled undulating margins, heart-eared bases, fine parallel
//         herringbone lateral veins & curved satin specular sheen (9444, 9445, 9447, 9450, 9452.jpg).
//       * Dark Purplish-Black Stipe & Shaggy Rusty Crown: Sturdy dark mahogany-black lower stipes
//         clothed in rusty-brown scales rising from deep inside wet limestone cracks (9446, 9448, 9452.jpg).
//       * Iconic Underside Linear Sori Bars: Parallel oblique rust-brown to dark-chocolate spore
//         stripes lining the underside of mature arching strap fronds (9448, 9449.jpg).
//       * Plump Glossy Spring Croziers: Fleshy, tightly-coiled bright apple-green unrolling tongue
//         spirals dusted with pale silvery hairs (9451.jpg).
//       * Wet Karst Limestone Crevices: Stratified, pitted silver-grey weathered limestone blocks
//         split by deep shadowed fissures & accented with olive-gold / deep-emerald moss cushions
//         (9445, 9446, 9450, 9453.jpg).
//   - 4 Distinct Wet Limestone Crevice Forms (+ Cleanly Spaced All 4 Crevices Showcase):
//       1. Limestone Crevice (Default): Weathered pale grey karst fissure with glossy strap fronds jutting out of the crack (9445, 9446.jpg).
//       2. Mossy Rock Rosette: Lush broad undulating emerald rosette nestled among moss-draped woodland limestone boulders (9444, 9450, 9453.jpg).
//       3. Wet Cliff & Sori: Tiered damp limestone wall with arching fronds boldly showing parallel underside mahogany sori bars (9448, 9449, 9452.jpg).
//       4. Spring Fiddleheads: Limestone crevice colony showcasing plump glossy unrolling green tongue croziers beside overwintered fronds (9451.jpg).

export type HartsTongueView = 'all' | 'crevice' | 'rosette' | 'wall' | 'croziers';
export type HartsTongueWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type HartsTongueTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type HartsTongueCamPreset = 'hero' | 'macro' | 'under' | 'top';
export type HartsTongueAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface HartsTongueLabState {
  seed: number;
  view: HartsTongueView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: HartsTongueWeather;
  timePreset: HartsTongueTimePreset;
  camPreset: HartsTongueCamPreset;
  asciiMode: HartsTongueAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  frondCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = weathered karst limestone rock (variant < 0.60), velvety moss cushions
//                              (0.60..0.88), and withered rusty old basal fronds/humus (>= 0.88)
//                          1 = dark purplish-mahogany stipes, shaggy rusty crown scales & bold central midribs
//                          2 = glossy undivided strap-like emerald upper lamina (variant: 0..1 margin/tip factor)
//                          3 = underside parallel oblique rust-brown/mahogany linear sori bars & pale underside lamina
//                          4 = plump glossy bright-green coiled Spring fiddlehead tongue croziers (0.04..0.34)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const HARTS_TONGUE_STRIDE = 15;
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

export interface GeneratedHartsTongueCloud {
  data: Float32Array;
  pointCount: number;
  frondCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateHartsTongueFern(seed: number, view: HartsTongueView): GeneratedHartsTongueCloud {
  const rng = createRng(seed ^ 0x63a91e47);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let frondCount = 0;

  // Plush continuous glossy strap fronds solo (~90k-125k pts), smooth 60 FPS in All 4 Crevices (~115k pts)
  const dens = view === 'all' ? 0.28 : 1.0;
  const sqrtDens = Math.sqrt(dens);

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // ===========================================================================
  // 1. WEATHERED WET KARST LIMESTONE BLOCKS, CREVICE WALLS & MOSS CUSHIONS
  //    (Matching pale pitted grey limestone in 9445, 9446, 9448, 9450.jpg!)
  // ===========================================================================
  const emitLimestoneBlock = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, budget: number,
    mossAmount: number, paleKarst: boolean
  ) => {
    const nPts = Math.max(600, Math.round(budget * 3.0 * dens));
    const cyaw = Math.cos(yaw), syaw = stdSin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.15, -0.16, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.24;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      // Stratified horizontal limestone bedding planes + karst solution pits (exact 9445, 9446.jpg!)
      const bedding = Math.sin(sy * 13.0 + sx * 2.2) * 0.065;
      const pitNoise = fbm3(cx + sx * 3.4, cy + sy * 3.8, cz + sz * 3.4);
      const fine = fbm3(cx + sx * 7.2 + 4.1, cy + sy * 7.2, cz + sz * 7.2 - 3.3);
      // Flat-topped tabular karst limestone slab profile
      const sySlab = sy > 0 ? Math.pow(sy, 0.48) : sy * 0.26;
      const facet = 0.80 + 0.28 * Math.abs(pitNoise - 0.48) * 1.8 + bedding + 0.12 * (fine - 0.5);

      const lx = sx * rx * facet;
      const ly = sySlab * ry * facet;
      const lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.02) continue;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.10, rx)) * cyaw - (sz / Math.max(0.10, rz)) * syaw,
        Math.max(0.10, sySlab / Math.max(0.08, ry)),
        (sx / Math.max(0.10, rx)) * syaw + (sz / Math.max(0.10, rz)) * cyaw
      );

      // Velvety emerald / olive-gold moss cushions clinging to damp limestone ledges (9446, 9450, 9453.jpg!)
      const mossMask = smoothstepJS(1.0 - mossAmount, 1.08 - mossAmount * 0.55, ny + (pitNoise - 0.48) * 0.65);
      if (mossAmount > 0.05 && mossMask > 0.48) {
        const mSh = mix(0.48, 1.12, fine);
        const isGoldenMoss = (paleKarst && pitNoise > 0.58);
        pushPt(wx, wy + 0.010 * mossMask, wz, nx, ny, nz,
          (isGoldenMoss ? 0.22 : 0.038) * mSh,
          (isGoldenMoss ? 0.28 : 0.265) * mSh,
          (isGoldenMoss ? 0.032 : 0.026) * mSh,
          0, 3, rRange(0.019, 0.027), 0.0, rng(), 0.76);
      } else {
        // Pale silver-grey karst limestone (9445, 9446, 9450.jpg) OR darker damp shaded woodland limestone (9444, 9448.jpg)
        const baseVal = paleKarst
          ? mix(0.28, 0.58, fine * 0.55 + pitNoise * 0.45)
          : mix(0.13, 0.34, fine * 0.55 + pitNoise * 0.45);
        // Darken solution pits & deep crevice walls for crisp sculptural relief
        const pitAO = mix(0.68, 1.08, smoothstepJS(0.25, 0.78, pitNoise));
        const wetDark = mix(0.76, 1.04, clamp(ny * 0.7 + 0.3, 0, 1));
        const st = baseVal * pitAO * wetDark;
        const grain = 0.90 + rng() * 0.18;
        pushPt(wx, wy, wz, nx, ny, nz,
          st * 0.95 * grain, st * 0.97 * grain, st * 1.00 * grain,
          0, 2, rRange(0.019, 0.028), 0.0, rng(), paleKarst ? 0.30 : 0.45);
      }
    }
  };

  function stdSin(x: number): number { return Math.sin(x); }

  // Small velvety moss cushion pillow perched on limestone rim (exact 9446.jpg!)
  const emitMossPillow = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, goldenHue: boolean) => {
    const nPts = Math.max(120, Math.round(620 * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u, 0.0, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.3;
      const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
      const n = fbm3(cx + sx * 4.5, cy + sy * 4.5, cz + sz * 4.5);
      const wx = cx + sx * rx * (0.88 + 0.22 * n);
      const wy = cy + sy * ry * (0.85 + 0.25 * n);
      const wz = cz + sz * rz * (0.88 + 0.22 * n);
      const sh = mix(0.50, 1.15, sy * 0.65 + n * 0.35);
      pushPt(wx, wy, wz, sx * 0.5, Math.max(0.45, sy), sz * 0.5,
        (goldenHue ? 0.24 : 0.040) * sh,
        (goldenHue ? 0.30 : 0.285) * sh,
        (goldenHue ? 0.032 : 0.028) * sh,
        0, 3, rRange(0.015, 0.022), 0.0, rng(), 0.78);
    }
  };

  // ===========================================================================
  // 2. SOLID SCULPTED UNDIVIDED GLOSSY STRAP-LIKE HART'S-TONGUE FROND
  //    (20x9 micro-jittered ribbon, heart-lobed base, ruffled margins, dark mahogany stipe,
  //     parallel herringbone veins & iconic underside linear mahogany sori bars!)
  // ===========================================================================
  const emitHartsTongueFrond = (
    cx: number, cy: number, cz: number,
    az: number, elevDeg: number, frondLen: number,
    maxHalfW: number, showUndersideSori: boolean,
    detailHigh: boolean, pSeed: number, sunMix: number, brightLime: boolean
  ) => {
    frondCount++;
    const hue = rng();
    const fwdX = Math.cos(az), fwdZ = Math.sin(az);
    const sideX = -fwdZ, sideZ = fwdX;

    const elevRad = (elevDeg * Math.PI) / 180.0;
    const cosE = Math.cos(elevRad), sinE = Math.sin(elevRad);

    // Graceful tongue arch: rises firmly from crevice, arches outward & curls smoothly at tip (9444, 9447, 9452.jpg!)
    const archDroop = frondLen * rRange(0.24, 0.44);
    const rollAngle = rRange(-0.28, 0.28); // Natural slight axial twist so neighbouring straps catch varied sheen!
    const waveFreq = rRange(18.0, 26.0);
    const wavePhase = rng() * Math.PI * 2;
    const waveAmp = rRange(0.0055, 0.0125); // Undulating crinkled/ruffled margins (9444, 9445, 9447.jpg!)

    const evalSpine = (u: number): [number, number, number] => {
      const s = u * frondLen;
      const horiz = s * cosE + Math.pow(u, 1.80) * (archDroop * 0.44);
      const vert = s * sinE - Math.pow(u, 2.05) * archDroop;
      return [cx + fwdX * horiz, Math.max(0.010, cy + vert), cz + fwdZ * horiz];
    };

    // 1. Dark Purplish-Black / Mahogany Scaly Basal Stipe (u = 0..0.22 — exact 9446, 9448, 9452.jpg!)
    const stipeSegs = 12;
    for (let k = 0; k < stipeSegs; k++) {
      const u = (k / (stipeSegs - 1)) * 0.22;
      const [sx, sy, sz] = evalSpine(u);
      const isScale = (k < 6 && k % 2 === 0);
      pushPt(sx, sy, sz, fwdX * 0.15, 0.96, fwdZ * 0.15,
        isScale ? 0.36 : 0.09,
        isScale ? 0.19 : 0.055,
        isScale ? 0.06 : 0.045,
        1, 7, mix(0.0115, 0.0085, u / 0.22), u * 0.20, pSeed, 0.15);
    }

    // 2. Solid Continuous Micro-Jittered Undivided Strap Blade (16x7 to 20x9 points — ZERO pegboard dots!)
    const nU = detailHigh ? 28 : 22;
    const nV = detailHigh ? 11 : 9;
    const midV = (nV - 1) / 2;

    for (let iu = 0; iu < nU; iu++) {
      const uFrac = iu / (nU - 1);
      const uSpineBase = mix(0.14, 1.0, uFrac);
      const [rx, ry, rz] = evalSpine(uSpineBase);
      const [rxN, ryN, rzN] = evalSpine(Math.min(1.0, uSpineBase + 0.025));
      const [tx, ty, tz] = normalize3(rxN - rx, ryN - ry, rzN - rz);
      const [upX0, upY0, upZ0] = normalize3(-tx * ty, tx * tx + tz * tz, -tz * ty);
      const [latX0, latY0, latZ0] = normalize3(ty * upZ0 - tz * upY0, tz * upX0 - tx * upZ0, tx * upY0 - ty * upX0);

      // Apply slight natural ribbon twist along the blade
      const tw = rollAngle * uFrac;
      const ctw = Math.cos(tw), stw = Math.sin(tw);
      const latX = latX0 * ctw + upX0 * stw;
      const latY = latY0 * ctw + upY0 * stw;
      const latZ = latZ0 * ctw + upZ0 * stw;
      const upX = upX0 * ctw - latX0 * stw;
      const upY = upY0 * ctw - latY0 * stw;
      const upZ = upZ0 * ctw - latZ0 * stw;

      // Iconic Hart's-Tongue strap silhouette: rounded heart-lobed (cordate) base -> long parallel-sided strap -> tapered tongue tip!
      let wEnv: number;
      if (uFrac < 0.12) {
        wEnv = 0.72 + (uFrac / 0.12) * 0.28; // Rounded auricled heart-ear base!
      } else if (uFrac < 0.76) {
        wEnv = 1.0 - Math.abs(uFrac - 0.42) * 0.14; // Long broad undivided strap belly!
      } else {
        const tipT = (uFrac - 0.76) / 0.24;
        wEnv = Math.pow(Math.max(0.0, 1.0 - tipT), 0.72); // Smoothly tapering tongue point!
      }

      const flex = clamp(Math.pow(uSpineBase, 1.38) * 0.56, 0.06, 0.62);

      for (let iv = 0; iv < nV; iv++) {
        const isMidrib = (iv === midV && uFrac < 0.94);
        // Micro-jitter lamina points to break any regular grid alignment completely!
        const uJit = isMidrib ? 0.0 : (rng() - 0.5) * (0.48 / nU);
        const vBase = (iv / (nV - 1)) * 2.0 - 1.0;
        const v = clamp(vBase + (isMidrib ? 0.0 : (rng() - 0.5) * (0.45 / nV)), -1.0, 1.0);
        const absV = Math.abs(v);

        const lat = v * maxHalfW * wEnv;
        // Wavy crinkled/ruffled margin undulation increases smoothly toward blade edges (exact 9444, 9445, 9447.jpg!)
        const ruffle = Math.sin(uFrac * waveFreq + wavePhase + (v > 0 ? 0.0 : 1.15)) * waveAmp * Math.pow(absV, 1.35);
        // Gentle V-channel trough across the glossy strap ribbon
        const vCup = absV * absV * 0.0085;
        const px = rx + tx * (uJit * frondLen) + latX * lat + upX * (vCup + ruffle);
        const py = Math.max(0.010, ry + ty * (uJit * frondLen) + latY * lat + upY * (vCup + ruffle));
        const pz = rz + tz * (uJit * frondLen) + latZ * lat + upZ * (vCup + ruffle);

        // Gently curved ribbon normal catches silky satin highlights along the undulating waves!
        const waveSlope = Math.cos(uFrac * waveFreq + wavePhase + (v > 0 ? 0.0 : 1.15)) * 0.26 * absV;
        const [nx, ny, nz] = normalize3(
          upX + latX * (-v * 0.26) + tx * waveSlope,
          Math.max(0.22, upY + latY * (-v * 0.26) + ty * waveSlope),
          upZ + latZ * (-v * 0.26) + tz * waveSlope
        );

        // Deep shaded crevice-crown AO -> luminous sunlit glossy emerald blade!
        const crownAO = mix(0.36, 1.15, Math.pow(uFrac, 0.52)) * sunMix;
        const ptRad = mix(0.0165, 0.0110, Math.pow(uFrac, 0.85)) * (isMidrib ? 0.85 : 1.0);

        if (isMidrib) {
          // Dark purplish-mahogany lower midrib transitioning cleanly to pale chartreuse-cream upper midrib (exact 9452, 9444.jpg!)
          const darkBase = smoothstepJS(0.48, 0.06, uFrac);
          const r = mix(0.34, 0.10, darkBase) * crownAO;
          const g = mix(0.58, 0.06, darkBase) * crownAO;
          const b = mix(0.14, 0.05, darkBase) * crownAO;
          pushPt(px, py + 0.002, pz, nx, ny, nz, r, g, b,
            1, 7, ptRad, flex, pSeed, darkBase > 0.5 ? 0.20 : 0.78);
        } else {
          // Subtle parallel oblique herringbone lateral veins across the glossy emerald strap (9444, 9452.jpg!)
          const veinWave = Math.sin((uFrac * 26.0 - absV * 3.2) * Math.PI);
          const isVein = (veinWave > 0.62 && absV > 0.18 && absV < 0.88);
          const marginRim = smoothstepJS(0.72, 1.0, absV);

          let r: number, g: number, b: number;
          if (brightLime) {
            // Sunlit limestone-crevice apple-lime emerald (9445, 9446, 9452.jpg!)
            r = mix(0.075, 0.22, hue * 0.45 + marginRim * 0.55) * crownAO;
            g = mix(0.32, 0.56, hue * 0.40 + uFrac * 0.35 + (isVein ? 0.14 : 0.0)) * crownAO;
            b = mix(0.022, 0.058, hue) * crownAO;
          } else {
            // Deep rich glossy woodland emerald (9444, 9450, 9453.jpg!)
            r = mix(0.028, 0.125, hue * 0.45 + marginRim * 0.55) * crownAO;
            g = mix(0.24, 0.46, hue * 0.40 + uFrac * 0.35 + (isVein ? 0.14 : 0.0)) * crownAO;
            b = mix(0.020, 0.052, hue) * crownAO;
          }

          if (isVein) {
            r *= 1.24; g *= 1.14; b *= 1.10;
          }
          const edgeVar = clamp(absV * 0.68 + uFrac * 0.32, 0.0, 1.0);
          pushPt(px, py, pz, nx, ny, nz, r, g, b,
            2, 3, ptRad, flex, pSeed, edgeVar);

          // 3. Underside Linear Parallel Mahogany Sori Bars (exact 9448, 9449.jpg!)
          //    Offset slightly beneath the upper lamina with downward normal so they shine when viewing arching/upright undersides!
          if (showUndersideSori && uFrac > 0.14 && uFrac < 0.92 && absV > 0.16 && absV < 0.84) {
            const isSorusStripe = ((iu % 2) === 0);
            const ux = px - upX * 0.0065;
            const uy = Math.max(0.008, py - upY * 0.0065);
            const uz = pz - upZ * 0.0065;
            if (isSorusStripe) {
              // Iconic oblique parallel dark chocolate / rust-mahogany linear sori stripe!
              pushPt(ux, uy, uz, -nx, -ny, -nz,
                0.34 * crownAO, 0.13 * crownAO, 0.045 * crownAO,
                3, 12, ptRad * 0.88, flex, pSeed, 0.88);
            } else {
              // Slightly paler chartreuse-green underside between sori stripes
              pushPt(ux, uy, uz, -nx, -ny, -nz,
                0.16 * crownAO, 0.44 * crownAO, 0.065 * crownAO,
                3, 3, ptRad * 0.90, flex, pSeed, 0.25);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. PLUMP GLOSSY SPRING COILED TONGUE CROZIERS (exact 9451.jpg!)
  // ===========================================================================
  const emitHartsTongueCrozier = (cx: number, cy: number, cz: number, az: number, scale: number, pSeed: number) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sideX = -sa, sideZ = ca;
    const stalkH = rRange(0.11, 0.24) * scale;
    const coilRad = rRange(0.026, 0.040) * scale;
    const width = 0.018 * scale;

    for (let m = 0; m < 36; m++) {
      const mt = m / 35;
      let px: number, py: number, pz: number;
      if (mt < 0.40) {
        const u = mt / 0.40;
        px = cx + ca * (0.025 * scale + u * 0.055 * scale);
        py = cy + 0.012 + u * stalkH;
        pz = cz + sa * (0.025 * scale + u * 0.055 * scale);
      } else {
        // Plump glossy inward-curled unrolling strap tongue spiral (9451.jpg!)
        const u = (mt - 0.40) / 0.60;
        const theta = u * Math.PI * 2.35;
        const cr = coilRad * (1.0 - u * 0.62);
        const x0 = cx + ca * (0.080 * scale - coilRad * 0.35);
        const y0 = cy + 0.012 + stalkH;
        const z0 = cz + sa * (0.080 * scale - coilRad * 0.35);
        px = x0 + ca * (Math.cos(theta) * cr);
        py = y0 + Math.sin(theta) * cr;
        pz = z0 + sa * (Math.cos(theta) * cr);
      }
      // 3-wide plump strap thickness across the coiled tongue!
      for (const wSide of [-1, 0, 1]) {
        const isHair = (wSide !== 0 && m % 3 === 0);
        const sh = mix(0.55, 1.15, mt);
        pushPt(px + sideX * (wSide * width * 0.55), py, pz + sideZ * (wSide * width * 0.55),
          ca * 0.35, 0.90, sa * 0.35,
          (isHair ? 0.58 : 0.16) * sh,
          (isHair ? 0.68 : 0.52) * sh,
          (isHair ? 0.32 : 0.055) * sh,
          4, 3, mix(0.014, 0.0095, mt) * scale, 0.28, pSeed, isHair ? 0.85 : 0.35);
      }
    }
  };

  // ===========================================================================
  // 4. COMPLETE HART'S-TONGUE CREVICE ROSETTE (Crown + Withered Old Fronds + Croziers + Strap Fronds)
  // ===========================================================================
  const emitHartsTongueRosette = (
    cx: number, cy: number, cz: number,
    scale: number, arcCenterAz: number, arcSpanRad: number,
    frondTarget: number, showSori: boolean, brightLime: boolean,
    detailHigh: boolean, sunMix: number, extraCroziers: boolean
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;

    // 1. Shaggy Rusty-Brown Scaly Rhizome Crown tucked deep inside the wet crevice (9448, 9453.jpg!)
    const crownPts = Math.max(12, Math.round(32 * sqrtDens));
    for (let k = 0; k < crownPts; k++) {
      const a = k * golden;
      const r = Math.sqrt((k + 0.5) / crownPts) * 0.068 * scale;
      pushPt(cx + Math.cos(a) * r, cy + 0.014, cz + Math.sin(a) * r,
        Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3,
        0.34, 0.17, 0.055, 1, 3, 0.015 * scale, 0.02, pSeed, 0.18);
    }

    // 2. A few withered russet-brown overwintered outer strap stubs tucked at the base (exact 9447, 9453.jpg!)
    const nWithered = Math.max(2, Math.round(4 * sqrtDens));
    for (let w = 0; w < nWithered; w++) {
      const wa = arcCenterAz - arcSpanRad * 0.4 + (w / Math.max(1, nWithered - 1)) * (arcSpanRad * 0.8) + rRange(-0.2, 0.2);
      const wLen = rRange(0.11, 0.20) * scale;
      for (let m = 0; m < 7; m++) {
        const mt = m / 6;
        pushPt(cx + Math.cos(wa) * (mt * wLen), Math.max(0.008, cy + 0.014 - mt * 0.012), cz + Math.sin(wa) * (mt * wLen),
          0.1, 0.96, 0.1, 0.26, 0.13, 0.045, 0, 3, 0.014 * scale, 0.02, pSeed, 0.92);
      }
    }

    // 3. Plump Coiled Spring Fiddlehead Croziers tucked inside the rosette heart (9451.jpg!)
    const nCroziers = Math.max(3, Math.round((extraCroziers ? 10 : 5) * sqrtDens));
    for (let c = 0; c < nCroziers; c++) {
      const ca = (arcSpanRad >= Math.PI * 1.95)
        ? (c * golden + rRange(-0.15, 0.15))
        : (arcCenterAz - arcSpanRad * 0.42 + (c / Math.max(1, nCroziers - 1)) * (arcSpanRad * 0.84) + rRange(-0.14, 0.14));
      emitHartsTongueCrozier(cx, cy, cz, ca, scale * (extraCroziers ? rRange(0.95, 1.30) : rRange(0.75, 1.05)), pSeed);
    }

    // 4. Layered Glossy Undivided Strap-Like Fronds (steep inner upright swords -> arching mid straps -> sprawling outer tongues!)
    const nFronds = Math.max(6, Math.round(frondTarget * sqrtDens));
    for (let f = 0; f < nFronds; f++) {
      const frac = f / Math.max(1, nFronds - 1);
      const az = (arcSpanRad >= Math.PI * 1.95)
        ? (f * golden + rRange(-0.20, 0.20))
        : (arcCenterAz - arcSpanRad * 0.5 + frac * arcSpanRad + rRange(-0.16, 0.16));

      const tier = f % 3;
      let elevDeg: number;
      let len: number;
      let halfW: number;
      if (tier === 0) {
        // Steep upright glossy central swords (show off underside sori & dark stipes!)
        elevDeg = rRange(54, 74);
        len = rRange(0.32, 0.54) * scale;
        halfW = rRange(0.024, 0.036) * scale;
      } else if (tier === 1) {
        // Gracefully arching mid-tier undulating tongues
        elevDeg = rRange(30, 50);
        len = rRange(0.30, 0.52) * scale;
        halfW = rRange(0.026, 0.040) * scale;
      } else {
        // Low cascading outer tongues draping over wet mossy limestone rims
        elevDeg = rRange(12, 28);
        len = rRange(0.24, 0.44) * scale;
        halfW = rRange(0.024, 0.038) * scale;
      }

      emitHartsTongueFrond(cx, cy, cz, az, elevDeg, len, halfW, showSori, detailHigh, pSeed, sunMix, brightLime);
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT WET LIMESTONE CREVICE FORMS!
  // ===========================================================================
  const buildLimestoneCrevicePatch = (cx: number, cz: number) => {
    // Iconic pale grey karst limestone fissure (gryke) with glossy bright-emerald strap fronds jutting out! (9445, 9446.jpg!)
    // Back-left & front-right karst slabs framing a dramatic diagonal deep limestone crack!
    emitLimestoneBlock(cx - 0.52, -0.02, cz - 0.44, 0.88, 0.46, 0.56,  0.48, 3400, 0.22, true);
    emitLimestoneBlock(cx + 0.54, -0.02, cz + 0.42, 0.82, 0.34, 0.52,  0.45, 2800, 0.24, true);
    emitLimestoneBlock(cx + 0.62, -0.02, cz - 0.48, 0.56, 0.36, 0.44, -0.35, 1800, 0.18, true);
    emitLimestoneBlock(cx - 0.68, -0.02, cz + 0.48, 0.48, 0.26, 0.38,  0.60, 1400, 0.28, true);

    // Signature olive-gold & emerald moss pillows perched on the karst pavement (exact 9446.jpg!)
    emitMossPillow(cx - 0.44, 0.32, cz - 0.34, 0.18, 0.08, 0.14, true);
    emitMossPillow(cx + 0.32, 0.24, cz + 0.32, 0.20, 0.07, 0.15, false);
    emitMossPillow(cx - 0.24, 0.08, cz + 0.26, 0.16, 0.06, 0.12, true);

    // Three Hart's-Tongue rosettes lining the shadowed diagonal limestone crevice!
    emitHartsTongueRosette(cx - 0.04, 0.04, cz - 0.02, 1.12, 0.45, Math.PI * 1.85, 18, true, true, true, 1.0, false);
    emitHartsTongueRosette(cx - 0.44, 0.03, cz + 0.22, 0.90, 0.72, Math.PI * 1.60, 13, true, true, false, 0.94, false);
    emitHartsTongueRosette(cx + 0.42, 0.05, cz - 0.24, 0.92, 0.35, Math.PI * 1.55, 13, true, true, false, 0.96, false);
  };

  const buildMossyRockRosettePatch = (cx: number, cz: number) => {
    // Lush woodland rosette of broad, deep-emerald glossy strap fronds among moss-blanketed boulders (9444, 9450, 9453.jpg!)
    emitLimestoneBlock(cx - 0.64, -0.02, cz - 0.52, 0.58, 0.36, 0.48,  0.30, 2200, 0.72, false);
    emitLimestoneBlock(cx + 0.66, -0.02, cz - 0.38, 0.52, 0.30, 0.44, -0.45, 1800, 0.68, false);
    emitLimestoneBlock(cx - 0.56, -0.02, cz + 0.58, 0.44, 0.22, 0.36,  0.65, 1300, 0.78, false);
    emitLimestoneBlock(cx + 0.52, -0.02, cz + 0.56, 0.48, 0.24, 0.38, -0.25, 1400, 0.66, true);

    emitMossPillow(cx - 0.36, 0.18, cz - 0.32, 0.22, 0.09, 0.18, false);
    emitMossPillow(cx + 0.38, 0.14, cz + 0.34, 0.20, 0.08, 0.16, false);

    // Center hero lush full-circle Hart's-Tongue rosette + flanking woodland rosettes!
    emitHartsTongueRosette(cx,        0.04, cz,        1.22, 0.0,  Math.PI * 2.0,  24, true, false, true, 1.0, false);
    emitHartsTongueRosette(cx + 0.68, 0.04, cz + 0.10, 0.92, 0.4,  Math.PI * 1.85, 14, true, false, false, 0.94, false);
    emitHartsTongueRosette(cx - 0.62, 0.05, cz + 0.06, 0.88, 2.2,  Math.PI * 1.75, 13, true, false, false, 0.92, false);
  };

  const buildWetCliffSoriPatch = (cx: number, cz: number) => {
    // Tiered wet limestone cliff / damp stone wall with fronds jutting forward & upward, showing iconic underside sori stripes! (9448, 9449, 9452.jpg!)
    emitLimestoneBlock(cx - 0.22,  0.00, cz - 0.56, 0.96, 0.72, 0.44,  0.10, 3800, 0.32, false);
    emitLimestoneBlock(cx + 0.62,  0.00, cz - 0.48, 0.68, 0.58, 0.40, -0.18, 2600, 0.28, true);
    emitLimestoneBlock(cx - 0.66, -0.02, cz + 0.12, 0.52, 0.30, 0.42,  0.35, 1500, 0.48, false);
    emitLimestoneBlock(cx + 0.58, -0.02, cz + 0.22, 0.48, 0.24, 0.38, -0.30, 1400, 0.42, true);

    // Upper cliff-ledge rosette jutting outward at 1.57 rad (+Z forward) so underside mahogany sori bars shine dramatically!
    emitHartsTongueRosette(cx - 0.06, 0.30, cz - 0.16, 1.15, 1.55, Math.PI * 1.15, 18, true, true, true, 1.0, false);
    // Lower crevice rosette fanning outward at base of wet cliff
    emitHartsTongueRosette(cx + 0.34, 0.08, cz - 0.04, 1.02, 1.35, Math.PI * 1.25, 16, true, true, true, 0.96, false);
    emitHartsTongueRosette(cx - 0.42, 0.04, cz + 0.36, 0.84, 1.65, Math.PI * 1.50, 12, true, false, false, 0.92, false);
  };

  const buildSpringCroziersPatch = (cx: number, cz: number) => {
    // Limestone crevice colony showcasing plump glossy unrolling green tongue croziers beside overwintered evergreen straps! (9451.jpg!)
    emitLimestoneBlock(cx - 0.54, -0.02, cz - 0.44, 0.78, 0.38, 0.52,  0.38, 2800, 0.45, true);
    emitLimestoneBlock(cx + 0.56, -0.02, cz + 0.38, 0.72, 0.30, 0.48,  0.42, 2400, 0.42, true);
    emitMossPillow(cx - 0.34, 0.24, cz - 0.28, 0.19, 0.08, 0.15, false);

    // Hero Spring crozier-rich rosette + flanking rosettes!
    emitHartsTongueRosette(cx,        0.04, cz,        1.14, 0.50, Math.PI * 1.95, 15, false, true, true, 1.0, true);
    emitHartsTongueRosette(cx - 0.42, 0.03, cz + 0.24, 0.88, 0.80, Math.PI * 1.65, 11, false, true, false, 0.94, true);
    emitHartsTongueRosette(cx + 0.40, 0.04, cz - 0.22, 0.90, 0.35, Math.PI * 1.60, 11, false, true, false, 0.96, true);
  };

  let centerX = 0, centerY = 0.30, centerZ = 0, radius = 1.56;
  let macroTarget: [number, number, number] = [0.06, 0.32, 0.12];

  if (view === 'crevice') {
    buildLimestoneCrevicePatch(0, 0);
    centerX = 0; centerY = 0.30; centerZ = 0; radius = 1.60;
    macroTarget = [0.04, 0.32, 0.10];
  } else if (view === 'rosette') {
    buildMossyRockRosettePatch(0, 0);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 1.58;
    macroTarget = [0.08, 0.30, 0.14];
  } else if (view === 'wall') {
    buildWetCliffSoriPatch(0, 0);
    centerX = 0; centerY = 0.42; centerZ = -0.06; radius = 1.64;
    macroTarget = [0.04, 0.48, 0.12];
  } else if (view === 'croziers') {
    buildSpringCroziersPatch(0, 0);
    centerX = 0; centerY = 0.26; centerZ = 0; radius = 1.54;
    macroTarget = [0.04, 0.26, 0.10];
  } else {
    buildLimestoneCrevicePatch(-1.98,  1.68);
    buildMossyRockRosettePatch( 1.98,  1.68);
    buildWetCliffSoriPatch(    -1.98, -1.68);
    buildSpringCroziersPatch(   1.98, -1.68);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 3.65;
    macroTarget = [-1.92, 0.32, 1.78];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / HARTS_TONGUE_STRIDE,
    frondCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Shaded Gorge Sky, Damp Limestone Floor & Pure 3D ASCII Hart's-Tongue Fern!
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
    sky = mix(uHorizonCol, vec3(0.05, 0.08, 0.05), clamp(-rd.y * 5.0, 0.0, 1.0));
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
  if (r > 29.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.52);
  float n2 = noise2(vWorldPos.xz * 2.8);
  float grit = noise2(vWorldPos.xz * 22.0);

  // Damp limestone scree, shaded crevice humus & mossy karst floor
  vec3 limestoneScree = mix(vec3(0.095, 0.105, 0.102), vec3(0.185, 0.195, 0.190), n1 * 0.55 + grit * 0.45);
  vec3 dampMoss       = mix(vec3(0.030, 0.125, 0.024), vec3(0.085, 0.210, 0.036), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(limestoneScree, dampMoss, smoothstep(0.32, 0.76, n2) * 0.58);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.12, 0.10, 0.05), vec3(0.20, 0.16, 0.07), n2), aut * 0.40);
  col = mix(col, vec3(0.10, 0.11, 0.10), win * 0.36);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(15.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Hart's-Tongue Fern Shader (Glossy Waxy Satin Sheen + True Evergreen Phenology!) ---
const PURE_HARTS_TONGUE_VS = `#version 300 es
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

  // --- 1. TRUE EVERGREEN HART'S-TONGUE PHENOLOGY ---
  //   * Spring (0.04..0.34): Plump glossy coiled green tongue croziers unroll beside deep overwintered straps!
  //   * Summer (0.34..0.64): Vibrant glossy emerald-to-apple-green strap fronds.
  //   * Autumn (0.64..0.86): Deeper leathery evergreen straps with subtle bronzed margin tips & dark mature sori!
  //   * Winter (0.86..0.06): Proudly evergreen deep forest-emerald straps catching snow dusting!
  float autPhase = smoothstep(0.62 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win      = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 3.5) {
    // kind=4: Plump glossy coiled Spring tongue croziers (peak Spring 0.04..0.34)
    float emerge = smoothstep(0.03 + pSeed * 0.04, 0.12 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.24 + pSeed * 0.06, 0.36 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.45, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }

    // Evergreen straps only settle slightly lower in winter frost (never collapse or die back!)
    float winterSettle = 1.0 - win * 0.14;
    pos.y *= winterSettle;

    if (kind > 1.5 && kind < 2.5) {
      // Deepen emerald slightly in Autumn/Winter with subtle bronze-russet margin edge tips (exact 9445, 9448.jpg!)
      vec3 autDeep = mix(albedo * vec3(0.82, 0.88, 0.85), vec3(0.36, 0.24, 0.05), smoothstep(0.76, 1.0, variant) * 0.55);
      albedo = mix(albedo, autDeep, autPhase * 0.65);
      albedo = mix(albedo, albedo * vec3(0.72, 0.82, 0.80), win * 0.55);
    } else if (kind > 2.5 && kind < 3.5 && variant > 0.5) {
      // Underside linear sori bars ripen from pale tan-olive in Spring to rich dark chocolate-mahogany in Summer/Autumn!
      float ripe = smoothstep(0.22, 0.66, uSeason);
      albedo = mix(vec3(0.38, 0.42, 0.16), aColor, ripe);
    }
  }

  // --- 2. STIFF LEATHERY STRAP RUSTLE ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.80 + pos.z * 0.90;
    float wave = sin(waveCoord - uTime * (1.75 + uWind * 3.1)) * 0.68
               + sin(waveCoord * 2.1 - uTime * (3.0 + uWind * 4.1) + pos.z * 1.5) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.009 + uWind * 0.10) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.35;
    pos.y -= min(pos.y * 0.14, bend * bend * 0.55);
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.84), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. GLOSSY WAXY SATIN STRAP SHEEN, TRANSLUCENT EMERALD GLOW & WET LIMESTONE ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  // Flip normal smoothly for double-sided underside viewing so underside sori bars are always crisply lit!
  vec3 Ns = (dot(N, V) < 0.0 && kind > 1.5 && kind < 3.5) ? -N : N;
  float rawNdl = dot(Ns, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isStrap = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isWetRock = (kind < 0.5 && variant < 0.60) ? 1.0 : 0.0;
  float isCrozier = (kind > 3.5) ? 1.0 : 0.0;

  // Signature glossy waxy sheen across undulating Hart's-Tongue straps (smooth broad highlight — no pinpoint dots!)
  float waxySpec = (isStrap * (0.28 + uWet * 0.22) + isCrozier * 0.26 + isWetRock * (0.14 + uWet * 0.26))
                 * pow(max(dot(Ns, H), 0.0), 15.0) * (1.0 - snowCoat);

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(Ns, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sss = (isStrap * 1.10 + (kind > 2.5 && kind < 3.5 ? 0.55 : 0.0) + isCrozier * 0.65)
            * (backLight * (0.22 + 0.28 * flex) + rimGlow * 0.12) * max(L.y + 0.26, 0.0);

  vec3 foliHemi = mix(vec3(0.010, 0.026, 0.008), uSkyCol * 0.30 + vec3(0.028, 0.065, 0.016), Ns.y * 0.5 + 0.5) * 0.38;
  vec3 rockHemi = mix(vec3(0.045, 0.048, 0.048), uSkyCol * 0.38 + vec3(0.06, 0.065, 0.065), Ns.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(foliHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.15);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.28, 0.72, 0.08) * sss * uSunCol + vec3(0.76, 0.90, 0.72) * waxySpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  // Generous 18.5 px cap on solid strap blades & limestone ensures 100% continuous glossy ribbons even at macro!
  float maxPx = (kind < 0.5) ? 19.0 : ((kind > 1.5 && kind < 3.5) ? 18.5 : ((kind > 3.5) ? 15.0 : 12.0));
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

const PURE_HARTS_TONGUE_FS = `#version 300 es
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

    if (vKind > 1.5 && vKind < 3.5) {
      // Solid overlapping glossy strap-blade lamina (0.44 disc eliminates pegboard gaps!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      outColor = vec4(mix(vColor * 0.85, min(vColor * 1.10 + vec3(0.010), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 0.5) {
      // Solid weathered karst limestone & velvety moss cushions
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Dark purplish-mahogany basal stipes & pale central midribs
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.16 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      // Plump glossy coiled Spring tongue croziers
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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

export class HartsTongueFernLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: HartsTongueLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private fernProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private fernVao: WebGLVertexArrayObject;
  private fernVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedHartsTongueCloud;

  private orbitYaw = 0.50;
  private orbitPitch = 0.42;
  private orbitDist = 2.6;
  private orbitTarget: [number, number, number] = [0, 0.30, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: HartsTongueLabState = {
    seed: 20261220,
    view: 'crevice',
    seasonPhase: 0.44, // Glossy Emerald Summer (auto-cues to 0.16 on Spring Fiddleheads or 0.74 for Autumn Sori!)
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    frondCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: HartsTongueLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error("WebGL2 required for Hart's-Tongue Fern Lab");
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.fernProg = compileProgram(gl, PURE_HARTS_TONGUE_VS, PURE_HARTS_TONGUE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.fernVao = mkVao();
    this.fernVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateHartsTongueFern(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 30.0;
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
    const rng = createRng(99989);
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
    const strideBytes = HARTS_TONGUE_STRIDE * 4;
    gl.bindVertexArray(this.fernVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fernVbo);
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
    this.state.frondCount = this.cloud.frondCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: HartsTongueView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateHartsTongueFern(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: HartsTongueView): void {
    this.regenerate(this.state.seed, view);
    if (view === 'croziers') {
      this.state.seasonPhase = 0.16;
      this.state.autoCycle = false;
      this.onUpdate?.(this.state);
    } else if (view === 'wall') {
      this.state.seasonPhase = 0.72;
      this.state.autoCycle = false;
      this.onUpdate?.(this.state);
    }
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

  public setWeather(w: HartsTongueWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: HartsTongueTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: HartsTongueAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: HartsTongueCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.44;
      this.orbitPitch = 0.42;
      this.orbitDist = r * 1.58;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.36;
      this.orbitPitch = 0.34;
      this.orbitDist = 0.78;
    } else if (preset === 'under') {
      // Low crevice-level gaze highlighting the dark purplish stipes & parallel underside mahogany sori stripes!
      this.orbitTarget = [cx, cy + 0.08, cz];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.18;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.72;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.36, 15.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.04, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.36, 15.0);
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
    let sunDir: [number, number, number] = [0.56, 0.58, -0.58];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.66, 0.24, -0.71];
      sunCol = [1.86, 1.36, 0.76];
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
      Math.max(0.10, this.orbitTarget[1] + sp * this.orbitDist),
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
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.44 :
      this.state.weather === 'rain' ? 0.56 :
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

    // 2. Damp Limestone Scree Ground Disc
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

    // 3. 100% Pure 3D ASCII Hart's-Tongue Fern Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.fernProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.fernProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.fernProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.fernVao);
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
