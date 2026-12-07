// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #2:
// Wild Bramble / Blackberry Thickets (Rubus fruticosus)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on canes, prickles, leaves, blossoms, berries, fallen log, or hill-bank earth:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on arching reddish-purple/olive-green thorny
//     canes, recurved prickles, mossy log wood, hill soil & glossy multi-drupelet blackberries; soft
//     rounded petal backing on pale blush-white 5-petal bramble blossoms; and opaque-core / crisp-ASCII-rim
//     cells on palmate serrated bramble foliage with pale felted undersides.
//   - Authentic Wild Bramble (Rubus fruticosus) Ecology & Phenology:
//       * Arching Parabolic & Tip-Rooting Canes: Long whipping primocanes arching up and plunging back
//         to ground level to tip-root, intertwined with weathered dead-brown old floricanes inside the core.
//       * Simultaneous Summer Fruit & Blossom Cycle:
//           - Spring (0.08..0.24): Fresh vibrant serrated 3-5 leaflet palmate foliage & young arching shoots.
//           - Blossom & Early Fruit (0.24..0.52): Terminal panicles of pale blush-pink buds & crinkled
//             5-petal white/pale-rose blossoms bursting right alongside early green/red berries!
//           - Peak Blackberry Harvest (0.50..0.82): Signature multi-stage fruiting panicles carrying
//             unripe pale-green, bright ruby-crimson, and glossy jet-black drupelet blackberries together!
//           - Autumn / Semi-Evergreen Winter (0.70..0.06): Foliage blazes deep wine-crimson, burgundy &
//             russet-bronze, with tattered dark purple-olive leaves persisting into mild Winter & catching snow.
//   - 4 Radically Distinct Structural & Ecological Forms (+ All 4 Meadow Showcase):
//       1. Bramble Mound: Sprawling layered dome of crisscrossing arching canes & tip-rooting runners.
//       2. Log-Draper: Wild blackberry canes scrambling tightly over & draping a decaying mossy fallen log.
//       3. Hill Shoulder: Cascading bramble thicket gripping a solid mossy earthen hill-bank shoulder.
//       4. Verge Tangle: Elongated footpath-edge blackberry bramble hedge with grassy verge & hanging fruit.

