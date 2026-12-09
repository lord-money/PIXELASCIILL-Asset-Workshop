// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Lichens & Climbing Vines
// Unified Ultra-Hyper-Realistic Pure 3D ASCII Lab covering:
//   1. Rock Lichen (Crustose & Foliose — Rhizocarpon geographicum map lichen & Flavoparmelia shield rosettes
//      on exposed fractured limestone outcrops and boulders — 9539, 9540, 9541.jpg)
//   2. Hanging Tree Lichen (Usnea / Old Man's Beard — delicate pale sage-green wispy filamentous strands
//      draped from damp oak & willow branches — 9542, 9543, 9544.jpg)
//   3. English Ivy & Wild Clematis (Hedera helix dark glossy veined 5-lobed evergreen vines + Clematis vitalba
//      braided looping woody lianas spiraling up mature furrowed tree trunks — 9545, 9548.jpg)
//   4. Cliff Ivy Cascade (Dark glossy English Ivy blankets & hanging free-swinging vine streamers spilling
//      down rugged fractured limestone ledges & overhangs — 9546, 9547.jpg)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), multi-plane chiseled limestone & deeply furrowed living trunks with tapering upper
//     boughs (ZERO flat sawed-off stumps or oval pancakes!), Voronoi-cracked chartreuse map-lichen mosaics with
//     jet-black prothallus borders, raised ruffled pale-sage foliose rosettes, backlit filamentous Usnea curtains,
//     true 5-lobed palmate veined glossy English Ivy leaves, dramatic looping braided Clematis lianas, Summer
//     creamy star blossoms, Autumn/Winter silky feathery Clematis seed plumes & full 4-season phenology!

export type LichenVineView = 'all' | 'rock' | 'usnea' | 'trunk' | 'cliff';
export type LichenVineWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type LichenVineTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type LichenVineCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type LichenVineAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface LichenVineLabState {
  seed: number;
  view: LichenVineView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: LichenVineWeather;
  timePreset: LichenVineTimePreset;
  camPreset: LichenVineCamPreset;
  asciiMode: LichenVineAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  specimenCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = substrate: fractured limestone rock (variant < 0.35), deeply furrowed tree bark
//                              (0.35..0.62), woody clinging Ivy stems & braided looping Clematis lianas (0.62..0.85),
//                              fallen russet oak leaf litter (>= 0.85)
//                          1 = Rock Lichen (Crustose chartreuse map-lichen areoles + black prothallus + pale
//                              silver-grey crustose plates & raised ruffled pale-sage Foliose shield rosettes!)
//                          2 = Hanging Tree Lichen (Usnea / Old Man's Beard — delicate pale sage-green wispy
//                              filamentous beard strands & branching side-fibrils with backlit rim translucency!)
//                          3 = English Ivy & Wild Clematis foliage:
//                              variant < 0.58  -> Dark glossy evergreen English Ivy 5-lobed palmate veined leaves
//                                                 (variant 0.42..0.58 = pale mint-white leaf veins!)
//                              variant >= 0.58 -> Deciduous Wild Clematis & host oak/willow leaves (turn golden in Autumn, drop in Winter!)
//                          4 = Phenological accents:
//                              variant < 0.35  -> Creamy-white 4-petal Summer Wild Clematis star blossoms
//                              0.35..0.72      -> Fluffy silver-white silky Autumn/Winter Clematis seed plumes ("Old Man's Beard"!)
//                              >= 0.72         -> Dark glossy blue-black Autumn/Winter English Ivy berry clusters
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const LICHEN_VINE_STRIDE = 15;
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

// 3D Worley / cellular distance for Map Lichen (Rhizocarpon geographicum) cracked mosaic & black prothallus borders! (9539.jpg!)
function worleyBorder3(x: number, y: number, z: number): { d1: number; edge: number; cellId: number } {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let d1 = 9.0, d2 = 9.0, bestId = 0.0;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = ix + dx, cy = iy + dy, cz = iz + dz;
        const jx = cx + hash3(cx, cy, cz) * 0.82 + 0.09;
        const jy = cy + hash3(cx + 31, cy + 17, cz + 53) * 0.82 + 0.09;
        const jz = cz + hash3(cx + 71, cy + 43, cz + 11) * 0.82 + 0.09;
        const dd = Math.hypot(x - jx, y - jy, z - jz);
        if (dd < d1) {
          d2 = d1;
          d1 = dd;
          bestId = hash3(cx + 101, cy + 211, cz + 307);
        } else if (dd < d2) {
          d2 = dd;
        }
      }
    }
  }
  return { d1, edge: d2 - d1, cellId: bestId };
}

export interface GeneratedLichenVineCloud {
  data: Float32Array;
  pointCount: number;
  specimenCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateLichensAndVines(seed: number, view: LichenVineView): GeneratedLichenVineCloud {
  const rng = createRng(seed ^ 0x62a9f41d);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let specimenCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.36 : 1.0;
  const radComp = isAll ? 1.20 : 1.0;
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
  // HELPER 1: RAISED RUFFLED FOLIOSE SHIELD LICHEN ROSETTE (Flavoparmelia / Parmelia — exact 9540, 9541.jpg!)
  // ===========================================================================
  const emitFolioseRosette = (
    cx: number, cy: number, cz: number,
    nx: number, ny: number, nz: number,
    rad: number, seafoamTint: number, pSeed: number
  ) => {
    // Tangent frame on the rock face
    const refX = Math.abs(ny) < 0.85 ? 0 : 1;
    const refY = Math.abs(ny) < 0.85 ? 1 : 0;
    const refZ = 0;
    const [uX, uY, uZ] = normalize3(ny * refZ - nz * refY, nz * refX - nx * refZ, nx * refY - ny * refX);
    const [vX, vY, vZ] = normalize3(ny * uZ - nz * uY, nz * uX - nx * uZ, nx * uY - ny * uX);

    const lobeFreq = Math.floor(rRange(7, 11));
    const phase = rng() * Math.PI * 2;
    const nPts = Math.max(95, Math.round(320 * dens));
    const golden = 2.39996323;

    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const ang = i * golden * 1.4 + (rng() - 0.5) * 0.22;

      // Deeply scalloped leafy radiating lobes + secondary sub-lobes (exact 9540, 9541.jpg!)
      const lobe1 = 0.78 + 0.22 * Math.cos(ang * lobeFreq + phase);
      const lobe2 = 1.0 + 0.10 * Math.sin(ang * (lobeFreq * 2.0) - phase * 1.3);
      const maxR = rad * lobe1 * lobe2;
      const r = rf * maxR;
      const ca = Math.cos(ang), sa = Math.sin(ang);

      // Subtle leafy overlap & slightly upturned scalloped rim (creates authentic dark rim drop-shadow! 9541.jpg!)
      const rimCurl = smoothstepJS(0.68, 1.0, rf) * 0.011;
      const centerWrinkle = (1.0 - rf) * (0.006 + 0.008 * Math.sin(r * 42.0 + ang * 3.0));
      const lift = 0.007 + rimCurl + centerWrinkle;

      const px = cx + (uX * ca + vX * sa) * r + nx * lift;
      const py = cy + (uY * ca + vY * sa) * r + ny * lift;
      const pz = cz + (uZ * ca + vZ * sa) * r + nz * lift;

      // Dark rhizine underside shadow right beneath the curled outer margin (9541.jpg!)
      if (rf > 0.88 && (i % 4 === 0)) {
        pushPt(px - nx * 0.005, py - ny * 0.005, pz - nz * 0.005, nx, ny, nz,
          0.035, 0.038, 0.032, 1, 0, 0.011, 0.0, pSeed, 0.05);
      }

      // Color gradient: slightly warmer olive-tan granular soredia center -> crisp pale sage-mint / seafoam outer lobes (9540, 9541.jpg!)
      const nTex = fbm3(px * 18.0, py * 18.0, pz * 18.0);
      const outer = smoothstepJS(0.28, 0.92, rf);
      const sh = mix(0.82, 1.12, nTex) * mix(0.84, 1.08, outer);
      const colR = mix(mix(0.46, 0.56, seafoamTint), mix(0.62, 0.68, seafoamTint), outer) * sh;
      const colG = mix(mix(0.50, 0.62, seafoamTint), mix(0.72, 0.78, seafoamTint), outer) * sh;
      const colB = mix(mix(0.34, 0.52, seafoamTint), mix(0.54, 0.66, seafoamTint), outer) * sh;

      pushPt(px, py, pz, nx, ny, nz, colR, colG, colB,
        1, rf > 0.78 ? 3 : 2, mix(0.010, 0.0078, rf), 0.0, pSeed, mix(0.45, 0.92, outer));
    }
  };

