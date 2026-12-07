// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #2 (v2 Ultra-Hyper-Realistic):
// Wild Bramble / Blackberry Thickets (Rubus fruticosus)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Thicket Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on canes/prickles/leaves/blossoms/blackberries/fallen logs:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on grooved purplish-crimson & green canes,
//     recurved broad-based rose-crimson prickles with amber tips, plump glossy multi-drupelet jet-black
//     & vibrant ruby-red aggregate blackberries, and decaying mossy nurse logs; opaque-hearted crisp-edged
//     ASCII cutouts on shingled 3-to-5 leaflet palmate bramble leaves & delicate 5-petal blush flowers!
//   - True Ground-Hugging Scrambling Bramble Architecture (9094-9102.jpg — ZERO umbrella/willow undercut!):
//       * Multi-Tier Interwoven Scramble: Low creeping runners (0.10-0.55m), mid billowing tangled canes
//         (0.45-1.25m), and sweeping parabolic purplish-crimson "hoop whips" (1.2-2.0m high, 2.2-3.4m span)
//         leaping across the dense compound-leaf blanket to tip-root directly into the forest floor!
//       * Proudly Visible Mossy Host Log on Log Hugger: Long 6.2m decaying moss-and-lichen trunk with
//         peeled amber heartwood & jagged broken ends strangled by scrambling canes (not buried!).
//       * Rich Autumn/Winter Mosaic (9098.jpg): Patchy semi-evergreen tapestry of deep forest-green,
//         rich dark oxblood-burgundy wine, and warm bronze-ochre leaves woven through thorny canes
//         (never uniform pastel mauve!).
//       * Prominent Dangling Blackberry Panicles (9094, 9095, 9101.jpg): Plump multi-drupelet glossy
//         jet-black & ruby-red fruiting clusters gleaming on outer sunlit shoots in Late Summer!

