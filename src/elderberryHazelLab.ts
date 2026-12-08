// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #3 (v2 Ultra-Hyper-Realistic):
// Elderberry (Sambucus nigra) & Hazel (Corylus avellana) Shrubs
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Understory Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stems/stool/leaves/umbels/catkins/berries/nuts:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on corky furrowed Elderberry bark,
//     smooth copper-bronze lenticelled Hazel poles, gnarled mossy coppice stools, glossy deep
//     purple-black elderberries on crimson stalks, and green-husked hazelnuts; opaque-hearted
//     crisp-edged ASCII cutouts on pinnate Elderberry fronds, broad rounded Hazel leaves, flat
//     lacy creamy-white elderflower umbels, and slender hanging golden-yellow Hazel catkins!
//   - Authentic Multi-Tiered Silhouettes & Dual-Species Phenology (matching reference photos 9107-9116.jpg):
//       * Elderberry (Sambucus nigra):
//           - Lush, billowy asymmetric domed woodland shrub (3.2-3.7m tall) with lower cascading skirt
//             boughs and deeply furrowed pale corky grey-brown bark (9107, 9109, 9111, 9113.jpg).
//           - Profuse flat horizontal creamy-ivory elderflower umbel plates dotted cleanly across the
//             sunlit dome & flanks in June Bloom (0.20..0.44), ripening into heavy drooping umbrellas
//             of glossy jet-black elderberries on vibrant wine-crimson stalks in Berry Summer (9115.jpg)!
//       * Hazel (Corylus avellana):
//           - Full, billowing, multi-lobed rounded dome (ZERO central bald donut crater or flat mushroom
//             umbrella!) rising gracefully above an unmistakable V-shaped fountain of 16-24 slender,
//             straight copper-bronze coppice poles with horizontal pale lenticels (9108, 9112, 9114.jpg).
//           - Slender pendulous golden-yellow catkins ("lamb's tails") in Late Winter/Early Spring,
//             lush broad pleated woodland-green leaves with subtle rosy-bronze young tips in Summer,
//             clustered green-husked hazelnuts & luminous butter-yellow foliage in Autumn!
//   - 4 Distinct Structural Forms (+ Cleanly Spaced All 4 Glade):
//       1. Elderberry Bush: Tall billowing corky-bark dome covered in flat creamy-white umbel plates.
//       2. Hazel Coppice: Iconic V-shaped multi-stemmed bronze-bark fountain & full rounded dome crown.
//       3. Ancient Stool: Monumental gnarled, root-buttressed velvet-moss coppice stool with sheltered
//          dark root hollow & 24 slender coppice poles rising into an airy woodland crown.
//       4. Understory Pair: Natural paired Elderberry + Hazel coppice cluster for oak/birch bases.

