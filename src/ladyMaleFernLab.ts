// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 2. Lady Fern & Male Fern
// Lady Fern (Athyrium filix-femina — luminous lime-emerald, ultra-lacy fountain rosettes on slender pale/wine stalks)
// & Male Fern (Dryopteris filix-mas — architectural deep-emerald shuttlecock vases with golden-russet scaly crowns)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Fern Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on roots/rocks/moss/stipes/rachises/pinnae/pinnules/fiddleheads:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 26-segment arching rachises, dense interlocking 2-row feathered
//     pinnule fans (zero macro polka-dot beads!), dramatic shuttlecock crown ambient occlusion,
//     velvety mossy damp boulders & gnarled shaded tree-root buttresses, coiled scaly spring
//     fiddleheads, and species-accurate phenology (luminous butter-gold Lady Fern autumn vs.
//     semi-evergreen bronzed-olive Male Fern)!
//   - Two Iconic Woodland Rosette Fern Species + Shaded Micro-Habitat Context:
//       * Lady Fern (Athyrium filix-femina): Graceful arching fountain rosettes (0.44–0.88 m) with
//         delicate pale-green to faint wine-burgundy smooth stems, finely divided lacy bright
//         lime-emerald bipinnate-tripinnate fronds glowing chartreuse when backlit, turning luminous
//         butter-gold & warm amber-straw in Autumn before dying back in Winter.
//       * Male Fern (Dryopteris filix-mas): Bold symmetrical shuttlecock vases (0.54–1.04 m) rising
//         from a shaggy golden-russet scaly crown (dense amber chaffy scales climbing stipe & lower
//         rachis), deeper forest-emerald semi-leathery lanceolate fronds with blunt-toothed overlapping
//         pinnules, semi-evergreen bronzed-olive through late Autumn & mild Winter!
//       * Micro-Habitat Anchors: Weathered wet slate/sandstone boulders capped in deep emerald velvet
//         moss & gnarled mossy tree-root buttresses tucking the fern rosettes into shaded hollows & rills.
//   - 4 Distinct Ecological Rosette Forms (+ Cleanly Spaced All 4 Ferns Showcase):
//       1. Woodland Rosettes (Default): Shaded root & mossy rock hollow uniting Male Fern shuttlecocks & Lady Fern fountains.
//       2. Lady Fern Fountain: Airy luminous lime-emerald Lady Fern rosettes cascading beside damp rill stones.
//       3. Male Fern Shuttlecock: Bold architectural deep-emerald Male Fern vases with golden-scaly crowns & fiddleheads.
//       4. Root & Rock Hollow: Gnarled mossy oak-root buttresses & damp mossy boulders cradling layered fern rosettes.

