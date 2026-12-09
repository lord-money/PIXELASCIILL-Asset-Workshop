// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Lichens & Climbing Vines (v2 Ultra-Hyper-Realistic)
// Unified Ultra-Hyper-Realistic Pure 3D ASCII Lab covering:
//   1. Rock Lichen (Crustose & Foliose — Rhizocarpon geographicum map lichen & Flavoparmelia shield rosettes
//      on dark weathered fractured limestone boulders & stepped crag ledges — 9539, 9540, 9541.jpg)
//   2. Hanging Tree Lichen (Usnea / Old Man's Beard — organic shaggy multi-length pale-sage filamentous
//      tresses draped from gnarled, twisting, multi-forking living oak/willow boughs with connected leafy twigs — 9542, 9543, 9544.jpg)
//   3. English Ivy & Wild Clematis (Solid shingled dark glossy 5-lobed veined English Ivy mats + gnarled
//      braided looping Wild Clematis woody lianas spiraling up a genuinely furrowed living trunk with
//      organically curved gnarled upper boughs — 9545, 9548.jpg)
//   4. Cliff Ivy Cascade (Lush billowing dark glossy English Ivy blanket & irregular hanging vine drapes
//      spilling over an organically sculpted, multi-tiered rocky limestone crag & talus bluff — 9546, 9547.jpg)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9539-9548.jpg):
//       1. Destroyed Rectangular Concrete Cube in Cliff Ivy Cascade (00:25-00:31):
//          rebuilt Cliff Ivy Cascade as a sculpted 360-degree natural rocky crag & terraced limestone headland
//          formed from asymmetric faceted outcrops, overhanging ledges & natural talus shoulders (ZERO 90-deg
//          box walls!) wrapped in solid shingled dark-emerald English Ivy carpets + irregular hanging streamers.
//       2. Fixed Rabbit-Ear Cone Boughs & Confetti Ivy on Ivy & Clematis Trunk (00:21-00:24):
//          rebuilt upper limbs with proper orthonormal Frenet frames, organic gnarled bends, bark furrows &
//          secondary twigs (ZERO smooth geometric cones!), upgraded English Ivy leaves to solid continuous
//          5-lobed star blades with pale mint veins (ZERO scattered dots!), and braided irregular Clematis ropes.
//       3. Fixed Coat-Rack Branches, Floating Leaves & Uniform Beaded-Curtain Usnea (00:12-00:20):
//          rebuilt Hanging Usnea onto a gnarled, twisting, multi-forked living woodland bough arch with real
//          connected woody twigs & leaf clusters (ZERO floating detached leaf dots!), and replaced uniform
//          curtain-rod strings with organic, shaggy, wildly varying-length Usnea tresses & bark collars.
//       4. Higher Contrast Fractured Crag, Crisp Chartreuse Map Lichen & Sculpted Foliose Rosettes (00:01-00:11):
//          replaced the smooth dome & straight black line on Rock Lichen with angular fractured dark weathered
//          karst boulders & recessed step ledges so vivid chartreuse Voronoi Map Lichen (with black prothallus
//          cracks) and large deeply-lobed pale-sage Foliose rosettes pop with crisp photographic contrast!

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
  const dens = isAll ? 0.34 : 1.0;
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
  // SHARED HELPER: PROPER ORTHONORMAL CURVED GNARLED WOODLAND BOUGH / TWIG
  //    (Guarantees ZERO smooth geometric cones / rabbit-ears — natural curves, bark furrows & forks!)
  // ===========================================================================
  const emitGnarledLimb = (
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    archY: number, bowX: number, bowZ: number,
    rad0: number, rad1: number,
    barkBudget: number,
    barkCol: [number, number, number],
    withLichenDust: boolean,
    pSeed: number
  ) => {
    const golden = 2.39996323;
    const kinkPh = rng() * Math.PI * 2;
    const evalCurve = (t: number) => {
      const s = Math.sin(t * Math.PI);
      const kink = Math.sin(t * Math.PI * 2.2 + kinkPh) * 0.045 * s;
      const x = mix(x0, x1, t) + s * bowX + kink;
      const y = mix(y0, y1, t) + s * archY + Math.cos(t * Math.PI * 2.0 + kinkPh) * 0.032 * s;
      const z = mix(z0, z1, t) + s * bowZ - kink * 0.7;
      // Organic knotted taper (swells slightly at base collar, tapers cleanly to living twig tip!)
      const r = mix(rad0, rad1, Math.pow(t, 0.72)) * (1.0 + 0.08 * Math.sin(t * 14.0 + kinkPh));
      return { x, y, z, r };
    };

    const nPts = Math.max(260, Math.round(barkBudget * dens));
    for (let i = 0; i < nPts; i++) {
      const t = (i + rng()) / nPts;
      const ang = i * golden * 1.9 + (rng() - 0.5) * 0.35;
      const p0 = evalCurve(t);
      const p1 = evalCurve(Math.min(1.0, t + 0.015));
      const [tx, ty, tz] = normalize3(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z);
      // Proper orthonormal frame even on near-vertical limbs!
      const refX = Math.abs(ty) > 0.90 ? 1.0 : 0.0;
      const refY = Math.abs(ty) > 0.90 ? 0.0 : 1.0;
      const refZ = 0.0;
      const [lx, ly, lz] = normalize3(ty * refZ - tz * refY, tz * refX - tx * refZ, tx * refY - ty * refX);
      const [ux, uy, uz] = normalize3(ty * lz - tz * ly, tz * lx - tx * lz, tx * ly - ty * lx);

      const ca = Math.cos(ang), sa = Math.sin(ang);
      const nB = fbm3(p0.x * 4.5 + ca * 1.8, p0.y * 4.5 + sa * 1.8, p0.z * 4.5);
      const furrow = Math.pow(0.5 + 0.5 * Math.sin(ang * 11.0 + t * 8.0 + nB * 3.0), 0.65);
      const rr = p0.r * (0.88 + 0.22 * furrow);
      const ox = (lx * ca + ux * sa) * rr;
      const oy = (ly * ca + uy * sa) * rr;
      const oz = (lz * ca + uz * sa) * rr;
      const [nx, ny, nz] = normalize3(ox, oy, oz);

      const ao = mix(0.28, 1.08, furrow) * mix(0.65, 1.06, clamp(ny * 0.5 + 0.5, 0, 1));
      if (withLichenDust && ny > 0.22 && nB > 0.44) {
        // Pale sage-green crustose/foliose lichen dusting damp upper bark shoulders! (9542, 9543.jpg!)
        const lSh = mix(0.76, 1.10, nB);
        pushPt(p0.x + ox, p0.y + oy, p0.z + oz, nx, ny, nz,
          0.44 * lSh, 0.56 * lSh, 0.39 * lSh, 1, 3, mix(0.014, 0.009, t), 0.0, pSeed, 0.65);
      } else {
        pushPt(p0.x + ox, p0.y + oy, p0.z + oz, nx, ny, nz,
          barkCol[0] * ao, barkCol[1] * ao, barkCol[2] * ao,
          0, 1, mix(0.017, 0.009, t), 0.0, pSeed, 0.48);
      }
    }
    return evalCurve;
  };

  // Connected woody leafy twig shoot sprouting directly off a bough (ZERO floating detached leaf dots!)
  const emitConnectedLeafyTwig = (
    bx: number, by: number, bz: number,
    dirX: number, dirY: number, dirZ: number,
    len: number, pSeed: number
  ) => {
    const [dx, dy, dz] = normalize3(dirX, dirY, dirZ);
    const [sx, , sz] = normalize3(-dz, 0, dx);
    const segs = 12;
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const px = bx + dx * (t * len);
      const py = by + dy * (t * len) + Math.sin(t * Math.PI) * 0.025;
      const pz = bz + dz * (t * len);
      // Continuous connected dark woody twig stem
      pushPt(px, py, pz, dx * 0.2, 0.96, dz * 0.2, 0.16, 0.13, 0.09, 0, 7, mix(0.0075, 0.0042, t), t * 0.22, pSeed, 0.50);
      // Paired clusters of crisp woodland leaves directly attached to twig nodes!
      if (k >= 4 && k % 2 === 0) {
        for (const side of [-1, 1]) {
          const lx = px + sx * (side * 0.024) + dx * 0.012;
          const ly = py + 0.010;
          const lz = pz + sz * (side * 0.024) + dz * 0.012;
          for (let m = 0; m < 3; m++) {
            const mf = m / 2.0;
            pushPt(lx + sx * (side * mf * 0.026), ly + mf * 0.008, lz + sz * (side * mf * 0.026),
              sx * side * 0.25, 0.94, sz * side * 0.25,
              mix(0.11, 0.22, mf), mix(0.32, 0.50, mf), mix(0.03, 0.06, mf),
              3, 3, mix(0.013, 0.009, mf), clamp(0.18 + t * 0.26, 0.14, 0.48), pSeed, 0.80);
          }
        }
      }
    }
  };

  // ===========================================================================
  // HELPER 1: HIGH-CONTRAST RUFFLED FOLIOSE SHIELD LICHEN ROSETTE (Flavoparmelia / Parmelia — 9540, 9541.jpg!)
  // ===========================================================================
  const emitFolioseRosette = (
    cx: number, cy: number, cz: number,
    nx: number, ny: number, nz: number,
    rad: number, seafoamTint: number, pSeed: number
  ) => {
    const refX = Math.abs(ny) < 0.85 ? 0 : 1;
    const refY = Math.abs(ny) < 0.85 ? 1 : 0;
    const refZ = 0;
    const [uX, uY, uZ] = normalize3(ny * refZ - nz * refY, nz * refX - nx * refZ, nx * refY - ny * refX);
    const [vX, vY, vZ] = normalize3(ny * uZ - nz * uY, nz * uX - nx * uZ, nx * uY - ny * uX);

    const lobeFreq = Math.floor(rRange(7, 11));
    const phase = rng() * Math.PI * 2;
    const nPts = Math.max(130, Math.round(440 * dens));
    const golden = 2.39996323;

    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const ang = i * golden * 1.4 + (rng() - 0.5) * 0.20;

      const lobe1 = 0.74 + 0.26 * Math.cos(ang * lobeFreq + phase);
      const lobe2 = 1.0 + 0.12 * Math.sin(ang * (lobeFreq * 2.0) - phase * 1.3);
      const maxR = rad * lobe1 * lobe2;
      const r = rf * maxR;
      const ca = Math.cos(ang), sa = Math.sin(ang);

      const rimCurl = smoothstepJS(0.66, 1.0, rf) * 0.013;
      const centerWrinkle = (1.0 - rf) * (0.007 + 0.009 * Math.sin(r * 44.0 + ang * 3.0));
      const lift = 0.008 + rimCurl + centerWrinkle;

      const px = cx + (uX * ca + vX * sa) * r + nx * lift;
      const py = cy + (uY * ca + vY * sa) * r + ny * lift;
      const pz = cz + (uZ * ca + vZ * sa) * r + nz * lift;

      // Crisp dark rhizine rim shadow underneath scalloped leafy edges (exact 9541.jpg!)
      if (rf > 0.86 && (i % 3 === 0)) {
        pushPt(px - nx * 0.005, py - ny * 0.005, pz - nz * 0.005, nx, ny, nz,
          0.025, 0.028, 0.024, 1, 0, 0.012, 0.0, pSeed, 0.05);
      }

      // Rich pale-sage / seafoam leafy lobes with warm olive-ochre granular center (9540, 9541.jpg!)
      const nTex = fbm3(px * 18.0, py * 18.0, pz * 18.0);
      const outer = smoothstepJS(0.24, 0.88, rf);
      const sh = mix(0.84, 1.12, nTex) * mix(0.80, 1.12, outer);
      const colR = mix(mix(0.42, 0.50, seafoamTint), mix(0.60, 0.66, seafoamTint), outer) * sh;
      const colG = mix(mix(0.48, 0.60, seafoamTint), mix(0.76, 0.84, seafoamTint), outer) * sh;
      const colB = mix(mix(0.30, 0.48, seafoamTint), mix(0.52, 0.68, seafoamTint), outer) * sh;

      pushPt(px, py, pz, nx, ny, nz, colR, colG, colB,
        1, rf > 0.76 ? 3 : 2, mix(0.0105, 0.0080, rf), 0.0, pSeed, mix(0.45, 0.94, outer));
    }
  };

  // ===========================================================================
  // HELPER 2: ORGANIC SHAGGY TUFTED USNEA / OLD MAN'S BEARD TRESSES (ZERO BEADED CURTAIN-ROD!)
  //    (Thick pale-sage lichen collar gripping bark -> irregular billowing tapered tresses with dense webs! 9542, 9543.jpg!)
  // ===========================================================================
  const emitUsneaTress = (
    ax: number, ay: number, az: number,
    boughRad: number,
    tressLength: number,
    clumpWidth: number,
    strandCount: number,
    pSeed: number
  ) => {
    // 1. Thick shaggy pale-sage Usnea attachment tuft wrapping the branch top/underside! (9542, 9543.jpg!)
    const collarPts = Math.max(18, Math.round(48 * sqrtDens));
    for (let c = 0; c < collarPts; c++) {
      const ca = (c / collarPts) * Math.PI * 2 + rng() * 0.4;
      const cr = boughRad * rRange(0.95, 1.45);
      const lx = ax + (rng() - 0.5) * clumpWidth * 1.4;
      const ly = ay + Math.sin(ca) * cr;
      const lz = az + Math.cos(ca) * cr;
      pushPt(lx, ly, lz, 0.2, Math.sin(ca) * 0.6 + 0.3, Math.cos(ca) * 0.6,
        rRange(0.42, 0.58), rRange(0.54, 0.70), rRange(0.34, 0.48),
        2, 15, rRange(0.0085, 0.0135), 0.14, pSeed, 0.45);
    }

    // 2. Irregular pointed tapering beard tress (multiple interlocking wavy strands converging to a wispy point! 9543.jpg!)
    const nStrands = Math.max(8, Math.round(strandCount * sqrtDens));
    const tressDriftX = rRange(-0.07, 0.07);
    const tressDriftZ = rRange(-0.07, 0.07);
    const basePh = rng() * Math.PI * 2;

    for (let s = 0; s < nStrands; s++) {
      // Heavy power-law length distribution: a few dramatic long central tails + many shorter billowing side-wisps!
      const isCore = (s < Math.max(2, Math.floor(nStrands * 0.26)));
      const sLen = tressLength * (isCore ? rRange(0.78, 1.12) : rRange(0.24, 0.72));
      const a = (s / nStrands) * Math.PI * 2 + rng() * 0.8;
      const topR = Math.pow(rng(), 0.7) * clumpWidth * (isCore ? 0.55 : 1.0);
      const sx0 = ax + Math.cos(a) * topR;
      const sy0 = ay - boughRad * rRange(0.25, 0.85);
      const sz0 = az + Math.sin(a) * topR;

      const segs = Math.max(12, Math.round(sLen * 44.0));
      const wavePh = basePh + rng() * 1.8;
      const hue = rng();

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        // Converging conical beard taper (widest near top tuft, tapering gracefully into wispy filament point!)
        const cone = Math.pow(1.0 - kt, 0.68);
        const swell = 1.0 + Math.sin(kt * Math.PI * 1.6) * 0.22;
        const wiggleX = Math.sin(kt * 8.5 + wavePh) * 0.018 * (0.25 + 0.75 * kt);
        const wiggleZ = Math.cos(kt * 7.2 + wavePh) * 0.016 * (0.25 + 0.75 * kt);

        const wx = ax + (sx0 - ax) * (cone * swell) + tressDriftX * kt + wiggleX;
        const wy = Math.max(0.06, sy0 - kt * sLen);
        const wz = az + (sz0 - az) * (cone * swell) + tressDriftZ * kt + wiggleZ;

        const lum = mix(0.68, 1.14, kt * 0.55 + hue * 0.45);
        const r = mix(0.40, 0.64, kt * 0.55 + hue * 0.45) * lum;
        const g = mix(0.52, 0.74, kt * 0.50 + hue * 0.50) * lum;
        const b = mix(0.32, 0.50, kt * 0.55 + hue * 0.45) * lum;

        const ptSize = mix(0.0088, 0.0042, kt);
        const flex = clamp(0.08 + kt * 0.88, 0.06, 0.96);
        pushPt(wx, wy, wz, Math.cos(a) * 0.6, 0.25, Math.sin(a) * 0.6,
          r, g, b, 2, (k % 3 === 0) ? 7 : ((k % 3 === 1) ? 14 : 15), ptSize, flex, pSeed, clamp(0.28 + kt * 0.72, 0, 1));

        // Dense feathery cross-fibrils matting adjacent strands together into gossamer webs (exact 9543.jpg!)
        if (k > 1 && k < segs - 1 && (k % 2 === 0) && rng() < 0.78) {
          const fa = rng() * Math.PI * 2;
          const fLen = rRange(0.016, 0.040) * (0.35 + 0.65 * cone);
          pushPt(wx + Math.cos(fa) * fLen * 0.55, wy - fLen * 0.35, wz + Math.sin(fa) * fLen * 0.55,
            Math.cos(fa) * 0.7, 0.3, Math.sin(fa) * 0.7, r * 1.06, g * 1.08, b * 1.05,
            2, 14, ptSize * 0.82, flex, pSeed, clamp(0.45 + kt * 0.55, 0, 1));
          pushPt(wx + Math.cos(fa) * fLen, wy - fLen * 0.65, wz + Math.sin(fa) * fLen,
            Math.cos(fa) * 0.7, 0.3, Math.sin(fa) * 0.7, r * 1.10, g * 1.12, b * 1.08,
            2, 15, ptSize * 0.66, flex, pSeed, clamp(0.55 + kt * 0.45, 0, 1));
        }
      }
    }
  };

  // ===========================================================================
  // HELPER 3: SOLID CONTINUOUS 5-LOBED GLOSSY VEINED ENGLISH IVY LEAF (ZERO DOTTED CONFETTI! 9545, 9546.jpg!)
  // ===========================================================================
  const emitSolidEnglishIvyLeaf = (
    px: number, py: number, pz: number,
    outX: number, outY: number, outZ: number,
    leafLen: number, leafAge: number, flex: number, pSeed: number
  ) => {
    const [nx, ny, nz] = normalize3(outX, outY + 0.32, outZ);
    const [fwdX, fwdY, fwdZ] = normalize3(outX * 0.65, -0.62 + rRange(-0.20, 0.24), outZ * 0.65);
    const [sideX, sideY, sideZ] = normalize3(ny * fwdZ - nz * fwdY, nz * fwdX - nx * fwdZ, nx * fwdY - ny * fwdX);

    // Rich dark glossy evergreen forest-jade for mature leaves, vivid chartreuse-emerald for young shoots! (9545, 9546.jpg!)
    const baseR = mix(0.022, 0.13, leafAge);
    const baseG = mix(0.145, 0.40, leafAge);
    const baseB = mix(0.018, 0.036, leafAge);

    const bpx = px + nx * 0.012;
    const bpy = py + ny * 0.012;
    const bpz = pz + nz * 0.012;

    // 1. Solid overlapping central palm body (3 tight core points + pale mint-white central radiating vein!)
    pushPt(bpx + fwdX * (leafLen * 0.28), bpy + fwdY * (leafLen * 0.28), bpz + fwdZ * (leafLen * 0.28),
      nx, ny, nz, mix(baseR, 0.44, 0.58), mix(baseG, 0.68, 0.58), mix(baseB, 0.30, 0.58),
      3, 3, leafLen * 0.28, flex, pSeed, 0.50); // Pale palmate vein hub!

    // 2. 5 solid filled palmate lobes (overlapping points so each leaf reads as a crisp solid star silhouette!)
    const lobeAngles = [0.0, 0.64, -0.64, 1.32, -1.32];
    const lobeLens   = [1.00, 0.74, 0.74, 0.46, 0.46];
    for (let l = 0; l < 5; l++) {
      const ca = Math.cos(lobeAngles[l]), sa = Math.sin(lobeAngles[l]);
      const dirX = fwdX * ca + sideX * sa;
      const dirY = fwdY * ca + sideY * sa;
      const dirZ = fwdZ * ca + sideZ * sa;
      const lLen = leafLen * lobeLens[l];
      const steps = l === 0 ? 3 : 2;
      for (let k = 1; k <= steps; k++) {
        const kt = k / steps;
        const wx = bpx + dirX * (lLen * kt);
        const wy = bpy + dirY * (lLen * kt);
        const wz = bpz + dirZ * (lLen * kt);
        const isVein = (l < 3 && k === 1);
        const r = isVein ? mix(baseR, 0.38, 0.48) : baseR * mix(0.84, 1.18, kt);
        const g = isVein ? mix(baseG, 0.62, 0.48) : baseG * mix(0.88, 1.16, kt);
        const b = isVein ? mix(baseB, 0.24, 0.48) : baseB * mix(0.86, 1.14, kt);
        const rad = leafLen * mix(0.30, 0.16, kt) * (l < 3 ? 1.0 : 0.86);
        pushPt(wx, wy, wz, nx, ny, nz, r, g, b,
          3, k === steps ? 15 : 3, rad, flex, pSeed, isVein ? 0.50 : mix(0.08, 0.34, kt));
      }
    }
  };

  // ===========================================================================
  // HELPER 4: WILD CLEMATIS PINNATE LEAF SPRAY + SUMMER STAR BLOSSOMS + SILKY SEED PLUMES
  // ===========================================================================
  const emitClematisNode = (
    px: number, py: number, pz: number,
    outX: number, outY: number, outZ: number,
    scale: number, flex: number, pSeed: number,
    withBlossomOrPlume: boolean
  ) => {
    const [dx, dy, dz] = normalize3(outX, outY + 0.25, outZ);
    const [sx, , sz] = normalize3(-dz, 0, dx);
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
          3, 3, 0.015 * scale, flex, pSeed, 0.75);
      }
    }
    if (withBlossomOrPlume) {
      const fx = px + dx * (scale * 0.09), fy = py + 0.038, fz = pz + dz * (scale * 0.09);
      for (let p = 0; p < 5; p++) {
        const a = (p / 4.0) * Math.PI * 2;
        const rr = p === 0 ? 0.0 : 0.020 * scale;
        pushPt(fx + Math.cos(a) * rr, fy + (p === 0 ? 0.005 : 0.0), fz + Math.sin(a) * rr,
          0.1, 0.98, 0.1,
          p === 0 ? 0.88 : 0.95, p === 0 ? 0.82 : 0.96, p === 0 ? 0.40 : 0.84,
          4, 8, (p === 0 ? 0.011 : 0.013) * scale, flex * 1.1, pSeed, 0.18);
      }
      for (let s = 0; s < 8; s++) {
        const a = (s / 8.0) * Math.PI * 2 + pSeed * 6.0;
        const r = rRange(0.010, 0.036) * scale;
        pushPt(fx + Math.cos(a) * r, fy + rRange(-0.012, 0.024), fz + Math.sin(a) * r,
          Math.cos(a) * 0.5, 0.82, Math.sin(a) * 0.5, 0.86, 0.88, 0.84,
          4, 15, rRange(0.009, 0.014) * scale, flex * 1.25, pSeed, 0.55);
      }
    }
  };

  // ===========================================================================
  // VIEW 1: ROCK LICHEN (HIGH-CONTRAST FRACTURED DARK SLATE/LIMESTONE CRAG + VIVID MAP LICHEN + FOLIOSE ROSETTES!)
  // ===========================================================================
  const buildRockLichenOutcrop = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // Sculpted angular dark-weathered rock boulder with genuine flat cleavage facets (ZERO smooth pillow dome or straight painted line!)
    const emitLichenCragBoulder = (
      bx: number, by: number, bz: number,
      rx: number, ry: number, rz: number,
      yaw: number, budget: number,
      rosetteCount: number
    ) => {
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      // 6 sharp rock cleavage planes for unmistakable chiseled angular boulder silhouette!
      const planes: Array<[number, number, number, number]> = [];
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6.0) * Math.PI * 2 + rRange(-0.22, 0.22);
        const [pnx, pny, pnz] = normalize3(Math.cos(pa) * 0.92, rRange(0.22, 0.82), Math.sin(pa) * 0.92);
        planes.push([pnx, pny, pnz, rRange(0.60, 0.82)]);
      }

      const evalRock = (phi: number, theta: number) => {
        const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
        let rSc = 1.0;
        for (const [pnx, pny, pnz, pd] of planes) {
          const dp = sx * pnx + sy * pny + sz * pnz;
          if (dp > pd) rSc = Math.min(rSc, mix(1.0, pd / Math.max(0.15, dp), 0.88));
        }
        const nM = fbm3(bx * 2.1 + sx * 2.5, by * 2.1 + sy * 2.5, bz * 2.1 + sz * 2.5);
        const nF = fbm3(bx * 6.0 + sx * 7.2 + 2.3, by * 6.0 + sy * 7.2, bz * 6.0 + sz * 7.2 - 1.9);
        const warp = rSc * (0.88 + 0.20 * nM + 0.05 * (nF - 0.5));
        const syD = sy > 0 ? Math.pow(sy, 0.58) : sy * 0.26;
        const lx = sx * rx * warp, ly = syD * ry * warp, lz = sz * rz * warp;
        const wx = bx + lx * cyaw - lz * syaw, wy = by + ly, wz = bz + lx * syaw + lz * cyaw;
        const [nx, ny, nz] = normalize3(
          (sx / Math.max(0.08, rx)) * cyaw - (sz / Math.max(0.08, rz)) * syaw,
          Math.max(0.10, syD / Math.max(0.06, ry)),
          (sx / Math.max(0.08, rx)) * syaw + (sz / Math.max(0.08, rz)) * cyaw
        );
        return { wx, wy, wz, nx, ny, nz, nM, nF };
      };

      const nPts = Math.max(1400, Math.round(budget * dens));
      for (let i = 0; i < nPts; i++) {
        const u = (i + rng()) / nPts;
        const phi = Math.acos(clamp(1.0 - u * 1.12, -0.12, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.26;
        const s = evalRock(phi, theta);
        if (s.wy < -0.012) continue;

        // Darker charcoal-slate weathered rock base (0.11..0.30) so Chartreuse Map Lichen & Pale Sage Foliose Rosettes POP! (9539, 9540, 9541.jpg!)
        const baseRock = mix(0.11, 0.30, s.nF * 0.42 + s.nM * 0.58) * mix(0.55, 1.08, clamp(s.wy / Math.max(0.08, ry), 0, 1));
        const colonyN = fbm3(s.wx * 2.5 + 4.1, s.wy * 2.5, s.wz * 2.5 - 2.9);
        const wCell = worleyBorder3(s.wx * 16.5, s.wy * 16.5, s.wz * 16.5);
        const macroCell = worleyBorder3(s.wx * 4.8 + 1.7, s.wy * 4.8, s.wz * 4.8 - 3.1);

        if (s.ny > 0.22 && colonyN > 0.44) {
          if (macroCell.cellId < 0.46) {
            // 1. Vivid Electric Chartreuse-Yellow Map Lichen (Rhizocarpon geographicum) with JET-BLACK prothallus borders! (9539.jpg!)
            const isBlackBorder = (wCell.edge < 0.17) || (macroCell.edge < 0.10);
            if (isBlackBorder) {
              pushPt(s.wx + s.nx * 0.003, s.wy + s.ny * 0.003, s.wz + s.nz * 0.003, s.nx, s.ny, s.nz,
                0.032, 0.038, 0.028, 1, 0, 0.013, 0.0, pSeed, 0.10);
            } else {
              const gVar = 0.88 + wCell.cellId * 0.24;
              pushPt(s.wx + s.nx * 0.004, s.wy + s.ny * 0.004, s.wz + s.nz * 0.004, s.nx, s.ny, s.nz,
                0.68 * gVar, 0.86 * gVar, 0.16 * gVar, 1, 3, rRange(0.013, 0.019), 0.0, pSeed, 0.78);
            }
          } else if (macroCell.cellId < 0.70) {
            // 2. Pale Ivory-Silver Cracked Crustose Lichen Thallus (center mosaic patch in 9539.jpg!)
            const isCrackEdge = (wCell.edge < 0.12) || (macroCell.edge < 0.09);
            const sh = isCrackEdge ? 0.24 : mix(0.76, 0.96, s.nF);
            pushPt(s.wx + s.nx * 0.004, s.wy + s.ny * 0.004, s.wz + s.nz * 0.004, s.nx, s.ny, s.nz,
              0.76 * sh, 0.77 * sh, 0.69 * sh, 1, 2, rRange(0.013, 0.019), 0.0, pSeed, 0.62);
          } else if (macroCell.cellId < 0.84) {
            // 3. Soft Blue-Grey / Silver-Sage Crustose Patch (9539.jpg!)
            const sh = (wCell.edge < 0.12) ? 0.30 : mix(0.64, 0.88, s.nF);
            pushPt(s.wx + s.nx * 0.003, s.wy + s.ny * 0.003, s.wz + s.nz * 0.003, s.nx, s.ny, s.nz,
              0.46 * sh, 0.56 * sh, 0.54 * sh, 1, 2, rRange(0.013, 0.019), 0.0, pSeed, 0.52);
          } else {
            pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
              baseRock * 0.95, baseRock * 0.97, baseRock * 1.02, 0, 2, rRange(0.016, 0.023), 0.0, pSeed, 0.22);
          }
        } else {
          pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
            baseRock * 0.94, baseRock * 0.97, baseRock * 1.03, 0, 2, rRange(0.017, 0.024), 0.0, pSeed, 0.22);
        }
      }

      // Sculpted large raised pale-sage & seafoam Foliose Shield Lichen Rosettes! (9540, 9541.jpg!)
      for (let rIdx = 0; rIdx < rosetteCount; rIdx++) {
        const phi = rRange(0.20, 0.96);
        const theta = (rIdx / Math.max(1, rosetteCount)) * Math.PI * 2 + rRange(-0.28, 0.28);
        const s = evalRock(phi, theta);
        if (s.wy < 0.08 || s.ny < 0.34) continue;
        emitFolioseRosette(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, rRange(0.14, 0.26), (rIdx % 2 === 0) ? 0.20 : 0.80, pSeed);
      }
    };

    // Asymmetric interlocking multi-tier fractured limestone/slate outcrop (genuine dark crevice between slabs!)
    emitLichenCragBoulder(cx - 0.16, -0.02, cz - 0.08, 0.92, 0.62, 0.72,  0.34, 17500, 7);
    emitLichenCragBoulder(cx + 0.58, -0.02, cz + 0.18, 0.64, 0.44, 0.54, -0.52,  9500, 4);
    emitLichenCragBoulder(cx - 0.78, -0.02, cz + 0.40, 0.44, 0.26, 0.36,  0.72,  5600, 3);
    emitLichenCragBoulder(cx + 0.14, -0.02, cz + 0.62, 0.32, 0.18, 0.26, -0.20,  3200, 2);
  };

  // ===========================================================================
  // VIEW 2: HANGING TREE LICHEN (USNEA / OLD MAN'S BEARD ON GNARLED MULTI-FORKED OAK/WILLOW BOUGH ARCH!)
  // ===========================================================================
  const buildHangingUsneaBough = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const bark: [number, number, number] = [0.22, 0.18, 0.14];

    // 1. Sturdy grounded gnarled woodland trunk flaring at base with 4 surface roots (ZERO cut stick!)
    emitGnarledLimb(cx + 0.88, -0.02, cz - 0.12, cx + 0.58, 2.02, cz - 0.02, 0.05, 0.12, 0.08, 0.28, 0.14, 4800, bark, true, pSeed);
    for (let r = 0; r < 4; r++) {
      const ra = r * 1.57 + 0.5;
      emitGnarledLimb(cx + 0.88, 0.16, cz - 0.12, cx + 0.88 + Math.cos(ra) * 0.55, -0.01, cz - 0.12 + Math.sin(ra) * 0.55,
        0.06, 0.04, 0.04, 0.11, 0.028, 420, bark, true, pSeed);
    }

    // 2. Natural upper crown fork continuing off the trunk top so it never ends in a blunt stub!
    const crownFork = emitGnarledLimb(cx + 0.58, 1.98, cz - 0.02, cx + 1.05, 2.68, cz - 0.34, 0.10, -0.08, 0.08, 0.13, 0.028, 1400, bark, true, pSeed);
    for (const t of [0.55, 0.82]) {
      const p = crownFork(t);
      emitConnectedLeafyTwig(p.x, p.y, p.z, 0.4, 0.7, -0.4, 0.36, pSeed);
    }

    // 3. Sweeping Main Hero Gnarled Oak/Willow Bough arching gracefully across the scene + connected leafy twigs + shaggy Usnea tresses!
    const mainBough = emitGnarledLimb(cx + 0.64, 1.66, cz - 0.04, cx - 1.16, 1.24, cz + 0.26, 0.28, 0.04, 0.16, 0.135, 0.028, 4600, bark, true, pSeed);
    // Secondary forked sub-limb branching forward-left off the main bough! (9542.jpg!)
    const midPt = mainBough(0.42);
    const forkBough = emitGnarledLimb(midPt.x, midPt.y, midPt.z, cx - 0.96, 0.94, cz - 0.44, 0.14, -0.06, -0.10, 0.075, 0.020, 2200, bark, true, pSeed);
    // Upper soaring sister bough
    const upperBough = emitGnarledLimb(cx + 0.60, 1.92, cz - 0.02, cx - 0.74, 2.34, cz - 0.28, 0.16, -0.04, -0.08, 0.095, 0.022, 2600, bark, true, pSeed);
    // Lower drooping side limb
    const lowerBough = emitGnarledLimb(cx + 0.72, 1.08, cz - 0.08, cx - 0.68, 0.82, cz + 0.48, 0.10, 0.05, 0.12, 0.082, 0.020, 2200, bark, true, pSeed);

    // Drape organic, multi-length SHAGGY TUFTED USNEA TRESSES along all 4 living limbs (dramatic variation 0.22m..1.18m! 9542, 9543.jpg!)
    const mainTresses: Array<[number, number, number, number]> = [
      // [t, length, clumpW, strands]
      [0.14, 0.52, 0.065, 16],
      [0.24, 0.96, 0.090, 26],
      [0.36, 0.42, 0.055, 14],
      [0.48, 1.18, 0.105, 32], // Dramatic hero Old Man's Beard tress! (9543.jpg!)
      [0.60, 0.68, 0.075, 20],
      [0.72, 0.88, 0.082, 24],
      [0.84, 0.36, 0.048, 12],
    ];
    for (const [t, len, cw, st] of mainTresses) {
      const p = mainBough(t);
      emitUsneaTress(p.x, p.y, p.z, p.r, len, cw, st, pSeed);
    }
    for (const [t, len, cw, st] of [[0.22, 0.58, 0.065, 16], [0.46, 0.76, 0.078, 22], [0.72, 0.44, 0.055, 14]]) {
      const p = forkBough(t);
      emitUsneaTress(p.x, p.y, p.z, p.r, len, cw, st, pSeed);
    }
    for (const [t, len, cw, st] of [[0.24, 0.78, 0.076, 20], [0.52, 0.98, 0.088, 26], [0.78, 0.50, 0.058, 15]]) {
      const p = upperBough(t);
      emitUsneaTress(p.x, p.y, p.z, p.r, len, cw, st, pSeed);
    }
    for (const [t, len, cw, st] of [[0.28, 0.46, 0.058, 14], [0.58, 0.64, 0.068, 18], [0.80, 0.34, 0.045, 12]]) {
      const p = lowerBough(t);
      emitUsneaTress(p.x, p.y, p.z, p.r, len, cw, st, pSeed);
    }

    // Connected woody leafy twigs sprouting naturally along the outer branch tips (ZERO floating dots!)
    for (const [curve, ts] of [[mainBough, [0.54, 0.78, 0.94]], [upperBough, [0.45, 0.72, 0.92]], [forkBough, [0.65, 0.90]], [lowerBough, [0.70, 0.92]]] as const) {
      for (const t of ts) {
        const p = curve(t);
        emitConnectedLeafyTwig(p.x, p.y + p.r * 0.5, p.z, rRange(-0.8, 0.2), rRange(0.45, 0.95), rRange(-0.5, 0.5), rRange(0.28, 0.46), pSeed);
      }
    }
  };

  // ===========================================================================
  // VIEW 3: ENGLISH IVY & WILD CLEMATIS SPIRALING UP A MATURE LIVING TRUNK (ZERO CONE RABBIT-EARS!)
  // ===========================================================================
  const buildIvyClematisTrunk = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const height = 2.28;
    const radBase = 0.42;
    const radTop = 0.26;
    const rootPhase = rng() * Math.PI * 2;
    const bark: [number, number, number] = [0.24, 0.20, 0.16];

    const evalTrunk = (yFrac: number, ang: number) => {
      const y = yFrac * height;
      const bowX = Math.sin(yFrac * Math.PI * 0.85) * 0.07;
      const flare = Math.pow(Math.max(0.0, 1.0 - yFrac / 0.32), 2.0);
      const buttress = 1.0 + flare * (0.48 + 0.30 * Math.sin(ang * 5.0 + rootPhase));
      const baseR = mix(radBase, radTop, Math.pow(yFrac, 0.74)) * buttress;
      const fN = fbm3(Math.cos(ang) * 2.4 + cx, y * 1.1, Math.sin(ang) * 2.4 + cz);
      const fineN = fbm3(Math.cos(ang) * 6.5 + 3.1, y * 3.8, Math.sin(ang) * 6.5 - 2.3);
      const ridge = Math.pow(0.5 + 0.5 * Math.sin(ang * 16.0 + fN * 3.4), 0.62);
      const r = baseR + (ridge - 0.45) * 0.054 + (fineN - 0.5) * 0.012;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      return { wx: cx + bowX + ca * r, wy: y, wz: cz + sa * r, nx: ca, ny: flare * 0.4, nz: sa, r, ridge, fineN, bowX };
    };

    // 1. Deeply Furrowed Mature Oak/Ash Trunk + 5 Grounded Surface Roots
    const nBark = Math.max(4800, Math.round(17000 * dens));
    for (let i = 0; i < nBark; i++) {
      const yFrac = (i + rng()) / nBark;
      const ang = i * golden * 2.1 + (rng() - 0.5) * 0.35;
      const s = evalTrunk(yFrac, ang);
      const ao = mix(0.20, 1.08, s.ridge) * mix(0.70, 1.04, smoothstepJS(0.0, 0.25, yFrac));
      const sh = (0.88 + s.fineN * 0.22) * ao;
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, bark[0] * sh, bark[1] * sh, bark[2] * sh,
        0, s.ridge > 0.5 ? 1 : 2, rRange(0.016, 0.022), 0.0, pSeed, 0.46);
    }

    for (let r = 0; r < 5; r++) {
      const ra = rootPhase + (r / 5) * Math.PI * 2 + rRange(-0.2, 0.2);
      emitGnarledLimb(cx + Math.cos(ra) * 0.24, 0.18, cz + Math.sin(ra) * 0.24,
        cx + Math.cos(ra) * 0.82, -0.01, cz + Math.sin(ra) * 0.82,
        0.07, 0.05, 0.05, 0.13, 0.03, 440, bark, false, pSeed);
    }

    // 2. Properly Curved Gnarled Living Upper Crown Boughs (using orthonormal Frenet frames — ZERO geometric rabbit-ear cones!)
    const topX = cx + Math.sin(0.85 * Math.PI) * 0.07;
    const b1 = emitGnarledLimb(topX, height * 0.90, cz, topX - 0.58, height + 0.96, cz + 0.42, 0.14, -0.10, 0.12, radTop * 0.82, 0.036, 2400, bark, false, pSeed);
    const b2 = emitGnarledLimb(topX, height * 0.88, cz, topX + 0.68, height + 0.84, cz - 0.38, 0.12,  0.12, -0.08, radTop * 0.72, 0.032, 2100, bark, false, pSeed);
    const b3 = emitGnarledLimb(topX, height * 0.84, cz, topX + 0.18, height + 0.78, cz + 0.64, 0.10,  0.08, 0.10, radTop * 0.58, 0.028, 1600, bark, false, pSeed);
    for (const curve of [b1, b2, b3]) {
      const p = curve(0.84);
      emitConnectedLeafyTwig(p.x, p.y, p.z, p.x - topX, 0.55, p.z - cz, 0.34, pSeed);
    }

    // 3. SHINGLED SOLID DARK GLOSSY ENGLISH IVY RUNNERS SPIRALING UP THE TRUNK (9545.jpg!)
    const nIvyRunners = 9;
    for (let v = 0; v < nIvyRunners; v++) {
      const startAng = (v / nIvyRunners) * Math.PI * 2 + rRange(-0.25, 0.25);
      const spiralDir = (v % 2 === 0 ? 1 : -1) * rRange(1.1, 2.2);
      const topYFrac = rRange(0.72, 0.98);
      const stemSegs = Math.max(36, Math.round(74 * sqrtDens));

      for (let k = 0; k < stemSegs; k++) {
        const t = k / (stemSegs - 1);
        const yF = clamp(t * topYFrac, 0.01, 0.98);
        const ang = startAng + t * spiralDir + Math.sin(t * 8.0 + v) * 0.16;
        const tr = evalTrunk(yF, ang);
        const clingR = tr.r + 0.018;
        const vx = cx + tr.bowX + Math.cos(ang) * clingR;
        const vy = tr.wy;
        const vz = cz + Math.sin(ang) * clingR;
        pushPt(vx, vy, vz, Math.cos(ang), 0.15, Math.sin(ang), 0.15, 0.14, 0.08, 0, 7, 0.010, 0.0, pSeed, 0.70);

        // Dense shingled solid 5-lobed veined glossy English Ivy leaves tightly hugging the trunk!
        const leafSide = (k % 2 === 0) ? 1 : -1;
        const offA = ang + leafSide * rRange(0.08, 0.22);
        const ox = Math.cos(offA), oz = Math.sin(offA);
        const lLen = rRange(0.088, 0.140) * (1.0 - t * 0.18);
        emitSolidEnglishIvyLeaf(vx + ox * 0.014, vy, vz + oz * 0.014, ox, rRange(-0.1, 0.24), oz,
          lLen, clamp(0.12 + t * 0.52 + rng() * 0.22, 0, 1), 0.10, pSeed);

        if (t > 0.64 && (k % 12 === 0)) {
          for (let b = 0; b < 5; b++) {
            const ba = (b / 5.0) * Math.PI * 2;
            pushPt(vx + ox * 0.052 + Math.cos(ba) * 0.014, vy + 0.015 + Math.sin(ba) * 0.012, vz + oz * 0.052,
              ox, 0.5, oz, 0.06, 0.08, 0.14, 4, 0, 0.0085, 0.14, pSeed, 0.88);
          }
        }
      }
    }

    // 4. SCULPTURAL TANGLED BRAIDED WILD CLEMATIS WOODY LIANA ROPES (exact 9548.jpg!)
    const nLianas = 7;
    for (let l = 0; l < nLianas; l++) {
      const baseAng = l * 0.90 + 0.25;
      const twistTotal = rRange(1.8, 3.4) * (l % 2 === 0 ? 1 : -1);
      const loopAmp = rRange(0.14, 0.38);
      const loopFreq = rRange(1.2, 2.4);
      const loopPhase = rng() * Math.PI * 2;
      const segs = Math.max(58, Math.round(120 * sqrtDens));

      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const yF = clamp(t, 0.01, 0.96);
        const ang = baseAng + t * twistTotal + Math.sin(t * 7.5 + loopPhase) * 0.24;
        const tr = evalTrunk(yF, ang);
        const archOut = Math.sin(t * Math.PI) * (0.04 + loopAmp * Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * loopFreq + loopPhase), 1.5));
        const r = tr.r + 0.030 + archOut;
        const lx = cx + tr.bowX + Math.cos(ang) * r;
        const ly = tr.wy + Math.sin(t * Math.PI * loopFreq) * 0.05;
        const lz = cz + Math.sin(ang) * r;

        const braidA = t * 24.0 + l;
        const bRad = mix(0.020, 0.010, t);
        for (let strand = 0; strand < 2; strand++) {
          const sa = braidA + strand * Math.PI;
          const bx = lx + (-Math.sin(ang) * Math.cos(sa)) * bRad;
          const by = ly + Math.sin(sa) * bRad;
          const bz = lz + (Math.cos(ang) * Math.cos(sa)) * bRad;
          const sh = mix(0.74, 1.14, 0.5 + 0.5 * Math.sin(sa));
          pushPt(bx, by, bz, Math.cos(ang), 0.25, Math.sin(ang),
            0.42 * sh, 0.33 * sh, 0.21 * sh, 0, 7, mix(0.014, 0.0085, t), archOut * 0.32, pSeed, 0.78);
        }

        if (k > 6 && (k % 8 === 0)) {
          emitClematisNode(lx, ly, lz, Math.cos(ang), 0.15, Math.sin(ang),
            rRange(0.85, 1.25), clamp(0.16 + archOut * 1.4, 0.14, 0.65), pSeed, (k % 16 === 0));
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 4: CLIFF IVY CASCADE — SCULPTED NATURAL LIMESTONE CRAG & OVERHANGING BLUFF (ZERO RECTANGULAR BOX!)
  //    (Asymmetric multi-boulder rocky crag & terraced talus mound wrapped in billowing dark glossy English Ivy! 9546, 9547.jpg!)
  // ===========================================================================
  const buildCliffIvyCascade = (cx: number, cz: number) => {
    specimenCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // Organically sculpted fractured limestone crag mass (multi-plane faceted rocky bluff — ZERO 90-deg cube corners!)
    const emitSculptedCragMass = (
      bx: number, by: number, bz: number,
      rx: number, ry: number, rz: number,
      yaw: number, budget: number,
      ivyOnCrown: boolean
    ) => {
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const planes: Array<[number, number, number, number]> = [];
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5.0) * Math.PI * 2 + rRange(-0.25, 0.25);
        const [pnx, pny, pnz] = normalize3(Math.cos(pa) * 0.90, rRange(0.12, 0.72), Math.sin(pa) * 0.90);
        planes.push([pnx, pny, pnz, rRange(0.62, 0.84)]);
      }

      const evalCrag = (phi: number, theta: number) => {
        const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
        let rSc = 1.0;
        for (const [pnx, pny, pnz, pd] of planes) {
          const dp = sx * pnx + sy * pny + sz * pnz;
          if (dp > pd) rSc = Math.min(rSc, mix(1.0, pd / Math.max(0.15, dp), 0.82));
        }
        const nM = fbm3(bx * 1.9 + sx * 2.4, by * 1.9 + sy * 2.4, bz * 1.9 + sz * 2.4);
        const nF = fbm3(bx * 5.8 + sx * 7.0 + 1.9, by * 5.8 + sy * 7.0, bz * 5.8 + sz * 7.0 - 2.1);
        // Horizontal sedimentary ledge ribs carved naturally into the crag face!
        const strataStep = Math.sin(sy * 12.0 + nM * 2.5) * 0.055;
        const warp = rSc * (0.86 + 0.24 * nM + strataStep + 0.05 * (nF - 0.5));
        const syD = sy > 0 ? Math.pow(sy, 0.56) : sy * 0.24;
        const lx = sx * rx * warp, ly = syD * ry * warp, lz = sz * rz * warp;
        const wx = bx + lx * cyaw - lz * syaw, wy = by + ly, wz = bz + lx * syaw + lz * cyaw;
        const [nx, ny, nz] = normalize3(
          (sx / Math.max(0.08, rx)) * cyaw - (sz / Math.max(0.08, rz)) * syaw,
          Math.max(0.06, syD / Math.max(0.06, ry)),
          (sx / Math.max(0.08, rx)) * syaw + (sz / Math.max(0.08, rz)) * cyaw
        );
        return { wx, wy, wz, nx, ny, nz, nM, nF };
      };

      const nPts = Math.max(1200, Math.round(budget * dens));
      for (let i = 0; i < nPts; i++) {
        const u = (i + rng()) / nPts;
        const phi = Math.acos(clamp(1.0 - u * 1.12, -0.12, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.28;
        const s = evalCrag(phi, theta);
        if (s.wy < -0.012) continue;

        const baseVal = mix(0.18, 0.50, s.nF * 0.45 + s.nM * 0.55) * mix(0.54, 1.08, clamp(s.wy / Math.max(0.10, ry + by), 0, 1));
        const isOchre = (s.nM > 0.66 && s.nF > 0.58);
        pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
          isOchre ? baseVal * 1.24 : baseVal * 0.96,
          isOchre ? baseVal * 0.86 : baseVal * 0.98,
          isOchre ? baseVal * 0.66 : baseVal * 1.00,
          0, 2, rRange(0.017, 0.025), 0.0, pSeed, 0.26);

        // Lush clinging English Ivy blanket hugging the upper crown & front-facing ledges of the rocky crag! (exact 9546.jpg!)
        if (ivyOnCrown && (i % 14 === 0)) {
          const ivyMask = s.ny * 0.65 + s.nz * 0.55 + (s.nM - 0.42) * 0.95;
          if (ivyMask > 0.48 && s.wy > 0.16) {
            emitSolidEnglishIvyLeaf(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
              rRange(0.090, 0.150), clamp(0.12 + rng() * 0.62, 0, 1), 0.08, pSeed);
          }
        }
      }
      return evalCrag;
    };

    // Sculpted 360-degree natural rocky crag & twin-shoulder bluff (exact 9546.jpg rocky karst outcrop silhouette!)
    const mainCrag  = emitSculptedCragMass(cx - 0.22, -0.02, cz - 0.08, 1.06, 1.48, 0.82,  0.24, 12500, true);
    const rightCrag = emitSculptedCragMass(cx + 0.72, -0.02, cz + 0.08, 0.78, 1.08, 0.68, -0.38,  8200, true);
    emitSculptedCragMass(cx - 0.92, -0.02, cz + 0.26, 0.54, 0.68, 0.48,  0.52,  4600, true);
    emitSculptedCragMass(cx + 0.18, -0.02, cz - 0.66, 0.84, 0.82, 0.56, -0.15,  4600, false); // Solid grounded rear hillside buttress!
    emitSculptedCragMass(cx + 0.88, -0.02, cz + 0.56, 0.36, 0.26, 0.30,  0.60,  2200, false); // Tucked rocky shoulder

    // Organic, irregular cascading English Ivy vine streamers spilling naturally off the curved crag brow & cleft! (9546, 9547.jpg!)
    const nRunners = 18;
    for (let r = 0; r < nRunners; r++) {
      const onRight = (r >= 12);
      const evalFn = onRight ? rightCrag : mainCrag;
      // Pick organic launch points along the front overhanging rocky brow!
      const theta = rRange(0.28, Math.PI - 0.28);
      const phi = rRange(0.45, 0.85);
      const launch = evalFn(phi, theta);
      if (launch.wy < 0.45) continue;

      const isFreeHang = (r % 3 === 1);
      const dropLen = isFreeHang ? rRange(0.68, 1.24) : rRange(0.48, 0.98);
      const segs = Math.max(20, Math.round(dropLen * 32 * sqrtDens));
      const wavePh = rng() * Math.PI * 2;
      const driftX = rRange(-0.14, 0.14);

      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const wx = launch.wx + driftX * kt + Math.sin(kt * 6.0 + wavePh) * 0.06;
        const wy = Math.max(0.05, launch.wy - kt * dropLen);
        const wz = launch.wz + (isFreeHang ? (0.08 + Math.cos(kt * 4.5 + wavePh) * 0.04) : (0.04 + kt * 0.06));
        const flex = isFreeHang ? clamp(0.14 + kt * 0.72, 0.12, 0.85) : 0.12;

        pushPt(wx, wy, wz, launch.nx * 0.4, 0.2, 0.92, 0.12, 0.16, 0.07, 0, 7, 0.0085, flex, pSeed, 0.72);
        const side = (k % 2 === 0) ? 1 : -1;
        emitSolidEnglishIvyLeaf(wx + side * 0.016, wy, wz + 0.016, side * 0.35, 0.15, 0.92,
          rRange(0.080, 0.138) * mix(1.06, 0.72, kt), clamp(0.14 + kt * 0.48 + rng() * 0.24, 0, 1), flex, pSeed);
      }
    }

    // Compact russet fallen woodland leaf litter carpet tucked snugly around the crag base (exact 9546.jpg!)
    const nLit = Math.max(48, Math.round(130 * dens));
    for (let i = 0; i < nLit; i++) {
      const a = i * golden;
      const rf = mix(0.62, 1.28, Math.pow(rng(), 0.78));
      const lx = cx + Math.cos(a) * 1.28 * rf;
      const lz = cz + 0.18 + Math.sin(a) * 0.88 * rf;
      const hue = rng();
      for (let p = 0; p < 4; p++) {
        const pa = p * 1.57 + hue * 6.0;
        const pr = p === 0 ? 0.0 : rRange(0.010, 0.022);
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
    centerX = 0; centerY = 0.30; centerZ = 0.06; radius = 1.48;
    macroTarget = [-0.08, 0.46, 0.28];
  } else if (view === 'usnea') {
    buildHangingUsneaBough(0, 0);
    centerX = -0.06; centerY = 1.24; centerZ = 0.02; radius = 1.78;
    macroTarget = [-0.18, 1.24, 0.16];
  } else if (view === 'trunk') {
    buildIvyClematisTrunk(0, 0);
    centerX = 0; centerY = 1.32; centerZ = 0; radius = 1.82;
    macroTarget = [0.34, 1.12, 0.32];
  } else if (view === 'cliff') {
    buildCliffIvyCascade(0, 0);
    centerX = 0.02; centerY = 0.68; centerZ = 0.08; radius = 1.72;
    macroTarget = [-0.04, 0.92, 0.62];
  } else {
    buildRockLichenOutcrop(-2.35,  1.85);
    buildHangingUsneaBough( 2.35,  1.85);
    buildIvyClematisTrunk( -2.35, -1.85);
    buildCliffIvyCascade(   2.35, -1.85);
    centerX = 0; centerY = 0.92; centerZ = 0; radius = 4.25;
    macroTarget = [-2.40, 0.46, 2.12];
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
// Shaders — Pixel-ASCII Woodland Sky, Damp Floor & Pure 3D ASCII Lichens & Climbing Vines v2!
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

// --- 100% Pure 3D ASCII Lichens & Climbing Vines Shader v2 ---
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

  if (kind > 0.5 && kind < 1.5) {
    albedo = mix(albedo, albedo * vec3(0.94, 1.12, 0.88), uWet * 0.45);
  } else if (kind > 1.5 && kind < 2.5) {
    albedo = mix(albedo, albedo * vec3(0.88, 1.12, 0.86), uWet * 0.50);
    albedo = mix(albedo, albedo * vec3(0.92, 0.98, 1.04), win * 0.35);
  } else if (kind > 2.5 && kind < 3.5) {
    if (variant < 0.58) {
      albedo = mix(albedo, albedo * vec3(1.16, 1.20, 0.86), spr * 0.42);
      albedo = mix(albedo, albedo * vec3(1.18, 0.88, 0.78), aut * 0.34);
      albedo = mix(albedo, albedo * vec3(0.86, 0.90, 0.84), win * 0.32);
    } else {
      float bud = smoothstep(0.06 + pSeed * 0.06, 0.20 + pSeed * 0.06, uSeason);
      float drop = 1.0 - smoothstep(0.78 + pSeed * 0.06, 0.90 + pSeed * 0.04, uSeason);
      sizeScale = bud * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
      albedo = mix(albedo, vec3(0.62, 0.44, 0.08), aut * 0.85);
    }
  } else if (kind > 3.5) {
    if (variant < 0.35) {
      float bloom = smoothstep(0.32 + pSeed * 0.05, 0.42 + pSeed * 0.05, uSeason)
                  * (1.0 - smoothstep(0.58 + pSeed * 0.05, 0.68 + pSeed * 0.04, uSeason));
      sizeScale = bloom;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (variant < 0.72) {
      float plume = clamp(smoothstep(0.62 - pSeed * 0.05, 0.74 - pSeed * 0.04, uSeason)
                        + (1.0 - smoothstep(0.04, 0.14, uSeason)), 0.0, 1.0);
      sizeScale = plume;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      float berry = clamp(smoothstep(0.64, 0.76, uSeason) + (1.0 - smoothstep(0.10, 0.22, uSeason)), 0.0, 1.0);
      sizeScale = berry;
      if (sizeScale < 0.08) vDiscard = 1.0;
    }
  }

  if (flex > 0.001) {
    float wave1 = sin(pos.x * 2.2 + pos.z * 1.8 - uTime * (1.6 + uWind * 3.0));
    float wave2 = cos(pos.y * 2.8 + pos.x * 1.5 - uTime * (2.3 + uWind * 3.4));
    float sway = (0.008 + uWind * 0.080) * flex * (wave1 * 0.72 + wave2 * 0.28);
    pos.x += sway;
    pos.z += sway * 0.48;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.90), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.40, 0.82, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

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
  float usneaGlow = (isUsnea + isPlume * 0.85) * (rim * 0.52 + backLight * 0.55) * max(L.y + 0.28, 0.0);
  float leafSss   = isLeaf * (rim * 0.18 + backLight * 0.26) * max(L.y + 0.25, 0.0);
  float ivySpec   = isIvy * (0.36 + uWet * 0.36) * pow(max(dot(N, H), 0.0), 18.0) * (1.0 - snowCoat);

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
  float maxPx = (isUsnea > 0.5) ? 9.0 : ((kind < 1.5) ? 16.0 : ((kind > 3.5) ? 10.5 : 15.0));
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
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.30) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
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
  private orbitPitch = 0.36;
  private orbitDist = 3.5;
  private orbitTarget: [number, number, number] = [0, 0.30, 0.06];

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
      this.orbitYaw = isTall ? 0.34 : 0.48;
      this.orbitPitch = isTall ? 0.16 : 0.40;
      this.orbitDist = r * 2.48;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = isTall ? 0.14 : 0.48;
      this.orbitDist = 0.88;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy + 0.08, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 0.06;
      this.orbitDist = r * 1.98;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 2.28;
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
