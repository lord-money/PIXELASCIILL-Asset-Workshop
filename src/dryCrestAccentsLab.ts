// PIXELASCIILL Asset Workshop — 4. Wildflowers, Forbs & Broadleaf Meadow Herbs — 3. Dry Crest Accents
// Field Poppy (Papaver rhoeas — vivid crimson papery cups, black stamen rings, gold-star capsules & nodding buds)
// & Cornflower (Centaurea cyanus — deep electric cobalt toothed starry crowns, indigo centers & scaly calyx cups)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Hilltop Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stones/rosettes/grasses/stems/buds/pods/calyxes/petals:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 14-to-20 segment dry hilltop grass blades & wildflower stems,
//     unified seasonal height scaling (ZERO detached floating blooms!), low-wash jewel-toned shader
//     preserving blazing crimson-scarlet & electric cobalt-blue, and translucent stained-glass backlit poppy glow!
//   - Two Iconic Sun-Warmed Convex Hilltop Wildflower Species + Dry Golden Hilltop Grass Context (photos 9351-9360.jpg):
//       * Field Poppy (Papaver rhoeas): Hairy slender stems (0.36–0.76 m) with finely lobed basal foliage,
//         huge overlapping crinkled 4-petal scarlet-crimson tissue-silk cups (9351, 9352, 9353.jpg) centered on
//         a dense jet-black/charcoal-violet stamen ring & pale chartreuse-gold star stigmatic disc, accompanied by
//         shepherd's-crook nodding hairy green buds & upright urn-shaped pepper-pot seed capsules!
//       * Cornflower (Centaurea cyanus): Slender branching silvery-sage downy stems (0.38–0.78 m) with narrow
//         linear leaves & sculpted dark green-purple fringed scaly involucre calyx cups (9356.jpg) erupting
//         into 9 deeply toothed electric cobalt-blue trumpet ray florets around a dark violet-indigo stamen crown (9354, 9355.jpg)!
//       * Dry Sun-Warmed Hilltop Grasses & Wild Golden Ears: Olive-green to warm straw-wheat arching blades
//         and delicate nodding golden wild-barley/brome stalks anchoring the hilltop crest (9352, 9357, 9360.jpg).
//   - 4 Distinct Dry Hilltop Crest Forms (+ Cleanly Spaced All 4 Crests Showcase):
//       1. Hilltop Crest (Default): Sun-warmed convex hilltop drift weaving scattered crimson Field Poppies,
//          deep cobalt Cornflowers, dry golden hilltop grasses & sun-bleached chalky stones (9357, 9359.jpg).
//       2. Poppy Field: Radiant scarlet-crimson Field Poppy stand with papery cups, nodding buds, upright urn
//          seed pods & fallen crimson petals through warm golden-straw dry grass (9351, 9352, 9353.jpg).
//       3. Cornflower Crest: Electric cobalt-blue Cornflower drift with jagged starry crowns, scaly fringed
//          calyxes & silvery-sage stems over dry upland grass (9354, 9355, 9356, 9358.jpg).
//       4. Crimson & Cobalt: High-contrast dry ridge tapestry uniting dense crimson Poppies & cobalt Cornflowers
//          in sweeping golden hilltop swells (9359, 9360.jpg).

