// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 2. Waterline Herbs
// Waterline Herbs (wet darkened silt edges & shallow puddle rims right at the 0.0 m waterline):
//   1. Marsh Marigold (Caltha palustris — lush rosettes of large glossy kidney/heart-shaped scalloped emerald
//      leaves with pale radiating veins on hollow curving stalks, crowned by bright buttercup-gold 5-petal
//      waxy cup blossoms & dense golden stamen bosses in Spring!)
//   2. Water Mint (Mentha aquatica — square purplish-bronze branching stems rising from wet darkened silt,
//      paired with crinkled opposite ovate-serrated emerald-to-plum leaves & spherical pale lilac-mauve
//      terminal & axillary flower pompoms in Summer–Autumn!)
//   3. Watercress (Nasturtium officinale — creeping hollow succulent stems rooting directly in shallow flowing
//      water & wet silt, dense mats of glossy bright-emerald pinnate leaves with rounded terminal leaflets &
//      delicate white 4-petal crucifer blossom sprays!)
//   4. Brooklime (Veronica beccabunga — thick fleshy prostrate-to-ascending reddish-green succulent stems
//      hugging wet puddle rims, opposite glossy oblong-oval fleshy leaves & slender axillary racemes of bright
//      sky-blue 4-petal speedwell flowers with crisp white eyes!)
//   5. Mixed Waterline Rim (Default — curved darkened wet silt & river-cobble puddle rim right at y = 0.0 m
//      with golden Marsh Marigold & Water Mint lining the damp mud edge while glossy Watercress & Brooklime
//      mats creep directly out into the shallow shimmering water!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), wet darkened glistening silt & smooth dark river cobbles, animated translucent
//     multi-octave rippling stream/puddle water surface (y = 0.0 m), waxy wet specular sheen on glossy leaves
//     & golden petals, glistening waterline dew droplets & authentic 4-season riparian phenology!

export type WaterlineHerbView = 'all' | 'rim' | 'marigold' | 'mint' | 'watercress' | 'brooklime';
export type WaterlineHerbWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type WaterlineHerbTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type WaterlineHerbCamPreset = 'hero' | 'macro' | 'water' | 'top';
export type WaterlineHerbAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface WaterlineHerbLabState {
  seed: number;
  view: WaterlineHerbView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: WaterlineHerbWeather;
  timePreset: WaterlineHerbTimePreset;
  camPreset: WaterlineHerbCamPreset;
  asciiMode: WaterlineHerbAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  clusterCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y < 0.0 = wet submerged silt, dark cobbles & creeping aquatic roots!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = wet darkened glistening silt bank & dark wet river cobbles (variant < 0.45),
//                              hollow curving stalks, square purple-bronze Mint stems & fleshy Brooklime/Watercress
//                              creeping runners (>= 0.45)
//                          1 = lush glossy waterline leaves (waxy wet specular highlight!):
//                              variant < 0.28   -> Marsh Marigold large glossy kidney-shaped leaves
//                              0.28..0.54       -> Water Mint crinkled ovate serrated leaves (purple-flushed edges)
//                              0.54..0.78       -> Watercress bright glossy rounded pinnate leaflets
//                              >= 0.78          -> Brooklime thick fleshy glossy oval leaves
//                          2 = Marsh Marigold bright buttercup-gold 5-petal cup blossoms (< 0.60) & amber stamen boss (>= 0.60)
//                          3 = Water Mint spherical lilac-mauve / pale-pink globular flower pompoms
//                          4 = Delicate waterline blossoms:
//                              variant < 0.48   -> Watercress tiny crisp white 4-petal crucifer flower clusters
//                              >= 0.48          -> Brooklime bright sky-blue 4-petal flowers with tiny white eye
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const WATERLINE_HERB_STRIDE = 15;
export const PURE_ASCII_GLYPHS = '@#WM%&H|*+~:INv^';

function createRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >> 7), 61 | t)) ^ t;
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

export interface GeneratedWaterlineHerbCloud {
  data: Float32Array;
  pointCount: number;
  clusterCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateWaterlineHerbs(seed: number, view: WaterlineHerbView): GeneratedWaterlineHerbCloud {
  const rng = createRng(seed ^ 0x52c7a819);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let clusterCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.36 : 1.0;
  const radComp = isAll ? 1.22 : 1.0;
  const sqrtDens = Math.sqrt(dens);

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
  // SHARED HELPER 0: WET DARKENED SILT EDGE & SHALLOW PUDDLE RIM (-0.12 m to +0.13 m)
  //    (Dark saturated chocolate-charcoal alluvial mud & smooth wet river cobbles right at y = 0.0!)
  // ===========================================================================
  const emitWetSiltMargin = (
    cx: number, cz: number,
    rx: number, rz: number,
    crestY: number, subBaseY: number,
    budget: number, cobbleCount: number,
    crescentBiasZ: number, // negative pushes higher damp bank toward -Z while front +Z slopes underwater!
    pSeed: number
  ) => {
    const golden = 2.39996323;
    const nPts = Math.max(600, Math.round(budget * dens));
    const phase = rng() * Math.PI * 2;

    const evalBankY = (wx: number, wz: number): number => {
      const dx = (wx - cx) / Math.max(0.2, rx);
      const dz = (wz - cz) / Math.max(0.2, rz);
      const r = Math.hypot(dx, dz);
      const slopeBias = clamp(-dz * crescentBiasZ, -0.45, 0.45);
      const bank = smoothstepJS(1.06, 0.08, r - slopeBias * 0.42);
      const nM = fbm3(wx * 3.4 + 2.7, 0.2, wz * 3.4 - 1.9);
      const nF = fbm3(wx * 12.0 - 3.1, 0.5, wz * 12.0 + 4.5);
      return mix(subBaseY, crestY, Math.pow(bank, 0.78)) + (nM - 0.5) * 0.042 + (nF - 0.5) * 0.015;
    };

    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const ang = i * golden + (rng() - 0.5) * 0.30;
      const wobble = 1.0 + 0.14 * Math.sin(ang * 2.0 + phase) + 0.09 * Math.cos(ang * 3.0 - phase);
      const wx = cx + Math.cos(ang) * rx * wobble * rf;
      const wz = cz + Math.sin(ang) * rz * wobble * rf;
      const wy = evalBankY(wx, wz);
      const nF = fbm3(wx * 14.0 + 1.3, 0.4, wz * 14.0 - 2.1);

      // Darkened wet saturated silt right around 0.0 m waterline (classic dark rich riparian mud rim!)
      const wetDark = smoothstepJS(0.11, -0.02, wy);
      const baseTone = mix(0.042, 0.135, nF) * mix(1.0, 0.54, wetDark);
      pushPt(wx, wy, wz, (nF - 0.5) * 0.22, 0.97, (nF - 0.5) * 0.22,
        baseTone * 1.10, baseTone * 0.92, baseTone * 0.72,
        0, 2, rRange(0.015, 0.023), 0.0, pSeed, wy < 0.035 ? 0.12 : 0.28);
    }

    // Smooth wet dark river cobbles & glistening pebbles tucked along the 0.0 m waterline!
    const nCobbles = Math.max(6, Math.round(cobbleCount * sqrtDens));
    for (let c = 0; c < nCobbles; c++) {
      const ca = c * golden + rRange(-0.4, 0.4);
      const rf = mix(0.20, 0.84, rng());
      const px = cx + Math.cos(ca) * rx * rf;
      const pz = cz + Math.sin(ca) * rz * rf;
      const pyBase = evalBankY(px, pz) - 0.014;
      const crx = rRange(0.045, 0.105), cry = crx * rRange(0.36, 0.52), crz = crx * rRange(0.72, 1.10);
      const tone = mix(0.09, 0.24, rng());
      const cPts = Math.max(20, Math.round(44 * sqrtDens));
      for (let k = 0; k < cPts; k++) {
        const u = (k + rng()) / cPts;
        const phi = Math.acos(clamp(1.0 - u, 0, 1));
        const th = k * golden;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        const shade = mix(0.55, 1.08, sy);
        pushPt(px + sx * crx, pyBase + sy * cry, pz + sz * crz,
          sx * 0.55, Math.max(0.48, sy), sz * 0.55,
          tone * shade * 1.00, tone * shade * 0.98, tone * shade * 0.92,
          0, 2, rRange(0.010, 0.016), 0.0, pSeed, 0.22);
      }
    }

    return evalBankY;
  };

