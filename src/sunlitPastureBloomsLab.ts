// PIXELASCIILL Asset Workshop — 4. Wildflowers, Forbs & Broadleaf Meadow Herbs — 1. Sunlit Pasture Blooms
// Oxeye Daisy (Leucanthemum vulgare), Meadow Buttercup (Ranunculus acris), Dandelion (Taraxacum officinale —
// golden blooms + fragile white puffball clocks), Yarrow (Achillea millefolium) & Red/White Clover (Trifolium)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Wildflower Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stems/rosettes/leaves/petals/discs/clocks/corymbs:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), seamless olive-green basal leaf rosettes & fine emerald pasture grass,
//     unbroken 16-to-22 segment curved stems (macro-proof continuity!), unified seasonal height scaling
//     (ZERO floating detached blooms!), and explicitly sculpted species-accurate flower architectures!
//   - Five Iconic Sunlit Pasture Wildflower Species (matching reference photos 9322-9331.jpg):
//       * Oxeye Daisy (Leucanthemum vulgare): Slender upright stems (0.34–0.66 m) topped with domed
//         golden-saffron disc centers ringed by 18–22 distinct radiating pure-white ray petals (9322, 9323.jpg).
//       * Meadow Buttercup (Ranunculus acris): Forked branching stems (0.30–0.62 m) bearing concave 5-petal
//         varnished glossy lemon-butter yellow cups with enamel-like specular sheen & lime-gold centers (9324, 9325.jpg).
//       * Dandelion (Taraxacum officinale): Low toothed leaf rosettes sending up smooth stalks (0.14–0.34 m)
//         in two vivid stages — radiant golden-saffron sunburst blooms AND fragile translucent spherical white
//         puffball seedheads ("clocks") with dark central seed cores & wind-borne parachute seeds (9326.jpg).
//       * Yarrow (Achillea millefolium): Stiff stems (0.36–0.64 m) clothed in feathery fern-like emerald leaves
//         crowned by flat-topped compound corymb plates of tiny 5-petal pale-cream/white florets (9327.jpg).
//       * Red & White Clover (Trifolium pratense & T. repens): Trifoliate V-chevron emerald collar leaves
//         cradling rosy-magenta Red Clover globes & creamy-white White Clover heads (9328, 9329, 9330.jpg).
//   - 4 Distinct Ecological Wildflower Pasture Forms (+ Cleanly Spaced All 4 Blooms Showcase):
//       1. Wildflower Meadow (Default): Sunlit rolling tapestry weaving all 5 pasture wildflowers (9331.jpg).
//       2. Oxeye & Yarrow: Tall sunlit white-and-gold Oxeye Daisies paired with flat cream Yarrow plates.
//       3. Buttercup & Dandelion: Glossy yellow Buttercup cups with Dandelion sunbursts & white puffball clocks.
//       4. Clover Meadow: Plush rosy-magenta Red Clover & ivory White Clover blooms over V-chevron trifoliate mats.