export type BrambleView = 'all' | 'mound' | 'log' | 'shoulder' | 'verge';
export type BrambleWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type BrambleTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type BrambleCamPreset = 'hero' | 'berries' | 'canes' | 'top';
export type BrambleAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BrambleLabState {
  seed: number;
  view: BrambleView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: BrambleWeather;
  timePreset: BrambleTimePreset;
  camPreset: BrambleCamPreset;
  asciiMode: BrambleAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  caneCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = arching thorny canes / dead brown canes / prickles / mossy log / bank soil & rocks
//                          1 = palmate serrated bramble leaves (semi-evergreen, wine-crimson/burgundy in Autumn!)
//                          2 = pale blush-white 5-petal blackberry blossoms & pink buds (late Spring / Summer)
//                          3 = unripe green & ruby-crimson ripening blackberries (Summer -> early Autumn)
//                          4 = glossy jet-black multi-drupelet ripe blackberries (mid-Summer -> late Autumn)
//                          5 = velvet moss blanket on log & hill shoulder
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BRAMBLE_ASCII_STRIDE = 15;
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

export interface GeneratedBrambleCloud {
  data: Float32Array;
  pointCount: number;
  caneCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  berryTarget: [number, number, number];
  caneTarget: [number, number, number];
}

export function generateWildBramble(seed: number, view: BrambleView): GeneratedBrambleCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let caneCount = 0;

  // Smart mobile-friendly density scaling (solo ~155k-230k pts; All 4 ~440k pts)
  const dens = view === 'all' ? 0.42 : (view === 'verge' ? 0.78 : 1.0);

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  interface CaneNode {
    x: number; y: number; z: number;
    r: number; flex: number; v: number;
  }

  interface BrambleAnchor {
    x: number; y: number; z: number;
    dx: number; dy: number; dz: number;
    flex: number;
    isOuter: boolean;
    isFruitingTip: boolean;
    isWhipRunner: boolean;
    clumpCx: number; clumpCy: number; clumpCz: number;
    clumpRadX: number; clumpRadY: number; clumpRadZ: number;
  }

  const anchors: BrambleAnchor[] = [];

  // ===========================================================================
  // 1. ARCHING RIBBED BRAMBLE CANE + RECURVED SHARP PRICKLES
  //    (Purplish-burgundy sunlit upper face + olive-green shaded underside;
  //     or weathered papery dark-brown old dead biennial floricanes!)
  // ===========================================================================
  const emitBrambleCane = (
    nodes: CaneNode[],
    isDeadCane: boolean,
    isSecondary: boolean
  ) => {
    if (nodes.length < 2) return;
    caneCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.35, dens));
    const stepL = (isSecondary ? 0.036 : 0.026) * invDens;
    const ptSize = isSecondary ? 0.021 : 0.030;
    const stepC = (isSecondary ? 0.038 : 0.028) * invDens;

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
        const flex = mix(a.flex, b.flex, t);
        const vCoord = mix(a.v, b.v, t);

        const circ = 2 * Math.PI * Math.max(rad, 0.007);
        const around = Math.max(isSecondary ? 4 : 6, Math.min(12, Math.ceil(circ / stepC)));
        const ringPhase = (s * 13 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.14;
          const axJ = (rng() - 0.5) * stepL * 0.88;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          // Pentagonal ribbed Rubus cane cross-section!
          const rib = 0.88 + 0.24 * Math.abs(Math.cos(ang * 2.5 + vCoord * 0.8));
          const localR = rad * rib;
          const n = 0.88 + rng() * 0.20;

          let r: number, g: number, bCol: number;
          if (isDeadCane) {
            // Weathered dry greyish-umber old biennial dead canes tangled inside thicket
            r = 0.21 * n; g = 0.16 * n; bCol = 0.11 * n;
          } else {
            // Signature Rubus cane color: sun-blushed reddish-burgundy/mahogany upper side -> olive-green underside!
            const sunRed = clamp(ny * 0.6 + 0.45 + 0.15 * Math.sin(vCoord * 2.2), 0, 1);
            r = mix(0.11, 0.34, sunRed) * n;
            g = mix(0.24, 0.12, sunRed) * n;
            bCol = mix(0.06, 0.11, sunRed) * n;
          }

          pushPt(cx + dx * axJ + nx * localR, cy + dy * axJ + ny * localR, cz + dz * axJ + nz * localR,
            nx, ny, nz, r, g, bCol, 0, rib > 1.04 ? 7 : 3, ptSize, clamp(flex, 0, 1), rng(), 0.72);
        }
      }

      // Iconic Backward-Hooked Recurved Bramble Prickles along the cane ribs!
      const prickleChance = (isSecondary ? 0.42 : 0.72) * Math.sqrt(dens);
      if (rng() < prickleChance) {
        const pAng = rng() * Math.PI * 2;
        const ca = Math.cos(pAng), sa = Math.sin(pAng);
        const outX = u[0] * ca + v[0] * sa;
        const outY = u[1] * ca + v[1] * sa;
        const outZ = u[2] * ca + v[2] * sa;
        // Hook curves backward (-dx) like a real cat's-claw blackberry thorn!
        const [tdx, tdy, tdz] = normalize3(outX * 0.88 - dx * 0.46, outY * 0.88 - dy * 0.46, outZ * 0.88 - dz * 0.46);
        const pLen = isSecondary ? rRange(0.032, 0.056) : rRange(0.044, 0.075);
        const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5, mz = (a.z + b.z) * 0.5;
        const pFlex = clamp((a.flex + b.flex) * 0.5, 0, 1);
        for (let tp = 1; tp <= 3; tp++) {
          const tf = tp / 3;
          const pr = isDeadCane ? 0.24 : mix(0.36, 0.52, tf);
          const pg = isDeadCane ? 0.18 : mix(0.14, 0.34, tf);
          const pb = isDeadCane ? 0.12 : mix(0.10, 0.16, tf);
          pushPt(mx + tdx * (tf * pLen), my + tdy * (tf * pLen), mz + tdz * (tf * pLen),
            tdx, Math.max(0.2, tdy), tdz, pr, pg, pb, 0, tp === 3 ? 15 : 7, mix(0.017, 0.009, tf), pFlex, rng(), 0.78);
        }
      }
    }
  };

  // ===========================================================================
  // 2. PALMATE SERRATED BRAMBLE LEAVES, 5-PETAL BLUSH BLOSSOMS & MULTI-DRUPELET BERRIES
  // ===========================================================================

  // 2A. Dense Palmate 3-to-5-Leaflet Bramble Leaf Cluster (rich dark olive-emerald upper + pale silvery underside!)
  const emitBrambleLeafCluster = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    clusterRad: number, flex: number, lightMix: number,
    pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    // Deep shadowed interior heart leaf backing (gives true dense impenetrable thicket depth!)
    {
      const coreShade = clamp(Math.pow(lightMix, 1.80) * 0.55, 0, 1);
      pushPt(ox, oy, oz, cloudNx, Math.max(0.20, cloudNy), cloudNz,
        mix(0.005, 0.048, coreShade) * (0.86 + hueVar * 0.22),
        mix(0.020, 0.132, coreShade) * (0.88 + hueVar * 0.22),
        mix(0.005, 0.032, coreShade) * (0.86 + hueVar * 0.22),
        1, 0, 0.128 * rRange(0.88, 1.14), flex, pSeed, variant);
    }

    // 4 palmate serrated leaflets fanning outward from the petiole node!
    for (let sp = 0; sp < 4; sp++) {
      const ang = sp * 1.5708 + rng() * 0.85;
      const pitch = rRange(-0.32, 0.55);
      const [sdx, sdy, sdz] = normalize3(Math.cos(ang) * Math.cos(pitch), Math.sin(pitch), Math.sin(ang) * Math.cos(pitch));
      const [lnx, lny, lnz] = normalize3(
        sdx * 0.36 + cloudNx * 0.42 + (rng() - 0.5) * 0.24,
        Math.max(0.16, sdy * 0.34 + cloudNy * 0.42 + 0.30),
        sdz * 0.36 + cloudNz * 0.42 + (rng() - 0.5) * 0.24
      );

      for (let m = 0; m < 2; m++) {
        const tm = (m + 0.42) / 2.0;
        const px = ox + sdx * (tm * clusterRad);
        const py = oy + sdy * (tm * clusterRad * 0.72) - tm * tm * 0.03;
        const pz = oz + sdz * (tm * clusterRad);

        // Occasional upturned leaflet reveals Rubus's signature pale grey-green felted underside!
        const isUndersideFlash = (m === 1 && sdy < -0.18 && rng() < 0.22);
        const shadeT = clamp(Math.pow(lightMix, 1.62) * (0.58 + 0.42 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isUndersideFlash) {
          lr = mix(0.14, 0.30, shadeT);
          lg = mix(0.22, 0.40, shadeT);
          lb = mix(0.14, 0.28, shadeT);
        } else {
          // Deep lush blackberry-thicket forest green (slightly warm olive-emerald highlight!)
          lr = mix(0.008, 0.095, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.026, 0.225, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.006, 0.044, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = m === 1
          ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)]
          : leafGlyphs[Math.floor(rng() * leafGlyphs.length)];
        const ptSize = (m === 0 ? 0.114 : 0.092) * rRange(0.84, 1.18);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Airy 5-Petal White-to-Blush-Pink Blackberry Blossom Spray (kind = 2)
  const emitBrambleBlossomPanicle = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    flex: number, lightMix: number, pSeed: number
  ) => {
    const nFlowers = rng() < 0.55 ? 4 : 3;
    const petalGlyphs = [8, 9, 14, 4];
    for (let fl = 0; fl < nFlowers; fl++) {
      const fa = fl * 2.39996 + rng() * 0.6;
      const fDist = rRange(0.04, 0.15);
      const fx = ox + cloudNx * 0.09 + Math.cos(fa) * fDist;
      const fy = oy + cloudNy * 0.09 + rRange(0.02, 0.14);
      const fz = oz + cloudNz * 0.09 + Math.sin(fa) * fDist;
      const { u, v } = tangentFrame(cloudNx, Math.max(0.35, cloudNy), cloudNz);
      const isPinkBlush = rng() < 0.45;
      const shade = mix(0.72, 1.04, lightMix);

      // Fuzzy pale-yellow/cream central stamen boss
      pushPt(fx, fy, fz, cloudNx, Math.max(0.4, cloudNy), cloudNz,
        0.92 * shade, 0.86 * shade, 0.52 * shade, 2, 0, 0.038, flex, pSeed, rng());

      // 5 Crinkled Rounded Petals radiating cleanly around the stamen boss!
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2 + fa;
        const ca = Math.cos(pa), sa = Math.sin(pa);
        const pRad = 0.046;
        const px = fx + (u[0] * ca + v[0] * sa) * pRad;
        const py = fy + (u[1] * ca + v[1] * sa) * pRad;
        const pz = fz + (u[2] * ca + v[2] * sa) * pRad;
        const r = (isPinkBlush ? 0.96 : 0.98) * shade;
        const g = (isPinkBlush ? 0.82 : 0.95) * shade;
        const b = (isPinkBlush ? 0.88 : 0.94) * shade;
        pushPt(px, py, pz, cloudNx, Math.max(0.35, cloudNy), cloudNz,
          r, g, b, 2, petalGlyphs[p % 4], rRange(0.052, 0.068), flex, pSeed, rng());
      }
    }
  };

  // 2C. Simultaneous Multi-Stage Blackberry Fruiting Panicle!
  //     Signature real-nature detail: unripe green, ruby-crimson red & glossy jet-black drupelet berries
  //     hanging together on the SAME panicle!
  const emitBlackberryPanicle = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    flex: number
  ) => {
    const nBerries = rng() < 0.5 ? 5 : 4;
    for (let b = 0; b < nBerries; b++) {
      const a = b * 2.39996 + rng() * 0.5;
      const spread = rRange(0.04, 0.14);
      const bx = ox + outNx * 0.08 + Math.cos(a) * spread;
      const by = oy + outNy * 0.04 - 0.03 - b * 0.026;
      const bz = oz + outNz * 0.08 + Math.sin(a) * spread;
      const pSeed = rng();

      // ~55% Glossy Jet-Black Ripe Blackberries (kind=4), ~32% Ruby-Crimson Ripening (kind=3), ~13% Pale Green Unripe (kind=3)
      const stageRoll = rng();
      const isRipeBlack = stageRoll < 0.55;
      const isRedStage = !isRipeBlack && stageRoll < 0.87;
      const bKind = isRipeBlack ? 4 : 3;

      // Sculpt each blackberry from 6 tightly packed glossy drupelets (bumpy oval cluster, NOT a single flat dot!)
      for (let d = 0; d < 6; d++) {
        const phi = Math.acos(1.0 - 2.0 * ((d + 0.5) / 6));
        const th = d * 2.39996 + b;
        const sx = Math.sin(phi) * Math.cos(th);
        const sy = Math.cos(phi) * 1.25;
        const sz = Math.sin(phi) * Math.sin(th);
        const [dnx, dny, dnz] = normalize3(sx, sy + 0.35, sz);

        let r: number, g: number, bCol: number;
        if (isRipeBlack) {
          // Glossy deep obsidian-violet / jet-black drupelets with cool specular sheen!
          const spec = dny > 0.55 ? 1.55 : 0.85;
          r = 0.075 * spec; g = 0.048 * spec; bCol = 0.115 * spec;
        } else if (isRedStage) {
          // Juicy ruby-crimson / garnet half-ripe blackberry!
          const sh = 0.82 + 0.32 * dny;
          r = 0.68 * sh; g = 0.065 * sh; bCol = 0.095 * sh;
        } else {
          // Unripe pale lime-green / pinkish-tipped berry
          r = 0.34; g = 0.46; bCol = 0.16;
        }

        pushPt(bx + sx * 0.022, by + sy * 0.026, bz + sz * 0.022,
          dnx, dny, dnz, r, g, bCol, bKind, 0, 0.036,
          clamp(flex + 0.08, 0.12, 0.95), pSeed, isRipeBlack ? 0.90 : 0.82);
      }
    }
  };

  // ===========================================================================
  // 3. ARCHING PARABOLIC BRAMBLE THICKET GENERATOR (with terrain-height hugging!)
  // ===========================================================================
  const buildBramblePatch = (
    ox: number, oz: number,
    radX: number, radZ: number,
    archHeight: number,
    caneTotal: number,
    heightFn: (wx: number, wz: number) => number,
    biasDirX = 0.0, biasDirZ = 0.0
  ) => {
    const baseY0 = heightFn(ox, oz);
    const clumpCy = baseY0 + archHeight * 0.45;

    for (let i = 0; i < caneTotal; i++) {
      const isDead = (i % 7 === 0);
      const isWhipRunner = (!isDead && i % 5 === 0); // Wild long sweeping outer tip-rooting primocane!
      const isLowCreeper = (!isDead && i % 4 === 2);

      // Start scattered inside the thicket crown
      const startAng = rng() * Math.PI * 2;
      const startR = Math.sqrt(rng()) * 0.62;
      const sx = ox + Math.cos(startAng) * radX * startR;
      const sz = oz + Math.sin(startAng) * radZ * startR;
      const sy0 = heightFn(sx, sz) - 0.04;

      // Travel direction: radiates outward & crisscrosses tangled across the thicket (or sweeps downhill if biased!)
      let dirAng = startAng + rRange(-1.15, 1.15);
      if (Math.hypot(biasDirX, biasDirZ) > 0.1 && rng() < 0.72) {
        dirAng = Math.atan2(biasDirZ, biasDirX) + rRange(-0.95, 0.95);
      }
      const span = (isWhipRunner ? rRange(1.22, 1.58) : (isLowCreeper ? rRange(0.92, 1.25) : rRange(0.75, 1.15)))
                 * Math.max(radX, radZ);
      const ex = sx + Math.cos(dirAng) * span;
      const ez = sz + Math.sin(dirAng) * span;
      const ey0 = heightFn(ex, ez) - 0.04;

      const peakLift = isWhipRunner
        ? archHeight * rRange(0.95, 1.28)
        : (isLowCreeper ? archHeight * rRange(0.32, 0.58) : archHeight * rRange(0.62, 0.96));
      const wigglePhase = rng() * Math.PI * 2;
      const wiggleAmp = rRange(0.10, 0.28);
      const perpX = -Math.sin(dirAng), perpZ = Math.cos(dirAng);

      const segs = isWhipRunner ? 11 : 9;
      const nodes: CaneNode[] = [];
      let vDist = 0;
      let prevX = sx, prevY = sy0, prevZ = sz;
      const baseRad = isDead ? rRange(0.014, 0.022) : rRange(0.018, 0.028);

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const lx = mix(sx, ex, t) + perpX * Math.sin(t * Math.PI * 1.8 + wigglePhase) * wiggleAmp;
        const lz = mix(sz, ez, t) + perpZ * Math.sin(t * Math.PI * 1.8 + wigglePhase) * wiggleAmp;
        const groundHere = heightFn(lx, lz);
        // Asymmetric botanical Rubus arch: rises briskly from base, crowns smoothly around t=0.42, plunges gracefully to tip-root!
        const archCurve = Math.sin(Math.pow(t, 0.80) * Math.PI);
        const ly = Math.max(groundHere - 0.02, mix(sy0, ey0, t) + archCurve * peakLift + Math.max(0, groundHere - mix(sy0, ey0, t)) * 0.88);
        if (s > 0) vDist += Math.hypot(lx - prevX, ly - prevY, lz - prevZ);
        const rCur = Math.max(0.006, baseRad * (1.0 - t * 0.68));
        const fCur = clamp(Math.sin(t * Math.PI) * 0.52 + (isWhipRunner ? t * 0.35 : 0.0), 0.02, 0.88);
        nodes.push({ x: lx, y: ly, z: lz, r: rCur, flex: fCur, v: vDist });

        // Short lateral flowering/fruiting side-shoots sprouting off the arching main cane!
        if (!isDead && s >= 2 && s <= segs - 1) {
          const dx = lx - prevX, dy = ly - prevY, dz = lz - prevZ;
          const [cdx, cdy, cdz] = normalize3(dx, dy, dz);
          const dNorm = Math.hypot((lx - ox) / Math.max(0.6, radX), (ly - clumpCy) / Math.max(0.5, archHeight * 0.7), (lz - oz) / Math.max(0.6, radZ));
          const isOuter = (dNorm > 0.56 || archCurve > 0.72 || isWhipRunner);

          anchors.push({
            x: lx, y: ly, z: lz,
            dx: cdx, dy: cdy, dz: cdz,
            flex: fCur,
            isOuter,
            isFruitingTip: false,
            isWhipRunner,
            clumpCx: ox, clumpCy, clumpCz: oz,
            clumpRadX: radX, clumpRadY: archHeight * 0.65, clumpRadZ: radZ,
          });

          // Fork short lateral fruiting/leafy spur off the arch crest & outer flank
          if (rng() < 0.62) {
            const side = (s % 2 === 0 ? 1 : -1);
            const [sdx, sdy, sdz] = normalize3(
              cdx * 0.35 + perpX * side * rRange(0.55, 0.90),
              rRange(0.15, 0.75),
              cdz * 0.35 + perpZ * side * rRange(0.55, 0.90)
            );
            const subLen = rRange(0.28, 0.58);
            const subNodes: CaneNode[] = [];
            for (let sb = 0; sb <= 3; sb++) {
              const st = sb / 3;
              const sx2 = lx + sdx * (st * subLen);
              const sy2 = ly + sdy * (st * subLen) - st * st * 0.14;
              const sz2 = lz + sdz * (st * subLen);
              subNodes.push({ x: sx2, y: sy2, z: sz2, r: mix(rCur * 0.68, 0.005, st), flex: clamp(fCur + st * 0.25, 0, 0.92), v: st * subLen });
              if (sb >= 2) {
                anchors.push({
                  x: sx2, y: sy2, z: sz2,
                  dx: sdx, dy: sdy, dz: sdz,
                  flex: clamp(fCur + st * 0.25, 0, 0.92),
                  isOuter: true,
                  isFruitingTip: sb === 3,
                  isWhipRunner: false,
                  clumpCx: ox, clumpCy, clumpCz: oz,
                  clumpRadX: radX, clumpRadY: archHeight * 0.65, clumpRadZ: radZ,
                });
              }
            }
            emitBrambleCane(subNodes, false, true);
          }
        }
        prevX = lx; prevY = ly; prevZ = lz;
      }

      emitBrambleCane(nodes, isDead, false);
    }
  };

  // ===========================================================================
  // 4. SUPPORTING MICRO-HABITAT PROPS (Mossy Fallen Log, Hill Shoulder Bank, Grass Fringe)
  // ===========================================================================
  const emitVelvetMoss = (x: number, y: number, z: number, nx: number, ny: number, nz: number, lush: number) => {
    const mg = [0, 1, 2, 3, 4];
    for (let k = 0; k < 3; k++) {
      const kf = k / 2;
      const lift = (0.2 + kf * 0.8) * 0.036;
      const glow = mix(0.58, 1.15, kf);
      pushPt(x + nx * lift + (rng() - 0.5) * 0.02, y + ny * lift, z + nz * lift + (rng() - 0.5) * 0.02,
        nx, Math.max(0.3, ny + 0.3), nz,
        mix(0.035, 0.18, lush) * glow, mix(0.16, 0.42, lush) * glow, mix(0.015, 0.045, lush) * glow,
        5, mg[Math.floor(rng() * 5)], mix(0.052, 0.040, kf), 0.02, rng(), 0.65);
    }
  };

  const emitMossyFallenLogProp = (cx: number, cz: number, logLen: number, r0: number, yaw: number) => {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const halfL = logLen * 0.5;
    const nAlong = Math.round(135 * dens);
    const around = Math.round(64 * dens);
    for (let ia = 0; ia <= nAlong; ia++) {
      const tBase = ia / nAlong;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + (rng() - 0.5) / nAlong, 0, 1);
        const ang = (j / around) * Math.PI * 2 + ia * 0.618 + (rng() - 0.5) * 0.06;
        const lx = mix(-halfL, halfL, t);
        const rad = r0 * mix(1.0, 0.78, t);
        const cy = rad * 0.66;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rawY = cy + sa * rad;
        if (rawY < -0.04) continue;
        const f3 = fbm3(lx * 1.4, sa * 2.0, ca * 2.0);
        const crack = Math.abs(Math.sin(ang * 9.0 + f3 * 2.8));
        const ridge = clamp(crack / 0.38, 0, 1);
        const pyL = cy + sa * rad * (0.94 + 0.08 * ridge);
        const pzL = ca * rad * (0.94 + 0.08 * ridge);
        const wx = cx + lx * cY - pzL * sY;
        const wz = cz + lx * sY + pzL * cY;
        const [wnx, wny, wnz] = normalize3(-ca * sY, sa, ca * cY);
        const n = 0.86 + rng() * 0.22;
        pushPt(wx, pyL, wz, wnx, wny, wnz,
          mix(0.045, 0.24, ridge) * n, mix(0.036, 0.19, ridge) * n, mix(0.028, 0.14, ridge) * n,
          0, ridge < 0.36 ? 7 : 3, 0.056, 0.0, rng(), mix(0.28, 0.60, ridge));
        if (sa > 0.18 && fbm3(lx * 0.9, sa * 1.5, ca * 1.5) > 0.36 && rng() < 0.50) {
          emitVelvetMoss(wx, pyL, wz, wnx, wny, wnz, clamp(sa * 0.6 + f3 * 0.4, 0.25, 1.0));
        }
      }
    }
    // Closed rotting wood end-caps on both ends of the log
    for (const endT of [0.0, 1.0]) {
      const lx = endT < 0.5 ? -halfL : halfL;
      const rad = r0 * (endT < 0.5 ? 1.0 : 0.78);
      const cy = rad * 0.66;
      const dirX = endT < 0.5 ? -1 : 1;
      for (let ir = 0; ir <= 9; ir++) {
        const rr = (ir / 9) * rad * 0.94;
        const nP = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.045));
        for (let jp = 0; jp < nP; jp++) {
          const a = (jp / nP) * Math.PI * 2 + ir * 0.4;
          const py = cy + Math.sin(a) * rr;
          if (py < -0.02) continue;
          const pz = Math.cos(a) * rr;
          const wx = cx + lx * cY - pz * sY;
          const wz = cz + lx * sY + pz * cY;
          const ring = 0.5 + 0.5 * Math.sin(rr * 48.0);
          pushPt(wx, py, wz, dirX * cY, 0.1, dirX * sY,
            mix(0.32, 0.58, ring), mix(0.20, 0.38, ring), mix(0.09, 0.18, ring),
            0, 4, 0.054, 0.0, rng(), 0.66);
        }
      }
    }
  };

  const emitHillShoulderBank = (cx: number, cz: number, radX: number, radZ: number, height: number) => {
    const nPts = Math.round(6200 * dens);
    for (let i = 0; i < nPts; i++) {
      const u = Math.sqrt((i + rng()) / nPts);
      const th = i * 2.39996323 + (rng() - 0.5) * 0.06;
      const dx = Math.cos(th) * u;
      const dz = Math.sin(th) * u;
      const lx = cx + dx * radX;
      const lz = cz + dz * radZ;
      const nE = fbm3(lx * 0.85, 0.4, lz * 0.85);
      // Asymmetric sloping hillside shoulder (higher toward -Z, cascading smoothly down toward +Z!)
      const bell = Math.pow(Math.cos(u * Math.PI * 0.5), 1.32);
      const tilt = clamp(0.68 - dz * 0.45, 0.25, 1.15);
      const ly = bell * height * tilt * (0.84 + 0.32 * nE);
      if (ly < -0.04) continue;
      const [unx, uny, unz] = normalize3(dx * 0.55, mix(0.94, 0.42, u), dz * 0.60 + 0.22);
      const n = 0.84 + rng() * 0.22;
      pushPt(lx, ly, lz, unx, uny, unz,
        mix(0.09, 0.22, nE) * n, mix(0.065, 0.15, nE) * n, mix(0.042, 0.095, nE) * n,
        0, nE > 0.5 ? 3 : 1, 0.090, 0.0, rng(), 0.48);
      if (uny > 0.42 && fbm3(lx * 1.1, ly * 1.1, lz * 1.1) > 0.32 && rng() < 0.60) {
        emitVelvetMoss(lx, ly, lz, unx, uny, unz, clamp(uny * 0.65 + nE * 0.45, 0.25, 1.0));
      }
    }
  };

  const emitMeadowGrassFringe = (cx: number, cz: number, radX: number, radZ: number) => {
    const nTufts = Math.round(72 * dens);
    for (let i = 0; i < nTufts; i++) {
      const a = (i / nTufts) * Math.PI * 2 + rRange(-0.22, 0.22);
      const rf = rRange(0.78, 1.18);
      const wx = cx + Math.cos(a) * radX * rf;
      const wz = cz + Math.sin(a) * radZ * rf;
      const h = rRange(0.22, 0.54);
      const leanX = rRange(-0.14, 0.14), leanZ = rRange(-0.14, 0.14);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sh = mix(0.52, 1.12, t);
        pushPt(wx + leanX * t * t, t * h, wz + leanZ * t * t, 0, 0.92, 0.25,
          0.035 * sh, 0.22 * sh, 0.032 * sh, 1, 7, 0.028, t * 0.45, rng(), 0.55);
      }
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 STRUCTURAL FORMS (+ ALL 4 MEADOW SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.85, centerZ = 0, radius = 3.2;
  let berryTarget: [number, number, number] = [0.75, 1.10, 0.95];
  let caneTarget: [number, number, number] = [-0.65, 0.65, 0.88];

  const flatGround = () => 0.0;

  const buildBrambleMound = (cx: number, cz: number) => {
    buildBramblePatch(cx, cz, 1.85, 1.65, 1.55, Math.round(38 * dens), flatGround);
    buildBramblePatch(cx - 0.72, cz + 0.28, 1.25, 1.15, 1.12, Math.round(20 * dens), flatGround);
    buildBramblePatch(cx + 0.78, cz - 0.22, 1.28, 1.12, 1.18, Math.round(20 * dens), flatGround);
    emitMeadowGrassFringe(cx, cz, 2.55, 2.15);
  };

  const buildLogDraper = (cx: number, cz: number) => {
    const logLen = 5.4, r0 = 0.58, yaw = 0.16;
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    emitMossyFallenLogProp(cx, cz, logLen, r0, yaw);
    const logSurfaceY = (wx: number, wz: number): number => {
      const dx = wx - cx, dz = wz - cz;
      const lx = dx * cY + dz * sY;
      const lz = -dx * sY + dz * cY;
      if (Math.abs(lx) > logLen * 0.52) return 0.0;
      const t = clamp((lx / logLen) + 0.5, 0, 1);
      const rad = r0 * mix(1.0, 0.78, t);
      if (Math.abs(lz) > rad * 1.15) return 0.0;
      return rad * 0.66 + Math.sqrt(Math.max(0, rad * rad - lz * lz * 0.72));
    };
    buildBramblePatch(cx - 0.55, cz + 0.12, 2.15, 1.45, 1.15, Math.round(42 * dens), logSurfaceY);
    buildBramblePatch(cx + 0.95, cz - 0.15, 1.55, 1.20, 0.95, Math.round(26 * dens), logSurfaceY);
    emitMeadowGrassFringe(cx, cz, 3.05, 1.75);
  };

  const buildHillShoulder = (cx: number, cz: number) => {
    const radX = 2.65, radZ = 2.05, hMax = 1.68;
    emitHillShoulderBank(cx, cz, radX, radZ, hMax);
    const hillSurfaceY = (wx: number, wz: number): number => {
      const dx = (wx - cx) / radX;
      const dz = (wz - cz) / radZ;
      const u = Math.hypot(dx, dz);
      if (u >= 0.98) return 0.0;
      const bell = Math.pow(Math.cos(u * Math.PI * 0.5), 1.32);
      const tilt = clamp(0.68 - dz * 0.45, 0.25, 1.15);
      return bell * hMax * tilt;
    };
    // Bramble canes rooted on the upper shoulder and spilling dramatically downhill toward +Z!
    buildBramblePatch(cx, cz - 0.35, 1.95, 1.45, 1.18, Math.round(44 * dens), hillSurfaceY, 0.0, 1.0);
    buildBramblePatch(cx - 0.85, cz + 0.35, 1.25, 1.15, 0.92, Math.round(22 * dens), hillSurfaceY, -0.3, 0.9);
    buildBramblePatch(cx + 0.85, cz + 0.30, 1.25, 1.15, 0.95, Math.round(22 * dens), hillSurfaceY, 0.3, 0.9);
    emitMeadowGrassFringe(cx, cz + 0.25, 2.85, 2.15);
  };

  const buildVergeTangle = (cx: number, cz: number) => {
    // Low mossy verge ridge + 4 interlocking elongated footpath-edge bramble mounds!
    const nBank = Math.round(1400 * dens);
    for (let i = 0; i < nBank; i++) {
      const xf = rng() * 2.0 - 1.0, zf = rng() * 2.0 - 1.0;
      const rSq = xf * xf * 0.88 + zf * zf;
      if (rSq > 1.0) continue;
      const lx = cx + xf * 3.15, lz = cz + zf * 1.15;
      const ly = Math.pow(1.0 - rSq, 0.78) * 0.30;
      pushPt(lx, ly, lz, 0, 0.95, zf * 0.3, 0.045, 0.20, 0.028, 5, 3, 0.068, 0, rng(), 0.62);
    }
    buildBramblePatch(cx - 1.95, cz, 1.28, 1.05, 1.32, Math.round(24 * dens), flatGround);
    buildBramblePatch(cx - 0.65, cz + 0.08, 1.35, 1.10, 1.48, Math.round(26 * dens), flatGround);
    buildBramblePatch(cx + 0.70, cz - 0.06, 1.35, 1.10, 1.42, Math.round(26 * dens), flatGround);
    buildBramblePatch(cx + 2.00, cz + 0.05, 1.25, 1.02, 1.26, Math.round(22 * dens), flatGround);
    emitMeadowGrassFringe(cx, cz, 3.45, 1.48);
  };

  if (view === 'mound') {
    buildBrambleMound(0, 0);
    centerX = 0; centerY = 0.82; centerZ = 0; radius = 3.0;
    berryTarget = [0.75, 1.05, 1.02];
    caneTarget = [-0.65, 0.65, 0.92];
  } else if (view === 'log') {
    buildLogDraper(0, 0);
    centerX = 0; centerY = 0.88; centerZ = 0; radius = 3.4;
    berryTarget = [0.45, 1.25, 0.78];
    caneTarget = [-1.45, 0.62, 0.65];
  } else if (view === 'shoulder') {
    buildHillShoulder(0, 0);
    centerX = 0; centerY = 1.08; centerZ = 0.15; radius = 3.4;
    berryTarget = [0.55, 1.35, 0.85];
    caneTarget = [-0.75, 0.85, 1.05];
  } else if (view === 'verge') {
    buildVergeTangle(0, 0);
    centerX = 0; centerY = 0.85; centerZ = 0; radius = 4.1;
    berryTarget = [0.55, 1.08, 0.88];
    caneTarget = [-1.35, 0.68, 0.78];
  } else {
    buildBrambleMound(-4.15, 2.25);
    buildLogDraper(4.15, 2.15);
    buildHillShoulder(-3.95, -3.15);
    buildVergeTangle(2.35, -3.35);
    centerX = 0.0; centerY = 0.92; centerZ = -0.55; radius = 7.2;
    berryTarget = [-3.35, 1.05, 3.15];
    caneTarget = [3.15, 0.85, 2.75];
  }

  // ===========================================================================
  // 6. POPULATE DENSE PALMATE FOLIAGE, BLUSH BLOSSOM PANICLES & MULTI-STAGE BERRIES!
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetFoliagePts = view === 'all' ? 215000 : (view === 'verge' ? 148000 : 122000);
  const clustersPerAnchor = clamp(Math.round(targetFoliagePts / (aCount * 9)), 2, 11);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];

    for (let f = 0; f < clustersPerAnchor; f++) {
      const ang = f * golden + rng() * 0.65;
      const distR = rRange(0.03, sh.isWhipRunner ? 0.16 : 0.34);
      const liftY = (rng() - 0.42) * (sh.isWhipRunner ? 0.16 : 0.28);
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.10, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.clumpCx) / Math.max(0.5, sh.clumpRadX),
        (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRadY) + 0.38,
        (oz - sh.clumpCz) / Math.max(0.5, sh.clumpRadZ)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.clumpCx) / Math.max(0.6, sh.clumpRadX),
                   (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRadY),
                   (oz - sh.clumpCz) / Math.max(0.6, sh.clumpRadZ)),
        0, 1.0
      );
      const heightShade = clamp(oy / 2.0, 0, 1);
      const lightMix = clamp(0.10 + 0.46 * crownDist + 0.44 * heightShade, 0.08, 0.98);
      const pSeed = clamp(lightMix * 0.42 + rng() * 0.58, 0, 1);
      const leafRad = rRange(0.17, 0.28);

      emitBrambleLeafCluster(ox, oy, oz, cNx, cNy, cNz, leafRad, sh.flex, lightMix, pSeed, rng());
    }

    // Airy terminal 5-petal blush-white blackberry blossom panicles!
    if ((sh.isFruitingTip || sh.isOuter) && rng() < (sh.isFruitingTip ? 0.55 : 0.20)) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.clumpCx) / Math.max(0.5, sh.clumpRadX),
        (sh.y - sh.clumpCy) / Math.max(0.5, sh.clumpRadY) + 0.55,
        (sh.z - sh.clumpCz) / Math.max(0.5, sh.clumpRadZ)
      );
      emitBrambleBlossomPanicle(sh.x, sh.y, sh.z, cNx, cNy, cNz, sh.flex, 0.78, rng());
    }

    // Simultaneous multi-stage blackberry drupelet clusters (green + ruby-red + glossy jet-black!)
    if ((sh.isFruitingTip || sh.isOuter) && rng() < (sh.isFruitingTip ? 0.62 : 0.24)) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.clumpCx) / Math.max(0.5, sh.clumpRadX),
        0.25,
        (sh.z - sh.clumpCz) / Math.max(0.5, sh.clumpRadZ)
      );
      emitBlackberryPanicle(sh.x, sh.y, sh.z, cNx, cNy, cNz, sh.flex);
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BRAMBLE_ASCII_STRIDE,
    caneCount,
    centerX,
    centerY,
    centerZ,
    radius,
    berryTarget,
    caneTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Countryside Sky, Meadow Floor & Pure 3D ASCII Wild Bramble!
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

  vec3 emeraldTurf = mix(vec3(0.055, 0.24, 0.045), vec3(0.18, 0.38, 0.07), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.24, 0.17, 0.06), vec3(0.42, 0.26, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.16, 0.16, 0.10), vec3(0.26, 0.22, 0.14), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.72);
  col = mix(col, winterTurf, win * 0.65);

  col = mix(col, vec3(0.85, 0.90, 0.97), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  float dapple = 0.74 + 0.26 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.55 + vec2(3.1, -2.4)));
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