  // ===========================================================================
  // SPECIES 1: MARSH MARIGOLD (CALTHA PALUSTRIS)
  //    Large glossy kidney/heart-shaped scalloped leaves + bright buttercup-gold 5-petal cup blooms!
  // ===========================================================================
  const emitMarshMarigoldLeaf = (
    px: number, py: number, pz: number,
    yaw: number, tilt: number, rad: number,
    flex: number, pSeed: number
  ) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    // Outward leaf plane axes (tilted naturally away from rosette heart!)
    const fX = cy * ct, fY = -st, fZ = sy * ct;
    const sX = -sy,     sY = 0.0, sZ = cy;
    const [nX, nY, nZ] = normalize3(cy * st, ct, sy * st);

    const nPts = Math.max(26, Math.round(58 * sqrtDens));
    const golden = 2.39996323;
    const hue = rng();

    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      // Kidney/cordate sinus notch at the leaf base (theta in [-2.65, +2.65] -> unmistakable Marsh Marigold heart-kidney silhouette!)
      const ang = (i * golden) % (Math.PI * 2) - Math.PI;
      if (Math.abs(ang) > 2.68 && rf > 0.28) continue;

      // Cordate-reniform outline + delicate scalloped crenate margin teeth!
      const cordate = 0.68 + 0.34 * Math.cos(ang * 0.5) - 0.14 * Math.cos(ang * 2.0);
      const scallop = 1.0 + 0.055 * Math.cos(ang * 14.0) * smoothstepJS(0.70, 1.0, rf);
      const r = rf * rad * cordate * scallop;
      const lx = Math.cos(ang) * r + rad * 0.26; // Shift forward so petiole attaches cleanly inside basal sinus!
      const lz = Math.sin(ang) * r;
      // Gentle cupped depression in the leaf center catching light & water beads
      const cup = (rf * rf - 0.35) * 0.008;

      const wx = px + fX * lx + sX * lz + nX * cup;
      const wy = py + fY * lx + sY * lz + nY * cup;
      const wz = pz + fZ * lx + sZ * lz + nZ * cup;

      // Crisp pale radiating palmate veins on glossy deep-emerald Marsh Marigold leaf!
      const veinWave = Math.abs(Math.sin(ang * 3.5));
      const isVein = (rf < 0.76 && veinWave < 0.10);
      const sh = mix(0.74, 1.14, rf * 0.65 + hue * 0.35);
      const colR = (isVein ? 0.16 : mix(0.025, 0.075, rf)) * sh;
      const colG = (isVein ? 0.44 : mix(0.19,  0.38,  rf)) * sh;
      const colB = (isVein ? 0.04 : mix(0.018, 0.042, rf)) * sh;

