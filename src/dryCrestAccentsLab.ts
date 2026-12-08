// PIXELASCIILL Asset Workshop — 4. Wildflowers, Forbs & Broadleaf Meadow Herbs — 3. Dry Crest Accents
// Field Poppy (Papaver rhoeas — vivid crinkled crimson cups, dark charcoal stamen rings, nodding buds & pepper-pot pods)
// & Cornflower (Centaurea cyanus — deep electric cobalt jagged trumpet rays, scaly urn cups & royal-violet centers)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stones/rosettes/grasses/stems/buds/pods/petals:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 13-to-20 segment sun-warmed hilltop grasses & slender stems,
//     unified seasonal height scaling (ZERO floating detached blooms!), low ambient bloom wash for
//     fiery scarlet-crimson & electric cobalt saturation, and backlit papery poppy translucency!
//   - Two Iconic Dry Convex-Hilltop Wildflower Species (matching photos 9351-9360.jpg):
//       * Field Poppy (Papaver rhoeas): Slender hairy sage-green stems (0.36–0.74 m) rising from lobed
//         basal leaves, bearing 4 broad overlapping papery crinkled scarlet-crimson saucer petals around
//         a dramatic jet-black/charcoal stamen ring & olive-gold rayed stigma disc, accompanied by
//         nodding fuzzy green buds on hooked stems & upright ribbed pepper-pot seed capsules (9351-9353.jpg).
//       * Cornflower (Centaurea cyanus): Slender silvery-sage branching stems (0.38–0.80 m) with narrow
//         linear leaves, crowned by scaly olive-purple urn-shaped involucre cups flaring into 9 jagged
//         toothed electric cobalt-blue trumpet ray florets around a dark violet-indigo tufted heart (9354-9356.jpg).
//   - 4 Distinct Dry Sun-Warmed Hilltop Forms (+ Cleanly Spaced All 4 Crests Showcase):
//       1. Sunlit Crest (Default): Convex dry hilltop weaving vivid crimson Poppies & cobalt Cornflowers
//          through sun-warmed olive-to-golden grasses (9357, 9358, 9360.jpg).
//       2. Field Poppies: Hero scarlet Papaver rhoeas colony with nodding buds & upright pepper-pot capsules.
//       3. Cornflower Drift: Deep electric cobalt Centaurea cyanus stand on silvery branching stalks.
//       4. Golden Wheat Crest: Sun-baked high-summer golden straw ridge flecked with Poppies & Cornflowers.