// --- 100% Pure 3D ASCII Wild Bramble (Rubus fruticosus) Seasonal Shader ---
const PURE_BRAMBLE_VS = `#version 300 es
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
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.38, 0.92) : 0.52;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC WILD BRAMBLE (RUBUS FRUTICOSUS) PHENOLOGY ---
  if (kind > 0.5 && kind < 4.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // kind=4: Glossy Jet-Black Ripe Blackberries (mid-Summer -> late Autumn, 0.44..0.86)
      float ripen = smoothstep(0.42 + pSeed * 0.07, 0.52 + pSeed * 0.07, uSeason);
      float drop  = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.90 + pSeed * 0.05, uSeason);
      sizeScale = ripen * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Unripe Pale-Green & Ruby-Crimson Ripening Blackberries (0.34..0.80)
      float grow = smoothstep(0.32 + pSeed * 0.06, 0.42 + pSeed * 0.06, uSeason);
      float drop = 1.0 - smoothstep(0.74 + pSeed * 0.06, 0.84 + pSeed * 0.05, uSeason);
      sizeScale = grow * drop;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Airy Pale Blush-White 5-Petal Blackberry Blossoms (late Spring -> mid-Summer, 0.22..0.54!)
      float bloom = smoothstep(0.20 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
      float fade  = 1.0 - smoothstep(0.46 + pSeed * 0.06, 0.56 + pSeed * 0.05, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else {
      // kind=1: Semi-Evergreen Palmate Bramble Leaves!
      // Full lush green Spring/Summer -> rich wine-crimson, burgundy & russet in Autumn ->
      // ~38% tattered dark purple-olive leaves persist right through Winter (authentic wild Rubus!)
      float winDrop = smoothstep(0.82 + pSeed * 0.06, 0.94, uSeason);
      float sprFlush = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float persistMask = (pSeed > 0.62) ? 1.0 : 0.0;
      float activeFrac = max(persistMask * 0.86, sprFlush * (1.0 - winDrop));
      sizeScale = activeFrac;
      if (sizeScale < 0.08) vDiscard = 1.0;

      float youngSpring = smoothstep(0.08, 0.16, uSeason) * (1.0 - smoothstep(0.24, 0.36, uSeason));
      float autBlend = smoothstep(0.60 + pSeed * 0.06, 0.76 + pSeed * 0.06, uSeason);
      float winBlend = clamp(smoothstep(0.82, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
      albedo = mix(albedo, vec3(0.11, 0.32, 0.05), youngSpring * 0.34);
      // Iconic bramble Autumn wine-crimson, deep burgundy & warm bronze-russet!
      vec3 wineRed = mix(vec3(0.44, 0.08, 0.08), vec3(0.56, 0.26, 0.05), variant);
      albedo = mix(albedo, wineRed, autBlend * 0.82);
      albedo = mix(albedo, vec3(0.18, 0.12, 0.09), winBlend * 0.62);
    }
  }

  // --- 2. WHIPPING ARCHING CANE SWAY + RAIN WETNESS + SNOW PILLOWS ---
  if (flex > 0.001) {
    float phase = pos.x * 1.1 + pos.z * 0.9 + pos.y * 0.8;
    float gust = sin(uTime * (1.6 + uWind * 2.2) + phase) * 0.65
               + sin(uTime * (3.1 + uWind * 2.8) + phase * 1.7) * 0.35;
    float sway = gust * (0.020 + uWind * 0.16) * flex;
    pos.x += sway;
    pos.z += sway * 0.56;
    pos.y -= abs(sway) * 0.08;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.84), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.74, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. RICH WOODLAND LIGHTING + GLOSSY BLACKBERRY DRUPELET SPECULAR ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.50) / 1.50, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isBlossom = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isBerry = (kind > 2.5 && kind < 4.5) ? 1.0 : 0.0;
  float sss = (isLeaf + isBlossom) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.18 + 0.22 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 28.0) * 0.65;

  vec3 leafHemi = mix(vec3(0.010, 0.026, 0.010), uSkyCol * 0.36 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 blossomHemi = mix(vec3(0.20, 0.20, 0.22), uSkyCol * 0.56 + vec3(0.24, 0.22, 0.22), N.y * 0.5 + 0.5) * 0.64;
  vec3 barkHemi = mix(vec3(0.055, 0.05, 0.045), uSkyCol * 0.38 + vec3(0.08, 0.075, 0.07), N.y * 0.5 + 0.5) * 0.46;
  vec3 hemi = mix(mix(leafHemi, blossomHemi, isBlossom), barkHemi, (kind < 0.5 || kind > 4.5) ? 0.78 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.24, isLeaf + isBlossom);
  vec3 sssTint = mix(vec3(0.24, 0.48, 0.12), vec3(0.58, 0.52, 0.52), isBlossom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + uSunCol * berrySpec;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5 || kind > 4.5) ? 34.0 : 26.0;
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

const PURE_BRAMBLE_FS = `#version 300 es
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

    if (vKind < 0.5 || vKind > 2.5) {
      // Solid satin-aware cells for canes, prickles, fallen log, hill bank, velvet moss & glossy drupelet berries!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.84, vSatin);
      float fgMult = mix(1.20, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 1.5) {
      // Soft rounded pale blush-white blossom petal backing + crisp bright petal ink
      vec2 c = gl_PointCoord - 0.5;
      float r2 = dot(c, c);
      if (r2 > 0.36 && ink < 0.34) discard;
      vec3 bgPetal = vColor * 0.80;
      vec3 fgPetal = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
    } else {
      // Dense palmate bramble leaf: opaque center + crisp ASCII-cutout serrated rim
      vec2 c = gl_PointCoord - 0.5;
      float r2 = dot(c, c);
      if (r2 > 0.22 && ink < 0.32) discard;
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

export class WildBrambleLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BrambleLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private brambleProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private brambleVao: WebGLVertexArrayObject;
  private brambleVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 750;

  private cloud: GeneratedBrambleCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.18;
  private orbitDist = 6.4;
  private orbitTarget: [number, number, number] = [0, 0.88, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BrambleLabState = {
    seed: 20261207,
    view: 'log',
    seasonPhase: 0.50, // Late Summer: simultaneous pale blossoms, ruby-red & glossy jet-black blackberries!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    caneCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BrambleLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Wild Bramble Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.brambleProg = compileProgram(gl, PURE_BRAMBLE_VS, PURE_BRAMBLE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.brambleVao = mkVao();
    this.brambleVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateWildBramble(this.state.seed, this.state.view);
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
    const rng = createRng(99123);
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
    const strideBytes = BRAMBLE_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.brambleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.brambleVbo);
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
    this.state.caneCount = this.cloud.caneCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: BrambleView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWildBramble(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: BrambleView): void {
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

  public setWeather(w: BrambleWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: BrambleTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: BrambleAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: BrambleCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = this.state.view === 'verge' ? 0.56 : 0.36;
      this.orbitPitch = 0.18;
      this.orbitDist = r * 1.95;
    } else if (preset === 'berries') {
      this.orbitTarget = [...this.cloud.berryTarget];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.12;
      this.orbitDist = 1.95;
    } else if (preset === 'canes') {
      this.orbitTarget = [...this.cloud.caneTarget];
      this.orbitYaw = -0.35;
      this.orbitPitch = 0.08;
      this.orbitDist = 2.05;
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

    // 2. Meadow Floor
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

    // 3. 100% Pure 3D ASCII Wild Bramble Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.brambleProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.brambleProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.brambleProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.brambleProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.brambleProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.brambleProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.brambleProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.brambleProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.brambleVao);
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
