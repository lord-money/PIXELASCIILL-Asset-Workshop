// PIXELASCIILL Asset Workshop — 4. Wildflowers, Forbs & Broadleaf Meadow Herbs — 2. Tall Delicate Umbels & Spikes
// Cow Parsley / Queen Anne's Lace (Anthriscus sylvestris / Daucus carota), Foxglove (Digitalis purpurea),
// Meadow Cranesbill (Geranium pratense), Wild Lupine (Lupinus perennis) & English Bluebell (Hyacinthoides non-scripta)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Wildflower Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on boulders/leaves/stems/spokes/bells/cups/spires:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 18-to-26 segment stems & arching strap leaves, unified seasonal
//     height growth (ZERO floating detached blooms!), and explicitly sculpted species-accurate architectures!
//   - Five Iconic Tall Woodland-Margin & Footpath-Edge Wildflower Species (matching photos 9337-9346.jpg):
//       * Cow Parsley / Queen Anne's Lace (Anthriscus sylvestris): Tall branching hollow green stems
//         (0.62–1.20 m) with feathery fern-like foliage opening into airy radiating spoke-like compound
//         umbels topped with tiny lacy white umbelet cushions (9337, 9338.jpg).
//       * Foxglove (Digitalis purpurea): Velvety basal leaf rosettes sending up stately 0.85–1.55 m
//         upright spires lined one-sidedly with drooping tubular magenta-purple (and rare ivory-white)
//         bells featuring speckled crimson/white-ringed throats & tight tapering apical buds (9339, 9340.jpg).
//       * Meadow Cranesbill (Geranium pratense): Deeply palmate-lobed emerald leaf mounds (0.42–0.74 m)
//         with forked stems bearing translucent veined violet-blue 5-petal saucer cups, pale eyes,
//         dark-tipped stamens & nodding green-bronze calyx buds (9341, 9342.jpg).
//       * Wild Lupine (Lupinus perennis): Radial palmate leaf fans sending up dense conical tapering
//         upright spires (0.50–0.92 m) of layered periwinkle-blue, lavender-violet & creamy-white
//         pea-like florets (9343, 9344.jpg).
//       * English Bluebells (Hyacinthoides non-scripta): Glossy arching strap leaves (0.24–0.44 m)
//         with graceful shepherd's-crook nodding stems hanging one-sidedly with deep indigo-violet
//         tubular curled-back bells (9345, 9346.jpg).
//   - 4 Distinct Ecological Margin & Drift Forms (+ Cleanly Spaced All 4 Spires Showcase):
//       1. Woodland Verge (Default): Rich footpath-margin tapestry weaving Cow Parsley, Foxglove,
//          Meadow Cranesbill & Wild Lupine/Bluebells over dappled woodland turf & mossy rocks.
//       2. Cow Parsley & Cranesbill: Lacy white umbrella sprays on radiating spokes + violet-blue Cranesbill cups.
//       3. Foxglove Spires: Stately purple-pink (and rare white) tubular bell spires beside mossy woodland rocks.
//       4. Lupine & Bluebells: Sweeping periwinkle-violet conical Lupine spires & nodding indigo Bluebell carpets.