  // ===========================================================================
  // HELPER 2: DELICATE HANGING USNEA / OLD MAN'S BEARD FILAMENTOUS CURTAIN (9542, 9543, 9544.jpg!)
  // ===========================================================================
  const emitUsneaBeardCluster = (
    ax: number, ay: number, az: number,
    length: number, topSpread: number, strandCount: number,
    pSeed: number
  ) => {
    const nStrands = Math.max(4, Math.round(strandCount * sqrtDens));
    for (let s = 0; s < nStrands; s++) {
      const a = (s / nStrands) * Math.PI * 2 + rng() * 0.8;
      const rr = Math.sqrt(rng()) * topSpread;
      const sx0 = ax + Math.cos(a) * rr;
      const sy0 = ay + rRange(-0.018, 0.018);
      const sz0 = az + Math.sin(a) * rr;
      const sLen = length * (s === 0 ? 1.0 : rRange(0.48, 1.04));
      const segs = Math.max(16, Math.round(sLen * 44.0));
      const driftX = rRange(-0.045, 0.045);
      const driftZ = rRange(-0.045, 0.045);
      const wavePh = rng() * Math.PI * 2;
      const hue = rng();

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const taper = Math.pow(1.0 - kt, 0.55); // Classic tapering Usnea beard silhouette (9543.jpg!)
        const wiggle = Math.sin(kt * 9.5 + wavePh) * 0.014 * (0.3 + 0.7 * kt);
        const wx = sx0 + (driftX * kt + wiggle) * (0.45 + 0.55 * taper);
        const wy = Math.max(0.04, sy0 - kt * sLen);
        const wz = sz0 + (driftZ * kt + Math.cos(kt * 8.0 + wavePh) * 0.012) * (0.45 + 0.55 * taper);

        // Pale silvery sage-green / muted lime-cream Usnea tone (slightly darker olive-sage at branch anchor, luminous pale mint-cream along gossamer tips!)
        const lum = mix(0.68, 1.12, kt * 0.65 + hue * 0.35);
        const r = mix(0.40, 0.62, kt * 0.6 + hue * 0.4) * lum;
        const g = mix(0.50, 0.72, kt * 0.5 + hue * 0.5) * lum;
        const b = mix(0.34, 0.50, kt * 0.6 + hue * 0.4) * lum;

        const ptSize = mix(0.0085, 0.0044, kt);
        const flex = clamp(0.08 + kt * 0.88, 0.06, 0.96);
        const gId = (k % 3 === 0) ? 7 : ((k % 3 === 1) ? 14 : 15);
        pushPt(wx, wy, wz, Math.cos(a) * 0.6, 0.25, Math.sin(a) * 0.6,
          r, g, b, 2, gId, ptSize, flex, pSeed, clamp(0.25 + kt * 0.75, 0, 1));

        // Delicate perpendicular feathery side-fibrils branching off main Usnea cords (exact 9543.jpg macro web!)
        if (k > 1 && k < segs - 1 && (k % 2 === 0) && rng() < 0.72) {
          const fa = rng() * Math.PI * 2;
          const fLen = rRange(0.014, 0.036) * (0.4 + 0.6 * taper);
          for (let f = 1; f <= 2; f++) {
            const ff = f * 0.5;
            pushPt(wx + Math.cos(fa) * fLen * ff, wy - fLen * ff * 0.55, wz + Math.sin(fa) * fLen * ff,
              Math.cos(fa) * 0.7, 0.30, Math.sin(fa) * 0.7,
              r * 1.06, g * 1.08, b * 1.05,
              2, 14, ptSize * 0.78, flex, pSeed, clamp(0.45 + kt * 0.55, 0, 1));
          }
        }
      }
    }
  };

  // ===========================================================================
  // HELPER 3: TRUE 5-LOBED PALMATE GLOSSY VEINED ENGLISH IVY LEAF (Hedera helix — 9545, 9546, 9547.jpg!)
  // ===========================================================================
  const emitEnglishIvyLeaf = (
    px: number, py: number, pz: number,
    outX: number, outY: number, outZ: number,
    leafLen: number, leafAge: number, flex: number, pSeed: number
  ) => {
    const [nx, ny, nz] = normalize3(outX, outY + 0.35, outZ);
    // Forward leaf tip direction points slightly outward & downward (cascading overlapping shingled shingle-look!)
    const [fwdX, fwdY, fwdZ] = normalize3(outX * 0.85, -0.45 + rRange(-0.22, 0.26), outZ * 0.85);
    const [sideX, sideY, sideZ] = normalize3(ny * fwdZ - nz * fwdY, nz * fwdX - nx * fwdZ, nx * fwdY - ny * fwdX);

    // 5-lobed palmate star profile: central long tip + 2 mid-lateral lobes + 2 smaller basal ears!
    const lobeAngles = [0.0, 0.68, -0.68, 1.38, -1.38];
    const lobeLens   = [1.00, 0.72, 0.72, 0.44, 0.44];

    // Dark glossy evergreen forest-jade for mature leaves, brighter chartreuse-emerald for fresh young leaves (9545.jpg!)
    const baseR = mix(0.032, 0.14, leafAge);
    const baseG = mix(0.165, 0.42, leafAge);
    const baseB = mix(0.024, 0.042, leafAge);

    // Short petiole stalk connecting stem to leaf base
    pushPt(px, py, pz, nx, ny, nz, 0.08, 0.22, 0.03, 0, 7, 0.0052, flex * 0.5, pSeed, 0.72);

    const bpx = px + fwdX * (leafLen * 0.12) + nx * 0.010;
    const bpy = py + fwdY * (leafLen * 0.12) + ny * 0.010;
    const bpz = pz + fwdZ * (leafLen * 0.12) + nz * 0.010;

    for (let l = 0; l < 5; l++) {
      const ca = Math.cos(lobeAngles[l]), sa = Math.sin(lobeAngles[l]);
      const dirX = fwdX * ca + sideX * sa;
      const dirY = fwdY * ca + sideY * sa;
      const dirZ = fwdZ * ca + sideZ * sa;
      const lLen = leafLen * lobeLens[l];
      const steps = l === 0 ? 4 : (l < 3 ? 3 : 2);
      for (let k = 1; k <= steps; k++) {
        const kt = k / steps;
        const wx = bpx + dirX * (lLen * kt);
        const wy = bpy + dirY * (lLen * kt);
        const wz = bpz + dirZ * (lLen * kt);
        // Signature pale whitish-mint radiating veins on English Ivy! (variant 0.48 marks veins!)
        const isVein = (l < 3 && k === 1);
        const r = isVein ? mix(baseR, 0.42, 0.62) : baseR * mix(0.86, 1.18, kt);
        const g = isVein ? mix(baseG, 0.66, 0.62) : baseG * mix(0.88, 1.16, kt);
        const b = isVein ? mix(baseB, 0.28, 0.62) : baseB * mix(0.86, 1.15, kt);
        const rad = leafLen * mix(0.24, 0.13, kt) * (l < 3 ? 1.0 : 0.85);
        pushPt(wx, wy, wz, nx, ny, nz, r, g, b,
          3, k === steps ? 15 : 3, rad, flex, pSeed, isVein ? 0.50 : mix(0.08, 0.36, kt));
      }
    }
  };

  // ===========================================================================
  // HELPER 4: WILD CLEMATIS PINNATE LEAFLET SPRAY + SUMMER STAR FLOWERS + SILKY SEED PLUMES (9548.jpg!)
  // ===========================================================================
  const emitClematisNode = (
    px: number, py: number, pz: number,
    outX: number, outY: number, outZ: number,
    scale: number, flex: number, pSeed: number,
    withBlossomOrPlume: boolean
  ) => {
    const [dx, dy, dz] = normalize3(outX, outY + 0.25, outZ);
    const [sx, sy, sz] = normalize3(-dz, 0, dx);
    // 5 airy ovate pinnate leaflets along a slender twining petiole
    for (let k = 0; k < 5; k++) {
      const side = (k === 4) ? 0 : ((k % 2 === 0) ? -1 : 1);
      const along = (k === 4) ? 1.0 : ((k < 2) ? 0.38 : 0.72);
      const lx = px + dx * (scale * 0.14 * along) + sx * (side * scale * 0.055);
      const ly = py + dy * (scale * 0.14 * along) + 0.012;
      const lz = pz + dz * (scale * 0.14 * along) + sz * (side * scale * 0.055);
      for (let m = 0; m < 2; m++) {
        const mf = m * 0.5;
        pushPt(lx + dx * (mf * 0.032), ly + mf * 0.008, lz + dz * (mf * 0.032),
          dx * 0.3, 0.94, dz * 0.3,
          mix(0.14, 0.24, mf), mix(0.42, 0.56, mf), mix(0.04, 0.07, mf),
          3, 3, 0.014 * scale, flex, pSeed, 0.75); // variant >= 0.58 => deciduous Clematis leaf!
      }
    }

    if (withBlossomOrPlume) {
      const fx = px + dx * (scale * 0.09), fy = py + 0.035, fz = pz + dz * (scale * 0.09);
      // 1. Creamy-white 4-petal Summer star blossom (kind=4, variant=0.18 -> visible in Summer!)
      for (let p = 0; p < 5; p++) {
        const a = (p / 4.0) * Math.PI * 2;
        const rr = p === 0 ? 0.0 : 0.018 * scale;
        pushPt(fx + Math.cos(a) * rr, fy + (p === 0 ? 0.005 : 0.0), fz + Math.sin(a) * rr,
          0.1, 0.98, 0.1,
          p === 0 ? 0.86 : 0.94, p === 0 ? 0.82 : 0.95, p === 0 ? 0.42 : 0.84,
          4, 8, (p === 0 ? 0.010 : 0.012) * scale, flex * 1.1, pSeed, 0.18);
      }
      // 2. Iconic fluffy silvery-white silky Autumn/Winter Clematis seed plume ("Old Man's Beard" — kind=4, variant=0.55!)
      for (let s = 0; s < 7; s++) {
        const a = (s / 7.0) * Math.PI * 2 + pSeed * 6.0;
        const r = rRange(0.010, 0.032) * scale;
        pushPt(fx + Math.cos(a) * r, fy + rRange(-0.012, 0.022), fz + Math.sin(a) * r,
          Math.cos(a) * 0.5, 0.82, Math.sin(a) * 0.5,
          0.84, 0.86, 0.82,
          4, 15, rRange(0.008, 0.013) * scale, flex * 1.25, pSeed, 0.55);
      }
    }
  };

  // ===========================================================================
  // VIEW 1: ROCK LICHEN (CRUSTOSE & FOLIOSE — 9539, 9540, 9541.jpg!)
  // ===========================================================================
  const buildRockLichenOutcrop = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // Emit an organically faceted exposed limestone outcrop boulder encrusted with Map Lichen + Silver Crustose + Foliose Rosettes!
    const emitLichenBoulder = (
      bx: number, by: number, bz: number,
      rx: number, ry: number, rz: number,
      yaw: number, budget: number,
      rosetteCount: number, isHeroSlab: boolean
    ) => {
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const planes: Array<[number, number, number, number]> = [];
      for (let p = 0; p < 4; p++) {
        const pa = (p / 4.0) * Math.PI * 2 + rRange(-0.3, 0.3);
        const [pnx, pny, pnz] = normalize3(Math.cos(pa) * 0.88, rRange(0.24, 0.84), Math.sin(pa) * 0.88);
        planes.push([pnx, pny, pnz, rRange(0.64, 0.86)]);
      }

      const evalRock = (phi: number, theta: number) => {
        const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
        let rSc = 1.0;
        for (const [pnx, pny, pnz, pd] of planes) {
          const dp = sx * pnx + sy * pny + sz * pnz;
          if (dp > pd) rSc = Math.min(rSc, mix(1.0, pd / Math.max(0.15, dp), 0.78));
        }
        const nM = fbm3(bx * 2.1 + sx * 2.4, by * 2.1 + sy * 2.4, bz * 2.1 + sz * 2.4);
        const nF = fbm3(bx * 6.0 + sx * 7.2 + 2.3, by * 6.0 + sy * 7.2, bz * 6.0 + sz * 7.2 - 1.9);
        const warp = rSc * (0.86 + 0.22 * nM + 0.06 * (nF - 0.5));
        const syD = sy > 0 ? Math.pow(sy, isHeroSlab ? 0.54 : 0.66) : sy * 0.28;
        const lx = sx * rx * warp, ly = syD * ry * warp, lz = sz * rz * warp;
        const wx = bx + lx * cyaw - lz * syaw, wy = by + ly, wz = bz + lx * syaw + lz * cyaw;
        const [nx, ny, nz] = normalize3(
          (sx / Math.max(0.08, rx)) * cyaw - (sz / Math.max(0.08, rz)) * syaw,
          Math.max(0.10, syD / Math.max(0.06, ry)),
          (sx / Math.max(0.08, rx)) * syaw + (sz / Math.max(0.08, rz)) * cyaw
        );
        return { wx, wy, wz, nx, ny, nz, nM, nF };
      };

      const nPts = Math.max(1200, Math.round(budget * dens));
      for (let i = 0; i < nPts; i++) {
        const u = (i + rng()) / nPts;
        const phi = Math.acos(clamp(1.0 - u * 1.12, -0.12, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.28;
        const s = evalRock(phi, theta);
        if (s.wy < -0.012) continue;

        const baseRock = mix(0.20, 0.52, s.nF * 0.45 + s.nM * 0.55) * mix(0.58, 1.08, clamp(s.wy / Math.max(0.08, ry), 0, 1));
        // Diagonal fractured rock crevice dark line across hero slab (exact 9540, 9541.jpg!)
        const crackLine = Math.abs((s.wx - bx) * 0.65 + (s.wz - bz) * 0.76 - 0.14);
        const isCrack = isHeroSlab && (crackLine < 0.022 && s.ny > 0.35);

        if (isCrack) {
          pushPt(s.wx, s.wy - 0.008, s.wz, s.nx, s.ny, s.nz, 0.04, 0.04, 0.04, 0, 2, 0.018, 0.0, pSeed, 0.12);
          continue;
        }

        // Evaluate Crustose Map Lichen (Rhizocarpon geographicum — 9539.jpg!) on exposed upper/front faces
        const colonyN = fbm3(s.wx * 2.6 + 4.1, s.wy * 2.6, s.wz * 2.6 - 2.9);
        const wCell = worleyBorder3(s.wx * 18.0, s.wy * 18.0, s.wz * 18.0);
        const macroCell = worleyBorder3(s.wx * 5.2 + 1.7, s.wy * 5.2, s.wz * 5.2 - 3.1);

        if (s.ny > 0.24 && colonyN > 0.42) {
          // Decide crustose species mosaic by macro Voronoi patch! (exact 9539.jpg!)
          if (macroCell.cellId < 0.44) {
            // 1. Vibrant Chartreuse-Yellow Map Lichen (Rhizocarpon geographicum) with JET-BLACK prothallus cracks!
            const isBlackBorder = (wCell.edge < 0.16) || (macroCell.edge < 0.09);
            if (isBlackBorder) {
              pushPt(s.wx + s.nx * 0.003, s.wy + s.ny * 0.003, s.wz + s.nz * 0.003, s.nx, s.ny, s.nz,
                0.045, 0.052, 0.040, 1, 0, 0.013, 0.0, pSeed, 0.10);
            } else {
              const gVar = 0.88 + wCell.cellId * 0.24;
              pushPt(s.wx + s.nx * 0.004, s.wy + s.ny * 0.004, s.wz + s.nz * 0.004, s.nx, s.ny, s.nz,
                0.62 * gVar, 0.78 * gVar, 0.20 * gVar, 1, 3, rRange(0.013, 0.019), 0.0, pSeed, 0.72);
            }
          } else if (macroCell.cellId < 0.72) {
            // 2. Pale Ivory-Silver Cracked Crustose Lichen Thallus (exact center white-ivory patch in 9539.jpg!)
            const isCrackEdge = (wCell.edge < 0.11) || (macroCell.edge < 0.08);
            const sh = isCrackEdge ? 0.28 : mix(0.76, 0.96, s.nF);
            pushPt(s.wx + s.nx * 0.004, s.wy + s.ny * 0.004, s.wz + s.nz * 0.004, s.nx, s.ny, s.nz,
              0.74 * sh, 0.75 * sh, 0.68 * sh, 1, 2, rRange(0.014, 0.020), 0.0, pSeed, 0.60);
          } else if (macroCell.cellId < 0.86) {
            // 3. Soft Blue-Grey / Silver-Sage Scaly Crustose Patch (9539.jpg!)
            const sh = (wCell.edge < 0.11) ? 0.34 : mix(0.66, 0.90, s.nF);
            pushPt(s.wx + s.nx * 0.003, s.wy + s.ny * 0.003, s.wz + s.nz * 0.003, s.nx, s.ny, s.nz,
              0.50 * sh, 0.58 * sh, 0.56 * sh, 1, 2, rRange(0.014, 0.020), 0.0, pSeed, 0.52);
          } else {
            // Bare weathered limestone rock window
            pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
              baseRock * 0.96, baseRock * 0.97, baseRock * 1.00, 0, 2, rRange(0.016, 0.023), 0.0, pSeed, 0.22);
          }
        } else {
          // Exposed bare grey-charcoal limestone boulder face
          pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
            baseRock * 0.95, baseRock * 0.97, baseRock * 1.02, 0, 2, rRange(0.017, 0.024), 0.0, pSeed, 0.22);
        }
      }

      // Overlay raised ruffled pale-sage & seafoam Foliose Shield Lichen Rosettes (exact 9540, 9541.jpg!)
      for (let rIdx = 0; rIdx < rosetteCount; rIdx++) {
        const phi = rRange(0.18, 0.96);
        const theta = (rIdx / Math.max(1, rosetteCount)) * Math.PI * 2 + rRange(-0.35, 0.35);
        const s = evalRock(phi, theta);
        if (s.wy < 0.06 || s.ny < 0.34) continue;
        emitFolioseRosette(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, rRange(0.11, 0.22), (rIdx % 2 === 0) ? 0.25 : 0.78, pSeed);
      }
    };

    // Main sculpted exposed limestone outcrop + 2 tucked flanking boulders
    emitLichenBoulder(cx,        -0.02, cz,        0.96, 0.56, 0.76,  0.32, 18500, 9, true);
    emitLichenBoulder(cx - 0.84, -0.02, cz + 0.34, 0.44, 0.26, 0.36, -0.48,  6500, 4, false);
    emitLichenBoulder(cx + 0.80, -0.02, cz - 0.28, 0.48, 0.30, 0.38,  0.62,  7200, 4, false);
    emitLichenBoulder(cx + 0.32, -0.02, cz + 0.64, 0.26, 0.14, 0.22, -0.18,  2600, 2, false);
  };

  // ===========================================================================
  // VIEW 2: HANGING TREE LICHEN (USNEA / OLD MAN'S BEARD ON DAMP OAK/WILLOW BOUGH — 9542, 9543, 9544.jpg!)
  // ===========================================================================
  const buildHangingUsneaBough = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // Emit a curved gnarled lichen-crusted tree limb with hanging Usnea curtains & small canopy leaf twigs!
    const emitLichenLimb = (
      x0: number, y0: number, z0: number,
      x1: number, y1: number, z1: number,
      archY: number, bowZ: number,
      rad0: number, rad1: number,
      barkBudget: number, usneaCount: number, usneaLenScale: number,
      withTwigLeaves: boolean
    ) => {
      const evalLimb = (t: number) => {
        const x = mix(x0, x1, t);
        const y = mix(y0, y1, t) + Math.sin(t * Math.PI) * archY;
        const z = mix(z0, z1, t) + Math.sin(t * Math.PI * 1.4) * bowZ;
        const r = mix(rad0, rad1, Math.pow(t, 0.78));
        return { x, y, z, r };
      };

      const nBark = Math.max(450, Math.round(barkBudget * dens));
      for (let i = 0; i < nBark; i++) {
        const t = (i + rng()) / nBark;
        const ang = i * golden * 1.8 + (rng() - 0.5) * 0.35;
        const sp = evalLimb(t), spN = evalLimb(Math.min(1.0, t + 0.02));
        const [tx, ty, tz] = normalize3(spN.x - sp.x, spN.y - sp.y, spN.z - sp.z);
        const [lx, ly, lz] = normalize3(-tz, 0, tx);
        let [ux, uy, uz] = normalize3(ly * tz - lz * ty, lz * tx - lx * tz, lx * ty - ly * tx);
        if (uy < 0) { ux = -ux; uy = -uy; uz = -uz; }

        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nB = fbm3(sp.x * 4.5 + ca, sp.y * 4.5 + sa, sp.z * 4.5);
        const rr = sp.r * (0.90 + 0.18 * nB);
        const ox = (lx * ca + ux * sa) * rr, oy = (ly * ca + uy * sa) * rr, oz = (lz * ca + uz * sa) * rr;
        const [nx, ny, nz] = normalize3(ox, oy, oz);

        // Damp gnarled bark dusted on upper shoulders with pale sage-green crustose/foliose lichen & moss! (9542, 9543.jpg!)
        if (ny > 0.35 && nB > 0.52) {
          const sh = mix(0.72, 1.05, nB);
          pushPt(sp.x + ox, sp.y + oy, sp.z + oz, nx, ny, nz,
            0.44 * sh, 0.56 * sh, 0.38 * sh, 1, 3, rRange(0.013, 0.020), 0.0, pSeed, 0.65);
        } else {
          const bk = mix(0.09, 0.24, nB) * mix(0.55, 1.08, clamp(ny * 0.5 + 0.5, 0, 1));
          pushPt(sp.x + ox, sp.y + oy, sp.z + oz, nx, ny, nz,
            bk * 1.15, bk * 0.94, bk * 0.72, 0, 1, rRange(0.015, 0.022), 0.0, pSeed, 0.48);
        }
      }

      // Drape delicate pale-green Usnea / Old Man's Beard curtains right along the damp branch! (9542, 9543, 9544.jpg!)
      for (let u = 0; u < usneaCount; u++) {
        const t = mix(0.10, 0.92, (u + 0.5) / usneaCount) + rRange(-0.03, 0.03);
        const sp = evalLimb(clamp(t, 0.06, 0.96));
        const len = rRange(0.32, 0.94) * usneaLenScale * (1.0 - Math.abs(t - 0.48) * 0.45);
        const topSpread = clamp(sp.r * 0.95, 0.028, 0.075);
        emitUsneaBeardCluster(sp.x, sp.y - sp.r * 0.45, sp.z, len, topSpread * 1.15, Math.round(rRange(18, 28)), pSeed);
      }

      // Small sprays of damp woodland oak/willow leaves sprouting along upper branch twigs (9542, 9544.jpg!)
      if (withTwigLeaves) {
        const nSprays = 7;
        for (let k = 0; k < nSprays; k++) {
          const t = mix(0.22, 0.96, k / (nSprays - 1));
          const sp = evalLimb(t);
          const sideA = (k % 2 === 0 ? 1 : -1) * rRange(0.5, 1.1);
          const ca = Math.cos(sideA), sa = Math.sin(sideA);
          for (let j = 0; j < 6; j++) {
            const jf = (j + 1) / 6.0;
            const lx = sp.x + ca * (jf * 0.24) + (rng() - 0.5) * 0.06;
            const ly = sp.y + sp.r + jf * 0.16 + (rng() - 0.5) * 0.04;
            const lz = sp.z + sa * (jf * 0.24) + (rng() - 0.5) * 0.06;
            pushPt(lx, ly, lz, ca * 0.3, 0.92, sa * 0.3,
              rRange(0.10, 0.22), rRange(0.34, 0.50), rRange(0.03, 0.06),
              3, 3, rRange(0.015, 0.022), 0.28, pSeed, 0.80);
          }
        }
      }
    };

    // Grounded leaning damp trunk pillar on the right supporting 3 graceful overarching Usnea-draped boughs (exact 9542.jpg!)
    emitLichenLimb(cx + 0.86, 0.00, cz - 0.10, cx + 0.64, 1.88, cz - 0.04, 0.06, 0.08, 0.24, 0.14, 5200, 3, 0.65, false);
    // Main hero horizontal-arching oak/willow bough sweeping across the frame heavily draped in long Usnea curtains!
    emitLichenLimb(cx + 0.66, 1.62, cz - 0.04, cx - 1.12, 1.12, cz + 0.18, 0.24, 0.12, 0.13, 0.032, 4600, 13, 1.08, true);
    // Upper forked sister limb
    emitLichenLimb(cx + 0.64, 1.80, cz - 0.04, cx - 0.62, 2.28, cz - 0.32, 0.14, -0.10, 0.10, 0.026, 3000, 8, 0.88, true);
    // Lower sweeping willow-style side bough framing the bottom right (9542.jpg!)
    emitLichenLimb(cx + 0.72, 1.06, cz - 0.06, cx - 0.88, 0.84, cz - 0.36, 0.10, -0.14, 0.09, 0.024, 2800, 9, 0.78, true);
  };

  // ===========================================================================
  // VIEW 3: ENGLISH IVY & WILD CLEMATIS SPIRALING UP A MATURE TREE TRUNK (9545, 9548.jpg!)
  // ===========================================================================
  const buildIvyClematisTrunk = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const height = 2.45;
    const radBase = 0.42;
    const radTop = 0.27;
    const rootPhase = rng() * Math.PI * 2;

    const evalTrunk = (yFrac: number, ang: number) => {
      const y = yFrac * height;
      const flare = Math.pow(Math.max(0.0, 1.0 - yFrac / 0.30), 2.0);
      const buttress = 1.0 + flare * (0.44 + 0.28 * Math.sin(ang * 5.0 + rootPhase));
      const baseR = mix(radBase, radTop, Math.pow(yFrac, 0.74)) * buttress;
      const fN = fbm3(Math.cos(ang) * 2.4 + cx, y * 1.1, Math.sin(ang) * 2.4 + cz);
      const fineN = fbm3(Math.cos(ang) * 6.5 + 3.1, y * 3.8, Math.sin(ang) * 6.5 - 2.3);
      const ridge = Math.pow(0.5 + 0.5 * Math.sin(ang * 16.0 + fN * 3.4), 0.62);
      const r = baseR + (ridge - 0.45) * 0.052 + (fineN - 0.5) * 0.012;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      return { wx: cx + ca * r, wy: y, wz: cz + sa * r, nx: ca, ny: flare * 0.4, nz: sa, r, ridge, fineN };
    };

    // 1. Mature Deeply Furrowed Woodland Trunk (ZERO sawed-off flat top -> topped with 3 tapering upper boughs!)
    const nBark = Math.max(4600, Math.round(16500 * dens));
    for (let i = 0; i < nBark; i++) {
      const yFrac = (i + rng()) / nBark;
      const ang = i * golden * 2.1 + (rng() - 0.5) * 0.35;
      const s = evalTrunk(yFrac, ang);
      const ao = mix(0.20, 1.08, s.ridge) * mix(0.70, 1.04, smoothstepJS(0.0, 0.25, yFrac));
      const sh = (0.88 + s.fineN * 0.22) * ao;
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, 0.24 * sh, 0.20 * sh, 0.16 * sh,
        0, s.ridge > 0.5 ? 1 : 2, rRange(0.016, 0.023), 0.0, pSeed, 0.46);
    }

    // 3 Tapering Living Upper Boughs crowning the trunk naturally (ZERO flat stump cut!)
    for (let b = 0; b < 3; b++) {
      const ba = b * 2.1 + 0.4;
      const elev = b === 0 ? 1.15 : 0.78;
      const bLen = b === 0 ? 0.92 : 0.78;
      const [dx, dy, dz] = normalize3(Math.cos(ba) * Math.cos(elev), Math.sin(elev), Math.sin(ba) * Math.cos(elev));
      const [lx, , lz] = normalize3(-dz, 0, dx);
      const nB = Math.max(420, Math.round(1500 * dens));
      for (let i = 0; i < nB; i++) {
        const u = (i + rng()) / nB;
        const ang = i * golden * 1.9;
        const rr = mix(radTop * (b === 0 ? 0.80 : 0.56), 0.04, Math.pow(u, 0.82));
        const px = cx + dx * (u * bLen) + (lx * Math.cos(ang)) * rr;
        const py = height * 0.92 + dy * (u * bLen) + Math.sin(ang) * rr * 0.45;
        const pz = cz + dz * (u * bLen) + (lz * Math.cos(ang)) * rr;
        pushPt(px, py, pz, Math.cos(ang), 0.3, Math.sin(ang), 0.20, 0.17, 0.13,
          0, 1, mix(0.017, 0.011, u), 0.0, pSeed, 0.46);
      }
    }

    // 2. SPIRALING ENGLISH IVY VINES (Hedera helix — woody clinging stems + dense glossy 5-lobed veined leaves! 9545.jpg!)
    const nIvyRunners = 10;
    for (let v = 0; v < nIvyRunners; v++) {
      const startAng = (v / nIvyRunners) * Math.PI * 2 + rRange(-0.22, 0.22);
      const spiralDir = (v % 2 === 0 ? 1 : -1) * rRange(1.25, 2.35);
      const topYFrac = rRange(0.76, 1.02);
      const stemSegs = Math.max(36, Math.round(78 * sqrtDens));

      for (let k = 0; k < stemSegs; k++) {
        const t = k / (stemSegs - 1);
        const yF = clamp(t * topYFrac, 0.01, 0.99);
        const ang = startAng + t * spiralDir + Math.sin(t * 9.0 + v) * 0.14;
        const tr = evalTrunk(yF, ang);
        const clingR = tr.r + 0.020;
        const vx = cx + Math.cos(ang) * clingR;
        const vy = tr.wy;
        const vz = cz + Math.sin(ang) * clingR;
        // Continuous woody climbing Ivy stem gripping bark with tiny aerial rootlets
        pushPt(vx, vy, vz, Math.cos(ang), 0.15, Math.sin(ang),
          0.16, 0.15, 0.09, 0, 7, 0.010, 0.0, pSeed, 0.70);

        // Emit lush overlapping dark glossy 5-lobed veined English Ivy leaves along the spiraling stem!
        if (k % 1 === 0) {
          const leafSide = (k % 2 === 0) ? 1 : -1;
          const offA = ang + leafSide * rRange(0.10, 0.24);
          const ox = Math.cos(offA), oz = Math.sin(offA);
          const lLen = rRange(0.085, 0.145) * (1.0 - t * 0.20);
          emitEnglishIvyLeaf(vx + ox * 0.018, vy, vz + oz * 0.018, ox, rRange(-0.1, 0.25), oz,
            lLen, clamp(0.15 + t * 0.55 + rng() * 0.25, 0, 1), 0.12, pSeed);

          // Occasional Autumn/Winter blue-black English Ivy berry cluster near upper flowering shoots!
          if (t > 0.65 && (k % 14 === 0)) {
            for (let b = 0; b < 5; b++) {
              const ba = (b / 5.0) * Math.PI * 2;
              pushPt(vx + ox * 0.055 + Math.cos(ba) * 0.014, vy + 0.015 + Math.sin(ba) * 0.012, vz + oz * 0.055,
                ox, 0.5, oz, 0.06, 0.08, 0.14, 4, 0, 0.0082, 0.15, pSeed, 0.88);
            }
          }
        }
      }
    }

    // 3. DRAMATIC LOOPING BRAIDED WILD CLEMATIS LIANAS (Clematis vitalba — exact 9548.jpg sculptural woody ropes!)
    const nLianas = 6;
    for (let l = 0; l < nLianas; l++) {
      const baseAng = l * 1.05 + 0.35;
      const twistTotal = rRange(2.4, 3.8) * (l % 2 === 0 ? 1 : -1);
      const loopAmp = rRange(0.12, 0.36); // Dramatic free-arching woody liana loops bulging out around the trunk (9548.jpg!)
      const loopFreq = rRange(1.5, 2.8);
      const loopPhase = rng() * Math.PI * 2;
      const segs = Math.max(54, Math.round(115 * sqrtDens));

      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const yF = clamp(t, 0.01, 0.99);
        const ang = baseAng + t * twistTotal;
        const tr = evalTrunk(yF, ang);
        // Sculptural bow-out loop envelope (anchored tightly at ground & upper crown, arching boldly in mid-trunk! 9548.jpg!)
        const archOut = Math.sin(t * Math.PI) * (0.04 + loopAmp * Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * loopFreq + loopPhase), 1.4));
        const r = tr.r + 0.032 + archOut;
        const lx = cx + Math.cos(ang) * r;
        const ly = tr.wy + Math.sin(t * Math.PI * loopFreq) * 0.04;
        const lz = cz + Math.sin(ang) * r;

        // Shredded fibrous pale-tan / warm driftwood-grey woody Clematis rope bark (2 braided strands per rope! 9548.jpg!)
        const braidA = t * 28.0 + l;
        const bRad = mix(0.018, 0.009, t);
        for (let strand = 0; strand < 2; strand++) {
          const sa = braidA + strand * Math.PI;
          const bx = lx + (-Math.sin(ang) * Math.cos(sa)) * bRad;
          const by = ly + Math.sin(sa) * bRad;
          const bz = lz + (Math.cos(ang) * Math.cos(sa)) * bRad;
          const sh = mix(0.76, 1.12, 0.5 + 0.5 * Math.sin(sa));
          pushPt(bx, by, bz, Math.cos(ang), 0.25, Math.sin(ang),
            0.40 * sh, 0.32 * sh, 0.21 * sh,
            0, 7, mix(0.013, 0.008, t), archOut * 0.35, pSeed, 0.78);
        }

        // Airy pinnate Wild Clematis leaves + Summer star flowers + Autumn/Winter silky plumes along the liana loops!
        if (k > 5 && (k % 6 === 0)) {
          emitClematisNode(lx, ly, lz, Math.cos(ang), 0.15, Math.sin(ang),
            rRange(0.85, 1.25), clamp(0.18 + archOut * 1.4, 0.14, 0.65), pSeed, (k % 12 === 0));
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 4: CLIFF IVY CASCADE (GLOSSY ENGLISH IVY SPILLING DOWN ROCKY LEDGES & OVERHANGS — 9546, 9547.jpg!)
  // ===========================================================================
  const buildCliffIvyCascade = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // Emit a solid rugged fractured limestone cliff massif with cantilevered upper overhang (9546, 9547.jpg!)
    const emitCliffBlock = (
      bx: number, yBot: number, bz: number,
      hw: number, hd: number, h: number,
      yaw: number, undercut: number, budget: number
    ) => {
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const nPts = Math.max(900, Math.round(budget * dens));
      for (let i = 0; i < nPts; i++) {
        const sel = rng();
        let lx = 0, ly = 0, lz = 0, lnx = 0, lny = 0, lnz = 0;
        if (sel < 0.34) {
          // Chipped top ledge
          lx = (rng() * 2 - 1) * hw; lz = (rng() * 2 - 1) * hd; ly = h;
          lnx = 0; lny = 1; lnz = 0;
        } else if (sel < 0.68) {
          // Sheared front cliff face with natural overhang undercut
          const uX = rng() * 2 - 1, hf = rng();
          lx = uX * hw;
          lz = hd - (1.0 - smoothstepJS(0.0, 0.42, hf)) * undercut;
          ly = hf * h;
          lnx = 0; lny = hf < 0.22 ? -0.4 : 0.08; lnz = 1;
        } else {
          // Grounded sides & back
          const side = i % 3;
          const hf = rng();
          ly = hf * h;
          if (side < 2) {
            const sgn = side === 0 ? -1 : 1;
            lx = sgn * hw; lz = (rng() * 2 - 1) * hd; lnx = sgn; lny = 0.08; lnz = 0;
          } else {
            lx = (rng() * 2 - 1) * hw; lz = -hd; lnx = 0; lny = 0.08; lnz = -1;
          }
        }
        const wx0 = bx + lx * cyaw - lz * syaw;
        const wz0 = bz + lx * syaw + lz * cyaw;
        const nM = fbm3(wx0 * 2.3, (yBot + ly) * 2.6, wz0 * 2.3);
        const nF = fbm3(wx0 * 6.8 + 1.9, (yBot + ly) * 6.8, wz0 * 6.8 - 2.1);
        const jag = (nM - 0.5) * 0.14;
        const wx = wx0 + (lnx * cyaw - lnz * syaw) * jag;
        const wy = Math.max(0.005, yBot + ly + lny * jag * 0.45);
        const wz = wz0 + (lnx * syaw + lnz * cyaw) * jag;
        const [nx, ny, nz] = normalize3(lnx * cyaw - lnz * syaw + (nF - 0.5) * 0.25, lny + (nF - 0.5) * 0.15, lnx * syaw + lnz * cyaw + (nF - 0.5) * 0.25);

        const isDarkSeam = (lny < -0.2);
        const baseVal = mix(0.20, 0.54, nF * 0.45 + nM * 0.55) * (isDarkSeam ? 0.24 : 1.0);
        // Subtle rustic iron-ochre mineral streaks on cliff face (exact 9547.jpg!)
        const isOchre = (!isDarkSeam && nM > 0.68 && nF > 0.58);
        pushPt(wx, wy, wz, nx, ny, nz,
          isOchre ? baseVal * 1.25 : baseVal * 0.96,
          isOchre ? baseVal * 0.86 : baseVal * 0.98,
          isOchre ? baseVal * 0.66 : baseVal * 1.00,
          0, 2, rRange(0.017, 0.025), 0.0, pSeed, isDarkSeam ? 0.14 : 0.26);
      }
    };

    // 3 stacked rugged cliff tiers with bold overhanging brow (exact 9546, 9547.jpg!)
    emitCliffBlock(cx,        0.00, cz - 0.10, 1.20, 0.62, 0.54,  0.08, 0.08, 7600);
    emitCliffBlock(cx - 0.06, 0.54, cz - 0.06, 1.14, 0.66, 0.56,  0.04, 0.22, 7800);
    emitCliffBlock(cx + 0.02, 1.10, cz - 0.02, 1.18, 0.70, 0.48,  0.06, 0.28, 7800);

    // 1. Lush Evergreen English Ivy Crown Blanket draping over the upper cliff lip (9546.jpg!)
    const nCrownLeaves = Math.max(150, Math.round(420 * dens));
    for (let i = 0; i < nCrownLeaves; i++) {
      const uX = (rng() * 2 - 1) * 1.12;
      const uZ = mix(-0.42, 0.66, Math.pow(rng(), 0.70));
      const wx = cx + uX, wz = cz + uZ;
      const lipDrop = smoothstepJS(0.50, 0.72, uZ) * 0.18;
      const wy = 1.58 - lipDrop + (fbm3(wx * 2.5, 1.5, wz * 2.5) - 0.5) * 0.08;
      emitEnglishIvyLeaf(wx, wy, wz, (rng() - 0.5) * 0.4, 0.85 - lipDrop * 2.5, 0.55,
        rRange(0.095, 0.155), rng() * 0.75, 0.10, pSeed);
    }

    // 2. Cascading English Ivy Vine Curtains & Free-Hanging Runners spilling down the limestone face & overhang! (9546, 9547.jpg!)
    const nRunners = 22;
    for (let r = 0; r < nRunners; r++) {
      const rx0 = cx + mix(-1.05, 1.05, (r + 0.5) / nRunners) + rRange(-0.08, 0.08);
      const isFreeHang = (r % 3 === 1); // Free-hanging curtain runners swaying in front of the overhang (9547.jpg!)
      const dropLen = isFreeHang ? rRange(0.95, 1.48) : rRange(0.75, 1.42);
      const startY = isFreeHang ? 1.52 : rRange(1.38, 1.58);
      const zFace = isFreeHang ? (cz + 0.72 + rRange(0.02, 0.12)) : (cz + 0.64 + rRange(-0.04, 0.06));
      const segs = Math.max(24, Math.round(dropLen * 32 * sqrtDens));
      const wavePh = rng() * Math.PI * 2;

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const wx = rx0 + Math.sin(kt * 6.5 + wavePh) * (isFreeHang ? 0.055 : 0.095);
        const wy = Math.max(0.04, startY - kt * dropLen);
        const wz = zFace + (isFreeHang ? Math.cos(kt * 5.0 + wavePh) * 0.035 : -kt * 0.10);
        const flex = isFreeHang ? clamp(0.14 + kt * 0.72, 0.12, 0.85) : 0.12;

        // Slender green-brown cascading ivy runner stem
        pushPt(wx, wy, wz, 0.0, 0.2, 0.98, 0.14, 0.18, 0.08, 0, 7, 0.0085, flex, pSeed, 0.72);

        if (k % 1 === 0) {
          const side = (k % 2 === 0) ? 1 : -1;
          const lLen = rRange(0.082, 0.142) * mix(1.08, 0.76, kt);
          emitEnglishIvyLeaf(wx + side * 0.018, wy, wz + 0.022, side * 0.35, 0.15, 0.94,
            lLen, clamp(0.18 + kt * 0.45 + rng() * 0.25, 0, 1), flex, pSeed);
        }
      }
    }

    // 3. Russet Fallen Woodland Leaf Litter Carpet at the Cliff Base (exact 9546.jpg!)
    const nLit = Math.max(40, Math.round(115 * dens));
    for (let i = 0; i < nLit; i++) {
      const a = i * golden;
      const rf = mix(0.65, 1.38, Math.pow(rng(), 0.75));
      const lx = cx + Math.cos(a) * 1.15 * rf;
      const lz = cz + 0.22 + Math.sin(a) * 0.78 * rf;
      const hue = rng();
      for (let p = 0; p < 4; p++) {
        const pa = p * 1.57 + hue * 6.0;
        const pr = p === 0 ? 0.0 : rRange(0.010, 0.024);
        pushPt(lx + Math.cos(pa) * pr, 0.006, lz + Math.sin(pa) * pr, 0.06, 0.99, 0.06,
          mix(0.24, 0.44, hue), mix(0.12, 0.22, hue), mix(0.04, 0.07, hue),
          0, 3, rRange(0.012, 0.018), 0.0, pSeed, 0.92);
      }
    }
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 SPECIMENS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.55, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.05, 0.48, 0.36];

  if (view === 'rock') {
    buildRockLichenOutcrop(0, 0);
    centerX = 0; centerY = 0.28; centerZ = 0.04; radius = 1.46;
    macroTarget = [0.08, 0.44, 0.32];
  } else if (view === 'usnea') {
    buildHangingUsneaBough(0, 0);
    centerX = -0.10; centerY = 1.18; centerZ = 0.0; radius = 1.72;
    macroTarget = [-0.24, 1.18, 0.14];
  } else if (view === 'trunk') {
    buildIvyClematisTrunk(0, 0);
    centerX = 0; centerY = 1.26; centerZ = 0; radius = 1.78;
    macroTarget = [0.36, 1.14, 0.34];
  } else if (view === 'cliff') {
    buildCliffIvyCascade(0, 0);
    centerX = 0; centerY = 0.78; centerZ = 0.12; radius = 1.74;
    macroTarget = [0.04, 1.08, 0.72];
  } else {
    buildRockLichenOutcrop(-2.15,  1.75);
    buildHangingUsneaBough( 2.15,  1.75);
    buildIvyClematisTrunk( -2.15, -1.75);
    buildCliffIvyCascade(   2.15, -1.75);
    centerX = 0; centerY = 0.88; centerZ = 0; radius = 3.95;
    macroTarget = [-2.08, 0.44, 2.08];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / LICHEN_VINE_STRIDE,
    specimenCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland Sky, Damp Floor & Pure 3D ASCII Lichens & Climbing Vines!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.06, 0.04), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.56);
  float n2 = noise2(vWorldPos.xz * 3.0);
  float grit = noise2(vWorldPos.xz * 26.0);

  vec3 forestSoil = mix(vec3(0.042, 0.036, 0.026), vec3(0.095, 0.078, 0.056), n1 * 0.55 + grit * 0.45);
  vec3 mossyPatch = mix(vec3(0.028, 0.068, 0.022), vec3(0.055, 0.115, 0.032), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(forestSoil, mossyPatch, smoothstep(0.42, 0.82, n2) * 0.45);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.14, 0.085, 0.035), vec3(0.22, 0.13, 0.048), n2), aut * 0.48);
  col = mix(col, vec3(0.07, 0.076, 0.074), win * 0.40);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Lichens & Climbing Vines Shader ---