export type SunlitBloomView = 'all' | 'meadow' | 'daisy' | 'buttercup' | 'clover';
export type SunlitBloomWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type SunlitBloomTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type SunlitBloomCamPreset = 'hero' | 'macro' | 'eye' | 'top';
export type SunlitBloomAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface SunlitBloomLabState {
  seed: number;
  view: SunlitBloomView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: SunlitBloomWeather;
  timePreset: SunlitBloomTimePreset;
  camPreset: SunlitBloomCamPreset;
  asciiMode: SunlitBloomAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  bloomCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = olive-emerald basal leaf rosettes (toothed dandelion, lobed buttercup, trifoliate clover)
//                          1 = fine emerald pasture grass blades, unbroken 16-22 seg stems, yarrow fern-leaves & green calyxes
//                          2 = Oxeye Daisy pure-white ray petals (variant >= 0.45) & domed golden-saffron disc center (< 0.45)
//                          3 = Meadow Buttercup glossy varnished yellow 5-petal cups (variant >= 0.35) & lime-gold stamens (< 0.35)
//                          4 = Dandelion golden sunburst blooms (variant < 0.50) & fragile white puffball seedhead clocks (>= 0.50)
//                          5 = Yarrow flat-topped compound pale-cream/white corymb clusters
//                          6 = Red Clover rosy-magenta (>= 0.50) & White Clover ivory-cream (< 0.50) ovoid pom-pom heads
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const SUNLIT_BLOOMS_STRIDE = 15;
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

export interface GeneratedSunlitBloomCloud {
  data: Float32Array;
  pointCount: number;
  bloomCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateSunlitPastureBlooms(seed: number, view: SunlitBloomView): GeneratedSunlitBloomCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let bloomCount = 0;

  // Plush detailed blooms solo (~150k-180k pts), buttery mobile 60 FPS in All 4 Blooms (~185k pts)
  const dens = view === 'all' ? 0.29 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Multi-lobed organic meadow drift perimeter (ZERO circular doormat edges!)
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.18 * Math.sin(ang * 2.0 + cx * 0.7) + 0.13 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 1.05 + 3.1, 0.2, wz * 1.05 - 2.7) - 0.5) * 0.42 + harmonic;
    const normD = dist / Math.max(0.40, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.40) / 0.64), 0, 1);
  };

  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.15 + 2.1, 0.3, wz * 1.15 - 1.7) - 0.34) * 0.020;
    return h * ef;
  };

  // Helper: build an orthonormal tangent basis tilted toward (tiltX, tiltZ) for naturally angled flower faces!
  const makeTiltBasis = (tiltX: number, tiltZ: number) => {
    const [uy_x, uy_y, uy_z] = normalize3(tiltX, 1.0, tiltZ);
    const [ux_x, ux_y, ux_z] = normalize3(uy_y, -uy_x, 0.0);
    const uz_x = uy_y * ux_z - uy_z * ux_y;
    const uz_y = uy_z * ux_x - uy_x * ux_z;
    const uz_z = uy_x * ux_y - uy_y * ux_x;
    return { ux: [ux_x, ux_y, ux_z], uy: [uy_x, uy_y, uy_z], uz: [uz_x, uz_y, uz_z] };
  };

  // ===========================================================================
  // 1. LUSH EMERALD PASTURE GRASS MATRIX & BROADLEAF BASAL ROSETTES
  // ===========================================================================
  const emitPastureGrassMatrix = (cx: number, cz: number, rad: number, bladeBudget: number) => {
    const nBlades = Math.round(bladeBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 1.10;
      const wz = cz + Math.sin(a) * rad * rf * 1.10;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.25) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.4, 0.3, wz * 1.4);
      const az = rng() * Math.PI * 2;
      const dirX = Math.cos(az) * 0.65 + 0.34;
      const dirZ = Math.sin(az) * 0.65 + 0.12;
      const dl = Math.hypot(dirX, dirZ) || 1;
      const lx = dirX / dl, lz = dirZ / dl;
      const bH = rRange(0.16, 0.36) * mix(0.42, 1.05, ef) * mix(0.84, 1.14, swell);
      const arch = bH * rRange(0.55, 1.15);
      const hue = rng();
      const pSeed = rng();
      const segs = 9;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.14) / segs;
        const px = wx + lx * (Math.pow(t, 1.50) * arch);
        const py = gy + 0.002 + Math.sin(t * Math.PI * 0.63) * bH;
        const pz = wz + lz * (Math.pow(t, 1.50) * arch);
        const [nx, ny, nz] = normalize3(lx * (0.20 + 0.30 * t), mix(0.76, 0.98, t), lz * (0.20 + 0.30 * t));
        const sh = clamp(mix(0.22, 1.16, Math.pow(t, 0.76)) * mix(0.75, 1.08, swell), 0.10, 1.22);
        pushPt(px, py, pz, nx, ny, nz,
          mix(0.018, 0.175, t) * (0.86 + hue * 0.24) * sh,
          mix(0.078, 0.445, t) * (0.88 + hue * 0.22) * sh,
          mix(0.012, 0.045, t) * (0.86 + hue * 0.24) * sh,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.0135, 0.0062, t), Math.pow(t, 1.38) * 0.68, pSeed, hue);
      }
    }
  };

  // Broadleaf toothed/lobed herb basal rosette (grounds Dandelion, Daisy & Buttercup crowns!)
  const emitBasalLeafRosette = (wx: number, gy: number, wz: number, nLeaves: number, maxLen: number, hueShift: number) => {
    const pSeed = rng();
    const baseAz = rng() * Math.PI * 2;
    for (let l = 0; l < nLeaves; l++) {
      const a = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.28, 0.28);
      const ca = Math.cos(a), sa = Math.sin(a);
      const len = maxLen * rRange(0.70, 1.15);
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        const lx = wx + ca * (t * len);
        const ly = gy + 0.010 + Math.sin(t * Math.PI * 0.78) * 0.045;
        const lz = wz + sa * (t * len);
        const sh = mix(0.55, 1.05, t);
        pushPt(lx, ly, lz, ca * 0.25, 0.94, sa * 0.25,
          mix(0.030, 0.085, t) * (0.85 + hueShift * 0.25) * sh,
          mix(0.145, 0.340, t) * (0.88 + hueShift * 0.22) * sh,
          mix(0.018, 0.040, t) * sh,
          0, (k === 4 ? 14 : 3), mix(0.015, 0.022, Math.sin(t * Math.PI * 0.85)), t * 0.18, pSeed, hueShift);
      }
    }
  };

  // ===========================================================================
  // 2. FIVE SCULPTED ULTRA-HYPER-REALISTIC SUNLIT PASTURE WILDFLOWERS!
  // ===========================================================================

  // 2A. OXEYE DAISY (Leucanthemum vulgare — 9322, 9323.jpg!)
  //     Unbroken 18-segment slender deep-green stem (0.32–0.65 m) with toothed stem leaves, green involucre cup,
  //     prominent domed bright golden-saffron disc center & 18–20 crisp radiating pure-white ray petals!
  const emitOxeyeDaisy = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const leanX = Math.cos(az) * rRange(0.04, 0.14) + 0.04;
    const leanZ = Math.sin(az) * rRange(0.04, 0.14) + 0.02;
    const stemH = rRange(0.32, 0.64) * hScale;
    const segs = 18;

    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.12) / segs;
      const px = wx + leanX * Math.pow(t, 1.45);
      const py = gy + 0.002 + t * stemH;
      const pz = wz + leanZ * Math.pow(t, 1.45);
      const sh = mix(0.28, 1.08, t) * sunMix;
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        mix(0.025, 0.095, t) * sh, mix(0.11, 0.34, t) * sh, mix(0.015, 0.038, t) * sh,
        1, 7, mix(0.011, 0.0075, t), Math.pow(t, 1.38) * 0.82, pSeed, hue);
      hx = px; hy = py; hz = pz;

      // Small narrow toothed clasping daisy leaves partway up the stem (9322.jpg!)
      if (k === 5 || k === 9) {
        const la = az + (k === 5 ? 1.8 : -1.7);
        for (let m = 1; m <= 3; m++) {
          const mt = m / 3;
          pushPt(px + Math.cos(la) * mt * 0.045, py + mt * 0.015, pz + Math.sin(la) * mt * 0.045,
            Math.cos(la) * 0.3, 0.92, Math.sin(la) * 0.3,
            0.055 * sh, 0.255 * sh, 0.028 * sh, 0, 14, 0.013, Math.pow(t, 1.38) * 0.80, pSeed, 0.4);
        }
      }
    }

    // Green involucre calyx cup right under the daisy head
    const flex = 0.85;
    const faceTiltX = leanX * 1.4 + rRange(-0.28, 0.28);
    const faceTiltZ = leanZ * 1.4 + rRange(-0.28, 0.28);
    const { ux, uy, uz } = makeTiltBasis(faceTiltX, faceTiltZ);
    const headRad = rRange(0.026, 0.038) * mix(0.85, 1.12, hScale);
    const discRad = headRad * 0.35;

    pushPt(hx - uy[0] * 0.008, hy - uy[1] * 0.008, hz - uy[2] * 0.008,
      -uy[0], -uy[1], -uy[2], 0.06, 0.24, 0.04, 1, 3, discRad * 1.25, flex, pSeed, 0.5);

    // 1. Prominent Domed Bright Golden-Saffron Disc Center (13 tightly packed disc florets — 9322, 9323.jpg!)
    const golden = 2.39996323;
    for (let d = 0; d < 13; d++) {
      const rf = Math.sqrt((d + 0.3) / 13);
      const da = d * golden;
      const lx = Math.cos(da) * discRad * rf;
      const lz = Math.sin(da) * discRad * rf;
      const domeY = Math.sqrt(Math.max(0, 1.0 - rf * rf * 0.82)) * (discRad * 0.62);
      const px = hx + ux[0] * lx + uy[0] * domeY + uz[0] * lz;
      const py = hy + ux[1] * lx + uy[1] * domeY + uz[1] * lz;
      const pz = hz + ux[2] * lx + uy[2] * domeY + uz[2] * lz;
      // Rich warm golden-marigold dome with deeper saffron-amber rim & sunny bright center!
      const isRim = rf > 0.72;
      pushPt(px, py, pz, uy[0], uy[1], uy[2],
        isRim ? 0.94 : 1.00,
        isRim ? 0.62 : 0.80,
        isRim ? 0.02 : 0.04,
        2, 0, discRad * 0.68, flex, pSeed, 0.20); // variant < 0.45 -> golden disc!
    }

    // 2. 18 Radiating Elongated Pure-White Ray Petals (each petal = 3 overlapping crisp points — 9322, 9323.jpg!)
    const nPetals = 18;
    const pRot0 = rng() * Math.PI * 2;
    for (let p = 0; p < nPetals; p++) {
      const pa = pRot0 + (p / nPetals) * Math.PI * 2 + rRange(-0.06, 0.06);
      const cpa = Math.cos(pa), spa = Math.sin(pa);
      const pLen = headRad * rRange(0.92, 1.08);
      // Slight gentle upward cup on each white petal (characteristic fresh sunlit Oxeye Daisy!)
      const cupLift = rRange(0.002, 0.008);
      for (let s = 0; s < 3; s++) {
        const sf = (s + 0.35) / 3.0;
        const rDist = mix(discRad * 0.98, pLen, sf);
        const lx = cpa * rDist;
        const lz = spa * rDist;
        const ly = Math.sin(sf * Math.PI * 0.75) * cupLift;
        const px = hx + ux[0] * lx + uy[0] * ly + uz[0] * lz;
        const py = hy + ux[1] * lx + uy[1] * ly + uz[1] * lz;
        const pz = hz + ux[2] * lx + uy[2] * ly + uz[2] * lz;
        const [pnx, pny, pnz] = normalize3(uy[0] + (ux[0] * cpa + uz[0] * spa) * 0.16,
          uy[1] + 0.18, uy[2] + (ux[2] * cpa + uz[2] * spa) * 0.16);
        // Subtle warm ivory shadow right next to the golden disc -> crisp radiant pure white outer ray!
        const warmBase = (s === 0) ? 0.10 : 0.0;
        pushPt(px, py, pz, pnx, pny, pnz,
          1.00, 1.00 - warmBase * 0.06, 1.00 - warmBase * 0.25,
          2, (s === 2 ? 15 : 8), mix(0.0095, 0.0072, sf) * (headRad / 0.032),
          flex, pSeed, 0.85); // variant >= 0.45 -> white ray petal!
      }
    }
  };

  // 2B. MEADOW BUTTERCUP (Ranunculus acris — 9324, 9325.jpg!)
  //     Slender branching upright stem (0.28–0.62 m) forking into 2–3 glossy varnished bright lemon-yellow
  //     5-petal concave saucer cups + a small round green-gold bud!
  const emitMeadowButtercup = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    const pSeed = rng();
    const hue = rng();
    const mainH = rRange(0.28, 0.56) * hScale;
    const az0 = rng() * Math.PI * 2;
    const forkH = mainH * 0.52;
    const fx = wx + Math.cos(az0) * 0.04;
    const fz = wz + Math.sin(az0) * 0.04;

    // Lower shared stalk up to fork
    for (let k = 0; k < 10; k++) {
      const t = (k + 0.14) / 10;
      const sh = mix(0.28, 1.0, t) * sunMix;
      pushPt(mix(wx, fx, t), gy + 0.002 + t * forkH, mix(wz, fz, t),
        0.18, 0.96, 0.18, 0.04 * sh, 0.26 * sh, 0.025 * sh,
        1, 7, mix(0.010, 0.007, t), Math.pow(t * 0.52, 1.38) * 0.84, pSeed, hue);
    }

    const nCups = rng() < 0.58 ? 3 : 2;
    for (let c = 0; c < nCups; c++) {
      bloomCount++;
      const ca = az0 + c * 2.15 + rRange(-0.35, 0.35);
      const reach = rRange(0.045, 0.115) * hScale;
      const cupH = forkH + rRange(0.10, 0.26) * hScale;
      const cx = fx + Math.cos(ca) * reach;
      const cz = fz + Math.sin(ca) * reach;
      const cFlex = clamp((cupH / 0.58) * 0.84, 0.35, 0.90);

      // Slender branching upper pedicel (8 continuous segments)
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const sh = mix(0.75, 1.10, t) * sunMix;
        pushPt(mix(fx, cx, t), gy + 0.002 + mix(forkH, cupH, t), mix(fz, cz, t),
          0.18, 0.96, 0.18, 0.055 * sh, 0.30 * sh, 0.03 * sh,
          1, 7, 0.0068, mix(0.36, cFlex, t), pSeed, hue);
      }

      const cupY = gy + 0.002 + cupH;
      const { ux, uy, uz } = makeTiltBasis(Math.cos(ca) * 0.26, Math.sin(ca) * 0.26);
      const cupRad = rRange(0.015, 0.022) * mix(0.88, 1.12, hScale);

      // 1. Lime-green & golden central stamen/carpel dome (9324.jpg!)
      pushPt(cx + uy[0] * 0.003, cupY + uy[1] * 0.003, cz + uy[2] * 0.003,
        uy[0], uy[1], uy[2], 0.54, 0.78, 0.08, 3, 0, cupRad * 0.44, cFlex, pSeed, 0.18);
      for (let st = 0; st < 5; st++) {
        const sa = st * 1.2566;
        const sx = Math.cos(sa) * cupRad * 0.34, sz = Math.sin(sa) * cupRad * 0.34;
        pushPt(cx + ux[0] * sx + uy[0] * 0.004 + uz[0] * sz,
          cupY + ux[1] * sx + uy[1] * 0.004 + uz[1] * sz,
          cz + ux[2] * sx + uy[2] * 0.004 + uz[2] * sz,
          uy[0], uy[1], uy[2], 0.98, 0.84, 0.06, 3, 8, cupRad * 0.36, cFlex, pSeed, 0.22);
      }

      // 2. Five Broad Rounded Overlapping Varnished Glossy Yellow Cupped Petals (9324, 9325.jpg!)
      const pRot = rng() * Math.PI * 2;
      for (let p = 0; p < 5; p++) {
        const pa = pRot + (p / 5) * Math.PI * 2;
        const cpa = Math.cos(pa), spa = Math.sin(pa);
        const sideX = -spa, sideZ = cpa;
        // 4 points per broad rounded glossy petal (base, left lobe, right lobe, outer cupped rim!)
        const pPts: Array<[number, number, number, number]> = [
          [0.52,  0.00, 0.003, 0.72],
          [0.82, -0.34, 0.007, 0.68],
          [0.82,  0.34, 0.007, 0.68],
          [1.00,  0.00, 0.010, 0.64],
        ];
        for (let m = 0; m < pPts.length; m++) {
          const [radF, latF, liftY, sc] = pPts[m];
          const lx = cpa * (cupRad * radF) + sideX * (cupRad * latF);
          const lz = spa * (cupRad * radF) + sideZ * (cupRad * latF);
          const px = cx + ux[0] * lx + uy[0] * liftY + uz[0] * lz;
          const py = cupY + ux[1] * lx + uy[1] * liftY + uz[1] * lz;
          const pz = cz + ux[2] * lx + uy[2] * liftY + uz[2] * lz;
          // Concave saucer normal tilts slightly inward so sunlight catches bright glossy enamel reflections!
          const [pnx, pny, pnz] = normalize3(uy[0] - (ux[0] * cpa + uz[0] * spa) * 0.35,
            uy[1] + 0.35, uy[2] - (ux[2] * cpa + uz[2] * spa) * 0.35);
          pushPt(px, py, pz, pnx, pny, pnz,
            1.00, mix(0.84, 0.94, radF), 0.01,
            3, 0, cupRad * sc, cFlex, pSeed, 0.85); // variant >= 0.35 -> varnished glossy petal!
        }
      }
    }
  };

  // 2C. DANDELION (Taraxacum officinale — BOTH Golden Sunburst Blooms & Fragile White Puffball Clocks! 9326.jpg)
  const emitDandelion = (wx: number, gy: number, wz: number, isPuffball: boolean, hScale: number, sunMix: number) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stalkH = (isPuffball ? rRange(0.20, 0.36) : rRange(0.14, 0.28)) * hScale;
    const leanX = Math.cos(az) * rRange(0.02, 0.07) + 0.02;
    const leanZ = Math.sin(az) * rRange(0.02, 0.07) + 0.01;
    const segs = 12;

    // Smooth hollow leafless dandelion stalk (pale green with subtle dusty-rose blush near base!)
    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      hx = wx + leanX * Math.pow(t, 1.35);
      hy = gy + 0.002 + t * stalkH;
      hz = wz + leanZ * Math.pow(t, 1.35);
      const sh = mix(0.36, 1.05, t) * sunMix;
      pushPt(hx, hy, hz, 0.18, 0.96, 0.18,
        mix(0.14, 0.12, t) * sh, mix(0.24, 0.38, t) * sh, mix(0.08, 0.06, t) * sh,
        1, 7, mix(0.011, 0.0085, t), Math.pow(t, 1.35) * 0.62, pSeed, hue);
    }

    const flex = clamp((stalkH / 0.38) * 0.68, 0.28, 0.72);
    const golden = 2.39996323;

    if (!isPuffball) {
      // 1. Radiant Multi-Layered Golden-Yellow Sunburst Dandelion Bloom (36 strap florets — 9326.jpg left!)
      const { ux, uy, uz } = makeTiltBasis(leanX * 1.4, leanZ * 1.4);
      const bloomRad = rRange(0.020, 0.029) * mix(0.90, 1.12, hScale);

      // Reflexed green calyx underneath
      pushPt(hx - uy[0] * 0.007, hy - uy[1] * 0.007, hz - uy[2] * 0.007,
        0, -1, 0, 0.08, 0.28, 0.05, 1, 3, bloomRad * 0.65, flex, pSeed, 0.4);

      for (let f = 0; f < 34; f++) {
        const rf = Math.sqrt((f + 0.2) / 34);
        const fa = f * golden + rng() * 0.2;
        const rDist = bloomRad * rf;
        // Dense tufted hemispherical cushion of slender yellow rays
        const yOff = (1.0 - rf * rf * 0.78) * (bloomRad * 0.56);
        const lx = Math.cos(fa) * rDist;
        const lz = Math.sin(fa) * rDist;
        const px = hx + ux[0] * lx + uy[0] * yOff + uz[0] * lz;
        const py = hy + ux[1] * lx + uy[1] * yOff + uz[1] * lz;
        const pz = hz + ux[2] * lx + uy[2] * yOff + uz[2] * lz;
        const [fnx, fny, fnz] = normalize3(uy[0] + (ux[0] * Math.cos(fa) + uz[0] * Math.sin(fa)) * rf * 0.55,
          uy[1] + 0.45, uy[2] + (ux[2] * Math.cos(fa) + uz[2] * Math.sin(fa)) * rf * 0.55);
        // Warm deep saffron-orange center -> radiant electric canary-yellow outer strap fringe!
        const r = 1.00;
        const g = mix(0.68, 0.90, rf);
        const b = mix(0.01, 0.04, rf);
        pushPt(px, py, pz, fnx, fny, fnz, r, g, b,
          4, (rf > 0.72 ? 15 : 8), mix(0.011, 0.0085, rf) * (bloomRad / 0.025),
          flex, pSeed, 0.22); // variant < 0.50 -> golden Dandelion bloom!
      }
    } else {
      // 2. Iconic Fragile Translucent White Spherical Dandelion Puffball Seedhead ("Clock" — 9326.jpg right!)
      //    Dark toasted-brown seed receptacle core + airy spherical gossamer white pappus halo!
      const puffRad = rRange(0.025, 0.035) * mix(0.90, 1.12, hScale);
      const cy = hy + puffRad * 0.82;

      // Dark brown central seed-achene core (creates the authentic translucent hollow look of 9326.jpg!)
      for (let c = 0; c < 10; c++) {
        const yv = 1.0 - ((c + 0.5) / 10) * 2.0;
        const rXZ = Math.sqrt(Math.max(0, 1.0 - yv * yv));
        const a = c * golden;
        const cr = puffRad * 0.34;
        pushPt(hx + Math.cos(a) * rXZ * cr, cy + yv * cr, hz + Math.sin(a) * rXZ * cr,
          Math.cos(a) * rXZ, yv, Math.sin(a) * rXZ,
          0.34, 0.25, 0.14, 4, 11, puffRad * 0.30, flex, pSeed, 0.60); // core brown achenes
      }

      // 44 Airy Translucent Silvery-White Pappus Parachute Umbrellas Forming the Delicate Sphere!
      for (let i = 0; i < 44; i++) {
        const yv = 1.0 - ((i + 0.5) / 44) * 1.92; // Slight opening at bottom stem attachment
        const rXZ = Math.sqrt(Math.max(0, 1.0 - yv * yv));
        const a = i * golden + rng() * 0.22;
        const dx = Math.cos(a) * rXZ, dy = yv, dz = Math.sin(a) * rXZ;
        // Outer feathery parachute halo (variant = 0.88 -> gossamer delicate cutout in FS so it NEVER looks like a solid snowball!)
        const rOut = puffRad * rRange(0.88, 1.06);
        pushPt(hx + dx * rOut, cy + dy * rOut, hz + dz * rOut,
          dx, dy, dz,
          0.96, 0.96, 0.93, 4, (i & 1) ? 8 : 9, puffRad * 0.36, flex + 0.06, pSeed, 0.88);
      }
    }
  };

  // 2D. YARROW (Achillea millefolium — 9327.jpg!)
  //     Stiff upright stem (0.34–0.64 m) with feathery fern-like emerald leaves & a FLAT-TOPPED compound
  //     branching corymb landing-pad of tiny 5-petal pale-cream/white florets with warm champagne centers!
  const emitYarrow = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stemH = rRange(0.34, 0.62) * hScale;
    const leanX = Math.cos(az) * rRange(0.02, 0.08) + 0.03;
    const leanZ = Math.sin(az) * rRange(0.02, 0.08) + 0.01;
    const segs = 18;

    // 1. Stiff deep sage-green stem + feathery fern-like divided yarrow stem leaves (9327.jpg!)
    let topX = wx, topY = gy, topZ = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      const frac = t * 0.84;
      const px = wx + leanX * Math.pow(frac, 1.35);
      const py = gy + 0.002 + frac * stemH;
      const pz = wz + leanZ * Math.pow(frac, 1.35);
      const sh = mix(0.28, 1.06, t) * sunMix;
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        mix(0.03, 0.10, t) * sh, mix(0.11, 0.32, t) * sh, mix(0.02, 0.06, t) * sh,
        1, 7, mix(0.012, 0.008, t), Math.pow(frac, 1.35) * 0.68, pSeed, hue);
      topX = px; topY = py; topZ = pz;

      // Iconic lacy fern-like divided yarrow leaves alternating up the lower 65% of the stem!
      if (k === 4 || k === 8 || k === 12) {
        const fa = az + k * 2.1;
        const fdx = Math.cos(fa), fdz = Math.sin(fa);
        const fLen = mix(0.085, 0.042, k / 14);
        for (let m = 1; m <= 5; m++) {
          const mt = m / 5;
          pushPt(px + fdx * (mt * fLen), py + Math.sin(mt * Math.PI * 0.7) * 0.022, pz + fdz * (mt * fLen),
            fdx * 0.3, 0.92, fdz * 0.3,
            0.045 * sh, 0.24 * sh, 0.045 * sh,
            1, 8, mix(0.013, 0.008, mt), Math.pow(frac, 1.35) * 0.66, pSeed, hue);
        }
      }
    }

    // 2. Flat-Topped Compound Branching Corymb Umbrella Plate (9327.jpg!)
    //    5–6 sub-umbelets fanned out on short green pedicels to form an unmistakable flat pale-cream flower table!
    const plateRad = rRange(0.048, 0.072) * mix(0.88, 1.12, hScale);
    const plateY = gy + 0.002 + stemH;
    const flex = clamp((stemH / 0.65) * 0.72, 0.35, 0.78);
    const blushPink = rng() < 0.14; // 14% wild blush-ivory yarrow, 86% classic pale cream-white (9327.jpg!)
    const nSubPads = 6;
    const golden = 2.39996323;

    for (let sb = 0; sb < nSubPads; sb++) {
      const sRf = (sb === 0) ? 0.12 : rRange(0.54, 0.94);
      const sAng = sb * golden + rng() * 0.4;
      const sx = topX + Math.cos(sAng) * (plateRad * sRf);
      const sz = topZ + Math.sin(sAng) * (plateRad * sRf);
      // Slight gentle convex dome across the flat landing-pad table!
      const sy = plateY + (1.0 - sRf * sRf) * 0.016 + rRange(-0.005, 0.006);

      // Short green branching sub-stalk connecting stem apex up to each sub-cluster pad
      for (let st = 1; st <= 3; st++) {
        const stT = st / 4;
        pushPt(mix(topX, sx, stT), mix(topY, sy, stT), mix(topZ, sz, stT),
          0.1, 0.95, 0.1, 0.08, 0.28, 0.05, 1, 7, 0.0065, flex * 0.92, pSeed, hue);
      }

      // 8 tiny discrete cream-white 5-petal florets + warm cream-ochre center inside each sub-pad (9327.jpg!)
      const subRad = plateRad * rRange(0.30, 0.42);
      for (let fl = 0; fl < 8; fl++) {
        const fRf = Math.sqrt((fl + 0.25) / 8);
        const fAng = fl * golden + rng() * 0.5;
        const fx = sx + Math.cos(fAng) * (subRad * fRf);
        const fy = sy + (1.0 - fRf * fRf) * 0.008;
        const fz = sz + Math.sin(fAng) * (subRad * fRf);
        const isCenterEye = (fl % 3 === 0);
        const r = isCenterEye ? 0.88 : (blushPink ? 0.98 : 0.99);
        const g = isCenterEye ? 0.82 : (blushPink ? 0.84 : 0.97);
        const b = isCenterEye ? 0.62 : (blushPink ? 0.88 : 0.90);
        pushPt(fx, fy, fz, Math.cos(fAng) * 0.22, 0.96, Math.sin(fAng) * 0.22,
          r, g, b, 5, isCenterEye ? 11 : 8, rRange(0.009, 0.013), flex, pSeed, isCenterEye ? 0.35 : 0.85);
      }
    }
  };

  // 2E. RED & WHITE CLOVER FLOWER HEADS (Trifolium pratense & T. repens — 9328, 9329, 9330.jpg!)
  //     Slender upright/rambling stem (0.16–0.40 m) with unmistakable 3-leaflet V-chevron emerald collar right
  //     under the bristling ovoid rosy-magenta Red Clover or ivory-cream White Clover pom-pom head!
  const emitCloverFlower = (wx: number, gy: number, wz: number, isRedClover: boolean, hScale: number, sunMix: number) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stemH = (isRedClover ? rRange(0.22, 0.42) : rRange(0.15, 0.30)) * hScale;
    const leanX = Math.cos(az) * rRange(0.02, 0.09) + 0.02;
    const leanZ = Math.sin(az) * rRange(0.02, 0.09) + 0.01;
    const segs = 12;

    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.14) / segs;
      hx = wx + leanX * Math.pow(t, 1.38);
      hy = gy + 0.002 + t * stemH;
      hz = wz + leanZ * Math.pow(t, 1.38);
      const sh = mix(0.30, 1.05, t) * sunMix;
      pushPt(hx, hy, hz, 0.18, 0.96, 0.18,
        0.04 * sh, 0.26 * sh, 0.03 * sh,
        1, 7, mix(0.010, 0.0075, t), Math.pow(t, 1.35) * 0.70, pSeed, hue);
    }

    const flex = clamp((stemH / 0.45) * 0.74, 0.30, 0.78);

    // 1. Iconic 120° Trifoliate Emerald Collar Leaves with Silvery V-Chevron Watermark Directly Below Head (9328, 9329.jpg!)
    const collarY = hy - 0.012;
    const leafLen = isRedClover ? 0.036 : 0.028;
    const rot0 = rng() * Math.PI * 2;
    for (let l = 0; l < 3; l++) {
      const la = rot0 + (l / 3) * Math.PI * 2 + rRange(-0.12, 0.12);
      const ca = Math.cos(la), sa = Math.sin(la);
      const [lnx, lny, lnz] = normalize3(ca * 0.28, 0.94, sa * 0.28);
      // Inner pale silvery-green V-chevron band (9328.jpg!)
      pushPt(hx + ca * (leafLen * 0.48), collarY + 0.002, hz + sa * (leafLen * 0.48),
        lnx, lny, lnz, 0.32 * sunMix, 0.56 * sunMix, 0.26 * sunMix,
        0, 15, leafLen * 0.46, flex * 0.90, pSeed, 0.75);
      // Rich emerald oval outer leaflet
      pushPt(hx + ca * (leafLen * 0.92), collarY - 0.002, hz + sa * (leafLen * 0.92),
        lnx, lny, lnz, 0.048 * sunMix, 0.285 * sunMix, 0.040 * sunMix,
        0, 3, leafLen * 0.56, flex * 0.90, pSeed, 0.45);
    }

    // 2. Sculpted Ovoid / Globular Bristling Clover Pom-Pom Flower Head (20 florets — 9328, 9329, 9330.jpg!)
    const headRad = (isRedClover ? rRange(0.017, 0.024) : rRange(0.014, 0.020)) * mix(0.88, 1.12, hScale);
    const headH = isRedClover ? headRad * 1.28 : headRad * 1.02;
    const headCy = hy + headH * 0.58;
    const golden = 2.39996323;
    const isBlushWhite = (!isRedClover && rng() < 0.35); // Soft pink-base blush White/Alsike clover like 9330.jpg!

    for (let f = 0; f < 22; f++) {
      const elev = mix(-0.42, 0.96, f / 21);
      const rXZ = Math.sqrt(Math.max(0, 1.0 - elev * elev)) * headRad * rRange(0.85, 1.10);
      const fa = f * golden + rng() * 0.3;
      const fx = hx + Math.cos(fa) * rXZ;
      const fy = headCy + elev * headH;
      const fz = hz + Math.sin(fa) * rXZ;
      const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.65, Math.max(0.25, elev), Math.sin(fa) * 0.65);

      let r: number, g: number, b: number;
      if (isRedClover) {
        // Authentic Red Clover gradient: deep magenta-rose base -> bright orchid-pink & pale frosted petal tips (9328.jpg!)
        const tip = clamp(elev * 0.55 + 0.45, 0, 1);
        const isPaleTip = (f % 3 === 0);
        r = isPaleTip ? 0.98 : mix(0.66, 0.96, tip);
        g = isPaleTip ? 0.64 : mix(0.14, 0.36, tip);
        b = isPaleTip ? 0.88 : mix(0.52, 0.82, tip);
      } else {
        // Authentic White Clover: pale greenish-cream center crown + pure ivory-white tubular florets (+ optional soft pink lower blush — 9329, 9330.jpg!)
        const isCrown = elev > 0.72;
        const isLowerBlush = isBlushWhite && elev < 0.08;
        r = isCrown ? 0.90 : (isLowerBlush ? 0.96 : 0.99);
        g = isCrown ? 0.93 : (isLowerBlush ? 0.68 : 0.98);
        b = isCrown ? 0.70 : (isLowerBlush ? 0.78 : 0.90);
      }
      pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
        6, (f % 2 === 0 ? 9 : 8), headRad * 0.60, flex, pSeed, isRedClover ? 0.85 : 0.25);
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL SUNLIT PASTURE WILDFLOWER FORMS!
  // ===========================================================================
  const buildWildflowerMeadowPatch = (cx: number, cz: number, rad: number) => {
    // Rich sunlit wildflower meadow weaving ALL 5 species organically over fine pasture grass (9331.jpg!)
    emitPastureGrassMatrix(cx, cz, rad, 13800);
    const golden = 2.39996323;

    // 1. Oxeye Daisies in natural sunlit drifts (22% coverage — hero bright white & gold focal points!)
    const nDaisy = Math.round(135 * dens);
    for (let i = 0; i < nDaisy; i++) {
      const rf = Math.sqrt((i + rng()) / nDaisy);
      const a = i * golden + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.92);
      if (ef <= 0.14) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 3 === 0) emitBasalLeafRosette(wx, gy, wz, 5, 0.09, rng());
      emitOxeyeDaisy(wx, gy, wz, mix(0.76, 1.12, ef), rRange(0.72, 1.0));
    }

    // 2. Meadow Buttercups with branching glossy yellow cups
    const nButter = Math.round(92 * dens);
    for (let i = 0; i < nButter; i++) {
      const rf = Math.sqrt((i + rng()) / nButter);
      const a = i * golden + 1.1 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.95;
      const wz = cz + Math.sin(a) * rad * rf * 0.95;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitMeadowButtercup(wx, gy, wz, mix(0.76, 1.10, ef), rRange(0.75, 1.0));
    }

    // 3. Dandelions (60% radiant golden sunbursts + 40% fragile white puffball clocks!)
    const nDand = Math.round(96 * dens);
    for (let i = 0; i < nDand; i++) {
      const rf = Math.sqrt((i + rng()) / nDand);
      const a = i * golden + 2.4 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.95);
      if (ef <= 0.10) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 2 === 0) emitBasalLeafRosette(wx, gy, wz, 6, 0.10, rng());
      emitDandelion(wx, gy, wz, rng() < 0.40, mix(0.80, 1.12, ef), rRange(0.75, 1.0));
    }

    // 4. Yarrow flat-topped pale-cream compound corymb clusters
    const nYarrow = Math.round(68 * dens);
    for (let i = 0; i < nYarrow; i++) {
      const rf = Math.sqrt((i + rng()) / nYarrow);
      const a = i * golden + 3.8 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + Math.sin(a) * rad * rf * 0.92;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.90);
      if (ef <= 0.16) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitYarrow(wx, gy, wz, mix(0.78, 1.12, ef), rRange(0.74, 1.0));
    }

    // 5. Red & White Clover flower heads tucked across the lush mid-lower pasture
    const nClover = Math.round(130 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + 5.0 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.95);
      if (ef <= 0.10) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitCloverFlower(wx, gy, wz, rng() < 0.54, mix(0.80, 1.10, ef), rRange(0.74, 1.0));
    }
  };

  const buildOxeyeYarrowPatch = (cx: number, cz: number, rad: number) => {
    // Tall sunlit white-and-gold Oxeye Daisy & flat pale-cream Yarrow pasture stand (9322, 9323, 9327.jpg!)
    emitPastureGrassMatrix(cx, cz, rad, 14500);
    const golden = 2.39996323;

    const nDaisy = Math.round(280 * dens);
    for (let i = 0; i < nDaisy; i++) {
      const rf = Math.sqrt((i + rng()) / nDaisy);
      const a = i * golden + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.95;
      const wz = cz + Math.sin(a) * rad * rf * 0.95;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 4 === 0) emitBasalLeafRosette(wx, gy, wz, 5, 0.09, rng());
      emitOxeyeDaisy(wx, gy, wz, mix(0.74, 1.14, ef), rRange(0.74, 1.0));
    }

    const nYarrow = Math.round(135 * dens);
    for (let i = 0; i < nYarrow; i++) {
      const rf = Math.sqrt((i + rng()) / nYarrow);
      const a = i * golden + 2.2 + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + Math.sin(a) * rad * rf * 0.92;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.90);
      if (ef <= 0.14) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitYarrow(wx, gy, wz, mix(0.76, 1.14, ef), rRange(0.74, 1.0));
    }
  };

  const buildButtercupDandelionPatch = (cx: number, cz: number, rad: number) => {
    // Golden sunlit meadow of glossy Meadow Buttercup cups + Dandelion sunbursts & fragile white puffball clocks (9324, 9325, 9326.jpg!)
    emitPastureGrassMatrix(cx, cz, rad, 14000);
    const golden = 2.39996323;

    const nButter = Math.round(210 * dens);
    for (let i = 0; i < nButter; i++) {
      const rf = Math.sqrt((i + rng()) / nButter);
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.95;
      const wz = cz + Math.sin(a) * rad * rf * 0.95;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.94);
      if (ef <= 0.12) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitMeadowButtercup(wx, gy, wz, mix(0.76, 1.14, ef), rRange(0.76, 1.0));
    }

    const nDand = Math.round(240 * dens);
    for (let i = 0; i < nDand; i++) {
      const rf = Math.sqrt((i + rng()) / nDand);
      const a = i * golden + 1.9 + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.95);
      if (ef <= 0.10) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 3 === 0) emitBasalLeafRosette(wx, gy, wz, 6, 0.11, rng());
      // 46% fragile white puffball clocks + 54% golden sunburst blooms side-by-side!
      emitDandelion(wx, gy, wz, rng() < 0.46, mix(0.80, 1.15, ef), rRange(0.76, 1.0));
    }
  };

  const buildCloverMeadowPatch = (cx: number, cz: number, rad: number) => {
    // Plush sunlit Red & White Clover field over lush trifoliate V-chevron foliage (9328, 9329, 9330.jpg!)
    emitPastureGrassMatrix(cx, cz, rad, 12800);
    const golden = 2.39996323;

    // Dense lower broadleaf clover carpet
    const nBaseRos = Math.round(320 * dens);
    for (let i = 0; i < nBaseRos; i++) {
      const rf = Math.sqrt((i + rng()) / nBaseRos);
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.95);
      if (ef <= 0.10) continue;
      emitBasalLeafRosette(wx, microY(wx, wz, cx, cz, rad), wz, 3, 0.065, rng());
    }

    const nClover = Math.round(480 * dens);
    for (let i = 0; i < nClover; i++) {
      const rf = Math.sqrt((i + rng()) / nClover);
      const a = i * golden + 0.9 + (rng() - 0.5) * 0.60;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad * 0.95);
      if (ef <= 0.10) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const drift = fbm3(wx * 1.4 + 2.5, 0.3, wz * 1.4 - 1.9);
      emitCloverFlower(wx, gy, wz, drift > 0.48, mix(0.80, 1.14, ef), rRange(0.74, 1.0));
    }
  };

  let centerX = 0, centerY = 0.28, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.22, 0.34, 0.20];

  if (view === 'meadow') {
    buildWildflowerMeadowPatch(0, 0, 1.58);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 1.66;
    macroTarget = [0.22, 0.36, 0.18];
  } else if (view === 'daisy') {
    buildOxeyeYarrowPatch(0, 0, 1.54);
    centerX = 0; centerY = 0.34; centerZ = 0; radius = 1.62;
    macroTarget = [0.18, 0.44, 0.16];
  } else if (view === 'buttercup') {
    buildButtercupDandelionPatch(0, 0, 1.52);
    centerX = 0; centerY = 0.26; centerZ = 0; radius = 1.60;
    macroTarget = [0.16, 0.30, 0.20];
  } else if (view === 'clover') {
    buildCloverMeadowPatch(0, 0, 1.48);
    centerX = 0; centerY = 0.22; centerZ = 0; radius = 1.56;
    macroTarget = [0.14, 0.26, 0.18];
  } else {
    buildWildflowerMeadowPatch(-2.05,  1.72, 1.44);
    buildOxeyeYarrowPatch(      2.05,  1.72, 1.42);
    buildButtercupDandelionPatch(-2.05, -1.72, 1.40);
    buildCloverMeadowPatch(     2.05, -1.72, 1.38);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 3.72;
    macroTarget = [-1.82, 0.36, 1.90];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / SUNLIT_BLOOMS_STRIDE,
    bloomCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Pasture Sky, Sunlit Meadow Ground & Pure 3D ASCII Sunlit Pasture Blooms!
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
    sky = mix(uHorizonCol, vec3(0.07, 0.14, 0.04), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.50);
  float n2 = noise2(vWorldPos.xz * 2.6);
  float grit = noise2(vWorldPos.xz * 20.0);

  vec3 pastureTurf = mix(vec3(0.055, 0.22, 0.036), vec3(0.165, 0.36, 0.055), n1 * 0.6 + grit * 0.4);
  vec3 earthPocket = mix(vec3(0.048, 0.044, 0.022), vec3(0.095, 0.082, 0.040), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(pastureTurf, earthPocket, smoothstep(0.52, 0.86, n2) * 0.20);

  float aut = smoothstep(0.66, 0.84, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.20, 0.17, 0.055), vec3(0.34, 0.26, 0.075), n2), aut * 0.58);
  col = mix(col, vec3(0.13, 0.14, 0.075), win * 0.50);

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