export type BrambleView = 'all' | 'hill' | 'log' | 'path' | 'scramble';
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
//                          0 = grooved purplish/green canes, recurved crimson prickles, mossy log bark
//                          1 = compound palmate bramble leaves (semi-evergreen mosaic: green/oxblood-wine/bronze!)
//                          2 = delicate 5-petal blush-pink / white summer bramble blossoms (peak 0.22..0.48)
//                          3 = glossy aggregate blackberry fruit (simultaneous green -> ruby-red -> jet-black 0.36..0.86!)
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

  // High detail solo (~150k-190k pts), locked 60 FPS in All 4 Clearing (~420k pts)
  const dens = view === 'all' ? 0.42 : (view === 'path' ? 0.86 : 1.0);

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

  interface BrambleNodeAnchor {
    x: number; y: number; z: number;
    dx: number; dy: number; dz: number;
    flex: number;
    isHoopWhip: boolean;
    isOuter: boolean;
    moundCx: number; moundCy: number; moundCz: number;
    moundRx: number; moundRy: number; moundRz: number;
  }

  const anchors: BrambleNodeAnchor[] = [];

  // ===========================================================================
  // 1. SLEEK GROOVED ARCHING BRAMBLE CANE + SHARP RECURVED CRIMSON PRICKLES (9097, 9101.jpg!)
  // ===========================================================================
  const emitBrambleCane = (
    nodes: CaneNode[],
    isFloricane: boolean,
    isHoopWhip: boolean
  ) => {
    if (nodes.length < 2) return;
    caneCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.42, dens));
    const stepL = (isHoopWhip ? 0.024 : 0.032) * invDens;
    const ptSize = isHoopWhip ? 0.028 : 0.023;
    const stepC = 0.026 * invDens;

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
        const around = Math.max(4, Math.min(10, Math.ceil(circ / stepC)));
        const ringPhase = (s * 13 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.14;
          const axJ = (rng() - 0.5) * stepL * 0.88;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          // Pentagonal 5-angled grooved bramble stem profile (9097.jpg!)
          const flute = 0.5 + 0.5 * Math.cos(ang * 5.0 + vCoord * 1.4);
          const localR = rad * (0.88 + 0.22 * flute);
          const n = 0.86 + rng() * 0.22;

          let r: number, g: number, bCol: number;
          if (isFloricane) {
            // Mature arching purplish-crimson / glaucous wine-brown floricane (9094, 9095, 9097.jpg!)
            r = mix(0.16, 0.40, flute) * n;
            g = mix(0.06, 0.16, flute) * n;
            bCol = mix(0.08, 0.19, flute) * n;
          } else {
            // Vigorous olive-green primocane with sun-reddened upper ridge!
            const sunFlush = ny > 0.12 ? 0.54 : 0.12;
            r = mix(mix(0.08, 0.20, flute), 0.38, sunFlush) * n;
            g = mix(mix(0.18, 0.34, flute), 0.18, sunFlush) * n;
            bCol = mix(mix(0.05, 0.10, flute), 0.12, sunFlush) * n;
          }

          pushPt(cx + dx * axJ + nx * localR, cy + dy * axJ + ny * localR, cz + dz * axJ + nz * localR,
            nx, ny, nz, r, g, bCol, 0, flute < 0.35 ? 7 : 3, ptSize, clamp(flex, 0, 1), rng(), mix(0.45, 0.78, flute));
        }
      }

      // Signature Broad-Based Recurved Rose-Crimson Prickles with Golden-Amber Hook Tips (9097, 9101.jpg!)
      const nPrickles = isHoopWhip ? 3 : 1;
      for (let p = 0; p < nPrickles; p++) {
        if (rng() > (isHoopWhip ? 0.78 : 0.55) * Math.sqrt(dens)) continue;
        const tP = rng();
        const px0 = mix(a.x, b.x, tP), py0 = mix(a.y, b.y, tP), pz0 = mix(a.z, b.z, tP);
        const rad0 = mix(a.r, b.r, tP);
        const pFlex = mix(a.flex, b.flex, tP);
        const thAng = rng() * Math.PI * 2;
        const ca = Math.cos(thAng), sa = Math.sin(thAng);
        const rx = u[0] * ca + v[0] * sa;
        const ry = u[1] * ca + v[1] * sa;
        const rz = u[2] * ca + v[2] * sa;

        const pLen = isHoopWhip ? rRange(0.048, 0.084) : rRange(0.036, 0.064);
        for (let k = 0; k < 4; k++) {
          const kf = k / 3;
          // Broad flared crimson base curving sharply backward into a fine golden-amber thorn tip!
          const hook = -0.14 - kf * kf * 0.58;
          const tx = px0 + rx * (rad0 + pLen * kf) + dx * (pLen * kf * hook);
          const ty = py0 + ry * (rad0 + pLen * kf) + dy * (pLen * kf * hook);
          const tz = pz0 + rz * (rad0 + pLen * kf) + dz * (pLen * kf * hook);
          const pr = mix(0.62, 0.80, kf);
          const pg = mix(0.10, 0.52, kf * kf);
          const pb = mix(0.18, 0.14, kf);
          pushPt(tx, ty, tz, rx, Math.max(0.2, ry), rz, pr, pg, pb, 0, k === 3 ? 15 : 4, mix(0.022, 0.009, kf), pFlex, rng(), 0.82);
        }
      }
    }
  };

  // ===========================================================================
  // 2. SHINGLED PALMATE LEAVES, BLUSH BLOSSOMS & PROMINENT GLOSSY BLACKBERRIES!
  // ===========================================================================

  // 2A. Shingled 3-to-5 Leaflet Palmate Serrated Bramble Leaf Fan (9096, 9102.jpg!)
  const emitPalmateBrambleLeaf = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    leafScale: number, flex: number, lightMix: number,
    pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    const [fnx, fny, fnz] = normalize3(
      outNx * 0.65 + (rng() - 0.5) * 0.35,
      Math.max(0.32, outNy * 0.65 + 0.48),
      outNz * 0.65 + (rng() - 0.5) * 0.35
    );
    const { u, v } = tangentFrame(fnx, fny, fnz);
    const fanRot = rng() * Math.PI * 2;

    // Deep shadowed heart backing at petiole hub -> lush ground-hugging bramble carpet!
    {
      const coreT = clamp(Math.pow(lightMix, 1.85) * 0.50, 0, 1);
      pushPt(ox, oy, oz, fnx, fny, fnz,
        mix(0.004, 0.052, coreT), mix(0.018, 0.128, coreT), mix(0.004, 0.028, coreT),
        1, 0, 0.122 * rRange(0.88, 1.12), flex, pSeed, variant);
    }

    // 3 or 5 radiating oval-pointed palmate leaflets
    const nLeaflets = rng() < 0.55 ? 5 : 3;
    for (let l = 0; l < nLeaflets; l++) {
      const spread = nLeaflets === 5
        ? [-1.65, -0.82, 0.0, 0.82, 1.65][l]
        : [-1.15, 0.0, 1.15][l];
      const ang = fanRot + spread + (rng() - 0.5) * 0.16;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ldx = u[0] * ca + v[0] * sa;
      const ldy = u[1] * ca + v[1] * sa;
      const ldz = u[2] * ca + v[2] * sa;
      const isTerminal = (l === Math.floor(nLeaflets / 2));
      const lLen = leafScale * (isTerminal ? 1.18 : (Math.abs(spread) > 1.3 ? 0.72 : 0.92));

      for (let m = 0; m < 2; m++) {
        const tm = (m + 0.48) / 2.0;
        const droop = -tm * tm * lLen * 0.22;
        const px = ox + ldx * (tm * lLen);
        const py = oy + ldy * (tm * lLen) + droop;
        const pz = oz + ldz * (tm * lLen);

        const shadeT = clamp(Math.pow(lightMix, 1.62) * (0.58 + 0.42 * tm), 0, 1);
        const lr = mix(0.007, 0.102, shadeT) * (0.86 + hueVar * 0.24);
        const lg = mix(0.026, 0.242, shadeT) * (0.88 + hueVar * 0.22);
        const lb = mix(0.007, 0.052, shadeT) * (0.86 + hueVar * 0.24);

        const glyphId = m === 1
          ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)]
          : leafGlyphs[Math.floor(rng() * leafGlyphs.length)];
        const ptSize = (m === 0 ? 0.112 : 0.086) * (isTerminal ? 1.08 : 0.92);
        pushPt(px, py, pz, fnx, fny, fnz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. Delicate 5-Petal Blush-Pink / White Wild Bramble Flower Panicle (9102.jpg!)
  const emitBrambleBlossomPanicle = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    flex: number, lightMix: number, pSeed: number
  ) => {
    const nFlowers = rng() < 0.55 ? 5 : 4;
    const { u, v } = tangentFrame(outNx, outNy, outNz);
    for (let fl = 0; fl < nFlowers; fl++) {
      const fa = fl * 2.39996 + rng() * 0.5;
      const fr = 0.04 + fl * 0.045;
      const fx = ox + (u[0] * Math.cos(fa) + v[0] * Math.sin(fa)) * fr + outNx * (0.07 + fl * 0.02);
      const fy = oy + (u[1] * Math.cos(fa) + v[1] * Math.sin(fa)) * fr + outNy * (0.07 + fl * 0.02) + 0.02;
      const fz = oz + (u[2] * Math.cos(fa) + v[2] * Math.sin(fa)) * fr + outNz * (0.07 + fl * 0.02);
      const isPinkFlush = rng() < 0.62;
      const sh = mix(0.76, 1.04, lightMix);

      // Golden-green stamen eye center
      pushPt(fx, fy + 0.008, fz, outNx, Math.max(0.4, outNy), outNz,
        0.82 * sh, 0.74 * sh, 0.38 * sh, 2, 0, 0.036, flex, pSeed, rng());

      // 5 crinkled pale blush-pink / crisp white petals
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2 + fa;
        const pDist = 0.036;
        const px = fx + (u[0] * Math.cos(pa) + v[0] * Math.sin(pa)) * pDist;
        const py = fy + (u[1] * Math.cos(pa) + v[1] * Math.sin(pa)) * pDist;
        const pz = fz + (u[2] * Math.cos(pa) + v[2] * Math.sin(pa)) * pDist;
        const pr = (isPinkFlush ? 0.98 : 0.96) * sh;
        const pg = (isPinkFlush ? 0.84 : 0.95) * sh;
        const pb = (isPinkFlush ? 0.90 : 0.94) * sh;
        pushPt(px, py, pz, outNx, Math.max(0.35, outNy), outNz,
          pr, pg, pb, 2, (p % 2 === 0) ? 8 : 9, 0.058, flex, pSeed, rng());
      }
    }
  };

  // 2C. Prominent Dangling Multi-Stage Ripening Aggregate Blackberry Panicle (9094, 9095, 9101.jpg!)
  //     (5-7 plump glossy drupelet berries hanging cleanly OUTSIDE the foliage so ruby-red & jet-black fruit gleams!)
  const emitBlackberryPanicle = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    flex: number
  ) => {
    const nBerries = rng() < 0.55 ? 6 : 5;
    const { u, v } = tangentFrame(outNx, outNy, outNz);
    // Push panicle slightly outside the leaf blanket so berries hang visibly in the sunlight!
    const panX = ox + outNx * 0.14;
    const panY = oy + outNy * 0.08 + 0.02;
    const panZ = oz + outNz * 0.14;

    for (let b = 0; b < nBerries; b++) {
      // Staggered ripening offset: ~50% glossy jet-black, ~35% vibrant ruby-crimson, ~15% unripe green on same panicle!
      const ripenSeed = clamp((b / nBerries) * 0.88 + rng() * 0.18, 0.02, 0.98);
      const ba = b * 2.39996 + rng() * 0.45;
      const br = 0.035 + b * 0.026;
      const bx = panX + (u[0] * Math.cos(ba) + v[0] * Math.sin(ba)) * br;
      const by = panY - 0.01 - b * 0.036;
      const bz = panZ + (u[2] * Math.cos(ba) + v[2] * Math.sin(ba)) * br;

      // Sculpt each blackberry as a plump, glossy bumpy cluster of 7 drupelets (9101.jpg!)
      const bRad = rRange(0.042, 0.058);
      for (let d = 0; d < 7; d++) {
        const phi = Math.acos(1.0 - 2.0 * ((d + 0.5) / 7));
        const th = d * 2.39996;
        const sx = Math.sin(phi) * Math.cos(th);
        const sy = Math.cos(phi) * 1.20;
        const sz = Math.sin(phi) * Math.sin(th);
        const [dnx, dny, dnz] = normalize3(sx, sy + 0.25, sz);
        pushPt(bx + sx * bRad, by + sy * bRad, bz + sz * bRad,
          dnx, dny, dnz, 0.035, 0.030, 0.072,
          3, 0, 0.042, clamp(flex + 0.06, 0.10, 0.95), ripenSeed, 0.90);
      }
    }
  };

  // ===========================================================================
  // 3. PROUDLY VISIBLE MOSSY FALLEN HOST LOG & SLENDER UPLAND GRASS BLADES
  //    (NO artificial green oval bathmat saucer & NO chunky brown ground squares!)
  // ===========================================================================
  const emitFallenHostLog = (cx: number, cz: number, logLen: number, logRad: number, yaw: number) => {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const halfL = logLen * 0.5;
    const nAlong = Math.round(185 * dens);
    const around = Math.round(78 * dens);
    for (let ia = 0; ia <= nAlong; ia++) {
      const tBase = ia / nAlong;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + (rng() - 0.5) / nAlong, 0, 1);
        const ang = (j / around) * Math.PI * 2 + ia * 0.618 + (rng() - 0.5) * 0.05;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const lx = mix(-halfL, halfL, t);
        const rad = logRad * mix(1.08, 0.80, t) * (1.0 + 0.07 * Math.sin(t * 9.0));
        const cy = rad * 0.68;
        const pyL = cy + sa * rad;
        if (pyL < -0.04) continue;
        const pzL = ca * rad + Math.sin(t * Math.PI) * 0.22;
        const f3 = fbm3(lx * 1.4, sa * 2.0, ca * 2.0);
        const crack = Math.abs(Math.sin(ang * 9.0 + f3 * 3.0));
        const ridge = clamp(crack / 0.36, 0, 1);
        const wx = cx + lx * cY - pzL * sY;
        const wz = cz + lx * sY + pzL * cY;
        const [wnx, wny, wnz] = normalize3(-ca * sY, sa, ca * cY);
        const n = 0.86 + rng() * 0.22;

        const isPeeledAmber = f3 > 0.58 && sa < 0.45 && t > 0.14 && t < 0.86;
        const isMoss = !isPeeledAmber && sa > 0.24 && f3 > 0.44;
        if (isMoss) {
          pushPt(wx, pyL + 0.02, wz, wnx, Math.max(0.45, wny), wnz,
            0.065 * n, 0.28 * n, 0.028 * n, 1, 3, 0.062, 0, rng(), 0.68);
        } else if (isPeeledAmber) {
          // Warm golden-amber decaying heartwood patch (9053, 9102.jpg!)
          pushPt(wx, pyL, wz, wnx, wny, wnz,
            0.56 * n, 0.36 * n, 0.14 * n, 0, 7, 0.056, 0, rng(), 0.70);
        } else {
          // Deeply furrowed dark weathered bark
          pushPt(wx, pyL, wz, wnx, wny, wnz,
            mix(0.055, 0.28, ridge) * n, mix(0.045, 0.22, ridge) * n, mix(0.035, 0.16, ridge) * n,
            0, ridge < 0.36 ? 7 : 3, 0.058, 0, rng(), mix(0.32, 0.64, ridge));
        }
      }
    }
    // Weathered concentric heartwood end-caps + broken stub snag protruding from log!
    for (const endSign of [-1, 1]) {
      const lx = endSign * halfL;
      const rEnd = logRad * (endSign < 0 ? 1.06 : 0.80);
      const cy = rEnd * 0.68;
      for (let ir = 0; ir <= 11; ir++) {
        const rr = (ir / 11) * rEnd;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
        for (let jp = 0; jp < nPts; jp++) {
          const a = (jp / nPts) * Math.PI * 2;
          const py = cy + Math.sin(a) * rr;
          if (py < -0.02) continue;
          const pz = Math.cos(a) * rr;
          const ring = 0.5 + 0.5 * Math.sin(rr * 46.0);
          pushPt(cx + lx * cY - pz * sY, py, cz + lx * sY + pz * cY,
            endSign * cY, 0.1, endSign * sY,
            mix(0.38, 0.62, ring), mix(0.24, 0.42, ring), mix(0.11, 0.20, ring),
            0, 4, 0.052, 0, rng(), 0.70);
        }
      }
    }
  };

  // Fine slender meadow grass blades & dry golden seeding stalks (ALL kind=1 crisp cutout -> ZERO brown blocks!)
  const emitSlenderGrassStalks = (cx: number, cz: number, radX: number, radZ: number, count: number, tallMode: boolean) => {
    const nStalks = Math.round(count * dens);
    for (let i = 0; i < nStalks; i++) {
      const a = rng() * Math.PI * 2;
      const rf = tallMode ? rRange(0.22, 1.05) : rRange(0.68, 1.08);
      const wx = cx + Math.cos(a) * radX * rf;
      const wz = cz + Math.sin(a) * radZ * rf;
      const h = tallMode ? rRange(0.75, 1.55) : rRange(0.24, 0.52);
      const leanX = rRange(-0.20, 0.20), leanZ = rRange(-0.20, 0.20);
      const isDry = tallMode && rng() < 0.55;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const r = isDry ? mix(0.24, 0.48, t) : mix(0.03, 0.11, t);
        const g = isDry ? mix(0.22, 0.40, t) : mix(0.15, 0.30, t);
        const b = isDry ? mix(0.08, 0.16, t) : mix(0.025, 0.05, t);
        // Always kind=1 (crisp slender cutout blade, persistent!) so no chunky solid tiles ever appear on grass!
        pushPt(wx + leanX * t * t, t * h, wz + leanZ * t * t,
          0, 0.92, 0.22, r, g, b, 1, 7, 0.022, t * 0.55, rng(), 0.92);
      }
    }
  };

  // ===========================================================================
  // 4. TRUE GROUND-HUGGING SCRAMBLING BRAMBLE ARCHITECTURE (ZERO WILLOW/UMBRELLA GAP!)
  // ===========================================================================
  const buildBrambleScrambleLayer = (
    ox: number, oz: number,
    radX: number, radZ: number, peakH: number,
    caneTotal: number,
    slopeBiasZ = 0.0, // Positive = taller in back (-Z), cascading down to ground in front (+Z) like a hillside/verge!
    elevateOverLog = false
  ) => {
    const moundCy = peakH * 0.42;
    const moundRy = peakH * 0.62;

    for (let c = 0; c < caneTotal; c++) {
      // 3 Distinct Natural Cane Tiers (eliminating umbrella-tree undercut!):
      //   - 40% Low Ground-Hugging Creeping Runners (0.14..0.52m tall — roots & blankets straight onto the soil!)
      //   - 42% Mid Billowing Tangled Floricanes (0.50..1.00 * peakH — weaves dense interwoven thicket volume!)
      //   - 18% Sweeping High-Arching Purplish "Hoop Whips" (1.05..1.38 * peakH — iconic blackberry arches leaping overhead!)
      const tierRoll = (c % 10);
      const isLowRunner = tierRoll < 4;
      const isHoopWhip = tierRoll >= 8;
      const isFloricane = (c % 3 !== 0);

      const az = (c / caneTotal) * Math.PI * 2 + rRange(-0.38, 0.38);
      // Scatter rootstocks widely across the footprint (not one central tree trunk!) so foliage hugs ground everywhere!
      const startR = isLowRunner ? rRange(0.28, 0.82) : rRange(0.08, 0.62);
      const sx = ox + Math.cos(az) * radX * startR;
      const sz = oz + Math.sin(az) * radZ * startR;

      // Cross-directional cane travel: canes weave tangentially & diagonally, not just radially outward!
      const travelAng = az + (isLowRunner ? rRange(-1.15, 1.15) : rRange(-0.55, 0.55));
      const spanLen = isHoopWhip ? rRange(2.0, 3.1) : (isLowRunner ? rRange(1.2, 2.2) : rRange(1.5, 2.5));
      const endX = clamp(sx + Math.cos(travelAng) * spanLen, ox - radX * 1.25, ox + radX * 1.25);
      const endZ = clamp(sz + Math.sin(travelAng) * spanLen + slopeBiasZ * rRange(0.2, 0.7), oz - radZ * 1.25, oz + radZ * 1.32);

      // Compute natural hill/verge slope envelope (taller toward back -Z, cascading smoothly down to y=0 at front +Z!)
      const slopeBoost = (zPos: number) => {
        if (Math.abs(slopeBiasZ) < 0.05) return 0.0;
        const zNorm = clamp((oz - zPos) / Math.max(0.8, radZ), -0.8, 1.0);
        return Math.max(0.0, zNorm * slopeBiasZ * 0.65);
      };

      const archH = isLowRunner
        ? rRange(0.18, 0.52)
        : (isHoopWhip ? peakH * rRange(1.06, 1.38) : peakH * rRange(0.56, 0.98));
      const sideCurve = rRange(-0.38, 0.38);
      const segs = isHoopWhip ? 12 : 8;

      const nodes: CaneNode[] = [];
      let vDist = 0;
      let prevX = sx, prevY = 0.02, prevZ = sz;
      const baseRad = isHoopWhip ? rRange(0.016, 0.023) : rRange(0.011, 0.018);

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const bend = Math.sin(t * Math.PI) * sideCurve;
        const cx = mix(sx, endX, t) - Math.sin(travelAng) * bend;
        const cz = mix(sz, endZ, t) + Math.cos(travelAng) * bend;

        // Smooth ground-to-arch-to-ground parabolic trajectory (both ends rooted right into the soil!)
        let cy = Math.sin(Math.pow(t, 0.85) * Math.PI) * (archH + slopeBoost(cz));

        // On Log Hugger, canes physically climb UP and drape RIGHT OVER the fallen log barrel!
        if (elevateOverLog) {
          const dFromLogAxis = Math.abs((cz - oz) * Math.cos(0.16) - (cx - ox) * Math.sin(0.16));
          if (dFromLogAxis < 0.78) {
            const logLift = Math.sqrt(Math.max(0, 1.0 - (dFromLogAxis / 0.78) * (dFromLogAxis / 0.78))) * 0.96;
            cy = Math.max(cy, logLift + 0.08);
          }
        }

        if (s > 0) vDist += Math.hypot(cx - prevX, cy - prevY, cz - prevZ);
        const rCur = mix(baseRad, 0.006, Math.pow(t, 1.15));
        const flex = Math.sin(t * Math.PI) * 0.42 + t * 0.24;
        nodes.push({ x: cx, y: Math.max(0.02, cy), z: cz, r: rCur, flex, v: vDist });

        if (s >= 1 && s <= segs - 1) {
          const [tdx, tdy, tdz] = normalize3(cx - prevX, cy - prevY, cz - prevZ);
          if (!isHoopWhip || s >= 2) {
            anchors.push({
              x: cx, y: Math.max(0.06, cy), z: cz,
              dx: tdx, dy: tdy, dz: tdz,
              flex,
              isHoopWhip,
              isOuter: (isHoopWhip || (!isLowRunner && t > 0.20 && t < 0.92) || (isLowRunner && t > 0.35 && t < 0.85)),
              moundCx: ox, moundCy, moundCz: oz,
              moundRx: radX, moundRy, moundRz: radZ,
            });
          }

          // Fork arched lateral fruiting side-shoots!
          if (!isLowRunner && rng() < (isHoopWhip ? 0.36 : 0.54)) {
            const side = rng() < 0.5 ? 1 : -1;
            const latAz = travelAng + side * rRange(0.65, 1.30);
            const latLen = rRange(0.28, 0.62);
            const latNodes: CaneNode[] = [];
            for (let ls = 0; ls <= 3; ls++) {
              const lf = ls / 3;
              const lx = cx + Math.cos(latAz) * (lf * latLen);
              const ly = Math.max(0.06, cy + Math.sin(lf * Math.PI) * 0.14 - lf * 0.16);
              const lz = cz + Math.sin(latAz) * (lf * latLen);
              latNodes.push({ x: lx, y: ly, z: lz, r: mix(rCur * 0.70, 0.005, lf), flex: flex + lf * 0.20, v: lf * latLen });
              if (ls >= 1) {
                anchors.push({
                  x: lx, y: ly, z: lz,
                  dx: Math.cos(latAz), dy: -0.18, dz: Math.sin(latAz),
                  flex: flex + lf * 0.20,
                  isHoopWhip: false,
                  isOuter: ls >= 2,
                  moundCx: ox, moundCy, moundCz: oz,
                  moundRx: radX, moundRy, moundRz: radZ,
                });
              }
            }
            emitBrambleCane(latNodes, isFloricane, false);
          }
        }
        prevX = cx; prevY = cy; prevZ = cz;
      }

      emitBrambleCane(nodes, isFloricane, isHoopWhip);
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT ECOLOGICAL FORMS (+ CLEANLY SPACED ALL 4 CLEARING!)
  // ===========================================================================
  let centerX = 0, centerY = 0.85, centerZ = 0, radius = 3.5;
  let berryTarget: [number, number, number] = [0.75, 0.92, 1.15];
  let caneTarget: [number, number, number] = [-0.35, 1.25, 0.55];

  const buildHillShoulder = (cx: number, cz: number) => {
    // Cascading asymmetric hill-shoulder bramble wave (taller in back, rolling right down to ground in front — NO green bathmat saucer!)
    buildBrambleScrambleLayer(cx, cz - 0.15, 2.55, 1.95, 1.48, 44, 0.72, false);
    buildBrambleScrambleLayer(cx - 1.45, cz + 0.35, 1.45, 1.25, 1.05, 18, 0.45, false);
    buildBrambleScrambleLayer(cx + 1.50, cz + 0.28, 1.48, 1.28, 1.12, 18, 0.50, false);
    emitSlenderGrassStalks(cx, cz, 2.75, 2.05, 72, true);
  };

  const buildLogHugger = (cx: number, cz: number) => {
    // Proudly visible 6.2m mossy decaying woodland log with peeled amber heartwood, strangled at mid-span & flanks by climbing bramble!
    emitFallenHostLog(cx, cz, 6.2, 0.58, 0.16);
    // Cluster bramble asymmetrically around one shoulder & rear flank so 45% of the mossy log barrel & both cut ends stay unmistakably visible!
    buildBrambleScrambleLayer(cx - 1.05, cz - 0.35, 1.65, 1.35, 1.22, 26, 0.20, true);
    buildBrambleScrambleLayer(cx + 0.85, cz + 0.42, 1.35, 1.15, 0.96, 18, -0.15, true);
    emitSlenderGrassStalks(cx, cz, 2.95, 1.65, 48, false);
  };

  const buildPathVerge = (cx: number, cz: number) => {
    // Elongated cascading footpath-edge blackberry hedge wall rolling straight down onto the ground (ZERO flat green pedestal!)
    buildBrambleScrambleLayer(cx - 2.15, cz, 1.45, 1.22, 1.32, 22, 0.85, false);
    buildBrambleScrambleLayer(cx - 0.72, cz + 0.08, 1.52, 1.28, 1.52, 24, 0.92, false);
    buildBrambleScrambleLayer(cx + 0.78, cz - 0.06, 1.48, 1.24, 1.44, 24, 0.88, false);
    buildBrambleScrambleLayer(cx + 2.18, cz + 0.04, 1.42, 1.18, 1.26, 22, 0.82, false);
    emitSlenderGrassStalks(cx, cz + 0.15, 3.65, 1.45, 58, false);
  };

  const buildScrambleMound = (cx: number, cz: number) => {
    // Low wide ground-hugging woodland-floor blackberry carpet with looping hoop canes (9096, 9098.jpg!)
    buildBrambleScrambleLayer(cx, cz, 2.65, 2.35, 0.98, 44, 0.0, false);
    buildBrambleScrambleLayer(cx - 1.20, cz + 0.62, 1.45, 1.32, 0.78, 18, 0.0, false);
    buildBrambleScrambleLayer(cx + 1.15, cz - 0.58, 1.42, 1.30, 0.84, 18, 0.0, false);
    emitSlenderGrassStalks(cx, cz, 2.85, 2.45, 46, false);
  };

  if (view === 'hill') {
    buildHillShoulder(0, 0);
    centerX = 0; centerY = 0.82; centerZ = 0.08; radius = 3.45;
    berryTarget = [0.75, 0.92, 1.18];
    caneTarget = [-0.35, 1.28, 0.52];
  } else if (view === 'log') {
    buildLogHugger(0, 0);
    centerX = 0; centerY = 0.72; centerZ = 0; radius = 3.55;
    berryTarget = [-0.45, 0.92, 0.88];
    caneTarget = [0.55, 1.08, 0.35];
  } else if (view === 'path') {
    buildPathVerge(0, 0);
    centerX = 0; centerY = 0.88; centerZ = 0.15; radius = 4.20;
    berryTarget = [0.40, 0.98, 1.10];
    caneTarget = [-1.15, 1.22, 0.65];
  } else if (view === 'scramble') {
    buildScrambleMound(0, 0);
    centerX = 0; centerY = 0.58; centerZ = 0; radius = 3.30;
    berryTarget = [0.80, 0.68, 1.02];
    caneTarget = [-0.45, 0.92, 0.42];
  } else {
    // Generous clean separation across all 4 ecological forms!
    buildHillShoulder(-4.85, 2.65);
    buildLogHugger(4.75, 2.55);
    buildPathVerge(2.65, -3.95);
    buildScrambleMound(-4.75, -3.75);
    centerX = 0.0; centerY = 0.82; centerZ = -0.60; radius = 8.1;
    berryTarget = [-4.10, 0.95, 3.85];
    caneTarget = [4.95, 1.05, 2.95];
  }

  // ===========================================================================
  // 6. POPULATE SHINGLED COMPOUND PALMATE LEAVES, BLUSH BLOSSOMS & GLOSSY BLACKBERRIES!
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetLeafPts = view === 'all' ? 235000 : (view === 'path' ? 152000 : 128000);
  const leavesPerAnchor = clamp(Math.round(targetLeafPts / (aCount * 9.5)), 2, 7);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];
    const nLeaves = sh.isHoopWhip ? Math.max(1, Math.floor(leavesPerAnchor * 0.42)) : leavesPerAnchor;

    for (let f = 0; f < nLeaves; f++) {
      const ang = f * golden + rng() * 0.7;
      const distR = rRange(0.03, sh.isHoopWhip ? 0.14 : 0.30);
      const liftY = (rng() - 0.45) * (sh.isHoopWhip ? 0.14 : 0.24);
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.06, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.moundCx) / Math.max(0.5, sh.moundRx),
        (oy - sh.moundCy) / Math.max(0.5, sh.moundRy) + 0.45,
        (oz - sh.moundCz) / Math.max(0.5, sh.moundRz)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.moundCx) / Math.max(0.6, sh.moundRx),
                   (oy - sh.moundCy) / Math.max(0.5, sh.moundRy),
                   (oz - sh.moundCz) / Math.max(0.6, sh.moundRz)),
        0, 1.0
      );
      const heightShade = clamp(oy / 1.75, 0, 1);
      const lightMix = clamp(0.12 + 0.46 * crownDist + 0.42 * heightShade, 0.08, 0.98);
      // Coherent spatial patchiness for Autumn/Winter wine-crimson vs evergreen mosaic (9098.jpg!)
      const patchNoise = fbm3(ox * 1.15, oy * 1.15, oz * 1.15);
      const pSeed = clamp(patchNoise * 0.65 + rng() * 0.35, 0, 1);

      emitPalmateBrambleLeaf(ox, oy, oz, cNx, cNy, cNz, rRange(0.18, 0.28), sh.flex, lightMix, pSeed, rng());
    }

    // Delicate 5-petal blush-pink / white summer flowers
    if (sh.isOuter && !sh.isHoopWhip && rng() < 0.34) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.moundCx) / Math.max(0.5, sh.moundRx),
        (sh.y - sh.moundCy) / Math.max(0.5, sh.moundRy) + 0.55,
        (sh.z - sh.moundCz) / Math.max(0.5, sh.moundRz)
      );
      emitBrambleBlossomPanicle(sh.x, sh.y + 0.05, sh.z, cNx, cNy, cNz, sh.flex, 0.80, rng());
    }

    // Prominent dangling aggregate blackberry panicles (ruby-red & glossy jet-black fruit gleaming on outer shoots!)
    if (sh.isOuter && rng() < (sh.isHoopWhip ? 0.22 : 0.46)) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.moundCx) / Math.max(0.5, sh.moundRx),
        (sh.y - sh.moundCy) / Math.max(0.5, sh.moundRy) + 0.35,
        (sh.z - sh.moundCz) / Math.max(0.5, sh.moundRz)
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
// Shaders — Pixel-ASCII Countryside Sky, Damp Woodland Ground & Pure 3D ASCII Bramble!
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
  vec3 autumnTurf  = mix(vec3(0.24, 0.17, 0.06), vec3(0.40, 0.25, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.15, 0.16, 0.10), vec3(0.24, 0.20, 0.13), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.72);
  col = mix(col, winterTurf, win * 0.65);

  col = mix(col, vec3(0.85, 0.90, 0.97), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  float dapple = 0.74 + 0.26 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.55 + vec2(3.1, -2.4)));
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

