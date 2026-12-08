// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 1. Bracken Fern (Pteridium aquilinum)
// Wide, triangular, waist-high 3-pinnate fronds blanketing rising foothill slopes (emerald in summer, copper-gold in autumn)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stones/litter/stipes/rachises/pinnae/pinnules/fiddleheads:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 18-to-24 segment erect grooved stipes & arching rachises,
//     wide triangular (deltoid) tripinnate frond blades with 9-11 tapering opposite-to-subopposite
//     pinnae pairs & deeply lobed pinnules, tightly coiled fuzzy spring fiddleheads (crosiers),
//     flattened winter dead-bracken litter, and blazing emerald-to-copper-gold autumn phenology!
//   - 4 Distinct Ecological Foothill Bracken Forms (+ Cleanly Spaced All 4 Stands Showcase):
//       1. Foothill Blanket (Default): Waist-high interlocking Bracken Fern canopy (0.65-1.30 m)
//          blanketing a rising foothill slope with weathered granite stones & chestnut base litter.
//       2. Hero Fronds: Sculptural stand of full-size waist-high deltoid fronds showcasing the tall
//          bare grooved stipe, 3-pinnate triangular canopy geometry, pinnule lobing & spring crosiers.
//       3. Autumn Copper Slope: Sun-warmed upland bracken stand pre-tinted with early burnished copper,
//          burnt-sienna & amber-gold tips over upland dry grass wisps.
//       4. Woodland Edge: Taller, shade-stretched arching Bracken fronds (0.90-1.45 m) with deep
//          forest-emerald blades over mossy woodland-margin boulders.