const PURE_LICHEN_VINE_VS = `#version 300 es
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

  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.38, 0.56, uSeason));
  float aut = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. BOTANICAL PHENOLOGY ACROSS LICHENS, EVERGREEN IVY & DECIDUOUS CLEMATIS ---
  if (kind > 0.5 && kind < 1.5) {
    // kind=1: Rock Lichens (Crustose & Foliose — perennial year-round, subtly brighten & saturate when hydrated/wet!)
    albedo = mix(albedo, albedo * vec3(0.94, 1.12, 0.88), uWet * 0.45);
  } else if (kind > 1.5 && kind < 2.5) {
    // kind=2: Hanging Usnea / Old Man's Beard (evergreen pale sage-green filaments — greener when damp, silvery when dry!)
    albedo = mix(albedo, albedo * vec3(0.88, 1.12, 0.86), uWet * 0.50);
    albedo = mix(albedo, albedo * vec3(0.92, 0.98, 1.04), win * 0.35);
  } else if (kind > 2.5 && kind < 3.5) {
    if (variant < 0.58) {
      // Dark glossy evergreen English Ivy leaves (fresh lime tips in Spring, rich glossy bronze-emerald in Autumn/Winter!)
      albedo = mix(albedo, albedo * vec3(1.16, 1.20, 0.86), spr * 0.42);
      albedo = mix(albedo, albedo * vec3(1.18, 0.88, 0.78), aut * 0.34);
      albedo = mix(albedo, albedo * vec3(0.86, 0.90, 0.84), win * 0.32);
    } else {
      // Deciduous Wild Clematis & host oak/willow leaves (bud in Spring, golden-amber in Autumn, drop cleanly in Winter!)
      float bud = smoothstep(0.06 + pSeed * 0.06, 0.20 + pSeed * 0.06, uSeason);
      float drop = 1.0 - smoothstep(0.78 + pSeed * 0.06, 0.90 + pSeed * 0.04, uSeason);
      sizeScale = bud * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
      albedo = mix(albedo, vec3(0.62, 0.44, 0.08), aut * 0.85);
    }
  } else if (kind > 3.5) {
    if (variant < 0.35) {
      // Creamy-white 4-petal Summer Wild Clematis star blossoms (0.34..0.64)
      float bloom = smoothstep(0.32 + pSeed * 0.05, 0.42 + pSeed * 0.05, uSeason)
                  * (1.0 - smoothstep(0.58 + pSeed * 0.05, 0.68 + pSeed * 0.04, uSeason));
      sizeScale = bloom;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (variant < 0.72) {
      // Fluffy silver-white silky Autumn/Winter Clematis seed plumes ("Old Man's Beard" — 0.62..0.14!)
      float plume = clamp(smoothstep(0.62 - pSeed * 0.05, 0.74 - pSeed * 0.04, uSeason)
                        + (1.0 - smoothstep(0.04, 0.14, uSeason)), 0.0, 1.0);
      sizeScale = plume;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // Dark glossy blue-black Autumn/Winter English Ivy berry clusters (0.64..0.20!)
      float berry = clamp(smoothstep(0.64, 0.76, uSeason) + (1.0 - smoothstep(0.10, 0.22, uSeason)), 0.0, 1.0);
      sizeScale = berry;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  }

  // --- 2. GRACEFUL BREEZE SWAY ON HANGING USNEA CURTAINS & FREE-SWINGING IVY RUNNERS ---
  if (flex > 0.001) {
    float wave1 = sin(pos.x * 2.2 + pos.z * 1.8 - uTime * (1.6 + uWind * 3.0));
    float wave2 = cos(pos.y * 2.8 + pos.x * 1.5 - uTime * (2.3 + uWind * 3.4));
    float sway = (0.008 + uWind * 0.085) * flex * (wave1 * 0.72 + wave2 * 0.28);
    pos.x += sway;
    pos.z += sway * 0.48;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.90), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.40, 0.82, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. BACKLIT USNEA TRANSLUCENCY, WAXY GLOSSY IVY SPECULAR & CRISP LICHEN RELIEF ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isUsnea = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isIvy   = (kind > 2.5 && kind < 3.5 && variant < 0.58) ? 1.0 : 0.0;
  float isLeaf  = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isPlume = (kind > 3.5 && variant >= 0.35 && variant < 0.72) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);
  // Luminous backlit gossamer glow on Hanging Usnea & silky Clematis plumes! (9542, 9543, 9544.jpg!)
  float usneaGlow = (isUsnea + isPlume * 0.85) * (rim * 0.52 + backLight * 0.55) * max(L.y + 0.28, 0.0);
  float leafSss   = isLeaf * (rim * 0.18 + backLight * 0.26) * max(L.y + 0.25, 0.0);
  // Signature waxy glossy specular highlight on dark English Ivy leaves! (9545, 9546.jpg!)
  float ivySpec   = isIvy * (0.34 + uWet * 0.36) * pow(max(dot(N, H), 0.0), 18.0) * (1.0 - snowCoat);

  vec3 hemi = mix(vec3(0.022, 0.028, 0.022), uSkyCol * 0.34 + vec3(0.042, 0.056, 0.040), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.16);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.72, 0.86, 0.58) * usneaGlow * uSunCol
           + vec3(0.24, 0.58, 0.10) * leafSss * uSunCol
           + vec3(0.84, 0.94, 0.84) * ivySpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isUsnea > 0.5) ? 9.0 : ((kind < 1.5) ? 16.0 : ((kind > 3.5) ? 10.5 : 14.0));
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

const PURE_LICHEN_VINE_FS = `#version 300 es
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
      // Delicate gossamer Usnea filaments
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.30) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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