      pushPt(wx, wy, wz, nX, nY, nZ, colR, colG, colB,
        1, rf > 0.85 ? 3 : 2, mix(0.0115, 0.0082, rf), flex, pSeed, 0.14);
    }
  };

  const emitMarshMarigoldBloom = (
    fx: number, fy: number, fz: number,
    yaw: number, tilt: number, scale: number,
    flex: number, pSeed: number
  ) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const [nX, nY, nZ] = normalize3(cy * st, ct, sy * st);
    const [uX, uY, uZ] = normalize3(cy * ct, -st, sy * ct);
    const [vX, vY, vZ] = normalize3(-sy, 0.0, cy);

    // 1. 5 Broad Overlapping Glossy Buttercup-Gold Cupped Petals (Caltha palustris signature!)
    const petLen = 0.032 * scale;
    const petMaxW = 0.024 * scale;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5.0) * Math.PI * 2 + yaw;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const dX = uX * ca + vX * sa, dY = uY * ca + vY * sa, dZ = uZ * ca + vZ * sa;
      const lX = -uX * sa + vX * ca, lY = -uY * sa + vY * ca, lZ = -uZ * sa + vZ * ca;

      for (let k = 1; k <= 5; k++) {
        const kt = k / 5.0;
        const cupUp = Math.pow(kt, 1.5) * 0.012 * scale; // Distinct golden cup bowl!
        const wEnv = Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.96);
        const halfW = petMaxW * 0.5 * clamp(wEnv, 0.25, 1.0);
        const cols = (k >= 2 && k <= 4) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.76);
          const wx = fx + dX * (kt * petLen) + lX * lat + nX * cupUp;
          const wy = fy + dY * (kt * petLen) + lY * lat + nY * cupUp;
          const wz = fz + dZ * (kt * petLen) + lZ * lat + nZ * cupUp;
          // Rich glossy buttercup-gold (warmer deep gold at petal base -> luminous sunlit yellow rim!)
          const r = mix(0.96, 1.00, kt);
          const g = mix(0.66, 0.88, kt);
          const b = mix(0.01, 0.06, kt);
          pushPt(wx, wy, wz, nX * 0.75 + dX * 0.25, Math.max(0.45, nY * 0.75 + dY * 0.25), nZ * 0.75 + dZ * 0.25,
            r, g, b, 2, 3, clamp(halfW * 1.15, 0.0068, 0.0125), flex, pSeed, 0.30);
        }
      }
    }

    // 2. Dense Fluffy Amber-Gold Stamen Boss in Center of the Golden Cup!
    const golden = 2.39996323;
    for (let s = 0; s < 14; s++) {
      const f = (s + 0.5) / 14.0;
      const rr = Math.sqrt(f) * 0.012 * scale;
      const a = s * golden;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lift = (0.007 + (1.0 - f) * 0.006) * scale;
      pushPt(
        fx + (uX * ca + vX * sa) * rr + nX * lift,
        fy + (uY * ca + vY * sa) * rr + nY * lift,
        fz + (uZ * ca + vZ * sa) * rr + nZ * lift,
        nX, nY, nZ, 0.94, 0.54, 0.03,
        2, 14, 0.0065 * scale, flex, pSeed, 0.82
      );
    }
  };

  const emitMarshMarigoldCluster = (
    cx: number, cz: number,
    evalBankY: (x: number, z: number) => number,
    rosetteCount: number
  ) => {
    const golden = 2.39996323;
    const nRos = Math.max(2, Math.round(rosetteCount * sqrtDens));
    for (let r = 0; r < nRos; r++) {
      clusterCount++;
      const pSeed = rng();
      const rf = (nRos === 1) ? 0.0 : Math.sqrt((r + 0.3) / nRos) * 0.42;
      const ra = r * golden + rRange(-0.4, 0.4);
      const rx = cx + Math.cos(ra) * rf;
      const rz = cz + Math.sin(ra) * rf;
      const ry = Math.max(-0.04, evalBankY(rx, rz) - 0.012);

      // 1. Lush radiating mound of 11-16 large glossy kidney-shaped Marsh Marigold leaves on curving hollow petioles!
      const nLeaves = Math.max(8, Math.round(rRange(12, 16) * sqrtDens));
      for (let l = 0; l < nLeaves; l++) {
        const lf = l / nLeaves;
        const la = l * golden + rRange(-0.25, 0.25);
        const ca = Math.cos(la), sa = Math.sin(la);
        const petLen = rRange(0.11, 0.24) * mix(0.75, 1.15, lf);
        const riseH = rRange(0.07, 0.21) * mix(1.15, 0.72, lf);
        // Hollow curved petiole stalk
        for (let k = 0; k < 8; k++) {
          const kt = k / 7.0;
          const sx = rx + ca * (kt * petLen);
          const sy = ry + Math.sin(kt * Math.PI * 0.55) * riseH;
          const sz = rz + sa * (kt * petLen);
          pushPt(sx, sy, sz, ca * 0.3, 0.94, sa * 0.3,
            0.09, 0.28, 0.05, 0, 7, 0.0072, kt * 0.14, pSeed, 0.72);
        }
        const tipX = rx + ca * petLen;
        const tipY = ry + Math.sin(Math.PI * 0.55) * riseH;
        const tipZ = rz + sa * petLen;
        emitMarshMarigoldLeaf(tipX, tipY, tipZ, la, rRange(0.28, 0.62), rRange(0.058, 0.092), 0.16, pSeed);
      }

      // 2. Branching flower stems rising right above the glossy foliage mound carrying bright golden cup blossoms!
      const nStems = Math.max(4, Math.round(rRange(6, 9) * sqrtDens));
      for (let s = 0; s < nStems; s++) {
        const sa = s * golden * 1.4 + rRange(-0.3, 0.3);
        const ca = Math.cos(sa), ss = Math.sin(sa);
        const stemH = rRange(0.20, 0.34);
        const outR = rRange(0.06, 0.20);
        for (let k = 0; k < 10; k++) {
          const kt = k / 9.0;
          pushPt(rx + ca * (kt * outR), ry + kt * stemH, rz + ss * (kt * outR),
            ca * 0.25, 0.95, ss * 0.25, 0.11, 0.32, 0.05, 0, 7, 0.0075, kt * 0.28, pSeed, 0.74);
        }
        const topX = rx + ca * outR, topY = ry + stemH, topZ = rz + ss * outR;
        emitMarshMarigoldBloom(topX, topY, topZ, sa, rRange(0.12, 0.36), rRange(0.96, 1.32), 0.32, pSeed);
        // Occasional twin secondary blossom fork!
        if (s % 2 === 0) {
          const ba = sa + 1.1;
          const bx = rx + ca * (outR * 0.65) + Math.cos(ba) * 0.055;
          const by = ry + stemH * 0.84;
          const bz = rz + ss * (outR * 0.65) + Math.sin(ba) * 0.055;
          emitMarshMarigoldBloom(bx, by, bz, ba, rRange(0.18, 0.42), rRange(0.84, 1.06), 0.28, pSeed);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: WATER MINT (MENTHA AQUATICA)
  //    Square purplish-bronze stems, crinkled opposite ovate leaves & spherical lilac-mauve flower pompoms!
  // ===========================================================================
  const emitMintLeaf = (
    px: number, py: number, pz: number,
    az: number, len: number, maxW: number,
    purpleFlush: number, flex: number, pSeed: number
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    const segs = 6;
    for (let k = 1; k <= segs; k++) {
      const kt = k / segs;
      const outD = kt * len;
      const archY = Math.sin(kt * Math.PI * 0.75) * (len * 0.16) - kt * kt * (len * 0.22);
      const wEnv = Math.sin(Math.pow(kt, 0.72) * Math.PI * 0.96);
      const halfW = maxW * 0.5 * clamp(wEnv, 0.22, 1.0);
      const cols = (k >= 2 && k <= 4) ? 3 : 1;
      for (let c = 0; c < cols; c++) {
        const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.78);
        const isEdge = (cols === 3 && c !== 1) || (k === segs);
        // Authentic crinkled deep emerald Water Mint with subtle purplish-bronze margins!
        const crinkle = 0.88 + 0.24 * Math.sin(kt * 16.0 + c * 2.1);
        const r = mix(0.055, 0.24, isEdge ? purpleFlush : purpleFlush * 0.35) * crinkle;
        const g = mix(0.28,  0.18, isEdge ? purpleFlush * 0.65 : 0.0) * crinkle;
        const b = mix(0.065, 0.14, isEdge ? purpleFlush : 0.0) * crinkle;
        pushPt(px + ca * outD + sx * lat, py + archY, pz + sa * outD + sz * lat,
          ca * 0.25, 0.94, sa * 0.25, r, g, b,
          1, k === segs ? 15 : 3, clamp(halfW * 1.15, 0.0055, 0.0115), flex, pSeed, 0.42);
      }
    }
  };

  const emitWaterMintPompom = (
    cx: number, cy: number, cz: number,
    rad: number, flex: number, pSeed: number
  ) => {
    const golden = 2.39996323;
    const nFlorets = Math.max(20, Math.round(42 * sqrtDens));
    for (let i = 0; i < nFlorets; i++) {
      const u = (i + rng()) / nFlorets;
      const phi = Math.acos(clamp(1.0 - 2.0 * u, -1.0, 1.0));
      const th = i * golden;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      const fuzz = 0.84 + 0.32 * rng();
      const rr = rad * fuzz;
      const outer = clamp(sy * 0.5 + 0.5, 0.0, 1.0);
      // Iconic pale lilac-mauve to soft rosy-lavender spherical Water Mint head!
      const r = mix(0.52, 0.82, outer);
      const g = mix(0.32, 0.60, outer);
      const b = mix(0.58, 0.92, outer);
      pushPt(cx + sx * rr, cy + sy * rr * 0.90, cz + sz * rr,
        sx, Math.max(-0.2, sy), sz, r, g, b,
        3, (i % 2 === 0) ? 14 : 15, rRange(0.0058, 0.0086), flex, pSeed, outer);
    }
  };

  const emitWaterMintPatch = (
    cx: number, cz: number,
    evalBankY: (x: number, z: number) => number,
    spreadR: number, stemCount: number
  ) => {
    const golden = 2.39996323;
    const nStems = Math.max(10, Math.round(stemCount * dens));
    clusterCount++;
    for (let i = 0; i < nStems; i++) {
      const pSeed = rng();
      const f = (i + rng()) / nStems;
      const rf = Math.sqrt(f) * spreadR;
      const a = i * golden + rRange(-0.35, 0.35);
      const bx = cx + Math.cos(a) * rf;
      const bz = cz + Math.sin(a) * rf;
      const by = Math.max(-0.05, evalBankY(bx, bz) - 0.014);

      const h = rRange(0.22, 0.44);
      const leanOut = rRange(0.04, 0.16);
      const leanA = a + rRange(-0.5, 0.5);
      const lCos = Math.cos(leanA), lSin = Math.sin(leanA);
      const purpleFlush = rRange(0.25, 0.82);

      // 1. Square purplish-bronze erect Water Mint stem!
      const sSegs = 16;
      for (let k = 0; k < sSegs; k++) {
        const kt = k / (sSegs - 1);
        const px = bx + lCos * (Math.pow(kt, 1.5) * leanOut);
        const py = by + kt * h;
        const pz = bz + lSin * (Math.pow(kt, 1.5) * leanOut);
        const flex = clamp(kt * kt * 0.45, 0.0, 0.55);
        pushPt(px, py, pz, lCos * 0.3, 0.92, lSin * 0.3,
          mix(0.24, 0.34, purpleFlush), mix(0.14, 0.22, 1.0 - purpleFlush), mix(0.14, 0.22, purpleFlush),
          0, 7, mix(0.0068, 0.0046, kt), flex, pSeed, 0.78);
      }

      // 2. Decussate (90-degree alternating opposite pairs!) crinkled ovate Water Mint leaves along the stem!
      const nPairs = Math.floor(rRange(4, 7));
      const baseLeafAz = rng() * Math.PI * 2;
      for (let n = 0; n < nPairs; n++) {
        const nt = mix(0.18, 0.84, n / Math.max(1, nPairs - 1));
        const px = bx + lCos * (Math.pow(nt, 1.5) * leanOut);
        const py = by + nt * h;
        const pz = bz + lSin * (Math.pow(nt, 1.5) * leanOut);
        const pairAz = baseLeafAz + n * (Math.PI * 0.5); // Strict mint decussate 90° twist!
        const lLen = rRange(0.042, 0.068) * mix(1.15, 0.72, nt);
        const lW = lLen * 0.62;
        const flex = clamp(nt * nt * 0.48, 0.04, 0.58);
        emitMintLeaf(px, py, pz, pairAz,           lLen, lW, purpleFlush, flex, pSeed);
        emitMintLeaf(px, py, pz, pairAz + Math.PI, lLen, lW, purpleFlush, flex, pSeed);
      }

      // 3. Spherical pale lilac-mauve Water Mint flower pompom at apex (+ lower axillary whorl on tall stems!)
      if (i % 4 !== 0) {
        const tx = bx + lCos * leanOut, ty = by + h + 0.010, tz = bz + lSin * leanOut;
        emitWaterMintPompom(tx, ty, tz, rRange(0.020, 0.030), 0.48, pSeed);
        if (h > 0.32 && (i % 2 === 0)) {
          const wt = 0.78;
          emitWaterMintPompom(
            bx + lCos * (Math.pow(wt, 1.5) * leanOut),
            by + wt * h,
            bz + lSin * (Math.pow(wt, 1.5) * leanOut),
            rRange(0.015, 0.022), 0.36, pSeed
          );
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 3: WATERCRESS (NASTURTIUM OFFICINALE)
  //    Lush creeping glossy bright-emerald pinnate mats rooting in shallow water + delicate white 4-petal flowers!
  // ===========================================================================
  const emitGlossyRoundLeaflet = (
    cx: number, cy: number, cz: number,
    radX: number, radZ: number, yaw: number,
    colR: number, colG: number, colB: number,
    leafVariant: number, flex: number, pSeed: number
  ) => {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    // 7-point tight solid glossy oval leaflet cluster (ZERO sparse dots!)
    const offsets: Array<[number, number]> = [
      [0.0, 0.0],
      [ 0.55,  0.0], [-0.55,  0.0],
      [ 0.32,  0.50], [ 0.32, -0.50],
      [-0.32,  0.50], [-0.32, -0.50],
    ];
    for (let k = 0; k < offsets.length; k++) {
      const lx = offsets[k][0] * radX;
      const lz = offsets[k][1] * radZ;
      const wx = cx + lx * cyaw - lz * syaw;
      const wz = cz + lx * syaw + lz * cyaw;
      const lift = (k === 0) ? 0.002 : 0.0;
      const sh = (k === 0) ? 1.12 : 0.96;
      pushPt(wx, cy + lift, wz, (lx / Math.max(0.01, radX)) * 0.2, 0.96, (lz / Math.max(0.01, radZ)) * 0.2,
        colR * sh, colG * sh, colB * sh,
        1, 3, clamp(Math.max(radX, radZ) * 0.58, 0.0055, 0.0125), flex, pSeed, leafVariant);
    }
  };

  const emitWatercressMat = (
    cx: number, cz: number,
    evalBankY: (x: number, z: number) => number,
    spreadR: number, runnerCount: number
  ) => {
    const golden = 2.39996323;
    const nRunners = Math.max(9, Math.round(runnerCount * dens));
    clusterCount++;

    for (let r = 0; r < nRunners; r++) {
      const pSeed = rng();
      const startA = r * golden + rRange(-0.4, 0.4);
      const startR = Math.sqrt((r + 0.3) / nRunners) * spreadR * 0.52;
      const sx0 = cx + Math.cos(startA) * startR;
      const sz0 = cz + Math.sin(startA) * startR;
      const dirA = startA + rRange(-0.55, 0.55);
      const runLen = rRange(0.24, 0.48);
      const cA = Math.cos(dirA), sA = Math.sin(dirA);
      const segs = 14;

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const wiggle = Math.sin(kt * 5.0 + r) * 0.032;
        const px = sx0 + cA * (kt * runLen) - sA * wiggle;
        const pz = sz0 + sA * (kt * runLen) + cA * wiggle;
        // Creeping prostrate runner hugs wet silt & shallow water surface, curving gently upward at the lush leafy tip!
        const bedY = Math.max(-0.02, evalBankY(px, pz));
        const tipLift = Math.pow(kt, 2.2) * rRange(0.08, 0.16);
        const py = Math.max(0.008, bedY + 0.012 + tipLift);
        const flex = clamp(0.08 + kt * 0.28, 0.06, 0.38);

        // Hollow succulent pale-green creeping Watercress stem
        pushPt(px, py, pz, 0.1, 0.98, 0.1, 0.14, 0.40, 0.08, 0, 7, 0.0068, flex, pSeed, 0.72);

        // Emit lush glossy pinnate Watercress leaf sprays (2-3 pairs of rounded leaflets + larger terminal leaflet!)
        if (k >= 2 && k % 2 === 0) {
          const leafAz = dirA + ((k % 4 === 0) ? 0.95 : -0.95) + rRange(-0.3, 0.3);
          const lCa = Math.cos(leafAz), lSa = Math.sin(leafAz);
          const lSx = -lSa, lSz = lCa;
          const rachisLen = rRange(0.065, 0.110);
          // 2 lateral leaflet pairs + 1 larger glossy rounded terminal leaflet
          for (let p = 0; p < 2; p++) {
            const pt = (p === 0) ? 0.36 : 0.70;
            const lx = px + lCa * (rachisLen * pt);
            const ly = py + 0.012 + pt * 0.020;
            const lz = pz + lSa * (rachisLen * pt);
            const lr = rRange(0.012, 0.018);
            emitGlossyRoundLeaflet(lx + lSx * (lr * 1.15), ly, lz + lSz * (lr * 1.15), lr, lr * 0.85, leafAz, 0.045, 0.34, 0.045, 0.66, flex, pSeed);
            emitGlossyRoundLeaflet(lx - lSx * (lr * 1.15), ly, lz - lSz * (lr * 1.15), lr, lr * 0.85, leafAz, 0.045, 0.34, 0.045, 0.66, flex, pSeed);
          }
          const termR = rRange(0.016, 0.024);
          emitGlossyRoundLeaflet(px + lCa * rachisLen, py + 0.030, pz + lSa * rachisLen, termR, termR * 0.92, leafAz, 0.055, 0.38, 0.050, 0.66, flex, pSeed);
        }

        // Delicate cluster of tiny crisp white 4-petal Watercress crucifer flowers at runner apex!
        if (k === segs - 1 && (r % 2 === 0)) {
          const nFlw = 6;
          for (let f = 0; f < nFlw; f++) {
            const fa = (f / nFlw) * Math.PI * 2 + pSeed * 5.0;
            const fr = rRange(0.008, 0.026);
            const fx = px + Math.cos(fa) * fr;
            const fy = py + rRange(0.026, 0.052);
            const fz = pz + Math.sin(fa) * fr;
            // 4 tiny crisp white petals + tiny pale yellow center
            for (let pet = 0; pet < 5; pet++) {
              const pa = (pet / 4.0) * Math.PI * 2;
              const pr = (pet === 0) ? 0.0 : 0.0068;
              pushPt(fx + Math.cos(pa) * pr, fy + (pet === 0 ? 0.002 : 0.0), fz + Math.sin(pa) * pr,
                0.08, 0.98, 0.08,
                pet === 0 ? 0.94 : 0.96, pet === 0 ? 0.84 : 0.98, pet === 0 ? 0.24 : 0.96,
                4, 8, pet === 0 ? 0.0042 : 0.0056, flex * 1.2, pSeed, 0.22); // variant < 0.48 => Watercress white blossom!
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: BROOKLIME (VERONICA BECCABUNGA)
  //    Fleshy glossy reddish-green succulent stems, opposite glossy oval leaves & bright sky-blue racemes!
  // ===========================================================================
  const emitBrooklimeMat = (
    cx: number, cz: number,
    evalBankY: (x: number, z: number) => number,
    spreadR: number, stemCount: number
  ) => {
    const golden = 2.39996323;
    const nStems = Math.max(9, Math.round(stemCount * dens));
    clusterCount++;

    for (let s = 0; s < nStems; s++) {
      const pSeed = rng();
      const startA = s * golden + rRange(-0.4, 0.4);
      const startR = Math.sqrt((s + 0.3) / nStems) * spreadR * 0.56;
      const sx0 = cx + Math.cos(startA) * startR;
      const sz0 = cz + Math.sin(startA) * startR;
      const dirA = startA + rRange(-0.5, 0.5);
      const runLen = rRange(0.22, 0.44);
      const cA = Math.cos(dirA), sA = Math.sin(dirA);
      const segs = 14;

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const px = sx0 + cA * (kt * runLen);
        const pz = sz0 + sA * (kt * runLen);
        const bedY = Math.max(-0.02, evalBankY(px, pz));
        // Thick fleshy creeping stem turning upward into a glossy leafy crown!
        const lift = Math.pow(kt, 1.9) * rRange(0.11, 0.22);
        const py = Math.max(0.010, bedY + 0.012 + lift);
        const flex = clamp(0.06 + kt * 0.26, 0.05, 0.36);

        // Thick glossy reddish-green succulent Brooklime stem!
        pushPt(px, py, pz, 0.1, 0.98, 0.1, 0.22, 0.26, 0.10, 0, 7, 0.0085, flex, pSeed, 0.78);

        // Opposite pairs of thick fleshy glossy oblong-oval Brooklime leaves!
        if (k >= 2 && k % 2 === 0) {
          const pairAz = dirA + Math.PI * 0.5 + (k % 4 === 0 ? 0.3 : -0.3);
          const lCa = Math.cos(pairAz), lSa = Math.sin(pairAz);
          const lLen = rRange(0.022, 0.032);
          const lW = lLen * 0.68;
          emitGlossyRoundLeaflet(px + lCa * (lLen * 0.95), py + 0.008, pz + lSa * (lLen * 0.95), lLen, lW, pairAz, 0.035, 0.30, 0.060, 0.88, flex, pSeed);
          emitGlossyRoundLeaflet(px - lCa * (lLen * 0.95), py + 0.008, pz - lSa * (lLen * 0.95), lLen, lW, pairAz, 0.035, 0.30, 0.060, 0.88, flex, pSeed);
        }

        // Slender ascending axillary racemes of bright SKY-BLUE 4-petal Veronica flowers with crisp white eye!
        if ((k === segs - 4 || k === segs - 2) && (s % 5 !== 0)) {
          const racAz = dirA + ((k === segs - 4) ? 0.85 : -0.85);
          const rCa = Math.cos(racAz), rSa = Math.sin(racAz);
          const racLen = rRange(0.075, 0.125);
          for (let m = 0; m < 6; m++) {
            const mt = m / 5.0;
            const rx = px + rCa * (mt * racLen * 0.65);
            const ry = py + 0.015 + mt * racLen * 0.85;
            const rz = pz + rSa * (mt * racLen * 0.65);
            pushPt(rx, ry, rz, 0.1, 0.98, 0.1, 0.14, 0.32, 0.10, 0, 7, 0.0038, flex * 1.1, pSeed, 0.76);
            if (m >= 2) {
              // 4-petal vibrant sky-blue Brooklime speedwell flower + crisp white center eye!
              for (let pet = 0; pet < 5; pet++) {
                const pa = (pet / 4.0) * Math.PI * 2 + m;
                const pr = (pet === 0) ? 0.0 : 0.0082;
                pushPt(rx + Math.cos(pa) * pr, ry + (pet === 0 ? 0.0025 : 0.0), rz + Math.sin(pa) * pr,
                  0.1, 0.96, 0.1,
                  pet === 0 ? 0.96 : 0.16, pet === 0 ? 0.98 : 0.52, pet === 0 ? 1.00 : 0.98,
                  4, 8, pet === 0 ? 0.0045 : 0.0068, flex * 1.2, pSeed, 0.76); // variant >= 0.48 => Brooklime sky-blue blossom!
              }
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 5: MIXED WATERLINE RIM (NATURAL ECOLOGICAL 0.0 m PUDDLE & STREAM MARGIN!)
  // ===========================================================================
  const buildMixedWaterlineRim = (cx: number, cz: number) => {
    const pSeed = rng();
    const evalBankY = emitWetSiltMargin(cx, cz, 1.38, 1.08, 0.13, -0.14, 4400, 18, 0.65, pSeed);
    // Damp inner darkened mud rim (-Z): bright golden Marsh Marigold clumps + upright lilac Water Mint!
    emitMarshMarigoldCluster(cx - 0.46, cz - 0.24, evalBankY, 3);
    emitWaterMintPatch(cx + 0.44, cz - 0.26, evalBankY, 0.52, 20);
    // Right at the 0.0 m shimmering water's edge (+Z): creeping glossy Watercress & sky-blue Brooklime mats!
    emitWatercressMat(cx - 0.34, cz + 0.34, evalBankY, 0.56, 16);
    emitBrooklimeMat(cx + 0.38, cz + 0.30, evalBankY, 0.54, 16);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 HERBS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.16, centerZ = 0, radius = 1.48;
  let macroTarget: [number, number, number] = [-0.36, 0.24, -0.14];

  if (view === 'rim') {
    buildMixedWaterlineRim(0, 0);
    centerX = 0; centerY = 0.16; centerZ = 0.04; radius = 1.56;
    macroTarget = [-0.38, 0.24, -0.16];
  } else if (view === 'marigold') {
    const evalY = emitWetSiltMargin(0, 0, 0.96, 0.84, 0.11, -0.12, 3200, 12, 0.55, rng());
    emitMarshMarigoldCluster(0, -0.06, evalY, 4);
    centerX = 0; centerY = 0.20; centerZ = 0.0; radius = 1.12;
    macroTarget = [0.06, 0.26, 0.10];
  } else if (view === 'mint') {
    const evalY = emitWetSiltMargin(0, 0, 0.96, 0.84, 0.12, -0.12, 3200, 12, 0.55, rng());
    emitWaterMintPatch(0, -0.04, evalY, 0.64, 34);
    centerX = 0; centerY = 0.24; centerZ = 0.0; radius = 1.14;
    macroTarget = [0.04, 0.34, 0.08];
  } else if (view === 'watercress') {
    const evalY = emitWetSiltMargin(0, 0, 1.02, 0.88, 0.08, -0.12, 3200, 12, 0.45, rng());
    emitWatercressMat(0, 0.04, evalY, 0.72, 26);
    centerX = 0; centerY = 0.12; centerZ = 0.04; radius = 1.16;
    macroTarget = [0.08, 0.16, 0.18];
  } else if (view === 'brooklime') {
    const evalY = emitWetSiltMargin(0, 0, 1.02, 0.88, 0.08, -0.12, 3200, 12, 0.45, rng());
    emitBrooklimeMat(0, 0.04, evalY, 0.70, 26);
    centerX = 0; centerY = 0.14; centerZ = 0.04; radius = 1.16;
    macroTarget = [0.06, 0.20, 0.16];
  } else {
    // All 4 Waterline Herbs cleanly spaced across the shallow shimmering puddle rim!
    const e1 = emitWetSiltMargin(-1.52,  1.32, 0.88, 0.76, 0.11, -0.12, 2600, 10, 0.5, rng());
    emitMarshMarigoldCluster(-1.52, 1.28, e1, 3);
    const e2 = emitWetSiltMargin( 1.52,  1.32, 0.88, 0.76, 0.12, -0.12, 2600, 10, 0.5, rng());
    emitWaterMintPatch(1.52, 1.28, e2, 0.58, 26);
    const e3 = emitWetSiltMargin(-1.52, -1.32, 0.90, 0.78, 0.08, -0.12, 2600, 10, 0.4, rng());
    emitWatercressMat(-1.52, -1.28, e3, 0.64, 20);
    const e4 = emitWetSiltMargin( 1.52, -1.32, 0.90, 0.78, 0.08, -0.12, 2600, 10, 0.4, rng());
    emitBrooklimeMat(1.52, -1.28, e4, 0.62, 20);
    centerX = 0; centerY = 0.16; centerZ = 0; radius = 2.86;
    macroTarget = [-1.48, 0.24, 1.38];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / WATERLINE_HERB_STRIDE,
    clusterCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Shimmering Shallow Puddle/Stream Water & Waterline Herbs!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.08, 0.10), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Crisp Multi-Octave Shallow Waterline & Puddle Rim Water (y = 0.0)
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

  vec2 p1 = vWorldPos.xz * vec2(4.6, 7.2) + vec2(uTime * 0.34, uTime * 0.15);
  vec2 p2 = vWorldPos.xz * vec2(11.5, 8.2) - vec2(uTime * 0.26, -uTime * 0.44);
  vec2 p3 = vWorldPos.xz * vec2(24.0, 20.0) + vec2(uTime * 0.56, -uTime * 0.38);
  float w1 = noise2(p1);
  float w2 = noise2(p2);
  float w3 = noise2(p3);
  float meniscus = sin(r * 18.0 - uTime * 2.2) * exp(-r * 0.65) * 0.12;

  float ripAmp = 0.14 + uWind * 0.16;
  float nx = ((w1 - 0.5) * 0.45 + (w2 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp + meniscus * (vWorldPos.x / max(r, 0.2));
  float nz = ((w2 - 0.5) * 0.45 - (w1 - 0.5) * 0.35 + (w3 - 0.5) * 0.20) * ripAmp + meniscus * (vWorldPos.z / max(r, 0.2));
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.16 + 0.84 * pow(1.0 - max(dot(N, V), 0.0), 3.6), 0.0, 0.94);

  float bedN = noise2(vWorldPos.xz * 7.0);
  vec3 shallowBed = mix(vec3(0.038, 0.056, 0.036), vec3(0.088, 0.098, 0.058), bedN);
  vec3 deepWater  = vec3(0.020, 0.078, 0.102);
  vec3 waterBody  = mix(shallowBed, deepWater, smoothstep(1.0, 5.8, r)) * (uSkyCol * 0.48 + uSunCol * max(L.y, 0.0) * 0.74);

  vec3 skyRefl = mix(uHorizonCol, uZenithCol, clamp(pow(max(R.y, 0.0), 0.52), 0.0, 1.0)) * 0.95;
  float sunGlint = pow(max(dot(R, L), 0.0), 86.0) * 1.75 + pow(max(dot(R, L), 0.0), 18.0) * 0.20;
  float waveSheen = smoothstep(0.60, 0.86, w2 * 0.55 + w3 * 0.45) * 0.15 * max(L.y + 0.2, 0.0);
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.78) + uSunCol * (sunGlint + waveSheen);

  float clumpRefl = exp(-r * r * 0.55) * 0.30;
  lit = mix(lit, vec3(0.022, 0.054, 0.024) * (uSkyCol * 0.6 + uSunCol * 0.3), clumpRefl);

  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.45);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.56, 0.25 + w3 * 0.34, uAtlas, uGlyphCount);

  float alpha = mix(0.60, 0.96, clamp(smoothstep(0.8, 4.5, r) + fresnel * 0.38, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Waterline Herbs Shader ---
const PURE_WATERLINE_VS = `#version 300 es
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

  float spr = smoothstep(0.04, 0.20, uSeason) * (1.0 - smoothstep(0.32, 0.44, uSeason));
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.86, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON WATERLINE HERB PHENOLOGY ---
  if (kind > 0.5 && kind < 1.5) {
    // kind=1: Glossy waterline leaves
    if (variant < 0.28) {
      // Marsh Marigold glossy kidney leaves: lush spring-summer emerald -> golden-olive autumn -> die back low in Winter
      albedo = mix(albedo, albedo * vec3(1.12, 1.18, 0.85), spr * 0.42);
      albedo = mix(albedo, vec3(0.46, 0.42, 0.10), aut * 0.76);
      float winDie = 1.0 - win * 0.82;
      sizeScale = winDie;
      pos.y = mix(pos.y, min(pos.y, 0.06), win * 0.75);
      if (sizeScale < 0.14) vDiscard = 1.0;
    } else if (variant < 0.54) {
      // Water Mint crinkled leaves: fresh spring green -> rich deep plum-bronze in Autumn -> dormant low in Winter
      albedo = mix(albedo, vec3(0.34, 0.14, 0.18), aut * 0.74);
      float winDie = 1.0 - win * 0.85;
      sizeScale = winDie;
      if (sizeScale < 0.12) vDiscard = 1.0;
    } else {
      // Watercress & Brooklime: semi-evergreen glossy mats thriving right at the 0.0 m waterline even in cool Winter!
      albedo = mix(albedo, albedo * vec3(1.12, 1.15, 0.88), spr * 0.35);
      albedo = mix(albedo, albedo * vec3(0.88, 0.94, 0.86), aut * 0.35);
      albedo = mix(albedo, albedo * vec3(0.72, 0.84, 0.78), win * 0.48);
    }
  } else if (kind > 1.5 && kind < 2.5) {
    // kind=2: Marsh Marigold bright buttercup-gold Spring blooms! (Peak Spring 0.08..0.46, fading smoothly by mid-Summer 0.54!)
    float bloomIn  = smoothstep(0.05 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason);
    float bloomOut = 1.0 - smoothstep(0.42 + pSeed * 0.05, 0.54 + pSeed * 0.05, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 2.5 && kind < 3.5) {
    // kind=3: Water Mint spherical lilac-mauve Summer–Autumn pompoms! (Emerges late Spring 0.30 -> peak Summer 0.44..0.78 -> fades 0.86!)
    float bloomIn  = smoothstep(0.28 + pSeed * 0.05, 0.40 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.76 + pSeed * 0.05, 0.86 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 3.5) {
    // kind=4: Watercress crisp white sprays (< 0.48) & Brooklime bright sky-blue racemes (>= 0.48): peak late Spring..Summer (0.18..0.74)!
    float bloomIn  = smoothstep(0.16 + pSeed * 0.05, 0.26 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.66 + pSeed * 0.05, 0.76 + pSeed * 0.04, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  }

  // --- 2. GENTLE WATERLINE BREEZE BOBBING ---
  if (flex > 0.001) {
    float wave = sin(pos.x * 3.8 + pos.z * 3.0 - uTime * (2.0 + uWind * 3.4));
    float sway = (0.004 + uWind * 0.042) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.48;
  }

  // --- 3. UNDERWATER ROOT/SILT DARKENING, GLOSSY WET SPECULAR & SNOW DUSTING ---
  float subDepth = clamp(-pos.y * 5.0, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.45, 0.56, 0.50), subDepth * 0.65);
  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.90), uWet * 0.48);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.45, 0.86, N.y) * smoothstep(0.015, 0.12, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.80);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isWetSilt = (kind < 0.5 && variant < 0.35) ? 1.0 : 0.0;
  float isLeaf    = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isGold    = (kind > 1.5 && kind < 2.5 && variant < 0.60) ? 1.0 : 0.0;
  float isMintFlw = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isSmallFlw = (kind > 3.5) ? 1.0 : 0.0;

  // Signature waxy glossy specular highlight on Marsh Marigold, Watercress & Brooklime leaves + glistening wet mud & buttercup petals!
  float glossSpec = (isLeaf * (0.40 + uWet * 0.32) + isGold * 0.48 + isWetSilt * (0.28 + uWet * 0.36))
                  * pow(max(dot(N, H), 0.0), isGold > 0.5 ? 24.0 : 18.0) * (1.0 - snowCoat);

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);
  float leafSss = isLeaf * (rim * 0.18 + backLight * 0.30) * max(L.y + 0.25, 0.0);
  float goldGlow = isGold * (rim * 0.25 + backLight * 0.52) * max(L.y + 0.25, 0.0);
  float mintGlow = isMintFlw * (rim * 0.35 + backLight * 0.32) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.018, 0.028, 0.020), uSkyCol * 0.34 + vec3(0.042, 0.058, 0.040), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.86, 0.96, 0.88) * glossSpec * uSunCol
           + vec3(0.24, 0.62, 0.12) * leafSss * uSunCol
           + vec3(1.00, 0.82, 0.06) * goldGlow * uSunCol
           + vec3(0.82, 0.64, 0.94) * mintGlow * uSunCol
           + vec3(0.42, 0.72, 1.00) * (isSmallFlw * rim * 0.22) * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.12);
  float maxPx = (kind < 0.5) ? 16.0 : ((isLeaf > 0.5) ? 13.5 : 11.5);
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

const PURE_WATERLINE_FS = `#version 300 es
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
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 2.5 && vKind < 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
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

export class WaterlineHerbsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WaterlineHerbLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private herbProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private herbVao: WebGLVertexArrayObject;
  private herbVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedWaterlineHerbCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.42;
  private orbitDist = 3.2;
  private orbitTarget: [number, number, number] = [0, 0.16, 0.04];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WaterlineHerbLabState = {
    seed: 20261227,
    view: 'rim',
    seasonPhase: 0.36, // Late-Spring flush: Golden Marsh Marigolds + white Watercress + sky-blue Brooklime + budding lilac Water Mint!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    clusterCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WaterlineHerbLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Waterline Herbs Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.herbProg = compileProgram(gl, PURE_WATERLINE_VS, PURE_WATERLINE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.herbVao = mkVao();
    this.herbVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateWaterlineHerbs(this.state.seed, this.state.view);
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
    const strideBytes = WATERLINE_HERB_STRIDE * 4;
    gl.bindVertexArray(this.herbVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.herbVbo);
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
    this.state.clusterCount = this.cloud.clusterCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: WaterlineHerbView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWaterlineHerbs(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: WaterlineHerbView): void {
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

  public setWeather(w: WaterlineHerbWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: WaterlineHerbTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: WaterlineHerbAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: WaterlineHerbCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.44;
      this.orbitDist = r * 2.18;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.48;
      this.orbitDist = 0.62;
    } else if (preset === 'water') {
      this.orbitTarget = [cx, cy * 0.72, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.68;
    } else {
      this.orbitTarget = [cx, cy * 0.4, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 2.08;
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
    let sunDir: [number, number, number] = [0.54, 0.58, 0.61];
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
      sunDir = [-0.62, 0.24, 0.75];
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
    const proj = perspectiveMat4(fovRad, aspect, 0.04, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.12 :
      this.state.weather === 'breeze' ? 0.42 :
      this.state.weather === 'rain' ? 0.56 :
      this.state.weather === 'snow' ? 0.30 : 0.96;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.18;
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

    // 2. 100% Pure 3D ASCII Waterline Herbs + Wet Darkened Silt & River Cobbles (drawn BEFORE water so submerged silt/roots peek through!)
    gl.disable(gl.BLEND);
    gl.useProgram(this.herbProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.herbProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.herbProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.herbProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.herbProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.herbVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 3. Shimmering Shallow Translucent Water Surface (y = 0.0)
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
