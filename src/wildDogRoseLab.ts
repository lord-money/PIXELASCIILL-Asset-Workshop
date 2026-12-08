// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #4:
// Wild Dog Rose (Rosa canina)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on canes/thorns/leaves/petals/buds/rose hips:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on smooth flexible green arching canes,
//     hooked crimson-brown rose prickles, deep-rose pointed buds & glossy scarlet oval rose hips;
//     opaque-hearted crisp-edged ASCII cutouts on airy 5-to-7 leaflet odd-pinnate rose fronds
//     and sculptural 5-petal cup-shaped pale-pink / blush-white wild rose blooms with glowing
//     golden-yellow central stamen tufts!
//   - Authentic Rosa canina Architecture & Annual Lifecycle (matching photos 9163-9172.jpg):
//       * Sprawling Green Fountain Canes: Slender, flexible emerald-to-olive green canes shooting
//         upward and arcing gracefully outward/downward with wild airy flowering leader whips
//         extending cleanly above the leafy dome (9163, 9164, 9165, 9170, 9171.jpg).
//       * Hooked Rose Prickles: Broad-based curved rose-crimson to chestnut thorns with pale tips.
//       * Airy Odd-Pinnate Foliage: 5-to-7 small glossy finely serrated oval leaflets along slender
//         red-tinted petioles — light, lacy, deeply shadowed interior to sunlit emerald exterior.
//       * Iconic 5-Petal Wild Rose Blooms (June Rose Bloom 0.22..0.52): Explicitly sculpted 5-petal
//         notched blush-pink to creamy-white star cups with vibrant golden-yellow stamen centers,
//         dotted individually across the sprawling green canes alongside pointed deep-pink buds!
//       * Glossy Oval Scarlet Rose Hips (Late Summer -> Winter 0.50..0.06): Swollen elongated bright
//         orange-scarlet hips hanging cleanly on arching canes as pinnate leaves turn butter-gold
//         and russet in Autumn, persisting into Winter snow!
//   - 4 Distinct Ecological Forms (+ Cleanly Spaced All 4 Meadow Showcase):
//       1. Meadow Fountain: Classic sprawling sunny meadow-border dog-rose mound with cascading canes.
//       2. Hillside Rambler: Asymmetric airy upland-slope wild rose with tall leaping flowering whips.
//       3. Hedgerow Cascade: Elongated country-lane sprawling dog-rose curtain spilling onto grass.
//       4. Briar Arch: Graceful twin-clump rambling bower throwing interlocking flowering cane arches.

