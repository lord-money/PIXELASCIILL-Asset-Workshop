// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 3. Hart's-Tongue Fern (v2 Ultra-Hyper-Realistic)
// Hart's-Tongue Fern (Asplenium scolopendrium — bold, wide, glossy, undivided undulating strap-like emerald fronds
// jutting prominently out of angular wet weathered karst limestone crevices & mossy ledges)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Fern Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on limestone, moss, humus, stipes, strap blades, sori & croziers:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), wide continuous 2D parametric undivided strap blades (32x13 hero, 24x11
//     companion, micro-jittered with zero pegboard dots!), bold undulating ruffled margins, heart-lobed
//     bases, dark purplish-mahogany lower stipes transitioning to crisp pale central midribs, unmistakable
//     parallel oblique mahogany underside sori stripes, plump sculpted glossy Spring tongue croziers,
//     angular fractured tabular karst limestone slabs (zero round burger-bun domes!), and true evergreen
//     winter phenology!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9444-9453.jpg):
//       1. Hero-Scale Lush Broad Glossy Strap Fronds (00:08, 00:13, 00:15, 00:21):
//          enlarged strap fronds to bold botanical hero proportions (0.42-0.74 m long x 0.068-0.115 m
//          wide!) with lush 32x13 overlapping ribbons, dramatic undulating ruffled edges, rich deep
//          saturated jewel-emerald chlorophyll & silky curved waxy sheen so the fern rosettes
//          unmistakably dominate every crevice and ledge (9444, 9450, 9452, 9453.jpg!).
//       2. Angular Fractured Tabular Karst Limestone Slabs — ZERO Round Burger-Bun Domes (00:08, 00:10, 00:15, 00:20):
//          replaced spherical dome boulders with beveled, stratified, angular box-prism karst slabs
//          featuring sheared vertical fissure faces, horizontal bedding cracks, cool pale silver-grey
//          weathered limestone contrast & sparse dark olive-moss crevice accents (9445, 9446, 9448.jpg!).
//       3. Unmistakable Parallel Oblique Underside Mahogany Sori Bars (00:16, 00:18):
//          sculpted bold, crisp alternating dark-chocolate/mahogany linear sori ribs along the arching
//          & upturned undersides of mature cliff/crevice straps (9448, 9449.jpg!).
//       4. Bold Plump Sculptural Glossy Spring Fiddlehead Tongue Croziers (00:20):
//          enlarged Spring croziers into fleshy, tightly-coiled bright apple-green unrolling tongue
//          spirals (0.20-0.36 m tall, 5-wide plump cross-section) dusted with pale silvery hairs
//          rising dramatically out of the shadowed limestone fissure (9451.jpg!).
//       5. High-Contrast Karst-vs-Emerald Separation in All 4 Crevices (00:21, 00:23):
//          restrained moss coverage on pale grey limestone & deepened jewel-emerald strap saturation
//          so all 4 Hart's-Tongue colonies read crisply from overview down to extreme macro at 60 FPS.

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

  // Plush continuous glossy strap fronds solo (~75k-105k pts), silky 60 FPS in All 4 Crevices (~95k pts)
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
  // 1. ANGULAR FRACTURED TABULAR KARST LIMESTONE SLABS (ZERO ROUND BURGER-BUN DOMES!)
  //    Sampled directly over fractured box-prism top + sheared side cliff faces with bedding cracks!
  //    (Matching crisp pale grey limestone crevices in 9445, 9446, 9448, 9450.jpg!)
  // ===========================================================================
  const emitKarstSlab = (
    cx: number, cy: number, cz: number,
    hx: number, hy: number, hz: number,
    yaw: number, budget: number,
    mossAmount: number, paleKarst: boolean
  ) => {
    const nPts = Math.max(450, Math.round(budget * dens));
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);

    // Surface area weighting between flat fractured top terrace and sheared vertical crevice faces
    const topArea = (2 * hx) * (2 * hz);
    const sideXArea = (2 * hz) * hy * 2;
    const sideZArea = (2 * hx) * hy * 2;
    const totalArea = topArea + sideXArea + sideZArea;
    const pTop = topArea / totalArea;
    const pSideX = (topArea + sideXArea) / totalArea;

    for (let i = 0; i < nPts; i++) {
      const sel = rng();
      let lx = 0, ly = 0, lz = 0;
      let lnx = 0, lny = 1, lnz = 0;

      if (sel < pTop) {
        // Fractured tabular top terrace with subtle bevel near edge
        const u = rng() * 2.0 - 1.0;
        const v = rng() * 2.0 - 1.0;
        lx = u * hx;
        lz = v * hz;
        const edgeBevel = Math.max(Math.abs(u), Math.abs(v));
        const bevelDrop = smoothstepJS(0.76, 1.0, edgeBevel) * hy * 0.24;
        ly = hy - bevelDrop;
        lnx = u * smoothstepJS(0.76, 1.0, edgeBevel) * 0.45;
        lny = 1.0;
        lnz = v * smoothstepJS(0.76, 1.0, edgeBevel) * 0.45;
      } else if (sel < pSideX) {
        const sgn = rng() < 0.5 ? -1.0 : 1.0;
        const v = rng() * 2.0 - 1.0;
        const h = rng();
        // Slight inward taper near base + sharp vertical fracture steps
        lx = sgn * hx * mix(1.04, 0.90, h);
        ly = h * hy * 0.94;
        lz = v * hz;
        lnx = sgn; lny = 0.14; lnz = 0.0;
      } else {
        const sgn = rng() < 0.5 ? -1.0 : 1.0;
        const u = rng() * 2.0 - 1.0;
        const h = rng();
        lx = u * hx;
        ly = h * hy * 0.94;
        lz = sgn * hz * mix(1.04, 0.90, h);
        lnx = 0.0; lny = 0.14; lnz = sgn;
      }

      // Apply authentic karst bedding ledges & fractured rock chisel displacement!
      const nMacro = fbm3((cx + lx) * 2.6, (cy + ly) * 3.2, (cz + lz) * 2.6);
      const nFine  = fbm3((cx + lx) * 7.5 + 3.1, (cy + ly) * 7.5, (cz + lz) * 7.5 - 2.3);
      const bedding = Math.sin((cy + ly) * 24.0 + nMacro * 2.5) * 0.018;
      const disp = (nMacro - 0.5) * 0.14 + (nFine - 0.5) * 0.045 + bedding;

      lx += lnx * disp;
      ly += lny * disp * 0.55;
      lz += lnz * disp;

      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.015) continue;

      const [nx, ny, nz] = normalize3(
        lnx * cyaw - lnz * syaw + (nFine - 0.5) * 0.25,
        Math.max(0.08, lny + (nFine - 0.5) * 0.18),
        lnx * syaw + lnz * cyaw + (nFine - 0.5) * 0.25
      );

      // Restrained patchy dark woodland moss ONLY on selected upper edges (keeps pale limestone crisp & unmistakable!)
      const mossVal = ny * 0.85 + (nMacro - 0.54) * 0.95;
      const isMoss = (mossAmount > 0.04) && (mossVal > (1.38 - mossAmount * 0.72));
      if (isMoss) {
        const mSh = mix(0.38, 0.92, nFine);
        // Dark velvety olive-forest moss so luminous emerald Hart's-Tongue straps pop sharply against it!
        pushPt(wx, wy + 0.008, wz, nx, ny, nz,
          0.036 * mSh, 0.195 * mSh, 0.022 * mSh,
          0, 3, rRange(0.018, 0.026), 0.0, rng(), 0.76);
      } else {
        // Cool pale weathered silver-grey karst limestone (9445, 9446, 9450.jpg) OR wet charcoal cliff limestone (9448.jpg)
        const baseVal = paleKarst
          ? mix(0.36, 0.68, nFine * 0.52 + nMacro * 0.48)
          : mix(0.16, 0.36, nFine * 0.52 + nMacro * 0.48);
        // Darken recessed horizontal bedding cracks & lower crevice shadow
        const crackDark = smoothstepJS(-0.018, 0.014, bedding);
        const hAO = mix(0.62, 1.06, clamp(wy / Math.max(0.12, hy), 0.0, 1.0));
        const st = baseVal * mix(0.76, 1.06, crackDark) * hAO;
        const grain = 0.90 + rng() * 0.18;
        pushPt(wx, wy, wz, nx, ny, nz,
          st * 0.95 * grain, st * 0.97 * grain, st * 1.02 * grain,
          0, 2, rRange(0.020, 0.028), 0.0, rng(), paleKarst ? 0.30 : 0.45);
      }
    }
  };

  // Small compact velvety moss cushion tucked into a limestone pocket (exact 9446.jpg!)
  const emitMossCushion = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, goldenHue: boolean) => {
    const nPts = Math.max(80, Math.round(320 * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u, 0.0, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.3;
      const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
      const n = fbm3(cx + sx * 5.0, cy + sy * 5.0, cz + sz * 5.0);
      const wx = cx + sx * rx * (0.88 + 0.22 * n);
      const wy = cy + sy * ry * (0.85 + 0.25 * n);
      const wz = cz + sz * rz * (0.88 + 0.22 * n);
      const sh = mix(0.45, 1.05, sy * 0.65 + n * 0.35);
      pushPt(wx, wy, wz, sx * 0.5, Math.max(0.45, sy), sz * 0.5,
        (goldenHue ? 0.24 : 0.036) * sh,
        (goldenHue ? 0.27 : 0.225) * sh,
        (goldenHue ? 0.028 : 0.024) * sh,
        0, 3, rRange(0.015, 0.021), 0.0, rng(), 0.78);
    }
  };

  // ===========================================================================
  // 2. HERO-SCALE LUSH BROAD GLOSSY UNDIVIDED STRAP FROND (v2!)
  //    32x13 hero / 24x11 companion micro-jittered ribbon, 0.068-0.115 m wide, bold undulating
  //    ruffled margins, heart-eared base, dark mahogany lower stipe & crisp parallel underside sori!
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

    const elevRad = (elevDeg * Math.PI) / 180.0;
    const cosE = Math.cos(elevRad), sinE = Math.sin(elevRad);

    // Sweeping architectural tongue arch rising proudly above the limestone slabs! (9444, 9452, 9453.jpg!)
    const archDroop = frondLen * rRange(0.28, 0.46);
    const rollAngle = rRange(-0.32, 0.32);
    const waveFreq = rRange(16.0, 24.0);
    const wavePhase = rng() * Math.PI * 2;
    const waveAmp = rRange(0.009, 0.018); // Unmistakable crinkled/ruffled undulating Hart's-Tongue margins! (9444, 9445.jpg)

    const evalSpine = (u: number): [number, number, number] => {
      const s = u * frondLen;
      const horiz = s * cosE + Math.pow(u, 1.82) * (archDroop * 0.44);
      const vert = s * sinE - Math.pow(u, 2.02) * archDroop;
      return [cx + fwdX * horiz, Math.max(0.012, cy + vert), cz + fwdZ * horiz];
    };

    // 1. Stout Dark Purplish-Black / Mahogany Scaly Basal Stipe (u = 0..0.22 — exact 9446, 9448, 9452.jpg!)
    const stipeSegs = 16;
    for (let k = 0; k < stipeSegs; k++) {
      const u = (k / (stipeSegs - 1)) * 0.22;
      const [sx, sy, sz] = evalSpine(u);
      const isScale = (k < 8 && k % 2 === 0);
      pushPt(sx, sy, sz, fwdX * 0.15, 0.96, fwdZ * 0.15,
        isScale ? 0.36 : 0.08,
        isScale ? 0.18 : 0.045,
        isScale ? 0.055 : 0.040,
        1, 7, mix(0.014, 0.010, u / 0.22), u * 0.20, pSeed, 0.15);
    }

    // 2. Lush Solid Micro-Jittered Undivided Broad Strap Ribbon (32x13 hero / 24x11 companion — ZERO dotted edges!)
    const nU = detailHigh ? 32 : 24;
    const nV = detailHigh ? 13 : 11;
    const midV = (nV - 1) / 2;

    for (let iu = 0; iu < nU; iu++) {
      const uFrac = iu / (nU - 1);
      const uSpineBase = mix(0.14, 1.0, uFrac);
      const [rx, ry, rz] = evalSpine(uSpineBase);
      const [rxN, ryN, rzN] = evalSpine(Math.min(1.0, uSpineBase + 0.022));
      const [tx, ty, tz] = normalize3(rxN - rx, ryN - ry, rzN - rz);
      const [upX0, upY0, upZ0] = normalize3(-tx * ty, tx * tx + tz * tz, -tz * ty);
      const [latX0, latY0, latZ0] = normalize3(ty * upZ0 - tz * upY0, tz * upX0 - tx * upZ0, tx * upY0 - ty * upX0);

      const tw = rollAngle * uFrac;
      const ctw = Math.cos(tw), stw = Math.sin(tw);
      const latX = latX0 * ctw + upX0 * stw;
      const latY = latY0 * ctw + upY0 * stw;
      const latZ = latZ0 * ctw + upZ0 * stw;
      const upX = upX0 * ctw - latX0 * stw;
      const upY = upY0 * ctw - latY0 * stw;
      const upZ = upZ0 * ctw - latZ0 * stw;

      // Iconic Hart's-Tongue broad strap profile: rounded cordate heart-lobes -> wide parallel strap -> blunt-pointed tongue tip!
      let wEnv: number;
      if (uFrac < 0.11) {
        wEnv = 0.74 + (uFrac / 0.11) * 0.26;
      } else if (uFrac < 0.78) {
        wEnv = 1.0 - Math.abs(uFrac - 0.44) * 0.12;
      } else {
        const tipT = (uFrac - 0.78) / 0.22;
        wEnv = Math.pow(Math.max(0.0, 1.0 - tipT), 0.68);
      }

      const flex = clamp(Math.pow(uSpineBase, 1.38) * 0.56, 0.06, 0.62);

      for (let iv = 0; iv < nV; iv++) {
        const isMidrib = (iv === midV && uFrac < 0.94);
        const uJit = isMidrib ? 0.0 : (rng() - 0.5) * (0.45 / nU);
        const vBase = (iv / (nV - 1)) * 2.0 - 1.0;
        const v = clamp(vBase + (isMidrib ? 0.0 : (rng() - 0.5) * (0.42 / nV)), -1.0, 1.0);
        const absV = Math.abs(v);

        const lat = v * maxHalfW * wEnv;
        // Bold sinusoidal ruffled margins + gentle V-channel cross-section along glossy strap (9444, 9445, 9447.jpg!)
        const ruffle = Math.sin(uFrac * waveFreq + wavePhase + (v > 0 ? 0.0 : 1.25)) * waveAmp * Math.pow(absV, 1.28);
        const vCup = absV * absV * 0.011;
        const px = rx + tx * (uJit * frondLen) + latX * lat + upX * (vCup + ruffle);
        const py = Math.max(0.012, ry + ty * (uJit * frondLen) + latY * lat + upY * (vCup + ruffle));
        const pz = rz + tz * (uJit * frondLen) + latZ * lat + upZ * (vCup + ruffle);

        const waveSlope = Math.cos(uFrac * waveFreq + wavePhase + (v > 0 ? 0.0 : 1.25)) * 0.30 * absV;
        const [nx, ny, nz] = normalize3(
          upX + latX * (-v * 0.28) + tx * waveSlope,
          Math.max(0.22, upY + latY * (-v * 0.28) + ty * waveSlope),
          upZ + latZ * (-v * 0.28) + tz * waveSlope
        );

        const crownAO = mix(0.40, 1.15, Math.pow(uFrac, 0.50)) * sunMix;
        const ptRad = mix(0.0185, 0.0125, Math.pow(uFrac, 0.85)) * (isMidrib ? 0.82 : 1.0);

        if (isMidrib) {
          // Dark mahogany-black lower midrib -> bright pale chartreuse-cream upper midrib (exact 9452, 9444.jpg!)
          const darkBase = smoothstepJS(0.46, 0.05, uFrac);
          const r = mix(0.32, 0.08, darkBase) * crownAO;
          const g = mix(0.60, 0.05, darkBase) * crownAO;
          const b = mix(0.12, 0.04, darkBase) * crownAO;
          pushPt(px, py + 0.003, pz, nx, ny, nz, r, g, b,
            1, 7, ptRad, flex, pSeed, darkBase > 0.5 ? 0.20 : 0.78);
        } else {
          // Subtle parallel oblique herringbone lateral veins across the glossy jewel-emerald strap (9444, 9452.jpg!)
          const veinWave = Math.sin((uFrac * 24.0 - absV * 3.0) * Math.PI);
          const isVein = (veinWave > 0.64 && absV > 0.16 && absV < 0.88);
          const marginRim = smoothstepJS(0.76, 1.0, absV);

          let r: number, g: number, b: number;
          if (brightLime) {
            // Vivid sunlit limestone-crevice emerald-lime (high saturation, zero washed-out pale grey-green! 9445, 9446, 9452.jpg)
            r = mix(0.045, 0.18, hue * 0.45 + marginRim * 0.55) * crownAO;
            g = mix(0.30, 0.56, hue * 0.35 + uFrac * 0.35 + (isVein ? 0.12 : 0.0)) * crownAO;
            b = mix(0.018, 0.050, hue) * crownAO;
          } else {
            // Deep rich waxy jewel-emerald woodland Hart's-Tongue (exact 9444, 9450, 9453.jpg!)
            r = mix(0.016, 0.095, hue * 0.45 + marginRim * 0.55) * crownAO;
            g = mix(0.24, 0.48, hue * 0.35 + uFrac * 0.35 + (isVein ? 0.12 : 0.0)) * crownAO;
            b = mix(0.022, 0.056, hue) * crownAO;
          }

          if (isVein) {
            r *= 1.22; g *= 1.12; b *= 1.08;
          }
          const edgeVar = clamp(absV * 0.68 + uFrac * 0.32, 0.0, 1.0);
          pushPt(px, py, pz, nx, ny, nz, r, g, b,
            2, 3, ptRad, flex, pSeed, edgeVar);

          // 3. Bold Unmistakable Parallel Oblique Mahogany Underside Sori Bars (exact 9448, 9449.jpg!)
          if (showUndersideSori && uFrac > 0.12 && uFrac < 0.92 && absV > 0.14 && absV < 0.86) {
            const isSorusStripe = ((iu % 2) === 0);
            const ux = px - upX * 0.008;
            const uy = Math.max(0.008, py - upY * 0.008);
            const uz = pz - upZ * 0.008;
            if (isSorusStripe) {
              pushPt(ux, uy, uz, -nx, -ny, -nz,
                0.38 * crownAO, 0.13 * crownAO, 0.038 * crownAO,
                3, 12, ptRad * 0.94, flex, pSeed, 0.88);
            } else {
              pushPt(ux, uy, uz, -nx, -ny, -nz,
                0.14 * crownAO, 0.42 * crownAO, 0.055 * crownAO,
                3, 3, ptRad * 0.92, flex, pSeed, 0.25);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. BOLD PLUMP GLOSSY SPRING COILED TONGUE CROZIERS (exact 9451.jpg!)
  // ===========================================================================
  const emitHartsTongueCrozier = (cx: number, cy: number, cz: number, az: number, scale: number, pSeed: number) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sideX = -sa, sideZ = ca;
    const stalkH = rRange(0.20, 0.36) * scale;
    const coilRad = rRange(0.044, 0.064) * scale;
    const width = 0.030 * scale;

    for (let m = 0; m < 38; m++) {
      const mt = m / 37;
      let px: number, py: number, pz: number;
      if (mt < 0.40) {
        const u = mt / 0.40;
        px = cx + ca * (0.032 * scale + u * 0.075 * scale);
        py = cy + 0.015 + u * stalkH;
        pz = cz + sa * (0.032 * scale + u * 0.075 * scale);
      } else {
        const u = (mt - 0.40) / 0.60;
        const theta = u * Math.PI * 2.40;
        const cr = coilRad * (1.0 - u * 0.62);
        const x0 = cx + ca * (0.107 * scale - coilRad * 0.36);
        const y0 = cy + 0.015 + stalkH;
        const z0 = cz + sa * (0.107 * scale - coilRad * 0.36);
        px = x0 + ca * (Math.cos(theta) * cr);
        py = y0 + Math.sin(theta) * cr;
        pz = z0 + sa * (Math.cos(theta) * cr);
      }
      // 5-wide fleshy sculpted glossy green tongue coil dusted with pale silvery hairs (9451.jpg!)
      for (let wi = -2; wi <= 2; wi++) {
        const isHair = (Math.abs(wi) === 2 && m % 3 === 0);
        const sh = mix(0.50, 1.18, mt);
        pushPt(px + sideX * (wi * width * 0.36), py, pz + sideZ * (wi * width * 0.36),
          ca * 0.35, 0.90, sa * 0.35,
          (isHair ? 0.64 : 0.14) * sh,
          (isHair ? 0.74 : 0.54) * sh,
          (isHair ? 0.36 : 0.045) * sh,
          4, 3, mix(0.017, 0.0115, mt) * scale, 0.28, pSeed, isHair ? 0.85 : 0.35);
      }
    }
  };

  // ===========================================================================
  // 4. COMPLETE HERO-SCALE HART'S-TONGUE CREVICE ROSETTE (v2!)
  // ===========================================================================
  const emitHartsTongueRosette = (
    cx: number, cy: number, cz: number,
    scale: number, arcCenterAz: number, arcSpanRad: number,
    frondTarget: number, showSori: boolean, brightLime: boolean,
    detailHigh: boolean, sunMix: number, extraCroziers: boolean
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;

    // 1. Shaggy Rusty-Brown Scaly Rhizome Crown tucked inside the wet crevice
    const crownPts = Math.max(14, Math.round(36 * sqrtDens));
    for (let k = 0; k < crownPts; k++) {
      const a = k * golden;
      const r = Math.sqrt((k + 0.5) / crownPts) * 0.082 * scale;
      pushPt(cx + Math.cos(a) * r, cy + 0.018, cz + Math.sin(a) * r,
        Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3,
        0.34, 0.16, 0.050, 1, 3, 0.017 * scale, 0.02, pSeed, 0.18);
    }

    // 2. Plump Coiled Spring Fiddlehead Croziers tucked inside the rosette heart (9451.jpg!)
    const nCroziers = Math.max(4, Math.round((extraCroziers ? 10 : 5) * sqrtDens));
    for (let c = 0; c < nCroziers; c++) {
      const ca = (arcSpanRad >= Math.PI * 1.95)
        ? (c * golden + rRange(-0.15, 0.15))
        : (arcCenterAz - arcSpanRad * 0.42 + (c / Math.max(1, nCroziers - 1)) * (arcSpanRad * 0.84) + rRange(-0.14, 0.14));
      emitHartsTongueCrozier(cx, cy, cz, ca, scale * (extraCroziers ? rRange(0.95, 1.32) : rRange(0.75, 1.05)), pSeed);
    }

    // 3. Bold Hero-Scale Glossy Undivided Strap-Like Fronds (0.42-0.74 m long x 0.068-0.115 m wide!)
    const nFronds = Math.max(7, Math.round(frondTarget * sqrtDens));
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
        // Steep upright glossy central swords rising well above the limestone rim!
        elevDeg = rRange(56, 76);
        len = rRange(0.46, 0.72) * scale;
        halfW = rRange(0.036, 0.052) * scale;
      } else if (tier === 1) {
        // Broad sweeping mid-tier undulating emerald ribbons
        elevDeg = rRange(32, 52);
        len = rRange(0.44, 0.70) * scale;
        halfW = rRange(0.040, 0.058) * scale;
      } else {
        // Graceful cascading outer tongues draping proudly over the grey limestone slabs
        elevDeg = rRange(14, 30);
        len = rRange(0.36, 0.58) * scale;
        halfW = rRange(0.036, 0.054) * scale;
      }

      emitHartsTongueFrond(cx, cy, cz, az, elevDeg, len, halfW, showSori, detailHigh, pSeed, sunMix, brightLime);
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT WET LIMESTONE CREVICE FORMS (v2 Angular Slabs + Hero Ferns!)
  // ===========================================================================
  const buildLimestoneCrevicePatch = (cx: number, cz: number) => {
    // Crisp, angular pale silver-grey karst limestone slabs framing a diagonal gryke fissure (exact 9445, 9446.jpg!)
    emitKarstSlab(cx - 0.50, -0.02, cz - 0.44, 0.72, 0.30, 0.40,  0.46, 3600, 0.14, true);
    emitKarstSlab(cx + 0.52, -0.02, cz + 0.40, 0.68, 0.24, 0.38,  0.44, 3000, 0.14, true);
    emitKarstSlab(cx + 0.58, -0.02, cz - 0.46, 0.42, 0.26, 0.32, -0.28, 1700, 0.10, true);

    // Compact olive-gold & dark emerald moss cushions tucked on the pale grey karst pavement (9446.jpg!)
    emitMossCushion(cx - 0.42, 0.24, cz - 0.34, 0.16, 0.06, 0.12, true);
    emitMossCushion(cx + 0.34, 0.19, cz + 0.30, 0.15, 0.05, 0.12, false);

    // Lush hero Hart's-Tongue rosettes bursting boldly OUT of the diagonal pale limestone fissure!
    emitHartsTongueRosette(cx - 0.02, 0.06, cz - 0.02, 1.16, 0.46, Math.PI * 1.95, 19, true, true, true, 1.0, false);
    emitHartsTongueRosette(cx - 0.42, 0.05, cz + 0.24, 0.94, 0.72, Math.PI * 1.70, 13, true, true, false, 0.95, false);
    emitHartsTongueRosette(cx + 0.42, 0.06, cz - 0.22, 0.96, 0.35, Math.PI * 1.65, 13, true, true, false, 0.96, false);
  };

  const buildMossyRockRosettePatch = (cx: number, cz: number) => {
    // Massive, dramatic, jewel-emerald Hart's-Tongue woodland rosette framed by low angular mossy limestone blocks (9444, 9450, 9453.jpg!)
    emitKarstSlab(cx - 0.64, -0.02, cz - 0.48, 0.48, 0.24, 0.36,  0.32, 2200, 0.42, false);
    emitKarstSlab(cx + 0.64, -0.02, cz - 0.36, 0.44, 0.20, 0.34, -0.42, 1800, 0.38, true);
    emitKarstSlab(cx - 0.56, -0.02, cz + 0.54, 0.38, 0.16, 0.30,  0.62, 1400, 0.46, false);

    emitMossCushion(cx - 0.42, 0.18, cz - 0.32, 0.18, 0.07, 0.14, false);

    // Massive centerpiece Hart's-Tongue rosette + flanking rosettes — the glossy broad fronds clearly dominate!
    emitHartsTongueRosette(cx,        0.05, cz,        1.24, 0.0, Math.PI * 2.0,  22, true, false, true, 1.0, false);
    emitHartsTongueRosette(cx + 0.64, 0.05, cz + 0.18, 0.94, 0.4, Math.PI * 1.85, 13, true, false, false, 0.94, false);
    emitHartsTongueRosette(cx - 0.60, 0.05, cz + 0.12, 0.90, 2.2, Math.PI * 1.75, 12, true, false, false, 0.92, false);
  };

  const buildWetCliffSoriPatch = (cx: number, cz: number) => {
    // Steep fractured wet limestone cliff wall with bold arching strap fronds jutting forward & showcasing parallel mahogany sori! (9448, 9449, 9452.jpg!)
    emitKarstSlab(cx - 0.14,  0.00, cz - 0.56, 0.92, 0.72, 0.32,  0.08, 4200, 0.18, false);
    emitKarstSlab(cx + 0.64,  0.00, cz - 0.46, 0.52, 0.54, 0.30, -0.18, 2400, 0.16, true);
    emitKarstSlab(cx - 0.62, -0.02, cz + 0.14, 0.40, 0.20, 0.32,  0.34, 1500, 0.30, false);

    // Upper cliff-ledge rosette jutting forward (+Z) so parallel underside mahogany sori stripes shine dramatically!
    emitHartsTongueRosette(cx - 0.04, 0.34, cz - 0.18, 1.18, 1.55, Math.PI * 1.25, 18, true, true, true, 1.0, false);
    // Lower cliff-base crevice rosette
    emitHartsTongueRosette(cx + 0.36, 0.08, cz - 0.02, 1.04, 1.35, Math.PI * 1.35, 15, true, true, true, 0.96, false);
    emitHartsTongueRosette(cx - 0.44, 0.05, cz + 0.36, 0.88, 1.65, Math.PI * 1.55, 11, true, false, false, 0.92, false);
  };

  const buildSpringCroziersPatch = (cx: number, cz: number) => {
    // Pale karst crevice bursting with plump sculpted glossy green Spring fiddlehead croziers beside overwintered straps! (9451.jpg!)
    emitKarstSlab(cx - 0.52, -0.02, cz - 0.42, 0.66, 0.26, 0.36,  0.38, 2800, 0.20, true);
    emitKarstSlab(cx + 0.54, -0.02, cz + 0.36, 0.62, 0.22, 0.34,  0.42, 2400, 0.20, true);
    emitMossCushion(cx - 0.34, 0.20, cz - 0.28, 0.16, 0.06, 0.12, false);

    emitHartsTongueRosette(cx,        0.06, cz,        1.16, 0.50, Math.PI * 1.95, 14, false, true, true, 1.0, true);
    emitHartsTongueRosette(cx - 0.42, 0.05, cz + 0.24, 0.90, 0.80, Math.PI * 1.65, 10, false, true, false, 0.94, true);
    emitHartsTongueRosette(cx + 0.40, 0.05, cz - 0.22, 0.92, 0.35, Math.PI * 1.60, 10, false, true, false, 0.96, true);
  };

  let centerX = 0, centerY = 0.36, centerZ = 0, radius = 1.66;
  let macroTarget: [number, number, number] = [0.06, 0.38, 0.14];

  if (view === 'crevice') {
    buildLimestoneCrevicePatch(0, 0);
    centerX = 0; centerY = 0.36; centerZ = 0; radius = 1.68;
    macroTarget = [0.04, 0.38, 0.12];
  } else if (view === 'rosette') {
    buildMossyRockRosettePatch(0, 0);
    centerX = 0; centerY = 0.34; centerZ = 0; radius = 1.66;
    macroTarget = [0.08, 0.36, 0.14];
  } else if (view === 'wall') {
    buildWetCliffSoriPatch(0, 0);
    centerX = 0; centerY = 0.46; centerZ = -0.06; radius = 1.70;
    macroTarget = [0.04, 0.52, 0.12];
  } else if (view === 'croziers') {
    buildSpringCroziersPatch(0, 0);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 1.62;
    macroTarget = [0.04, 0.34, 0.10];
  } else {
    buildLimestoneCrevicePatch(-2.08,  1.76);
    buildMossyRockRosettePatch( 2.08,  1.76);
    buildWetCliffSoriPatch(    -2.08, -1.76);
    buildSpringCroziersPatch(   2.08, -1.76);
    centerX = 0; centerY = 0.38; centerZ = 0; radius = 3.80;
    macroTarget = [-2.00, 0.38, 1.88];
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
// Shaders — Pixel-ASCII Shaded Gorge Sky, Damp Limestone Floor & Pure 3D ASCII Hart's-Tongue Fern v2!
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

  vec3 limestoneScree = mix(vec3(0.088, 0.098, 0.096), vec3(0.165, 0.175, 0.172), n1 * 0.55 + grit * 0.45);
  vec3 dampMoss       = mix(vec3(0.024, 0.105, 0.020), vec3(0.070, 0.180, 0.030), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(limestoneScree, dampMoss, smoothstep(0.34, 0.78, n2) * 0.54);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.11, 0.09, 0.045), vec3(0.18, 0.14, 0.06), n2), aut * 0.38);
  col = mix(col, vec3(0.09, 0.10, 0.095), win * 0.36);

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

// --- 100% Pure 3D ASCII Hart's-Tongue Fern Shader v2 (Glossy Jewel-Emerald Satin Sheen + Crisp Karst Relief!) ---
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
  float autPhase = smoothstep(0.62 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win      = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 3.5) {
    float emerge = smoothstep(0.03 + pSeed * 0.04, 0.12 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.24 + pSeed * 0.06, 0.36 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.45, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }

    float winterSettle = 1.0 - win * 0.14;
    pos.y *= winterSettle;

    if (kind > 1.5 && kind < 2.5) {
      vec3 autDeep = mix(albedo * vec3(0.82, 0.88, 0.85), vec3(0.36, 0.24, 0.05), smoothstep(0.76, 1.0, variant) * 0.55);
      albedo = mix(albedo, autDeep, autPhase * 0.65);
      albedo = mix(albedo, albedo * vec3(0.72, 0.82, 0.80), win * 0.55);
    } else if (kind > 2.5 && kind < 3.5 && variant > 0.5) {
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

  // --- 3. GLOSSY WAXY SATIN STRAP SHEEN, TRANSLUCENT EMERALD GLOW & WET KARST SLABS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  vec3 Ns = (dot(N, V) < 0.0 && kind > 1.5 && kind < 3.5) ? -N : N;
  float rawNdl = dot(Ns, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isStrap = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isWetRock = (kind < 0.5 && variant < 0.60) ? 1.0 : 0.0;
  float isCrozier = (kind > 3.5) ? 1.0 : 0.0;

  // Smooth broad waxy specular sheen across undulating Hart's-Tongue straps (no pinpoint white dots!)
  float waxySpec = (isStrap * (0.28 + uWet * 0.22) + isCrozier * 0.26 + isWetRock * (0.14 + uWet * 0.26))
                 * pow(max(dot(Ns, H), 0.0), 14.0) * (1.0 - snowCoat);

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(Ns, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sss = (isStrap * 1.10 + (kind > 2.5 && kind < 3.5 ? 0.55 : 0.0) + isCrozier * 0.65)
            * (backLight * (0.22 + 0.28 * flex) + rimGlow * 0.12) * max(L.y + 0.26, 0.0);

  vec3 foliHemi = mix(vec3(0.010, 0.026, 0.008), uSkyCol * 0.30 + vec3(0.028, 0.065, 0.016), Ns.y * 0.5 + 0.5) * 0.36;
  vec3 rockHemi = mix(vec3(0.045, 0.048, 0.050), uSkyCol * 0.38 + vec3(0.06, 0.065, 0.068), Ns.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(foliHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.15);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.24, 0.72, 0.06) * sss * uSunCol + vec3(0.76, 0.90, 0.72) * waxySpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (kind < 0.5) ? 19.5 : ((kind > 1.5 && kind < 3.5) ? 19.5 : ((kind > 3.5) ? 16.0 : 12.5));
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
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.10 + vec3(0.010), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.46) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.16 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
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

  private orbitYaw = 0.44;
  private orbitPitch = 0.40;
  private orbitDist = 2.6;
  private orbitTarget: [number, number, number] = [0, 0.36, 0];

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
    seasonPhase: 0.44,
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
      this.orbitPitch = 0.40;
      this.orbitDist = r * 1.56;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.36;
      this.orbitPitch = 0.34;
      this.orbitDist = 0.84;
    } else if (preset === 'under') {
      this.orbitTarget = [cx, cy + 0.08, cz];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.18;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.70;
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
