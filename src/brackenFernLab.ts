// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 1. Bracken Fern
// Bracken Fern (Pteridium aquilinum — wide, triangular, waist-high tripinnate fronds blanketing rising foothill slopes)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Fern Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on litter/stipes/rachises/pinnae/pinnules/croziers:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 18-to-22 segment upright stipes & central rachises, deeply
//     subdivided triangular deltoid fronds (7-9 opposite pinna pairs tapering to an acute apex with
//     distinct pinnule lobes & rolled margins), coiled 3-pronged fuzzy Spring croziers, matted rusty
//     previous-year bracken litter, and dramatic Emerald Summer -> Copper-Gold Autumn phenology!
//   - Botanical Anatomy (matching reference photos 9405-9414.jpg):
//       * Stout Upright Stipe (0.42–0.92 m): Rising vertically from dark humus & rusty bracken litter,
//         dark chestnut-brown at soil collar transitioning to olive-green stem, curving cleanly
//         forward at the neck into the arching central rachis (9407, 9413.jpg).
//       * Wide Triangular Tripinnate Blade (0.55–1.05 m long x 0.48–0.92 m wide at lowest pinnae):
//         Opposite pairs of long basal pinnae sweeping outward & slightly forward, tapering sharply
//         to a pointed triangular tip; each pinna bears paired pinnules with organic micro-jitter &
//         crisp green-to-chartreuse sunlit upper lamina over deep dark-emerald understory AO (9405, 9408, 9413, 9414.jpg).
//       * Spring Fiddlehead Croziers (9409.jpg): Tall emerging 3-pronged coiled spirals clothed in
//         fuzzy russet-brown scales & pale olive hairs.
//       * Copper-Gold Autumn Transformation (9410, 9411, 9412.jpg): Luminous backlit amber-gold,
//         burnished copper & burnt-sienna pinnules with darker russet margins, collapsing into
//         deep chestnut winter litter.
//   - 4 Distinct Bracken Fern Forms (+ Cleanly Spaced All 4 Stands Showcase):
//       1. Foothill Blanket (Default): Waist-high dense hillside bracken blanket rising from rusty litter (9406, 9407, 9414.jpg).
//       2. Hero Frond Cluster: Sculptural solo waist-high Bracken fronds showing full upright stipe & triangular architecture (9413.jpg).
//       3. Autumn Copper Bank: Transitional emerald-to-copper-gold hillside bracken bank (9410, 9411, 9412.jpg).
//       4. Spring Croziers: Emerging fuzzy 3-pronged coiled fiddleheads & young unfurling fronds (9409.jpg).