export type BrackenView = 'all' | 'blanket' | 'hero' | 'copper' | 'woodland';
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
//                          0 = weathered foothill granite boulders (variant >= 0.72) &
//                              flattened chestnut dead-bracken ground litter (< 0.72)
//                          1 = unbroken 18-24 seg erect grooved Bracken stipes, arching central rachises,
//                              primary pinna costae & sparse upland grass wisps
//                          2 = wide triangular 3-pinnate Bracken frond pinnules & lobed emerald leaflets
//                              (variant = early-copper bias 0..1 for natural blotched autumn ignition!)
//                          3 = tightly coiled fuzzy silver-tan/russet spring fiddleheads (crosiers)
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

  // Plush crisp triangular fronds solo (~115k-135k pts), buttery mobile 60 FPS in All 4 Stands (~115k pts)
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

  // Multi-lobed organic colonial bracken stand mask
  const patchEdgeFactor = (wx: number, wz: number, cx: number, cz: number, rad: number): number => {
    const dx = wx - cx, dz = wz - cz;
    const dist = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const harmonic = 0.22 * Math.sin(ang * 2.0 + cx * 0.7) + 0.16 * Math.cos(ang * 3.0 - cz * 0.8);
    const nEdge = (fbm3(wx * 0.86 + 3.1, 0.2, wz * 0.86 - 2.7) - 0.5) * 0.46 + harmonic;
    const normD = dist / Math.max(0.5, rad * (1.0 + nEdge));
    return clamp(1.0 - Math.max(0, (normD - 0.30) / 0.74), 0, 1);
  };

  // Subtle rising foothill micro-slope inside patch
  const slopeY = (wx: number, wz: number, cx: number, cz: number, rad: number, tilt: number): number => {
    const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
    const hill = Math.max(0, (cz - wz) * tilt) * ef;
    const bump = Math.max(0, fbm3(wx * 0.95 + 2.1, 0.3, wz * 0.95 - 1.7) - 0.34) * 0.035;
    return hill + bump * ef;
  };

  // Weathered foothill granite / mossy woodland boulder tucked inside the bracken base
  const emitFoothillStone = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number, mossy: boolean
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
      const n2 = fbm3(cx + sx * 5.2 + 4.1, cy + sy * 5.6, cz + sz * 5.2 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.70) : sy * 0.32;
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
      const stone = mix(0.18, 0.36, n2 * 0.6 + n1 * 0.4);
      const isMoss = mossy && ny > 0.58 && n1 > 0.44;
      const r = isMoss ? mix(0.05, 0.14, n2) : stone * 0.98;
      const g = isMoss ? mix(0.24, 0.42, n2) : stone * 0.96;
      const b = isMoss ? mix(0.03, 0.06, n2) : stone * 0.90;
      pushPt(wx, wy, wz, nx, ny, nz, r, g, b,
        0, 2, rRange(0.016, 0.024), 0.0, rng(), 0.82);
    }
  };

  // Flattened chestnut/russet last-year dead-bracken litter & sparse upland grass wisps at the rhizome floor
  const emitBrackenFloorLitter = (cx: number, cz: number, rad: number, slopeTilt: number, litterCount: number, grassCount: number) => {
    const nLit = Math.round(litterCount * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nLit; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nLit));
      const a = i * golden + (rng() - 0.5) * 0.7;
      const wx = cx + Math.cos(a) * rad * rf * 1.12;
      const wz = cz + Math.sin(a) * rad * rf * 1.12;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.04) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, slopeTilt);
      const dir = rng() * Math.PI * 2;
      const ca = Math.cos(dir), sa = Math.sin(dir);
      const len = rRange(0.16, 0.34);
      const pSeed = rng();
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const sh = rRange(0.75, 1.12);
        pushPt(wx + ca * (t * len), gy + 0.008 + Math.sin(t * Math.PI) * 0.018, wz + sa * (t * len),
          ca * 0.15, 0.96, sa * 0.15,
          0.26 * sh, 0.13 * sh, 0.05 * sh,
          0, 11, rRange(0.014, 0.020), 0.04, pSeed, 0.35);
      }
    }

    const nGrass = Math.round(grassCount * dens);
    for (let i = 0; i < nGrass; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nGrass));
      const a = i * golden + 1.2 + (rng() - 0.5) * 0.65;
      const wx = cx + Math.cos(a) * rad * rf * 1.18;
      const wz = cz + Math.sin(a) * rad * rf * 1.18;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.03 || rng() > ef * 1.25) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, slopeTilt);
      const az = rng() * Math.PI * 2;
      const lx = Math.cos(az), lz = Math.sin(az);
      const bH = rRange(0.14, 0.34) * mix(0.45, 1.05, ef);
      const arch = bH * rRange(0.55, 0.98);
      const hue = rng();
      const pSeed = rng();
      const segs = 12;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const sh = mix(0.24, 1.08, Math.pow(t, 0.72));
        pushPt(wx + lx * (Math.pow(t, 1.45) * arch), gy + 0.002 + Math.sin(t * Math.PI * 0.62) * bH,
          wz + lz * (Math.pow(t, 1.45) * arch),
          lx * 0.24, 0.94, lz * 0.24,
          mix(0.03, 0.20, t) * (0.86 + hue * 0.24) * sh,
          mix(0.09, 0.34, t) * (0.88 + hue * 0.20) * sh,
          mix(0.015, 0.05, t) * sh,
          1, (k === segs - 1 ? 15 : 12), mix(0.0115, 0.006, t), Math.pow(t, 1.38) * 0.62, pSeed, hue);
      }
    }
  };

  // ===========================================================================
  // 1. SPRING FIDDLEHEAD (CROSIER — Tightly Coiled Fuzzy Silver-Tan/Russet Spiral!)
  // ===========================================================================
  const emitSpringFiddlehead = (wx: number, gy: number, wz: number, hScale: number) => {
    const pSeed = rng();
    const az = rng() * Math.PI * 2;
    const ca = Math.cos(az), sa = Math.sin(az);
    const stalkH = rRange(0.20, 0.44) * hScale;
    const lean = rRange(0.02, 0.08);
    const segs = 14;

    let tx = wx, ty = gy, tz = wz;
    for (let k = 0; k < segs; k++) {
      const t = (k + 0.10) / segs;
      tx = wx + ca * (lean * Math.pow(t, 1.4));
      ty = gy + 0.004 + t * stalkH;
      tz = wz + sa * (lean * Math.pow(t, 1.4));
      pushPt(tx, ty, tz, ca * 0.2, 0.95, sa * 0.2,
        mix(0.18, 0.36, t), mix(0.24, 0.34, t), mix(0.10, 0.18, t),
        3, 7, mix(0.014, 0.010, t) * hScale, Math.pow(t, 1.35) * 0.42, pSeed, 0.35);
    }

    // Tightly coiled Archimedean spiral head (2.2 turns of fuzzy silvery-russet crosier!)
    const spiralPts = 22;
    for (let m = 0; m < spiralPts; m++) {
      const mf = m / (spiralPts - 1);
      const ang = mf * Math.PI * 3.8 - 0.6;
      const rad = mix(0.036, 0.005, mf) * hScale;
      const px = tx + ca * (Math.cos(ang) * rad + 0.018 * hScale);
      const py = ty + Math.sin(ang) * rad + 0.016 * hScale;
      const pz = tz + sa * (Math.cos(ang) * rad + 0.018 * hScale);
      pushPt(px, py, pz, ca * 0.3, 0.90, sa * 0.3,
        mix(0.38, 0.56, mf), mix(0.34, 0.44, mf), mix(0.18, 0.24, mf),
        3, 0, mix(0.014, 0.009, mf) * hScale, 0.48, pSeed, 0.80);
    }
  };

  // ===========================================================================
  // 2. WAIST-HIGH WIDE TRIANGULAR (DELTOID) 3-PINNATE BRACKEN FERN FROND!
  //    * Erect bare grooved stipe (0.34-0.70 m) rising cleanly from underground rhizome
  //    * Forward-arching triangular rachis (0.50-0.96 m) tilted 35°-68° from vertical
  //    * 9-11 pairs of opposite-to-subopposite pinnae tapering linearly from wide basal wings
  //      (0.24-0.44 m per side -> 0.48-0.88 m total triangular base width!) to pointed apex
  //    * Deeply lobed oblong pinnules along each pinna with lush sunlit emerald tops & shaded undersides
  // ===========================================================================
  const emitBrackenFrond = (
    wx: number, gy: number, wz: number,
    hScale: number, sunMix: number, copperBias: number, detailScale: number
  ) => {
    frondCount++;
    const pSeed = rng();
    const hue = rng();
    const az = rng() * Math.PI * 2;
    const fx = Math.cos(az), fz = Math.sin(az); // Forward arch direction of triangular blade
    const rx = -fz, rz = fx;                    // Left-right wing axis perpendicular to blade

    // Authentic waist-high Bracken proportions: tall bare stipe + wide forward-arching triangular blade!
    const stipeH = rRange(0.34, 0.66) * hScale;
    const bladeLen = rRange(0.50, 0.92) * hScale;
    const maxWingHalf = bladeLen * rRange(0.46, 0.56); // Wide deltoid triangle (almost as wide as long!)
    const bladePitch = rRange(0.30, 0.64);             // Graceful forward canopy tilt (near-horizontal to arching!)
    const stipeLean = rRange(0.03, 0.12) * hScale;

    // 1. Unbroken 18-Segment Bare Erect Grooved Stipe (dark chestnut-olive base -> bright olive-green knee)
    const stipeSegs = 18;
    let kx = wx, ky = gy, kz = wz;
    for (let k = 0; k < stipeSegs; k++) {
      const t = (k + 0.08) / stipeSegs;
      const px = wx + fx * (stipeLean * Math.pow(t, 1.55));
      const py = gy + 0.002 + t * stipeH;
      const pz = wz + fz * (stipeLean * Math.pow(t, 1.55));
      kx = px; ky = py; kz = pz;
      const sh = mix(0.26, 1.05, t) * sunMix;
      pushPt(px, py, pz, fx * 0.18, 0.96, fz * 0.18,
        mix(0.16, 0.14, t) * sh, mix(0.12, 0.34, t) * sh, mix(0.05, 0.06, t) * sh,
        1, 7, mix(0.017, 0.0115, t) * hScale, Math.pow(t, 1.45) * 0.42, pSeed, copperBias);
    }

    // Helper: position along the forward-arching central rachis (u in 0..1)
    const rachisPos = (u: number): [number, number, number] => {
      // Smooth upward rise at knee transitioning into graceful arching horizontal canopy & slight tip droop
      const fwd = bladeLen * (u * 0.94);
      const lift = bladeLen * (bladePitch * Math.sin(u * Math.PI * 0.64) - 0.16 * u * u);
      return [kx + fx * fwd, ky + lift, kz + fz * fwd];
    };

    // 2. Unbroken 22-Segment Arching Central Rachis (pale chartreuse-green midrib spine)
    const rachisSegs = 22;
    for (let k = 0; k < rachisSegs; k++) {
      const u = k / (rachisSegs - 1);
      const [px, py, pz] = rachisPos(u);
      const flex = clamp(0.42 + u * 0.48, 0.42, 0.92);
      pushPt(px, py, pz, fx * 0.12, 0.98, fz * 0.12,
        0.24 * sunMix, 0.46 * sunMix, 0.10 * sunMix,
        1, 7, mix(0.0115, 0.0055, u) * hScale, flex, pSeed, copperBias);
    }

    // 3. 10 Pairs of Opposite-to-Subopposite Triangular Pinnae -> Secondary Pinnules & Lobed Leaflets!
    const nPairs = 10;
    for (let p = 0; p < nPairs; p++) {
      const pf = p / (nPairs - 1); // 0 = widest basal wing pair, 1 = pointed apex tip
      const uNode = mix(0.02, 0.96, Math.pow(pf, 0.94));
      // Classic Bracken triangular taper: huge basal pinnae tapering smoothly to a crisp deltoid point!
      const pinnaLen = maxWingHalf * Math.pow(1.0 - pf * 0.92, 0.96) * rRange(0.92, 1.08);
      if (pinnaLen < 0.025) continue;

      const [nx0, ny0, nz0] = rachisPos(uNode);
      const nodeFlex = clamp(0.44 + uNode * 0.46, 0.44, 0.92);
      // Pinnae sweep gently forward (18°-32° toward apex) & droop slightly at their outer tips
      const fwdSweep = mix(0.28, 0.56, pf);

      for (const side of [-1, 1]) {
        // Subopposite slight offset on upper pinnae for natural botanical asymmetry
        const subOff = (p > 2 && side > 0) ? 0.018 : 0.0;
        const [bx0, by0, bz0] = rachisPos(clamp(uNode + subOff, 0.0, 0.98));

        // Unit direction vector of this primary pinna wing
        const [pxDir, pyDir, pzDir] = normalize3(
          rx * side + fx * fwdSweep,
          mix(-0.08, 0.04, pf),
          rz * side + fz * fwdSweep
        );
        // Perpendicular pinnule axis along the blade plane
        const [qxDir, qyDir, qzDir] = normalize3(
          fx - rx * side * (fwdSweep * 0.35),
          0.08,
          fz - rz * side * (fwdSweep * 0.35)
        );

        // Primary Pinna Costa (rib)
        const costaSegs = Math.max(4, Math.round(pinnaLen * 28));
        for (let ck = 1; ck <= costaSegs; ck++) {
          const ct = ck / costaSegs;
          const droop = -ct * ct * pinnaLen * 0.14;
          pushPt(bx0 + pxDir * (ct * pinnaLen), by0 + pyDir * (ct * pinnaLen) + droop, bz0 + pzDir * (ct * pinnaLen),
            0.0, 0.98, 0.0, 0.22 * sunMix, 0.44 * sunMix, 0.09 * sunMix,
            1, 7, mix(0.0085, 0.005, ct) * hScale, clamp(nodeFlex + ct * 0.12, 0.44, 0.96), pSeed, copperBias);
        }

        // Secondary Pinnules along each Primary Pinna (longest at pinna base -> pointed pinna tip!)
        const nPinnules = Math.max(3, Math.round((pinnaLen / 0.036) * detailScale));
        for (let q = 0; q < nPinnules; q++) {
          const qf = (q + 0.35) / nPinnules;
          const distAlongPinna = qf * pinnaLen;
          const droopP = -qf * qf * pinnaLen * 0.14;
          const cx0 = bx0 + pxDir * distAlongPinna;
          const cy0 = by0 + pyDir * distAlongPinna + droopP;
          const cz0 = bz0 + pzDir * distAlongPinna;

          // Pinnule length tapers along the pinna (and basal pinnae carry the deepest 3-pinnate lobing!)
          const pinnuleLen = pinnaLen * mix(0.28, 0.09, Math.pow(qf, 0.85)) * mix(1.0, 0.62, pf);
          const segsPerPinnule = (pinnuleLen > 0.045) ? 4 : 2;

          for (const pSide of [-1, 1]) {
            for (let s = 1; s <= segsPerPinnule; s++) {
              const sf = s / segsPerPinnule;
              const jU = (rng() - 0.5) * 0.008;
              const jV = (rng() - 0.5) * 0.008;
              const reach = sf * pinnuleLen;
              const lx = cx0 + qxDir * (pSide * reach) + pxDir * (reach * 0.24 + jU);
              const ly = cy0 + qyDir * (pSide * reach) - sf * sf * 0.009 + (rng() - 0.5) * 0.004;
              const lz = cz0 + qzDir * (pSide * reach) + pzDir * (reach * 0.24 + jV);

              // Subtle natural canopy curvature normals
              const [nnx, nny, nnz] = normalize3(
                pxDir * (qf * 0.32) + qxDir * (pSide * 0.22),
                0.92,
                pzDir * (qf * 0.32) + qzDir * (pSide * 0.22)
              );

              // Lush emerald summer chlorophyll with deep shaded underside AO -> sunlit bright tips!
              const canopyAO = mix(0.48, 1.16, Math.pow(uNode * 0.45 + qf * 0.55, 0.60)) * sunMix;
              // Early copper-gold tip blotch variation on Autumn Copper Slope view
              const tipCopper = clamp((copperBias - 0.25) * 1.45 * (0.35 + 0.65 * qf) * (0.55 + 0.45 * hue), 0, 1);
              const baseR = mix(0.032, 0.115, hue);
              const baseG = mix(0.26, 0.44, hue);
              const baseB = mix(0.022, 0.055, hue);
              const r = mix(baseR, 0.68, tipCopper) * canopyAO;
              const g = mix(baseG, 0.32, tipCopper) * canopyAO;
              const b = mix(baseB, 0.045, tipCopper) * canopyAO;

              const ptSz = (0.0155 + 0.0075 * (1.0 - pf * 0.45) * (1.0 - sf * 0.32)) * hScale;
              const leafFlex = clamp(nodeFlex + qf * 0.14, 0.44, 0.98);
              // Store localized autumn ignition seed in variant so fronds turn copper-gold organically in waves!
              const autVar = clamp(copperBias * 0.55 + qf * 0.35 + (1.0 - pf) * 0.10, 0.0, 1.0);
              pushPt(lx, ly, lz, nnx, nny, nnz, r, g, b,
                2, (s === segsPerPinnule ? 14 : 3), ptSz, leafFlex, pSeed, autVar);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ECOLOGICAL BRACKEN FERN STAND FORMS!
  // ===========================================================================
  const buildFoothillBlanketPatch = (cx: number, cz: number, rad: number) => {
    const tilt = 0.14; // Gentle rising foothill slope
    emitFoothillStone(cx - 0.68, 0.0, cz + 0.56, 0.30, 0.13, 0.24, 0.4, 1500, false);
    emitBrackenFloorLitter(cx, cz, rad, tilt, 140, 1600);
    const golden = 2.39996323;

    const nFronds = Math.round(52 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + Math.sin(a) * rad * rf * 0.92;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, tilt);
      emitBrackenFrond(wx, gy, wz, mix(0.68, 1.14, ef), rRange(0.76, 1.0), rRange(0.05, 0.24), 1.0);
    }

    const nCrosiers = Math.round(18 * dens);
    for (let i = 0; i < nCrosiers; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nCrosiers));
      const a = i * golden + 2.1;
      const wx = cx + Math.cos(a) * rad * rf * 0.85;
      const wz = cz + Math.sin(a) * rad * rf * 0.85;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      emitSpringFiddlehead(wx, slopeY(wx, wz, cx, cz, rad, tilt), wz, mix(0.75, 1.10, ef));
    }
  };

  const buildHeroFrondsPatch = (cx: number, cz: number, rad: number) => {
    // Architectural showcase of 24 ultra-detailed waist-high triangular Bracken fronds & fiddleheads
    emitBrackenFloorLitter(cx, cz, rad, 0.04, 120, 1200);
    const golden = 2.39996323;

    const nFronds = Math.round(30 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.55;
      const wx = cx + Math.cos(a) * rad * rf * 0.86;
      const wz = cz + Math.sin(a) * rad * rf * 0.86;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.12) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, 0.04);
      emitBrackenFrond(wx, gy, wz, mix(0.84, 1.24, ef), rRange(0.80, 1.0), rRange(0.04, 0.18), 1.25);
    }

    const nCrosiers = Math.round(16 * dens);
    for (let i = 0; i < nCrosiers; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nCrosiers));
      const a = i * golden + 1.4;
      const wx = cx + Math.cos(a) * rad * rf * 0.78;
      const wz = cz + Math.sin(a) * rad * rf * 0.78;
      emitSpringFiddlehead(wx, slopeY(wx, wz, cx, cz, rad, 0.04), wz, rRange(0.85, 1.15));
    }
  };

  const buildAutumnCopperSlopePatch = (cx: number, cz: number, rad: number) => {
    const tilt = 0.16;
    emitFoothillStone(cx + 0.62, 0.0, cz + 0.52, 0.28, 0.11, 0.22, -0.5, 1300, false);
    emitBrackenFloorLitter(cx, cz, rad, tilt, 180, 1800);
    const golden = 2.39996323;

    const nFronds = Math.round(50 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.92;
      const wz = cz + Math.sin(a) * rad * rf * 0.92;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, tilt);
      // Warm early burnished copper-gold & amber-sienna slope glow!
      emitBrackenFrond(wx, gy, wz, mix(0.70, 1.14, ef), rRange(0.80, 1.0), rRange(0.48, 0.96), 1.0);
    }
  };

  const buildWoodlandEdgePatch = (cx: number, cz: number, rad: number) => {
    // Tall shade-stretched deep-emerald woodland-edge Bracken over mossy granite boulders!
    emitFoothillStone(cx - 0.52, 0.0, cz + 0.46, 0.34, 0.18, 0.28, 0.3, 1800, true);
    emitFoothillStone(cx + 0.58, 0.0, cz - 0.38, 0.26, 0.14, 0.22, -0.6, 1200, true);
    emitBrackenFloorLitter(cx, cz, rad, 0.06, 150, 1100);
    const golden = 2.39996323;

    const nFronds = Math.round(44 * dens);
    for (let i = 0; i < nFronds; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nFronds));
      const a = i * golden + (rng() - 0.5) * 0.62;
      const wx = cx + Math.cos(a) * rad * rf * 0.90;
      const wz = cz + Math.sin(a) * rad * rf * 0.90;
      const ef = patchEdgeFactor(wx, wz, cx, cz, rad);
      if (ef <= 0.10) continue;
      const gy = slopeY(wx, wz, cx, cz, rad, 0.06);
      emitBrackenFrond(wx, gy, wz, mix(0.86, 1.32, ef), rRange(0.70, 0.94), rRange(0.0, 0.14), 1.05);
    }

    const nCrosiers = Math.round(14 * dens);
    for (let i = 0; i < nCrosiers; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nCrosiers));
      const a = i * golden + 3.0;
      const wx = cx + Math.cos(a) * rad * rf * 0.80;
      const wz = cz + Math.sin(a) * rad * rf * 0.80;
      emitSpringFiddlehead(wx, slopeY(wx, wz, cx, cz, rad, 0.06), wz, rRange(0.85, 1.20));
    }
  };

  let centerX = 0, centerY = 0.56, centerZ = 0, radius = 1.98;
  let macroTarget: [number, number, number] = [0.22, 0.72, 0.20];

  if (view === 'blanket') {
    buildFoothillBlanketPatch(0, 0, 1.82);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 2.02;
    macroTarget = [0.22, 0.74, 0.18];
  } else if (view === 'hero') {
    buildHeroFrondsPatch(0, 0, 1.68);
    centerX = 0; centerY = 0.62; centerZ = 0; radius = 1.90;
    macroTarget = [0.16, 0.78, 0.16];
  } else if (view === 'copper') {
    buildAutumnCopperSlopePatch(0, 0, 1.80);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 2.00;
    macroTarget = [0.20, 0.74, 0.18];
  } else if (view === 'woodland') {
    buildWoodlandEdgePatch(0, 0, 1.78);
    centerX = 0; centerY = 0.66; centerZ = 0; radius = 1.98;
    macroTarget = [0.18, 0.84, 0.16];
  } else {
    buildFoothillBlanketPatch(  -2.36,  2.00, 1.56);
    buildHeroFrondsPatch(        2.36,  2.00, 1.48);
    buildAutumnCopperSlopePatch(-2.36, -2.00, 1.56);
    buildWoodlandEdgePatch(      2.36, -2.00, 1.54);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 4.35;
    macroTarget = [-2.12, 0.72, 2.12];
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
// Shaders — Pixel-ASCII Foothill Sky, Upland Soil & Pure 3D ASCII Bracken Fern!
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
    sky = mix(uHorizonCol, vec3(0.06, 0.10, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  // Rising foothill peaty loam & upland grass-moss carpet
  vec3 foothillTurf = mix(vec3(0.048, 0.155, 0.028), vec3(0.13, 0.24, 0.045), n1 * 0.6 + grit * 0.4);
  vec3 peatLitter   = mix(vec3(0.075, 0.045, 0.020), vec3(0.15, 0.088, 0.036), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(foothillTurf, peatLitter, smoothstep(0.36, 0.78, n2) * 0.48);

  float aut = smoothstep(0.60, 0.80, uSeason) * (1.0 - smoothstep(0.92, 0.99, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.24, 0.13, 0.04), vec3(0.36, 0.20, 0.05), n2), aut * 0.68);
  col = mix(col, vec3(0.14, 0.10, 0.05), win * 0.56);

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

// --- 100% Pure 3D ASCII Bracken Fern Shader (Emerald Summer -> Blazing Copper-Gold Autumn -> Winter Mat!) ---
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

  float isRock = (kind < 0.5 && variant >= 0.72) ? 1.0 : 0.0;

  // --- 1. SIGNATURE BRACKEN FERN PHENOLOGY (Spring Crosiers -> Emerald Summer -> Copper-Gold Autumn -> Winter Flattening!) ---
  float spr = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  // Staggered organic autumn copper-gold wave across fronds & outer pinnae tips!
  float autStart = 0.54 + pSeed * 0.08 - variant * 0.08;
  float aut = smoothstep(autStart, autStart + 0.16, uSeason);
  float win = clamp(smoothstep(0.84, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5) {
    // kind=3: Spring Fiddleheads (Crosiers) — peak Spring (0.08..0.34), unfurl & vanish by Summer!
    float emerge = smoothstep(0.06 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.28 + pSeed * 0.05, 0.38 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.45, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 0.5) {
    if (kind > 1.5 && uBareMode > 0.5) {
      vDiscard = 1.0;
    }
    // Fronds unroll rapidly from mid-Spring to full waist-high canopy in Summer, then flatten under winter frost!
    float springUnfurl = mix(0.34, 1.0, smoothstep(0.14 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason));
    float winterCollapse = mix(1.0, 0.34, win);
    pos.y *= springUnfurl * winterCollapse;
    // Slight forward slump when winter frost collapses the dead bracken canopy
    pos.x += win * flex * 0.18;

    if (kind > 1.5) {
      // Fresh lime-chartreuse unfurling spring fronds -> rich emerald summer -> blazing COPPER-GOLD autumn -> dark russet winter!
      albedo = mix(albedo, vec3(0.18, 0.54, 0.06), spr * 0.55);
      vec3 copperGold = mix(vec3(0.76, 0.42, 0.05), vec3(0.58, 0.20, 0.03), variant * 0.65 + pSeed * 0.35);
      albedo = mix(albedo, copperGold, aut * 0.94);
      albedo = mix(albedo, vec3(0.26, 0.13, 0.045), win * 0.88);
    } else {
      // Stipes & rachises turn warm bronze-tan in autumn & dark chestnut in winter
      albedo = mix(albedo, vec3(0.46, 0.24, 0.06), aut * 0.78);
      albedo = mix(albedo, vec3(0.22, 0.12, 0.05), win * 0.82);
    }
  }

  // --- 2. BROAD UMBRELLA-FROND FOOTHILL WIND WAVE ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.45 + pos.z * 0.72;
    float wave = sin(waveCoord - uTime * (1.65 + uWind * 3.0)) * 0.68
               + sin(waveCoord * 1.85 - uTime * (2.8 + uWind * 4.0) + pos.z * 1.35) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.016 + uWind * 0.18) * flex * gustEnv * (1.0 - win * 0.65);
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.20, bend * bend * 0.70);
  }

  albedo *= mix(1.0, (isRock > 0.5 ? 0.72 : 0.82), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. TRANSLUCENT BACKLIT EMERALD / COPPER-GOLD FROND SHADING ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isFrond = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;

  // Backlit Bracken fronds glow luminous emerald-gold in summer & fiery amber-copper in autumn!
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sss = (isFrond * 1.05 + (kind > 0.5 && kind < 1.5 ? 0.45 : 0.0)) *
              (backLight * (0.24 + 0.28 * flex) + rimGlow * 0.12) * max(L.y + 0.26, 0.0);

  vec3 foliHemi = mix(vec3(0.010, 0.024, 0.008), uSkyCol * 0.32 + vec3(0.032, 0.068, 0.016), N.y * 0.5 + 0.5) * 0.38;
  vec3 rockHemi = mix(vec3(0.04, 0.044, 0.042), uSkyCol * 0.38 + vec3(0.06, 0.064, 0.06), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(foliHemi, rockHemi, isRock);
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.18);
  vec3 sssTint = mix(vec3(0.32, 0.72, 0.10), vec3(1.00, 0.52, 0.08), aut);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (isRock > 0.5) ? 12.0 : ((isFrond > 0.5) ? 14.5 : 11.5);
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

    if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (vVariant >= 0.72) {
        if (dot(c, c) > 0.42) discard;
        outColor = vec4(mix(vColor * 0.74, min(vColor * 1.10 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
      } else {
        if (dot(c, c) > 0.34 && ink < 0.28) discard;
        outColor = vec4(mix(vColor * 0.78, min(vColor * 1.14 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
      }
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.11 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else if (vKind < 2.5) {
      // Feathery overlapping Bracken pinnules — crisp ASCII texture with organic notched silhouette!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38 && ink < 0.28) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Fuzzy spring crosier / fiddlehead coils
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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
  private brackenProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private brackenVao: WebGLVertexArrayObject;
  private brackenVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedBrackenCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.28;
  private orbitDist = 3.6;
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
    seasonPhase: 0.46, // Peak Emerald Summer waist-high foothill Bracken canopy!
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
    this.brackenProg = compileProgram(gl, PURE_BRACKEN_VS, PURE_BRACKEN_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.brackenVao = mkVao();
    this.brackenVbo = mkBuf();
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
    gl.bindVertexArray(this.brackenVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.brackenVbo);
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
      this.orbitPitch = 0.28;
      this.orbitDist = r * 1.76;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.24;
      this.orbitDist = 0.96;
    } else if (preset === 'under') {
      // Looking up through the translucent emerald / copper-gold triangular fern umbrella canopy!
      this.orbitTarget = [cx, cy + 0.14, cz];
      this.orbitYaw = 0.88;
      this.orbitPitch = 0.06;
      this.orbitDist = r * 1.32;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.38;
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
    let sunCol: [number, number, number] = [1.62, 1.55, 1.36];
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
      Math.max(0.16, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Foothill Ground Disc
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
    gl.useProgram(this.brackenProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.brackenProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.brackenProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.brackenProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.brackenProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.brackenProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.brackenProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.brackenProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.brackenVao);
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