export type ElderHazelView = 'all' | 'elderberry' | 'hazel' | 'stool' | 'understory';
export type ElderHazelWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type ElderHazelTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type ElderHazelCamPreset = 'hero' | 'umbels' | 'stems' | 'top';
export type ElderHazelAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface ElderHazelLabState {
  seed: number;
  view: ElderHazelView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: ElderHazelWeather;
  timePreset: ElderHazelTimePreset;
  camPreset: ElderHazelCamPreset;
  asciiMode: ElderHazelAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  stemCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = corky Elderberry bark / smooth bronze Hazel stems / gnarled coppice stool
//                          1 = Elderberry pinnate compound leaves (5-7 leaflets)
//                          2 = Hazel broad rounded heart-shaped leaves & velvet stool moss
//                          3 = Elderberry flat horizontal creamy-white flower umbels (June Bloom 0.20..0.44)
//                          4 = Hazel slender pendulous golden-yellow catkins (Late Winter / Early Spring 0.93..0.16)
//                          5 = Elderberry drooping glossy purple-black berries + crimson stalks (0.45..0.86)
//                          6 = Hazel green-husked hazelnut clusters (0.48..0.82)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ELDER_HAZEL_STRIDE = 15;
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

function cross3(
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number
): [number, number, number] {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

function tangentFrame(dx: number, dy: number, dz: number): {
  u: [number, number, number];
  v: [number, number, number];
} {
  const ref: [number, number, number] = Math.abs(dy) < 0.92 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize3(...cross3(ref[0], ref[1], ref[2], dx, dy, dz));
  const v = normalize3(...cross3(dx, dy, dz, u[0], u[1], u[2]));
  return { u, v };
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

export interface GeneratedElderHazelCloud {
  data: Float32Array;
  pointCount: number;
  stemCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  umbelTarget: [number, number, number];
  stemTarget: [number, number, number];
}

export function generateElderberryHazel(seed: number, view: ElderHazelView): GeneratedElderHazelCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let stemCount = 0;

  // High detail solo (~200k-265k pts), smooth mobile 60 FPS in All 4 Glade (~470k pts)
  const dens = view === 'all' ? 0.42 : (view === 'understory' ? 0.72 : 1.0);

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  interface SpineNode {
    x: number; y: number; z: number;
    r: number; flex: number; v: number;
  }

  interface ShootAnchor {
    x: number; y: number; z: number;
    dx: number; dy: number; dz: number;
    flex: number;
    isHazel: boolean;
    isOuter: boolean;
    isUpper: boolean;
    subClusterBias: number; // Per-bough lighting variation so crown breaks into rich 3D leafy sub-crowns!
    clumpCx: number; clumpCy: number; clumpCz: number;
    clumpRx: number; clumpRy: number; clumpRz: number;
  }

  const anchors: ShootAnchor[] = [];

  // ===========================================================================
  // 1. SPECIES-ACCURATE BARK & STEM SPINES
  // ===========================================================================
  const emitWoodSpine = (nodes: SpineNode[], order: number, isHazel: boolean, mossyRoot = false) => {
    if (nodes.length < 2) return;
    stemCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.42, dens));
    const stepL = (order === 0 ? 0.026 : order === 1 ? 0.036 : 0.048) * invDens;
    const ptSize = order === 0 ? 0.042 : order === 1 ? 0.030 : 0.020;
    const stepC = (order === 0 ? 0.028 : order === 1 ? 0.036 : 0.046) * invDens;
    const baseFlex = order === 0 ? 0.02 : order === 1 ? 0.14 : 0.34;

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s], b = nodes[s + 1];
      const segDx = b.x - a.x, segDy = b.y - a.y, segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.008) continue;
      const [dx, dy, dz] = [segDx / segLen, segDy / segLen, segDz / segLen];
      const { u, v } = tangentFrame(dx, dy, dz);

      const subSteps = Math.max(1, Math.ceil(segLen / stepL));
      for (let k = 0; k < subSteps; k++) {
        const t = k / subSteps;
        const cx = a.x + segDx * t;
        const cy = a.y + segDy * t;
        const cz = a.z + segDz * t;
        const rad = mix(a.r, b.r, t);
        const flex = mix(a.flex, b.flex, t) + baseFlex;
        const vCoord = mix(a.v, b.v, t);

        const circ = 2 * Math.PI * Math.max(rad, 0.007);
        const around = Math.max(order >= 2 ? 4 : 6, Math.min(18, Math.ceil(circ / stepC)));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.16;
          const axJ = (rng() - 0.5) * stepL * 0.88;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const px = cx + dx * axJ + nx * rad;
          const py = cy + dy * axJ + ny * rad;
          const pz = cz + dz * axJ + nz * rad;
          if (py < -0.04) continue;

          const n = 0.88 + rng() * 0.20;
          let r: number, g: number, bCol: number, glyphId: number, satinFlag: number;

          if (mossyRoot) {
            // Gnarled moss-draped surface root hugging the woodland floor (9112.jpg!)
            const n3 = fbm3(px * 1.8, py * 1.8, pz * 1.8);
            const isMossTop = ny > 0.28 && n3 > 0.36;
            if (isMossTop) {
              const lush = clamp((n3 - 0.32) * 1.4, 0.2, 0.95);
              r = mix(0.032, 0.13, lush) * n;
              g = mix(0.14, 0.31, lush) * n;
              bCol = 0.022 * n;
              glyphId = 3;
              satinFlag = 0.60;
            } else {
              const ridge = clamp(Math.abs(Math.sin(ang * 7.0 + n3 * 3.0)) / 0.42, 0, 1);
              r = mix(0.06, 0.22, ridge) * n;
              g = mix(0.048, 0.17, ridge) * n;
              bCol = mix(0.034, 0.12, ridge) * n;
              glyphId = ridge < 0.38 ? 7 : 3;
              satinFlag = mix(0.32, 0.62, ridge);
            }
          } else if (isHazel) {
            // Smooth gleaming bronze-brown / copper-olive Hazel coppice poles with pale horizontal lenticels (9108, 9112.jpg!)
            const lenticel = Math.sin((vCoord + axJ) * 34.0 + Math.sin(ang * 2.0) * 1.4) > 0.88;
            const mossBase = (order === 0 && cy < 0.85) ? clamp((0.85 - cy) * 0.72 * fbm3(px * 2.0, py * 2.0, pz * 2.0), 0, 0.65) : 0.0;
            const sheen = 0.5 + 0.5 * Math.sin(ang * 3.0 + vCoord * 2.0);
            if (lenticel && order <= 1) {
              r = 0.54 * n; g = 0.44 * n; bCol = 0.30 * n;
              glyphId = 10;
              satinFlag = 0.80;
            } else {
              r = mix(mix(0.17, 0.37, sheen), 0.09, mossBase) * n;
              g = mix(mix(0.13, 0.29, sheen), 0.24, mossBase) * n;
              bCol = mix(mix(0.085, 0.17, sheen), 0.045, mossBase) * n;
              glyphId = 3;
              satinFlag = 0.76;
            }
          } else {
            // Deeply furrowed pale corky grey-brown Elderberry bark (9113.jpg!)
            const w1 = Math.sin((vCoord + axJ) * 2.4 + ang * 2.0) * 0.55;
            const crack = Math.abs(Math.sin(ang * 6.5 + w1)) * 0.72 + Math.abs(Math.cos((vCoord + axJ) * 4.5 + ang)) * 0.28;
            const ridge = clamp(crack / 0.36, 0, 1);
            const greenTwig = order === 2 ? 0.45 : 0.0;
            r = mix(mix(0.08, 0.36, ridge), 0.16, greenTwig) * n;
            g = mix(mix(0.07, 0.32, ridge), 0.28, greenTwig) * n;
            bCol = mix(mix(0.055, 0.24, ridge), 0.10, greenTwig) * n;
            glyphId = ridge < 0.38 ? 7 : (ridge < 0.70 ? 1 : 3);
            satinFlag = mix(0.32, 0.68, ridge);
          }

          pushPt(px, py, pz, nx, ny, nz, r, g, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. LAYERED SCULPTED FOLIAGE, OUTWARD-TILTED LACY ELDERFLOWER UMBELS,
  //    GLOSSY ELDERBERRIES, SLENDER CATKINS & HAZELNUTS
  // ===========================================================================

  // 2A. Elderberry Compound Pinnate Frond (deep interior shadows -> crisp serrated emerald leaflets)
  const emitElderberryPinnateLeaf = (
    ox: number, oy: number, oz: number,
    outDx: number, outDy: number, outDz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    frondLen: number, flex: number, lightMix: number,
    pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];
    const [fx, fy, fz] = normalize3(outDx + (rng() - 0.5) * 0.4, clamp(outDy * 0.5 - 0.12, -0.45, 0.35), outDz + (rng() - 0.5) * 0.4);
    const { u } = tangentFrame(fx, fy, fz);
    const [fnx, fny, fnz] = normalize3(cloudNx * 0.55 + (rng() - 0.5) * 0.25, Math.max(0.32, cloudNy * 0.55 + 0.50), cloudNz * 0.55 + (rng() - 0.5) * 0.25);

    const coreT = clamp(Math.pow(lightMix, 2.20) * 0.42, 0, 1);
    pushPt(ox, oy, oz, fnx, fny, fnz,
      mix(0.003, 0.038, coreT), mix(0.012, 0.105, coreT), mix(0.003, 0.020, coreT),
      1, 0, 0.116 * rRange(0.88, 1.12), flex, pSeed, variant);

    for (let pair = 0; pair < 2; pair++) {
      const along = (pair === 0 ? 0.36 : 0.68) * frondLen;
      const droop = -along * along * 0.18;
      const rx = ox + fx * along, ry = oy + fy * along + droop, rz = oz + fz * along;
      const latLen = frondLen * (pair === 0 ? 0.38 : 0.44);
      for (const side of [-1, 1]) {
        const [ldx, ldy, ldz] = normalize3(fx * 0.38 + u[0] * side * 0.92, fy * 0.3 - 0.15, fz * 0.38 + u[2] * side * 0.92);
        for (let m = 0; m < 2; m++) {
          const tm = (m + 0.45) / 2.0;
          const shadeT = clamp(Math.pow(lightMix, 1.82) * (0.52 + 0.48 * tm), 0, 1);
          const lr = mix(0.005, 0.095, shadeT) * (0.86 + hueVar * 0.24);
          const lg = mix(0.018, 0.242, shadeT) * (0.88 + hueVar * 0.22);
          const lb = mix(0.004, 0.036, shadeT) * (0.86 + hueVar * 0.24);
          pushPt(rx + ldx * (tm * latLen), ry + ldy * (tm * latLen), rz + ldz * (tm * latLen),
            fnx, fny, fnz, lr, lg, lb,
            1, m === 1 ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)] : leafGlyphs[Math.floor(rng() * leafGlyphs.length)],
            m === 0 ? 0.102 : 0.078, flex, pSeed, variant);
        }
      }
    }
    for (let m = 0; m < 2; m++) {
      const along = (0.88 + m * 0.22) * frondLen;
      const shadeT = clamp(Math.pow(lightMix, 1.72) * (0.64 + 0.36 * m), 0, 1);
      pushPt(ox + fx * along, oy + fy * along - along * along * 0.18, oz + fz * along,
        fnx, fny, fnz,
        mix(0.006, 0.105, shadeT) * (0.86 + hueVar * 0.24),
        mix(0.024, 0.260, shadeT) * (0.88 + hueVar * 0.22),
        mix(0.005, 0.040, shadeT) * (0.86 + hueVar * 0.24),
        1, m === 1 ? 14 : 3, m === 0 ? 0.102 : 0.076, flex, pSeed, variant);
    }
  };

  // 2B. Sculpted Layered Hazel Leaf Spray (rich dark shadow crevices between sub-crowns, ZERO flat green broccoli ball!)
  const emitHazelLeafSpray = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    sprayRad: number, flex: number, lightMix: number,
    isUpperTip: boolean, pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    const [fnx, fny, fnz] = normalize3(cloudNx * 0.62 + (rng() - 0.5) * 0.25, Math.max(0.28, cloudNy * 0.62 + 0.44), cloudNz * 0.62 + (rng() - 0.5) * 0.25);
    const { u, v } = tangentFrame(fnx, fny, fnz);
    const rot = rng() * Math.PI * 2;

    // Deep forest-shadow core inside each sub-spray creates dramatic 3D leafy depth!
    const coreT = clamp(Math.pow(lightMix, 2.35) * 0.40, 0, 1);
    pushPt(ox, oy, oz, fnx, fny, fnz,
      mix(0.003, 0.048, coreT), mix(0.012, 0.125, coreT), mix(0.002, 0.022, coreT),
      2, 0, 0.114 * rRange(0.88, 1.12), flex, pSeed, variant);

    for (let l = 0; l < 4; l++) {
      const ang = rot + l * 1.5708 + (rng() - 0.5) * 0.35;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ldx = u[0] * ca + v[0] * sa;
      const ldy = u[1] * ca + v[1] * sa;
      const ldz = u[2] * ca + v[2] * sa;
      const isRosyTip = isUpperTip && l === 0 && rng() < 0.38;

      for (let m = 0; m < 2; m++) {
        const tm = (m + 0.45) / 2.0;
        const px = ox + ldx * (tm * sprayRad);
        const py = oy + ldy * (tm * sprayRad) - tm * tm * 0.05;
        const pz = oz + ldz * (tm * sprayRad);

        // Wide dynamic luminance range: shadowed recesses stay deep pine-green, sunlit outer leaves pop fresh Hazel emerald (9110, 9114.jpg!)
        const shadeT = clamp(Math.pow(lightMix, 1.92) * (0.50 + 0.50 * tm), 0, 1);
        let lr = mix(0.005, 0.150, shadeT) * (0.85 + hueVar * 0.26);
        let lg = mix(0.020, 0.325, shadeT) * (0.86 + hueVar * 0.24);
        let lb = mix(0.004, 0.048, shadeT) * (0.85 + hueVar * 0.26);
        if (isRosyTip) {
          lr = mix(lr, 0.28, 0.46);
          lg = mix(lg, 0.19, 0.38);
          lb = mix(lb, 0.11, 0.36);
        }

        pushPt(px, py, pz, fnx, fny, fnz, lr, lg, lb,
          2, m === 1 ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)] : leafGlyphs[Math.floor(rng() * leafGlyphs.length)],
          m === 0 ? 0.106 : 0.082, flex, pSeed, variant);
      }
    }
  };

  // 2C. DELICATE LACY OUTWARD-TILTED CREAMY-WHITE ELDERFLOWER UMBEL CUSHION (9107, 9109, 9111.jpg!)
  //     Tilted gently outward along the crown surface (NO horizontal white bar stripes!) with fine starry lace florets!
  const emitElderflowerUmbelPlate = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    plateRad: number, flex: number, lightMix: number, pSeed: number
  ) => {
    // Tilt plate normal gently between straight-up and outward crown normal -> looks like natural flowering cushions from side & top!
    const [pnx, pny, pnz] = normalize3(outNx * 0.44, Math.max(0.58, outNy * 0.44 + 0.78), outNz * 0.44);
    const { u, v } = tangentFrame(pnx, pny, pnz);

    const ux0 = ox + pnx * 0.11;
    const uy0 = oy + pny * 0.11;
    const uz0 = oz + pnz * 0.11;

    // 4 slender green umbel spoke pedicels lifting the floral cushion cleanly off the stem
    for (let sp = 0; sp < 4; sp++) {
      const a = sp * 1.5708 + rng() * 0.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tipX = ux0 + (u[0] * ca + v[0] * sa) * plateRad * 0.45 - pnx * 0.02;
      const tipY = uy0 + (u[1] * ca + v[1] * sa) * plateRad * 0.45 - pny * 0.02;
      const tipZ = uz0 + (u[2] * ca + v[2] * sa) * plateRad * 0.45 - pnz * 0.02;
      pushPt(mix(ox, tipX, 0.58), mix(oy, tipY, 0.58), mix(oz, tipZ, 0.58),
        pnx, pny, pnz, 0.14, 0.36, 0.07, 3, 7, 0.018, flex, pSeed, 0.15);
    }

    // 26 delicate airy creamy-ivory starry florets forming a gently domed lacy umbel (NO flat solid white bricks!)
    const nFlorets = 26;
    const glyphPool = [8, 9, 14, 15, 4];
    for (let k = 0; k < nFlorets; k++) {
      const rf = Math.sqrt((k + 0.5) / nFlorets);
      const ang = k * 2.39996323 + rng() * 0.25;
      const dist = rf * plateRad;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Soft pillowy 4.5cm floral lace dome instead of razor-flat pancake!
      const domeLift = (1.0 - rf * rf) * 0.046 + (rng() - 0.5) * 0.018;
      const px = ux0 + (u[0] * ca + v[0] * sa) * dist + pnx * domeLift;
      const py = uy0 + (u[1] * ca + v[1] * sa) * dist + pny * domeLift;
      const pz = uz0 + (u[2] * ca + v[2] * sa) * dist + pnz * domeLift;

      const shade = mix(0.84, 1.06, clamp(lightMix * 0.58 + (1.0 - rf * 0.22) * 0.44, 0, 1));
      const isWarmPollen = (k % 3 === 0);
      const r = 1.00 * shade;
      const g = (isWarmPollen ? 0.96 : 0.98) * shade;
      const b = (isWarmPollen ? 0.72 : 0.85) * shade;
      const [fnx, fny, fnz] = normalize3(
        pnx * 0.82 + (u[0] * ca + v[0] * sa) * rf * 0.30,
        Math.max(0.35, pny * 0.82 + (u[1] * ca + v[1] * sa) * rf * 0.30),
        pnz * 0.82 + (u[2] * ca + v[2] * sa) * rf * 0.30
      );
      pushPt(px, py, pz, fnx, fny, fnz, r, g, b,
        3, glyphPool[k % glyphPool.length],
        rf < 0.72 ? rRange(0.042, 0.056) : rRange(0.034, 0.046), flex, pSeed, 0.85);
    }
  };

  // 2D. HEAVY DROOPING GLOSSY JET-BLACK ELDERBERRY UMBRELLAS ON CRIMSON STALKS (9115.jpg!)
  const emitElderberryFruitCluster = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    clusterRad: number, flex: number, pSeed: number
  ) => {
    const bx0 = ox + outNx * 0.16;
    const by0 = oy - 0.04;
    const bz0 = oz + outNz * 0.16;

    for (let st = 0; st < 5; st++) {
      const a = st * 1.2566 + rng() * 0.35;
      const ex = bx0 + Math.cos(a) * clusterRad * 0.80;
      const ey = by0 - 0.11 - (st % 2) * 0.03;
      const ez = bz0 + Math.sin(a) * clusterRad * 0.80;
      for (let m = 1; m <= 2; m++) {
        const tm = m / 2;
        pushPt(mix(ox, ex, tm), mix(oy, ey, tm), mix(oz, ez, tm),
          Math.cos(a) * 0.3, 0.8, Math.sin(a) * 0.3,
          0.66, 0.06, 0.15, 5, 7, 0.022, flex, pSeed, 0.15);
      }
    }

    for (let k = 0; k < 20; k++) {
      const rf = Math.sqrt((k + 0.5) / 20);
      const a = k * 2.39996 + rng() * 0.25;
      const dist = rf * clusterRad;
      const px = bx0 + Math.cos(a) * dist;
      const py = by0 - 0.10 - (1.0 - rf * rf) * 0.070 + (rng() - 0.5) * 0.028;
      const pz = bz0 + Math.sin(a) * dist;
      const [bnx, bny, bnz] = normalize3(Math.cos(a) * 0.45, 0.70, Math.sin(a) * 0.45);
      pushPt(px, py, pz, bnx, bny, bnz, 0.028, 0.016, 0.055,
        5, 0, rRange(0.038, 0.048), clamp(flex + 0.08, 0.12, 0.95), pSeed, 0.90);
    }
  };

  // 2E. SLENDER PENDULOUS GOLDEN-YELLOW HAZEL CATKINS ("LAMB'S TAILS")
  const emitHazelCatkins = (ox: number, oy: number, oz: number, flex: number) => {
    const pSeed = rng();
    const nTails = rng() < 0.55 ? 3 : 2;
    for (let c = 0; c < nTails; c++) {
      const a = c * 2.1 + rng() * 0.6;
      const cx0 = ox + Math.cos(a) * 0.035;
      const cz0 = oz + Math.sin(a) * 0.035;
      const tailLen = rRange(0.14, 0.22);
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const swayX = Math.sin(t * 2.4 + c) * 0.012;
        pushPt(cx0 + swayX, oy - 0.02 - t * tailLen, cz0,
          Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5,
          mix(0.72, 0.92, t), mix(0.76, 0.88, t), mix(0.18, 0.24, t),
          4, 4, mix(0.022, 0.027, Math.sin(t * Math.PI)), clamp(flex + 0.14, 0.16, 0.96), pSeed, 0.80);
      }
    }
  };

  // 2F. Clustered Green-Husked Hazelnuts
  const emitHazelnutCluster = (ox: number, oy: number, oz: number, flex: number) => {
    const pSeed = rng();
    const nNuts = rng() < 0.55 ? 3 : 2;
    for (let n = 0; n < nNuts; n++) {
      const a = n * 2.1 + rng() * 0.5;
      const nx0 = ox + Math.cos(a) * 0.048;
      const ny0 = oy - 0.035;
      const nz0 = oz + Math.sin(a) * 0.048;
      pushPt(nx0, ny0 + 0.012, nz0, Math.cos(a) * 0.4, 0.8, Math.sin(a) * 0.4,
        0.34, 0.52, 0.14, 6, 3, 0.040, flex, pSeed, 0.30);
      pushPt(nx0 + Math.cos(a) * 0.015, ny0 - 0.015, nz0 + Math.sin(a) * 0.015,
        Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5,
        0.54, 0.34, 0.14, 6, 0, 0.038, flex, pSeed, 0.86);
    }
  };

  // ===========================================================================
  // 3. ORGANIC GNARLED ANCIENT COPPICE STOOL (9112.jpg — ZERO CYLINDER WALL,
  //    ZERO STRAIGHT SPIDER-SPIKE LEGS, ZERO VERTICAL COLOR SEAM!)
  // ===========================================================================
  const emitAncientCoppiceStool = (cx: number, cz: number, rad: number, height: number) => {
    // Organic undulating gnarled mossy hummock + fluted woody stool built via continuous 3D fBm (NO harsh seam!)
    const nPts = Math.round(9200 * dens);
    for (let i = 0; i < nPts; i++) {
      // Fibonacci-biased dome-and-flank distribution so the stool swells naturally out of the ground!
      const rf = Math.sqrt((i + rng()) / nPts);
      const ang = i * 2.39996323 + (rng() - 0.5) * 0.08;
      const ca = Math.cos(ang), sa = Math.sin(ang);

      // Irregular multi-lobed gnarled stool footprint (never a neat circle!)
      const lobe = 1.0 + 0.22 * Math.sin(ang * 3.0 + 0.7) + 0.15 * Math.cos(ang * 5.0 - 1.1);
      const n3 = fbm3(cx + ca * rf * 2.1, rf * 1.6, cz + sa * rf * 2.1);

      // Sheltered dark root-arch hollow tucked on the front-lower shoulder (9112.jpg!)
      let da = Math.abs(ang - 0.38);
      while (da > Math.PI) da = Math.abs(da - Math.PI * 2);
      const inHollow = (rf > 0.55 && rf < 0.94 && da < 0.38 * (1.0 - Math.abs(rf - 0.74) * 3.2));

      const rWorld = rad * lobe * rf * (0.88 + 0.26 * n3);
      // Smooth irregular domed coppice mound tapering cleanly to ground at rf = 1.0!
      let ly = Math.pow(Math.max(0, Math.cos(rf * Math.PI * 0.5)), 0.82) * height * (0.76 + 0.44 * n3);
      if (inHollow) ly *= 0.45;
      const lx = cx + ca * (inHollow ? rWorld * 0.68 : rWorld);
      const lz = cz + sa * (inHollow ? rWorld * 0.68 : rWorld);
      if (ly < -0.03) continue;

      const [nx, ny, nz] = normalize3(ca * rf * (inHollow ? -0.5 : 0.9), mix(0.95, 0.26, rf), sa * rf * (inHollow ? -0.5 : 0.9));
      const n = 0.85 + rng() * 0.22;

      if (inHollow) {
        pushPt(lx, ly, lz, nx, ny, nz, 0.035 * n, 0.025 * n, 0.018 * n, 0, 7, 0.068, 0, rng(), 0.36);
      } else {
        // Smooth organic 3D fBm transition between dark gnarled weathered bark & deep forest velvet moss (ZERO hard vertical seam!)
        const mossBlend = clamp((fbm3(lx * 1.15 + 3.4, ly * 1.15, lz * 1.15 - 2.1) - 0.36) * 2.2 + ny * 0.35, 0, 1);
        const ridge = clamp(Math.abs(Math.sin(ang * 11.0 + n3 * 3.8)) / 0.40, 0, 1);
        const barkR = mix(0.065, 0.24, ridge);
        const barkG = mix(0.052, 0.19, ridge);
        const barkB = mix(0.038, 0.13, ridge);
        const mossR = mix(0.030, 0.125, n3);
        const mossG = mix(0.135, 0.295, n3);
        const mossB = 0.022;
        const r = mix(barkR, mossR, mossBlend) * n;
        const g = mix(barkG, mossG, mossBlend) * n;
        const b = mix(barkB, mossB, mossBlend) * n;
        pushPt(lx, ly, lz, nx, ny, nz, r, g, b, 0, mossBlend > 0.55 ? 3 : (ridge < 0.38 ? 7 : 3), 0.064, 0, rng(), mix(0.36, 0.64, mossBlend));
      }
    }

    // 7 Crooked, Organic, Ground-Hugging Mossy Root Buttresses curving asymmetrically into the forest floor (NO straight cone spikes!)
    for (let r = 0; r < 7; r++) {
      const a0 = (r / 7) * Math.PI * 2 + rRange(-0.28, 0.28);
      const a1 = a0 + rRange(-0.34, 0.34);
      const a2 = a1 + rRange(-0.38, 0.38);
      const rLen = rRange(0.55, 1.25);
      const startR = rad * rRange(0.52, 0.76);
      emitWoodSpine([
        { x: cx + Math.cos(a0) * startR, y: height * rRange(0.28, 0.46), z: cz + Math.sin(a0) * startR, r: rRange(0.10, 0.15), flex: 0, v: 0 },
        { x: cx + Math.cos(a1) * (rad + rLen * 0.38), y: rRange(0.12, 0.22), z: cz + Math.sin(a1) * (rad + rLen * 0.38), r: rRange(0.065, 0.095), flex: 0, v: 0.4 },
        { x: cx + Math.cos(a2) * (rad + rLen * 0.78), y: 0.04, z: cz + Math.sin(a2) * (rad + rLen * 0.78), r: 0.038, flex: 0, v: 0.8 },
        { x: cx + Math.cos(a2) * (rad + rLen), y: -0.04, z: cz + Math.sin(a2) * (rad + rLen), r: 0.018, flex: 0, v: 1.1 },
      ], 0, true, true);
    }

    // Soft leaf-litter & mossy woodland duff collar melting the stool seamlessly into the ground!
    const nDuff = Math.round(620 * dens);
    for (let i = 0; i < nDuff; i++) {
      const rf = rRange(0.75, 1.55);
      const a = rng() * Math.PI * 2;
      const wx = cx + Math.cos(a) * rad * rf;
      const wz = cz + Math.sin(a) * rad * rf;
      const n3 = fbm3(wx * 1.4, 0.2, wz * 1.4);
      const isMoss = n3 > 0.50;
      pushPt(wx, 0.02 + (1.55 - rf) * 0.04 * n3, wz, 0, 1, 0,
        isMoss ? 0.06 : 0.18 * n3, isMoss ? 0.22 : 0.12 * n3, isMoss ? 0.025 : 0.06 * n3,
        0, 3, 0.068, 0, rng(), 0.52);
    }
  };

  // Compact collar fern tufts hugging the root base
  const emitCollarFerns = (cx: number, cz: number, rad: number, count: number) => {
    for (let f = 0; f < count; f++) {
      const a = (f / count) * Math.PI * 2 + rRange(-0.35, 0.35);
      const dist = rad * rRange(0.65, 1.02);
      const ox = cx + Math.cos(a) * dist;
      const oz = cz + Math.sin(a) * dist;
      for (let fr = 0; fr < 5; fr++) {
        const fa = a + (fr - 2) * 0.65 + rRange(-0.2, 0.2);
        const len = rRange(0.32, 0.56);
        const ca = Math.cos(fa), sa = Math.sin(fa);
        for (let s = 1; s <= 7; s++) {
          const t = s / 7;
          const px = ox + ca * (t * len);
          const py = Math.sin(t * Math.PI * 0.85) * len * 0.48;
          const pz = oz + sa * (t * len);
          const sh = mix(0.55, 1.08, t);
          pushPt(px, Math.max(0.03, py), pz, ca * 0.2, 0.94, sa * 0.2,
            0.032 * sh, 0.22 * sh, 0.028 * sh, 1, s === 7 ? 14 : 3, 0.044, t * 0.45, rng(), 0.85);
        }
      }
    }
  };

  // ===========================================================================
  // 4. ASYMMETRIC BILLOWING ELDERBERRY DOME & MULTI-LOBED HAZEL COPPICE CROWN
  // ===========================================================================
  const buildElderberryBush = (ox: number, oz: number, rad: number, height: number, mainStems: number) => {
    const clumpCy = height * 0.48;
    const clumpRy = height * 0.58;

    const growElderLimb = (
      sx: number, sy: number, sz: number,
      dx: number, dy: number, dz: number,
      length: number, radius: number,
      order: number, flexStart: number,
      isLowerSkirt: boolean, boughShade: number
    ) => {
      const segs = order === 0 ? 6 : (order === 1 ? 4 : 3);
      const segLen = length / segs;
      const flexEnd = clamp(flexStart + (order === 0 ? 0.14 : (order === 1 ? 0.24 : 0.36)), 0, 0.90);
      const nodes: SpineNode[] = [{ x: sx, y: sy, z: sz, r: radius, flex: flexStart, v: 0 }];

      let cx = sx, cy = sy, cz = sz;
      let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
      let vDist = 0;

      for (let s = 1; s <= segs; s++) {
        const t = s / segs;
        cdx += (rng() - 0.5) * 0.22;
        cdz += (rng() - 0.5) * 0.22;
        cdy += (order === 0 ? (isLowerSkirt ? -0.18 : (t > 0.58 ? -0.14 : 0.09)) : -0.13) + (rng() - 0.5) * 0.16;
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.45, 0.94), cdz);

        cx += cdx * segLen;
        cy = Math.max(0.20, cy + cdy * segLen);
        cz += cdz * segLen;
        vDist += segLen;

        const rCur = Math.max(order === 2 ? 0.008 : 0.014, radius * Math.pow(1.0 - t * 0.68, 1.25));
        const fCur = mix(flexStart, flexEnd, t);
        nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist });

        if (order < 2 && s >= 2) {
          for (const side of [-1, 1]) {
            if (order === 1 && s === 2 && rng() < 0.35) continue;
            const sideAng = side * rRange(0.55, 0.95);
            const ca = Math.cos(sideAng), sa = Math.sin(sideAng);
            const [udx, udy, udz] = normalize3(
              cdx * ca - cdz * sa,
              clamp(cdy * 0.58 + rRange(-0.10, 0.44), -0.30, 0.88),
              cdx * sa + cdz * ca
            );
            growElderLimb(cx, cy, cz, udx, udy, udz,
              length * rRange(0.46, 0.66),
              Math.max(0.010, rCur * rRange(0.50, 0.66)),
              order + 1, fCur, isLowerSkirt, boughShade);
          }
        }

        if ((order === 2 && s >= 1) || (order === 1 && s >= 2) || (order === 0 && s >= segs - 1)) {
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, rad), (cy - clumpCy) / Math.max(0.5, clumpRy), (cz - oz) / Math.max(0.6, rad));
          anchors.push({
            x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur,
            isHazel: false,
            isOuter: dNorm > 0.52 || s === segs,
            isUpper: cy > height * 0.22,
            subClusterBias: boughShade,
            clumpCx: ox, clumpCy, clumpCz: oz,
            clumpRx: rad, clumpRy, clumpRz: rad,
          });
        }
      }

      emitWoodSpine(nodes, order, false);
    };

    const azBase = rng() * Math.PI * 2;
    for (let i = 0; i < mainStems; i++) {
      const az = azBase + (i / mainStems) * Math.PI * 2 + rRange(-0.28, 0.28);
      const tier = i % 3;
      const isCrownLeader = tier === 0;
      const isLowerSkirt = tier === 2;
      const pitch = isCrownLeader ? rRange(1.06, 1.42) : (isLowerSkirt ? rRange(0.26, 0.54) : rRange(0.64, 0.98));
      const rootR = rRange(0.05, 0.34);
      const sx = ox + Math.cos(az) * rootR;
      const sz = oz + Math.sin(az) * rootR;
      const [dx, dy, dz] = normalize3(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch));
      const stemLen = isCrownLeader ? height * rRange(0.95, 1.18)
                    : (isLowerSkirt ? rad * rRange(0.74, 0.94) : height * rRange(0.72, 0.92));
      growElderLimb(sx, -0.05, sz, dx, dy, dz, stemLen, rRange(0.044, 0.076), 0, 0.02, isLowerSkirt, rRange(-0.16, 0.16));
    }
    emitCollarFerns(ox, oz, rad * 0.65, 5);
  };

  // Multi-Lobed Airy V-Fountain Hazel Coppice (NO smooth spherical broccoli ball — authentic layered sub-crowns like 9114.jpg!)
  const buildHazelCoppice = (
    ox: number, oz: number,
    rad: number, height: number,
    poleCount: number,
    ancientStool: boolean
  ) => {
    const stoolH = ancientStool ? 0.86 : 0.22;
    const stoolR = ancientStool ? 0.96 : 0.36;
    if (ancientStool) {
      emitAncientCoppiceStool(ox, oz, stoolR, stoolH);
    }

    const clumpCy = height * 0.60;
    const clumpRy = height * 0.50;

    const growHazelPole = (
      sx: number, sy: number, sz: number,
      dx: number, dy: number, dz: number,
      length: number, radius: number,
      order: number, flexStart: number,
      isCentralDome: boolean, boughShade: number
    ) => {
      const segs = order === 0 ? 7 : (order === 1 ? 4 : 3);
      const segLen = length / segs;
      const flexEnd = clamp(flexStart + (order === 0 ? 0.14 : (order === 1 ? 0.26 : 0.38)), 0, 0.92);
      const nodes: SpineNode[] = [{ x: sx, y: sy, z: sz, r: radius, flex: flexStart, v: 0 }];

      let cx = sx, cy = sy, cz = sz;
      let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
      let vDist = 0;

      for (let s = 1; s <= segs; s++) {
        const t = s / segs;
        const wiggle = order === 0 ? 0.065 : 0.16;
        cdx += (rng() - 0.5) * wiggle;
        cdz += (rng() - 0.5) * wiggle;
        if (order === 0) {
          if (!isCentralDome && t > 0.52) {
            const outX = cx - ox, outZ = cz - oz;
            const ol = Math.hypot(outX, outZ) || 1;
            cdx += (outX / ol) * 0.085;
            cdz += (outZ / ol) * 0.085;
            cdy -= 0.055;
          }
        } else {
          cdy += (isCentralDome ? 0.02 : -0.10) + (rng() - 0.5) * 0.16;
        }
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.35, 0.97), cdz);

        cx += cdx * segLen;
        cy = Math.max(0.24, cy + cdy * segLen);
        cz += cdz * segLen;
        vDist += segLen;

        const rCur = Math.max(order === 2 ? 0.006 : 0.011, radius * Math.pow(1.0 - t * 0.70, 1.20));
        const fCur = mix(flexStart, flexEnd, t);
        nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist });

        if (order === 0 && s >= 3) {
          const nForks = s === segs ? 3 : (rng() < 0.72 ? 2 : 1);
          for (let f = 0; f < nForks; f++) {
            let forkAng: number;
            if (isCentralDome || (s >= segs - 1 && f === 0)) {
              forkAng = rng() * Math.PI * 2;
            } else {
              forkAng = Math.atan2(cz - oz, cx - ox) + (f - (nForks - 1) * 0.5) * 1.15 + rRange(-0.45, 0.45);
            }
            const pitch = isCentralDome ? rRange(0.32, 0.85) : rRange(0.14, 0.62);
            const [udx, udy, udz] = normalize3(Math.cos(forkAng) * Math.cos(pitch), Math.sin(pitch), Math.sin(forkAng) * Math.cos(pitch));
            growHazelPole(cx, cy, cz, udx, udy, udz,
              length * mix(0.46, 0.30, t) * rRange(0.84, 1.18),
              Math.max(0.010, rCur * rRange(0.48, 0.62)),
              1, fCur, isCentralDome, boughShade + rRange(-0.10, 0.10));
          }
        } else if (order === 1 && s >= 2) {
          for (const side of [-1, 1]) {
            if (s === 2 && rng() < 0.45) continue;
            const sideAng = side * rRange(0.55, 0.98);
            const ca = Math.cos(sideAng), sa = Math.sin(sideAng);
            const [udx, udy, udz] = normalize3(cdx * ca - cdz * sa, clamp(cdy * 0.55 + rRange(-0.12, 0.34), -0.3, 0.80), cdx * sa + cdz * ca);
            growHazelPole(cx, cy, cz, udx, udy, udz,
              length * rRange(0.42, 0.64),
              Math.max(0.007, rCur * 0.50),
              2, fCur, isCentralDome, boughShade);
          }
        }

        // Only emit foliage on outer twigs & upper shoots (skipping inner lower segments so airy dappled sky gaps & bronze twigs show through!)
        if ((order === 2 && s >= 1) || (order === 1 && s >= 3) || (order === 0 && s === segs)) {
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, rad), (cy - clumpCy) / Math.max(0.5, clumpRy), (cz - oz) / Math.max(0.6, rad));
          anchors.push({
            x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur,
            isHazel: true,
            isOuter: dNorm > 0.48 || s === segs,
            isUpper: cy > height * 0.56,
            subClusterBias: boughShade,
            clumpCx: ox, clumpCy, clumpCz: oz,
            clumpRx: rad, clumpRy, clumpRz: rad,
          });
        }
      }

      emitWoodSpine(nodes, order, true);
    };

    const azBase = rng() * Math.PI * 2;
    for (let i = 0; i < poleCount; i++) {
      const f = i / Math.max(1, poleCount);
      const az = azBase + f * Math.PI * 2 + rRange(-0.28, 0.28);
      const isCentralDome = (i % 4 === 0);
      const isOuterWand = (i % 4 === 2);
      const ringR = ancientStool
        ? (isCentralDome ? rRange(0.10, stoolR * 0.42) : rRange(0.32, stoolR * 0.78))
        : (isCentralDome ? rRange(0.02, 0.14) : rRange(0.08, 0.26));
      const sx = ox + Math.cos(az) * ringR;
      const sz = oz + Math.sin(az) * ringR;
      // Poles emerge naturally from inside the mossy stool shoulders rather than sitting on top like pegs!
      const sy = ancientStool ? stoolH * rRange(0.28, 0.74) : -0.05;

      // Stronger organic variation in pole lengths -> multi-lobed billowy crown silhouette (9114.jpg — ZERO round sphere!)
      const lobeMod = 0.84 + 0.34 * Math.sin(az * 3.0 + 0.5) * 0.5 + rRange(-0.10, 0.14);
      const pitch = isCentralDome
        ? rRange(1.30, 1.52)
        : (isOuterWand ? rRange(0.84, 1.12) : rRange(1.06, 1.32));
      const [dx, dy, dz] = normalize3(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch));
      const poleLen = height * lobeMod * (isCentralDome ? rRange(0.94, 1.18) : (isOuterWand ? rRange(0.64, 0.88) : rRange(0.78, 1.00)));
      const poleRad = ancientStool ? rRange(0.024, 0.046) : rRange(0.030, 0.054);
      growHazelPole(sx, sy, sz, dx, dy, dz, poleLen, poleRad, 0, 0.02, isCentralDome, rRange(-0.20, 0.20));
    }

    // Slender whip sucker rods sprouting directly out of the ancient mossy stool flanks (9112.jpg!)
    if (ancientStool) {
      for (let w = 0; w < 8; w++) {
        const a = w * 0.78 + rng() * 0.4;
        const sx = ox + Math.cos(a) * stoolR * rRange(0.55, 0.86);
        const sz = oz + Math.sin(a) * stoolR * rRange(0.55, 0.86);
        const hW = rRange(1.4, 2.5);
        emitWoodSpine([
          { x: sx, y: stoolH * 0.22, z: sz, r: 0.015, flex: 0.04, v: 0 },
          { x: sx + Math.cos(a) * 0.22, y: stoolH * 0.22 + hW * 0.55, z: sz + Math.sin(a) * 0.22, r: 0.010, flex: 0.22, v: hW * 0.55 },
          { x: sx + Math.cos(a) * 0.45, y: stoolH * 0.22 + hW, z: sz + Math.sin(a) * 0.45, r: 0.006, flex: 0.45, v: hW },
        ], 1, true);
      }
    }

    emitCollarFerns(ox, oz, stoolR + 0.50, ancientStool ? 6 : 5);
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT STRUCTURAL FORMS (+ CLEANLY SPACED ALL 4 GLADE!)
  // ===========================================================================
  let centerX = 0, centerY = 1.72, centerZ = 0, radius = 3.5;
  let umbelTarget: [number, number, number] = [0.65, 1.85, 1.05];
  let stemTarget: [number, number, number] = [0.0, 0.85, 0.45];

  if (view === 'elderberry') {
    buildElderberryBush(0, 0, 2.05, 3.65, 12);
    centerX = 0; centerY = 1.82; centerZ = 0; radius = 3.55;
    umbelTarget = [0.85, 2.10, 1.15];
    stemTarget = [0.15, 0.72, 0.65];
  } else if (view === 'hazel') {
    buildHazelCoppice(0, 0, 2.45, 4.15, 16, false);
    centerX = 0; centerY = 2.08; centerZ = 0; radius = 4.10;
    umbelTarget = [0.95, 2.38, 1.15];
    stemTarget = [0.0, 0.92, 0.42];
  } else if (view === 'stool') {
    buildHazelCoppice(0, 0, 2.50, 4.30, 22, true);
    centerX = 0; centerY = 1.98; centerZ = 0; radius = 4.20;
    umbelTarget = [0.95, 2.45, 1.18];
    stemTarget = [0.08, 0.68, 0.85];
  } else if (view === 'understory') {
    buildElderberryBush(-1.82, 0.45, 1.92, 3.45, 10);
    buildHazelCoppice(1.92, -0.35, 2.25, 3.95, 14, false);
    centerX = 0.05; centerY = 1.90; centerZ = 0.05; radius = 4.95;
    umbelTarget = [-0.95, 1.98, 1.48];
    stemTarget = [1.92, 0.88, 0.12];
  } else {
    buildElderberryBush(-4.75, 2.85, 1.92, 3.45, 10);
    buildHazelCoppice(4.75, 2.85, 2.25, 3.95, 14, false);
    buildHazelCoppice(-4.65, -3.55, 2.35, 4.15, 18, true);
    buildElderberryBush(3.55, -3.45, 1.78, 3.15, 9);
    buildHazelCoppice(5.85, -3.85, 2.00, 3.55, 12, false);
    centerX = 0.25; centerY = 1.90; centerZ = -0.35; radius = 8.9;
    umbelTarget = [-3.95, 2.02, 3.85];
    stemTarget = [-4.60, 0.72, -2.65];
  }

  // ===========================================================================
  // 6. POPULATE CLUSTERED FOLIAGE SUB-CROWNS, LACY OUTWARD-TILTED ELDERFLOWER
  //    UMBELS, GLOSSY ELDERBERRIES, SLENDER CATKINS & HAZELNUTS
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetLeafPts = view === 'all' ? 225000 : (view === 'understory' ? 162000 : 126000);
  const spraysPerAnchor = clamp(Math.round(targetLeafPts / (aCount * 9.5)), 2, 7);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];

    for (let f = 0; f < spraysPerAnchor; f++) {
      const ang = f * golden + rng() * 0.65;
      // Tighter twig-hugging distribution on Hazel (0.02..0.24) creates natural sculpted sub-crowns & dappled sky gaps!
      const distR = sh.isHazel ? rRange(0.02, 0.24) : rRange(0.04, 0.32);
      const liftY = (rng() - 0.42) * (sh.isHazel ? 0.22 : 0.28);
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.24, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.36,
        (oz - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.clumpCx) / Math.max(0.6, sh.clumpRx),
                   (oy - sh.clumpCy) / Math.max(0.6, sh.clumpRy),
                   (oz - sh.clumpCz) / Math.max(0.6, sh.clumpRz)),
        0, 1.0
      );
      const heightShade = clamp(oy / 3.5, 0, 1);
      // Combine crown radius + height + per-bough subClusterBias -> dramatic 3D foliage clumping contrast!
      const lightMix = clamp(0.06 + 0.50 * crownDist + 0.44 * heightShade + sh.subClusterBias, 0.04, 0.99);
      const pSeed = clamp(lightMix * 0.45 + rng() * 0.55, 0, 1);

      if (sh.isHazel) {
        emitHazelLeafSpray(ox, oy, oz, cNx, cNy, cNz, rRange(0.20, 0.31), sh.flex, lightMix, sh.isUpper, pSeed, rng());
      } else {
        emitElderberryPinnateLeaf(ox, oy, oz, sh.dx, sh.dy, sh.dz, cNx, cNy, cNz, rRange(0.26, 0.38), sh.flex, lightMix, pSeed, rng());
      }
    }

    if (sh.isOuter) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (sh.y - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.45,
        (sh.z - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      if (!sh.isHazel) {
        if (sh.isUpper && rng() < 0.64) {
          const pSeed = rng();
          const umbelRad = rRange(0.15, 0.23);
          emitElderflowerUmbelPlate(sh.x, sh.y, sh.z, cNx, cNy, cNz, umbelRad, sh.flex, 0.88, pSeed);
          emitElderberryFruitCluster(sh.x, sh.y, sh.z, cNx, cNy, cNz, umbelRad * 0.84, sh.flex, pSeed);
        }
      } else {
        if (rng() < 0.32) emitHazelCatkins(sh.x, sh.y, sh.z, sh.flex);
        if (rng() < 0.28) emitHazelnutCluster(sh.x, sh.y, sh.z, sh.flex);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ELDER_HAZEL_STRIDE,
    stemCount,
    centerX,
    centerY,
    centerZ,
    radius,
    umbelTarget,
    stemTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland Sky, Mossy Forest Floor & Pure 3D ASCII Shrubs!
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
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.55));

  if (rd.y > 0.03) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.95, 0.96, 0.99), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 22.0) * 0.32 + pow(sunDot, 280.0) * 1.4) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.09, 0.04), clamp(-rd.y * 4.0, 0.0, 1.0));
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
  if (r > 32.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.35);
  float n2 = noise2(vWorldPos.xz * 2.1);
  float fibers = noise2(vWorldPos.xz * 16.0);

  float aut = smoothstep(0.54, 0.74, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.80, 0.93, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  vec3 woodlandMoss = mix(vec3(0.055, 0.23, 0.045), vec3(0.18, 0.37, 0.07), n1 * 0.6 + fibers * 0.4);
  vec3 leafLitter   = mix(vec3(0.14, 0.09, 0.045), vec3(0.24, 0.16, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 col = mix(woodlandMoss, leafLitter, smoothstep(0.45, 0.85, n2) * 0.45);

  vec3 autumnFloor  = mix(vec3(0.32, 0.21, 0.05), vec3(0.48, 0.30, 0.06), n2);
  col = mix(col, autumnFloor, aut * 0.72);
  col = mix(col, vec3(0.16, 0.14, 0.09), win * 0.62);

  col = mix(col, vec3(0.85, 0.90, 0.97), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.74, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  float dapple = 0.72 + 0.28 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.55 + vec2(3.1, -2.4)));
  float contactAo = 1.0 - (1.0 - smoothstep(1.0, 6.2, r)) * 0.40;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.94 * dapple);
  float edgeFade = smoothstep(18.0, 31.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Dual-Species Elderberry & Hazel Understory Shader (v2) ---
const PURE_ELDER_HAZEL_VS = `#version 300 es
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
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vSatin = (kind < 0.5 || kind > 4.5) ? clamp(variant, 0.40, 0.90) : 0.52;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC DUAL-SPECIES ELDERBERRY & HAZEL PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 4.5) {
      vDiscard = 1.0;
    }

    if (kind > 5.5) {
      // kind=6: Clustered Green-Husked Hazelnuts (ripen Late Summer -> Autumn 0.46..0.82)
      float grow = smoothstep(0.44 + pSeed * 0.05, 0.56 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.76 + pSeed * 0.05, 0.86 + pSeed * 0.05, uSeason);
      sizeScale = grow * drop;
      float ripe = smoothstep(0.60, 0.72, uSeason);
      vec3 ripeCol = (variant > 0.5) ? vec3(0.56, 0.30, 0.10) : vec3(0.54, 0.48, 0.24);
      albedo = mix(aColor, ripeCol, ripe);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Drooping Glossy Jet-Black Elderberries on Bright Wine-Crimson Stalks (0.44..0.88 — 9115.jpg!)
      float grow = smoothstep(0.43 + pSeed * 0.05, 0.51 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.90 + pSeed * 0.06, uSeason);
      sizeScale = grow * drop;
      float ripen = smoothstep(0.46 + pSeed * 0.05, 0.58 + pSeed * 0.05, uSeason);
      if (variant > 0.45) {
        vec3 unripe = vec3(0.20, 0.38, 0.09);
        vec3 redMid = vec3(0.36, 0.04, 0.10);
        albedo = mix(unripe, redMid, smoothstep(0.0, 0.40, ripen));
        albedo = mix(albedo, aColor, smoothstep(0.35, 0.90, ripen));
      } else {
        albedo = mix(vec3(0.18, 0.36, 0.08), aColor, ripen);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Slender Pendulous Golden-Yellow Hazel Catkins ("Lamb's Tails" — 0.92..0.17)
      float winAppear = smoothstep(0.91 + pSeed * 0.03, 0.96 + pSeed * 0.02, uSeason);
      float sprHold   = 1.0 - smoothstep(0.12 + pSeed * 0.03, 0.18 + pSeed * 0.03, uSeason);
      sizeScale = clamp(winAppear + sprHold, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Luminous Flat Creamy-White Elderflower Umbel Plates (0.20..0.44)
      float bloom = smoothstep(0.18 + pSeed * 0.04, 0.25 + pSeed * 0.04, uSeason);
      float fade  = 1.0 - smoothstep(0.40 + pSeed * 0.06, 0.48 + pSeed * 0.06, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Hazel Broad Rounded Leaves (flush AFTER catkins ~0.12..0.21 -> butter-yellow Autumn!)
      float flush = smoothstep(0.11 + pSeed * 0.04, 0.20 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.77 + pSeed * 0.07, 0.89 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngSpring = smoothstep(0.11, 0.19, uSeason) * (1.0 - smoothstep(0.25, 0.36, uSeason));
      float autGold = smoothstep(0.56 + pSeed * 0.06, 0.72 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.16, 0.40, 0.07), youngSpring * 0.36);
      vec3 butterGold = mix(vec3(0.84, 0.66, 0.07), vec3(0.66, 0.42, 0.04), variant);
      albedo = mix(albedo, butterGold, autGold * 0.90);
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else {
      // kind=1: Elderberry Pinnate Compound Leaves (early flush ~0.07..0.15 -> warm olive-yellow Autumn!)
      float flush = smoothstep(0.07 + pSeed * 0.04, 0.15 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.75 + pSeed * 0.07, 0.87 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngSpring = smoothstep(0.07, 0.15, uSeason) * (1.0 - smoothstep(0.22, 0.34, uSeason));
      float autYellow = smoothstep(0.58 + pSeed * 0.06, 0.74 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.12, 0.36, 0.05), youngSpring * 0.34);
      vec3 elderAut = mix(vec3(0.60, 0.52, 0.09), vec3(0.44, 0.34, 0.07), variant);
      albedo = mix(albedo, elderAut, autYellow * 0.84);
      if (sizeScale < 0.06) vDiscard = 1.0;
    }
  }

  // --- 2. GRACEFUL WOODLAND BREEZE SWAY + RAIN WETNESS + SNOW PILLOWS ---
  if (flex > 0.001) {
    float phase = pos.x * 0.95 + pos.z * 0.85 + pos.y * 0.65;
    float gust = sin(uTime * (1.6 + uWind * 2.2) + phase) * 0.65
               + sin(uTime * (3.1 + uWind * 2.8) + phase * 1.7) * 0.35;
    float sway = gust * (0.022 + uWind * 0.18) * flex;
    pos.x += sway;
    pos.z += sway * 0.58;
    pos.y -= abs(sway) * 0.08;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.84), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.74, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. RICH 3D WOODLAND CONTRAST + LUMINOUS IVORY UMBELS + GLOSSY ELDERBERRIES ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 2.5) ? 1.0 : 0.0;
  float isUmbel = (kind > 2.5 && kind < 3.5 && variant > 0.4) ? 1.0 : 0.0;
  float isBerry = (kind > 4.5 && kind < 5.5 && variant > 0.45) ? 1.0 : 0.0;

  float sss = (isLeaf + isUmbel) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.18 + 0.22 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 20.0) * 1.35 * (1.0 - snowCoat);

  vec3 leafHemi  = mix(vec3(0.010, 0.026, 0.008), uSkyCol * 0.34 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.36;
  vec3 umbelHemi = mix(vec3(0.32, 0.30, 0.24), uSkyCol * 0.58 + vec3(0.34, 0.32, 0.26), N.y * 0.5 + 0.5) * 0.78;
  vec3 barkHemi  = mix(vec3(0.055, 0.050, 0.042), uSkyCol * 0.38 + vec3(0.08, 0.075, 0.065), N.y * 0.5 + 0.5) * 0.46;
  vec3 hemi = mix(mix(leafHemi, umbelHemi, isUmbel), barkHemi, (kind < 0.5 || kind > 4.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.80 + wrapNdl * 0.26, isLeaf + isUmbel);
  vec3 sssTint = mix(vec3(0.24, 0.50, 0.10), vec3(0.68, 0.64, 0.48), isUmbel);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.95, 0.97, 1.0) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.32);
  // Tighter maxPx prevents oversized blocky letters on macro close-ups!
  float maxPx = (kind < 0.5 || kind > 4.5) ? 24.0 : 22.0;
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 2.0, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_ELDER_HAZEL_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vSatin;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || vKind > 4.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.84, vSatin);
      float fgMult = mix(1.22, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 2.5 && vKind < 3.5) {
      // Airy starry lacy elderflower floret: crisp petal cutout with tiny glowing ivory center!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.16 && ink < 0.32) discard;
      vec3 bgPetal = vColor * 0.88;
      vec3 fgPetal = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind > 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.74, min(vColor * 1.14, vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.22 && ink < 0.32) discard;
      vec3 col = mix(vColor * 0.76, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink));
      outColor = vec4(col, 1.0);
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
    p.y = mix(10.0, 0.0, t);
    p.x += t * (1.2 + uWind * 3.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.12 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(10.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.2 + t * uWind * 2.5;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.0;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.11 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 8.0);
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
  if (texture(uAtlas, vec2(u, v)).r < 0.45) discard;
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

export class ElderberryHazelLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: ElderHazelLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private shrubProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private shrubVao: WebGLVertexArrayObject;
  private shrubVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 750;

  private cloud: GeneratedElderHazelCloud;

  private orbitYaw = 0.34;
  private orbitPitch = 0.16;
  private orbitDist = 9.2;
  private orbitTarget: [number, number, number] = [0.05, 1.85, 0.05];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: ElderHazelLabState = {
    seed: 20261207,
    view: 'understory',
    seasonPhase: 0.32,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    stemCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: ElderHazelLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Elderberry & Hazel Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.shrubProg = compileProgram(gl, PURE_ELDER_HAZEL_VS, PURE_ELDER_HAZEL_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.shrubVao = mkVao();
    this.shrubVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateElderberryHazel(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 34.0;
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
    const rng = createRng(94112);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 10.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 9.0;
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
    const strideBytes = ELDER_HAZEL_STRIDE * 4;
    gl.bindVertexArray(this.shrubVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shrubVbo);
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
    this.state.stemCount = this.cloud.stemCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: ElderHazelView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateElderberryHazel(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: ElderHazelView): void {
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

  public setWeather(w: ElderHazelWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: ElderHazelTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: ElderHazelAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: ElderHazelCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.16;
      this.orbitDist = r * 1.95;
    } else if (preset === 'umbels') {
      this.orbitTarget = [...this.cloud.umbelTarget];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.24;
      this.orbitDist = 2.65;
    } else if (preset === 'stems') {
      this.orbitTarget = [...this.cloud.stemTarget];
      this.orbitYaw = 0.22;
      this.orbitPitch = 0.06;
      this.orbitDist = 2.75;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 1.24;
      this.orbitDist = r * 2.15;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.0, 28.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.35, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.0, 28.0);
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
    let sunDir: [number, number, number] = [0.56, 0.72, 0.40];
    let sunCol: [number, number, number] = [1.55, 1.48, 1.32];
    let skyCol: [number, number, number] = [0.42, 0.68, 1.05];
    let zenithCol: [number, number, number] = [0.16, 0.44, 0.88];
    let horizonCol: [number, number, number] = [0.68, 0.82, 0.94];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 0.98, 0.64];
      skyCol = [0.48, 0.52, 0.84];
      zenithCol = [0.16, 0.24, 0.54];
      horizonCol = [0.84, 0.60, 0.50];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.82, 0.28, 0.50];
      sunCol = [1.72, 1.16, 0.62];
      skyCol = [0.42, 0.58, 0.92];
      zenithCol = [0.18, 0.34, 0.68];
      horizonCol = [0.86, 0.68, 0.48];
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
      Math.max(0.30, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (46 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.10, 160.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.10 :
      this.state.weather === 'breeze' ? 0.34 :
      this.state.weather === 'rain' ? 0.48 :
      this.state.weather === 'snow' ? 0.26 : 0.96;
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

    // 3. 100% Pure 3D ASCII Elderberry & Hazel Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.shrubProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shrubProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.shrubProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.shrubProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.shrubProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.shrubProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.shrubProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.shrubProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.shrubVao);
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