export type DryCrestView = 'all' | 'crest' | 'poppy' | 'cornflower' | 'tapestry';
export type DryCrestWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DryCrestTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DryCrestCamPreset = 'hero' | 'macro' | 'eye' | 'top';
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
//                          0 = sun-warmed dry chalky hilltop stones (variant >= 0.72) & finely lobed basal rosettes (< 0.72)
//                          1 = unbroken 14-seg dry olive/straw hilltop grass, 18-20 seg stems, Poppy nodding buds & urn pods, Cornflower scaly calyxes
//                          2 = Field Poppy crinkled 4-petal scarlet-crimson papery tissue-silk cups (translucent backlit glow!)
//                          3 = Field Poppy jet-black/charcoal stamen ring (variant < 0.50) & pale chartreuse-gold star disc (>= 0.50)
//                          4 = Cornflower electric cobalt-blue toothed ray florets (variant >= 0.45) & dark violet-indigo stamen crown (< 0.45)
//                          5 = Sun-warmed dry golden wild-barley / brome seed-ears arching through the dry hilltop crest
//                          6 = Wind-fallen vivid crimson Poppy petals resting naturally on the dry hilltop turf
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

  // Plush crisp detail solo (~125k-148k pts), smooth mobile 60 FPS in All 4 Crests (~135k pts)
  const dens = view === 'all' ? 0.26 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // Multi-lobed organic windswept hilltop drift mask with feathered perimeter
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.22 * Math.sin(ang * 2.0 + cx * 0.7) + 0.15 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.90 + 3.1, 0.2, wz * 0.90 - 2.7) - 0.5) * 0.48 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.30) / 0.74), 0, 1);
  };

  // Gentle sun-warmed convex hilltop micro-crown rise!
  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const dist = Math.hypot(wx - cx, wz - cz);
    const convexDome = Math.max(0, 1.0 - Math.pow(dist / (rad * 1.15), 2.0)) * 0.055;
    const h = Math.max(0, fbm3(wx * 1.10 + 2.1, 0.3, wz * 1.10 - 1.7) - 0.32) * 0.022;
    return (convexDome + h) * ef;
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
  // 1. SUN-WARMED CHALKY HILLTOP STONES & DRY OLIVE-TO-STRAW HILLTOP GRASSES
  // ===========================================================================
  const emitDryLimestoneStone = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.18, -0.22, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.34;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.4, cy + sy * 2.8, cz + sz * 2.4);
      const n2 = fbm3(cx + sx * 5.6 + 4.1, cy + sy * 6.0, cz + sz * 5.6 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.70) : sy * 0.35;
      const facet = 0.86 + 0.24 * n1 + 0.07 * (n2 - 0.5);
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

      // Sun-baked pale warm chalk/limestone crest stones with subtle golden dry lichen
      const lichen = ny > 0.54 && n1 > 0.58;
      const grain = 0.88 + rng() * 0.20;
      const stone = mix(0.28, 0.54, n2 * 0.60 + n1 * 0.40);
      const r = (lichen ? 0.38 : stone * 1.04) * grain;
      const g = (lichen ? 0.36 : stone * 1.00) * grain;
      const b = (lichen ? 0.16 : stone * 0.90) * grain;
      pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, lichen ? 3 : 2, rRange(0.015, 0.022), 0.0, rng(), 0.84);
    }
  };

  // Dry sun-warmed upland grass (warm olive-sage & sunlit golden-straw blades + arching wild cereal ears — 9352, 9357, 9360.jpg!)
  const emitDryHilltopGrassMatrix = (cx: number, cz: number, rad: number, bladeBudget: number, goldenRatio: number) => {
    const nBlades = Math.round(bladeBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nBlades; i++) {
      const rf = Math.sqrt((i + rng()) / nBlades);
      const a = i * golden + (rng() - 0.5) * 0.64;
      const wx = cx + Math.cos(a) * rad * rf * 1.22;
      const wz = cz + Math.sin(a) * rad * rf * 1.22;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.02 || rng() > ef * 1.30) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const swell = fbm3(wx * 1.25, 0.3, wz * 1.25);
      const az = rng() * Math.PI * 2;
      const dirX = Math.cos(az) * 0.56 + 0.44;
      const dirZ = Math.sin(az) * 0.56 + 0.14;
      const dl = Math.hypot(dirX, dirZ) || 1;
      const lx = dirX / dl, lz = dirZ / dl;
      const bH = rRange(0.16, 0.44) * mix(0.32, 1.08, Math.pow(ef, 0.72)) * mix(0.84, 1.16, swell);
      const arch = bH * rRange(0.62, 1.28);
      const hue = rng();
      const pSeed = rng();
      const isSunStraw = rng() < goldenRatio;
      const segs = 14;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const px = wx + lx * (Math.pow(t, 1.48) * arch);
        const py = gy + 0.002 + Math.sin(t * Math.PI * 0.62) * bH;
        const pz = wz + lz * (Math.pow(t, 1.48) * arch);
        const [nx, ny, nz] = normalize3(lx * (0.20 + 0.30 * t), mix(0.76, 0.98, t), lz * (0.20 + 0.30 * t));
        const sh = clamp(mix(0.24, 1.16, Math.pow(t, 0.74)) * mix(0.76, 1.08, swell), 0.12, 1.24);

        let r: number, g: number, b: number;
        if (isSunStraw) {
          // Sun-cured golden-straw & pale wheat dry hilltop grass (9352, 9357, 9360.jpg!)
          r = mix(0.14, 0.56, t) * (0.88 + hue * 0.22) * sh;
          g = mix(0.16, 0.48, t) * (0.88 + hue * 0.22) * sh;
          b = mix(0.03, 0.14, t) * sh;
        } else {
          // Dry sage-olive / warm upland meadow green
          r = mix(0.028, 0.235, t) * (0.86 + hue * 0.24) * sh;
          g = mix(0.088, 0.415, t) * (0.88 + hue * 0.22) * sh;
          b = mix(0.016, 0.072, t) * sh;
        }
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.0135, 0.0062, t), Math.pow(t, 1.38) * 0.72, pSeed, isSunStraw ? 0.78 : 0.32);
      }
    }

    // Delicate Arching Sun-Warmed Wild Golden Cereal / Brome Seed-Ears (exact 9352, 9353, 9357, 9360.jpg!)
    const nEars = Math.round((bladeBudget / 95) * dens);
    for (let e = 0; e < nEars; e++) {
      const rf = Math.sqrt((e + rng()) / Math.max(1, nEars));
      const a = e * golden + 1.3 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const az = rng() * Math.PI * 2;
      const lx = Math.cos(az) * 0.35 + 0.65, lz = Math.sin(az) * 0.35 + 0.18;
      const ll = Math.hypot(lx, lz) || 1;
      const dx = lx / ll, dz = lz / ll;
      const stalkH = rRange(0.42, 0.72) * mix(0.72, 1.12, ef);
      const bow = stalkH * rRange(0.28, 0.56);
      const pSeed = rng();
      const hue = rng();

      let hx = wx, hy = gy, hz = wz;
      for (let k = 0; k < 16; k++) {
        const t = (k + 0.10) / 16;
        hx = wx + dx * (Math.pow(t, 1.48) * bow);
        hy = gy + 0.002 + Math.sin(t * Math.PI * 0.64) * stalkH;
        hz = wz + dz * (Math.pow(t, 1.48) * bow);
        pushPt(hx, hy, hz, dx * 0.25, 0.94, dz * 0.25,
          mix(0.14, 0.48, t), mix(0.24, 0.42, t), mix(0.05, 0.12, t),
          1, 7, mix(0.010, 0.0065, t), Math.pow(t, 1.38) * 0.85, pSeed, 0.75);
      }
      // Slender golden awned wild-wheat / brome ear nodding smoothly off the tip!
      const earLen = rRange(0.085, 0.135);
      for (let m = 0; m < 14; m++) {
        const mt = m / 13;
        const ex = hx + dx * (mt * earLen);
        const ey = hy + Math.sin(mt * Math.PI * 0.7) * 0.018 - mt * mt * 0.045;
        const ez = hz + dz * (mt * earLen);
        pushPt(ex, ey, ez, dx * 0.3, 0.92, dz * 0.3,
          mix(0.68, 0.88, hue), mix(0.56, 0.74, hue), mix(0.20, 0.34, hue),
          5, (m % 2 === 0 ? 15 : 10), mix(0.0105, 0.0068, mt), 0.90, pSeed, hue);
      }
    }
  };

  // Finely divided pinnate Poppy / Cornflower basal rosette
  const emitDryHerbRosette = (wx: number, gy: number, wz: number, isSilverySage: boolean, hScale: number) => {
    const pSeed = rng();
    const baseAz = rng() * Math.PI * 2;
    const nLeaves = isSilverySage ? 5 : 6;
    for (let l = 0; l < nLeaves; l++) {
      const a = baseAz + (l / nLeaves) * Math.PI * 2 + rRange(-0.25, 0.25);
      const ca = Math.cos(a), sa = Math.sin(a);
      const len = rRange(0.075, 0.135) * hScale;
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        const sh = mix(0.50, 1.05, t);
        pushPt(wx + ca * (t * len), gy + 0.010 + Math.sin(t * Math.PI * 0.76) * 0.045, wz + sa * (t * len),
          ca * 0.25, 0.94, sa * 0.25,
          (isSilverySage ? 0.12 : 0.045) * sh,
          (isSilverySage ? 0.30 : 0.27) * sh,
          (isSilverySage ? 0.14 : 0.038) * sh,
          0, (k === 4 ? 14 : 8), mix(0.013, 0.018, Math.sin(t * Math.PI * 0.85)), t * 0.18, pSeed, isSilverySage ? 0.55 : 0.35);
      }
    }
  };

  // ===========================================================================
  // 2. TWO ICONIC DRY CREST WILDFLOWER SPECIES (ULTRA-HYPER-REALISTIC SCULPTING!)
  // ===========================================================================

  // 2A. FIELD POPPY (Papaver rhoeas — 9351, 9352, 9353, 9357, 9359.jpg!)
  //     Slender hairy curved 20-segment stem (0.36–0.78 m) in 3 organic life stages:
  //       * Open Bloom (72%): Four huge overlapping crinkled scarlet-crimson papery tissue-silk petals
  //         cupped around a dense jet-black/charcoal-violet stamen ring & pale chartreuse-gold star disc!
  //       * Nodding Hairy Bud (15%): Graceful shepherd's-crook bent stem dangling a fuzzy green ovoid bud
  //         (some cracking open with a tiny flash of crimson — exact 9353.jpg!).
  //       * Upright Urn Seed Capsule (13%): Smooth olive-green pepper-pot urn with flat scalloped dark lid (9352, 9353.jpg!).
  const emitFieldPoppy = (wx: number, gy: number, wz: number, hScale: number, sunMix: number, forceOpen = false) => {
    bloomCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stageRoll = forceOpen ? 0.10 : rng();
    const isOpen = stageRoll < 0.72;
    const isBud  = !isOpen && stageRoll < 0.87;
    // else upright urn seed capsule!

    const stemH = (isOpen ? rRange(0.38, 0.76) : rRange(0.32, 0.64)) * hScale;
    const leanX = Math.cos(az) * rRange(0.04, 0.16) + 0.04;
    const leanZ = Math.sin(az) * rRange(0.04, 0.16) + 0.02;
    const segs = 20;

    let hx = wx, hy = gy, hz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      let px = wx + leanX * Math.pow(t, 1.45);
      let py = gy + 0.002 + t * stemH;
      let pz = wz + leanZ * Math.pow(t, 1.45);
      // Signature nodding shepherd's-crook hook on unopened Field Poppy buds (exact 9353.jpg!)
      if (isBud && t > 0.76) {
        const ht = (t - 0.76) / 0.24;
        px += Math.cos(az) * ht * 0.045;
        pz += Math.sin(az) * ht * 0.045;
        py -= Math.pow(ht, 1.8) * 0.048;
      }
      const sh = mix(0.30, 1.10, t) * sunMix;
      // Pale hairy sage-olive Poppy stem
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        mix(0.055, 0.165, t) * sh, mix(0.155, 0.375, t) * sh, mix(0.032, 0.088, t) * sh,
        1, 7, mix(0.0125, 0.0080, t), Math.pow(t, 1.40) * 0.86, pSeed, 0.35);
      hx = px; hy = py; hz = pz;

      // Pinnately lobed poppy stem leaf along lower third
      if (k === 5) {
        const la = az + 1.85;
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(px + Math.cos(la) * mt * 0.068, py + mt * 0.018, pz + Math.sin(la) * mt * 0.068,
            Math.cos(la) * 0.3, 0.92, Math.sin(la) * 0.3,
            0.065 * sh, 0.28 * sh, 0.048 * sh, 0, 8, 0.015, Math.pow(t, 1.40) * 0.78, pSeed, 0.38);
        }
      }
    }

    const flex = clamp((stemH / 0.78) * 0.88, 0.42, 0.92);
    const golden = 2.39996323;

    if (isBud) {
      // Hairy grey-green ovoid nodding Poppy bud (some splitting with a crimson flash! — 9353.jpg)
      const cracking = rng() < 0.32;
      const budLen = 0.026 * hScale;
      const budRad = 0.011 * hScale;
      for (let i = 0; i < 10; i++) {
        const yv = 1.0 - ((i + 0.5) / 10) * 2.0;
        const rXZ = Math.sqrt(Math.max(0, 1.0 - yv * yv)) * budRad;
        const a = i * golden;
        const isCrimsonPeek = cracking && yv < -0.25 && (i % 2 === 0);
        pushPt(hx + Math.cos(a) * rXZ, hy - budLen * 0.55 + yv * budLen * 0.55, hz + Math.sin(a) * rXZ,
          Math.cos(a) * 0.7, yv * 0.6, Math.sin(a) * 0.7,
          isCrimsonPeek ? 0.94 : 0.24,
          isCrimsonPeek ? 0.08 : 0.36,
          isCrimsonPeek ? 0.03 : 0.14,
          1, 3, budRad * 1.05, flex, pSeed, 0.35);
      }
      return;
    }

    if (!isOpen) {
      // Upright Urn-Shaped Olive-Green Pepper-Pot Poppy Seed Capsule with Dark Scalloped Lid (9352, 9353.jpg!)
      const podH = 0.024 * hScale;
      const podRad = 0.0105 * hScale;
      for (let i = 0; i < 12; i++) {
        const tf = i / 11;
        const a = i * golden;
        const urn = mix(0.55, 1.05, Math.sin(Math.pow(tf, 0.75) * Math.PI * 0.88));
        const isLid = tf > 0.82;
        pushPt(hx + Math.cos(a) * podRad * urn, hy + tf * podH, hz + Math.sin(a) * podRad * urn,
          Math.cos(a) * 0.6, isLid ? 0.96 : 0.5, Math.sin(a) * 0.6,
          isLid ? 0.14 : 0.22, isLid ? 0.14 : 0.32, isLid ? 0.08 : 0.12,
          1, isLid ? 0 : 3, podRad * 0.95, flex, pSeed, 0.35);
      }
      return;
    }

    // OPEN FIELD POPPY BLOOM: 4 Huge Overlapping Crinkled Scarlet-Crimson Tissue-Silk Petals (exact 9351, 9352, 9353.jpg!)
    const tiltAng = rng() * Math.PI * 2;
    const tiltMag = rRange(0.22, 0.72);
    const { ux, uy, uz } = makeTiltBasis(Math.cos(tiltAng) * tiltMag + leanX * 0.8, Math.sin(tiltAng) * tiltMag + leanZ * 0.8);
    const cupRad = rRange(0.036, 0.054) * mix(0.86, 1.14, hScale);

    // 1. Central Pale Chartreuse-Gold Star Stigmatic Disc Capsule (exact 9351.jpg heart!)
    for (let c = 0; c < 4; c++) {
      const ca = c * 1.57;
      const cr = (c === 0) ? 0.0 : cupRad * 0.10;
      const lx = Math.cos(ca) * cr, lz = Math.sin(ca) * cr;
      pushPt(hx + ux[0] * lx + uy[0] * 0.008 + uz[0] * lz,
        hy + ux[1] * lx + uy[1] * 0.008 + uz[1] * lz,
        hz + ux[2] * lx + uy[2] * 0.008 + uz[2] * lz,
        uy[0], uy[1], uy[2],
        0.74, 0.78, 0.24,
        3, 8, cupRad * 0.22, flex, pSeed, 0.82); // kind=3, variant>=0.50 -> gold-chartreuse star disc!
    }

    // 2. Dense Jet-Black / Deep Charcoal-Violet Stamen Ring Surrounding the Capsule (exact 9351, 9353.jpg!)
    for (let st = 0; st < 16; st++) {
      const rf = mix(0.14, 0.31, (st % 2) * 0.55 + rng() * 0.45);
      const sa = st * golden + rng() * 0.2;
      const lx = Math.cos(sa) * cupRad * rf;
      const lz = Math.sin(sa) * cupRad * rf;
      const ly = 0.006 + (1.0 - rf) * 0.004;
      pushPt(hx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
        hy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
        hz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
        uy[0], uy[1], uy[2],
        0.045, 0.025, 0.035,
        3, 11, cupRad * 0.20, flex, pSeed, 0.20); // kind=3, variant<0.50 -> jet-black stamen ring!
    }

    // 3. Four Huge Broad Overlapping Crinkled Scarlet-Crimson Tissue-Silk Petals (2 outer + 2 inner cupped petals!)
    const pRot0 = rng() * Math.PI * 2;
    const petalSeed = rng() * 10.0;
    for (let p = 0; p < 4; p++) {
      const isInner = (p & 1) === 1;
      const pa = pRot0 + (p / 4) * Math.PI * 2 + rRange(-0.10, 0.10);
      // Each broad fan-shaped poppy petal spans ~105° in azimuth so adjacent petals naturally overlap (exact 9351.jpg!)
      const nRadial = 4;
      const nArc = 5;
      for (let ri = 0; ri < nRadial; ri++) {
        const rf = mix(0.30, 1.00, ri / (nRadial - 1));
        for (let ai = 0; ai < nArc; ai++) {
          const af = (ai / (nArc - 1)) * 2.0 - 1.0; // -1..+1 across fan width
          // Fan narrows gently toward base, flares wide and rounded at outer crinkled rim!
          const halfSpan = mix(0.46, 0.94, Math.pow(rf, 0.65));
          const ang = pa + af * halfSpan;
          const rDist = cupRad * rf * (1.0 - af * af * 0.10);
          // Organic crinkled tissue-paper wave + graceful bowl cup lift (inner petals rise slightly steeper!)
          const crinkle = Math.sin(ang * 7.0 + petalSeed + ri * 1.4) * 0.0045 * rf;
          const bowlLift = Math.pow(rf, 1.38) * cupRad * (isInner ? 0.56 : 0.36) + (isInner ? 0.004 : 0.0) + crinkle;

          const lx = Math.cos(ang) * rDist;
          const lz = Math.sin(ang) * rDist;
          const px = hx + ux[0] * lx + uy[0] * bowlLift + uz[0] * lz;
          const py = hy + ux[1] * lx + uy[1] * bowlLift + uz[1] * lz;
          const pz = hz + ux[2] * lx + uy[2] * bowlLift + uz[2] * lz;

          // Bowl-tilted crinkled normal catches rich velvet highlights & backlit crimson glow!
          const cAng = Math.cos(ang), sAng = Math.sin(ang);
          const [pnx, pny, pnz] = normalize3(
            uy[0] - (ux[0] * cAng + uz[0] * sAng) * (isInner ? 0.44 : 0.30),
            uy[1] + 0.36,
            uy[2] - (ux[2] * cAng + uz[2] * sAng) * (isInner ? 0.44 : 0.30)
          );

          // Authentic Papaver rhoeas color: deep velvety crimson base -> blazing scarlet-vermilion rim (9351, 9352.jpg!)
          const isDarkBase = (ri === 0 && Math.abs(af) < 0.55);
          const crinkleShade = 0.92 + 0.14 * Math.sin(ang * 9.0 + petalSeed);
          const r = (isDarkBase ? 0.52 : mix(0.92, 1.00, rf)) * crinkleShade;
          const g = (isDarkBase ? 0.015 : mix(0.035, 0.125, Math.pow(rf, 1.3))) * (0.85 + hue * 0.30);
          const b = (isDarkBase ? 0.025 : mix(0.010, 0.025, rf));
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            2, (ri === nRadial - 1 ? 4 : 0),
            cupRad * mix(0.30, 0.36, rf), flex, pSeed, 0.85);
        }
      }
    }

    // 25% of mature poppies drop 1-2 wind-fallen vivid crimson petals onto the dry hilltop turf below (exact 9352.jpg!)
    if (rng() < 0.25) {
      const fa = rng() * Math.PI * 2;
      const fd = rRange(0.08, 0.24);
      const fx = wx + Math.cos(fa) * fd, fz = wz + Math.sin(fa) * fd;
      for (let m = 0; m < 3; m++) {
        pushPt(fx + (m - 1) * 0.011, gy + 0.012, fz + ((m & 1) ? 0.008 : -0.005),
          0.1, 0.98, 0.1, 0.92, 0.06, 0.02, 6, 0, 0.014, 0.02, pSeed, 0.85);
      }
    }
  };

  // 2B. CORNFLOWER (Centaurea cyanus — 9354, 9355, 9356, 9357, 9358, 9359.jpg!)
  //     Branching silvery-sage downy stems (0.38–0.78 m) with narrow linear leaves, carrying 2–3 blooms +
  //     a scaly ovoid bud. Each bloom features:
  //       * Sculpted scaly dark green-purple fringed ovoid involucre calyx cup directly under the petals (9356.jpg!)
  //       * 9 radiating deeply-toothed ELECTRIC COBALT-BLUE trumpet ray florets flaring outward like stars (9354, 9355.jpg!)
  //       * Rich dark violet-indigo central disc with arched protruding stamen filaments!
  const emitCornflowerPlant = (wx: number, gy: number, wz: number, hScale: number, sunMix: number) => {
    const pSeed = rng();
    const hue = rng();
    const az0 = rng() * Math.PI * 2;
    const mainH = rRange(0.38, 0.74) * hScale;
    const forkH = mainH * 0.50;
    const fx = wx + Math.cos(az0) * 0.05;
    const fz = wz + Math.sin(az0) * 0.05;

    // 1. Slender silvery-sage downy lower stem + narrow linear Cornflower stem leaves (9354, 9358.jpg!)
    for (let k = 0; k < 12; k++) {
      const t = (k + 0.10) / 12;
      const sh = mix(0.32, 1.06, t) * sunMix;
      const px = mix(wx, fx, t), py = gy + 0.002 + t * forkH, pz = mix(wz, fz, t);
      pushPt(px, py, pz, 0.18, 0.96, 0.18,
        0.095 * sh, 0.285 * sh, 0.105 * sh, // Silvery grey-sage stem!
        1, 7, mix(0.0115, 0.0080, t), Math.pow(t * 0.50, 1.38) * 0.80, pSeed, 0.52);
      if (k === 4 || k === 8) {
        const la = az0 + k * 1.9;
        for (let m = 1; m <= 4; m++) {
          const mt = m / 4;
          pushPt(px + Math.cos(la) * mt * 0.068, py + mt * 0.028, pz + Math.sin(la) * mt * 0.068,
            Math.cos(la) * 0.3, 0.92, Math.sin(la) * 0.3,
            0.10 * sh, 0.30 * sh, 0.11 * sh, 1, 12, 0.009, Math.pow(t * 0.50, 1.38) * 0.78, pSeed, 0.52);
        }
      }
    }

    // 2. 2-to-3 Forked Branching Upper Stems Carrying Electric Cobalt Starry Blooms (+ Occasional Scaly Bud!)
    const nHeads = rng() < 0.62 ? 3 : 2;
    for (let hd = 0; hd < nHeads; hd++) {
      bloomCount++;
      const ha = az0 + hd * 2.15 + rRange(-0.38, 0.38);
      const reach = (hd === 0) ? rRange(0.02, 0.07) : rRange(0.06, 0.15) * hScale;
      const headH = forkH + rRange(0.16, 0.38) * hScale;
      const cx = fx + Math.cos(ha) * reach;
      const cz = fz + Math.sin(ha) * reach;
      const cy = gy + 0.002 + headH;
      const hFlex = clamp((headH / 0.78) * 0.86, 0.38, 0.90);

      // Continuous 12-segment silvery-sage upper pedicel
      for (let k = 1; k <= 12; k++) {
        const t = k / 12;
        const sh = mix(0.76, 1.10, t) * sunMix;
        pushPt(mix(fx, cx, t), gy + 0.002 + mix(forkH, headH, t), mix(fz, cz, t),
          0.18, 0.96, 0.18, 0.105 * sh, 0.305 * sh, 0.115 * sh,
          1, 7, 0.0075, mix(0.38, hFlex, t), pSeed, 0.52);
      }

      const tiltAng = ha + rRange(-0.4, 0.4);
      const tiltMag = rRange(0.18, 0.56);
      const { ux, uy, uz } = makeTiltBasis(Math.cos(tiltAng) * tiltMag, Math.sin(tiltAng) * tiltMag);
      const headRad = rRange(0.020, 0.030) * mix(0.88, 1.12, hScale);
      const golden = 2.39996323;

      // Iconic Sculpted Scaly Dark Green-Purple Fringed Ovoid Involucre Calyx Cup Directly Under the Bloom (exact 9354, 9356.jpg!)
      const calyxH = headRad * 0.72;
      const calyxRad = headRad * 0.34;
      for (let sc = 0; sc < 12; sc++) {
        const tf = sc / 11;
        const sa = sc * golden;
        const barrel = Math.sin(Math.pow(tf, 0.8) * Math.PI * 0.86) * 0.55 + 0.45;
        const lx = Math.cos(sa) * calyxRad * barrel;
        const lz = Math.sin(sa) * calyxRad * barrel;
        const ly = -calyxH * (1.0 - tf);
        const isFringe = (sc % 3 === 0);
        pushPt(cx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
          cy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
          cz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
          ux[0] * Math.cos(sa) + uz[0] * Math.sin(sa), 0.45, ux[2] * Math.cos(sa) + uz[2] * Math.sin(sa),
          isFringe ? 0.32 : 0.16,
          isFringe ? 0.26 : 0.24,
          isFringe ? 0.30 : 0.16,
          1, isFringe ? 15 : 3, calyxRad * 0.92, hFlex, pSeed, 0.50);
      }

      // 1. Deep Royal Violet-Indigo Central Disc & Arched Protruding Stamen Filaments (exact 9355, 9356.jpg!)
      for (let d = 0; d < 12; d++) {
        const rf = Math.sqrt((d + 0.2) / 12) * 0.42;
        const da = d * golden;
        const lx = Math.cos(da) * headRad * rf;
        const lz = Math.sin(da) * headRad * rf;
        const ly = 0.005 + (1.0 - rf * 1.4) * (headRad * 0.44);
        const isDarkTip = (d % 2 === 0);
        pushPt(cx + ux[0] * lx + uy[0] * ly + uz[0] * lz,
          cy + ux[1] * lx + uy[1] * ly + uz[1] * lz,
          cz + ux[2] * lx + uy[2] * ly + uz[2] * lz,
          uy[0], uy[1], uy[2],
          isDarkTip ? 0.14 : 0.38,
          isDarkTip ? 0.05 : 0.10,
          isDarkTip ? 0.56 : 0.94,
          4, (isDarkTip ? 15 : 8), headRad * 0.26, hFlex, pSeed, 0.22); // kind=4, variant<0.45 -> dark violet-indigo center!
      }

      // 2. Nine Deeply-Toothed Radiating ELECTRIC COBALT-BLUE Starry Trumpet Ray Florets (exact 9354, 9355, 9356.jpg!)
      const nRays = 9;
      const rRot0 = rng() * Math.PI * 2;
      for (let rIdx = 0; rIdx < nRays; rIdx++) {
        const ra = rRot0 + (rIdx / nRays) * Math.PI * 2 + rRange(-0.08, 0.08);
        const cra = Math.cos(ra), sra = Math.sin(ra);
        const sideX = -sra, sideZ = cra;
        const rayLen = headRad * rRange(0.90, 1.12);
        // Each trumpet ray floret flares outward & upward into 3 jagged starry tooth tips!
        const rayPts: Array<[number, number, number, number]> = [
          [0.44,  0.00, 0.004, 0.30],
          [0.72, -0.14, 0.009, 0.32],
          [0.72,  0.14, 0.009, 0.32],
          [1.00, -0.22, 0.014, 0.26], // Jagged left tooth tip!
          [1.04,  0.00, 0.016, 0.26], // Center crown tooth!
          [1.00,  0.22, 0.014, 0.26], // Jagged right tooth tip!
        ];
        for (let m = 0; m < rayPts.length; m++) {
          const [radF, latF, liftY, sc] = rayPts[m];
          const lx = cra * (rayLen * radF) + sideX * (rayLen * latF);
          const lz = sra * (rayLen * radF) + sideZ * (rayLen * latF);
          const ly = liftY * (headRad / 0.025);
          const px = cx + ux[0] * lx + uy[0] * ly + uz[0] * lz;
          const py = cy + ux[1] * lx + uy[1] * ly + uz[1] * lz;
          const pz = cz + ux[2] * lx + uy[2] * ly + uz[2] * lz;
          const [pnx, pny, pnz] = normalize3(uy[0] + (ux[0] * cra + uz[0] * sra) * 0.22,
            uy[1] + 0.30, uy[2] + (ux[2] * cra + uz[2] * sra) * 0.22);
          // Electric deep cobalt-ultramarine blue (0.06, 0.20, 1.00 -> vivid Cornflower blue — 9354, 9355, 9356.jpg!)
          const isOuterTooth = (m >= 3);
          const r = mix(0.10, 0.06, radF) + hue * 0.07;
          const g = mix(0.18, 0.30, radF) + (isOuterTooth ? 0.06 : 0.0);
          const b = 1.00;
          pushPt(px, py, pz, pnx, pny, pnz, r, g, b,
            4, (isOuterTooth ? 15 : 8), headRad * sc, hFlex, pSeed, 0.85);
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT SUN-WARMED DRY HILLTOP CREST FORMS!
  // ===========================================================================
  const buildHilltopCrestPatch = (cx: number, cz: number, rad: number) => {
    // Sun-warmed convex hilltop drift: scattered vivid crimson Poppy flecks & deep cobalt Cornflowers in golden-olive dry grass (9357, 9359.jpg!)
    emitDryLimestoneStone(cx - 0.82, -0.005, cz + 0.72, 0.30, 0.12, 0.24,  0.40, 2600);
    emitDryLimestoneStone(cx - 0.54, -0.005, cz + 0.84, 0.18, 0.08, 0.15, -0.35, 1300);
    emitDryHilltopGrassMatrix(cx, cz, rad, 13400, 0.44);
    const golden = 2.39996323;

    // Scattered vivid crimson Field Poppies (natural fBm drifts + stray flecks!)
    const nPoppy = Math.round(92 * dens);
    for (let i = 0; i < nPoppy; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppy);
      const a = i * golden + (rng() - 0.5) * 0.68;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      if (fbm3(wx * 1.05 + 1.4, 0.2, wz * 1.05 - 1.8) < 0.36 && rng() < 0.68) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 3 === 0) emitDryHerbRosette(wx, gy, wz, false, mix(0.8, 1.1, ef));
      emitFieldPoppy(wx, gy, wz, mix(0.74, 1.15, ef), rRange(0.76, 1.0), false);
    }

    // Scattered deep electric cobalt Cornflowers weaving through the dry hilltop grass
    const nCorn = Math.round(76 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + 2.3 + (rng() - 0.5) * 0.68;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      if (fbm3(wx * 1.1 - 2.6, 0.3, wz * 1.1 + 2.2) < 0.34 && rng() < 0.64) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 3 === 0) emitDryHerbRosette(wx, gy, wz, true, mix(0.8, 1.1, ef));
      emitCornflowerPlant(wx, gy, wz, mix(0.76, 1.15, ef), rRange(0.76, 1.0));
    }
  };

  const buildPoppyFieldPatch = (cx: number, cz: number, rad: number) => {
    // Radiant scarlet-crimson Field Poppy colony in sun-cured golden-straw hilltop grass (9351, 9352, 9353.jpg!)
    emitDryLimestoneStone(cx + 0.78, -0.005, cz + 0.66, 0.28, 0.11, 0.22, -0.42, 2200);
    emitDryHilltopGrassMatrix(cx, cz, rad, 12800, 0.62);
    const golden = 2.39996323;

    const nPoppy = Math.round(175 * dens);
    for (let i = 0; i < nPoppy; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppy);
      const a = i * golden + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 4 === 0) emitDryHerbRosette(wx, gy, wz, false, mix(0.8, 1.1, ef));
      emitFieldPoppy(wx, gy, wz, mix(0.72, 1.16, ef), rRange(0.76, 1.0), false);
    }
  };

  const buildCornflowerCrestPatch = (cx: number, cz: number, rad: number) => {
    // Electric cobalt-blue Cornflower drift with scaly fringed calyxes & silvery-sage stems (9354, 9355, 9356, 9358.jpg!)
    emitDryLimestoneStone(cx - 0.74, -0.005, cz + 0.68, 0.28, 0.11, 0.22, 0.36, 2200);
    emitDryHilltopGrassMatrix(cx, cz, rad, 13000, 0.36);
    const golden = 2.39996323;

    const nCorn = Math.round(135 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      if (i % 3 === 0) emitDryHerbRosette(wx, gy, wz, true, mix(0.8, 1.1, ef));
      emitCornflowerPlant(wx, gy, wz, mix(0.74, 1.16, ef), rRange(0.76, 1.0));
    }
  };

  const buildCrimsonCobaltTapestryPatch = (cx: number, cz: number, rad: number) => {
    // High-contrast Castelluccio-style golden ridge tapestry weaving vivid crimson Poppies & cobalt Cornflowers (9357, 9359, 9360.jpg!)
    emitDryHilltopGrassMatrix(cx, cz, rad, 11800, 0.56);
    const golden = 2.39996323;

    const nPoppy = Math.round(125 * dens);
    for (let i = 0; i < nPoppy; i++) {
      const rf = Math.sqrt((i + rng()) / nPoppy);
      const a = i * golden + (rng() - 0.5) * 0.66;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitFieldPoppy(wx, gy, wz, mix(0.72, 1.16, ef), rRange(0.78, 1.0), rng() < 0.55);
    }

    const nCorn = Math.round(98 * dens);
    for (let i = 0; i < nCorn; i++) {
      const rf = Math.sqrt((i + rng()) / nCorn);
      const a = i * golden + 2.1 + (rng() - 0.5) * 0.66;
      const wx = cx + Math.cos(a) * rad * rf * 1.04;
      const wz = cz + Math.sin(a) * rad * rf * 1.04;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.08) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      emitCornflowerPlant(wx, gy, wz, mix(0.74, 1.16, ef), rRange(0.78, 1.0));
    }
  };

  let centerX = 0, centerY = 0.40, centerZ = 0, radius = 1.82;
  let macroTarget: [number, number, number] = [0.22, 0.52, 0.20];

  if (view === 'crest') {
    buildHilltopCrestPatch(0, 0, 1.72);
    centerX = 0; centerY = 0.40; centerZ = 0; radius = 1.84;
    macroTarget = [0.20, 0.54, 0.18];
  } else if (view === 'poppy') {
    buildPoppyFieldPatch(0, 0, 1.68);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.80;
    macroTarget = [0.16, 0.56, 0.22];
  } else if (view === 'cornflower') {
    buildCornflowerCrestPatch(0, 0, 1.68);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.80;
    macroTarget = [0.18, 0.56, 0.18];
  } else if (view === 'tapestry') {
    buildCrimsonCobaltTapestryPatch(0, 0, 1.70);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.82;
    macroTarget = [0.20, 0.54, 0.20];
  } else {
    buildHilltopCrestPatch(        -2.20,  1.86, 1.54);
    buildPoppyFieldPatch(           2.20,  1.86, 1.52);
    buildCornflowerCrestPatch(     -2.20, -1.86, 1.52);
    buildCrimsonCobaltTapestryPatch(2.20, -1.86, 1.52);
    centerX = 0; centerY = 0.40; centerZ = 0; radius = 4.05;
    macroTarget = [-1.98, 0.54, 2.04];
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
// Shaders — Pixel-ASCII Sun-Warmed Hilltop Sky, Dry Convex Ground & Pure 3D ASCII Dry Crest Accents!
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
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.46));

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
    sky = mix(uHorizonCol, vec3(0.14, 0.17, 0.06), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  // Dry sun-warmed upland hilltop turf with warm golden-olive grass & chalky ochre soil patches (9352, 9357, 9360.jpg!)
  vec3 dryHillTurf = mix(vec3(0.088, 0.215, 0.042), vec3(0.245, 0.315, 0.068), n1 * 0.6 + grit * 0.4);
  vec3 warmChalk   = mix(vec3(0.145, 0.125, 0.068), vec3(0.255, 0.220, 0.125), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(dryHillTurf, warmChalk, smoothstep(0.46, 0.84, n2) * 0.32);

  float harvest = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.88, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.28, 0.23, 0.075), vec3(0.44, 0.35, 0.11), n2), harvest * 0.64);
  col = mix(col, vec3(0.16, 0.15, 0.095), win * 0.50);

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