export type BrackenView = 'all' | 'blanket' | 'solo' | 'copper' | 'croziers';
export type BrackenWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BrackenTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BrackenCamPreset = 'hero' | 'macro' | 'under' | 'top';
export type BrackenAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BrackenLabState {
  seed: number;
  view: BrackenView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BrackenWeather;
  timePreset: BrackenTimePreset;
  camPreset: BrackenCamPreset;
  asciiMode: BrackenAsciiMode;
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
//                          0 = matted rusty-chestnut previous-year bracken litter & fallen stalks on soil
//                          1 = unbroken stout upright stipes, arching central rachises & pinna midribs (costae)
//                          2 = wide triangular Bracken frond pinnule blades (variant: 0..1 margin/tip factor for copper-edge autumn!)
//                          3 = Spring coiled 3-pronged fuzzy fiddlehead croziers (peak Spring 0.06..0.32!)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BRACKEN_STRIDE = 15;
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

export interface GeneratedBrackenCloud {
  data: Float32Array;
  pointCount: number;
  frondCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateBrackenFern(seed: number, view: BrackenView): GeneratedBrackenCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let frondCount = 0;

  // Plush waist-high detail solo (~105k-135k pts), buttery mobile 60 FPS in All 4 Stands (~118k pts)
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

  // Multi-lobed organic hillside bracken stand mask
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.20 * Math.sin(ang * 2.0 + cx * 0.7) + 0.14 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.82 + 3.1, 0.2, wz * 0.82 - 2.7) - 0.5) * 0.46 + harmonic;
    const normD = dist / Math.max(0.45, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.30) / 0.74), 0, 1);
  };

  // Subtle rising foothill micro-relief
  const microY = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const h = Math.max(0, fbm3(wx * 0.95 + 2.1, 0.3, wz * 0.95 - 1.7) - 0.32) * 0.032;
    return h * ef;
  };

  // ===========================================================================
  // 1. MATTED RUSTY-CHESTNUT PREVIOUS-YEAR BRACKEN LITTER (exact 9407, 9414.jpg!)
  // ===========================================================================
  const emitBrackenLitter = (cx: number, cz: number, rad: number, stalkBudget: number) => {
    const nStalks = Math.round(stalkBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nStalks; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nStalks));
      const a = i * golden + (rng() - 0.5) * 0.7;
      const wx = cx + Math.cos(a) * rad * rf * 1.12;
      const wz = cz + Math.sin(a) * rad * rf * 1.12;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04 || rng() > ef * 1.35) continue;
      const gy = microY(wx, wz, cx, cz, rad);
      const dir = rng() * Math.PI * 2;
      const ca = Math.cos(dir), sa = Math.sin(dir);
      const len = rRange(0.24, 0.56);
      const hump = rRange(0.015, 0.055);
      const hue = rng();
      const pSeed = rng();
      const segs = 10;
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const px = wx + ca * (t * len);
        const py = gy + 0.004 + Math.sin(t * Math.PI) * hump;
        const pz = wz + sa * (t * len);
        const sh = mix(0.55, 1.08, Math.sin(t * Math.PI) * 0.6 + 0.4);
        // Deep russet-chestnut & weathered tan-brown dead bracken stems
        const r = mix(0.20, 0.36, hue) * sh;
        const g = mix(0.10, 0.19, hue) * sh;
        const b = mix(0.035, 0.075, hue) * sh;
        pushPt(px, py, pz, ca * 0.15, 0.96, sa * 0.15, r, g, b,
          0, (k % 3 === 0 ? 12 : 7), rRange(0.011, 0.016), 0.0, pSeed, hue);
      }
    }
  };

  // ===========================================================================
  // 2. SPRING COILED 3-PRONGED FUZZY FIDDLEHEAD CROZIERS (exact 9409.jpg!)
  // ===========================================================================
  const emitBrackenCrozier = (wx: number, gy: number, wz: number, hScale: number) => {
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const stipeH = rRange(0.28, 0.54) * hScale;
    const leanX = Math.cos(az) * rRange(0.02, 0.08);
    const leanZ = Math.sin(az) * rRange(0.02, 0.08);
    const segs = 16;

    let tx = wx, ty = gy, tz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      tx = wx + leanX * Math.pow(t, 1.35);
      ty = gy + 0.004 + t * stipeH;
      tz = wz + leanZ * Math.pow(t, 1.35);
      const sh = mix(0.45, 1.08, t);
      // Olive-chartreuse stalk dusted with rusty-tan fuzzy scales (9409.jpg!)
      const isFuzzy = (k % 3 === 1);
      pushPt(tx, ty, tz, 0.18, 0.96, 0.18,
        (isFuzzy ? 0.44 : 0.24) * sh, (isFuzzy ? 0.30 : 0.42) * sh, (isFuzzy ? 0.14 : 0.10) * sh,
        3, 7, mix(0.014, 0.0095, t) * hScale, Math.pow(t, 1.38) * 0.48, pSeed, 0.22);
    }

    // Iconic 3-way forked "eagle-claw" coiled fiddlehead spirals at apex (exact 9409.jpg!)
    const flex = 0.52;
    for (let prong = 0; prong < 3; prong++) {
      const pa = az + (prong / 3) * Math.PI * 2 + rRange(-0.22, 0.22);
      const cpa = Math.cos(pa), spa = Math.sin(pa);
      const prongReach = (prong === 0 ? 0.065 : 0.052) * hScale;
      const coilRad0 = (prong === 0 ? 0.028 : 0.022) * hScale;

      // Short forked arm rising into tightly coiled inward spiral
      for (let m = 0; m < 16; m++) {
        const mt = m / 15;
        let px: number, py: number, pz: number;
        if (mt < 0.35) {
          const u = mt / 0.35;
          px = tx + cpa * (u * prongReach);
          py = ty + u * (prongReach * 1.15);
          pz = tz + spa * (u * prongReach);
        } else {
          // Tight inward logarithmic shepherd's-crook fiddlehead spiral!
          const u = (mt - 0.35) / 0.65;
          const theta = u * Math.PI * 2.15;
          const cr = coilRad0 * (1.0 - u * 0.65);
          const cx0 = tx + cpa * (prongReach - coilRad0 * 0.45);
          const cy0 = ty + prongReach * 1.15;
          const cz0 = tz + spa * (prongReach - coilRad0 * 0.45);
          px = cx0 + cpa * (Math.cos(theta) * cr);
          py = cy0 + Math.sin(theta) * cr;
          pz = cz0 + spa * (Math.cos(theta) * cr);
        }
        const isRussetScale = (m % 3 === 0);
        pushPt(px, py, pz, cpa * 0.4, 0.88, spa * 0.4,
          isRussetScale ? 0.52 : 0.28,
          isRussetScale ? 0.34 : 0.48,
          isRussetScale ? 0.16 : 0.12,
          3, 3, mix(0.0115, 0.0082, mt) * hScale, flex, pSeed, 0.78);
      }
    }
  };

  // ===========================================================================
  // 3. WIDE, TRIANGULAR, WAIST-HIGH BRACKEN FERN FROND (Pteridium aquilinum — 9405-9414.jpg!)
  //    Single tall stout vertical stipe (0.42–0.92 m) curving forward into a wide triangular
  //    tripinnate frond blade (7-9 opposite pairs of tapering pinnae with subdivided pinnule lobes!)
  // ===========================================================================
  const emitBrackenFrond = (
    wx: number, gy: number, wz: number,
    hScale: number, sunMix: number, copperBias: number, detailHigh: boolean
  ) => {
    frondCount++;
    const pSeed = clamp(rng() * 0.75 + copperBias * 0.25, 0.0, 1.0);
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const fwdX = Math.cos(az), fwdZ = Math.sin(az);
    const sideX = -fwdZ, sideZ = fwdX;

    // Waist-high Bracken stature: tall upright stipe (0.44–0.92 m) holding wide triangular canopy!
    const stipeH = rRange(0.44, 0.90) * hScale;
    const bladeLen = rRange(0.56, 0.98) * hScale;
    // Wide triangular deltoid aspect: lowest pinnae span nearly 0.85x-0.96x of blade length!
    const baseHalfW = bladeLen * rRange(0.42, 0.50);
    const stipeLean = rRange(0.06, 0.18) * hScale;

    // 1. Unbroken 18-Segment Stout Upright Stipe (dark chestnut collar -> olive-green stem — 9407, 9413.jpg!)
    const stipeSegs = 18;
    let neckX = wx, neckY = gy, neckZ = wz;
    for (let k = 0; k < stipeSegs; k++) {
      const t = (k + 0.08) / stipeSegs;
      neckX = wx + fwdX * (Math.pow(t, 1.65) * stipeLean);
      neckY = gy + 0.002 + t * stipeH;
      neckZ = wz + fwdZ * (Math.pow(t, 1.65) * stipeLean);
      const sh = mix(0.32, 1.06, Math.pow(t, 0.72)) * sunMix;
      // Dark velvety chestnut-umber base transitioning to pale olive-green upper stipe
      const r = mix(0.18, 0.16, t) * sh;
      const g = mix(0.10, 0.34, Math.pow(t, 0.65)) * sh;
      const b = mix(0.04, 0.06, t) * sh;
      pushPt(neckX, neckY, neckZ, fwdX * 0.20, 0.96, fwdZ * 0.20, r, g, b,
        1, 7, mix(0.017, 0.0105, t) * hScale, Math.pow(t, 1.40) * 0.42, pSeed, 0.15);
    }

    // 2. Arching Central Rachis (16 unbroken segments curving horizontally-to-gently-arching forward!)
    //    Bracken fronds tilt outward at ~32°–58° off vertical, creating a flat-to-gently-domed umbrella (9413, 9414.jpg!)
    const bladeRise = bladeLen * rRange(0.18, 0.34);
    const bladeDroop = bladeLen * rRange(0.10, 0.22);
    const evalRachis = (u: number): [number, number, number] => {
      const dist = u * bladeLen;
      const y = neckY + Math.sin(u * Math.PI * 0.76) * bladeRise - u * u * bladeDroop;
      return [neckX + fwdX * dist, y, neckZ + fwdZ * dist];
    };

    const rachisSegs = 16;
    for (let k = 0; k < rachisSegs; k++) {
      const u = k / (rachisSegs - 1);
      const [rx, ry, rz] = evalRachis(u);
      const sh = mix(0.84, 1.14, u) * sunMix;
      const flex = clamp(0.42 + u * 0.48, 0.42, 0.92);
      pushPt(rx, ry, rz, fwdX * 0.15, 0.96, fwdZ * 0.15,
        0.18 * sh, 0.40 * sh, 0.06 * sh,
        1, 7, mix(0.0115, 0.0055, u) * hScale, flex, pSeed, 0.25);
    }

    // 3. 7-to-9 Opposite Pairs of Tapering Pinnae -> Subdivided Pinnule Lobes (wide triangular silhouette! 9405, 9408, 9413.jpg!)
    const nPairs = detailHigh ? 9 : 8;
    for (let p = 0; p < nPairs; p++) {
      const pf = p / (nPairs - 1); // 0 = widest basal pinna pair, 1 = acute apex
      const uRachis = mix(0.03, 0.93, Math.pow(pf, 0.94));
      const [rx, ry, rz] = evalRachis(uRachis);
      // Iconic straight-to-gently-concave triangular taper from wide basal pinnae to sharp apex!
      const pinnaLen = baseHalfW * Math.pow(1.0 - pf * 0.90, 0.92) * rRange(0.92, 1.08);
      // Basal pinnae angle gently forward (~20°-28°), upper pinnae sweep sharper forward (~36°-45°)
      const fwdSweep = mix(0.32, 0.68, pf);
      const pinnaFlexBase = clamp(0.44 + uRachis * 0.42, 0.44, 0.90);

      for (const side of [-1, 1]) {
        const dirX0 = sideX * side + fwdX * fwdSweep;
        const dirZ0 = sideZ * side + fwdZ * fwdSweep;
        const dl = Math.hypot(dirX0, dirZ0) || 1;
        const pxDir = dirX0 / dl, pzDir = dirZ0 / dl;
        // Perpendicular vector along the pinna for opposing pinnule lobes
        const subX = -pzDir, subZ = pxDir;
        const pinnaArch = pinnaLen * rRange(0.08, 0.16);
        const pinnaDroop = pinnaLen * rRange(0.14, 0.26);

        // Secondary pinna midrib (costa)
        const nCostae = Math.max(4, Math.round(mix(detailHigh ? 10 : 8, 4, pf)));
        for (let c = 1; c < nCostae; c++) {
          const cf = c / nCostae;
          const dist = cf * pinnaLen;
          const cx = rx + pxDir * dist;
          const cy = ry + Math.sin(cf * Math.PI * 0.72) * pinnaArch - cf * cf * pinnaDroop;
          const cz = rz + pzDir * dist;
          const sh = mix(0.82, 1.12, cf * 0.5 + pf * 0.5) * sunMix;
          pushPt(cx, cy, cz, pxDir * 0.15, 0.96, pzDir * 0.15,
            0.16 * sh, 0.38 * sh, 0.055 * sh,
            1, 7, mix(0.0085, 0.0052, cf) * hScale, clamp(pinnaFlexBase + cf * 0.12, 0.44, 0.95), pSeed, 0.28);
        }

        // Subdivided Opposite Pinnule Lobes along each Pinna (exact 9405, 9408, 9410.jpg!)
        const nPinnules = Math.max(4, Math.round(mix(detailHigh ? 12 : 9, 4, pf)));
        for (let l = 0; l < nPinnules; l++) {
          const lf = (l + 0.35) / nPinnules;
          const dist = lf * pinnaLen;
          const lx0 = rx + pxDir * dist;
          const ly0 = ry + Math.sin(lf * Math.PI * 0.72) * pinnaArch - lf * lf * pinnaDroop;
          const lz0 = rz + pzDir * dist;

          // Pinnules are longest near the base/middle of lower pinnae & taper neatly to the pinna tip!
          const pinnuleEnv = Math.sin(Math.pow(lf, 0.65) * Math.PI * 0.92 + 0.12);
          const pinnuleLen = pinnaLen * mix(0.24, 0.15, pf) * pinnuleEnv;
          const pFlex = clamp(pinnaFlexBase + lf * 0.14, 0.44, 0.96);

          // Each pinnule is rendered as 2-to-4 dense overlapping micro-jittered leaf segments (lacy-yet-solid fern fan!)
          const ptsPerLobe = (p < 4 && detailHigh) ? 4 : (p < 6 ? 3 : 2);
          for (const lSide of [-1, 1]) {
            // Pinnules angle slightly forward along their parent pinna
            const lobX = subX * lSide * 0.88 + pxDir * 0.46;
            const lobZ = subZ * lSide * 0.88 + pzDir * 0.46;
            const ll = Math.hypot(lobX, lobZ) || 1;
            const ux = lobX / ll, uz = lobZ / ll;

            for (let m = 0; m < ptsPerLobe; m++) {
              const mf = (m + 0.25) / ptsPerLobe;
              const jx = (rng() - 0.5) * 0.006 * hScale;
              const jz = (rng() - 0.5) * 0.006 * hScale;
              const px = lx0 + ux * (mf * pinnuleLen) + jx;
              const py = ly0 + Math.sin(mf * Math.PI * 0.7) * 0.006 - mf * mf * 0.008;
              const pz = lz0 + uz * (mf * pinnuleLen) + jz;

              // Crisp upward-facing fern lamina normals with gentle V-channel tilt
              const [nx, ny, nz] = normalize3(
                pxDir * 0.22 + ux * (0.28 * mf),
                0.90,
                pzDir * 0.22 + uz * (0.28 * mf)
              );

              // Rich emerald depth: deeper forest-emerald inner rachis -> luminous bright chartreuse-emerald tips (9405.jpg!)
              const tipFactor = clamp(pf * 0.45 + lf * 0.35 + mf * 0.35, 0.0, 1.0);
              const canopyAO = mix(0.46, 1.16, Math.pow(tipFactor, 0.62)) * sunMix;
              const r = mix(0.032, 0.175, tipFactor) * (0.86 + hue * 0.24) * canopyAO;
              const g = mix(0.24, 0.50, tipFactor) * (0.88 + hue * 0.20) * canopyAO;
              const b = mix(0.018, 0.052, tipFactor) * canopyAO;

              // variant encodes margin/tip factor so Autumn shader browns margins first just like 9410 & 9411.jpg!
              const edgeVar = clamp(mf * 0.65 + lf * 0.25 + pf * 0.15, 0.0, 1.0);
              const ptRad = mix(0.0145, 0.0095, pf * 0.5 + mf * 0.5) * hScale;
              pushPt(px, py, pz, nx, ny, nz, r, g, b,
                2, (m === ptsPerLobe - 1 ? 14 : 3), ptRad, pFlex, pSeed, edgeVar);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT BRACKEN FERN FORMS!
  // ===========================================================================
  const buildFoothillBlanketPatch = (cx: number, cz: number, rad: number) => {
    // Waist-high sweeping hillside Bracken blanket rising from rusty winter litter (9406, 9407, 9414.jpg!)
    emitBrackenLitter(cx, cz, rad, 1450);
    const golden = 2.39996323;

    const nFronds = Math.round(52 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      // Waist-high lush core (0.85..1.20x) tapering naturally at stand margins
      const hScale = mix(0.66, 1.18, Math.pow(ef, 0.68)) * rRange(0.90, 1.12);
      emitBrackenFrond(wx, microY(wx, wz, cx, cz, rad), wz, hScale, mix(0.72, 1.0, ef), 0.0, false);
    }

    // A few emerging Spring fiddlehead croziers tucked inside the litter
    const nCroziers = Math.round(16 * dens);
    for (let i = 0; i < nCroziers; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nCroziers));
      const a = i * golden + 1.8;
      const wx = cx + Math.cos(a) * rad * rf * 0.85;
      const wz = cz + Math.sin(a) * rad * rf * 0.85;
      if (patchEdgeFactor(wx, wz, cx, cz, rad) <= 0.16) continue;
      emitBrackenCrozier(wx, microY(wx, wz, cx, cz, rad), wz, rRange(0.75, 1.12));
    }
  };

  const buildHeroSoloClusterPatch = (cx: number, cz: number, rad: number) => {
    // Architectural hero showcase: 16 high-detail sculptural waist-high Bracken fronds showing full upright stipe
    // & wide triangular 3D tripinnate canopy (exact 9413.jpg + 9405.jpg macro clarity!)
    emitBrackenLitter(cx, cz, rad, 900);
    const golden = 2.39996323;

    // 1. Center hero waist-high Bracken frond
    emitBrackenFrond(cx, microY(cx, cz, cx, cz, rad), cz, 1.16, 1.0, 0.0, true);

    const nComp = Math.max(5, Math.round(15 * dens));
    for (let i = 0; i < nComp; i++) {
      const rf = mix(0.28, 0.92, Math.sqrt((i + 0.5) / nComp));
      const a = i * golden + (rng() - 0.5) * 0.35;
      const wx = cx + Math.cos(a) * rad * rf * 0.88;
      const wz = cz + Math.sin(a) * rad * rf * 0.88;
      const hScale = rRange(0.78, 1.14);
      emitBrackenFrond(wx, microY(wx, wz, cx, cz, rad), wz, hScale, rRange(0.82, 1.0), 0.0, true);
    }

    const nCroziers = Math.round(9 * dens);
    for (let i = 0; i < nCroziers; i++) {
      const a = i * golden + 2.2;
      const wx = cx + Math.cos(a) * rad * rRange(0.25, 0.72);
      const wz = cz + Math.sin(a) * rad * rRange(0.25, 0.72);
      emitBrackenCrozier(wx, microY(wx, wz, cx, cz, rad), wz, rRange(0.85, 1.15));
    }
  };

  const buildAutumnCopperBankPatch = (cx: number, cz: number, rad: number) => {
    // Transitional hillside Bracken bank biased slightly earlier into glowing copper-gold & russet-amber (9410-9412.jpg!)
    emitBrackenLitter(cx, cz, rad, 1750);
    const golden = 2.39996323;

    const nFronds = Math.round(50 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.96;
      const wz = cz + Math.sin(a) * rad * rf * 0.96;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const hScale = mix(0.68, 1.20, Math.pow(ef, 0.68)) * rRange(0.90, 1.12);
      // Higher phenoSeed bias (copperBias = 0.65) gives natural emerald-to-copper tapestry transition!
      emitBrackenFrond(wx, microY(wx, wz, cx, cz, rad), wz, hScale, mix(0.76, 1.0, ef), 0.65, false);
    }
  };

  const buildSpringCroziersPatch = (cx: number, cz: number, rad: number) => {
    // Spring emergence stand: abundant tall fuzzy 3-pronged coiled fiddleheads (9409.jpg) + freshly unfurling fronds!
    emitBrackenLitter(cx, cz, rad, 1600);
    const golden = 2.39996323;

    const nCroziers = Math.round(54 * dens);
    for (let i = 0; i < nCroziers; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nCroziers));
      const a = i * golden + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 0.94;
      const wz = cz + Math.sin(a) * rad * rf * 0.94;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      emitBrackenCrozier(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.78, 1.24, ef));
    }

    const nYoung = Math.round(28 * dens);
    for (let i = 0; i < nYoung; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nYoung));
      const a = i * golden + 2.4 + (rng() - 0.5) * 0.58;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + Math.sin(a) * rad * rf * 0.92;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitBrackenFrond(wx, microY(wx, wz, cx, cz, rad), wz, mix(0.56, 0.90, ef), rRange(0.84, 1.0), 0.0, false);
    }
  };

  let centerX = 0, centerY = 0.56, centerZ = 0, radius = 2.05;
  let macroTarget: [number, number, number] = [0.22, 0.72, 0.24];

  if (view === 'blanket') {
    buildFoothillBlanketPatch(0, 0, 1.92);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 2.08;
    macroTarget = [0.24, 0.76, 0.24];
  } else if (view === 'solo') {
    buildHeroSoloClusterPatch(0, 0, 1.68);
    centerX = 0; centerY = 0.62; centerZ = 0; radius = 1.84;
    macroTarget = [0.16, 0.78, 0.18];
  } else if (view === 'copper') {
    buildAutumnCopperBankPatch(0, 0, 1.92);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 2.08;
    macroTarget = [0.22, 0.76, 0.24];
  } else if (view === 'croziers') {
    buildSpringCroziersPatch(0, 0, 1.78);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.92;
    macroTarget = [0.16, 0.48, 0.18];
  } else {
    buildFoothillBlanketPatch( -2.42,  2.05, 1.66);
    buildHeroSoloClusterPatch(  2.42,  2.05, 1.54);
    buildAutumnCopperBankPatch(-2.42, -2.05, 1.66);
    buildSpringCroziersPatch(   2.42, -2.05, 1.58);
    centerX = 0; centerY = 0.56; centerZ = 0; radius = 4.35;
    macroTarget = [-2.12, 0.72, 2.25];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BRACKEN_STRIDE,
    frondCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Foothill Sky, Peaty Slope Ground & Pure 3D ASCII Bracken Fern!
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
    sky = mix(uHorizonCol, vec3(0.08, 0.12, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  // Rising foothill peaty loam, short upland moss & rusty bracken-duff soil
  vec3 uplandMoss = mix(vec3(0.048, 0.140, 0.028), vec3(0.125, 0.220, 0.045), n1 * 0.6 + grit * 0.4);
  vec3 peatyDuff  = mix(vec3(0.075, 0.048, 0.022), vec3(0.155, 0.095, 0.042), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(uplandMoss, peatyDuff, smoothstep(0.32, 0.76, n2) * 0.56);

  float aut = smoothstep(0.58, 0.80, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.20, 0.11, 0.038), vec3(0.32, 0.16, 0.048), n2), aut * 0.68);
  col = mix(col, vec3(0.14, 0.09, 0.045), win * 0.60);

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

// --- 100% Pure 3D ASCII Bracken Fern Shader (Emerald Summer -> Glowing Copper-Gold Autumn!) ---
const PURE_BRACKEN_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..3), y=glyphId, z=size, w=flex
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

  // --- 1. SIGNATURE BRACKEN FERN PHENOLOGY (Spring Croziers -> Emerald Summer -> Copper-Gold Autumn -> Winter Rust!) ---
  float autStart = 0.54 - pSeed * 0.14;
  float copperPhase = smoothstep(autStart, autStart + 0.20, uSeason);
  float rustPhase   = smoothstep(0.76 - pSeed * 0.06, 0.90, uSeason);
  float win         = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5) {
    // kind=3: Spring fuzzy 3-pronged coiled fiddlehead croziers (peak Spring 0.06..0.34, unfurl away by Summer!)
    float emerge = smoothstep(0.05 + pSeed * 0.04, 0.13 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.26 + pSeed * 0.06, 0.38 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.45, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 0.5) {
    // Standing Bracken stipes (kind=1) & triangular tripinnate fronds (kind=2)
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }

    // Spring emergence unfurls fronds upward smoothly; late Winter frost collapses dead fronds lower into litter!
    float springGrow = mix(0.42, 1.0, smoothstep(0.14 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason));
    float winterCollapse = 1.0 - win * 0.44;
    pos.y *= springGrow * winterCollapse;
    if (uSeason < 0.12) {
      // Deep winter before spring croziers: fronds stay collapsed as rusty brown thatch
      pos.y *= 0.56;
    }

    if (kind > 1.5) {
      // Emerald Summer -> Radiant Copper-Gold & Burnt-Sienna Autumn (9410, 9411, 9412.jpg!)
      // Outer pinnule margins (high variant) burn to copper-amber slightly ahead of inner midrib!
      float edgeCopper = clamp(copperPhase * (0.80 + 0.42 * variant), 0.0, 1.0);
      vec3 goldenOchre = vec3(0.86, 0.52, 0.06);
      vec3 burnishedCopper = vec3(0.76, 0.32, 0.045);
      vec3 marginSienna = vec3(0.46, 0.16, 0.035);
      vec3 autTone = mix(goldenOchre, burnishedCopper, variant * 0.72 + pSeed * 0.28);
      autTone = mix(autTone, marginSienna, smoothstep(0.68, 1.0, variant) * 0.65);

      albedo = mix(albedo, autTone, edgeCopper * 0.94);
      // Late Autumn / Winter deepens to weathered chestnut-rust
      albedo = mix(albedo, vec3(0.32, 0.14, 0.045), max(rustPhase, win) * 0.84);
    } else {
      // Stipes & rachises turn warm golden-tan -> chestnut-brown in Autumn/Winter
      albedo = mix(albedo, vec3(0.54, 0.32, 0.08), copperPhase * 0.85);
      albedo = mix(albedo, vec3(0.26, 0.13, 0.05), max(rustPhase, win) * 0.80);
    }
  }

  // --- 2. GRACEFUL WAIST-HIGH BRACKEN FROND BILLOWING WIND ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.45 + pos.z * 0.72;
    float wave = sin(waveCoord - uTime * (1.55 + uWind * 2.9)) * 0.68
               + sin(waveCoord * 1.85 - uTime * (2.6 + uWind * 3.8) + pos.z * 1.35) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.015 + uWind * 0.17) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.18, bend * bend * 0.65);
  }

  albedo *= mix(1.0, 0.80, uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.30, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. TRANSLUCENT BACKLIT FERN FROND GLOW (Emerald in Summer, Glowing Amber-Copper in Autumn!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isFrond = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sss = (isFrond * 1.15 + (kind > 2.5 ? 0.65 : 0.20)) * (backLight * (0.24 + 0.32 * flex) + rimGlow * 0.14) * max(L.y + 0.26, 0.0);

  vec3 hemi = mix(vec3(0.008, 0.022, 0.006), uSkyCol * 0.32 + vec3(0.032, 0.068, 0.016), N.y * 0.5 + 0.5) * 0.38;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.16);
  // Warm golden-amber SSS in autumn, fresh luminous chartreuse-emerald SSS in summer!
  vec3 sssTint = mix(vec3(0.34, 0.72, 0.08), vec3(1.00, 0.52, 0.06), copperPhase);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (kind > 1.5 && kind < 2.5) ? 15.5 : ((kind < 1.5) ? 11.5 : 13.0);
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

const PURE_BRACKEN_FS = `#version 300 es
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
      // Crisp overlapping fern pinnule lamina
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Stout upright stipes, rachises & rusty ground litter
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.13 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      // Coiled fuzzy Spring fiddleheads
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.14 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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

export class BrackenFernLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BrackenLabState) => void;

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

  private cloud: GeneratedBrackenCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.30;
  private orbitDist = 3.5;
  private orbitTarget: [number, number, number] = [0, 0.58, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BrackenLabState = {
    seed: 20261218,
    view: 'blanket',
    seasonPhase: 0.44, // Emerald Summer peak (wide waist-high green fronds; switch to 0.72 for Copper-Gold Autumn!)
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BrackenLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Bracken Fern Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.fernProg = compileProgram(gl, PURE_BRACKEN_VS, PURE_BRACKEN_FS);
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
    this.cloud = generateBrackenFern(this.state.seed, this.state.view);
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
    const rng = createRng(99923);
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
    const strideBytes = BRACKEN_STRIDE * 4;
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

  public regenerate(newSeed?: number, newView?: BrackenView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateBrackenFern(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: BrackenView): void {
    this.regenerate(this.state.seed, view);
    // Auto-cue season when jumping to signature Copper Bank or Spring Croziers views!
    if (view === 'copper') {
      this.state.seasonPhase = 0.72;
      this.state.autoCycle = false;
      this.onUpdate?.(this.state);
    } else if (view === 'croziers') {
      this.state.seasonPhase = 0.18;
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

  public setWeather(w: BrackenWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BrackenTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BrackenAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BrackenCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.30;
      this.orbitDist = r * 1.72;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.32;
      this.orbitDist = 1.05;
    } else if (preset === 'under') {
      // Low stipe-level gaze peering under the waist-high triangular frond canopy!
      this.orbitTarget = [cx, cy * 0.72, cz];
      this.orbitYaw = 0.88;
      this.orbitPitch = 0.10;
      this.orbitDist = r * 1.32;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.84;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.45, 16.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.45, 16.0);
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

    // 2. Foothill Peaty Ground Disc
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

    // 3. 100% Pure 3D ASCII Bracken Fern Cloud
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