// --- 100% Pure 3D ASCII Sunlit Pasture Blooms Shader (Varnished Buttercup Gloss + Gossamer Dandelion Clocks!) ---
const PURE_SUNLIT_BLOOMS_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..6), y=glyphId, z=size, w=flex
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

  // --- 1. UNIFIED SUNLIT PASTURE WILDFLOWER SEASONAL PHENOLOGY ---
  float spr = smoothstep(0.05, 0.18, uSeason) * (1.0 - smoothstep(0.28, 0.42, uSeason));
  float aut = smoothstep(0.68 + pSeed * 0.06, 0.84 + pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  // Unified seasonal height curve across stems, leaves AND flower heads (ZERO floating blooms!)
  float springGrow = mix(0.64, 1.0, smoothstep(0.04, 0.24, uSeason));
  float winterMat  = 1.0 - win * 0.34;
  if (kind > 0.5) {
    pos.y *= springGrow * winterMat;
  }

  if (kind > 1.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind < 2.5) {
      // kind=2: Oxeye Daisy (peaks Late Spring -> High Summer 0.26..0.72!)
      float open = smoothstep(0.24 + pSeed * 0.06, 0.33 + pSeed * 0.06, uSeason);
      float fade = 1.0 - smoothstep(0.64 + pSeed * 0.06, 0.75 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (variant < 0.45) {
        // Golden center darkens gently to bronze-brown as petals drop
        albedo = mix(albedo, vec3(0.46, 0.28, 0.08), smoothstep(0.62, 0.74, uSeason) * 0.7);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 3.5) {
      // kind=3: Meadow Buttercup (glossy cups open early Spring -> Mid Summer 0.14..0.68!)
      float open = smoothstep(0.12 + pSeed * 0.05, 0.21 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.58 + pSeed * 0.07, 0.70 + pSeed * 0.06, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 4.5) {
      // kind=4: Dandelion (golden blooms earliest 0.08..0.58; fragile white puffball clocks 0.22..0.72!)
      float isClock = step(0.50, variant);
      float startB = mix(0.08, 0.22, isClock);
      float endB   = mix(0.54, 0.68, isClock);
      float open = smoothstep(startB + pSeed * 0.05, startB + 0.08 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(endB + pSeed * 0.06, endB + 0.11 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 5.5) {
      // kind=5: Yarrow flat-topped pale-cream plates (Summer -> warm dried brown autumn umbels 0.30..0.90!)
      float open = smoothstep(0.28 + pSeed * 0.06, 0.38 + pSeed * 0.06, uSeason);
      float hold = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.95, uSeason) * 0.65;
      sizeScale = open * hold;
      albedo = mix(albedo, vec3(0.46, 0.34, 0.18), aut * 0.85);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=6: Red & White Clover pom-pom heads (Spring -> Early Autumn 0.18..0.80!)
      float open = smoothstep(0.16 + pSeed * 0.06, 0.25 + pSeed * 0.06, uSeason);
      float fade = 1.0 - smoothstep(0.72 + pSeed * 0.06, 0.83 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      albedo = mix(albedo, vec3(0.42, 0.26, 0.14), smoothstep(0.70, 0.82, uSeason) * 0.72);
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else {
    // Foliage, stems & meadow grass (kind=0, 1)
    albedo = mix(albedo, vec3(0.12, 0.44, 0.05), spr * 0.20);
    albedo = mix(albedo, vec3(0.36, 0.30, 0.08), aut * 0.58 * (0.45 + 0.55 * flex));
    albedo = mix(albedo, vec3(0.20, 0.21, 0.09), win * 0.64);
  }

  // --- 2. GENTLE NODDING PASTURE WILDFLOWER SWAY ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.85 + pos.z * 0.85;
    float wave = sin(waveCoord - uTime * (1.85 + uWind * 3.3)) * 0.68
               + sin(waveCoord * 1.9 - uTime * (3.1 + uWind * 4.2) + pos.z * 1.5) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.014 + uWind * 0.145) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.26, bend * bend * 1.05);
  }

  albedo *= mix(1.0, 0.84, uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. SUNLIT PETAL TRANSLUCENCY + GLOSSY BUTTERCUP ENAMEL SHEEN (9322-9331.jpg!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.58) / 1.58, 0.0, 1.0);
  float isGreen  = (kind < 1.5) ? 1.0 : 0.0;
  float isBloom  = (kind > 1.5) ? 1.0 : 0.0;
  float isButtercupPetal = (kind > 2.5 && kind < 3.5 && variant >= 0.35) ? 1.0 : 0.0;
  float isPuffHalo = (kind > 3.5 && kind < 4.5 && variant >= 0.75) ? 1.0 : 0.0;

  // Signature Meadow Buttercup varnished waxy yellow enamel specular highlight (9324, 9325.jpg!)
  float butterGloss = isButtercupPetal * pow(max(dot(N, H), 0.0), 22.0) * 1.35 * (1.0 - snowCoat);
  // Translucent backlit petal glow & fragile white dandelion clock halo (9326.jpg!)
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.2);
  float rimHalo   = pow(1.0 - abs(dot(N, V)), 1.9) * max(L.y + 0.25, 0.0);
  float sss = (isGreen * 0.78 + isBloom * (1.0 + isPuffHalo * 0.55)) * (backLight * (0.24 + 0.30 * flex) + rimHalo * (0.12 + isPuffHalo * 0.24)) * max(L.y + 0.26, 0.0);

  vec3 foliHemi  = mix(vec3(0.010, 0.028, 0.008), uSkyCol * 0.36 + vec3(0.035, 0.08, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 bloomHemi = mix(vec3(0.24, 0.22, 0.18), uSkyCol * 0.54 + vec3(0.28, 0.26, 0.22), N.y * 0.5 + 0.5) * 0.66;
  vec3 hemi = mix(foliHemi, bloomHemi, isBloom);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.16, ndl * 0.76 + wrapNdl * 0.30, isBloom);
  vec3 sssTint = mix(vec3(0.32, 0.66, 0.10), vec3(0.94, 0.88, 0.70), isBloom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(1.00, 0.98, 0.72) * butterGloss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  // Crisp delicate caps: gossamer Dandelion clock halo (<= 8.5 px), crisp petals & florets (<= 13 px), slender stems (<= 11.5 px)!
  float maxPx = (isPuffHalo > 0.5) ? 8.5 : ((kind < 0.5) ? 10.5 : ((kind < 1.5) ? 11.5 : 13.0));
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

const PURE_SUNLIT_BLOOMS_FS = `#version 300 es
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
      // Broadleaf basal rosettes & clover collar leaflets
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.26 && ink < 0.30) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Razor-slender continuous pasture blades & unbroken wildflower stems
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.09 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else if (vKind > 3.5 && vKind < 4.5 && vVariant >= 0.75) {
      // Fragile gossamer white Dandelion puffball parachute halo — lacy star glyph cutout so dark seed core shines through!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.14 && ink < 0.38) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.12 + vec3(0.02), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      // Crisp Daisy petals/discs, glossy Buttercup cups, Dandelion sunbursts, Yarrow florets & Clover pom-poms
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.30 && ink < 0.28) discard;
      vec3 bgFl = vColor * 0.86;
      vec3 fgFl = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgFl, fgFl, smoothstep(0.24, 0.70, ink)), 1.0);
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
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode < 1.5) {
    // Drifting white Dandelion parachute seeds floating gently across the sunlit pasture!
    float t = fract(ph + uTime * 0.075);
    p.y = 0.22 + sin(uTime * 1.1 + ph * 16.0) * 0.24 + t * 1.35;
    p.x += sin(uTime * 1.3 + ph * 22.0) * 0.5 + t * (0.9 + uWind * 2.4);
    p.z += cos(uTime * 1.0 + ph * 18.0) * 0.45;
    vColor = vec3(0.98, 0.98, 0.95);
    vGlyphId = 8.0; // '*' parachute seed!
    gl_PointSize = clamp((0.042 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.2, 6.2);
  } else if (uMode < 2.5) {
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

export class SunlitPastureBloomsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: SunlitBloomLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private bloomProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private bloomVao: WebGLVertexArrayObject;
  private bloomVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedSunlitBloomCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.28;
  private orbitDist = 2.95;
  private orbitTarget: [number, number, number] = [0, 0.28, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: SunlitBloomLabState = {
    seed: 20261214,
    view: 'meadow',
    seasonPhase: 0.46, // Peak June Meadow: Oxeye Daisies, glossy Buttercups, Dandelion blooms + white puffball clocks, Yarrow plates & Red/White Clover!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    bloomCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: SunlitBloomLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Sunlit Pasture Blooms Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.bloomProg = compileProgram(gl, PURE_SUNLIT_BLOOMS_VS, PURE_SUNLIT_BLOOMS_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.bloomVao = mkVao();
    this.bloomVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateSunlitPastureBlooms(this.state.seed, this.state.view);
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
    const rng = createRng(99631);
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
    const strideBytes = SUNLIT_BLOOMS_STRIDE * 4;
    gl.bindVertexArray(this.bloomVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bloomVbo);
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
    this.state.bloomCount = this.cloud.bloomCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: SunlitBloomView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateSunlitPastureBlooms(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: SunlitBloomView): void {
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

  public setWeather(w: SunlitBloomWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: SunlitBloomTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: SunlitBloomAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: SunlitBloomCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.28;
      this.orbitDist = r * 1.78;
    } else if (preset === 'macro') {
      // Crisp macro close-up on Oxeye Daisy rays, Buttercup cups, Dandelion clocks, Yarrow plates & Clover heads!
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.20;
      this.orbitDist = 0.78;
    } else if (preset === 'eye') {
      // Low meadow-eye sweep looking across sunlit wildflower petals against the sky!
      this.orbitTarget = [cx, cy + 0.04, cz];
      this.orbitYaw = 0.92;
      this.orbitPitch = 0.11;
      this.orbitDist = r * 1.38;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.88;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.42, 16.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.42, 16.0);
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
    let sunCol: [number, number, number] = [1.60, 1.54, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.08];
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
      sunCol = [1.84, 1.36, 0.76];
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
      Math.max(0.14, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Sunlit Meadow Ground Disc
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

    // 3. 100% Pure 3D ASCII Sunlit Pasture Blooms Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.bloomProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.bloomProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.bloomProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.bloomProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.bloomProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.bloomProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.bloomProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.bloomProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.bloomVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Drifting White Dandelion Parachute Seeds OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.foliageOnly && this.state.seasonPhase > 0.24 && this.state.seasonPhase < 0.72) pMode = 1.0;

    if (pMode > 0.5) {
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
      gl.drawArrays(gl.POINTS, 0, pMode < 1.5 ? 110 : this.partCount);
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