export type LadyMaleView = 'all' | 'mixed' | 'lady' | 'male' | 'hollow';
export type LadyMaleWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type LadyMaleTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type LadyMaleCamPreset = 'hero' | 'macro' | 'crown' | 'top';
export type LadyMaleAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface LadyMaleLabState {
  seed: number;
  view: LadyMaleView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: LadyMaleWeather;
  timePreset: LadyMaleTimePreset;
  camPreset: LadyMaleCamPreset;
  asciiMode: LadyMaleAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  rosetteCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = damp mossy rock bases (variant >= 0.65), velvet moss caps (0.45..0.65)
//                              & gnarled shaded mossy tree-root buttresses (< 0.45)
//                          1 = unbroken arching rachises & stipes (variant >= 0.55 = Male Fern golden-russet
//                              scaly stipe; variant < 0.55 = Lady Fern slender smooth pale/wine-tinted stipe)
//                          2 = Lady Fern (Athyrium filix-femina) luminous lacy lime-emerald pinnule blades
//                              (deciduous: turns glowing butter-gold in Autumn!)
//                          3 = Male Fern (Dryopteris filix-mas) deep forest-emerald architectural shuttlecock
//                              pinnule blades (semi-evergreen: bronzed-olive into late Autumn/Winter!)
//                          4 = coiled Spring fiddlehead crosiers nestled in rosette crowns (peak Spring 0.06..0.36!)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const LADY_MALE_FERN_STRIDE = 15;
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

export interface GeneratedLadyMaleCloud {
  data: Float32Array;
  pointCount: number;
  rosetteCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateLadyMaleFerns(seed: number, view: LadyMaleView): GeneratedLadyMaleCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let rosetteCount = 0;

  // Plush macro detail solo (~80k-105k pts), silky mobile 60 FPS in All 4 Ferns (~95k pts)
  const dens = view === 'all' ? 0.30 : 1.0;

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
  // 1. MICRO-HABITAT ANCHORS: DAMP MOSSY ROCK BASES & GNARLED SHADED TREE ROOTS
  // ===========================================================================
  const emitDampMossyRock = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.max(220, Math.round(budget * dens));
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.18, -0.22, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.34;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.3, cy + sy * 2.6, cz + sz * 2.3);
      const n2 = fbm3(cx + sx * 5.0 + 3.7, cy + sy * 5.4, cz + sz * 5.0 - 2.1);
      const syFlat = sy > 0 ? Math.pow(sy, 0.72) : sy * 0.30;
      const facet = 0.84 + 0.25 * n1 + 0.08 * (n2 - 0.5);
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

      // Plush velvet moss blanket on damp upper rock faces!
      const mossMask = clamp((ny - 0.50) * 2.6 + (n1 - 0.45) * 1.1, 0.0, 1.0);
      const isMoss = (mossMask > 0.48);
      if (isMoss) {
        const mh = mix(0.65, 1.15, n2);
        pushPt(wx, wy + 0.008 * mossMask, wz, nx, ny, nz,
          0.032 * mh, 0.225 * mh, 0.025 * mh,
          0, 3, rRange(0.014, 0.020), 0.0, rng(), 0.54);
      } else {
        // Dark wet woodland slate/sandstone rock base
        const st = mix(0.09, 0.22, n2 * 0.58 + n1 * 0.42);
        const grain = 0.86 + rng() * 0.22;
        pushPt(wx, wy, wz, nx, ny, nz,
          st * 0.90 * grain, st * 0.96 * grain, st * 0.92 * grain,
          0, 2, rRange(0.015, 0.022), 0.0, rng(), 0.82);
      }
    }
  };

  // Gnarled mossy oak/beech root buttress snaking across damp humus to cradle fern rosettes!
  const emitMossyRootButtress = (
    x0: number, y0: number, z0: number,
    yaw: number, len: number, rBase: number, curve: number, budget: number
  ) => {
    const nRings = Math.max(14, Math.round(28 * dens));
    const nAround = Math.max(6, Math.round((budget / nRings)));
    const ca0 = Math.cos(yaw), sa0 = Math.sin(yaw);
    for (let r = 0; r < nRings; r++) {
      const t = r / (nRings - 1);
      const ang = yaw + Math.sin(t * Math.PI * 1.1) * curve;
      const fx = Math.cos(ang), fz = Math.sin(ang);
      const sx = -fz, sz = fx;
      const dist = t * len;
      const cx = x0 + mix(ca0, fx, 0.55) * dist;
      const cz = z0 + mix(sa0, fz, 0.55) * dist;
      // Arches slightly out of soil near trunk collar then dives cleanly into damp humus
      const cy = y0 + (1.0 - t) * (1.0 - t) * (rBase * 1.15) + Math.sin(t * Math.PI) * 0.055 - t * 0.02;
      const rad = rBase * Math.pow(1.0 - t * 0.78, 0.90);

      for (let a = 0; a < nAround; a++) {
        const theta = (a / nAround) * Math.PI * 2 + (rng() - 0.5) * 0.3;
        const ct = Math.cos(theta), st = Math.sin(theta);
        const barkNoise = fbm3(cx * 3.8 + ct, cy * 4.5, cz * 3.8 + st);
        const radJ = rad * (0.86 + barkNoise * 0.28);
        const px = cx + sx * (ct * radJ);
        const py = cy + st * radJ * 0.88;
        const pz = cz + sz * (ct * radJ);
        if (py < -0.015) continue;

        const [nx, ny, nz] = normalize3(sx * ct, Math.max(0.10, st), sz * ct);
        const isMossTop = (ny > 0.58 && barkNoise > 0.42);
        if (isMossTop) {
          const sh = mix(0.65, 1.15, barkNoise);
          pushPt(px, py + 0.006, pz, nx, ny, nz,
            0.036 * sh, 0.245 * sh, 0.026 * sh,
            0, 3, rRange(0.014, 0.019), 0.0, rng(), 0.52);
        } else {
          // Deep damp furrowed oak-root bark
          const bShade = mix(0.065, 0.165, barkNoise);
          pushPt(px, py, pz, nx, ny, nz,
            bShade * 1.12, bShade * 0.88, bShade * 0.62,
            0, 1, rRange(0.014, 0.020), 0.0, rng(), 0.25);
        }
      }
    }
  };

  // ===========================================================================
  // 2. COILED SPRING FIDDLEHEAD CROSIERS (Nestled Deep in Rosette Crown!)
  // ===========================================================================
  const emitRosetteFiddleheads = (
    cx: number, gy: number, cz: number,
    isMaleFern: boolean, hScale: number, pSeed: number
  ) => {
    const nCoils = isMaleFern ? 5 : 4;
    const baseAz = rng() * Math.PI * 2;
    for (let c = 0; c < nCoils; c++) {
      const a = baseAz + (c / nCoils) * Math.PI * 2 + rRange(-0.22, 0.22);
      const ca = Math.cos(a), sa = Math.sin(a);
      const stemH = rRange(0.11, 0.22) * hScale;
      const reach = rRange(0.035, 0.075) * hScale;
      const coilRad0 = rRange(0.024, 0.036) * hScale;

      // Rising curved crosier stalk
      for (let k = 0; k < 10; k++) {
        const t = k / 9;
        const px = cx + ca * (t * reach);
        const py = gy + 0.015 + t * stemH;
        const pz = cz + sa * (t * reach);
        const sh = mix(0.45, 1.08, t);
        // Male Fern crosiers are densely cloaked in golden-russet chaffy scales; Lady Fern are pale apple-green!
        const isScale = isMaleFern && (k % 2 === 0);
        pushPt(px, py, pz, ca * 0.3, 0.94, sa * 0.3,
          (isScale ? 0.56 : (isMaleFern ? 0.16 : 0.24)) * sh,
          (isScale ? 0.32 : (isMaleFern ? 0.36 : 0.50)) * sh,
          (isScale ? 0.08 : 0.06) * sh,
          4, 7, mix(0.013, 0.0095, t) * hScale, t * 0.24, pSeed, isMaleFern ? 0.80 : 0.25);
      }

      // Tight inward spiral fiddlehead head!
      const tipX = cx + ca * reach, tipY = gy + 0.015 + stemH, tipZ = cz + sa * reach;
      for (let m = 0; m < 16; m++) {
        const mt = m / 15;
        const theta = mt * Math.PI * 2.35;
        const cr = coilRad0 * (1.0 - mt * 0.65);
        const px = tipX + ca * (Math.cos(theta) * cr - coilRad0 * 0.35);
        const py = tipY + Math.sin(theta) * cr;
        const pz = tipZ + sa * (Math.cos(theta) * cr - coilRad0 * 0.35);
        const isScale = isMaleFern && (m % 2 === 0);
        pushPt(px, py, pz, ca * 0.4, 0.88, sa * 0.4,
          isScale ? 0.62 : (isMaleFern ? 0.20 : 0.28),
          isScale ? 0.36 : (isMaleFern ? 0.44 : 0.58),
          isScale ? 0.09 : 0.08,
          4, 3, mix(0.0125, 0.0085, mt) * hScale, 0.28, pSeed, isMaleFern ? 0.85 : 0.30);
      }
    }
  };

  // ===========================================================================
  // 3. GRACEFUL FEATHERED WOODLAND ROSETTE: LADY FERN & MALE FERN!
  //    - Male Fern (Dryopteris filix-mas): Symmetrical deep-emerald shuttlecock vase (11–14 fronds),
  //      golden-russet scaly crown & stipe, lanceolate closely-set blunt-toothed pinnae!
  //    - Lady Fern (Athyrium filix-femina): Airier fountain rosette (12–16 fronds), slender smooth
  //      pale/wine-tinted stipe, wider finely-divided lacy luminous lime-emerald feathery blades!
  // ===========================================================================
  const emitWoodlandFernRosette = (
    cx: number, gy: number, cz: number,
    isMaleFern: boolean, hScale: number, sunMix: number, detailHigh: boolean
  ) => {
    rosetteCount++;
    const pSeed = rng();
    const rosetteHue = rng();
    const baseAz = rng() * Math.PI * 2;
    const golden = 2.39996323;

    // 1. Dark Scaly Rootstock Crown Base (gives grounded shuttlecock throat anchor!)
    const crownPts = detailHigh ? 24 : 16;
    for (let k = 0; k < crownPts; k++) {
      const a = k * golden;
      const cr = Math.sqrt((k + 0.5) / crownPts) * 0.075 * hScale;
      const isGoldScale = isMaleFern && (k % 2 === 0);
      pushPt(cx + Math.cos(a) * cr, gy + 0.012 + (1.0 - cr / (0.08 * hScale)) * 0.032, cz + Math.sin(a) * cr,
        Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3,
        isGoldScale ? 0.46 : 0.14, isGoldScale ? 0.24 : 0.09, isGoldScale ? 0.05 : 0.04,
        1, 3, 0.016 * hScale, 0.0, pSeed, isMaleFern ? 0.85 : 0.25);
    }

    // 2. Coiled Spring Fiddlehead Crosiers tucked inside rosette heart!
    emitRosetteFiddleheads(cx, gy, cz, isMaleFern, hScale, pSeed);

    // 3. Multi-Ring Shuttlecock / Fountain Fronds (Outer gracefully arching + Inner upright funnel!)
    const nFronds = detailHigh
      ? (isMaleFern ? 14 : 15)
      : Math.max(8, Math.round((isMaleFern ? 12 : 13) * mix(0.82, 1.0, dens)));
    const innerCount = Math.floor(nFronds * 0.38);

    for (let f = 0; f < nFronds; f++) {
      const isInner = (f < innerCount);
      // Fibonacci / golden rosette phyllotaxis keeps every frond cleanly separated in 360°!
      const fa = baseAz + f * golden + rRange(-0.14, 0.14);
      const fwdX = Math.cos(fa), fwdZ = Math.sin(fa);
      const sideX = -fwdZ, sideZ = fwdX;

      // Male Fern: taller architectural 45°-60° shuttlecock vase (0.58-1.02 m)
      // Lady Fern: gracefuller weeping fountain arch (0.48-0.90 m)
      const frondLen = (isMaleFern
        ? (isInner ? rRange(0.56, 0.78) : rRange(0.72, 1.04))
        : (isInner ? rRange(0.46, 0.68) : rRange(0.62, 0.92))) * hScale;

      // Elevation & arch curve (Inner fronds stand steeper; outer fronds arch gracefully outward & droop at tip!)
      const riseAngle = isMaleFern
        ? (isInner ? rRange(0.92, 1.12) : rRange(0.56, 0.82))
        : (isInner ? rRange(0.80, 1.04) : rRange(0.42, 0.70));
      const archDroop = isMaleFern
        ? (isInner ? 0.18 : 0.44)
        : (isInner ? 0.26 : 0.62); // Lady Fern tips weep gracefully downward!
      const cElev = Math.cos(riseAngle), sElev = Math.sin(riseAngle);
      const maxHalfW = frondLen * (isMaleFern ? rRange(0.145, 0.185) : rRange(0.175, 0.225));
      const wineStem = (!isMaleFern && rng() < 0.55); // Subtle pale wine-burgundy tint on many Lady Fern stipes!

      // Evaluate 3D curved spine of frond (u = 0 at rosette crown, u = 1 at acute feathery tip)
      const evalSpine = (u: number): [number, number, number] => {
        const horiz = (u * cElev + u * u * (1.0 - cElev) * 0.58) * frondLen;
        const vert  = (Math.sin(u * Math.PI * 0.66) * sElev * 1.12 - Math.pow(u, 2.35) * archDroop * sElev) * frondLen;
        return [cx + fwdX * horiz, Math.max(gy + 0.015, gy + 0.022 + vert), cz + fwdZ * horiz];
      };

      // Unbroken 26-Segment Stipe & Central Rachis (zero dotted stem gaps!)
      const rachisSegs = 26;
      for (let k = 0; k < rachisSegs; k++) {
        const u = k / (rachisSegs - 1);
        const [rx, ry, rz] = evalSpine(u);
        const sh = mix(0.38, 1.12, Math.pow(u, 0.62)) * sunMix;
        const flex = clamp(Math.pow(u, 1.35) * (isMaleFern ? 0.76 : 0.90), 0.02, 0.94);

        let r: number, g: number, b: number;
        if (isMaleFern) {
          // Iconic Male Fern dense golden-russet chaffy scales on lower 40% of stipe & rachis!
          const scaly = (u < 0.42 && (k % 2 === 0 || u < 0.22));
          r = (scaly ? 0.52 : 0.14) * sh;
          g = (scaly ? 0.28 : 0.34) * sh;
          b = (scaly ? 0.06 : 0.05) * sh;
        } else {
          // Slender smooth pale-green to faint wine-burgundy Lady Fern stipe!
          const atBase = clamp(1.0 - u * 2.4, 0.0, 1.0);
          r = mix(0.18, wineStem ? 0.34 : 0.22, atBase) * sh;
          g = mix(0.46, wineStem ? 0.16 : 0.42, atBase) * sh;
          b = mix(0.08, wineStem ? 0.14 : 0.10, atBase) * sh;
        }
        pushPt(rx, ry, rz, fwdX * 0.20, 0.94, fwdZ * 0.20, r, g, b,
          1, 7, mix(isMaleFern ? 0.0145 : 0.0110, 0.0052, u) * hScale,
          flex, pSeed, isMaleFern ? 0.80 : 0.25);
      }

      // 4. 12-to-15 Pairs of Feathered Pinnae (tapering BOTH toward base & tip — classic lanceolate fern!)
      const nPairs = detailHigh ? (isMaleFern ? 14 : 15) : (isMaleFern ? 11 : 12);
      const bladeKind = isMaleFern ? 3 : 2; // kind=2 Lady Fern, kind=3 Male Fern!

      for (let p = 0; p < nPairs; p++) {
        const pf = p / (nPairs - 1);
        // Bare stipe occupies bottom 16% (Male Fern) or 20% (Lady Fern)
        const uSpine = mix(isMaleFern ? 0.16 : 0.20, 0.97, Math.pow(pf, 0.96));
        const [rx, ry, rz] = evalSpine(uSpine);
        const [rxN, ryN, rzN] = evalSpine(Math.min(1.0, uSpine + 0.03));
        const [tx, ty, tz] = normalize3(rxN - rx, ryN - ry, rzN - rz);

        // Classic double-tapered woodland rosette silhouette: narrows toward stipe base AND to acute tip!
        const widthProfile = Math.sin(Math.pow(pf, 0.72) * Math.PI * 0.94 + 0.14);
        const pinnaLen = maxHalfW * widthProfile * rRange(0.92, 1.08);
        const fwdSweep = mix(0.16, 0.54, pf);
        const pFlexBase = clamp(Math.pow(uSpine, 1.35) * (isMaleFern ? 0.76 : 0.90), 0.08, 0.95);

        for (const side of [-1, 1]) {
          // Slight graceful V-dihedral cup along the frond midrib
          const pDirX0 = sideX * side + tx * fwdSweep;
          const pDirY0 = ty * fwdSweep + (isMaleFern ? 0.16 : 0.10);
          const pDirZ0 = sideZ * side + tz * fwdSweep;
          const [pxDir, pyDir, pzDir] = normalize3(pDirX0, pDirY0, pDirZ0);

          // Number of interlocking feathered pinnule sub-lobes along this pinna
          const nLobes = Math.max(3, Math.round(mix(detailHigh ? 9 : 7, 3, Math.abs(pf - 0.38) * 1.35)));
          for (let l = 0; l < nLobes; l++) {
            const lf = (l + 0.25) / nLobes;
            const dist = lf * pinnaLen;
            const droopY = -lf * lf * pinnaLen * (isMaleFern ? 0.12 : 0.20);
            const lx0 = rx + pxDir * dist;
            const ly0 = ry + pyDir * dist + droopY;
            const lz0 = rz + pzDir * dist;

            // Interlocking 2-row feathered pinnule teeth (eliminates polka-dot beads completely!)
            const lobeW = pinnaLen * (isMaleFern ? 0.19 : 0.23) * Math.sin(Math.pow(lf, 0.65) * Math.PI * 0.90 + 0.16);
            const subRows = (l < nLobes - 1) ? 2 : 1;
            for (let sr = 0; sr < subRows; sr++) {
              const toothSide = (sr === 0 ? -1.0 : 1.0);
              const toothOff = toothSide * lobeW;
              // Lady Fern pinnules are more deeply serrated & airy; Male Fern are broader & closely overlapping!
              const jx = (rng() - 0.5) * 0.004 * hScale;
              const jz = (rng() - 0.5) * 0.004 * hScale;
              const px = lx0 + tx * toothOff + jx;
              const py = ly0 + ty * toothOff * 0.5 + (isMaleFern ? 0.002 : 0.0);
              const pz = lz0 + tz * toothOff + jz;

              const [nx, ny, nz] = normalize3(
                pxDir * 0.24 + tx * (toothSide * 0.18),
                0.90,
                pzDir * 0.24 + tz * (toothSide * 0.18)
              );

              // Deep velvety shuttlecock crown AO -> luminous backlit sunlit frond margins!
              const crownAO = mix(0.32, 1.18, Math.pow(uSpine, 0.65)) * (isInner ? 1.04 : 0.94);
              const edgeGlow = mix(0.84, 1.14, lf);
              const sh = crownAO * edgeGlow * sunMix;

              let r: number, g: number, b: number;
              if (isMaleFern) {
                // Deep rich forest-emerald Male Fern (classic dark architectural woodland green!)
                r = mix(0.018, 0.072, lf * 0.6 + rosetteHue * 0.4) * sh;
                g = mix(0.18, 0.36, lf * 0.55 + rosetteHue * 0.45) * sh;
                b = mix(0.018, 0.044, lf * 0.5 + rosetteHue * 0.5) * sh;
              } else {
                // Luminous bright apple/lime-emerald Lady Fern (radiant feathery contrast against Male Fern!)
                r = mix(0.055, 0.22, lf * 0.6 + rosetteHue * 0.4) * sh;
                g = mix(0.28, 0.54, lf * 0.55 + rosetteHue * 0.45) * sh;
                b = mix(0.022, 0.062, lf * 0.5 + rosetteHue * 0.5) * sh;
              }

              const tipVar = clamp(uSpine * 0.55 + lf * 0.45, 0.0, 1.0);
              const ptRad = mix(isMaleFern ? 0.0165 : 0.0145, 0.0085, pf * 0.45 + lf * 0.55) * hScale;
              pushPt(px, py, pz, nx, ny, nz, r, g, b,
                bladeKind, (l === nLobes - 1 ? 14 : 3), ptRad,
                clamp(pFlexBase + lf * 0.08, 0.08, 0.96), pSeed, tipVar);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT ECOLOGICAL LADY & MALE FERN FORMS!
  // ===========================================================================
  const buildMixedWoodlandPatch = (cx: number, cz: number, rad: number) => {
    // Shaded tree-root & mossy rock hollow uniting Male Fern shuttlecocks & luminous Lady Fern fountains!
    emitDampMossyRock(cx - 0.52, -0.02, cz - 0.36, 0.46, 0.24, 0.38,  0.42, 2200);
    emitDampMossyRock(cx + 0.58, -0.02, cz + 0.28, 0.34, 0.16, 0.28, -0.58, 1400);
    emitMossyRootButtress(cx - 0.72, 0.02, cz + 0.34, -0.35, 1.35, 0.11,  0.42, 1300);
    emitMossyRootButtress(cx - 0.58, 0.02, cz + 0.46,  0.48, 1.05, 0.08, -0.36,  900);

    // 3 hero architectural Male Fern shuttlecocks tucked behind rock & root
    emitWoodlandFernRosette(cx - 0.12, 0.01, cz - 0.24, true,  1.08, 0.95, true);
    emitWoodlandFernRosette(cx - 0.68, 0.01, cz - 0.02, true,  0.92, 0.88, false);
    emitWoodlandFernRosette(cx + 0.46, 0.01, cz - 0.44, true,  0.96, 0.92, false);

    // 4 graceful luminous Lady Fern fountains cascading forward & around stones
    emitWoodlandFernRosette(cx + 0.26, 0.01, cz + 0.14, false, 1.04, 1.00, true);
    emitWoodlandFernRosette(cx - 0.28, 0.01, cz + 0.48, false, 0.88, 0.96, false);
    emitWoodlandFernRosette(cx + 0.68, 0.01, cz - 0.04, false, 0.84, 0.92, false);
    if (dens > 0.5) {
      emitWoodlandFernRosette(cx - 0.78, 0.01, cz + 0.52, false, 0.74, 0.90, false);
      emitWoodlandFernRosette(cx + 0.12, 0.01, cz - 0.72, true,  0.84, 0.88, false);
    }
  };

  const buildLadyFernFountainPatch = (cx: number, cz: number, rad: number) => {
    // Luminous airy lime-emerald Lady Fern rosettes tucked along damp drainage rill stones!
    emitDampMossyRock(cx - 0.44, -0.02, cz + 0.36, 0.36, 0.16, 0.28,  0.28, 1500);
    emitDampMossyRock(cx + 0.48, -0.02, cz - 0.32, 0.32, 0.14, 0.24, -0.64, 1200);

    emitWoodlandFernRosette(cx,        0.01, cz,        false, 1.12, 1.00, true);
    emitWoodlandFernRosette(cx - 0.56, 0.01, cz - 0.22, false, 0.94, 0.96, true);
    emitWoodlandFernRosette(cx + 0.52, 0.01, cz + 0.24, false, 0.92, 0.96, false);
    emitWoodlandFernRosette(cx + 0.06, 0.01, cz - 0.62, false, 0.86, 0.92, false);
    emitWoodlandFernRosette(cx - 0.12, 0.01, cz + 0.60, false, 0.82, 0.94, false);
    if (dens > 0.5) {
      emitWoodlandFernRosette(cx + 0.74, 0.01, cz - 0.38, false, 0.76, 0.90, false);
      emitWoodlandFernRosette(cx - 0.74, 0.01, cz + 0.32, false, 0.78, 0.90, false);
    }
  };

  const buildMaleFernShuttlecockPatch = (cx: number, cz: number, rad: number) => {
    // Bold deep-emerald Male Fern shuttlecock vases with golden-scaly crowns & mossy rock bases!
    emitDampMossyRock(cx + 0.42, -0.02, cz + 0.36, 0.44, 0.22, 0.34, -0.45, 2000);
    emitDampMossyRock(cx - 0.56, -0.02, cz - 0.28, 0.34, 0.18, 0.28,  0.52, 1400);

    emitWoodlandFernRosette(cx,        0.01, cz,        true,  1.14, 0.98, true);
    emitWoodlandFernRosette(cx - 0.54, 0.01, cz + 0.28, true,  0.96, 0.92, true);
    emitWoodlandFernRosette(cx + 0.52, 0.01, cz - 0.24, true,  0.94, 0.94, false);
    emitWoodlandFernRosette(cx - 0.14, 0.01, cz - 0.62, true,  0.88, 0.90, false);
    emitWoodlandFernRosette(cx + 0.14, 0.01, cz + 0.62, true,  0.84, 0.90, false);
    if (dens > 0.5) {
      emitWoodlandFernRosette(cx - 0.76, 0.01, cz - 0.42, true,  0.76, 0.88, false);
    }
  };

  const buildRootRockHollowPatch = (cx: number, cz: number, rad: number) => {
    // Micro-realism showcase: gnarled mossy oak roots & wet mossy boulders cradling dense fern rosettes!
    emitDampMossyRock(cx - 0.34, -0.02, cz - 0.34, 0.56, 0.30, 0.46,  0.30, 2600);
    emitDampMossyRock(cx + 0.44, -0.02, cz - 0.22, 0.42, 0.22, 0.36, -0.52, 1800);
    emitMossyRootButtress(cx - 0.86, 0.04, cz - 0.12,  0.18, 1.65, 0.13,  0.48, 1600);
    emitMossyRootButtress(cx - 0.74, 0.03, cz + 0.28, -0.45, 1.40, 0.10, -0.44, 1300);
    emitMossyRootButtress(cx + 0.12, 0.02, cz + 0.48, -1.95, 1.10, 0.08,  0.35, 1000);

    emitWoodlandFernRosette(cx + 0.04, 0.02, cz - 0.04, true,  1.06, 0.94, true);
    emitWoodlandFernRosette(cx - 0.42, 0.01, cz + 0.32, false, 1.02, 0.98, true);
    emitWoodlandFernRosette(cx + 0.56, 0.01, cz + 0.30, false, 0.90, 0.96, false);
    emitWoodlandFernRosette(cx - 0.68, 0.01, cz - 0.48, true,  0.88, 0.90, false);
    emitWoodlandFernRosette(cx + 0.22, 0.01, cz - 0.64, false, 0.86, 0.94, false);
    if (dens > 0.5) {
      emitWoodlandFernRosette(cx - 0.08, 0.01, cz + 0.64, true,  0.82, 0.92, false);
    }
  };

  let centerX = 0, centerY = 0.42, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.06, 0.44, 0.06];

  if (view === 'mixed') {
    buildMixedWoodlandPatch(0, 0, 1.56);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.68;
    macroTarget = [0.08, 0.46, 0.06];
  } else if (view === 'lady') {
    buildLadyFernFountainPatch(0, 0, 1.50);
    centerX = 0; centerY = 0.38; centerZ = 0; radius = 1.60;
    macroTarget = [0.04, 0.42, 0.06];
  } else if (view === 'male') {
    buildMaleFernShuttlecockPatch(0, 0, 1.52);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 1.64;
    macroTarget = [0.02, 0.48, 0.04];
  } else if (view === 'hollow') {
    buildRootRockHollowPatch(0, 0, 1.60);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.72;
    macroTarget = [-0.08, 0.42, 0.14];
  } else {
    buildMixedWoodlandPatch(      -2.18,  1.88, 1.42);
    buildLadyFernFountainPatch(    2.18,  1.88, 1.38);
    buildMaleFernShuttlecockPatch(-2.18, -1.88, 1.40);
    buildRootRockHollowPatch(      2.18, -1.88, 1.46);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 3.92;
    macroTarget = [-2.04, 0.44, 1.96];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / LADY_MALE_FERN_STRIDE,
    rosetteCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland-Shade Sky, Damp Humus Ground & Pure 3D ASCII Lady/Male Ferns!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.09, 0.025), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.55);
  float n2 = noise2(vWorldPos.xz * 2.8);
  float grit = noise2(vWorldPos.xz * 22.0);

  // Shaded damp woodland humus, velvet moss & cool drainage-rill loam
  vec3 shadeMoss = mix(vec3(0.028, 0.125, 0.024), vec3(0.085, 0.215, 0.036), n1 * 0.6 + grit * 0.4);
  vec3 dampHumus = mix(vec3(0.042, 0.030, 0.016), vec3(0.095, 0.068, 0.034), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(shadeMoss, dampHumus, smoothstep(0.32, 0.74, n2) * 0.54);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.15, 0.09, 0.030), vec3(0.24, 0.14, 0.042), n2), aut * 0.58);
  col = mix(col, vec3(0.09, 0.08, 0.048), win * 0.52);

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

// --- 100% Pure 3D ASCII Lady Fern & Male Fern Shader (Species-Specific Phenology + Backlit Lacy Glow!) ---
const PURE_LADY_MALE_VS = `#version 300 es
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

  float isHabitat = (kind < 0.5) ? 1.0 : 0.0;
  float isLady    = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isMale    = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isCoil    = (kind > 3.5) ? 1.0 : 0.0;

  // --- 1. SPECIES-ACCURATE WOODLAND FERN PHENOLOGY ---
  // Lady Fern: deciduous -> unfurls fresh chartreuse in Spring, turns luminous butter-gold in Autumn, melts in Winter!
  // Male Fern: semi-evergreen -> stays deep forest-emerald into late Autumn, bronzing gently only in deep Winter!
  float aut = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (isCoil > 0.5) {
    // kind=4: Coiled Spring fiddleheads peak in Spring (0.06..0.36) then unfurl away cleanly!
    float emerge = smoothstep(0.05 + pSeed * 0.04, 0.13 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.28 + pSeed * 0.05, 0.40 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.55, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (isHabitat < 0.5) {
    if (uBareMode > 0.5 && (isLady > 0.5 || isMale > 0.5)) {
      vDiscard = 1.0;
    }

    float isLadyStem = (kind > 0.5 && kind < 1.5 && variant < 0.55) ? 1.0 : 0.0;
    if (isLady > 0.5 || isLadyStem > 0.5) {
      // Deciduous Lady Fern unfurls in Spring & collapses into golden-tan litter in deep Winter
      float springGrow = mix(0.36, 1.0, smoothstep(0.12 + pSeed * 0.04, 0.30 + pSeed * 0.04, uSeason));
      float winterDrop = 1.0 - win * 0.62;
      pos.y *= springGrow * winterDrop;
      if (isLady > 0.5) {
        vec3 butterGold = mix(vec3(0.82, 0.62, 0.09), vec3(0.66, 0.38, 0.06), variant);
        albedo = mix(albedo, butterGold, aut * 0.92);
        albedo = mix(albedo, vec3(0.30, 0.18, 0.06), win * 0.88);
        sizeScale *= (1.0 - win * 0.48);
      } else {
        albedo = mix(albedo, vec3(0.42, 0.28, 0.10), aut * 0.78);
        albedo = mix(albedo, vec3(0.24, 0.14, 0.06), win * 0.82);
      }
    } else {
      // Semi-evergreen Male Fern holds stout shuttlecock architecture into Winter (droops slightly under frost!)
      float springGrow = mix(0.72, 1.0, smoothstep(0.10 + pSeed * 0.04, 0.26 + pSeed * 0.04, uSeason));
      float winterSag  = 1.0 - win * 0.28;
      pos.y *= springGrow * winterSag;
      if (isMale > 0.5) {
        // Subtle bronzed-olive winter sheen on hardy Male Fern pinnae
        albedo = mix(albedo, vec3(0.16, 0.24, 0.045), aut * 0.36);
        albedo = mix(albedo, vec3(0.20, 0.18, 0.055), win * 0.58);
      }
    }
  }

  // --- 2. GRACEFUL FEATHERED ROSETTE SWAY (Lady Fern flutters airier than stout Male Fern!) ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.65 + pos.z * 0.80;
    float wave = sin(waveCoord - uTime * (1.70 + uWind * 3.1)) * 0.68
               + sin(waveCoord * 1.95 - uTime * (2.9 + uWind * 4.0) + pos.z * 1.45) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.014 + uWind * 0.15) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.38;
    pos.y -= min(pos.y * 0.20, bend * bend * 0.70);
  }

  albedo *= mix(1.0, (isHabitat > 0.5 ? 0.74 : 0.82), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. LUMINOUS BACKLIT LACY LADY FERN & VELVETY SHADE-GLOW MALE FERN SHADING ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isFrond = (isLady > 0.5 || isMale > 0.5) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 2.0) * max(L.y + 0.25, 0.0);
  // Delicate lacy Lady Fern glows even brighter when backlit than leathery Male Fern!
  float sssWeight = isLady * 1.38 + isMale * 0.88 + isCoil * 0.62;
  float sss = sssWeight * (backLight * (0.24 + 0.32 * flex) + rimGlow * 0.14) * max(L.y + 0.26, 0.0);

  vec3 foliHemi = mix(vec3(0.008, 0.022, 0.006), uSkyCol * 0.30 + vec3(0.028, 0.064, 0.015), N.y * 0.5 + 0.5) * 0.34;
  vec3 rockHemi = mix(vec3(0.035, 0.040, 0.035), uSkyCol * 0.36 + vec3(0.05, 0.06, 0.045), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(foliHemi, rockHemi, isHabitat);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.15);
  vec3 sssTint = mix(vec3(0.28, 0.72, 0.08), vec3(0.95, 0.72, 0.08), aut * isLady);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (isFrond > 0.5) ? 17.5 : ((isHabitat > 0.5) ? 13.0 : ((isCoil > 0.5) ? 14.0 : 12.0));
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

const PURE_LADY_MALE_FS = `#version 300 es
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
      // Interlocking 0.42 feathered pinnule discs (zero macro polka-dot beads!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.12 + vec3(0.010), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 0.5) {
      // Solid damp mossy rock bases & gnarled root buttresses
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      outColor = vec4(mix(vColor * 0.76, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Continuous unbroken scaly Male Fern & smooth Lady Fern rachises
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.16 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      // Coiled Spring fiddleheads
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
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

export class LadyMaleFernLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: LadyMaleLabState) => void;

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

  private cloud: GeneratedLadyMaleCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.34;
  private orbitDist = 2.9;
  private orbitTarget: [number, number, number] = [0, 0.42, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: LadyMaleLabState = {
    seed: 20261219,
    view: 'mixed',
    seasonPhase: 0.42, // Lush Woodland Summer (switch to 0.20 for Spring Fiddleheads or 0.74 for Gold & Emerald Autumn!)
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    rosetteCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: LadyMaleLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Lady Fern & Male Fern Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.fernProg = compileProgram(gl, PURE_LADY_MALE_VS, PURE_LADY_MALE_FS);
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
    this.cloud = generateLadyMaleFerns(this.state.seed, this.state.view);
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
    const rng = createRng(99941);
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
    const strideBytes = LADY_MALE_FERN_STRIDE * 4;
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
    this.state.rosetteCount = this.cloud.rosetteCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: LadyMaleView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateLadyMaleFerns(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: LadyMaleView): void {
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

  public setWeather(w: LadyMaleWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: LadyMaleTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: LadyMaleAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: LadyMaleCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.34;
      this.orbitDist = r * 1.72;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.36;
      this.orbitDist = 0.92;
    } else if (preset === 'crown') {
      // Dramatic steep angle peering into the shuttlecock rosette heart & fiddleheads!
      this.orbitTarget = [cx, cy * 0.65, cz];
      this.orbitYaw = 0.65;
      this.orbitPitch = 0.72;
      this.orbitDist = r * 1.05;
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
      this.state.weather === 'breeze' ? 0.42 :
      this.state.weather === 'rain' ? 0.56 :
      this.state.weather === 'snow' ? 0.30 : 0.96;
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

    // 2. Damp Shaded Humus Ground Disc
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

    // 3. 100% Pure 3D ASCII Lady Fern & Male Fern Cloud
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