export class LichensVinesLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: LichenVineLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private mainProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private mainVao: WebGLVertexArrayObject;
  private mainVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedLichenVineCloud;

  private orbitYaw = 0.52;
  private orbitPitch = 0.34;
  private orbitDist = 3.2;
  private orbitTarget: [number, number, number] = [0, 0.28, 0.04];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: LichenVineLabState = {
    seed: 20261225,
    view: 'rock',
    seasonPhase: 0.44,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    specimenCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: LichenVineLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Lichens & Climbing Vines Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.mainProg = compileProgram(gl, PURE_LICHEN_VINE_VS, PURE_LICHEN_VINE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.mainVao = mkVao();
    this.mainVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateLichensAndVines(this.state.seed, this.state.view);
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
    const rng = createRng(99991);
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
    const strideBytes = LICHEN_VINE_STRIDE * 4;
    gl.bindVertexArray(this.mainVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mainVbo);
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
    this.state.specimenCount = this.cloud.specimenCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: LichenVineView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateLichensAndVines(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: LichenVineView): void {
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

  public setWeather(w: LichenVineWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: LichenVineTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: LichenVineAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: LichenVineCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    const isTall = (this.state.view === 'usnea' || this.state.view === 'trunk' || this.state.view === 'cliff');
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = isTall ? 0.36 : 0.52;
      this.orbitPitch = isTall ? 0.16 : 0.42;
      this.orbitDist = r * 2.28;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = isTall ? 0.14 : 0.48;
      this.orbitDist = 0.86;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy + 0.08, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 0.06;
      this.orbitDist = r * 1.88;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.36;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.34, 16.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.15, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.34, 16.0);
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
    let sunDir: [number, number, number] = [0.52, 0.56, 0.64];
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
    const proj = perspectiveMat4(fovRad, aspect, 0.04, 140.0);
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

    // 2. Woodland Ground Disc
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

    // 3. 100% Pure 3D ASCII Lichens & Climbing Vines Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.mainProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.mainProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.mainProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.mainVao);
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