export type TallUmbelView = 'all' | 'verge' | 'parsley' | 'foxglove' | 'lupine';
export type TallUmbelWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type TallUmbelTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type TallUmbelCamPreset = 'hero' | 'macro' | 'eye' | 'top';
export type TallUmbelAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface TallUmbelLabState {
  seed: number;
  view: TallUmbelView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: TallUmbelWeather;
  timePreset: TallUmbelTimePreset;
  camPreset: TallUmbelCamPreset;
  asciiMode: TallUmbelAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  spikeCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = mossy woodland margin rocks (variant >= 0.72) & broad velvety basal rosettes / palmate leaves (< 0.72)
//                          1 = unbroken 13-seg grass/bluebell strap leaves, 18-26 seg flower stems, fern foliage & umbel spokes
//                          2 = Cow Parsley / Queen Anne's Lace lacy white compound umbelet micro-florets
//                          3 = Foxglove drooping magenta-purple / ivory-white tubular bells & speckled throats
//                          4 = Meadow Cranesbill luminous veined violet-blue 5-petal cups, pale eyes & dark stamens
//                          5 = Wild Lupine conical tapering periwinkle-violet & cream-tipped pea-floret spires
//                          6 = English Bluebell shepherd's-crook nodding deep indigo-violet curled tubular bells
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const TALL_UMBELS_STRIDE = 15;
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

export interface GeneratedTallUmbelCloud {
  data: Float32Array;
  pointCount: number;
  spikeCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateTallUmbelsAndSpikes(seed: number, view: TallUmbelView): GeneratedTallUmbelCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let spikeCount = 0;

  // Plush crisp detail solo (~130k-155k pts), buttery mobile 60 FPS in All 4 Spires (~155k pts)
  const dens = view === 'all' ? 0.27 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Multi-lobed organic woodland-margin drift mask (ZERO circular doormat edges!)
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.20 * Math.sin(ang * 2.0 + cx * 0.7) + 0.15 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.90 + 3.1, 0.2, wz * 0.90 - 2.7) - 0.5) * 0.48 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.34) / 0.70), 0, 1);
  };

  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 1.05 + 2.1, 0.3, wz * 1.05 - 1.7) - 0.32) * 0.024;
    return h * ef;
  };

  const makeTiltBasis = (tiltX: number, tiltZ: number) => {
    const [uy_x, uy_y, uy_z] = normalize3(tiltX, 1.0, tiltZ);
    const [ux_x, ux_y, ux_z] = normalize3(uy_y, -uy_x, 0.0);
    const uz_x = uy_y * ux_z - uy_z * ux_y;
    const uz_y = uy_z * ux_x - uy_x * ux_z;
    const uz_z = uy_x * ux_y - uy_y * ux_x;
    return { ux: [ux_x, ux_y, ux_z], uy: [uy_x, uy_y, uy_z], uz: [uz_x, uz_y, uz_z] };
  };

  // ===========================================================================
  // 1. MOSSY WOODLAND MARGIN BOULDERS & LUSH EMERALD UNDERSTORY GRASS
  // ===========================================================================
  const emitMossyMarginBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = stdSin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.16, -0.20, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.34;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.2, cy + sy * 2.6, cz + sz * 2.2);
      const n2 = fbm3(cx + sx * 5.2 + 4.1, cy + sy * 5.6, cz + sz * 5.2 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.74) : sy * 0.35;
      const facet = 0.85 + 0.25 * n1 + 0.08 * (n2 - 0.5);
      const lx = sx * rx * facet, ly = syFlat * ry * facet, lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.02) continue;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.14, rx)) * cyaw - (sz / Math.max(0.14, rz)) * syaw,
        Math.max(0.14, syFlat / Math.max(0.12, ry)),
        (sx / Math.max(0.14, rx)) * syaw + (sz / Math.max(0.14, rz)) * cyaw
      );

      const moss = ny > 0.44 && n1 > 0.46;
      const grain = 0.88 + rng() * 0.20;
      let r: number, g: number, b: number;
      if (moss) {
        r = 0.045 * grain; g = 0.165 * grain; b = 0.028 * grain;
      } else {
        const stone = mix(0.11, 0.28, n2 * 0.62 + n1 * 0.38);
        r = stone * 0.96 * grain; g = stone * 0.98 * grain; b = stone * 0.96 * grain;
      }
      // kind=0, variant >= 0.72 marks solid mossy woodland rock
      pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, moss ? 3 : 2, rRange(0.018, 0.025), 0.0, rng(), 0.82);
    }
  };

  const emitUnderstoryGrass = (cx: number, cz: number, rad: number, bladeBudget: number, strapStyle = false) => {
    const nBlades = Math.round(bladeBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 1.18;
      const wz = cz + Math.sin(a) * rad * rf * 1.18;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.03 || rng() > ef * 1.28) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.25, 0.3, wz * 1.25);
      const az = rng() * Math.PI * 2;
      const dirX = Math.cos(az) * 0.68 + 0.32;
      const dirZ = Math.sin(az) * 0.68 + 0.10;
      const dl = Math.hypot(dirX, dirZ) || 1;
      const lx = dirX / dl, lz = dirZ / dl;
      const bH = rRange(0.16, 0.38) * mix(0.35, 1.08, Math.pow(ef, 0.74)) * mix(0.84, 1.16, swell);
      const arch = bH * (strapStyle ? rRange(0.75, 1.35) : rRange(0.52, 1.12));
      const hue = rng();
      const pSeed = rng();
      const segs = 12;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const px = wx + lx * (Math.pow(t, 1.48) * arch);
        const py = gy + 0.002 + Math.sin(t * Math.PI * 0.62) * bH;
        const pz = wz + lz * (Math.pow(t, 1.48) * arch);
        const [nx, ny, nz] = normalize3(lx * (0.20 + 0.30 * t), mix(0.76, 0.98, t), lz * (0.20 + 0.30 * t));
        const sh = clamp(mix(0.22, 1.16, Math.pow(t, 0.74)) * mix(0.76, 1.08, swell), 0.12, 1.22);
        pushPt(px, py, pz, nx, ny, nz,
          mix(0.016, strapStyle ? 0.135 : 0.175, t) * (0.86 + hue * 0.24) * sh,
          mix(0.072, strapStyle ? 0.395 : 0.445, t) * (0.88 + hue * 0.22) * sh,
          mix(0.012, strapStyle ? 0.068 : 0.044, t) * (0.86 + hue * 0.24) * sh,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(strapStyle ? 0.0165 : 0.0135, 0.0065, t), Math.pow(t, 1.38) * 0.68, pSeed, hue);
      }
    }
  };

  // ===========================================================================
  // 2. FIVE SCULPTED ULTRA-HYPER-REALISTIC TALL UMBEL & SPIKE SPECIES!
  // ===========================================================================

  // 2A. COW PARSLEY / QUEEN ANNE'S LACE (Anthriscus sylvestris / Daucus carota — 9337, 9338.jpg!)
  //     Tall hollow branching green stems (0.62–1.20 m) with lacy fern-like lower leaves, splitting into
  //     2–3 airy radiating compound umbrella sprays with visible spoke-like rays & delicate white umbelets!
  const emitCowParsley = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    spikeCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const totalH = rRange(0.62, 1.16) * hScale;
    const leanX = Math.cos(az) * rRange(0.05, 0.18) + 0.05;
    const leanZ = Math.sin(az) * rRange(0.05, 0.18) + 0.02;
    const forkFrac = 0.60;
    const segs = 16;

    // 1. Hollow grooved emerald lower stem + lacy fern-like basal/lower leaves (9337, 9338.jpg!)
    let fx = wx, fy = gy, fz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      const frac = t * forkFrac;
      const px = wx + leanX * Math.pow(frac, 1.40);
      const py = gy + 0.002 + frac * totalH;
      const pz = wz + leanZ * Math.pow(frac, 1.40);
      const sh = mix(0.28, 1.08, t) * sunMix;
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        mix(0.03, 0.11, t) * sh, mix(0.13, 0.37, t) * sh, mix(0.02, 0.055, t) * sh,
        1, 7, mix(0.015, 0.010, t), Math.pow(frac, 1.38) * 0.78, pSeed, hue);
      fx = px; fy = py; fz = pz;

      // Airy feathery fern-like Cow Parsley foliage radiating from lower stem nodes
      if (k === 3 || k === 7 || k === 11) {
        const nFronds = (k === 3) ? 3 : 2;
        for (let fr = 0; fr < nFronds; fr++) {
          const fa = az + k * 1.9 + fr * 2.1 + rRange(-0.3, 0.3);
          const fdx = Math.cos(fa), fdz = Math.sin(fa);
          const fLen = mix(0.18, 0.09, k / 12) * hScale;
          for (let m = 1; m <= 5; m++) {
            const mt = m / 5;
            pushPt(px + fdx * (mt * fLen), py + Math.sin(mt * Math.PI * 0.72) * 0.038 - mt * mt * 0.018,
              pz + fdz * (mt * fLen), fdx * 0.28, 0.92, fdz * 0.28,
              0.048 * sh, 0.28 * sh, 0.038 * sh,
              0, 8, mix(0.016, 0.010, mt), Math.pow(frac, 1.38) * 0.75, pSeed, 0.35);
          }
        }
      }
    }

    // 2. 2-to-3 Branching Upper Peduncles -> Iconic Radiating Spoke-Like Compound Umbrellas (exact 9338.jpg!)
    const nUmbels = rng() < 0.62 ? 3 : 2;
    for (let u = 0; u < nUmbels; u++) {
      const ua = az + u * 2.25 + rRange(-0.35, 0.35);
      const uReach = (u === 0) ? rRange(0.02, 0.08) : rRange(0.11, 0.22) * hScale;
      const uH = totalH * (u === 0 ? 1.0 : rRange(0.78, 0.94));
      const ux = fx + Math.cos(ua) * uReach;
      const uy = gy + 0.002 + uH;
      const uz = fz + Math.sin(ua) * uReach;
      const uFlex = clamp((uH / 1.20) * 0.88, 0.45, 0.92);

      // Branching green upper stalk (10 unbroken segments)
      for (let k = 1; k <= 10; k++) {
        const t = k / 10;
        const sh = mix(0.72, 1.12, t) * sunMix;
        pushPt(mix(fx, ux, t), mix(fy, uy, t), mix(fz, uz, t),
          0.18, 0.96, 0.18, 0.065 * sh, 0.33 * sh, 0.045 * sh,
          1, 7, mix(0.0095, 0.0072, t), mix(0.42, uFlex, t), pSeed, hue);
      }

      // Signature Cow Parsley Radiating Green Umbrella Spokes (8 spokes -> lacy white micro-floret umbelets — 9338.jpg!)
      const umbelRad = (u === 0 ? rRange(0.068, 0.105) : rRange(0.048, 0.078)) * hScale;
      const nSpokes = (u === 0) ? 9 : 7;
      const spRot = rng() * Math.PI * 2;
      const golden = 2.39996323;

      for (let sp = 0; sp < nSpokes; sp++) {
        const isCenterSpoke = (sp === 0);
        const sa = spRot + (sp / Math.max(1, nSpokes - 1)) * Math.PI * 2 + rRange(-0.14, 0.14);
        const sRad = isCenterSpoke ? umbelRad * 0.18 : umbelRad * rRange(0.76, 1.08);
        const liftY = isCenterSpoke ? umbelRad * 0.42 : umbelRad * rRange(0.28, 0.42);
        const tipX = ux + Math.cos(sa) * sRad;
        const tipY = uy + liftY;
        const tipZ = uz + Math.sin(sa) * sRad;

        // Visible delicate pale-green radiating umbrella spoke (4 continuous tiny points — signature 9338.jpg detail!)
        for (let m = 1; m <= 4; m++) {
          const mt = m / 5;
          pushPt(mix(ux, tipX, mt), mix(uy, tipY, mt) - Math.sin(mt * Math.PI) * 0.006, mix(uz, tipZ, mt),
            0.12, 0.96, 0.12, 0.12 * sunMix, 0.38 * sunMix, 0.09 * sunMix,
            1, 7, 0.0055, uFlex, pSeed, hue);
        }

        // Delicate Lacy White Umbelet Cushion Perched on Each Spoke Tip (7 airy micro-florets!)
        const subRad = umbelRad * 0.22;
        for (let fl = 0; fl < 7; fl++) {
          const frf = Math.sqrt((fl + 0.2) / 7);
          const fa = fl * golden + rng() * 0.4;
          const px = tipX + Math.cos(fa) * subRad * frf;
          const py = tipY + (1.0 - frf * frf) * 0.008;
          const pz = tipZ + Math.sin(fa) * subRad * frf;
          const isBudEye = (fl === 0 && rng() < 0.35);
          // Crisp lacy sunlit white petals + faint pale lime-cream floret center (9338.jpg!)
          pushPt(px, py, pz, Math.cos(fa) * 0.25, 0.95, Math.sin(fa) * 0.25,
            isBudEye ? 0.86 : 0.99,
            isBudEye ? 0.93 : 0.99,
            isBudEye ? 0.78 : 0.96,
            2, (fl === 0 ? 11 : 8), rRange(0.0075, 0.0105), uFlex, pSeed, isBudEye ? 0.30 : 0.85);
        }
      }
    }
  };

  // 2B. FOXGLOVE SPIRE (Digitalis purpurea — 9339, 9340.jpg!)
  //     Large velvety ovate basal leaf rosette + stately unbroken 26-segment upright spire (0.85–1.55 m)
  //     lined ONE-SIDEDLY with 16–22 drooping tubular magenta-purple (or rare 12% creamy-white!) bells
  //     featuring speckled crimson/white-ringed interior throats & tightly packed tapering buds at the apex!
  const emitFoxgloveSpire = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    spikeCount++;
    const pSeed = rng();
    const hue = rng();
    const isAlbaWhite = rng() < 0.12; // Authentic rare wild white Foxglove spire (exact 9339.jpg left!)
    const faceAz = rng() * Math.PI * 2; // One-sided bell display faces sunlit clearing!
    const fdx = Math.cos(faceAz), fdz = Math.sin(faceAz);
    const sideX = -fdz, sideZ = fdx;

    const spireH = rRange(0.86, 1.52) * hScale;
    const bowX = fdx * rRange(0.04, 0.14) + 0.03;
    const bowZ = fdz * rRange(0.04, 0.14) + 0.01;

    // 1. Broad Velvety Ovate-Lanceolate Basal Rosette Leaves (7 lush ribbed leaves — 9339.jpg!)
    for (let l = 0; l < 7; l++) {
      const la = (l / 7) * Math.PI * 2 + rRange(-0.22, 0.22);
      const ca = Math.cos(la), sa = Math.sin(la);
      const lLen = rRange(0.16, 0.28) * hScale;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6;
        const wFactor = Math.sin(Math.pow(t, 0.72) * Math.PI);
        const lx = wx + ca * (t * lLen);
        const ly = gy + 0.015 + Math.sin(t * Math.PI * 0.74) * 0.11;
        const lz = wz + sa * (t * lLen);
        const sh = mix(0.45, 1.08, t) * sunMix;
        pushPt(lx, ly, lz, ca * 0.28, 0.92, sa * 0.28,
          0.042 * sh, 0.265 * sh, 0.036 * sh,
          0, 3, (0.018 + 0.022 * wFactor) * hScale, t * 0.22, pSeed, 0.42);
      }
    }

    // 2. Stately Unbroken 26-Segment Upright Green Foxglove Stem + Ascending Clasping Stem Leaves
    const segs = 26;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      const px = wx + bowX * Math.pow(t, 1.55);
      const py = gy + 0.002 + t * spireH;
      const pz = wz + bowZ * Math.pow(t, 1.55);
      const sh = mix(0.28, 1.08, t) * sunMix;
      pushPt(px, py, pz, 0.15, 0.96, 0.15,
        mix(0.035, 0.095, t) * sh, mix(0.14, 0.34, t) * sh, mix(0.025, 0.055, t) * sh,
        1, 7, mix(0.020, 0.0085, t), Math.pow(t, 1.42) * 0.78, pSeed, hue);

      // Clasping stem leaves along lower 42% of spire
      if (k === 3 || k === 6 || k === 9) {
        const la = faceAz + k * 2.1;
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(px + Math.cos(la) * mt * 0.11, py + Math.sin(mt * Math.PI * 0.7) * 0.03, pz + Math.sin(la) * mt * 0.11,
            Math.cos(la) * 0.3, 0.92, Math.sin(la) * 0.3,
            0.048 * sh, 0.28 * sh, 0.038 * sh, 0, 3, 0.018, Math.pow(t, 1.42) * 0.72, pSeed, 0.45);
        }
      }
    }

    // 3. Iconic One-Sided Column of 18 Drooping Tubular Foxglove Bells + Tapering Apical Buds (exact 9339, 9340.jpg!)
    const nBells = 18;
    for (let b = 0; b < nBells; b++) {
      const bf = b / (nBells - 1);
      const stemT = mix(0.42, 0.98, bf);
      const sx = wx + bowX * Math.pow(stemT, 1.55);
      const sy = gy + 0.002 + stemT * spireH;
      const sz = wz + bowZ * Math.pow(stemT, 1.55);
      const bFlex = Math.pow(stemT, 1.42) * 0.80;

      // Alternate slightly left/right on the sunlit face side of the spire (classic Digitalis one-sided raceme — 9340.jpg!)
      const sideBias = ((b & 1) ? 1.0 : -1.0) * rRange(0.28, 0.72);
      const outDirX = fdx * 0.86 + sideX * sideBias * 0.52;
      const outDirZ = fdz * 0.86 + sideZ * sideBias * 0.52;
      const ol = Math.hypot(outDirX, outDirZ) || 1;
      const bdx = outDirX / ol, bdz = outDirZ / ol;

      // Top 4 nodes are tightly closed upright pinkish-green buds; lower 14 are open drooping tubular bells!
      const isBud = (bf > 0.78);
      const bellLen = mix(0.056, 0.022, Math.pow(bf, 1.25)) * hScale;
      const bellRad = mix(0.019, 0.008, Math.pow(bf, 1.25)) * hScale;

      // Small pointed green bract & short pedicel at bell attachment
      const attachX = sx + bdx * 0.018;
      const attachY = sy;
      const attachZ = sz + bdz * 0.018;
      pushPt(attachX, attachY + 0.004, attachZ, bdx * 0.4, 0.88, bdz * 0.4,
        0.07, 0.29, 0.05, 1, 14, 0.010, bFlex, pSeed, 0.5);

      if (isBud) {
        // Closed pale green-rose apical bud (9340.jpg top!)
        for (let m = 0; m < 4; m++) {
          const mt = m / 3;
          pushPt(attachX + bdx * (0.010 + mt * bellLen * 0.55), attachY - mt * bellLen * 0.45,
            attachZ + bdz * (0.010 + mt * bellLen * 0.55), bdx * 0.5, 0.75, bdz * 0.5,
            isAlbaWhite ? 0.88 : mix(0.76, 0.88, mt),
            isAlbaWhite ? 0.92 : mix(0.54, 0.34, mt),
            isAlbaWhite ? 0.82 : mix(0.68, 0.72, mt),
            3, 3, bellRad * 1.15, bFlex, pSeed, isAlbaWhite ? 0.15 : 0.72);
        }
      } else {
        // Sculpted Hollow Drooping Tubular Foxglove Bell (3 axial rings x 5 perimeter points + speckled throat!)
        const bxAxis = bdx * 0.46, byAxis = -0.88, bzAxis = bdz * 0.46; // Droops downward & outward!
        const [perp1X, perp1Y, perp1Z] = normalize3(-bdz, 0.0, bdx);
        const perp2X = byAxis * perp1Z - bzAxis * perp1Y;
        const perp2Y = bzAxis * perp1X - bxAxis * perp1Z;
        const perp2Z = bxAxis * perp1Y - byAxis * perp1X;

        for (let ring = 0; ring < 3; ring++) {
          const rf = ring / 2;
          // Bell flares wider toward the open lip (narrow calyx throat -> flared drooping mouth — 9340.jpg!)
          const rRing = bellRad * mix(0.58, 1.12, rf);
          const cx = attachX + bxAxis * (rf * bellLen);
          const cy = attachY + byAxis * (rf * bellLen);
          const cz = attachZ + bzAxis * (rf * bellLen);

          for (let seg = 0; seg < 5; seg++) {
            const sa = (seg / 5) * Math.PI * 2 + ring * 0.4;
            const csa = Math.cos(sa), ssa = Math.sin(sa);
            const px = cx + (perp1X * csa + perp2X * ssa) * rRing;
            const py = cy + (perp1Y * csa + perp2Y * ssa) * rRing;
            const pz = cz + (perp1Z * csa + perp2Z * ssa) * rRing;
            const [pnx, pny, pnz] = normalize3(perp1X * csa + perp2X * ssa, 0.42, perp1Z * csa + perp2Z * ssa);

            // Signature Foxglove purple-magenta outside + pale white-ringed & deep crimson-speckled lower inner lip (9340.jpg!)
            const isSpeckledMouth = (ring === 2 && (seg === 1 || seg === 2));
            let r: number, g: number, bCol: number;
            if (isAlbaWhite) {
              r = isSpeckledMouth ? 0.88 : 0.99;
              g = isSpeckledMouth ? 0.72 : 0.98;
              bCol = isSpeckledMouth ? 0.76 : 0.94;
            } else if (isSpeckledMouth) {
              // Deep burgundy speckles ringed in pale lilac-white inside the lower throat!
              const spot = (seg === 1);
              r = spot ? 0.56 : 0.98;
              g = spot ? 0.08 : 0.86;
              bCol = spot ? 0.34 : 0.94;
            } else {
              // Rich vivid Foxglove purple-magenta tubular corolla!
              r = mix(0.70, 0.92, rf) * (0.90 + hue * 0.14);
              g = mix(0.14, 0.28, rf);
              bCol = mix(0.62, 0.84, rf);
            }
            pushPt(px, py, pz, pnx, pny, pnz, r, g, bCol,
              3, (isSpeckledMouth ? 11 : 0), bellRad * mix(0.82, 0.94, rf), bFlex, pSeed, isAlbaWhite ? 0.18 : 0.82);
          }
        }
      }
    }
  };

  // 2C. MEADOW CRANESBILL (Geranium pratense — 9341, 9342.jpg!)
  //     Deeply palmate-lobed jagged emerald leaf clump (0.42–0.74 m) with forked stems carrying luminous
  //     translucent veined violet-blue 5-petal saucer cups, pale eyes, dark-tipped stamens & nodding buds!
  const emitMeadowCranesbillClump = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    const pSeed = rng();
    const hue = rng();

    // 1. Deeply divided palmate 5-lobed emerald Cranesbill foliage mound (9342.jpg!)
    const nLeaves = 9;
    for (let l = 0; l < nLeaves; l++) {
      const la = (l / nLeaves) * Math.PI * 2 + rRange(-0.25, 0.25);
      const ca = Math.cos(la), sa = Math.sin(la);
      const reach = rRange(0.08, 0.22) * hScale;
      const lh = rRange(0.14, 0.30) * hScale;
      // Petiole stem to palmate leaf hub
      const hubX = wx + ca * reach, hubY = gy + lh, hubZ = wz + sa * reach;
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        pushPt(mix(wx, hubX, t), gy + 0.004 + t * lh, mix(wz, hubZ, t),
          0.1, 0.96, 0.1, 0.04 * sunMix, 0.24 * sunMix, 0.03 * sunMix, 1, 7, 0.007, t * 0.32, pSeed, hue);
      }
      // 5 radiating jagged palmate leaf lobes
      for (let lb = 0; lb < 5; lb++) {
        const lba = la + (lb - 2) * 0.56;
        const lLen = rRange(0.045, 0.072) * hScale;
        for (let m = 1; m <= 2; m++) {
          const mt = m / 2;
          pushPt(hubX + Math.cos(lba) * mt * lLen, hubY + (1 - mt) * 0.008, hubZ + Math.sin(lba) * mt * lLen,
            Math.cos(lba) * 0.25, 0.94, Math.sin(lba) * 0.25,
            0.055 * sunMix, 0.32 * sunMix, 0.038 * sunMix, 0, 14, 0.015, 0.35, pSeed, 0.48);
        }
      }
    }

    // 2. 4-to-6 Forked Upright Flowering Stems -> Rich Veined Violet-Blue 5-Petal Saucer Cups (exact 9341, 9342.jpg!)
    const nBlooms = rng() < 0.55 ? 6 : 4;
    for (let b = 0; b < nBlooms; b++) {
      spikeCount++;
      const ba = (b / nBlooms) * Math.PI * 2 + rRange(-0.35, 0.35);
      const bReach = rRange(0.08, 0.26) * hScale;
      const cupH = rRange(0.38, 0.72) * hScale;
      const cx = wx + Math.cos(ba) * bReach;
      const cy = gy + 0.002 + cupH;
      const cz = wz + Math.sin(ba) * bReach;
      const cFlex = clamp((cupH / 0.75) * 0.78, 0.38, 0.84);

      // Unbroken 14-segment flowering stem
      for (let k = 0; k < 14; k++) {
        const t = (k + 0.12) / 14;
        pushPt(mix(wx, cx, Math.pow(t, 1.32)), gy + 0.002 + t * cupH, mix(wz, cz, Math.pow(t, 1.32)),
          0.16, 0.96, 0.16, 0.048 * sunMix, 0.29 * sunMix, 0.038 * sunMix,
          1, 7, mix(0.010, 0.0068, t), Math.pow(t, 1.35) * cFlex, pSeed, hue);
      }

      // Small nodding bronze-green calyx bud tucked just below the open Cranesbill flower (9341, 9342.jpg!)
      pushPt(cx - Math.cos(ba) * 0.025, cy - 0.028, cz - Math.sin(ba) * 0.025,
        0.2, 0.9, 0.2, 0.22, 0.26, 0.10, 1, 3, 0.010, cFlex, pSeed, 0.5);

      const { ux, uy, uz } = makeTiltBasis(Math.cos(ba) * 0.52, Math.sin(ba) * 0.52);
      const cupRad = rRange(0.022, 0.032) * mix(0.88, 1.12, hScale);

      // Pale creamy-white eye & dark-purple protruding anther tips in center (exact 9341, 9342.jpg!)
      pushPt(cx + uy[0] * 0.003, cy + uy[1] * 0.003, cz + uy[2] * 0.003,
        uy[0], uy[1], uy[2], 0.92, 0.92, 0.96, 4, 0, cupRad * 0.34, cFlex, pSeed, 0.18);
      for (let st = 0; st < 4; st++) {
        const sa = st * 1.57;
        const sx = Math.cos(sa) * cupRad * 0.26, sz = Math.sin(sa) * cupRad * 0.26;
        pushPt(cx + ux[0] * sx + uy[0] * 0.009 + uz[0] * sz,
          cy + ux[1] * sx + uy[1] * 0.009 + uz[1] * sz,
          cz + ux[2] * sx + uy[2] * 0.009 + uz[2] * sz,
          uy[0], uy[1], uy[2], 0.16, 0.12, 0.32, 4, 11, cupRad * 0.22, cFlex, pSeed, 0.24);
      }

      // Five Luminous Translucent Rich Violet-Blue Rounded Petals with Delicate Lighter Veins (9341, 9342.jpg!)
      const pRot = rng() * Math.PI * 2;
      const pPts: Array<[number, number, number, number]> = [
        [0.44,  0.00, 0.002, 0.54],
        [0.76, -0.25, 0.006, 0.52],
        [0.76,  0.25, 0.006, 0.52],
        [0.98,  0.00, 0.009, 0.50],
      ];
      for (let p = 0; p < 5; p++) {
        const pa = pRot + (p / 5) * Math.PI * 2;
        const cpa = Math.cos(pa), spa = Math.sin(pa);
        const sideX = -spa, sideZ = cpa;
        for (let m = 0; m < pPts.length; m++) {
          const [radF, latF, liftY, sc] = pPts[m];
          const lx = cpa * (cupRad * radF) + sideX * (cupRad * latF);
          const lz = spa * (cupRad * radF) + sideZ * (cupRad * latF);
          const px = cx + ux[0] * lx + uy[0] * liftY + uz[0] * lz;
          const py = cy + ux[1] * lx + uy[1] * liftY + uz[1] * lz;
          const pz = cz + ux[2] * lx + uy[2] * liftY + uz[2] * lz;
          const [pnx, pny, pnz] = normalize3(uy[0] - (ux[0] * cpa + uz[0] * spa) * 0.25,
            uy[1] + 0.35, uy[2] - (ux[2] * cpa + uz[2] * spa) * 0.25);
          // Rich saturated Meadow Cranesbill periwinkle-violet-blue with translucent pale inner base!
          const r = mix(0.56, 0.38, radF) * (0.90 + hue * 0.16);
          const g = mix(0.58, 0.38, radF);
          const bl = mix(0.98, 0.96, radF);
          pushPt(px, py, pz, pnx, pny, pnz, r, g, bl,
            4, 0, cupRad * sc, cFlex, pSeed, 0.85);
        }
      }
    }
  };

  // 2D. WILD LUPINE SPIRE (Lupinus perennis — 9343, 9344.jpg!)
  //     Radial palmate 7-leaflet emerald fans sending up dense conical tapering upright spires (0.50–0.92 m)
  //     packed with whorled periwinkle-blue, lavender-violet & creamy-white pea-like florets!
  const emitWildLupineSpire = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    spikeCount++;
    const pSeed = rng();
    const hue = rng(); // 0 = cool sapphire-periwinkle (9343.jpg), 1 = rich lavender-violet (9344.jpg!)
    const az = rng() * Math.PI * 2;
    const totalH = rRange(0.50, 0.92) * hScale;
    const leanX = Math.cos(az) * rRange(0.02, 0.08) + 0.02;
    const leanZ = Math.sin(az) * rRange(0.02, 0.08) + 0.01;

    // 1. Iconic Radial Palmate 7-Leaflet Lupine Leaf Fans at Base (9343.jpg!)
    for (let f = 0; f < 3; f++) {
      const fa = az + f * 2.1 + rng() * 0.4;
      const hubX = wx + Math.cos(fa) * 0.09, hubY = gy + rRange(0.10, 0.18), hubZ = wz + Math.sin(fa) * 0.09;
      for (let k = 1; k <= 3; k++) {
        pushPt(mix(wx, hubX, k / 3), mix(gy + 0.004, hubY, k / 3), mix(wz, hubZ, k / 3),
          0.1, 0.96, 0.1, 0.05 * sunMix, 0.28 * sunMix, 0.04 * sunMix, 1, 7, 0.007, 0.25, pSeed, hue);
      }
      for (let lf = 0; lf < 7; lf++) {
        const lfa = (lf / 7) * Math.PI * 2 + fa;
        const lLen = 0.052 * hScale;
        pushPt(hubX + Math.cos(lfa) * lLen * 0.65, hubY + 0.004, hubZ + Math.sin(lfa) * lLen * 0.65,
          Math.cos(lfa) * 0.25, 0.94, Math.sin(lfa) * 0.25,
          0.055 * sunMix, 0.32 * sunMix, 0.052 * sunMix, 0, 14, 0.014, 0.28, pSeed, 0.48);
      }
    }

    // 2. Unbroken 18-Segment Upright Green Lupine Stalk
    const segs = 18;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      const px = wx + leanX * Math.pow(t, 1.40);
      const py = gy + 0.002 + t * totalH;
      const pz = wz + leanZ * Math.pow(t, 1.40);
      const sh = mix(0.32, 1.08, t) * sunMix;
      pushPt(px, py, pz, 0.15, 0.96, 0.15,
        0.045 * sh, 0.29 * sh, 0.042 * sh, 1, 7, mix(0.014, 0.0075, t), Math.pow(t, 1.38) * 0.72, pSeed, hue);
    }

    // 3. Dense Conical Tapering Lupine Spire of 60 Whorled Pea-Like Florets (exact 9343, 9344.jpg!)
    const spireStart = 0.44;
    const baseRad = rRange(0.030, 0.042) * hScale;
    const golden = 2.39996323;
    const nFlorets = 60;
    for (let i = 0; i < nFlorets; i++) {
      const ff = i / (nFlorets - 1);
      const stT = mix(spireStart, 1.0, ff);
      const ax = wx + leanX * Math.pow(stT, 1.40);
      const ay = gy + 0.002 + stT * totalH;
      const azPos = wz + leanZ * Math.pow(stT, 1.40);
      // Clean conical spire silhouette: plump lower whorls tapering smoothly to a pointed tip!
      const cone = Math.pow(1.0 - ff * 0.88, 0.72) * (ff < 0.08 ? (0.65 + (ff / 0.08) * 0.35) : 1.0);
      const fa = i * golden + rng() * 0.25;
      const rOut = baseRad * cone * rRange(0.75, 1.08);
      const fx = ax + Math.cos(fa) * rOut;
      const fy = ay;
      const fz = azPos + Math.sin(fa) * rOut;
      const [fnx, fny, fnz] = normalize3(Math.cos(fa) * 0.78, 0.56, Math.sin(fa) * 0.78);

      // Authentic Wild Lupine palette: periwinkle-indigo & lavender-violet wings + pale cream-white banner highlights!
      const isCreamBanner = (i % 4 === 0 && ff < 0.86);
      const isApexBud = (ff > 0.88);
      const r = isCreamBanner ? 0.94 : (isApexBud ? 0.56 : mix(0.36, 0.62, hue));
      const g = isCreamBanner ? 0.94 : (isApexBud ? 0.64 : mix(0.42, 0.36, hue));
      const b = isCreamBanner ? 0.98 : (isApexBud ? 0.84 : mix(0.98, 0.94, hue));
      pushPt(fx, fy, fz, fnx, fny, fnz, r, g, b,
        5, (isApexBud ? 15 : 8), mix(0.015, 0.0085, ff), Math.pow(stT, 1.38) * 0.76, pSeed, hue);
    }
  };

  // 2E. ENGLISH BLUEBELL (Hyacinthoides non-scripta — 9345, 9346.jpg!)
  //     Graceful arching shepherd's-crook stem (0.24–0.44 m) hanging ONE-SIDEDLY with 6–8 deep indigo-violet
  //     tubular bells featuring curled-back tips & pale creamy-blue anthers!
  const emitBluebellStem = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    spikeCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const ca = Math.cos(az), sa = Math.sin(az);
    const stemH = rRange(0.24, 0.44) * hScale;
    const crookReach = stemH * rRange(0.34, 0.54);
    const segs = 14;

    // 1. Arching Shepherd's-Crook Stem (rises straight, then hooks gracefully over at the top 35% — 9346.jpg!)
    const spineX: number[] = [];
    const spineY: number[] = [];
    const spineZ: number[] = [];
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.12) / segs;
      const hook = Math.pow(t, 1.85);
      const px = wx + ca * (hook * crookReach);
      // Graceful shepherd's crook: peaks at t=0.80 then nods subtly downward at tip!
      const py = gy + 0.002 + Math.sin(t * Math.PI * 0.64) * stemH;
      const pz = wz + sa * (hook * crookReach);
      spineX.push(px); spineY.push(py); spineZ.push(pz);
      const sh = mix(0.30, 1.05, t) * sunMix;
      // Upper shepherd's-crook stem blushes dark smoky indigo-green (exact 9346.jpg!)
      const darkTip = clamp((t - 0.55) / 0.45, 0, 1);
      pushPt(px, py, pz, ca * 0.25, 0.94, sa * 0.25,
        mix(0.05, 0.16, darkTip) * sh, mix(0.28, 0.18, darkTip) * sh, mix(0.05, 0.26, darkTip) * sh,
        1, 7, mix(0.0095, 0.0062, t), Math.pow(t, 1.40) * 0.72, pSeed, hue);
    }

    // 2. 6-to-7 One-Sided Hanging Deep Indigo-Violet Tubular Bells with Curled-Back Tips (exact 9345, 9346.jpg!)
    const nBells = 6;
    for (let b = 0; b < nBells; b++) {
      const idx = clamp(Math.floor(mix(7, segs - 1, b / (nBells - 1))), 6, segs - 1);
      const ax = spineX[idx], ay = spineY[idx], azPos = spineZ[idx];
      const bFlex = clamp(0.55 + (b / nBells) * 0.28, 0.50, 0.85);
      const bellLen = rRange(0.022, 0.030) * hScale;
      const bellRad = rRange(0.007, 0.0095) * hScale;
      // Hang downward & slightly forward beneath the shepherd's-crook arch!
      const offS = ((b & 1) ? 1 : -1) * 0.006;
      const bx0 = ax - sa * offS + ca * 0.008;
      const by0 = ay - 0.004;
      const bz0 = azPos + ca * offS + sa * 0.008;

      for (let m = 0; m < 5; m++) {
        const mt = m / 4;
        const flare = (m === 4) ? 1.55 : mix(0.75, 1.05, mt); // Iconic curled-back flared bell tips (9346.jpg!)
        const px = bx0 + ca * (mt * 0.008);
        const py = by0 - mt * bellLen;
        const pz = bz0 + sa * (mt * 0.008);
        // Deep luminous violet-indigo tube -> lighter periwinkle-lavender curled petal tips!
        const r = mix(0.28, 0.54, mt) * (0.90 + hue * 0.16);
        const g = mix(0.18, 0.44, mt);
        const bl = mix(0.92, 1.00, mt);
        pushPt(px, py, pz, ca * 0.35, 0.78, sa * 0.35, r, g, bl,
          6, (m === 4 ? 14 : 0), bellRad * flare, bFlex, pSeed, hue);
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL TALL UMBEL & SPIKE FORMS!
  // ===========================================================================
  const buildWoodlandVergePatch = (cx: number, cz: number, rad: number) => {
    // Rich woodland-margin footpath edge weaving all 5 tall umbel & spike species beside mossy rocks!
    emitMossyMarginBoulder(cx - 0.88, -0.005, cz + 0.72, 0.36, 0.18, 0.28,  0.38, 2800);
    emitMossyMarginBoulder(cx - 0.56, -0.005, cz + 0.86, 0.22, 0.11, 0.18, -0.42, 1400);
    emitUnderstoryGrass(cx, cz, rad, 11800, false);
    const golden = 2.39996323;

    // 1. Airy white Cow Parsley umbrellas along the sunlit footpath verge (0.62-1.16 m!)
    const nParsley = Math.round(48 * dens);
    for (let i = 0; i < nParsley; i++) {
      const rf = Math.sqrt((i + rng()) / nParsley);
      const a = i * golden + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      if (fbm3(wx * 1.0 + 1.5, 0.2, wz * 1.0 - 1.2) < 0.38 && rng() < 0.70) continue;
      emitCowParsley(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.12, ef), rRange(0.76, 1.0));
    }

    // 2. Stately magenta-purple (and rare white) Foxglove spires rising near the mossy rocks (0.86-1.52 m!)
    const nFox = Math.round(28 * dens);
    for (let i = 0; i < nFox; i++) {
      const rf = Math.sqrt((i + rng()) / nFox);
      const a = i * golden + 1.6 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.88;
      const wz = cz + Math.sin(a) * rad * rf * 0.88;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.18) continue;
      emitFoxgloveSpire(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.80, 1.10, ef), rRange(0.76, 1.0));
    }

    // 3. Rich violet-blue Meadow Cranesbill clumps weaving at mid-height (0.42-0.72 m!)
    const nCrane = Math.round(24 * dens);
    for (let i = 0; i < nCrane; i++) {
      const rf = Math.sqrt((i + rng()) / nCrane);
      const a = i * golden + 3.1 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitMeadowCranesbillClump(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.10, ef), rRange(0.78, 1.0));
    }

    // 4. Conical Wild Lupine spires & nodding indigo Bluebells carpeting the lower woodland margin
    const nLup = Math.round(42 * dens);
    for (let i = 0; i < nLup; i++) {
      const rf = Math.sqrt((i + rng()) / nLup);
      const a = i * golden + 4.4 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.14) continue;
      if (fbm3(wx * 1.1 - 2.6, 0.3, wz * 1.1 + 2.4) < 0.42 && rng() < 0.72) continue;
      emitWildLupineSpire(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.12, ef), rRange(0.76, 1.0));
    }

    const nBlue = Math.round(130 * dens);
    for (let i = 0; i < nBlue; i++) {
      const rf = Math.sqrt((i + rng()) / nBlue);
      const a = i * golden + 5.2 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.02;
      const wz = cz + Math.sin(a) * rad * rf * 1.02;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitBluebellStem(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.12, ef), rRange(0.76, 1.0));
    }
  };

  const buildParsleyCranesbillPatch = (cx: number, cz: number, rad: number) => {
    // Footpath-edge Cow Parsley lacy white umbrella clouds paired with luminous violet-blue Meadow Cranesbill cups (9337, 9338, 9341, 9342.jpg!)
    emitUnderstoryGrass(cx, cz, rad, 12500, false);
    const golden = 2.39996323;

    const nParsley = Math.round(88 * dens);
    for (let i = 0; i < nParsley; i++) {
      const rf = Math.sqrt((i + rng()) / nParsley);
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitCowParsley(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.72, 1.16, ef), rRange(0.76, 1.0));
    }

    const nCrane = Math.round(52 * dens);
    for (let i = 0; i < nCrane; i++) {
      const rf = Math.sqrt((i + rng()) / nCrane);
      const a = i * golden + 2.4 + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.98;
      const wz = cz + Math.sin(a) * rad * rf * 0.98;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitMeadowCranesbillClump(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.14, ef), rRange(0.78, 1.0));
    }
  };

  const buildFoxglovePatch = (cx: number, cz: number, rad: number) => {
    // Stately purple-pink (and rare white) Foxglove spires emerging beside mossy woodland margin rocks (9339, 9340.jpg!)
    emitMossyMarginBoulder(cx - 0.62, -0.005, cz + 0.62, 0.42, 0.22, 0.34,  0.32, 3400);
    emitMossyMarginBoulder(cx + 0.68, -0.005, cz + 0.54, 0.30, 0.15, 0.24, -0.48, 2200);
    emitUnderstoryGrass(cx, cz, rad, 11800, false);
    const golden = 2.39996323;

    const nFox = Math.round(82 * dens);
    for (let i = 0; i < nFox; i++) {
      const rf = Math.sqrt((i + rng()) / nFox);
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitFoxgloveSpire(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.72, 1.14, ef), rRange(0.76, 1.0));
    }
  };

  const buildLupineBluebellPatch = (cx: number, cz: number, rad: number) => {
    // Sweeping periwinkle-violet Wild Lupine spires towering above a lush English Bluebell woodland carpet (9343-9346.jpg!)
    emitUnderstoryGrass(cx, cz, rad, 13200, true); // Glossy arching bluebell strap leaves!
    const golden = 2.39996323;

    const nLup = Math.round(135 * dens);
    for (let i = 0; i < nLup; i++) {
      const rf = Math.sqrt((i + rng()) / nLup);
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitWildLupineSpire(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.72, 1.16, ef), rRange(0.76, 1.0));
    }

    const nBlue = Math.round(320 * dens);
    for (let i = 0; i < nBlue; i++) {
      const rf = Math.sqrt((i + rng()) / nBlue);
      const a = i * golden + 1.9 + (rng() - 0.5) * 0.64;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.06) continue;
      emitBluebellStem(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.76, 1.14, ef), rRange(0.76, 1.0));
    }
  };

  let centerX = 0, centerY = 0.56, centerZ = 0, radius = 1.95;
  let macroTarget: [number, number, number] = [0.20, 0.78, 0.18];

  if (view === 'verge') {
    buildWoodlandVergePatch(0, 0, 1.82);
    centerX = 0; centerY = 0.56; centerZ = 0; radius = 1.96;
    macroTarget = [0.18, 0.78, 0.22];
  } else if (view === 'parsley') {
    buildParsleyCranesbillPatch(0, 0, 1.76);
    centerX = 0; centerY = 0.52; centerZ = 0; radius = 1.88;
    macroTarget = [0.16, 0.72, 0.20];
  } else if (view === 'foxglove') {
    buildFoxglovePatch(0, 0, 1.72);
    centerX = 0; centerY = 0.68; centerZ = 0; radius = 1.86;
    macroTarget = [0.12, 0.92, 0.24];
  } else if (view === 'lupine') {
    buildLupineBluebellPatch(0, 0, 1.76);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.88;
    macroTarget = [0.16, 0.56, 0.22];
  } else {
    buildWoodlandVergePatch(   -2.30,  1.95, 1.62);
    buildParsleyCranesbillPatch(2.30,  1.95, 1.58);
    buildFoxglovePatch(        -2.30, -1.95, 1.56);
    buildLupineBluebellPatch(   2.30, -1.95, 1.58);
    centerX = 0; centerY = 0.56; centerZ = 0; radius = 4.25;
    macroTarget = [-2.05, 0.78, 2.15];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / TALL_UMBELS_STRIDE,
    spikeCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

function stdSin(x: number): number {
  return Math.sin(x);
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland-Margin Sky, Dappled Ground & Pure 3D ASCII Tall Umbels & Spikes!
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
    sky = mix(uHorizonCol, vec3(0.06, 0.12, 0.04), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  vec3 woodlandTurf = mix(vec3(0.045, 0.185, 0.032), vec3(0.145, 0.315, 0.048), n1 * 0.6 + grit * 0.4);
  vec3 leafLoam     = mix(vec3(0.055, 0.045, 0.025), vec3(0.115, 0.090, 0.046), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(woodlandTurf, leafLoam, smoothstep(0.46, 0.82, n2) * 0.30);

  float aut = smoothstep(0.66, 0.84, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.18, 0.14, 0.05), vec3(0.30, 0.22, 0.065), n2), aut * 0.60);
  col = mix(col, vec3(0.12, 0.12, 0.075), win * 0.52);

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

// --- 100% Pure 3D ASCII Tall Delicate Umbels & Spikes Shader (Unified Growth + Luminous Backlit Petals!) ---
const PURE_TALL_UMBELS_VS = `#version 300 es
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

  float isRock = (kind < 0.5 && variant >= 0.72) ? 1.0 : 0.0;

  // --- 1. UNIFIED WOODLAND-MARGIN WILDFLOWER PHENOLOGY ---
  float spr = smoothstep(0.05, 0.20, uSeason) * (1.0 - smoothstep(0.32, 0.46, uSeason));
  float aut = smoothstep(0.68 + pSeed * 0.06, 0.84 + pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  // Unified seasonal height curve across stems, spokes AND blooms (ZERO floating detached flowers!)
  float springGrow = mix(0.62, 1.0, smoothstep(0.04, 0.24, uSeason));
  float winterMat  = 1.0 - win * 0.34;
  if (kind > 0.5) {
    pos.y *= springGrow * winterMat;
  }

  if (kind > 1.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind > 5.5) {
      // kind=6: English Bluebells (classic Spring -> Early Summer woodland carpets 0.10..0.58!)
      float open = smoothstep(0.09 + pSeed * 0.05, 0.17 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.48 + pSeed * 0.06, 0.60 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 2.5) {
      // kind=2: Cow Parsley / Queen Anne's Lace (peaks May -> Mid Summer, dries into lacey bronze umbels!)
      float open = smoothstep(0.18 + pSeed * 0.05, 0.27 + pSeed * 0.05, uSeason);
      float hold = 1.0 - smoothstep(0.82 + pSeed * 0.05, 0.94, uSeason) * 0.68;
      sizeScale = open * hold;
      albedo = mix(albedo, vec3(0.46, 0.34, 0.16), smoothstep(0.62, 0.78, uSeason) * 0.88);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 3.5) {
      // kind=3: Foxglove spires (peaks Late Spring -> Summer 0.24..0.74!)
      float open = smoothstep(0.22 + pSeed * 0.05, 0.32 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.64 + pSeed * 0.06, 0.76 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 4.5) {
      // kind=4: Meadow Cranesbill violet-blue cups (June -> Late Summer 0.28..0.80!)
      float open = smoothstep(0.26 + pSeed * 0.06, 0.35 + pSeed * 0.06, uSeason);
      float fade = 1.0 - smoothstep(0.70 + pSeed * 0.06, 0.82 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=5: Wild Lupine spires (Late Spring -> Mid Summer 0.22..0.72!)
      float open = smoothstep(0.20 + pSeed * 0.05, 0.30 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.62 + pSeed * 0.06, 0.74 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (isRock < 0.5) {
    albedo = mix(albedo, vec3(0.11, 0.44, 0.05), spr * 0.20);
    albedo = mix(albedo, vec3(0.36, 0.28, 0.08), aut * 0.58 * (0.45 + 0.55 * flex));
    albedo = mix(albedo, vec3(0.20, 0.20, 0.09), win * 0.64);
  }

  // --- 2. GRACEFUL TALL-SPIRE & UMBEL WIND SWAY ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.55 + pos.z * 0.72;
    float wave = sin(waveCoord - uTime * (1.65 + uWind * 3.0)) * 0.68
               + sin(waveCoord * 1.85 - uTime * (2.8 + uWind * 4.0) + pos.z * 1.4) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.018 + uWind * 0.20) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.24, bend * bend * 0.65);
  }

  albedo *= mix(1.0, (isRock > 0.5 ? 0.68 : 0.84), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. LUMINOUS TRANSLUCENT PETAL BACKLIGHTING & MOSSY ROCK SHADING ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.58) / 1.58, 0.0, 1.0);
  float isGreen = (kind < 1.5 && isRock < 0.5) ? 1.0 : 0.0;
  float isBloom = (kind > 1.5) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.2);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sss = (isGreen * 0.76 + isBloom * 1.15) * (backLight * (0.24 + 0.32 * flex) + rimGlow * 0.14) * max(L.y + 0.26, 0.0);

  vec3 foliHemi  = mix(vec3(0.010, 0.028, 0.008), uSkyCol * 0.36 + vec3(0.035, 0.08, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 bloomHemi = mix(vec3(0.20, 0.18, 0.22), uSkyCol * 0.52 + vec3(0.24, 0.22, 0.26), N.y * 0.5 + 0.5) * 0.64;
  vec3 rockHemi  = mix(vec3(0.03, 0.035, 0.03), uSkyCol * 0.34 + vec3(0.05, 0.055, 0.05), N.y * 0.5 + 0.5) * 0.46;
  vec3 hemi = mix(mix(foliHemi, bloomHemi, isBloom), rockHemi, isRock);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.16, ndl * 0.76 + wrapNdl * 0.30, isBloom);
  vec3 sssTint = mix(vec3(0.32, 0.66, 0.12), vec3(0.92, 0.86, 0.98), isBloom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.18);
  float isLacyUmbel = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float maxPx = (isRock > 0.5) ? 12.0 : ((isLacyUmbel > 0.5) ? 9.0 : ((kind < 1.5) ? 11.5 : 13.0));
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

const PURE_TALL_UMBELS_FS = `#version 300 es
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
      if (vVariant >= 0.72) {
        // Solid opaque satin-aware mossy woodland rocks
        if (dot(c, c) > 0.42) discard;
        outColor = vec4(mix(vColor * 0.72, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
      } else {
        // Broad velvety Foxglove rosettes, Cranesbill & Lupine palmate leaves
        if (dot(c, c) > 0.28 && ink < 0.30) discard;
        outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink)), 1.0);
      }
    } else if (vKind < 1.5) {
      // Unbroken slender flower stems, umbel spokes & strap leaves
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.095 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else if (vKind < 2.5) {
      // Airy lacy Cow Parsley white umbelet micro-florets
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.20 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.02), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Foxglove bells, Cranesbill saucer cups, Lupine florets & Bluebell tubular bells
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.29 && ink < 0.28) discard;
      vec3 bgFl = vColor * 0.85;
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
    // Sunlit woodland-margin pollen & floating white umbel motes
    float t = fract(ph + uTime * 0.075);
    p.y = 0.45 + sin(uTime * 1.1 + ph * 16.0) * 0.32 + t * 1.55;
    p.x += sin(uTime * 1.3 + ph * 20.0) * 0.55 + t * (0.8 + uWind * 2.2);
    p.z += cos(uTime * 1.0 + ph * 16.0) * 0.45;
    vColor = vec3(0.99, 0.98, 0.88);
    vGlyphId = 11.0;
    gl_PointSize = clamp((0.036 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 1.8, 4.2);
  } else if (uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(7.0, 0.0, t);
    p.x += t * (1.0 + uWind * 2.6);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.07 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(7.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.9;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.7;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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

export class TallUmbelsSpikesLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: TallUmbelLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private umbelProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private umbelVao: WebGLVertexArrayObject;
  private umbelVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedTallUmbelCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.24;
  private orbitDist = 3.5;
  private orbitTarget: [number, number, number] = [0, 0.56, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: TallUmbelLabState = {
    seed: 20261215,
    view: 'verge',
    seasonPhase: 0.42, // Late Spring / June Verge: Cow Parsley umbrellas, Foxglove bells, Cranesbill cups, Lupine spires & Bluebell drifts all glowing together!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    spikeCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: TallUmbelLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tall Delicate Umbels & Spikes Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.umbelProg = compileProgram(gl, PURE_TALL_UMBELS_VS, PURE_TALL_UMBELS_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.umbelVao = mkVao();
    this.umbelVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateTallUmbelsAndSpikes(this.state.seed, this.state.view);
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
    const rng = createRng(99719);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 7.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 6.0;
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
    const strideBytes = TALL_UMBELS_STRIDE * 4;
    gl.bindVertexArray(this.umbelVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.umbelVbo);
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
    this.state.spikeCount = this.cloud.spikeCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: TallUmbelView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTallUmbelsAndSpikes(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: TallUmbelView): void {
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

  public setWeather(w: TallUmbelWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: TallUmbelTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: TallUmbelAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: TallUmbelCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.24;
      this.orbitDist = r * 1.82;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.14;
      this.orbitDist = 0.96;
    } else if (preset === 'eye') {
      this.orbitTarget = [cx, cy + 0.06, cz];
      this.orbitYaw = 0.92;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.42;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.92;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.48, 18.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.48, 18.0);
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
      Math.max(0.18, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.06, 150.0);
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

    // 2. Woodland-Margin Ground Disc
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

    // 3. 100% Pure 3D ASCII Tall Delicate Umbels & Spikes Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.umbelProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.umbelProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.umbelProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.umbelProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.umbelProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.umbelProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.umbelProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.umbelProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.umbelVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Sunlit Pollen Motes OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.foliageOnly && this.state.seasonPhase > 0.20 && this.state.seasonPhase < 0.72) pMode = 1.0;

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