// --- 100% Pure 3D ASCII Dry Crest Accents Shader (Translucent Backlit Crimson Poppies + Electric Cobalt Cornflowers!) ---
const PURE_DRY_CREST_VS = `#version 300 es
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

  // --- 1. UNIFIED DRY HILLTOP CREST SEASONAL LIFECYCLE ---
  float spr = smoothstep(0.05, 0.20, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  float harvest = smoothstep(0.52 + pSeed * 0.06, 0.70 + pSeed * 0.06, uSeason);
  float aut = smoothstep(0.74 + pSeed * 0.05, 0.88 + pSeed * 0.05, uSeason);
  float win = clamp(smoothstep(0.88, 0.97, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  // Unified seasonal height curve across stems, buds, capsules & blooms (keeps blooms seated all year!)
  float springGrow = mix(0.64, 1.0, smoothstep(0.04, 0.24, uSeason));
  float winterMat  = 1.0 - win * 0.30;
  if (kind > 0.5 && kind < 5.5) {
    pos.y *= springGrow * winterMat;
  }

  if (kind > 1.5 && kind < 4.5 || kind > 5.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind < 3.5 || kind > 5.5) {
      // kind=2 (Poppy petals), kind=3 (Poppy stamen ring & gold disc), kind=6 (fallen petals):
      // Peak Late Spring -> Golden Harvest (0.24..0.76), then petals drop cleanly leaving seed pods!
      float open = smoothstep(0.22 + pSeed * 0.06, 0.31 + pSeed * 0.06, uSeason);
      float drop = 1.0 - smoothstep(0.68 + pSeed * 0.06, 0.78 + pSeed * 0.05, uSeason);
      sizeScale = open * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=4 (Cornflower electric cobalt ray florets & dark violet center):
      // Peak Late Spring -> Late Summer (0.26..0.82)!
      float open = smoothstep(0.24 + pSeed * 0.06, 0.33 + pSeed * 0.06, uSeason);
      float fade = 1.0 - smoothstep(0.72 + pSeed * 0.06, 0.83 + pSeed * 0.05, uSeason);
      sizeScale = open * fade;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  } else if (kind > 4.5 && kind < 5.5) {
    // kind=5: Dry golden wild-barley/brome seed-ears (ripen green -> luminous harvest gold -> dry winter straw!)
    float emerge = smoothstep(0.18 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
    sizeScale = emerge * (1.0 - win * 0.35);
    albedo = mix(vec3(0.32, 0.52, 0.14), albedo, smoothstep(0.32, 0.52, uSeason));
    albedo = mix(albedo, vec3(0.92, 0.76, 0.34), harvest * 0.55);
    albedo = mix(albedo, vec3(0.46, 0.39, 0.24), win * 0.70);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (isRock < 0.5) {
    // Dry hilltop grass, stems, nodding buds & urn pods: emerald-olive in Spring -> sun-baked golden-straw in Harvest!
    albedo = mix(albedo, vec3(0.14, 0.44, 0.06), spr * 0.25);
    albedo = mix(albedo, vec3(0.56, 0.48, 0.16), harvest * 0.58 * (0.40 + 0.60 * flex));
    albedo = mix(albedo, vec3(0.40, 0.32, 0.12), aut * 0.65);
    albedo = mix(albedo, vec3(0.24, 0.22, 0.12), win * 0.68);
  }

  // --- 2. SUN-WARMED HILLTOP BREEZE & PAPERY POPPY FLUTTER ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.70 + pos.z * 0.75;
    float wave = sin(waveCoord - uTime * (1.80 + uWind * 3.4)) * 0.66
               + sin(waveCoord * 1.9 - uTime * (3.0 + uWind * 4.4) + pos.z * 1.4) * 0.34;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.018 + uWind * 0.185) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.25, bend * bend * 0.85);

    // Subtle papery silk flutter on wide Field Poppy petals in hilltop breeze!
    if (kind > 1.5 && kind < 2.5) {
      float flt = (0.002 + uWind * 0.006);
      pos.y += sin(uTime * (6.0 + uWind * 6.0) + pSeed * 37.0 + pos.x * 14.0) * flt;
    }
  }

  albedo *= mix(1.0, (isRock > 0.5 ? 0.72 : 0.84), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.34, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. TRANSLUCENT BACKLIT CRIMSON POPPY GLOW & ELECTRIC COBALT SATURATION (9351-9356.jpg!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isPoppyPetal = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isCobalt     = (kind > 3.5 && kind < 4.5) ? 1.0 : 0.0;
  float isBloom      = (kind > 1.5 && kind < 4.5 || kind > 5.5) ? 1.0 : 0.0;
  float isGreen      = (kind < 1.5 && isRock < 0.5) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 1.9) * max(L.y + 0.26, 0.0);
  // Tissue-thin Field Poppy petals ignite with warm crimson-scarlet translucency in direct sunlight (9351, 9353.jpg!)
  float sss = (isGreen * 0.76 + isBloom * (0.95 + isPoppyPetal * 0.85)) * (backLight * (0.24 + 0.34 * flex) + rimGlow * (0.14 + isPoppyPetal * 0.20)) * max(L.y + 0.26, 0.0);

  vec3 foliHemi  = mix(vec3(0.012, 0.028, 0.008), uSkyCol * 0.35 + vec3(0.04, 0.075, 0.02), N.y * 0.5 + 0.5) * 0.40;
  // Tight low-wash ambient on crimson Poppies & cobalt Cornflowers so neither ever washes out to pink or grey!
  vec3 bloomHemi = mix(vec3(0.12, 0.10, 0.12), uSkyCol * 0.38 + vec3(0.14, 0.12, 0.14), N.y * 0.5 + 0.5) * 0.48;
  vec3 rockHemi  = mix(vec3(0.06, 0.055, 0.045), uSkyCol * 0.38 + vec3(0.08, 0.075, 0.06), N.y * 0.5 + 0.5) * 0.50;
  vec3 hemi = mix(mix(foliHemi, bloomHemi, isBloom), rockHemi, isRock);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.16, ndl * 0.80 + wrapNdl * 0.26, isBloom);
  vec3 sssTint = mix(mix(vec3(0.38, 0.68, 0.14), vec3(1.00, 0.24, 0.04), isPoppyPetal), vec3(0.24, 0.48, 1.00), isCobalt);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float isCornRay = (kind > 3.5 && kind < 4.5) ? 1.0 : 0.0;
  float maxPx = (isRock > 0.5) ? 11.5 : ((isCornRay > 0.5) ? 10.5 : ((kind < 1.5) ? 11.5 : 13.0));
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
      // Unbroken dry hilltop grass blades & slender wildflower stems
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.095 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else if (vKind > 1.5 && vKind < 2.5) {
      // Silky overlapping Field Poppy papery tissue petals — smooth rich crimson coverage!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.34 && ink < 0.24) discard;
      outColor = vec4(mix(vColor * 0.88, min(vColor * 1.12 + vec3(0.018), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind > 3.5 && vKind < 4.5) {
      // Crisp jagged starry Cornflower ray florets & dark indigo stamen filaments
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.22 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.15 + vec3(0.02), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Poppy black stamen ring / gold star disc, dry golden ears & fallen petals
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.28 && ink < 0.28) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.018), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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
    // Sun-warmed hilltop pollen & occasional wind-swept crimson petal flecks!
    float t = fract(ph + uTime * 0.08);
    p.y = 0.28 + sin(uTime * 1.2 + ph * 16.0) * 0.26 + t * 1.25;
    p.x += sin(uTime * 1.4 + ph * 20.0) * 0.55 + t * (1.0 + uWind * 2.5);
    p.z += cos(uTime * 1.1 + ph * 16.0) * 0.45;
    bool isRedPetal = fract(ph * 17.3) < 0.28;
    vColor = isRedPetal ? vec3(0.98, 0.14, 0.05) : vec3(0.99, 0.94, 0.72);
    vGlyphId = isRedPetal ? 14.0 : 11.0;
    gl_PointSize = clamp(((isRedPetal ? 0.055 : 0.036) * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.0, isRedPetal ? 6.8 : 4.2);
  } else if (uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(6.8, 0.0, t);
    p.x += t * (1.0 + uWind * 2.6);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.068 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.8, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.9;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.7;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.062 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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
  private orbitDist = 3.2;
  private orbitTarget: [number, number, number] = [0, 0.40, 0];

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
    seasonPhase: 0.46, // Peak Sunlit June Crest: blazing scarlet Poppies, electric cobalt Cornflowers, nodding buds & golden hilltop grasses!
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
    const rng = createRng(99823);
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
      this.orbitDist = r * 1.78;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 0.84;
    } else if (preset === 'eye') {
      this.orbitTarget = [cx, cy + 0.05, cz];
      this.orbitYaw = 0.92;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.38;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.90;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.44, 18.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.44, 18.0);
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
    let sunCol: [number, number, number] = [1.62, 1.56, 1.38];
    let skyCol: [number, number, number] = [0.42, 0.70, 1.12];
    let zenithCol: [number, number, number] = [0.12, 0.42, 0.92];
    let horizonCol: [number, number, number] = [0.68, 0.84, 0.98];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.66, 0.24, -0.71];
      sunCol = [1.86, 1.38, 0.76];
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
      Math.max(0.16, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.05, 145.0);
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

    // 2. Dry Sun-Warmed Hilltop Ground Disc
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

    // 4. Wind-Swept Crimson Petal Flecks & Pollen OR Rain / Snow Particles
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