// --- 100% Pure 3D ASCII Wild Bramble (Blackberry Thickets) Shader v2 ---
const PURE_BRAMBLE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0=cane/prickle/log,1=leaf,2=blossom,3=blackberry), y=glyphId, z=size, w=flex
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
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.42, 0.88) : 0.52;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC RUBUS FRUTICOSUS SEMI-EVERGREEN MOSAIC & MULTI-STAGE BERRIES ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 2.5) {
      vDiscard = 1.0;
    }

    if (kind > 2.5) {
      // kind=3: Multi-stage ripening aggregate blackberries!
      // At Late Summer (0.56), panicles showcase simultaneous gleaming jet-black & vibrant ruby-red berries (9101, 9095.jpg!)
      float formStart = 0.34 + pSeed * 0.14;
      float grow = smoothstep(formStart, formStart + 0.06, uSeason);
      float drop = 1.0 - smoothstep(0.80 + pSeed * 0.08, 0.90 + pSeed * 0.08, uSeason);
      sizeScale = grow * drop;
      float redStage   = smoothstep(formStart + 0.03, formStart + 0.10, uSeason);
      float blackStage = smoothstep(formStart + 0.11, formStart + 0.21, uSeason);
      vec3 greenBerry = vec3(0.24, 0.44, 0.10);
      vec3 rubyBerry  = vec3(0.82, 0.08, 0.07);
      vec3 blackBerry = aColor;
      albedo = mix(greenBerry, rubyBerry, redStage);
      albedo = mix(albedo, blackBerry, blackStage);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Delicate 5-petal blush-pink / white summer bramble flowers (peak June Bloom 0.34, sparse stragglers by 0.56!)
      float bloom = smoothstep(0.18 + pSeed * 0.05, 0.25 + pSeed * 0.05, uSeason);
      float fade  = 1.0 - smoothstep(0.41 + pSeed * 0.12, 0.50 + pSeed * 0.12, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else {
      // kind=1: SEMI-EVERGREEN compound palmate bramble leaves (9098.jpg!)
      // ~46% of tough leathery leaves persist right through Winter as a rich mosaic of dark forest green,
      // deep oxblood-burgundy wine & warm bronze-ochre (NEVER uniform pastel mauve!)
      float isPersistent = step(0.54, variant);
      float flush = mix(smoothstep(0.06 + pSeed * 0.05, 0.16 + pSeed * 0.05, uSeason), 1.0, isPersistent);
      float fall  = mix(1.0 - smoothstep(0.78 + pSeed * 0.08, 0.90 + pSeed * 0.06, uSeason), 0.92, isPersistent);
      sizeScale = flush * fall;

      float springFresh = smoothstep(0.06, 0.16, uSeason) * (1.0 - smoothstep(0.24, 0.36, uSeason));
      float autMosaic = smoothstep(0.58 + pSeed * 0.08, 0.76 + pSeed * 0.08, uSeason);
      float winHold   = clamp(smoothstep(0.82, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.07, uSeason)), 0.0, 1.0);

      albedo = mix(albedo, vec3(0.10, 0.32, 0.05), springFresh * 0.36);

      // Rich patchy mosaic controlled by spatially coherent pSeed (deep forest green patches STAY green!)
      float patchMask = smoothstep(0.38, 0.72, pSeed);
      vec3 oxbloodWine = vec3(0.24, 0.032, 0.045);
      vec3 russetBronze = vec3(0.36, 0.16, 0.035);
      vec3 autCol = mix(oxbloodWine, russetBronze, smoothstep(0.35, 0.75, fract(variant * 4.7)));
      albedo = mix(albedo, autCol, autMosaic * patchMask * 0.85);
      // In Winter, surviving leaves hold deep dark pine-olive & dark oxblood crimson (no pale lavender!)
      vec3 winCol = mix(vec3(0.025, 0.095, 0.028), vec3(0.16, 0.028, 0.042), patchMask);
      albedo = mix(albedo, winCol, winHold * 0.65);

      if (sizeScale < 0.06) vDiscard = 1.0;
    }
  }

  // --- 2. SPRINGY WHIP-CANE BREEZE SWAY + RAIN WETNESS + SNOW BLANKET ---
  if (flex > 0.001) {
    float phase = pos.x * 1.2 + pos.z * 1.0 + pos.y * 0.9;
    float gust = sin(uTime * (1.8 + uWind * 2.5) + phase) * 0.65
               + sin(uTime * (3.4 + uWind * 3.1) + phase * 1.7) * 0.35;
    float sway = gust * (0.018 + uWind * 0.16) * flex;
    pos.x += sway;
    pos.z += sway * 0.56;
    pos.y -= abs(sway) * 0.08;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.85), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.28, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. VELVETY BRAMBLE LIGHTING + GLOSSY BLACKBERRY DRUPELET SPECULAR GLINTS! ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isBlossom = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isBerry = (kind > 2.5) ? 1.0 : 0.0;

  float sss = (isLeaf + isBlossom) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.18 + 0.22 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 22.0) * 1.15 * (1.0 - snowCoat);

  vec3 leafHemi = mix(vec3(0.010, 0.026, 0.010), uSkyCol * 0.34 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.36;
  vec3 blHemi   = mix(vec3(0.18, 0.18, 0.20), uSkyCol * 0.54 + vec3(0.22, 0.20, 0.20), N.y * 0.5 + 0.5) * 0.62;
  vec3 barkHemi = mix(vec3(0.05, 0.045, 0.045), uSkyCol * 0.38 + vec3(0.08, 0.07, 0.07), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mix(leafHemi, blHemi, isBlossom), barkHemi, (kind < 0.5 || isBerry > 0.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.24, isLeaf + isBlossom);
  vec3 sssTint = mix(vec3(0.24, 0.48, 0.12), vec3(0.58, 0.52, 0.54), isBlossom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.95, 0.96, 1.0) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.30);
  float maxPx = (kind < 0.5) ? 22.0 : ((kind > 2.5) ? 26.0 : 24.0);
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
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.84, vSatin);
      float fgMult = mix(1.22, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36 && ink < 0.34) discard;
      vec3 bgPetal = vColor * 0.78;
      vec3 fgPetal = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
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

  private orbitYaw = 0.36;
  private orbitPitch = 0.20;
  private orbitDist = 6.8;
  private orbitTarget: [number, number, number] = [0, 0.82, 0.08];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BrambleLabState = {
    seed: 20261207,
    view: 'hill',
    seasonPhase: 0.56, // Peak Late Summer (gleaming jet-black & ruby-red blackberries + few late blush blossoms!)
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
    const rng = createRng(91244);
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
      this.orbitYaw = this.state.view === 'path' ? 0.52 : (this.state.view === 'log' ? 0.42 : 0.36);
      this.orbitPitch = 0.20;
      this.orbitDist = r * 1.92;
    } else if (preset === 'berries') {
      this.orbitTarget = [...this.cloud.berryTarget];
      this.orbitYaw = 0.24;
      this.orbitPitch = 0.12;
      this.orbitDist = 1.85;
    } else if (preset === 'canes') {
      this.orbitTarget = [...this.cloud.caneTarget];
      this.orbitYaw = -0.34;
      this.orbitPitch = 0.08;
      this.orbitDist = 1.95;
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
      Math.max(0.28, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Meadow Ground Disc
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