export type DryCrestView = 'all' | 'crest' | 'poppy' | 'cornflower' | 'wheat';
export type DryCrestWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DryCrestTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DryCrestCamPreset = 'hero' | 'macro' | 'ridge' | 'top';
export type DryCrestAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface DryCrestLabState {
  seed: number;
  view: DryCrestView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: DryCrestWeather;
  timePreset: DryCrestTimePreset;
  camPreset: DryCrestCamPreset;
  asciiMode: DryCrestAsciiMode;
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
//                          0 = warm dry hilltop limestone pebbles (variant >= 0.72) & lobed poppy/cornflower basal leaves (< 0.72)
//                          1 = unbroken 13-seg sun-warmed hilltop grasses, golden oat awns & 18-20 seg flower stems
//                          2 = Field Poppy papery crinkled 4-petal scarlet-crimson saucer cups (backlit translucent!)
//                          3 = Field Poppy jet-black stamen ring & olive-gold rayed disc (variant < 0.45),
//                              nodding fuzzy green buds (0.45..0.70) & upright ribbed pepper-pot seed capsules (>= 0.70)
//                          4 = Cornflower flaring jagged electric cobalt-blue trumpet ray florets
//                          5 = Cornflower scaly olive-purple urn involucre cup (variant < 0.45) &
//                              royal violet-indigo tufted central florets/anthers (>= 0.45)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const DRY_CREST_STRIDE = 15;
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

export interface GeneratedDryCrestCloud {
  data: Float32Array;
  pointCount: number;
  bloomCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateDryCrestAccents(seed: number, view: DryCrestView): GeneratedDryCrestCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let bloomCount = 0;

  // Plush crisp detail solo (~115k-135k pts), buttery mobile 60 FPS in All 4 Crests (~120k pts)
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

  // Multi-lobed organic windswept hilltop crest mask with long feathered perimeter
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.22 * Math.sin(ang * 2.0 + cx * 0.7) + 0.16 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.90 + 3.1, 0.2, wz * 0.90 - 2.7) - 0.5) * 0.48 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.30) / 0.75), 0, 1);
  };

  // Gentle convex sun-warmed hilltop swell!
  const convexY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const n = Math.max(0, fbm3(wx * 1.05 + 2.1, 0.3, wz * 1.05 - 1.7) - 0.32) * 0.025;
    return (0.045 * ef * ef + n * ef);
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
  // 1. SUN-WARMED DRY HILLTOP GRASSES, GOLDEN WHEAT-STRAW & CHALK-LIMESTONE PEBBLES
  // ===========================================================================
  const emitSunWarmedGrassMatrix = (
    cx: number, cz: number, rad: number,
    bladeBudget: number, goldenRatio: number
  ) => {
    const nBlades = Math.round(bladeBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.64;
      const wx = cx + Math.cos(a) * rad * rf * 1.22;
      const wz = cz + Math.sin(a) * rad * rf * 1.22;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.02 || rng() > ef * 1.30) continue;
      const gy = convexY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.3, 0.3, wz * 1.3);
      const az = rng() * Math.PI * 2;
      const dirX = Math.cos(az) * 0.56 + 0.44;
      const dirZ = Math.sin(az) * 0.56 + 0.14;
      const dl = Math.hypot(dirX, dirZ) || 1;
      const lx = dirX / dl, lz = dirZ / dl;
      const isGoldenStraw = rng() < goldenRatio;
      const bH = rRange(0.20, isGoldenStraw ? 0.54 : 0.42) * mix(0.32, 1.10, Math.pow(ef, 0.72)) * mix(0.82, 1.18, swell);
      const arch = bH * (isGoldenStraw ? rRange(0.75, 1.35) : rRange(0.55, 1.15));
      const hue = rng();
      const pSeed = rng();
      const segs = 13;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const px = wx + lx * (Math.pow(t, 1.48) * arch);
        const py = gy + 0.002 + Math.sin(t * Math.PI * 0.62) * bH;
        const pz = wz + lz * (Math.pow(t, 1.48) * arch);
        const [nx, ny, nz] = normalize3(lx * (0.20 + 0.30 * t), mix(0.76, 0.98, t), lz * (0.20 + 0.30 * t));
        const sh = clamp(mix(0.26, 1.18, Math.pow(t, 0.72)) * mix(0.76, 1.08, swell), 0.12, 1.24);

        let r: number, g: number, b: number;
        if (isGoldenStraw) {
          // Sun-bleached warm wheat-gold & champagne-straw dry hilltop culms (exact 9352, 9357, 9360.jpg!)
          r = mix(0.14, 0.72, Math.pow(t, 0.78)) * (0.88 + hue * 0.22) * sh;
          g = mix(0.16, 0.58, Math.pow(t, 0.78)) * (0.88 + hue * 0.20) * sh;
          b = mix(0.03, 0.22, Math.pow(t, 0.85)) * sh;
        } else {
          // Warm sun-kissed olive-emerald upland grass
          r = mix(0.025, 0.22, t) * (0.86 + hue * 0.24) * sh;
          g = mix(0.095, 0.44, t) * (0.88 + hue * 0.22) * sh;
          b = mix(0.015, 0.065, t) * (0.86 + hue * 0.24) * sh;
        }
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.0138, 0.0062, t), Math.pow(t, 1.38) * 0.72, pSeed, isGoldenStraw ? 0.85 : 0.30);
      }
    }
  };

  const emitDryLimestoneStone = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.18, -0.20, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.34;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.4, cy + sy * 2.8, cz + sz * 2.4);
      const n2 = fbm3(cx + sx * 5.2 + 4.1, cy + sy * 5.6, cz + sz * 5.2 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.72) : sy * 0.34;
      const facet = 0.85 + 0.24 * n1 + 0.08 * (n2 - 0.5);
      const lx = sx * rx * facet, ly = syFlat * ry * facet, lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.02) continue;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.12, rx)) * cyaw - (sz / Math.max(0.12, rz)) * syaw,
        Math.max(0.14, syFlat / Math.max(0.10, ry)),
        (sx / Math.max(0.12, rx)) * syaw + (sz / Math.max(0.12, rz)) * cyaw
      );
      const stone = mix(0.24, 0.46, n2 * 0.6 + n1 * 0.4);
      const grain = 0.88 + rng() * 0.20;
      // Sun-warmed pale chalk-limestone hilltop stone
      pushPt(wx, wy, wz, nx, ny, nz, stone * 1.04 * grain, stone * 0.99 * grain, stone * 0.88 * grain,
        0, 2, rRange(0.015, 0.022), 0.0, rng(), 0.82);
    }
  };

  // ===========================================================================
  // 2. TWO ICONIC DRY CREST WILDFLOWERS: FIELD POPPY & CORNFLOWER (9351-9360.jpg!)
  // ===========================================================================

  // 2A. FIELD POPPY (Papaver rhoeas — 9351, 9352, 9353.jpg!)
  //     Slender hairy sage-green stem (0.36–0.74 m) rising from lobed basal leaves, bearing:
  //       * 4 broad overlapping papery crinkled scarlet-crimson saucer petals (backlit translucent!)
  //       * Jet-black/charcoal stamen ring encircling an olive-gold rayed stigma disc (9351.jpg!)
  //       * Companion nodding fuzzy green oval bud on hooked stem OR upright ribbed pepper-pot seed capsule (9352, 9353.jpg!)
  const emitFieldPoppy = (wx: number, gy: number, wz: number, hScale: number, sunMix: number, hasPodOrBud: boolean) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stemH = rRange(0.36, 0.74) * hScale;
    const leanX = Math.cos(az) * rRange(0.04, 0.16) + 0.04;
    const leanZ = Math.sin(az) * rRange(0.04, 0.16) + 0.02;

    // 1. Pinnately lobed sage-green basal poppy leaves
    if (rng() < 0.60) {
      for (let l = 0; l < 4; l++) {
        const la = az + (l / 4) * Math.PI * 2 + rRange(-0.3, 0.3);
        const ca = Math.cos(la), sa = Math.sin(la);
        const lLen = rRange(0.08, 0.14) * hScale;
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(wx + ca * (mt * lLen), gy + 0.012 + Math.sin(mt * Math.PI * 0.76) * 0.042, wz + sa * (mt * lLen),
            ca * 0.25, 0.94, sa * 0.25,
            0.065 * sunMix, 0.265 * sunMix, 0.055 * sunMix,
            0, 14, 0.015, mt * 0.18, pSeed, 0.42);
        }
      }
    }

    // 2. Unbroken 18-Segment Slender Hairy Sage-Green Stem
    const segs = 18;
    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      const px = wx + leanX * Math.pow(t, 1.48);
      const py = gy + 0.002 + t * stemH;
      const pz = wz + leanZ * Math.pow(t, 1.48);
      const sh = mix(0.32, 1.10, t) * sunMix;
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        mix(0.045, 0.135, t) * sh, mix(0.15, 0.35, t) * sh, mix(0.032, 0.085, t) * sh,
        1, 7, mix(0.012, 0.0078, t), Math.pow(t, 1.38) * 0.84, pSeed, hue);
      hx = px; hy = py; hz = pz;
    }

    const flex = clamp((stemH / 0.76) * 0.88, 0.44, 0.92);
    const tiltAng = rng() * Math.PI * 2;
    const tiltMag = rRange(0.22, 0.74); // Graceful sunlit cups tilting 12°-38° off vertical!
    const { ux, uy, uz } = makeTiltBasis(Math.cos(tiltAng) * tiltMag + leanX * 0.8, Math.sin(tiltAng) * tiltMag + leanZ * 0.8);
    const cupRad = rRange(0.032, 0.048) * mix(0.86, 1.12, hScale);
    const golden = 2.39996323;

    // 3. Signature Olive-Gold Rayed Stigma Disc + Dramatic Jet-Black Stamen Ring (exact 9351.jpg!)
    //    Central pale olive-gold seed-capsule disc
    for (let c = 0; c < 5; c++) {
      const ca = c * golden;
      const cr = (c === 0) ? 0.0 : cupRad * 0.12;
      const lx = Math.cos(ca) * cr, lz = Math.sin(ca) * cr;
      const ly = cupRad * 0.18;
      pushPt(hx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
        hy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
        hz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
        uy[0], uy[1], uy[2],
        0.74, 0.68, 0.24, 3, 8, cupRad * 0.24, flex, pSeed, 0.18);
    }
    //    Dense jet-black / dark-charcoal stamen ring encircling the olive-gold disc!
    for (let st = 0; st < 16; st++) {
      const sa = (st / 16) * Math.PI * 2 + rng() * 0.2;
      const sr = cupRad * rRange(0.17, 0.29);
      const lx = Math.cos(sa) * sr, lz = Math.sin(sa) * sr;
      const ly = cupRad * rRange(0.11, 0.20);
      pushPt(hx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
        hy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
        hz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
        uy[0], uy[1], uy[2],
        0.04, 0.02, 0.03, 3, 0, cupRad * 0.22, flex, pSeed, 0.24); // Deep jet-black center!
    }

    // 4. Four Broad Overlapping Papery Crinkled Scarlet-Crimson Cupped Petals (2 outer + 2 inner — exact 9351, 9352, 9353.jpg!)
    const pRot0 = rng() * Math.PI * 2;
    for (let p = 0; p < 4; p++) {
      const isInner = (p & 1) === 1;
      const pa = pRot0 + (p / 4) * Math.PI * 2 + rRange(-0.10, 0.10);
      const cpa = Math.cos(pa), spa = Math.sin(pa);
      const sideX = -spa, sideZ = cpa;
      const pScale = isInner ? rRange(0.86, 0.98) : rRange(0.96, 1.12);
      const crinklePhase = rng() * 12.0;

      // 3 radial rows x 5 angular fan columns = 15 silky crinkled points per broad overlapping petal!
      for (let row = 0; row < 3; row++) {
        const rf = mix(0.36, 1.00, row / 2);
        const fanHalf = mix(0.46, 0.92, row / 2); // Broad overlapping fan-shaped poppy petal!
        for (let col = -2; col <= 2; col++) {
          const cf = col / 2;
          const crinkle = Math.sin(cf * 5.2 + crinklePhase + row * 1.7) * 0.0055 * rf;
          const rLocal = cupRad * pScale * rf;
          const latLocal = rLocal * (cf * fanHalf);
          // Concave upward saucer cup + subtle inner petal elevation & crinkled papery rim!
          const liftY = (isInner ? 0.006 : 0.001) + Math.pow(rf, 1.55) * (cupRad * 0.44) + crinkle;

          const lx = cpa * rLocal + sideX * latLocal;
          const lz = spa * rLocal + sideZ * latLocal;
          const px = hx + ux[0] * lx + uy[0] * liftY + uz[0] * lz;
          const py = hy + ux[1] * lx + uy[1] * liftY + uz[1] * lz;
          const pz = hz + ux[2] * lx + uy[2] * liftY + uz[2] * lz;
          const [pnx, pny, pnz] = normalize3(
            uy[0] - (ux[0] * cpa + uz[0] * spa) * 0.34,
            uy[1] + 0.38,
            uy[2] - (ux[2] * cpa + uz[2] * spa) * 0.34
          );

          // Intense fiery Field Poppy scarlet-vermilion (deep crimson-velvet inner base -> luminous scarlet-orange rim — 9351, 9353.jpg!)
          const darkBase = (row === 0 && Math.abs(col) <= 1) ? 0.22 : 0.0;
          const r = mix(0.92, 1.00, rf) * (1.0 - darkBase * 0.40);
          const g = mix(0.05, 0.14, rf) * (1.0 - darkBase * 0.65) + (hue * 0.03);
          const b = mix(0.02, 0.035, rf) * (1.0 - darkBase * 0.50);
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            2, (row === 2 ? 8 : 0), cupRad * mix(0.42, 0.48, rf), flex, pSeed, 0.85);
        }
      }
    }

    // 5. Companion Nodding Fuzzy Green Bud OR Upright Ribbed Pepper-Pot Seed Capsule (exact 9352, 9353.jpg!)
    if (hasPodOrBud) {
      const isSeedPod = rng() < 0.55;
      const ca = az + rRange(1.4, 4.8);
      const reach = rRange(0.08, 0.18) * hScale;
      const cH = stemH * rRange(0.76, 1.04);
      const sx = wx + Math.cos(ca) * reach;
      const sz = wz + Math.sin(ca) * reach;
      const cFlex = clamp((cH / 0.76) * 0.84, 0.38, 0.90);

      // Slender companion stem (12 segments)
      for (let k = 0; k < 12; k++) {
        const t = (k + 0.10) / 12;
        const px = mix(wx, sx, Math.pow(t, 1.35));
        const py = gy + 0.002 + t * cH;
        const pz = mix(wz, sz, Math.pow(t, 1.35));
        pushPt(px, py, pz, 0.16, 0.96, 0.16, 0.07 * sunMix, 0.28 * sunMix, 0.055 * sunMix,
          1, 7, 0.0075, Math.pow(t, 1.35) * cFlex, pSeed, hue);
      }

      const topY = gy + 0.002 + cH;
      if (isSeedPod) {
        // Upright Goblet-Shaped Poppy Seed Capsule ("Pepper-Pot") with Flat Rayed Crown (persists into Autumn! 9352, 9353.jpg)
        for (let m = 0; m < 8; m++) {
          const mt = m / 7;
          const ma = m * golden;
          const rPod = mix(0.005, 0.011, Math.sin(Math.pow(mt, 0.7) * Math.PI * 0.88));
          const isCrown = (m >= 6);
          pushPt(sx + Math.cos(ma) * rPod, topY + mt * 0.022, sz + Math.sin(ma) * rPod,
            Math.cos(ma) * 0.5, 0.85, Math.sin(ma) * 0.5,
            isCrown ? 0.24 : 0.16, isCrown ? 0.22 : 0.30, isCrown ? 0.10 : 0.12,
            3, 3, isCrown ? 0.011 : 0.0095, cFlex, pSeed, 0.85); // variant >= 0.70 -> persistent seed pod!
        }
      } else {
        // Nodding Fuzzy Oval Green Poppy Bud Hanging on a Hooked Neck (exact 9353.jpg!)
        const bx = sx + Math.cos(ca) * 0.024, bz = sz + Math.sin(ca) * 0.024;
        for (let m = 0; m < 7; m++) {
          const mt = m / 6;
          const ma = m * golden;
          const rBud = 0.0095 * Math.sin(mt * Math.PI);
          pushPt(bx + Math.cos(ma) * rBud, topY - mt * 0.026, bz + Math.sin(ma) * rBud,
            Math.cos(ma) * 0.5, 0.65, Math.sin(ma) * 0.5,
            0.16 * sunMix, 0.34 * sunMix, 0.10 * sunMix,
            3, 3, 0.010, cFlex, pSeed, 0.55); // variant 0.45..0.70 -> spring/summer nodding bud!
        }
      }
    }
  };

  // 2B. CORNFLOWER (Centaurea cyanus — 9354, 9355, 9356.jpg!)
  //     Slender silvery-sage branching stems (0.38–0.80 m) with narrow linear leaves, forking into 2–3 blooms:
  //       * Scaly olive-green & dark-purple urn-shaped involucre cup (9354, 9356.jpg!)
  //       * 9 flaring deeply jagged/toothed ELECTRIC COBALT-BLUE trumpet ray florets (9354, 9355, 9356.jpg!)
  //       * Royal violet-indigo tufted central florets with dark curving anthers!
  const emitCornflowerPlant = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    const pSeed = rng();
    const hue = rng();
    const mainH = rRange(0.38, 0.74) * hScale;
    const az0 = rng() * Math.PI * 2;
    const forkH = mainH * 0.48;
    const fx = wx + Math.cos(az0) * 0.04;
    const fz = wz + Math.sin(az0) * 0.04;

    // 1. Silvery-sage lower stem up to branching fork + narrow linear greyish-green stem leaves
    for (let k = 0; k < 12; k++) {
      const t = (k + 0.10) / 12;
      const px = mix(wx, fx, t);
      const py = gy + 0.002 + t * forkH;
      const pz = mix(wz, fz, t);
      const sh = mix(0.32, 1.08, t) * sunMix;
      pushPt(px, py, pz, 0.16, 0.96, 0.16,
        0.095 * sh, 0.295 * sh, 0.105 * sh, // Silvery-sage Centaurea stem!
        1, 7, mix(0.0115, 0.008, t), Math.pow(t * 0.48, 1.38) * 0.80, pSeed, hue);

      if (k === 4 || k === 8) {
        const la = az0 + (k === 4 ? 1.9 : -1.8);
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(px + Math.cos(la) * mt * 0.068, py + mt * 0.026, pz + Math.sin(la) * mt * 0.068,
            Math.cos(la) * 0.3, 0.92, Math.sin(la) * 0.3,
            0.090 * sh, 0.285 * sh, 0.100 * sh, 0, 12, 0.009, 0.32, pSeed, 0.42);
        }
      }
    }

    // 2. 2-to-3 Forked Upper Flowering Branches -> Electric Cobalt Star Heads!
    const nHeads = rng() < 0.58 ? 3 : 2;
    const golden = 2.39996323;
    for (let h = 0; h < nHeads; h++) {
      bloomCount++;
      const ha = az0 + h * 2.15 + rRange(-0.36, 0.36);
      const reach = rRange(0.055, 0.155) * hScale;
      const headH = forkH + rRange(0.16, 0.38) * hScale;
      const cx = fx + Math.cos(ha) * reach;
      const cy = gy + 0.002 + headH;
      const cz = fz + Math.sin(ha) * reach;
      const cFlex = clamp((headH / 0.80) * 0.86, 0.40, 0.92);

      // Slender silvery-sage upper pedicel (12 unbroken segments)
      for (let k = 1; k <= 12; k++) {
        const t = k / 12;
        const sh = mix(0.76, 1.12, t) * sunMix;
        pushPt(mix(fx, cx, t), gy + 0.002 + mix(forkH, headH, t), mix(fz, cz, t),
          0.16, 0.96, 0.16, 0.10 * sh, 0.31 * sh, 0.11 * sh,
          1, 7, 0.0075, mix(0.36, cFlex, t), pSeed, hue);
      }

      const { ux, uy, uz } = makeTiltBasis(Math.cos(ha) * 0.42, Math.sin(ha) * 0.42);
      const headRad = rRange(0.022, 0.032) * mix(0.88, 1.12, hScale);

      // 2A. Signature Scaly Olive-Green & Dark-Purple Urn-Shaped Involucre Cup Underneath (exact 9354, 9356.jpg!)
      for (let u = 0; u < 9; u++) {
        const uf = u / 8;
        const ua = u * golden;
        const rUrn = headRad * mix(0.24, 0.36, Math.sin(uf * Math.PI * 0.85));
        const ly = -headRad * mix(0.52, 0.04, uf);
        const lx = Math.cos(ua) * rUrn, lz = Math.sin(ua) * rUrn;
        const isPurpleBract = (u % 3 === 0);
        pushPt(cx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
          cy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
          cz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
          Math.cos(ua) * 0.65, 0.55, Math.sin(ua) * 0.65,
          isPurpleBract ? 0.24 : 0.14,
          isPurpleBract ? 0.14 : 0.28,
          isPurpleBract ? 0.28 : 0.12,
          5, 3, headRad * 0.30, cFlex, pSeed, 0.24); // variant < 0.45 -> scaly urn cup!
      }

      // 2B. Rich Royal Violet-Indigo Tufted Center & Curving Dark Anthers (exact 9354, 9355, 9356.jpg!)
      for (let d = 0; d < 12; d++) {
        const rf = Math.sqrt((d + 0.2) / 12);
        const da = d * golden;
        const lx = Math.cos(da) * headRad * 0.34 * rf;
        const lz = Math.sin(da) * headRad * 0.34 * rf;
        const ly = headRad * (0.14 + (1.0 - rf) * 0.22);
        const isAntherTip = (d % 3 === 0);
        pushPt(cx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
          cy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
          cz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
          uy[0], uy[1], uy[2],
          isAntherTip ? 0.24 : 0.36,
          isAntherTip ? 0.06 : 0.14,
          isAntherTip ? 0.62 : 0.94,
          5, isAntherTip ? 14 : 8, headRad * 0.28, cFlex, pSeed, 0.78); // variant >= 0.45 -> royal violet heart!
      }

      // 2C. 9 Flaring Deeply Jagged/Toothed Electric Cobalt-Blue Trumpet Ray Florets (exact 9354, 9355, 9356.jpg!)
      const nRays = 9;
      const rRot0 = rng() * Math.PI * 2;
      for (let rIdx = 0; rIdx < nRays; rIdx++) {
        const ra = rRot0 + (rIdx / nRays) * Math.PI * 2 + rRange(-0.09, 0.09);
        const cra = Math.cos(ra), sra = Math.sin(ra);
        const sideX = -sra, sideZ = cra;
        const rLen = headRad * rRange(0.90, 1.14);
        // Each trumpet ray flares into a 3-toothed star tip (base tube + mid flare + left/center/right jagged teeth!)
        const rayPts: Array<[number, number, number, number]> = [
          [0.44,  0.00, 0.14, 0.34],
          [0.74,  0.00, 0.26, 0.38],
          [0.98, -0.22, 0.34, 0.30],
          [1.06,  0.00, 0.36, 0.32],
          [0.98,  0.22, 0.34, 0.30],
        ];
        for (let m = 0; m < rayPts.length; m++) {
          const [radF, latF, liftF, sc] = rayPts[m];
          const lx = cra * (rLen * radF) + sideX * (rLen * latF);
          const lz = sra * (rLen * radF) + sideZ * (rLen * latF);
          const ly = headRad * liftF;
          const px = cx + ux[0] * lx + uy[0] * ly + uz[0] * lz;
          const py = cy + ux[1] * lx + uy[1] * ly + uz[1] * lz;
          const pz = cz + ux[2] * lx + uy[2] * ly + uz[2] * lz;
          const [pnx, pny, pnz] = normalize3(
            uy[0] + (ux[0] * cra + uz[0] * sra) * 0.28,
            uy[1] + 0.35,
            uy[2] + (ux[2] * cra + uz[2] * sra) * 0.28
          );
          // Vivid electric Cornflower cobalt-ultramarine blue (deep cobalt base -> luminous cornflower tips — 9354-9356.jpg!)
          const r = mix(0.06, 0.16, radF) * (0.90 + hue * 0.18);
          const g = mix(0.18, 0.36, radF);
          const b = mix(0.96, 1.00, radF);
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            4, (m >= 2 ? 15 : 8), headRad * sc, cFlex, pSeed, 0.85);
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT DRY CONVEX-HILLTOP ACCENT FORMS!
  // ===========================================================================
  const buildSunlitCrestPatch = (cx: number, cz: number, rad: number) => {
    // Classic sun-warmed hilltop crest weaving vivid crimson Field Poppies & deep cobalt Cornflowers (9357, 9358, 9360.jpg!)
    emitDryLimestoneStone(cx - 0.82, 0.0, cz + 0.62, 0.28, 0.11, 0.22, 0.35, 1600);
    emitSunWarmedGrassMatrix(cx, cz, rad, 13600, 0.46);
    const golden = 2.39996323;

    // Scattered vivid crimson Field Poppies (with nodding buds & pepper-pot pods)
    const nPoppies = Math.round(98 * dens);
    for (let i = 0; i < nPoppies; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppies);
      const a = i * golden + (rng() - 0.5) * 0.70;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const drift = fbm3(wx * 1.05 + 1.4, 0.2, wz * 1.05 - 1.8);
      if (drift < 0.34 && rng() < 0.65) continue;
      emitFieldPoppy(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.16, ef), rRange(0.78, 1.0), rng() < 0.52);
    }

    // Scattered electric cobalt Cornflower clusters
    const nCorn = Math.round(78 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + 2.2 + (rng() - 0.5) * 0.70;
      const wx = cx + Math.cos(a) * rad * rf * 1.06;
      const wz = cz + Math.sin(a) * rad * rf * 1.06;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitCornflowerPlant(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.16, ef), rRange(0.78, 1.0));
    }
  };

  const buildFieldPoppyPatch = (cx: number, cz: number, rad: number) => {
    // Sweeping crimson Field Poppy crest with nodding buds & upright pepper-pot capsules (9351, 9352, 9353.jpg!)
    emitSunWarmedGrassMatrix(cx, cz, rad, 13800, 0.56);
    const golden = 2.39996323;

    const nPoppies = Math.round(175 * dens);
    for (let i = 0; i < nPoppies; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppies);
      const a = i * golden + (rng() - 0.5) * 0.68;
      const wx = cx + Math.cos(a) * rad * rf * 1.06;
      const wz = cz + Math.sin(a) * rad * rf * 1.06;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitFieldPoppy(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.72, 1.18, ef), rRange(0.78, 1.0), rng() < 0.58);
    }
  };

  const buildCornflowerPatch = (cx: number, cz: number, rad: number) => {
    // Deep electric cobalt Cornflower hilltop drift on silvery branching stalks (9354, 9355, 9356, 9358.jpg!)
    emitSunWarmedGrassMatrix(cx, cz, rad, 13400, 0.34);
    const golden = 2.39996323;

    const nCorn = Math.round(142 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + (rng() - 0.5) * 0.68;
      const wx = cx + Math.cos(a) * rad * rf * 1.06;
      const wz = cz + Math.sin(a) * rad * rf * 1.06;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitCornflowerPlant(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.72, 1.18, ef), rRange(0.78, 1.0));
    }
  };

  const buildGoldenWheatCrestPatch = (cx: number, cz: number, rad: number) => {
    // Sun-baked high-summer golden wheat-grass crest accented with scattered crimson Poppies & cobalt Cornflowers (9357, 9360.jpg!)
    emitDryLimestoneStone(cx + 0.72, 0.0, cz + 0.58, 0.24, 0.09, 0.19, -0.45, 1400);
    emitSunWarmedGrassMatrix(cx, cz, rad, 15200, 0.78);
    const golden = 2.39996323;

    const nPoppies = Math.round(74 * dens);
    for (let i = 0; i < nPoppies; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppies);
      const a = i * golden + (rng() - 0.5) * 0.72;
      const wx = cx + Math.cos(a) * rad * rf * 1.06;
      const wz = cz + Math.sin(a) * rad * rf * 1.06;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitFieldPoppy(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.16, ef), rRange(0.80, 1.0), rng() < 0.64);
    }

    const nCorn = Math.round(52 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + 2.6 + (rng() - 0.5) * 0.72;
      const wx = cx + Math.cos(a) * rad * rf * 1.06;
      const wz = cz + Math.sin(a) * rad * rf * 1.06;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      emitCornflowerPlant(wx, convexY(wx, wz, cx, cz, rad), wz, mix(0.74, 1.14, ef), rRange(0.80, 1.0));
    }
  };

  let centerX = 0, centerY = 0.38, centerZ = 0, radius = 1.76;
  let macroTarget: [number, number, number] = [0.20, 0.48, 0.18];

  if (view === 'crest') {
    buildSunlitCrestPatch(0, 0, 1.66);
    centerX = 0; centerY = 0.38; centerZ = 0; radius = 1.78;
    macroTarget = [0.18, 0.48, 0.18];
  } else if (view === 'poppy') {
    buildFieldPoppyPatch(0, 0, 1.62);
    centerX = 0; centerY = 0.40; centerZ = 0; radius = 1.74;
    macroTarget = [0.16, 0.52, 0.16];
  } else if (view === 'cornflower') {
    buildCornflowerPatch(0, 0, 1.60);
    centerX = 0; centerY = 0.40; centerZ = 0; radius = 1.72;
    macroTarget = [0.16, 0.50, 0.18];
  } else if (view === 'wheat') {
    buildGoldenWheatCrestPatch(0, 0, 1.66);
    centerX = 0; centerY = 0.38; centerZ = 0; radius = 1.78;
    macroTarget = [0.20, 0.48, 0.16];
  } else {
    buildSunlitCrestPatch(    -2.18,  1.84, 1.50);
    buildFieldPoppyPatch(      2.18,  1.84, 1.46);
    buildCornflowerPatch(     -2.18, -1.84, 1.46);
    buildGoldenWheatCrestPatch(2.18, -1.84, 1.48);
    centerX = 0; centerY = 0.38; centerZ = 0; radius = 3.95;
    macroTarget = [-1.92, 0.48, 2.00];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / DRY_CREST_STRIDE,
    bloomCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Hilltop Sky, Sun-Warmed Ground & Pure 3D ASCII Dry Crest Accents!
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
    sky = mix(uHorizonCol, vec3(0.14, 0.16, 0.06), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  // Sun-warmed dry upland hilltop turf & pale ochre chalk-loam soil
  vec3 dryTurf   = mix(vec3(0.085, 0.21, 0.042), vec3(0.22, 0.32, 0.068), n1 * 0.6 + grit * 0.4);
  vec3 warmChalk = mix(vec3(0.14, 0.115, 0.062), vec3(0.24, 0.195, 0.105), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(dryTurf, warmChalk, smoothstep(0.46, 0.84, n2) * 0.34);

  float harvest = smoothstep(0.56, 0.78, uSeason) * (1.0 - smoothstep(0.90, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.26, 0.21, 0.07), vec3(0.42, 0.32, 0.10), n2), harvest * 0.65);
  col = mix(col, vec3(0.16, 0.15, 0.09), win * 0.52);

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

// --- 100% Pure 3D ASCII Dry Crest Accents Shader (Backlit Scarlet Poppy Glow + Electric Cobalt Cornflowers!) ---
const PURE_DRY_CREST_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..5), y=glyphId, z=size, w=flex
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

  // --- 1. UNIFIED DRY-CREST WILDFLOWER PHENOLOGY ---
  float spr = smoothstep(0.05, 0.20, uSeason) * (1.0 - smoothstep(0.32, 0.46, uSeason));
  float harvest = smoothstep(0.56 + pSeed * 0.06, 0.76 + pSeed * 0.06, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  // Unified seasonal height curve across stems, buds, capsules & blooms (ZERO detached blooms!)
  float springGrow = mix(0.62, 1.0, smoothstep(0.04, 0.24, uSeason));
  float winterMat  = 1.0 - win * 0.32;
  if (kind > 0.5) {
    pos.y *= springGrow * winterMat;
  }

  if (kind > 1.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind < 2.5) {
      // kind=2: Field Poppy papery crimson petals (open Late Spring -> Mid Summer 0.24..0.74!)
      float open = smoothstep(0.24 + pSeed * 0.05, 0.33 + pSeed * 0.05, uSeason);
      float shed = 1.0 - smoothstep(0.62 + pSeed * 0.07, 0.74 + pSeed * 0.05, uSeason);
      sizeScale = open * shed;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 3.5) {
      // kind=3: Poppy center (<0.45), nodding spring buds (0.45..0.70) & persistent pepper-pot seed pods (>=0.70)!
      if (variant < 0.45) {
        float open = smoothstep(0.24 + pSeed * 0.05, 0.33 + pSeed * 0.05, uSeason);
        float shed = 1.0 - smoothstep(0.66 + pSeed * 0.06, 0.78 + pSeed * 0.05, uSeason);
        sizeScale = open * shed;
      } else if (variant < 0.70) {
        // Nodding green buds appear in Spring & Early Summer before opening
        float open = smoothstep(0.14 + pSeed * 0.05, 0.22 + pSeed * 0.05, uSeason);
        float fade = 1.0 - smoothstep(0.56 + pSeed * 0.06, 0.68 + pSeed * 0.05, uSeason);
        sizeScale = open * fade;
      } else {
        // Upright pepper-pot seed capsules form Mid-Summer & persist as dried tan seed-rattles into Autumn/Winter!
        float form = smoothstep(0.38 + pSeed * 0.06, 0.48 + pSeed * 0.06, uSeason);
        float hold = 1.0 - smoothstep(0.88 + pSeed * 0.04, 0.97, uSeason) * 0.55;
        sizeScale = form * hold;
        albedo = mix(albedo, vec3(0.46, 0.36, 0.20), harvest * 0.85);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind < 4.5) {
      // kind=4: Cornflower electric cobalt-blue jagged trumpet rays (Late Spring -> Late Summer 0.22..0.80!)
      float open = smoothstep(0.22 + pSeed * 0.05, 0.31 + pSeed * 0.05, uSeason);
      float fade = 1.0 - smoothstep(0.68 + pSeed * 0.06, 0.80 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=5: Cornflower scaly urn cup (<0.45) & royal-violet tufted heart (>=0.45)
      if (variant < 0.45) {
        float open = smoothstep(0.16 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason);
        float hold = 1.0 - smoothstep(0.82 + pSeed * 0.05, 0.94, uSeason) * 0.65;
        sizeScale = open * hold;
        albedo = mix(albedo, vec3(0.42, 0.34, 0.18), harvest * 0.80);
      } else {
        float open = smoothstep(0.22 + pSeed * 0.05, 0.31 + pSeed * 0.05, uSeason);
        float fade = 1.0 - smoothstep(0.68 + pSeed * 0.06, 0.80 + pSeed * 0.05, uSeason);
        sizeScale = open * fade;
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (isRock < 0.5) {
    albedo = mix(albedo, vec3(0.14, 0.42, 0.06), spr * 0.20);
    // Sun-warmed crest grasses bleach to rich golden harvest wheat in Mid/Late Summer!
    albedo = mix(albedo, vec3(0.58, 0.46, 0.14), harvest * 0.68 * (0.40 + 0.60 * flex));
    albedo = mix(albedo, vec3(0.32, 0.27, 0.14), win * 0.66);
  }

  // --- 2. LIVELY HILLTOP CREST WIND FLUTTER ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.75 + pos.z * 0.80;
    float wave = sin(waveCoord - uTime * (1.85 + uWind * 3.4)) * 0.68
               + sin(waveCoord * 1.9 - uTime * (3.2 + uWind * 4.4) + pos.z * 1.5) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.016 + uWind * 0.18) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.25, bend * bend * 0.85);
  }

  albedo *= mix(1.0, (isRock > 0.5 ? 0.72 : 0.84), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. FIERY BACKLIT PAPERY POPPY GLOW & DEEP ELECTRIC COBALT SHADING ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isGreen = (kind < 1.5 && isRock < 0.5) ? 1.0 : 0.0;
  float isPoppyPetal = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isBloom = (isPoppyPetal > 0.5 || (kind > 3.5 && kind < 4.5) || (kind > 4.5 && variant >= 0.45)) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 1.9) * max(L.y + 0.25, 0.0);
  // Papery scarlet poppy petals glow like stained glass when backlit by sun (exact 9353.jpg!)
  float sssBoost  = isPoppyPetal * 1.65 + (isBloom - isPoppyPetal) * 0.95 + isGreen * 0.72;
  float sss = sssBoost * (backLight * (0.28 + 0.32 * flex) + rimGlow * (0.14 + isPoppyPetal * 0.16)) * max(L.y + 0.26, 0.0);

  vec3 foliHemi  = mix(vec3(0.012, 0.028, 0.008), uSkyCol * 0.34 + vec3(0.04, 0.075, 0.02), N.y * 0.5 + 0.5) * 0.38;
  // Tight low ambient on blooms preserves deep fiery crimson & deep electric cobalt (never washed-out pastel!)
  vec3 bloomHemi = mix(vec3(0.10, 0.08, 0.10), uSkyCol * 0.36 + vec3(0.12, 0.10, 0.12), N.y * 0.5 + 0.5) * 0.46;
  vec3 rockHemi  = mix(vec3(0.05, 0.048, 0.04), uSkyCol * 0.38 + vec3(0.07, 0.068, 0.055), N.y * 0.5 + 0.5) * 0.50;
  vec3 hemi = mix(mix(foliHemi, bloomHemi, isBloom), rockHemi, isRock);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.15, ndl * 0.78 + wrapNdl * 0.26, isBloom);
  vec3 sssTint = mix(vec3(0.45, 0.62, 0.12), mix(vec3(0.45, 0.62, 1.00), vec3(1.00, 0.24, 0.04), isPoppyPetal), isBloom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.82));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (isRock > 0.5) ? 11.5 : ((kind < 1.5) ? 11.5 : ((isPoppyPetal > 0.5) ? 13.5 : 12.0));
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

const PURE_DRY_CREST_FS = `#version 300 es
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
        if (dot(c, c) > 0.42) discard;
        outColor = vec4(mix(vColor * 0.74, min(vColor * 1.10 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
      } else {
        if (dot(c, c) > 0.28 && ink < 0.30) discard;
        outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink)), 1.0);
      }
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.095 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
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
    // Warm sunlit hilltop dust & drifting crimson poppy petal flecks!
    float t = fract(ph + uTime * 0.08);
    p.y = 0.30 + sin(uTime * 1.2 + ph * 18.0) * 0.28 + t * 1.35;
    p.x += sin(uTime * 1.4 + ph * 22.0) * 0.55 + t * (1.0 + uWind * 2.5);
    p.z += cos(uTime * 1.1 + ph * 16.0) * 0.45;
    bool isPetal = fract(ph * 17.3) < 0.28;
    vColor = isPetal ? vec3(0.98, 0.16, 0.06) : vec3(0.99, 0.94, 0.74);
    vGlyphId = isPetal ? 14.0 : 11.0;
    gl_PointSize = clamp(((isPetal ? 0.048 : 0.032) * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.0, isPetal ? 5.8 : 3.8);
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
  outColor = vec4(vColor, 0.92);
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

export class DryCrestAccentsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: DryCrestLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private crestProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private crestVao: WebGLVertexArrayObject;
  private crestVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedDryCrestCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.25;
  private orbitDist = 3.1;
  private orbitTarget: [number, number, number] = [0, 0.38, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: DryCrestLabState = {
    seed: 20261216,
    view: 'crest',
    seasonPhase: 0.46, // Peak June Hilltop: vivid scarlet Field Poppies, nodding buds, pepper-pot capsules & deep electric cobalt Cornflowers!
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: DryCrestLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Dry Crest Accents Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.crestProg = compileProgram(gl, PURE_DRY_CREST_VS, PURE_DRY_CREST_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.crestVao = mkVao();
    this.crestVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateDryCrestAccents(this.state.seed, this.state.view);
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
    const rng = createRng(99829);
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
    const strideBytes = DRY_CREST_STRIDE * 4;
    gl.bindVertexArray(this.crestVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.crestVbo);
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

  public regenerate(newSeed?: number, newView?: DryCrestView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateDryCrestAccents(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: DryCrestView): void {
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

  public setWeather(w: DryCrestWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: DryCrestTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: DryCrestAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: DryCrestCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.25;
      this.orbitDist = r * 1.76;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 0.80;
    } else if (preset === 'ridge') {
      // Low sun-warmed hilltop ridge view backlit against the blue sky (9353, 9358.jpg!)
      this.orbitTarget = [cx, cy + 0.05, cz];
      this.orbitYaw = 0.92;
      this.orbitPitch = 0.08;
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
    let sunCol: [number, number, number] = [1.62, 1.55, 1.36];
    let skyCol: [number, number, number] = [0.42, 0.70, 1.10];
    let zenithCol: [number, number, number] = [0.14, 0.44, 0.92];
    let horizonCol: [number, number, number] = [0.66, 0.83, 0.97];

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
      this.state.weather === 'breeze' ? 0.46 :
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

    // 2. Sun-Warmed Hilltop Ground Disc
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

    // 3. 100% Pure 3D ASCII Dry Crest Accents Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.crestProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.crestProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.crestProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.crestProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.crestProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.crestProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.crestProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.crestProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.crestVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Drifting Crimson Poppy Petals & Golden Pollen OR Rain / Snow
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.foliageOnly && this.state.seasonPhase > 0.28 && this.state.seasonPhase < 0.74) pMode = 1.0;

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
      gl.drawArrays(gl.POINTS, 0, pMode < 1.5 ? 95 : this.partCount);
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
