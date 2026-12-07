// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #3:
// Elderberry (Sambucus nigra) & Hazel (Corylus avellana) Shrubs
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Understory Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stems/stool/leaves/umbels/catkins/berries/nuts:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on corky furrowed Elderberry bark,
//     smooth copper-bronze lenticelled Hazel poles, mossy coppice stools, glossy purple-black
//     elderberries on crimson stalks, and green-husked hazelnuts; opaque-hearted crisp-edged
//     ASCII cutouts on pinnate Elderberry fronds, broad heart-shaped Hazel leaves, flat lacy
//     creamy-white elderflower umbels, and hanging golden-yellow Hazel catkins ("lamb's tails")!
//   - Authentic Dual-Species Understory Phenology (matching reference photos 9107-9116.jpg):
//       * Elderberry (Sambucus nigra):
//           - Corky pale grey-brown deeply ridged multi-stemmed arching dome (9107, 9113.jpg).
//           - Opposite 5-to-7 leaflet serrated pinnate dark-emerald fronds.
//           - June Bloom (0.20..0.44): Flat horizontal saucer-like creamy-white lacy flower umbels
//             held cleanly atop branching green spokes all across the sunlit dome (9107, 9109, 9111.jpg)!
//           - Late Summer / Autumn (0.46..0.86): Heavy drooping umbel panicles with bright
//             wine-crimson/magenta stalks loaded with glossy deep purple-black elderberries (9115.jpg)!
//       * Hazel (Corylus avellana):
//           - Iconic V-shaped fountain of 14-24 straight, slender smooth bronze-brown / copper-grey
//             stems rising from a mossy coppice stool into a broad airy crown (9108, 9112, 9114, 9116.jpg).
//           - Late Winter / Early Spring (0.93..0.16): Pendulous golden-yellow catkins ("lamb's tails")
//             swaying on bare twigs BEFORE leaves emerge!
//           - Spring / Summer: Broad rounded doubly-serrated pleated Hazel leaves with subtle
//             rosy-bronze young shoot tips (9110.jpg), ripening clustered green-husked hazelnuts,
//             turning luminous butter-yellow & warm gold in Autumn!
//   - 4 Distinct Structural Forms (+ Cleanly Spaced All 4 Glade):
//       1. Elderberry Bush: Classic arching corky-bark dome covered in flat horizontal creamy-white umbels.
//       2. Hazel Coppice: Iconic V-shaped multi-stemmed bronze-bark fountain & broad leafy crown.
//       3. Ancient Hazel Stool: Monumental mossy coppice stool with sheltered dark root pocket & tall poles.
//       4. Woodland Understory: Natural paired Elderberry + Hazel coppice cluster for oak/birch bases.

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
//                          0 = corky Elderberry bark / smooth bronze Hazel stems / mossy coppice stool
//                          1 = Elderberry pinnate compound leaves (5-7 leaflets)
//                          2 = Hazel broad rounded heart-shaped leaves
//                          3 = Elderberry flat horizontal creamy-white flower umbels (June Bloom 0.20..0.44)
//                          4 = Hazel pendulous golden-yellow catkins ("lamb's tails", Late Winter / Early Spring 0.93..0.16)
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

  // High detail solo (~170k-230k pts), locked 60 FPS in All 4 Glade (~440k pts)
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
    clumpCx: number; clumpCy: number; clumpCz: number;
    clumpRx: number; clumpRy: number; clumpRz: number;
  }

  const anchors: ShootAnchor[] = [];

  // ===========================================================================
  // 1. SPECIES-ACCURATE BARK & STEM SPINES:
  //    - Elderberry (Sambucus nigra): Corky pale grey-brown deeply furrowed ridged bark (9113.jpg!)
  //    - Hazel (Corylus avellana): Smooth gleaming copper-bronze / grey-olive coppice poles
  //      with crisp horizontal pale lenticel bands & mossy bases (9108, 9112.jpg!)
  // ===========================================================================
  const emitWoodSpine = (nodes: SpineNode[], order: number, isHazel: boolean) => {
    if (nodes.length < 2) return;
    stemCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.42, dens));
    const stepL = (order === 0 ? 0.028 : order === 1 ? 0.036 : 0.046) * invDens;
    const ptSize = order === 0 ? 0.048 : order === 1 ? 0.034 : 0.022;
    const stepC = (order === 0 ? 0.030 : order === 1 ? 0.038 : 0.048) * invDens;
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
        const around = Math.max(order >= 2 ? 4 : 7, Math.min(20, Math.ceil(circ / stepC)));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.16;
          const axJ = (rng() - 0.5) * stepL * 0.88;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const n = 0.88 + rng() * 0.20;
          let localR = rad;
          let r: number, g: number, bCol: number, glyphId: number, satinFlag: number;

          if (isHazel) {
            // Smooth gleaming bronze-brown / copper-olive Hazel coppice stems with pale horizontal lenticels (9108, 9112.jpg!)
            const lenticel = Math.sin((vCoord + axJ) * 34.0 + Math.sin(ang * 2.0) * 1.4) > 0.88;
            const mossBase = (order === 0 && cy < 0.72) ? clamp((0.72 - cy) * 0.85, 0, 0.65) : 0.0;
            const sheen = 0.5 + 0.5 * Math.sin(ang * 3.0 + vCoord * 2.0);
            if (lenticel && order <= 1) {
              r = 0.54 * n; g = 0.44 * n; bCol = 0.30 * n;
              glyphId = 10; // '-' horizontal lenticel dash
              satinFlag = 0.80;
            } else {
              r = mix(mix(0.18, 0.38, sheen), 0.12, mossBase) * n;
              g = mix(mix(0.14, 0.30, sheen), 0.28, mossBase) * n;
              bCol = mix(mix(0.09, 0.18, sheen), 0.06, mossBase) * n;
              glyphId = 3;
              satinFlag = 0.76;
            }
          } else {
            // Deeply furrowed pale corky grey-brown Elderberry bark (Sambucus nigra — 9113.jpg!)
            const w1 = Math.sin((vCoord + axJ) * 2.4 + ang * 2.0) * 0.55;
            const crack = Math.abs(Math.sin(ang * 6.5 + w1)) * 0.72 + Math.abs(Math.cos((vCoord + axJ) * 4.5 + ang)) * 0.28;
            const ridge = clamp(crack / 0.36, 0, 1);
            localR = rad * (0.91 + 0.16 * ridge);
            const greenTwig = order === 2 ? 0.45 : 0.0;
            r = mix(mix(0.08, 0.36, ridge), 0.16, greenTwig) * n;
            g = mix(mix(0.07, 0.32, ridge), 0.28, greenTwig) * n;
            bCol = mix(mix(0.055, 0.24, ridge), 0.10, greenTwig) * n;
            glyphId = ridge < 0.38 ? 7 : (ridge < 0.70 ? 1 : 3);
            satinFlag = mix(0.32, 0.68, ridge);
          }

          pushPt(cx + dx * axJ + nx * localR, cy + dy * axJ + ny * localR, cz + dz * axJ + nz * localR,
            nx, ny, nz, r, g, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satinFlag);
        }
      }
    }
  };

  // ===========================================================================
  // 2. SPECIES-SPECIFIC FOLIAGE, FLAT ELDERFLOWER UMBELS, BERRIES, CATKINS & NUTS!
  // ===========================================================================

  // 2A. Elderberry Compound Pinnate Frond (5-to-7 elongated serrated leaflets — 9113.jpg!)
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
    const [fnx, fny, fnz] = normalize3(cloudNx * 0.55 + (rng() - 0.5) * 0.25, Math.max(0.35, cloudNy * 0.55 + 0.52), cloudNz * 0.55 + (rng() - 0.5) * 0.25);

    // Shadowed hub leaf backing for lush non-see-through canopy depth
    const coreT = clamp(Math.pow(lightMix, 1.80) * 0.52, 0, 1);
    pushPt(ox, oy, oz, fnx, fny, fnz,
      mix(0.005, 0.055, coreT), mix(0.020, 0.145, coreT), mix(0.004, 0.030, coreT),
      1, 0, 0.130 * rRange(0.88, 1.12), flex, pSeed, variant);

    // 2 opposite leaflet pairs + 1 long terminal leaflet (5 serrated lance-shaped leaflets = 10 pts)
    for (let pair = 0; pair < 2; pair++) {
      const along = (pair === 0 ? 0.36 : 0.68) * frondLen;
      const droop = -along * along * 0.18;
      const rx = ox + fx * along, ry = oy + fy * along + droop, rz = oz + fz * along;
      const latLen = frondLen * (pair === 0 ? 0.38 : 0.44);
      for (const side of [-1, 1]) {
        const [ldx, ldy, ldz] = normalize3(fx * 0.38 + u[0] * side * 0.92, fy * 0.3 - 0.15, fz * 0.38 + u[2] * side * 0.92);
        for (let m = 0; m < 2; m++) {
          const tm = (m + 0.45) / 2.0;
          const shadeT = clamp(Math.pow(lightMix, 1.58) * (0.60 + 0.40 * tm), 0, 1);
          const lr = mix(0.008, 0.105, shadeT) * (0.86 + hueVar * 0.24);
          const lg = mix(0.030, 0.258, shadeT) * (0.88 + hueVar * 0.22);
          const lb = mix(0.006, 0.044, shadeT) * (0.86 + hueVar * 0.24);
          pushPt(rx + ldx * (tm * latLen), ry + ldy * (tm * latLen), rz + ldz * (tm * latLen),
            fnx, fny, fnz, lr, lg, lb,
            1, m === 1 ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)] : leafGlyphs[Math.floor(rng() * leafGlyphs.length)],
            m === 0 ? 0.112 : 0.086, flex, pSeed, variant);
        }
      }
    }
    // Terminal lance-shaped leaflet at frond tip
    for (let m = 0; m < 2; m++) {
      const along = (0.88 + m * 0.22) * frondLen;
      const shadeT = clamp(Math.pow(lightMix, 1.52) * (0.72 + 0.28 * m), 0, 1);
      pushPt(ox + fx * along, oy + fy * along - along * along * 0.18, oz + fz * along,
        fnx, fny, fnz,
        mix(0.010, 0.115, shadeT) * (0.86 + hueVar * 0.24),
        mix(0.036, 0.275, shadeT) * (0.88 + hueVar * 0.22),
        mix(0.008, 0.048, shadeT) * (0.86 + hueVar * 0.24),
        1, m === 1 ? 14 : 3, m === 0 ? 0.112 : 0.084, flex, pSeed, variant);
    }
  };

  // 2B. Hazel Broad Rounded Pleated Leaves (Corylus avellana — 9110, 9114.jpg!)
  //     (Warm bright-to-mid woodland green blades + signature subtle rosy-bronze flush on young upper tips!)
  const emitHazelLeafSpray = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    sprayRad: number, flex: number, lightMix: number,
    isUpperTip: boolean, pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    const [fnx, fny, fnz] = normalize3(cloudNx * 0.55 + (rng() - 0.5) * 0.25, Math.max(0.32, cloudNy * 0.55 + 0.52), cloudNz * 0.55 + (rng() - 0.5) * 0.25);
    const { u, v } = tangentFrame(fnx, fny, fnz);
    const rot = rng() * Math.PI * 2;

    // Shadowed core leaf backing
    const coreT = clamp(Math.pow(lightMix, 1.82) * 0.50, 0, 1);
    pushPt(ox, oy, oz, fnx, fny, fnz,
      mix(0.006, 0.068, coreT), mix(0.024, 0.165, coreT), mix(0.005, 0.032, coreT),
      2, 0, 0.136 * rRange(0.90, 1.14), flex, pSeed, variant);

    // 4 broad rounded overlapping heart-shaped Hazel leaves radiating around the twig!
    for (let l = 0; l < 4; l++) {
      const ang = rot + l * 1.5708 + (rng() - 0.5) * 0.35;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ldx = u[0] * ca + v[0] * sa;
      const ldy = u[1] * ca + v[1] * sa;
      const ldz = u[2] * ca + v[2] * sa;
      const isRosyTip = isUpperTip && l === 0 && rng() < 0.35;

      for (let m = 0; m < 2; m++) {
        const tm = (m + 0.45) / 2.0;
        const px = ox + ldx * (tm * sprayRad);
        const py = oy + ldy * (tm * sprayRad) - tm * tm * 0.05;
        const pz = oz + ldz * (tm * sprayRad);

        // Fresh luminous woodland Hazel green (slightly brighter & warmer yellow-green than Elderberry — 9110, 9114.jpg!)
        const shadeT = clamp(Math.pow(lightMix, 1.55) * (0.60 + 0.40 * tm), 0, 1);
        let lr = mix(0.012, 0.145, shadeT) * (0.86 + hueVar * 0.24);
        let lg = mix(0.038, 0.315, shadeT) * (0.88 + hueVar * 0.22);
        let lb = mix(0.008, 0.056, shadeT) * (0.86 + hueVar * 0.24);
        if (isRosyTip) {
          // Authentic subtle rosy-copper young Hazel flush at top tips (9110.jpg!)
          lr = mix(lr, 0.26, 0.42);
          lg = mix(lg, 0.20, 0.35);
          lb = mix(lb, 0.12, 0.35);
        }

        pushPt(px, py, pz, fnx, fny, fnz, lr, lg, lb,
          2, m === 1 ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)] : leafGlyphs[Math.floor(rng() * leafGlyphs.length)],
          m === 0 ? 0.128 : 0.098, flex, pSeed, variant);
      }
    }
  };

  // 2C. SIGNATURE FLAT HORIZONTAL CREAMY-WHITE ELDERFLOWER UMBEL PLATE (9107, 9109, 9111.jpg!)
  //     Sculpted as a TRUE FLAT HORIZONTAL SAUCER (wide in X/Z, very thin in Y!) sitting proudly atop green spokes!
  const emitElderflowerUmbelPlate = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    plateRad: number, flex: number, lightMix: number, pSeed: number
  ) => {
    // Push umbel slightly outside and ABOVE the dark green leaves so horizontal plates float crisply like 9111.jpg!
    const ux0 = ox + outNx * 0.10;
    const uy0 = oy + 0.10 + Math.max(0.0, outNy * 0.08);
    const uz0 = oz + outNz * 0.10;

    // 4 short branching green umbel spoke pedicels lifting the flat plate cleanly off the shoot!
    for (let sp = 0; sp < 4; sp++) {
      const a = sp * 1.5708 + rng() * 0.4;
      const mx = mix(ox, ux0 + Math.cos(a) * plateRad * 0.55, 0.55);
      const my = mix(oy, uy0 - 0.015, 0.55);
      const mz = mix(oz, uz0 + Math.sin(a) * plateRad * 0.55, 0.55);
      pushPt(mx, my, mz, 0, 0.8, 0.2, 0.12, 0.32, 0.06, 3, 7, 0.024, flex, pSeed, 0.4);
    }

    // 18-point FLAT HORIZONTAL lacy saucer disc (tiny star-like creamy-white florets with subtle warm pollen center!)
    const nFlorets = 18;
    const glyphPool = [8, 9, 14, 15, 4];
    for (let k = 0; k < nFlorets; k++) {
      const rf = Math.sqrt((k + 0.5) / nFlorets);
      const ang = k * 2.39996323 + rng() * 0.22;
      const dist = rf * plateRad;
      // Very flat saucer profile: gentle 1.8cm crown dome over 20-28cm width -> unmistakable Elderberry plate!
      const saucerY = (1.0 - rf * rf) * 0.022 + (rng() - 0.5) * 0.014;
      const px = ux0 + Math.cos(ang) * dist;
      const py = uy0 + saucerY;
      const pz = uz0 + Math.sin(ang) * dist;

      const shade = mix(0.76, 1.04, clamp(lightMix * 0.65 + (1.0 - rf * 0.25) * 0.38, 0, 1));
      const isWarmPollen = (k % 4 === 0);
      // Warm ivory / pale lemon-cream elderflower hue (9107, 9109, 9111.jpg!)
      const r = (isWarmPollen ? 0.96 : 0.98) * shade;
      const g = (isWarmPollen ? 0.94 : 0.96) * shade;
      const b = (isWarmPollen ? 0.72 : 0.84) * shade;
      const [fnx, fny, fnz] = normalize3(Math.cos(ang) * rf * 0.22, 0.96, Math.sin(ang) * rf * 0.22);
      pushPt(px, py, pz, fnx, fny, fnz, r, g, b,
        3, glyphPool[k % glyphPool.length],
        rf < 0.72 ? rRange(0.064, 0.084) : rRange(0.052, 0.068), flex, pSeed, rng());
    }
  };

  // 2D. SIGNATURE DROOPING ELDERBERRY FRUIT CLUSTER ON WINE-CRIMSON STALKS (9115.jpg!)
  const emitElderberryFruitCluster = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    clusterRad: number, flex: number, pSeed: number
  ) => {
    // Heavy berry umbels droop DOWNWARD below the shoot on bright crimson-magenta branched pedicels (9115.jpg!)
    const bx0 = ox + outNx * 0.11;
    const by0 = oy - 0.06;
    const bz0 = oz + outNz * 0.11;

    // 5 bright wine-crimson branched berry stalks arcing downward from the twig!
    for (let st = 0; st < 5; st++) {
      const a = st * 1.2566 + rng() * 0.35;
      const ex = bx0 + Math.cos(a) * clusterRad * 0.72;
      const ey = by0 - 0.10 - (st % 2) * 0.03;
      const ez = bz0 + Math.sin(a) * clusterRad * 0.72;
      for (let m = 1; m <= 2; m++) {
        const tm = m / 2;
        pushPt(mix(ox, ex, tm), mix(oy, ey, tm), mix(oz, ez, tm),
          Math.cos(a) * 0.3, 0.8, Math.sin(a) * 0.3,
          0.56, 0.07, 0.15, 5, 7, 0.022, flex, pSeed, 0.15); // variant < 0.35 marks crimson stalk!
      }
    }

    // 14 tiny glossy jet-black / deep purple elderberries hanging in a heavy downturned umbrella!
    for (let k = 0; k < 14; k++) {
      const rf = Math.sqrt((k + 0.5) / 14);
      const a = k * 2.39996 + rng() * 0.25;
      const dist = rf * clusterRad;
      const px = bx0 + Math.cos(a) * dist;
      const py = by0 - 0.09 - (1.0 - rf * rf) * 0.055 + (rng() - 0.5) * 0.025;
      const pz = bz0 + Math.sin(a) * dist;
      const [bnx, bny, bnz] = normalize3(Math.cos(a) * 0.45, 0.65, Math.sin(a) * 0.45);
      // Glossy deep purple-black elderberry (variant >= 0.5 marks glossy berry drupe!)
      pushPt(px, py, pz, bnx, bny, bnz, 0.042, 0.025, 0.072,
        5, 0, rRange(0.034, 0.044), clamp(flex + 0.08, 0.12, 0.95), pSeed, 0.88);
    }
  };

  // 2E. SIGNATURE PENDULOUS GOLDEN-YELLOW HAZEL CATKINS ("LAMB'S TAILS") — Late Winter / Early Spring!
  const emitHazelCatkins = (ox: number, oy: number, oz: number, flex: number) => {
    const pSeed = rng();
    const nTails = rng() < 0.60 ? 3 : 2;
    for (let c = 0; c < nTails; c++) {
      const a = c * 2.1 + rng() * 0.6;
      const cx0 = ox + Math.cos(a) * 0.04;
      const cz0 = oz + Math.sin(a) * 0.04;
      const tailLen = rRange(0.14, 0.22);
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const swayX = Math.sin(t * 2.2 + c) * 0.014;
        pushPt(cx0 + swayX, oy - 0.02 - t * tailLen, cz0,
          Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5,
          mix(0.76, 0.94, t), mix(0.74, 0.86, t), mix(0.18, 0.26, t),
          4, 4, mix(0.030, 0.036, Math.sin(t * Math.PI)), clamp(flex + 0.14, 0.16, 0.96), pSeed, 0.82);
      }
    }
  };

  // 2F. Clustered Green-Husked Hazelnuts (Corylus avellana — Late Summer / Autumn!)
  const emitHazelnutCluster = (ox: number, oy: number, oz: number, flex: number) => {
    const pSeed = rng();
    const nNuts = rng() < 0.55 ? 3 : 2;
    for (let n = 0; n < nNuts; n++) {
      const a = n * 2.1 + rng() * 0.5;
      const nx0 = ox + Math.cos(a) * 0.048;
      const ny0 = oy - 0.035;
      const nz0 = oz + Math.sin(a) * 0.048;
      // Frilled pale-lime leafy involucre husk + warm chestnut nut center!
      pushPt(nx0, ny0 + 0.012, nz0, Math.cos(a) * 0.4, 0.8, Math.sin(a) * 0.4,
        0.34, 0.52, 0.14, 6, 3, 0.044, flex, pSeed, 0.30);
      pushPt(nx0 + Math.cos(a) * 0.015, ny0 - 0.015, nz0 + Math.sin(a) * 0.015,
        Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5,
        0.54, 0.34, 0.14, 6, 0, 0.042, flex, pSeed, 0.86);
    }
  };

  // ===========================================================================
  // 3. MOSSY ANCIENT COPPICE STOOL & WOODLAND SWORD FERNS (9108, 9112.jpg!)
  // ===========================================================================
  const emitAncientCoppiceStool = (cx: number, cz: number, rad: number, height: number) => {
    const nPts = Math.round(5200 * dens);
    for (let i = 0; i < nPts; i++) {
      const ang = rng() * Math.PI * 2;
      const yf = rng();
      // Carve a natural dark sheltered root hollow pocket on the front face (9112.jpg!)
      let da = Math.abs(ang - 0.32);
      while (da > Math.PI) da = Math.abs(da - Math.PI * 2);
      const inHollow = (yf < 0.56 && da < 0.42 * Math.sqrt(Math.max(0, 1.0 - (yf / 0.56) * (yf / 0.56))));

      const n3 = fbm3(cx + Math.cos(ang) * 1.8, yf * 2.2, cz + Math.sin(ang) * 1.8);
      const flute = Math.pow(0.5 + 0.5 * Math.cos(ang * 7.0 + n3 * 2.5), 1.5);
      const rBase = rad * mix(1.18, 0.72, Math.pow(yf, 0.75)) * (0.80 + 0.32 * flute + 0.16 * n3);
      const rCur = inHollow ? rBase * 0.46 : rBase;
      const lx = cx + Math.cos(ang) * rCur;
      const ly = yf * height * (0.85 + 0.30 * n3);
      const lz = cz + Math.sin(ang) * rCur;
      const [nx, ny, nz] = normalize3(Math.cos(ang) * (inHollow ? -0.6 : 1.0), mix(0.25, 0.85, yf), Math.sin(ang) * (inHollow ? -0.6 : 1.0));
      const n = 0.84 + rng() * 0.22;

      if (inHollow) {
        // Deep dark shadowed root hollow inside the ancient coppice stool
        pushPt(lx, ly, lz, nx, ny, nz, 0.05 * n, 0.035 * n, 0.02 * n, 0, 7, 0.068, 0, rng(), 0.40);
      } else {
        const isMoss = (n3 > 0.42 && (yf > 0.45 || Math.sin(ang * 2.0) > -0.2));
        if (isMoss) {
          pushPt(lx, ly + 0.015, lz, nx, Math.max(0.4, ny), nz,
            mix(0.04, 0.16, n3) * n, mix(0.18, 0.40, n3) * n, 0.025 * n,
            2, 3, 0.062, 0, rng(), 0.92);
        } else {
          pushPt(lx, ly, lz, nx, ny, nz,
            mix(0.09, 0.28, n3) * n, mix(0.07, 0.22, n3) * n, mix(0.045, 0.15, n3) * n,
            0, n3 < 0.45 ? 7 : 3, 0.062, 0, rng(), mix(0.35, 0.66, n3));
        }
      }
    }
    // Rounded mossy top cap closing the stool cleanly
    for (let ir = 0; ir <= 12; ir++) {
      const rf = ir / 12;
      const rr = rf * rad * 0.84;
      const nArc = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.055));
      for (let j = 0; j < nArc; j++) {
        const a = (j / nArc) * Math.PI * 2 + ir * 0.4;
        const wx = cx + Math.cos(a) * rr, wz = cz + Math.sin(a) * rr;
        const wy = height * (0.86 + (1.0 - rf * rf) * 0.16);
        const isMoss = fbm3(wx * 1.5, wy, wz * 1.5) > 0.36;
        pushPt(wx, wy, wz, 0, 1, 0,
          isMoss ? 0.08 : 0.16, isMoss ? 0.30 : 0.12, isMoss ? 0.03 : 0.06,
          isMoss ? 2 : 0, 3, 0.070, 0, rng(), 0.72);
      }
    }
  };

  // Delicate woodland base grass & fern fringe grounding every bush cleanly (ALL kind=1/2 slender cutouts!)
  const emitWoodlandVerge = (cx: number, cz: number, radX: number, radZ: number, count: number) => {
    const nTufts = Math.round(count * dens);
    for (let i = 0; i < nTufts; i++) {
      const a = rng() * Math.PI * 2;
      const rf = rRange(0.55, 1.15);
      const wx = cx + Math.cos(a) * radX * rf;
      const wz = cz + Math.sin(a) * radZ * rf;
      const h = rRange(0.24, 0.56);
      const leanX = rRange(-0.14, 0.14), leanZ = rRange(-0.14, 0.14);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sh = mix(0.52, 1.12, t);
        pushPt(wx + leanX * t * t, t * h, wz + leanZ * t * t, 0, 0.92, 0.22,
          0.035 * sh, 0.23 * sh, 0.032 * sh, 1, 7, 0.026, t * 0.45, rng(), 0.90);
      }
    }
  };

  // ===========================================================================
  // 4. SPECIES ARCHITECTURE BUILDERS:
  //    A. Arching Corky-Stemmed Elderberry Bush (9107, 9109, 9111.jpg)
  //    B. Iconic V-Shaped Multi-Stemmed Hazel Coppice Fountain (9108, 9112, 9114.jpg)
  // ===========================================================================
  const buildElderberryBush = (ox: number, oz: number, rad: number, height: number, mainStems: number) => {
    const clumpCy = height * 0.50;
    const clumpRy = height * 0.55;

    const growElderLimb = (
      sx: number, sy: number, sz: number,
      dx: number, dy: number, dz: number,
      length: number, radius: number,
      order: number, flexStart: number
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
        // Elderberry stems are slightly crooked/gnarled and arch outward into a broad leafy dome (9107.jpg!)
        cdx += (rng() - 0.5) * 0.22;
        cdz += (rng() - 0.5) * 0.22;
        cdy += (order === 0 ? (t > 0.5 ? -0.18 : 0.04) : -0.16) + (rng() - 0.5) * 0.16;
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.45, 0.88), cdz);

        cx += cdx * segLen;
        cy = Math.max(0.22, cy + cdy * segLen);
        cz += cdz * segLen;
        vDist += segLen;

        const rCur = Math.max(order === 2 ? 0.008 : 0.015, radius * Math.pow(1.0 - t * 0.68, 1.25));
        const fCur = mix(flexStart, flexEnd, t);
        nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist });

        // Opposite paired branching (signature Sambucus opposite phyllotaxis!)
        if (order < 2 && s >= 2) {
          for (const side of [-1, 1]) {
            if (order === 1 && s === 2 && rng() < 0.35) continue;
            const sideAng = side * rRange(0.58, 0.98);
            const ca = Math.cos(sideAng), sa = Math.sin(sideAng);
            const [udx, udy, udz] = normalize3(
              cdx * ca - cdz * sa,
              clamp(cdy * 0.55 + rRange(-0.12, 0.36), -0.30, 0.82),
              cdx * sa + cdz * ca
            );
            growElderLimb(cx, cy, cz, udx, udy, udz,
              length * rRange(0.46, 0.66),
              Math.max(0.010, rCur * rRange(0.52, 0.68)),
              order + 1, fCur);
          }
        }

        if ((order === 2 && s >= 1) || (order === 1 && s >= 2)) {
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, rad), (cy - clumpCy) / Math.max(0.5, clumpRy), (cz - oz) / Math.max(0.6, rad));
          anchors.push({
            x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur,
            isHazel: false,
            isOuter: dNorm > 0.56 || s === segs,
            isUpper: cy > height * 0.34,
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
      const isCentral = i % 3 === 0;
      const pitch = isCentral ? rRange(0.82, 1.24) : rRange(0.40, 0.78);
      const rootR = rRange(0.06, 0.34);
      const sx = ox + Math.cos(az) * rootR;
      const sz = oz + Math.sin(az) * rootR;
      const [dx, dy, dz] = normalize3(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch));
      growElderLimb(sx, -0.05, sz, dx, dy, dz,
        (isCentral ? height * rRange(0.84, 1.04) : rad * rRange(0.76, 0.96)),
        rRange(0.048, 0.082), 0, 0.02);
    }
    emitWoodlandVerge(ox, oz, rad * 1.08, rad * 1.08, 48);
  };

  // Iconic V-Shaped Multi-Stemmed Hazel Coppice Fountain (9108, 9112, 9114.jpg!)
  const buildHazelCoppice = (
    ox: number, oz: number,
    rad: number, height: number,
    poleCount: number,
    ancientStool: boolean
  ) => {
    const stoolH = ancientStool ? 0.88 : 0.24;
    const stoolR = ancientStool ? 0.92 : 0.38;
    if (ancientStool) {
      emitAncientCoppiceStool(ox, oz, stoolR, stoolH);
    }

    const clumpCy = height * 0.62;
    const clumpRy = height * 0.45;

    const growHazelPole = (
      sx: number, sy: number, sz: number,
      dx: number, dy: number, dz: number,
      length: number, radius: number,
      order: number, flexStart: number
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
        // Hazel poles grow remarkably STRAIGHT & slender in their lower half (9108, 9112.jpg!),
        // then fan gracefully outward in the upper crown!
        const wiggle = order === 0 ? 0.07 : 0.18;
        cdx += (rng() - 0.5) * wiggle;
        cdz += (rng() - 0.5) * wiggle;
        if (order === 0) {
          // Gentle outward arch in upper 45% of pole
          if (t > 0.52) {
            const outX = cx - ox, outZ = cz - oz;
            const ol = Math.hypot(outX, outZ) || 1;
            cdx += (outX / ol) * 0.09;
            cdz += (outZ / ol) * 0.09;
            cdy -= 0.06;
          }
        } else {
          cdy += (order === 1 ? -0.10 : -0.16) + (rng() - 0.5) * 0.16;
        }
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.35, 0.96), cdz);

        cx += cdx * segLen;
        cy = Math.max(0.24, cy + cdy * segLen);
        cz += cdz * segLen;
        vDist += segLen;

        const rCur = Math.max(order === 2 ? 0.007 : 0.013, radius * Math.pow(1.0 - t * 0.66, 1.18));
        const fCur = mix(flexStart, flexEnd, t);
        nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist });

        // Keep lower 38% of coppice poles cleanly visible (signature V-shaped multi-stem trunk vase — 9108, 9114.jpg!)
        if (order === 0 && s >= 3) {
          const nForks = s === segs ? 3 : (rng() < 0.72 ? 2 : 1);
          for (let f = 0; f < nForks; f++) {
            const outAng = Math.atan2(cz - oz, cx - ox) + (f - (nForks - 1) * 0.5) * 1.05 + rRange(-0.4, 0.4);
            const pitch = rRange(0.18, 0.65);
            const [udx, udy, udz] = normalize3(Math.cos(outAng) * Math.cos(pitch), Math.sin(pitch), Math.sin(outAng) * Math.cos(pitch));
            growHazelPole(cx, cy, cz, udx, udy, udz,
              length * mix(0.46, 0.28, t) * rRange(0.82, 1.18),
              Math.max(0.012, rCur * rRange(0.48, 0.64)),
              1, fCur);
          }
        } else if (order === 1 && s >= 2) {
          for (const side of [-1, 1]) {
            if (s === 2 && rng() < 0.45) continue;
            const sideAng = side * rRange(0.55, 0.95);
            const ca = Math.cos(sideAng), sa = Math.sin(sideAng);
            const [udx, udy, udz] = normalize3(cdx * ca - cdz * sa, clamp(cdy * 0.5 + rRange(-0.15, 0.28), -0.3, 0.75), cdx * sa + cdz * ca);
            growHazelPole(cx, cy, cz, udx, udy, udz,
              length * rRange(0.42, 0.62),
              Math.max(0.008, rCur * 0.52),
              2, fCur);
          }
        }

        if ((order === 2 && s >= 1) || (order === 1 && s >= 2)) {
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, rad), (cy - clumpCy) / Math.max(0.5, clumpRy), (cz - oz) / Math.max(0.6, rad));
          anchors.push({
            x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur,
            isHazel: true,
            isOuter: dNorm > 0.50 || s === segs,
            isUpper: cy > height * 0.64,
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
      const az = azBase + f * Math.PI * 2 + rRange(-0.22, 0.22);
      const ringR = ancientStool ? rRange(0.18, stoolR * 0.82) : rRange(0.04, 0.24);
      const sx = ox + Math.cos(az) * ringR;
      const sz = oz + Math.sin(az) * ringR;
      const sy = ancientStool ? stoolH * rRange(0.55, 0.95) : -0.05;

      // Iconic V-fountain fan angle: inner poles near-vertical (74-86°), outer poles diverging cleanly at 56-72° (9108, 9114.jpg!)
      const isOuterPole = (i % 2 === 0);
      const pitch = ancientStool
        ? (isOuterPole ? rRange(1.06, 1.34) : rRange(1.32, 1.50))
        : (isOuterPole ? rRange(0.96, 1.24) : rRange(1.22, 1.46));
      const [dx, dy, dz] = normalize3(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch));
      const poleLen = height * (isOuterPole ? rRange(0.78, 0.96) : rRange(0.88, 1.08));
      const poleRad = ancientStool ? rRange(0.028, 0.054) : rRange(0.036, 0.064);
      growHazelPole(sx, sy, sz, dx, dy, dz, poleLen, poleRad, 0, 0.02);
    }
    emitWoodlandVerge(ox, oz, stoolR + 1.4, stoolR + 1.4, ancientStool ? 56 : 42);
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT STRUCTURAL FORMS (+ ALL 4 GLADE!)
  // ===========================================================================
  let centerX = 0, centerY = 1.65, centerZ = 0, radius = 3.4;
  let umbelTarget: [number, number, number] = [0.65, 1.85, 1.05];
  let stemTarget: [number, number, number] = [0.0, 0.85, 0.45];

  if (view === 'elderberry') {
    buildElderberryBush(0, 0, 1.95, 3.05, 11);
    centerX = 0; centerY = 1.55; centerZ = 0; radius = 3.25;
    umbelTarget = [0.75, 1.85, 1.08];
    stemTarget = [0.15, 0.72, 0.62];
  } else if (view === 'hazel') {
    buildHazelCoppice(0, 0, 2.35, 3.85, 15, false);
    centerX = 0; centerY = 1.95; centerZ = 0; radius = 3.85;
    umbelTarget = [0.95, 2.25, 1.15];
    stemTarget = [0.0, 0.92, 0.42];
  } else if (view === 'stool') {
    buildHazelCoppice(0, 0, 2.45, 4.15, 21, true);
    centerX = 0; centerY = 1.85; centerZ = 0; radius = 4.05;
    umbelTarget = [0.95, 2.35, 1.18];
    stemTarget = [0.08, 0.68, 0.85];
  } else if (view === 'understory') {
    // Natural Oak/Birch understory cluster: flowering Elderberry nestled beside a multi-stemmed Hazel coppice!
    buildElderberryBush(-1.65, 0.45, 1.78, 2.85, 9);
    buildHazelCoppice(1.75, -0.35, 2.15, 3.65, 13, false);
    centerX = 0.05; centerY = 1.72; centerZ = 0.05; radius = 4.65;
    umbelTarget = [-0.95, 1.75, 1.45];
    stemTarget = [1.75, 0.85, 0.10];
  } else {
    // Cleanly separated All 4 Glade
    buildElderberryBush(-4.45, 2.55, 1.82, 2.95, 9);
    buildHazelCoppice(4.45, 2.55, 2.15, 3.65, 13, false);
    buildHazelCoppice(-4.35, -3.25, 2.25, 3.95, 17, true);
    buildElderberryBush(3.35, -3.15, 1.65, 2.65, 8);
    buildHazelCoppice(5.55, -3.55, 1.85, 3.25, 11, false);
    centerX = 0.25; centerY = 1.75; centerZ = -0.35; radius = 8.4;
    umbelTarget = [-3.65, 1.85, 3.55];
    stemTarget = [-4.30, 0.72, -2.40];
  }

  // ===========================================================================
  // 6. POPULATE PINNATE ELDERBERRY LEAVES, FLAT WHITE UMBELS, ELDERBERRIES,
  //    BROAD HAZEL LEAVES, PENDULOUS GOLDEN CATKINS & CLUSTERED HAZELNUTS!
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetLeafPts = view === 'all' ? 240000 : (view === 'understory' ? 165000 : 128000);
  const spraysPerAnchor = clamp(Math.round(targetLeafPts / (aCount * 9.5)), 2, 8);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];

    for (let f = 0; f < spraysPerAnchor; f++) {
      const ang = f * golden + rng() * 0.65;
      const distR = rRange(0.04, 0.36);
      const liftY = (rng() - 0.40) * 0.30;
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.22, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.38,
        (oz - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.clumpCx) / Math.max(0.6, sh.clumpRx),
                   (oy - sh.clumpCy) / Math.max(0.6, sh.clumpRy),
                   (oz - sh.clumpCz) / Math.max(0.6, sh.clumpRz)),
        0, 1.0
      );
      const heightShade = clamp(oy / 3.2, 0, 1);
      const lightMix = clamp(0.12 + 0.46 * crownDist + 0.42 * heightShade, 0.08, 0.98);
      const pSeed = clamp(lightMix * 0.45 + rng() * 0.55, 0, 1);

      if (sh.isHazel) {
        emitHazelLeafSpray(ox, oy, oz, cNx, cNy, cNz, rRange(0.22, 0.34), sh.flex, lightMix, sh.isUpper, pSeed, rng());
      } else {
        emitElderberryPinnateLeaf(ox, oy, oz, sh.dx, sh.dy, sh.dz, cNx, cNy, cNz, rRange(0.26, 0.40), sh.flex, lightMix, pSeed, rng());
      }
    }

    // Species-Specific Reproductive Organs!
    if (sh.isOuter) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (sh.y - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.45,
        (sh.z - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      if (!sh.isHazel) {
        // Elderberry: Flat horizontal creamy-white flower umbel plates in June -> heavy drooping purple-black berry clusters on crimson stalks in Late Summer!
        if (sh.isUpper && rng() < 0.42) {
          const pSeed = rng();
          const umbelRad = rRange(0.14, 0.22);
          emitElderflowerUmbelPlate(sh.x, sh.y, sh.z, cNx, cNy, cNz, umbelRad, sh.flex, 0.84, pSeed);
          emitElderberryFruitCluster(sh.x, sh.y, sh.z, cNx, cNy, cNz, umbelRad * 0.78, sh.flex, pSeed);
        }
      } else {
        // Hazel: Pendulous golden-yellow catkins ("lamb's tails") in Late Winter/Early Spring + green-husked hazelnut clusters in Autumn!
        if (rng() < 0.38) emitHazelCatkins(sh.x, sh.y, sh.z, sh.flex);
        if (rng() < 0.26) emitHazelnutCluster(sh.x, sh.y, sh.z, sh.flex);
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
  float contactAo = 1.0 - (1.0 - smoothstep(1.0, 6.2, r)) * 0.38;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.94 * dapple);
  float edgeFade = smoothstep(18.0, 31.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Dual-Species Elderberry & Hazel Understory Shader ---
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
  vSatin = (kind < 0.5 || kind > 4.5) ? clamp(variant, 0.40, 0.88) : 0.52;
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
      // Husk dries pale straw while nut turns rich warm chestnut
      vec3 ripeCol = (variant > 0.5) ? vec3(0.56, 0.30, 0.10) : vec3(0.54, 0.48, 0.24);
      albedo = mix(aColor, ripeCol, ripe);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Drooping Elderberry Fruit Clusters on Bright Wine-Crimson Stalks (0.44..0.88 — 9115.jpg!)
      float grow = smoothstep(0.43 + pSeed * 0.05, 0.52 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.90 + pSeed * 0.06, uSeason);
      sizeScale = grow * drop;
      float ripen = smoothstep(0.48 + pSeed * 0.05, 0.62 + pSeed * 0.05, uSeason);
      if (variant > 0.45) {
        // Berry drupes: green -> reddish-purple -> glossy jet-black elderberries!
        vec3 unripe = vec3(0.24, 0.42, 0.12);
        vec3 redMid = vec3(0.42, 0.06, 0.14);
        albedo = mix(unripe, redMid, smoothstep(0.0, 0.45, ripen));
        albedo = mix(albedo, aColor, smoothstep(0.40, 1.0, ripen));
      } else {
        // Stalk pedicels flush from green to bright wine-crimson/magenta!
        albedo = mix(vec3(0.18, 0.36, 0.08), aColor, ripen);
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Pendulous Golden-Yellow Hazel Catkins ("Lamb's Tails" — Late Winter / Early Spring 0.92..0.17!)
      float winAppear = smoothstep(0.91 + pSeed * 0.03, 0.96 + pSeed * 0.02, uSeason);
      float sprHold   = 1.0 - smoothstep(0.12 + pSeed * 0.03, 0.18 + pSeed * 0.03, uSeason);
      sizeScale = clamp(winAppear + sprHold, 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Flat Horizontal Creamy-White Elderflower Umbel Plates (peak June Bloom 0.20..0.44 — 9107, 9109, 9111.jpg!)
      float bloom = smoothstep(0.18 + pSeed * 0.04, 0.25 + pSeed * 0.04, uSeason);
      float fade  = 1.0 - smoothstep(0.40 + pSeed * 0.06, 0.48 + pSeed * 0.06, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Hazel Broad Rounded Leaves (flush AFTER catkins ~0.12..0.21 -> luminous butter-yellow Autumn!)
      float flush = smoothstep(0.11 + pSeed * 0.04, 0.20 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.77 + pSeed * 0.07, 0.89 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngSpring = smoothstep(0.11, 0.19, uSeason) * (1.0 - smoothstep(0.25, 0.36, uSeason));
      float autGold = smoothstep(0.56 + pSeed * 0.06, 0.72 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.18, 0.44, 0.08), youngSpring * 0.38);
      vec3 butterGold = mix(vec3(0.84, 0.68, 0.08), vec3(0.68, 0.44, 0.05), variant);
      albedo = mix(albedo, butterGold, autGold * 0.90);
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else {
      // kind=1: Elderberry Pinnate Compound Leaves (early flush ~0.07..0.15 -> warm olive-yellow Autumn!)
      float flush = smoothstep(0.07 + pSeed * 0.04, 0.15 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.75 + pSeed * 0.07, 0.87 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngSpring = smoothstep(0.07, 0.15, uSeason) * (1.0 - smoothstep(0.22, 0.34, uSeason));
      float autYellow = smoothstep(0.58 + pSeed * 0.06, 0.74 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.13, 0.38, 0.06), youngSpring * 0.36);
      vec3 elderAut = mix(vec3(0.62, 0.54, 0.10), vec3(0.46, 0.36, 0.08), variant);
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

  // --- 3. SOFT FILTERED WOODLAND LIGHT + GLOSSY ELDERBERRY SPECULAR GLINTS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 2.5) ? 1.0 : 0.0;
  float isUmbel = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isBerry = (kind > 4.5 && kind < 5.5 && variant > 0.45) ? 1.0 : 0.0;

  float sss = (isLeaf + isUmbel) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.20 + 0.22 * flex) + (1.0 - ndl) * 0.14) * max(L.y + 0.22, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 24.0) * 1.15 * (1.0 - snowCoat);

  vec3 leafHemi  = mix(vec3(0.012, 0.032, 0.010), uSkyCol * 0.36 + vec3(0.04, 0.07, 0.02), N.y * 0.5 + 0.5) * 0.40;
  vec3 umbelHemi = mix(vec3(0.22, 0.22, 0.20), uSkyCol * 0.56 + vec3(0.26, 0.25, 0.22), N.y * 0.5 + 0.5) * 0.66;
  vec3 barkHemi  = mix(vec3(0.06, 0.055, 0.045), uSkyCol * 0.40 + vec3(0.09, 0.08, 0.07), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mix(leafHemi, umbelHemi, isUmbel), barkHemi, (kind < 0.5 || kind > 4.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.24, isLeaf + isUmbel);
  vec3 sssTint = mix(vec3(0.28, 0.54, 0.12), vec3(0.62, 0.60, 0.46), isUmbel);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.95, 0.96, 1.0) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.32);
  float maxPx = (kind < 0.5 || kind > 4.5) ? 30.0 : 26.0;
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
      // Solid satin-aware opaque cells on corky Elderberry bark, bronze Hazel stems, glossy elderberries & hazelnuts!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.84, vSatin);
      float fgMult = mix(1.22, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 2.5 && vKind < 3.5) {
      // Flat lacy creamy-white elderflower floret: luminous ivory backing + crisp starry ASCII petal highlights!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.34 && ink < 0.34) discard;
      vec3 bgPetal = vColor * 0.80;
      vec3 fgPetal = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind > 3.5) {
      // Golden-yellow Hazel catkin scales
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.72, min(vColor * 1.15, vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Lush Elderberry & Hazel leaves: opaque center + crisp serrated ASCII cutout rim!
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
  private orbitDist = 8.8;
  private orbitTarget: [number, number, number] = [0.05, 1.72, 0.05];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: ElderHazelLabState = {
    seed: 20261207,
    view: 'understory', // Default shows Elderberry (flat creamy-white umbels) right next to multi-stemmed Hazel Coppice!
    seasonPhase: 0.32,  // Peak June Elderflower Bloom + lush Hazel foliage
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
      this.orbitPitch = 0.22;
      this.orbitDist = 2.15;
    } else if (preset === 'stems') {
      this.orbitTarget = [...this.cloud.stemTarget];
      this.orbitYaw = 0.22;
      this.orbitPitch = 0.06;
      this.orbitDist = 2.45;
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