export type DogRoseView = 'all' | 'meadow' | 'hillside' | 'cascade' | 'arch';
export type DogRoseWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DogRoseTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DogRoseCamPreset = 'hero' | 'blooms' | 'canes' | 'top';
export type DogRoseAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface DogRoseLabState {
  seed: number;
  view: DogRoseView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: DogRoseWeather;
  timePreset: DogRoseTimePreset;
  camPreset: DogRoseCamPreset;
  asciiMode: DogRoseAsciiMode;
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
//                          0 = flexible green/olive arching canes & curved hooked rose prickles
//                          1 = odd-pinnate 5-to-7 leaflet glossy serrated rose leaves & meadow grass fringe
//                          2 = tightly furled deep rose-pink pointed flower buds (Spring -> Early Summer)
//                          3 = 5-petal blush-pink / creamy-white blooms + glowing golden stamen tuft (0.20..0.52)
//                          4 = glossy oval scarlet-orange rose hips (Late Summer -> Winter 0.48..0.06)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const DOG_ROSE_ASCII_STRIDE = 15;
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

export interface GeneratedDogRoseCloud {
  data: Float32Array;
  pointCount: number;
  caneCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  bloomTarget: [number, number, number];
  caneTarget: [number, number, number];
}

export function generateWildDogRose(seed: number, view: DogRoseView): GeneratedDogRoseCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let caneCount = 0;

  // High detail solo (~180k-245k pts), smooth mobile 60 FPS in All 4 Meadow (~470k pts)
  const dens = view === 'all' ? 0.42 : (view === 'cascade' ? 0.80 : 1.0);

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

  interface RoseShootAnchor {
    x: number; y: number; z: number;
    dx: number; dy: number; dz: number;
    flex: number;
    isWhip: boolean;
    isOuter: boolean;
    boughBias: number;
    clumpCx: number; clumpCy: number; clumpCz: number;
    clumpRx: number; clumpRy: number; clumpRz: number;
  }

  const anchors: RoseShootAnchor[] = [];

  // ===========================================================================
  // 1. SPRAWLING FLEXIBLE GREEN DOG-ROSE CANES + HOOKED CRIMSON-BROWN PRICKLES
  //    (Distinct smooth bright-to-olive green canes, 9165, 9166, 9170.jpg!)
  // ===========================================================================
  const emitDogRoseCane = (nodes: CaneNode[], isWoodyBase: boolean, isWhip: boolean) => {
    if (nodes.length < 2) return;
    caneCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.42, dens));
    const stepL = (isWhip ? 0.025 : 0.032) * invDens;
    const ptSize = isWhip ? 0.025 : 0.029;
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

        const circ = 2 * Math.PI * Math.max(rad, 0.006);
        const around = Math.max(4, Math.min(10, Math.ceil(circ / stepC)));
        const ringPhase = (s * 13 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.14;
          const axJ = (rng() - 0.5) * stepL * 0.88;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const n = 0.88 + rng() * 0.20;
          const sunRed = (ny > 0.20 && !isWoodyBase) ? 0.26 : 0.0;
          let r: number, g: number, bCol: number;
          if (isWoodyBase && cy < 0.85) {
            // Mature lower woody olive-brown / corky-grey stem base
            const barkBlend = clamp((0.85 - cy) * 1.1, 0, 1);
            r = mix(0.14, 0.28, barkBlend) * n;
            g = mix(0.28, 0.23, barkBlend) * n;
            bCol = mix(0.08, 0.14, barkBlend) * n;
          } else {
            // Iconic smooth fresh emerald-olive green Dog Rose arching cane (9165, 9166, 9170.jpg!)
            r = mix(0.11, 0.34, sunRed) * n;
            g = mix(0.32, 0.24, sunRed) * n;
            bCol = mix(0.06, 0.09, sunRed) * n;
          }

          pushPt(cx + dx * axJ + nx * rad, cy + dy * axJ + ny * rad, cz + dz * axJ + nz * rad,
            nx, ny, nz, r, g, bCol, 0, 3, ptSize, clamp(flex, 0, 1), rng(), 0.74);
        }
      }

      // Hooked curved broad-based Rosa canina prickles (crimson-brown base -> sharp pale amber hook, 9166.jpg!)
      const prickleProb = (isWhip ? 0.62 : 0.44) * Math.sqrt(dens);
      if (rng() < prickleProb) {
        const tP = rng();
        const px0 = mix(a.x, b.x, tP), py0 = mix(a.y, b.y, tP), pz0 = mix(a.z, b.z, tP);
        const rad0 = mix(a.r, b.r, tP);
        const pFlex = mix(a.flex, b.flex, tP);
        const thAng = rng() * Math.PI * 2;
        const ca = Math.cos(thAng), sa = Math.sin(thAng);
        const rx = u[0] * ca + v[0] * sa;
        const ry = u[1] * ca + v[1] * sa;
        const rz = u[2] * ca + v[2] * sa;

        const pLen = rRange(0.036, 0.062);
        for (let k = 0; k < 3; k++) {
          const kf = k / 2;
          const hook = -0.16 - kf * kf * 0.56;
          const tx = px0 + rx * (rad0 + pLen * kf) + dx * (pLen * kf * hook);
          const ty = py0 + ry * (rad0 + pLen * kf) + dy * (pLen * kf * hook);
          const tz = pz0 + rz * (rad0 + pLen * kf) + dz * (pLen * kf * hook);
          pushPt(tx, ty, tz, rx, Math.max(0.2, ry), rz,
            mix(0.46, 0.68, kf), mix(0.14, 0.42, kf * kf), mix(0.14, 0.16, kf),
            0, k === 2 ? 15 : 4, mix(0.020, 0.009, kf), pFlex, rng(), 0.78);
        }
      }
    }
  };

  // ===========================================================================
  // 2. AIRY 5-TO-7 LEAFLET ROSE FRONDS, SCULPTURAL 5-PETAL BLUSH BLOOMS,
  //    POINTED ROSE BUDS & GLOSSY SCARLET OVAL ROSE HIPS!
  // ===========================================================================

  // 2A. Lacy Glossy 5-to-7 Leaflet Odd-Pinnate Dog Rose Leaf Frond (9165, 9166, 9169.jpg!)
  const emitDogRosePinnateLeaf = (
    ox: number, oy: number, oz: number,
    outDx: number, outDy: number, outDz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    frondLen: number, flex: number, lightMix: number,
    pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    const [fx, fy, fz] = normalize3(outDx + (rng() - 0.5) * 0.55, clamp(outDy * 0.45 - 0.14, -0.45, 0.40), outDz + (rng() - 0.5) * 0.55);
    const { u } = tangentFrame(fx, fy, fz);
    const [fnx, fny, fnz] = normalize3(cloudNx * 0.58 + (rng() - 0.5) * 0.25, Math.max(0.32, cloudNy * 0.58 + 0.48), cloudNz * 0.58 + (rng() - 0.5) * 0.25);

    // Shadowed petiole core gives crisp depth without creating a heavy solid wall
    const coreT = clamp(Math.pow(lightMix, 2.05) * 0.45, 0, 1);
    pushPt(ox, oy, oz, fnx, fny, fnz,
      mix(0.004, 0.048, coreT), mix(0.018, 0.135, coreT), mix(0.004, 0.024, coreT),
      1, 0, 0.092 * rRange(0.88, 1.12), flex, pSeed, variant);

    // 2 opposite leaflet pairs + 1 terminal leaflet (delicate oval-serrated glossy emerald leaflets, 9166, 9169.jpg!)
    for (let pair = 0; pair < 2; pair++) {
      const along = (pair === 0 ? 0.36 : 0.68) * frondLen;
      const droop = -along * along * 0.20;
      const rx = ox + fx * along, ry = oy + fy * along + droop, rz = oz + fz * along;
      const latLen = frondLen * (pair === 0 ? 0.36 : 0.42);
      for (const side of [-1, 1]) {
        const [ldx, ldy, ldz] = normalize3(fx * 0.35 + u[0] * side * 0.94, fy * 0.3 - 0.12, fz * 0.35 + u[2] * side * 0.94);
        for (let m = 0; m < 2; m++) {
          const tm = (m + 0.45) / 2.0;
          const shadeT = clamp(Math.pow(lightMix, 1.72) * (0.56 + 0.44 * tm), 0, 1);
          const lr = mix(0.008, 0.125, shadeT) * (0.86 + hueVar * 0.24);
          const lg = mix(0.028, 0.305, shadeT) * (0.88 + hueVar * 0.22);
          const lb = mix(0.006, 0.046, shadeT) * (0.86 + hueVar * 0.24);
          pushPt(rx + ldx * (tm * latLen), ry + ldy * (tm * latLen), rz + ldz * (tm * latLen),
            fnx, fny, fnz, lr, lg, lb,
            1, m === 1 ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)] : leafGlyphs[Math.floor(rng() * leafGlyphs.length)],
            m === 0 ? 0.088 : 0.068, flex, pSeed, variant);
        }
      }
    }
    // Terminal serrated oval leaflet
    const tAlong = frondLen * 0.96;
    const tShade = clamp(Math.pow(lightMix, 1.62) * 0.90, 0, 1);
    pushPt(ox + fx * tAlong, oy + fy * tAlong - tAlong * tAlong * 0.20, oz + fz * tAlong,
      fnx, fny, fnz,
      mix(0.010, 0.138, tShade) * (0.86 + hueVar * 0.24),
      mix(0.034, 0.325, tShade) * (0.88 + hueVar * 0.22),
      mix(0.008, 0.052, tShade) * (0.86 + hueVar * 0.24),
      1, 14, 0.080, flex, pSeed, variant);
  };

  // 2B. SIGNATURE SCULPTURAL 5-PETAL WILD DOG ROSE BLOOM (9166, 9168, 9169, 9172.jpg!)
  //     Explicit 5 heart-notched pale-pink/blush-white petals + glowing golden-yellow stamen boss!
  const emitDogRoseBloom = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    bloomRad: number, flex: number, lightMix: number, pSeed: number
  ) => {
    // Face bloom gracefully outward & slightly skyward to catch sunlight (9163, 9164, 9166.jpg!)
    const [fnx, fny, fnz] = normalize3(
      outNx * 0.72 + (rng() - 0.5) * 0.35,
      Math.max(0.28, outNy * 0.58 + 0.45),
      outNz * 0.72 + (rng() - 0.5) * 0.35
    );
    const { u, v } = tangentFrame(fnx, fny, fnz);

    // Push bloom cleanly proud of the foliage so every single 5-petal star pops unmistakably!
    const bx = ox + fnx * 0.10;
    const by = oy + fny * 0.10;
    const bz = oz + fnz * 0.10;

    // Subtle green calyx receptacle behind bloom
    pushPt(bx - fnx * 0.025, by - fny * 0.025, bz - fnz * 0.025,
      -fnx, -fny, -fnz, 0.12, 0.34, 0.06, 3, 0, 0.038, flex, pSeed, 0.05);

    // 1. Glowing Golden-Yellow Central Stamen Tuft (4 tight warm-gold points, 9166, 9169.jpg!)
    const sh = mix(0.84, 1.06, lightMix);
    for (let st = 0; st < 4; st++) {
      const sa = st * 1.5708 + rng() * 0.5;
      const sr = st === 0 ? 0.0 : bloomRad * 0.16;
      const ca = Math.cos(sa), saS = Math.sin(sa);
      const sx = bx + (u[0] * ca + v[0] * saS) * sr + fnx * 0.018;
      const sy = by + (u[1] * ca + v[1] * saS) * sr + fny * 0.018;
      const sz = bz + (u[2] * ca + v[2] * saS) * sr + fnz * 0.018;
      // Warm vibrant golden-amber stamens (variant = 0.12 identifies stamen center!)
      pushPt(sx, sy, sz, fnx, fny, fnz,
        1.00 * sh, 0.84 * sh, 0.14 * sh,
        3, st === 0 ? 0 : 8, st === 0 ? 0.038 : 0.030, flex, pSeed, 0.12);
    }

    // 2. Five Distinct Cup-Shaped Heart-Notched Petals (72° spacing — signature Rosa canina silhouette!)
    //    Natural per-flower color spectrum: 45% soft blush pink, 35% pale shell pink, 20% creamy pink-edged white (9168, 9172.jpg!)
    const pinkRichness = rng();
    const rot0 = rng() * Math.PI * 2;
    const petalGlyphs = [0, 4, 8, 9];

    for (let p = 0; p < 5; p++) {
      const pa = rot0 + (p / 5) * Math.PI * 2 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      // Petal radial direction & side width vector
      const pxDir = u[0] * ca + v[0] * sa;
      const pyDir = u[1] * ca + v[1] * sa;
      const pzDir = u[2] * ca + v[2] * sa;
      const sideX = -u[0] * sa + v[0] * ca;
      const sideY = -u[1] * sa + v[1] * ca;
      const sideZ = -u[2] * sa + v[2] * ca;

      // Inner pale ivory-white petal throat + twin outer blush-pink heart-lobes (forming the authentic notched rose petal!)
      const subOffsets: Array<[number, number, number, number]> = [
        [0.44,  0.00, 0.012, 0.052], // inner silky cream-blush throat
        [0.86, -0.22, 0.028, 0.048], // left notched blush-pink outer lobe
        [0.86,  0.22, 0.028, 0.048], // right notched blush-pink outer lobe
      ];
      for (let m = 0; m < subOffsets.length; m++) {
        const [rFrac, sFrac, cupLift, basePt] = subOffsets[m];
        const dist = bloomRad * rFrac;
        const sideD = bloomRad * sFrac;
        const wx = bx + pxDir * dist + sideX * sideD + fnx * cupLift;
        const wy = by + pyDir * dist + sideY * sideD + fny * cupLift;
        const wz = bz + pzDir * dist + sideZ * sideD + fnz * cupLift;

        // Real dog rose gradient: creamy pale throat -> soft translucent blush-pink outer edge!
        const edgePink = (m === 0 ? 0.18 : 0.85) * mix(0.28, 1.0, pinkRichness);
        const r = mix(1.00, 0.99, edgePink) * sh;
        const g = mix(0.98, 0.72, edgePink) * sh;
        const b = mix(0.95, 0.84, edgePink) * sh;

        const [pnx, pny, pnz] = normalize3(fnx * 0.85 + pxDir * 0.25, Math.max(0.25, fny * 0.85 + pyDir * 0.25), fnz * 0.85 + pzDir * 0.25);
        pushPt(wx, wy, wz, pnx, pny, pnz, r, g, b,
          3, petalGlyphs[(p + m) % petalGlyphs.length],
          basePt * (bloomRad / 0.095), flex, pSeed, 0.85);
      }
    }
  };

  // 2C. Tightly Furled Deep Rose-Pink Pointed Dog Rose Bud (9164, 9172.jpg!)
  const emitDogRoseBud = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    flex: number, pSeed: number
  ) => {
    const bx = ox + outNx * 0.09, by = oy + outNy * 0.09 + 0.02, bz = oz + outNz * 0.09;
    // Green calyx cup + deeper rose-pink furled tip
    pushPt(bx, by, bz, outNx, Math.max(0.3, outNy), outNz, 0.14, 0.36, 0.07, 2, 3, 0.036, flex, pSeed, 0.25);
    pushPt(bx + outNx * 0.025, by + outNy * 0.025 + 0.025, bz + outNz * 0.025,
      outNx, Math.max(0.4, outNy), outNz, 0.96, 0.44, 0.62, 2, 15, 0.044, flex, pSeed, 0.90);
  };

  // 2D. Glossy Oval Scarlet-Orange Wild Rose Hips (Autumn -> Winter persistence!)
  const emitRoseHipCluster = (
    ox: number, oy: number, oz: number,
    outNx: number, outNy: number, outNz: number,
    flex: number, pSeed: number
  ) => {
    const nHips = rng() < 0.58 ? 3 : 2;
    const { u, v } = tangentFrame(outNx, outNy, outNz);
    for (let h = 0; h < nHips; h++) {
      const a = h * 2.15 + rng() * 0.5;
      const dist = 0.04 + h * 0.022;
      const hx = ox + outNx * 0.08 + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * dist;
      const hy = oy + outNy * 0.04 - 0.02 - h * 0.020;
      const hz = oz + outNz * 0.08 + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * dist;
      // Elongated 3-point glossy oval rose hip + tiny dark calyx beak at bottom tip!
      for (let m = 0; m < 3; m++) {
        const tm = m / 2;
        const py = hy - tm * 0.056;
        const isTip = (m === 2);
        pushPt(hx, py, hz, outNx * 0.5, 0.72, outNz * 0.5,
          isTip ? 0.14 : 0.88,
          isTip ? 0.10 : mix(0.22, 0.10, tm),
          isTip ? 0.06 : 0.05,
          4, isTip ? 15 : 0, isTip ? 0.020 : mix(0.034, 0.040, Math.sin(tm * Math.PI)),
          clamp(flex + 0.06, 0.10, 0.95), pSeed, isTip ? 0.30 : 0.90);
      }
    }
  };

  // ===========================================================================
  // 3. DELICATE SUNNY MEADOW GRASS FRINGE (ALL kind=1 slender cutouts — ZERO brown blocks!)
  // ===========================================================================
  const emitMeadowGrassSkirt = (cx: number, cz: number, radX: number, radZ: number, count: number) => {
    const nTufts = Math.round(count * dens);
    for (let i = 0; i < nTufts; i++) {
      const a = rng() * Math.PI * 2;
      const rf = rRange(0.58, 1.15);
      const wx = cx + Math.cos(a) * radX * rf;
      const wz = cz + Math.sin(a) * radZ * rf;
      const h = rRange(0.26, 0.64);
      const leanX = rRange(-0.18, 0.18), leanZ = rRange(-0.18, 0.18);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sh = mix(0.55, 1.16, t);
        pushPt(wx + leanX * t * t, t * h, wz + leanZ * t * t, 0, 0.92, 0.22,
          0.042 * sh, 0.26 * sh, 0.032 * sh, 1, 7, 0.024, t * 0.50, rng(), 0.86);
      }
    }
  };

  // ===========================================================================
  // 4. SPRAWLING ARCHING FOUNTAIN DOG-ROSE CLUMP BUILDER (9163, 9164, 9170, 9171.jpg!)
  // ===========================================================================
  const buildDogRoseFountain = (
    ox: number, oz: number,
    radX: number, radZ: number, peakH: number,
    caneTotal: number,
    windLeanX = 0.0, windLeanZ = 0.0,
    cascadeFrontZ = 0.0
  ) => {
    const clumpCy = peakH * 0.46;
    const clumpRy = peakH * 0.56;

    for (let c = 0; c < caneTotal; c++) {
      // 3 Natural Rosa canina Cane Tiers:
      //   - 22% Wild High-Arching Leader Whips leaping gracefully above the dome (9163, 9164, 9170.jpg!)
      //   - 48% Mid Arching Fountain Canes forming the billowing leafy flowering dome
      //   - 30% Low Cascading Skirt Canes spilling right down into the sunny meadow grass (9171.jpg!)
      const mod = c % 10;
      const isWhip = mod < 2;
      const isSkirt = mod >= 7;

      const az = (c / caneTotal) * Math.PI * 2 + rRange(-0.34, 0.34);
      const startR = rRange(0.04, 0.32);
      const sx = ox + Math.cos(az) * radX * startR;
      const sz = oz + Math.sin(az) * radZ * startR;

      const span = isWhip ? rRange(1.02, 1.38) : (isSkirt ? rRange(0.88, 1.18) : rRange(0.68, 1.02));
      const endX = ox + Math.cos(az) * radX * span + windLeanX * rRange(0.4, 1.0);
      const endZ = oz + Math.sin(az) * radZ * span + windLeanZ * rRange(0.4, 1.0) + cascadeFrontZ * rRange(0.2, 0.9);
      const archH = isWhip
        ? peakH * rRange(1.02, 1.34)
        : (isSkirt ? peakH * rRange(0.44, 0.72) : peakH * rRange(0.68, 1.02));
      const endY = isWhip ? peakH * rRange(0.48, 0.86) : (isSkirt ? rRange(0.08, 0.36) : peakH * rRange(0.24, 0.56));

      const sideWave = rRange(-0.32, 0.32);
      const segs = isWhip ? 11 : 8;
      const boughBias = rRange(-0.18, 0.18);
      const baseRad = isWhip ? rRange(0.015, 0.022) : rRange(0.017, 0.028);

      const nodes: CaneNode[] = [];
      let vDist = 0;
      let prevX = sx, prevY = -0.04, prevZ = sz;

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const bend = Math.sin(t * Math.PI) * sideWave;
        const cx = mix(sx, endX, t) - Math.sin(az) * bend;
        const cz = mix(sz, endZ, t) + Math.cos(az) * bend;
        // Graceful fountain arch: climbs steeply at base, curves over, drapes down gracefully at tip!
        const cy = mix(-0.04, endY, Math.pow(t, 1.15)) + Math.sin(Math.pow(t, 0.78) * Math.PI) * archH;

        if (s > 0) vDist += Math.hypot(cx - prevX, cy - prevY, cz - prevZ);
        const rCur = mix(baseRad, 0.006, Math.pow(t, 1.15));
        const flex = Math.pow(t, 0.90) * (isWhip ? 0.88 : 0.65);
        nodes.push({ x: cx, y: Math.max(0.02, cy), z: cz, r: rCur, flex, v: vDist });

        if (s >= 2) {
          const [tdx, tdy, tdz] = normalize3(cx - prevX, cy - prevY, cz - prevZ);
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, radX), (cy - clumpCy) / Math.max(0.5, clumpRy), (cz - oz) / Math.max(0.6, radZ));
          anchors.push({
            x: cx, y: Math.max(0.14, cy), z: cz,
            dx: tdx, dy: tdy, dz: tdz,
            flex, isWhip,
            isOuter: dNorm > 0.48 || isWhip || s >= segs - 1,
            boughBias,
            clumpCx: ox, clumpCy, clumpCz: oz,
            clumpRx: radX, clumpRy, clumpRz: radZ,
          });

          // Fork short graceful lateral flowering side-shoots along the arching cane (9165.jpg!)
          if (s <= segs - 1 && rng() < (isWhip ? 0.44 : 0.60)) {
            const side = rng() < 0.5 ? 1 : -1;
            const latAz = az + side * rRange(0.58, 1.25);
            const latLen = rRange(0.28, 0.62);
            const latNodes: CaneNode[] = [];
            for (let ls = 0; ls <= 3; ls++) {
              const lf = ls / 3;
              const lx = cx + Math.cos(latAz) * (lf * latLen);
              const ly = Math.max(0.12, cy + Math.sin(lf * Math.PI) * 0.16 - lf * 0.14);
              const lz = cz + Math.sin(latAz) * (lf * latLen);
              latNodes.push({ x: lx, y: ly, z: lz, r: mix(rCur * 0.68, 0.005, lf), flex: clamp(flex + lf * 0.20, 0, 0.95), v: lf * latLen });
              if (ls >= 1) {
                anchors.push({
                  x: lx, y: ly, z: lz,
                  dx: Math.cos(latAz), dy: -0.10, dz: Math.sin(latAz),
                  flex: clamp(flex + lf * 0.20, 0, 0.95),
                  isWhip: false,
                  isOuter: ls >= 2,
                  boughBias,
                  clumpCx: ox, clumpCy, clumpCz: oz,
                  clumpRx: radX, clumpRy, clumpRz: radZ,
                });
              }
            }
            emitDogRoseCane(latNodes, false, false);
          }
        }
        prevX = cx; prevY = cy; prevZ = cz;
      }

      emitDogRoseCane(nodes, !isWhip, isWhip);
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT ECOLOGICAL FORMS (+ CLEANLY SPACED ALL 4 MEADOW!)
  // ===========================================================================
  let centerX = 0, centerY = 1.25, centerZ = 0, radius = 3.6;
  let bloomTarget: [number, number, number] = [0.75, 1.48, 1.15];
  let caneTarget: [number, number, number] = [-0.45, 1.15, 0.75];

  const buildMeadowFountain = (cx: number, cz: number) => {
    // Classic billowing sprawling sunny meadow-border wild dog rose (9163, 9170, 9172.jpg!)
    buildDogRoseFountain(cx, cz, 1.95, 1.85, 2.35, 34, 0.08, 0.04, 0.15);
    buildDogRoseFountain(cx - 0.85, cz + 0.35, 1.25, 1.18, 1.75, 16, -0.06, 0.06, 0.10);
    buildDogRoseFountain(cx + 0.92, cz - 0.28, 1.28, 1.15, 1.88, 16, 0.10, -0.04, 0.10);
    emitMeadowGrassSkirt(cx, cz, 2.55, 2.15, 68);
  };

  const buildHillsideRambler = (cx: number, cz: number) => {
    // Asymmetric airy mountain-meadow rambler with dramatic skyward arching whip-canes (9164.jpg!)
    buildDogRoseFountain(cx, cz, 1.85, 1.65, 2.65, 30, 0.36, 0.14, 0.30);
    buildDogRoseFountain(cx + 0.98, cz + 0.38, 1.32, 1.18, 1.82, 18, 0.32, 0.16, 0.25);
    emitMeadowGrassSkirt(cx + 0.25, cz + 0.15, 2.55, 1.95, 58);
  };

  const buildHedgerowCascade = (cx: number, cz: number) => {
    // Elongated country-lane sprawling dog-rose border spilling blooming green canes down onto the grass (9167, 9171.jpg!)
    buildDogRoseFountain(cx - 2.15, cz, 1.38, 1.22, 2.25, 20, 0.05, 0.12, 0.55);
    buildDogRoseFountain(cx - 0.72, cz + 0.08, 1.48, 1.28, 2.52, 22, 0.02, 0.14, 0.62);
    buildDogRoseFountain(cx + 0.78, cz - 0.06, 1.44, 1.26, 2.42, 22, -0.03, 0.12, 0.58);
    buildDogRoseFountain(cx + 2.18, cz + 0.04, 1.36, 1.20, 2.15, 20, 0.06, 0.10, 0.52);
    emitMeadowGrassSkirt(cx, cz + 0.25, 3.75, 1.65, 72);
  };

  const buildBriarArch = (cx: number, cz: number) => {
    // Graceful twin-clump rambling dog rose throwing long interlocking flowering green cane arches overhead (9165, 9170.jpg!)
    buildDogRoseFountain(cx - 1.22, cz, 1.45, 1.35, 2.38, 24, 0.42, 0.04, 0.0);
    buildDogRoseFountain(cx + 1.22, cz, 1.45, 1.35, 2.32, 24, -0.42, -0.04, 0.0);
    // 6 sweeping flowering bridge-canes arching cleanly over the center gap!
    for (let a = 0; a < 6; a++) {
      const side = (a % 2 === 0) ? -1 : 1;
      const sx = cx + side * rRange(1.05, 1.45);
      const ex = cx - side * rRange(0.75, 1.35);
      const zOff = rRange(-0.55, 0.55);
      const hPeak = rRange(2.15, 2.75);
      const nodes: CaneNode[] = [];
      let prevX = sx, prevY = 0.05, prevZ = cz + zOff, vDist = 0;
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const bx = mix(sx, ex, t);
        const bz = cz + zOff + Math.sin(t * Math.PI) * rRange(-0.22, 0.22);
        const by = 0.05 + Math.sin(t * Math.PI) * hPeak;
        if (s > 0) vDist += Math.hypot(bx - prevX, by - prevY, bz - prevZ);
        nodes.push({ x: bx, y: by, z: bz, r: mix(0.018, 0.008, t), flex: Math.sin(t * Math.PI) * 0.65, v: vDist });
        if (s >= 2 && s <= 8) {
          const [tdx, tdy, tdz] = normalize3(bx - prevX, by - prevY, bz - prevZ);
          anchors.push({
            x: bx, y: by, z: bz, dx: tdx, dy: tdy, dz: tdz,
            flex: Math.sin(t * Math.PI) * 0.65,
            isWhip: true, isOuter: true, boughBias: 0.12,
            clumpCx: cx, clumpCy: 1.35, clumpCz: cz,
            clumpRx: 2.3, clumpRy: 1.5, clumpRz: 1.4,
          });
        }
        prevX = bx; prevY = by; prevZ = bz;
      }
      emitDogRoseCane(nodes, false, true);
    }
    emitMeadowGrassSkirt(cx, cz, 2.75, 1.85, 58);
  };

  if (view === 'meadow') {
    buildMeadowFountain(0, 0);
    centerX = 0; centerY = 1.25; centerZ = 0.08; radius = 3.55;
    bloomTarget = [0.85, 1.45, 1.25];
    caneTarget = [-0.55, 1.05, 0.85];
  } else if (view === 'hillside') {
    buildHillsideRambler(0, 0);
    centerX = 0.35; centerY = 1.38; centerZ = 0.15; radius = 3.65;
    bloomTarget = [0.95, 1.65, 1.15];
    caneTarget = [-0.25, 1.22, 0.65];
  } else if (view === 'cascade') {
    buildHedgerowCascade(0, 0);
    centerX = 0; centerY = 1.32; centerZ = 0.25; radius = 4.45;
    bloomTarget = [0.55, 1.48, 1.35];
    caneTarget = [-1.25, 1.12, 0.95];
  } else if (view === 'arch') {
    buildBriarArch(0, 0);
    centerX = 0; centerY = 1.32; centerZ = 0; radius = 3.85;
    bloomTarget = [0.15, 2.15, 0.45];
    caneTarget = [-0.85, 1.15, 0.55];
  } else {
    buildMeadowFountain(-4.75, 2.65);
    buildHillsideRambler(4.65, 2.55);
    buildHedgerowCascade(2.55, -3.95);
    buildBriarArch(-4.65, -3.65);
    centerX = 0.0; centerY = 1.32; centerZ = -0.55; radius = 8.4;
    bloomTarget = [-3.90, 1.45, 3.85];
    caneTarget = [-4.50, 2.10, -3.20];
  }

  // ===========================================================================
  // 6. POPULATE LACY ODD-PINNATE ROSE FOLIAGE, INDIVIDUAL 5-PETAL BLUSH BLOOMS,
  //    DEEP-PINK POINTED BUDS & GLOSSY SCARLET OVAL ROSE HIPS!
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetLeafPts = view === 'all' ? 230000 : (view === 'cascade' ? 148000 : 122000);
  const frondsPerAnchor = clamp(Math.round(targetLeafPts / (aCount * 10.0)), 2, 7);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];
    const nFronds = sh.isWhip ? Math.max(1, Math.floor(frondsPerAnchor * 0.58)) : frondsPerAnchor;

    for (let f = 0; f < nFronds; f++) {
      const ang = f * golden + rng() * 0.65;
      const distR = rRange(0.02, sh.isWhip ? 0.16 : 0.28);
      const liftY = (rng() - 0.44) * (sh.isWhip ? 0.16 : 0.24);
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.14, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.38,
        (oz - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.clumpCx) / Math.max(0.6, sh.clumpRx),
                   (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRy),
                   (oz - sh.clumpCz) / Math.max(0.6, sh.clumpRz)),
        0, 1.0
      );
      const heightShade = clamp(oy / 2.6, 0, 1);
      const lightMix = clamp(0.08 + 0.48 * crownDist + 0.44 * heightShade + sh.boughBias, 0.05, 0.99);
      const pSeed = clamp(lightMix * 0.45 + rng() * 0.55, 0, 1);

      emitDogRosePinnateLeaf(ox, oy, oz, sh.dx, sh.dy, sh.dz, cNx, cNy, cNz, rRange(0.20, 0.32), sh.flex, lightMix, pSeed, rng());
    }

    // Dotted individual 5-petal blush-pink blooms, deep-pink pointed buds & Autumn scarlet rose hips!
    if (sh.isOuter) {
      const [cNx, cNy, cNz] = normalize3(
        (sh.x - sh.clumpCx) / Math.max(0.5, sh.clumpRx),
        (sh.y - sh.clumpCy) / Math.max(0.5, sh.clumpRy) + 0.42,
        (sh.z - sh.clumpCz) / Math.max(0.5, sh.clumpRz)
      );
      const bloomChance = sh.isWhip ? 0.34 : 0.30;
      if (rng() < bloomChance) {
        const pSeed = rng();
        // Individual 5-petal wild rose (occasionally paired with a second bloom on a short twin stalk!)
        emitDogRoseBloom(sh.x, sh.y, sh.z, cNx, cNy, cNz, rRange(0.082, 0.116), sh.flex, 0.88, pSeed);
        if (rng() < 0.28) {
          emitDogRoseBloom(
            sh.x + (rng() - 0.5) * 0.20, sh.y + (rng() - 0.3) * 0.16, sh.z + (rng() - 0.5) * 0.20,
            cNx, cNy, cNz, rRange(0.074, 0.104), sh.flex, 0.86, rng()
          );
        }
        // Matching Autumn/Winter glossy scarlet rose hip cluster forming after petals fall!
        emitRoseHipCluster(sh.x, sh.y, sh.z, cNx, cNy, cNz, sh.flex, pSeed);
      } else if (rng() < 0.20) {
        // Pointed deep rose-pink flower buds (9164, 9172.jpg!)
        emitDogRoseBud(sh.x, sh.y, sh.z, cNx, cNy, cNz, sh.flex, rng());
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / DOG_ROSE_ASCII_STRIDE,
    caneCount,
    centerX,
    centerY,
    centerZ,
    radius,
    bloomTarget,
    caneTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Sunny Meadow Sky, Meadow Border Ground & Pure 3D ASCII Dog Rose!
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

  vec3 sunnyMeadow = mix(vec3(0.065, 0.27, 0.048), vec3(0.22, 0.43, 0.075), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.28, 0.20, 0.06), vec3(0.46, 0.30, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.16, 0.17, 0.10), vec3(0.26, 0.22, 0.13), n1);

  vec3 col = mix(sunnyMeadow, autumnTurf, aut * 0.72);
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

// --- 100% Pure 3D ASCII Wild Dog Rose (Rosa canina) Shader ---
const PURE_DOG_ROSE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0=cane/thorn,1=leaf,2=bud,3=5-petal bloom,4=rose hip), y=glyphId, z=size, w=flex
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
  vSatin = (kind < 0.5 || kind > 3.5 || (kind > 1.5 && kind < 2.5)) ? clamp(variant, 0.44, 0.90) : 0.52;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC ROSA CANINA ANNUAL LIFECYCLE ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 3.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // kind=4: Glossy Oval Scarlet-Orange Rose Hips (ripen Late Summer -> persist through Winter!)
      float grow = smoothstep(0.46 + pSeed * 0.05, 0.56 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.03 + pSeed * 0.03, 0.09 + pSeed * 0.03, uSeason);
      float winHold = step(0.45, uSeason);
      sizeScale = mix(drop, grow, winHold);
      float ripen = smoothstep(0.52 + pSeed * 0.05, 0.68 + pSeed * 0.05, uSeason);
      if (uSeason < 0.15) ripen = 1.0; // Deep glossy scarlet-crimson through Winter!
      if (variant > 0.45) {
        vec3 greenHip  = vec3(0.28, 0.48, 0.12);
        vec3 orangeHip = vec3(0.92, 0.36, 0.06);
        albedo = mix(greenHip, orangeHip, smoothstep(0.0, 0.55, ripen));
        albedo = mix(albedo, aColor, smoothstep(0.45, 1.0, ripen));
      }
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Sculptural 5-Petal Soft Pale-Pink Wild Rose Blooms (peak June Rose Bloom 0.20..0.52!)
      float bloom = smoothstep(0.18 + pSeed * 0.05, 0.25 + pSeed * 0.05, uSeason);
      float fade  = 1.0 - smoothstep(0.44 + pSeed * 0.07, 0.53 + pSeed * 0.07, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Tightly Furled Deep Rose-Pink Pointed Flower Buds (Spring -> Early Summer 0.12..0.42!)
      float swell = smoothstep(0.12 + pSeed * 0.04, 0.19 + pSeed * 0.04, uSeason);
      float open  = 1.0 - smoothstep(0.34 + pSeed * 0.06, 0.44 + pSeed * 0.06, uSeason);
      sizeScale = swell * open;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      // kind=1: Odd-Pinnate Glossy Serrated Rose Leaves (Spring flush -> golden/russet Autumn!)
      float flush = smoothstep(0.06 + pSeed * 0.04, 0.15 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.76 + pSeed * 0.07, 0.88 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngCopper = smoothstep(0.06, 0.14, uSeason) * (1.0 - smoothstep(0.20, 0.30, uSeason));
      float autColor = smoothstep(0.58 + pSeed * 0.06, 0.74 + pSeed * 0.06, uSeason);
      // Young dog rose spring shoots have a delicate fresh emerald & subtle bronze-red tint
      albedo = mix(albedo, vec3(0.18, 0.38, 0.07), youngCopper * 0.34);
      vec3 autCol = mix(vec3(0.78, 0.58, 0.07), vec3(0.62, 0.18, 0.06), variant);
      albedo = mix(albedo, autCol, autColor * 0.88);
      if (sizeScale < 0.06) vDiscard = 1.0;
    }
  }

  // --- 2. GRACEFUL WHIP-CANE MEADOW BREEZE SWAY + RAIN WETNESS + SNOW PILLOWS ---
  if (flex > 0.001) {
    float phase = pos.x * 1.05 + pos.z * 0.95 + pos.y * 0.75;
    float gust = sin(uTime * (1.7 + uWind * 2.4) + phase) * 0.65
               + sin(uTime * (3.2 + uWind * 3.0) + phase * 1.7) * 0.35;
    float sway = gust * (0.022 + uWind * 0.17) * flex;
    pos.x += sway;
    pos.z += sway * 0.58;
    pos.y -= abs(sway) * 0.08;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.72 : 0.85), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.74, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. SUNNY MEADOW LIGHTING + TRANSLUCENT BLUSH PETAL GLOW + GLOSSY ROSE HIPS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isLeaf = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isBloom = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isHip = (kind > 3.5 && variant > 0.45) ? 1.0 : 0.0;

  float sss = (isLeaf + isBloom) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.5) * (0.20 + 0.24 * flex) + (1.0 - ndl) * 0.14) * max(L.y + 0.22, 0.0);
  float hipSpec = isHip * pow(max(dot(N, H), 0.0), 24.0) * 1.25 * (1.0 - snowCoat);

  vec3 leafHemi  = mix(vec3(0.010, 0.028, 0.008), uSkyCol * 0.36 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 bloomHemi = mix(vec3(0.32, 0.26, 0.30), uSkyCol * 0.58 + vec3(0.34, 0.28, 0.32), N.y * 0.5 + 0.5) * 0.78;
  vec3 caneHemi  = mix(vec3(0.04, 0.06, 0.03), uSkyCol * 0.40 + vec3(0.06, 0.09, 0.04), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mix(leafHemi, bloomHemi, isBloom), caneHemi, (kind < 0.5 || kind > 3.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.80 + wrapNdl * 0.26, isLeaf + isBloom);
  vec3 sssTint = mix(vec3(0.24, 0.52, 0.10), vec3(0.76, 0.54, 0.62), isBloom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(1.0, 0.96, 0.92) * hipSpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.30);
  float maxPx = (kind < 0.5 || kind > 3.5) ? 22.0 : 20.0;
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

const PURE_DOG_ROSE_FS = `#version 300 es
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

    if (vKind < 0.5 || vKind > 3.5 || (vKind > 1.5 && vKind < 2.5)) {
      // Satin-aware solid opaque cells for green canes, curved thorns, rose buds & glossy scarlet rose hips!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.48, 0.84, vSatin);
      float fgMult = mix(1.22, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 2.5) {
      // Silky 5-petal Dog Rose petal & golden stamen center: soft rounded translucent petal backing + luminous highlight!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36 && ink < 0.32) discard;
      vec3 bgPetal = vColor * 0.88;
      vec3 fgPetal = min(vColor * 1.12 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
    } else {
      // Glossy serrated odd-pinnate rose leaflet: opaque core + crisp ASCII serrated rim!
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
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode < 1.5) {
    // Drifting soft pale-pink wild rose petals in sunny meadow breeze!
    float t = fract(ph + uTime * 0.13);
    p.y = mix(3.4, 0.0, t);
    p.x += sin(uTime * 1.6 + ph * 22.0) * 0.8 + t * (0.9 + uWind * 2.4);
    p.z += cos(uTime * 1.3 + ph * 16.0) * 0.6;
    vColor = vec3(0.99, 0.84, 0.90);
    vGlyphId = 9.0;
    gl_PointSize = clamp((0.072 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.0, 6.5);
  } else if (uMode < 2.5) {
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

export class WildDogRoseLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: DogRoseLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private roseProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private roseVao: WebGLVertexArrayObject;
  private roseVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 750;

  private cloud: GeneratedDogRoseCloud;

  private orbitYaw = 0.36;
  private orbitPitch = 0.18;
  private orbitDist = 7.0;
  private orbitTarget: [number, number, number] = [0, 1.25, 0.08];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: DogRoseLabState = {
    seed: 20261208,
    view: 'meadow',
    seasonPhase: 0.34, // Peak June Wild Rose Bloom (soft pale-pink 5-petal stars + deep-pink buds!)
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

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: DogRoseLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Wild Dog Rose Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.roseProg = compileProgram(gl, PURE_DOG_ROSE_VS, PURE_DOG_ROSE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.roseVao = mkVao();
    this.roseVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateWildDogRose(this.state.seed, this.state.view);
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
    const rng = createRng(95812);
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
    const strideBytes = DOG_ROSE_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.roseVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.roseVbo);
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

  public regenerate(newSeed?: number, newView?: DogRoseView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWildDogRose(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: DogRoseView): void {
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

  public setWeather(w: DogRoseWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: DogRoseTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: DogRoseAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: DogRoseCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = this.state.view === 'cascade' ? 0.52 : 0.36;
      this.orbitPitch = 0.18;
      this.orbitDist = r * 1.92;
    } else if (preset === 'blooms') {
      this.orbitTarget = [...this.cloud.bloomTarget];
      this.orbitYaw = 0.24;
      this.orbitPitch = 0.16;
      this.orbitDist = 2.05;
    } else if (preset === 'canes') {
      this.orbitTarget = [...this.cloud.caneTarget];
      this.orbitYaw = -0.32;
      this.orbitPitch = 0.08;
      this.orbitDist = 2.15;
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

    // 2. Sunny Meadow Ground Disc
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

    // 3. 100% Pure 3D ASCII Wild Dog Rose Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.roseProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.roseProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.roseProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.roseProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.roseProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.roseProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.roseProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.roseProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.roseVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Drifting Blush Rose Petals OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.bareSkeleton && this.state.seasonPhase > 0.22 && this.state.seasonPhase < 0.50) pMode = 1.0;

    if (pMode > 0.5) {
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
      gl.drawArrays(gl.POINTS, 0, pMode < 1.5 ? 180 : this.partCount);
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
