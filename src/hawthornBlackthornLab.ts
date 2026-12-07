// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #1 (v2 Ultra-Hyper-Realistic):
// Hawthorn (Crataegus monogyna) & Blackthorn (Prunus spinosa) Bushes
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Hedgerow Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on shrubs/stems/thorns/foliage/blossoms/berries/outcrops:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on gnarled woody stems, sharp thorns,
//     crimson haws, dusty blue-black sloes & layered granite crags, pillowy creamy-white foaming
//     blossom corymb clusters, and lush deeply-shadowed dark-emerald hedgerow foliage!
//   - Real Botanical Dual-Species Phenology (matching reference photos 9073-9082.jpg):
//       * Blackthorn (Prunus spinosa):
//           - Early Spring (0.04..0.19): BLOSSOMS BEFORE LEAVES! Snow-white starry blossom drifts
//             hugging tightly along jagged near-black thorny twigs (9074, 9076, 9078.jpg).
//           - Late Spring/Summer (0.22..0.58): Dense dark matte-green thorny thicket.
//           - Autumn (0.60..0.84): Golden-ochre/russet foliage + clusters of dusty blue-black sloes.
//           - Winter (0.86..0.04): Impenetrable tangled jet-black thorny lattice + frosted sloes.
//       * Hawthorn (Crataegus monogyna — "May Blossom"):
//           - Early Spring (0.08..0.18): Fresh emerald lobed leaves flush FIRST.
//           - May Bloom (0.14..0.33): Plump foaming creamy-white corymb bouquets with rosy-pink
//             stamen eyes billowing over arching dark-green hedgerow domes (9073, 9075, 9080, 9081.jpg).
//           - Summer (0.34..0.58): Dense, deeply-lobed glossy dark-green hedgerow mound.
//           - Autumn (0.60..0.86): Fiery amber-bronze-crimson leaves + glossy scarlet-red haws.
//           - Winter (0.88..0.08): Gnarled grey-brown thorny skeleton + persistent winter haws & snow.
//   - 4 Radically Distinct Structural Forms (+ Cleanly Spaced All 4 Meadow Showcase):
//       1. Hedgerow Bank: Elongated country-lane mixed Hawthorn & Blackthorn hedge on a lush grassy
//          verge bank with lacy white cow-parsley umbels & golden meadow buttercups (9073, 9075, 9079.jpg).
//       2. Hawthorn Mound: Billowing multi-stemmed English Hawthorn dome with gnarled lower woody stems
//          peeking beneath a cascading dark-emerald & creamy-white blossom skirt (9073, 9081.jpg).
//       3. Blackthorn Thicket: Wild spiky jet-black tangled bramble-hedge bursting with early snow-white bloom.
//       4. Outcrop Bush: Wind-sculpted twin-clump hilltop Hawthorn gripping jagged layered silver-grey
//          granite crag slabs & mossy crevices (9082.jpg).

export type ThornBushView = 'all' | 'hawthorn' | 'blackthorn' | 'outcrop' | 'hedgerow';
export type ThornWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type ThornTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type ThornCamPreset = 'hero' | 'blossom' | 'thorns' | 'top';
export type ThornAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface ThornBushLabState {
  seed: number;
  view: ThornBushView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: ThornWeather;
  timePreset: ThornTimePreset;
  camPreset: ThornCamPreset;
  asciiMode: ThornAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = gnarled bark / thorny twigs / granite crag rock / verge turf
//                          1 = Hawthorn deeply-lobed leaves (flushes early, fiery amber/crimson in Autumn)
//                          2 = Blackthorn dark matte leaves (flushes AFTER bloom, ochre/russet in Autumn)
//                          3 = Hawthorn creamy-white May-blossom corymbs (0.14..0.33) + verge cow-parsley
//                          4 = Blackthorn pure snow-white early-spring blossoms (0.04..0.19, before leaves!)
//                          5 = Hawthorn glossy crimson haws (Autumn/Winter)
//                          6 = Blackthorn dusty glaucous blue-black sloes (Autumn/Winter)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const THORN_ASCII_STRIDE = 15;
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

export interface GeneratedThornBushCloud {
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  blossomTarget: [number, number, number];
  thornTarget: [number, number, number];
}

export function generateHawthornBlackthorn(seed: number, view: ThornBushView): GeneratedThornBushCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let branchCount = 0;

  // Smart density scaling so solo views are ultra-rich (~150k-230k pts) and All 4 Meadow runs locked 60 FPS (~340k pts)!
  const dens = view === 'all' ? 0.36 : (view === 'hedgerow' ? 0.70 : 1.0);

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
    isBlackthorn: boolean;
    isOuter: boolean;
    isLeader: boolean;
    clumpCx: number; clumpCy: number; clumpCz: number;
    clumpRadX: number; clumpRadY: number; clumpRadZ: number;
  }

  const anchors: ShootAnchor[] = [];

  // ===========================================================================
  // 1. Sleek Gnarled Woody Stems + Fine Tapered Twigs + Sharp 3D Thorns
  //    (No thick black broom-clubs poking through foliage!)
  // ===========================================================================
  const emitThornyWoodSpine = (
    nodes: SpineNode[],
    order: number,
    isBlackthorn: boolean
  ) => {
    if (nodes.length < 2) return;
    branchCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.35, dens));
    const stepL = (order === 0 ? 0.028 : order === 1 ? 0.038 : 0.048) * invDens;
    const ptSize = order === 0 ? 0.044 : order === 1 ? 0.030 : 0.019;
    const stepC = (order === 0 ? 0.030 : order === 1 ? 0.040 : 0.052) * invDens;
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
        const around = Math.max(order >= 2 ? 3 : 6, Math.min(18, Math.ceil(circ / stepC)));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.16;
          const axJ = (rng() - 0.5) * stepL * 0.90;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const fBark = Math.abs(Math.sin(ang * 5.0 + vCoord * 4.5));
          const n = 0.86 + rng() * 0.22;
          let r: number, g: number, bCol: number;
          if (isBlackthorn) {
            // Purplish-charcoal / near-black Blackthorn bark (Prunus spinosa — 9074, 9076.jpg!)
            r = mix(0.036, 0.145, fBark) * n;
            g = mix(0.030, 0.122, fBark) * n;
            bCol = mix(0.038, 0.132, fBark) * n;
          } else {
            // Warm gnarled olive-grey / mossy umber Hawthorn hedgerow stems (9073.jpg bottom-left!)
            const mossTint = (order === 0 && ny > 0.20 && cy < 1.0) ? 0.42 : 0.0;
            r = mix(mix(0.075, 0.28, fBark), 0.14, mossTint) * n;
            g = mix(mix(0.060, 0.23, fBark), 0.27, mossTint) * n;
            bCol = mix(mix(0.042, 0.16, fBark), 0.06, mossTint) * n;
          }

          pushPt(cx + dx * axJ + nx * rad, cy + dy * axJ + ny * rad, cz + dz * axJ + nz * rad,
            nx, ny, nz, r, g, bCol, 0, fBark < 0.35 ? 7 : 3, ptSize, clamp(flex, 0, 1), rng(), mix(0.38, 0.74, fBark));
        }
      }

      // Sharp 3D Lateral Thorns jutting out at ~68° from stems & twigs (9074, 9076.jpg!)
      const thornChance = (isBlackthorn ? (order === 2 ? 0.50 : 0.36) : (order === 2 ? 0.28 : 0.20)) * Math.sqrt(dens);
      if (order >= 1 && rng() < thornChance) {
        const thAng = rng() * Math.PI * 2;
        const ca = Math.cos(thAng), sa = Math.sin(thAng);
        const [tdx, tdy, tdz] = normalize3(
          dx * 0.32 + (u[0] * ca + v[0] * sa) * 0.94,
          dy * 0.32 + (u[1] * ca + v[1] * sa) * 0.94,
          dz * 0.32 + (u[2] * ca + v[2] * sa) * 0.94
        );
        const thornLen = isBlackthorn ? rRange(0.07, 0.14) : rRange(0.05, 0.10);
        const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5, mz = (a.z + b.z) * 0.5;
        const thFlex = clamp((a.flex + b.flex) * 0.5 + baseFlex, 0, 1);
        for (let tp = 1; tp <= 3; tp++) {
          const tf = tp / 3;
          const tr = isBlackthorn ? 0.08 : 0.22;
          const tg = isBlackthorn ? 0.07 : 0.15;
          const tb = isBlackthorn ? 0.08 : 0.10;
          pushPt(mx + tdx * (tf * thornLen), my + tdy * (tf * thornLen), mz + tdz * (tf * thornLen),
            tdx, Math.max(0.2, tdy), tdz, tr, tg, tb, 0, tp === 3 ? 15 : 7, mix(0.019, 0.010, tf), thFlex, rng(), 0.72);
        }
      }
    }
  };

  // ===========================================================================
  // 2. Lush Billowing Hedgerow Foliage Cushion + Foaming Blossom Bouquets + Berries
  // ===========================================================================

  // 2A. Dense Layered Hedgerow Leaf Cushion (rich deep shadowed interior -> glossy dark emerald exterior!)
  const emitShrubLeafCluster = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    clusterRad: number, flex: number, lightMix: number,
    isBlackthorn: boolean, pSeed: number, variant: number
  ) => {
    const hueVar = rng();
    const leafKind = isBlackthorn ? 2 : 1;
    const leafGlyphs = [0, 1, 2, 3, 4, 5, 8, 9];
    const tipGlyphs = [8, 9, 12, 14, 15];

    // Deep shadowed heart leaf backing at cluster center -> eliminates see-through stick-broom look!
    {
      const coreShade = clamp(Math.pow(lightMix, 1.85) * 0.55, 0, 1);
      const cr = (isBlackthorn ? mix(0.004, 0.042, coreShade) : mix(0.005, 0.055, coreShade)) * (0.86 + hueVar * 0.22);
      const cg = (isBlackthorn ? mix(0.018, 0.115, coreShade) : mix(0.022, 0.145, coreShade)) * (0.88 + hueVar * 0.22);
      const cb = (isBlackthorn ? mix(0.006, 0.042, coreShade) : mix(0.004, 0.026, coreShade)) * (0.86 + hueVar * 0.22);
      pushPt(ox, oy, oz, cloudNx, Math.max(0.22, cloudNy), cloudNz,
        cr, cg, cb, leafKind, 0, 0.132 * rRange(0.88, 1.14), flex, pSeed, variant);
    }

    // 4 overlapping leafy shoots radiating softly from the twig node
    for (let sp = 0; sp < 4; sp++) {
      const ang = sp * 1.5708 + rng() * 0.85;
      const pitch = rRange(-0.26, 0.72);
      const [sdx, sdy, sdz] = normalize3(Math.cos(ang) * Math.cos(pitch), Math.sin(pitch), Math.sin(ang) * Math.cos(pitch));
      const [lnx, lny, lnz] = normalize3(
        sdx * 0.38 + cloudNx * 0.40 + (rng() - 0.5) * 0.24,
        Math.max(0.20, sdy * 0.34 + cloudNy * 0.42 + 0.32),
        sdz * 0.38 + cloudNz * 0.40 + (rng() - 0.5) * 0.24
      );

      for (let m = 0; m < 2; m++) {
        const tm = (m + 0.42) / 2.0;
        const px = ox + sdx * (tm * clusterRad);
        const py = oy + sdy * (tm * clusterRad * 0.78);
        const pz = oz + sdz * (tm * clusterRad);

        // Rich velvety dark hedgerow emerald contrast (NO milky pastel lime!)
        const shadeT = clamp(Math.pow(lightMix, 1.68) * (0.58 + 0.42 * tm), 0, 1);
        let lr: number, lg: number, lb: number;
        if (isBlackthorn) {
          lr = mix(0.005, 0.068, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.020, 0.175, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.008, 0.060, shadeT) * (0.86 + hueVar * 0.24);
        } else {
          lr = mix(0.006, 0.088, shadeT) * (0.86 + hueVar * 0.24);
          lg = mix(0.024, 0.225, shadeT) * (0.88 + hueVar * 0.22);
          lb = mix(0.005, 0.036, shadeT) * (0.86 + hueVar * 0.24);
        }

        const glyphId = m === 1
          ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)]
          : leafGlyphs[Math.floor(rng() * leafGlyphs.length)];
        const ptSize = (m === 0 ? 0.118 : 0.095) * rRange(0.85, 1.18);
        pushPt(px, py, pz, lnx, lny, lnz, lr, lg, lb, leafKind, glyphId, ptSize, flex, pSeed, variant);
      }
    }
  };

  // 2B. PLUMP FOAMING CREAMY-WHITE BLOSSOM BOUQUET / CORYMB DOME (9073, 9075, 9079, 9080, 9081.jpg!)
  //     (Tight sculptural floral pom-poms instead of scattered confetti!)
  const emitBlossomBouquet = (
    ox: number, oy: number, oz: number,
    cloudNx: number, cloudNy: number, cloudNz: number,
    corymbRad: number, flex: number, lightMix: number,
    isBlackthorn: boolean, pSeed: number
  ) => {
    const blKind = isBlackthorn ? 4 : 3;
    const { u, v } = tangentFrame(cloudNx, cloudNy, cloudNz);
    const nFlorets = isBlackthorn ? 7 : 10;
    const petalGlyphs = [8, 9, 14, 4, 0];

    for (let k = 0; k < nFlorets; k++) {
      const ang = k * 2.39996 + rng() * 0.42;
      const rFrac = k === 0 ? 0.0 : Math.sqrt((k + 0.35) / nFlorets);
      const dist = rFrac * corymbRad;
      const domeLift = (1.0 - rFrac * rFrac) * corymbRad * 0.62;
      const ca = Math.cos(ang), sa = Math.sin(ang);

      const px = ox + (u[0] * ca + v[0] * sa) * dist + cloudNx * domeLift;
      const py = oy + (u[1] * ca + v[1] * sa) * dist + cloudNy * domeLift;
      const pz = oz + (u[2] * ca + v[2] * sa) * dist + cloudNz * domeLift;

      // Soft 3D self-shading across each floral pom-pom: cooler shadowed lower rim -> bright sunlit creamy dome!
      const localRelief = clamp(0.62 + (1.0 - rFrac * 0.45) * 0.42, 0.55, 1.05);
      const shade = mix(0.64, 1.04, clamp(lightMix * 0.65 + localRelief * 0.35, 0, 1));
      const isStamenEye = (!isBlackthorn && k <= 2 && rng() < 0.52);

      let r: number, g: number, b: number;
      if (isStamenEye) {
        // Hawthorn warm rosy-pink / golden-amber anther eye
        r = 0.88 * shade; g = 0.64 * shade; b = 0.58 * shade;
      } else if (isBlackthorn) {
        // Crisp snow-white starry Blackthorn petals (9074, 9076, 9078.jpg!)
        r = 0.96 * shade; g = 0.97 * shade; b = 0.96 * shade;
      } else {
        // Warm ivory-cream foaming Hawthorn May-blossom (9073, 9075, 9080, 9081.jpg!)
        r = 0.96 * shade; g = 0.94 * shade; b = 0.84 * shade;
      }

      const [bnx, bny, bnz] = normalize3(
        cloudNx * 0.72 + (u[0] * ca + v[0] * sa) * 0.28,
        Math.max(0.28, cloudNy * 0.72 + (u[1] * ca + v[1] * sa) * 0.28 + 0.24),
        cloudNz * 0.72 + (u[2] * ca + v[2] * sa) * 0.28
      );
      const ptSize = isStamenEye ? 0.048 : (k < 4 ? rRange(0.078, 0.102) : rRange(0.062, 0.084));
      pushPt(px, py, pz, bnx, bny, bnz, r, g, b,
        blKind, isStamenEye ? 0 : petalGlyphs[k % petalGlyphs.length],
        ptSize, flex, pSeed, rng());
    }
  };

  // 2C. Autumn/Winter Hedgerow Berries (Glossy Crimson Haws OR Dusty Blue-Black Sloes!)
  const emitHedgerowBerries = (
    ox: number, oy: number, oz: number,
    flex: number, isBlackthorn: boolean
  ) => {
    const pSeed = rng();
    const nBerries = isBlackthorn ? (rng() < 0.55 ? 2 : 1) : (rng() < 0.6 ? 4 : 3);
    for (let b = 0; b < nBerries; b++) {
      const a = b * 2.39996 + rng() * 0.5;
      const dist = isBlackthorn ? 0.045 : 0.065;
      const bx = ox + Math.cos(a) * dist;
      const by = oy - 0.03 - b * 0.018;
      const bz = oz + Math.sin(a) * dist;
      if (isBlackthorn) {
        pushPt(bx, by, bz, Math.cos(a) * 0.5, 0.65, Math.sin(a) * 0.5,
          0.14, 0.16, 0.34, 6, 0, 0.052, flex, pSeed, 0.84);
      } else {
        pushPt(bx, by, bz, Math.cos(a) * 0.5, 0.65, Math.sin(a) * 0.5,
          0.74, 0.065, 0.055, 5, 0, 0.046, flex, pSeed, 0.86);
      }
    }
  };

  // ===========================================================================
  // 3. CRAGGY LAYERED GRANITE OUTCROP SLABS (9082.jpg — ZERO dark grey pills!)
  //    & LUSH GRASSY VERGE WITH COW-PARSLEY (ZERO floating brown squares!)
  // ===========================================================================
  const emitGraniteCragSlab = (
    cx: number, cy: number, cz: number,
    halfW: number, height: number, halfD: number,
    tiltX: number, yaw: number
  ) => {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const nPts = Math.round(2400 * dens * Math.max(0.55, (halfW * height) / 1.4));
    for (let i = 0; i < nPts; i++) {
      // Stratified fractured angular granite slab (sharp weathered facets + mossy crevices, 9082.jpg!)
      const u = (rng() * 2.0 - 1.0);
      const v = rng(); // 0..1 height
      const wSide = (rng() < 0.5) ? 1.0 : -1.0;
      const isTopFace = i < nPts * 0.34;
      const isSideEnd = !isTopFace && i < nPts * 0.52;

      let lx: number, ly: number, lz: number, lnx: number, lny: number, lnz: number;
      if (isTopFace) {
        lx = u * halfW;
        lz = (rng() * 2.0 - 1.0) * halfD;
        const ridge = 1.0 - Math.abs(u) * 0.25;
        ly = height * ridge + (fbm3(lx * 1.4, 0.5, lz * 1.4) - 0.5) * 0.32;
        lnx = -u * 0.2; lny = 0.95; lnz = 0.1;
      } else if (isSideEnd) {
        const endSign = (i % 2 === 0) ? 1 : -1;
        lx = endSign * halfW * (0.85 + 0.15 * (1.0 - v));
        ly = v * height * 0.82;
        lz = (rng() * 2.0 - 1.0) * halfD;
        lnx = endSign * 0.92; lny = 0.22; lnz = 0.0;
      } else {
        lx = u * halfW;
        ly = v * height * (1.0 - Math.abs(u) * 0.22);
        // Angular stepped cleavage planes
        const step = Math.floor(v * 5.0) * 0.05;
        lz = wSide * (halfD * (1.0 - v * 0.22) + step);
        lnx = 0.0; lny = 0.24; lnz = wSide * 0.94;
      }

      // Apply geological bedding tilt (like Dartmoor/Highland tilted granite tors in 9082.jpg!)
      const tiltLx = lx + ly * tiltX;
      const cragNoise = fbm3(cx + tiltLx * 1.8, cy + ly * 1.8, cz + lz * 1.8);
      const disp = (cragNoise - 0.5) * 0.24;
      const wx = cx + (tiltLx + disp) * cY - (lz + disp) * sY;
      const wy = cy + ly - 0.06;
      const wz = cz + (tiltLx + disp) * sY + (lz + disp) * cY;
      if (wy < -0.04) continue;

      const [wnx, wny, wnz] = normalize3(lnx * cY - lnz * sY, lny, lnx * sY + lnz * cY);
      const fissure = Math.abs(Math.sin(ly * 9.0 + tiltLx * 3.5 + cragNoise * 3.0));
      const isCrevice = fissure < 0.18;
      const isMossLedge = wny > 0.55 && fbm3(wx * 1.5, wy * 1.5, wz * 1.5) > 0.48;
      const n = 0.84 + rng() * 0.24;

      if (isMossLedge) {
        // Cushioned upland green moss & lichen gripping the granite ledges (9082.jpg!)
        pushPt(wx, wy + 0.02, wz, wnx, Math.max(0.5, wny), wnz,
          0.08 * n, 0.28 * n, 0.035 * n, 1, 3, 0.064, 0.0, rng(), 0.64);
      } else {
        // Pale weathered silver-grey granite with dark vertical fracture shadows!
        const rockLum = isCrevice ? 0.14 : mix(0.32, 0.56, clamp(cragNoise * 0.7 + wny * 0.35, 0, 1));
        pushPt(wx, wy, wz, wnx, wny, wnz,
          rockLum * 0.98 * n, rockLum * 0.99 * n, rockLum * 0.96 * n,
          0, isCrevice ? 7 : 4, 0.068, 0.0, rng(), isCrevice ? 0.42 : 0.76);
      }
    }
  };

  // Delicate lush meadow grass fringe, lacy white cow-parsley umbels & golden buttercups (ZERO floating brown squares!)
  const emitLushVergeSkirt = (cx: number, cz: number, radX: number, radZ: number, withWildflowers: boolean) => {
    const nTufts = Math.round((withWildflowers ? 85 : 52) * dens);
    for (let i = 0; i < nTufts; i++) {
      const a = (i / nTufts) * Math.PI * 2 + rRange(-0.22, 0.22);
      const rf = rRange(0.76, 1.18);
      const wx = cx + Math.cos(a) * radX * rf;
      const wz = cz + Math.sin(a) * radZ * rf;
      const h = rRange(0.24, 0.58);
      const leanX = rRange(-0.14, 0.14), leanZ = rRange(-0.14, 0.14);

      // Fine slender vibrant green meadow grass blades (kind = 1 crisp cutout, never chunky brown squares!)
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sh = mix(0.55, 1.15, t);
        pushPt(wx + leanX * t * t, t * h, wz + leanZ * t * t, 0, 0.92, 0.25,
          0.035 * sh, 0.24 * sh, 0.032 * sh, 1, 7, 0.028, t * 0.45, rng(), 0.55);
      }

      // Cow-parsley lacy white umbels & golden meadow buttercups (9073, 9075, 9079.jpg!)
      if (withWildflowers && rng() < 0.36) {
        const isButtercup = rng() < 0.32;
        const tipX = wx + leanX, tipY = h + 0.08, tipZ = wz + leanZ;
        const nU = isButtercup ? 2 : 5;
        for (let u = 0; u < nU; u++) {
          const ua = u * 2.39996;
          const ur = isButtercup ? 0.018 : rRange(0.025, 0.095);
          pushPt(tipX + Math.cos(ua) * ur, tipY + (rng() - 0.5) * 0.025, tipZ + Math.sin(ua) * ur,
            0, 1, 0,
            isButtercup ? 0.96 : 0.95,
            isButtercup ? 0.80 : 0.96,
            isButtercup ? 0.08 : 0.88,
            3, 9, isButtercup ? 0.042 : 0.044, 0.50, rng(), 0.82);
        }
      }
    }
  };

  // ===========================================================================
  // 4. BILLOWING ARCHING MULTI-STEMMED HEDGEROW CLUMP BUILDER (v2)
  // ===========================================================================
  const buildThornShrubClump = (
    ox: number, oz: number,
    radX: number, radZ: number, height: number,
    isBlackthorn: boolean,
    windLeanX: number, windLeanZ: number,
    stemCount: number
  ) => {
    const clumpCy = height * 0.48;
    const clumpRadY = height * 0.54;

    const growShrubLimb = (
      sx: number, sy: number, sz: number,
      dx: number, dy: number, dz: number,
      length: number, radius: number,
      order: number, flexStart: number,
      isLeader: boolean, isSkirt: boolean
    ) => {
      const segs = order === 0 ? 5 : (order === 1 ? 4 : 3);
      const segLen = length / segs;
      const flexEnd = clamp(flexStart + (order === 0 ? 0.14 : (order === 1 ? 0.24 : 0.38)), 0, 0.92);
      const nodes: SpineNode[] = [{ x: sx, y: sy, z: sz, r: radius, flex: flexStart, v: 0 }];

      let cx = sx, cy = sy, cz = sz;
      let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
      let vDist = 0;

      for (let s = 1; s <= segs; s++) {
        const t = s / segs;
        const zig = isBlackthorn ? 0.30 : 0.18;
        cdx += (rng() - 0.5) * zig + windLeanX * 0.14;
        cdz += (rng() - 0.5) * zig + windLeanZ * 0.14;

        // KEY REALISM FIX: Branches arch gracefully OUTWARD & OVER into billowing hedgerow domes (9073, 9075, 9080, 9081.jpg!)
        // instead of sticking straight up like stiff broomsticks!
        if (order === 0) {
          cdy += (isLeader ? 0.06 : (isSkirt ? -0.22 : (t > 0.45 ? -0.24 : 0.04))) + (rng() - 0.5) * 0.14;
        } else if (order === 1) {
          cdy += (isLeader ? 0.04 : -0.28) + (rng() - 0.5) * 0.18;
        } else {
          cdy += (isLeader ? -0.05 : -0.22) + (rng() - 0.5) * 0.22;
        }
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.62, 0.85), cdz);

        cx += cdx * segLen;
        cy = Math.max(0.14, cy + cdy * segLen);
        cz += cdz * segLen;
        vDist += segLen;

        // Fine sleek taper so outer twig tips tuck cleanly inside foliage & blossoms!
        const rCur = Math.max(order === 2 ? 0.006 : 0.011, radius * Math.pow(1.0 - t * 0.72, 1.30));
        const fCur = mix(flexStart, flexEnd, t);
        nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist });

        if (order < 2 && s >= 2) {
          const nForks = (order === 0 && s === segs) ? 3 : (rng() < 0.68 ? 2 : 1);
          for (let f = 0; f < nForks; f++) {
            const sideAng = (f - (nForks - 1) * 0.5) * 1.10 + rRange(-0.42, 0.42);
            const ca = Math.cos(sideAng), sa = Math.sin(sideAng);
            const fdx = cdx * ca - cdz * sa;
            const fdz = cdx * sa + cdz * ca;
            const fdy = clamp(cdy * 0.45 + (isSkirt ? rRange(-0.28, 0.12) : rRange(-0.18, 0.34)), -0.45, 0.78);
            const [udx, udy, udz] = normalize3(fdx, fdy, fdz);
            const childLeader = isLeader && f === 0 && rng() < 0.45;
            growShrubLimb(cx, cy, cz, udx, udy, udz,
              length * rRange(0.46, 0.66) * (childLeader ? 1.15 : 1.0),
              Math.max(0.008, rCur * rRange(0.48, 0.64)),
              order + 1, fCur, childLeader, isSkirt);
          }
        }

        if ((order === 2 && s >= 1) || (order === 1 && s >= 2)) {
          const dNorm = Math.hypot((cx - ox) / Math.max(0.6, radX), (cy - clumpCy) / Math.max(0.5, clumpRadY), (cz - oz) / Math.max(0.6, radZ));
          anchors.push({
            x: cx, y: cy, z: cz,
            dx: cdx, dy: cdy, dz: cdz,
            flex: fCur,
            isBlackthorn,
            isOuter: dNorm > 0.54 || s === segs,
            isLeader,
            clumpCx: ox, clumpCy, clumpCz: oz,
            clumpRadX: radX, clumpRadY, clumpRadZ: radZ,
          });
        }
      }

      emitThornyWoodSpine(nodes, order, isBlackthorn);
    };

    const azBase = rng() * Math.PI * 2;
    const clumpRad = Math.max(radX, radZ);
    for (let i = 0; i < stemCount; i++) {
      const f = i / Math.max(1, stemCount);
      const az = azBase + f * Math.PI * 2 + rRange(-0.30, 0.30);
      // Only 1 in 6 stems is an arching wild upper shoot (9080.jpg); most roll outward into a full billowing dome!
      const isWildLeader = (i % 6 === 0);
      const isLowSkirt = (i % 3 === 1);
      const rootR = rRange(0.06, 0.36);
      const sx = ox + Math.cos(az) * radX * rootR;
      const sz = oz + Math.sin(az) * radZ * rootR;

      const pitch = isWildLeader ? rRange(0.85, 1.15) : (isLowSkirt ? rRange(0.24, 0.50) : rRange(0.48, 0.80));
      const [dx, dy, dz] = normalize3(
        Math.cos(az) * Math.cos(pitch) * (radX / clumpRad) + windLeanX * 0.38,
        Math.sin(pitch),
        Math.sin(az) * Math.cos(pitch) * (radZ / clumpRad) + windLeanZ * 0.38
      );
      const stemLen = isWildLeader ? height * rRange(0.86, 1.05) : (isLowSkirt ? clumpRad * rRange(0.74, 0.94) : height * rRange(0.64, 0.82));
      const stemRad = isBlackthorn ? rRange(0.032, 0.052) : rRange(0.044, 0.072);
      growShrubLimb(sx, -0.05, sz, dx, dy, dz, stemLen, stemRad, 0, 0.02, isWildLeader, isLowSkirt);
    }
  };

  // ===========================================================================
  // 5. ASSEMBLE THE 4 DISTINCT STRUCTURAL FORMS (+ CLEANLY SPACED ALL 4 MEADOW!)
  // ===========================================================================
  let centerX = 0, centerY = 1.25, centerZ = 0, radius = 3.1;
  let blossomTarget: [number, number, number] = [0.65, 1.40, 0.95];
  let thornTarget: [number, number, number] = [-0.45, 0.65, 0.72];

  const buildHawthornMound = (cx: number, cz: number) => {
    buildThornShrubClump(cx, cz, 1.75, 1.55, 2.20, false, 0.04, 0.02, 11);
    buildThornShrubClump(cx - 0.78, cz + 0.25, 1.18, 1.08, 1.72, false, -0.06, 0.04, 7);
    buildThornShrubClump(cx + 0.82, cz - 0.20, 1.20, 1.05, 1.82, false, 0.08, -0.04, 7);
    emitLushVergeSkirt(cx, cz, 2.35, 1.85, true);
  };

  const buildBlackthornThicket = (cx: number, cz: number) => {
    buildThornShrubClump(cx, cz, 1.65, 1.48, 2.35, true, 0.08, -0.05, 12);
    buildThornShrubClump(cx + 0.72, cz + 0.22, 1.18, 1.08, 1.92, true, 0.12, 0.05, 7);
    buildThornShrubClump(cx - 0.68, cz - 0.22, 1.12, 1.02, 1.80, true, -0.10, -0.06, 7);
    emitLushVergeSkirt(cx, cz, 2.25, 1.75, false);
  };

  const buildOutcropBush = (cx: number, cz: number) => {
    // Jagged layered silver-grey granite crag tors (9082.jpg!)
    emitGraniteCragSlab(cx - 0.15, 0.0, cz - 0.75, 1.35, 1.28, 0.68,  0.28, 0.18);
    emitGraniteCragSlab(cx + 1.05, 0.0, cz - 0.45, 0.95, 0.92, 0.56,  0.34, -0.25);
    emitGraniteCragSlab(cx - 1.28, 0.0, cz - 0.35, 0.82, 0.72, 0.48,  0.22, 0.42);
    // Wind-sculpted twin Hawthorn clumps leaning gracefully across the rocky moorland!
    buildThornShrubClump(cx - 0.96, cz + 0.42, 1.32, 1.15, 2.02, false, 0.28, 0.08, 9);
    buildThornShrubClump(cx + 0.88, cz + 0.38, 1.28, 1.10, 1.88, false, 0.26, 0.10, 9);
    buildThornShrubClump(cx + 0.04, cz + 0.55, 0.88, 0.82, 1.45, true, 0.24, 0.06, 6);
    emitLushVergeSkirt(cx, cz + 0.20, 2.50, 1.65, false);
  };

  const buildHedgerowBank = (cx: number, cz: number) => {
    // Smooth mossy emerald verge bank tucked cleanly beneath the hedge skirt (ZERO floating brown tiles!)
    const nBank = Math.round(1800 * dens);
    for (let i = 0; i < nBank; i++) {
      const xf = (rng() * 2.0 - 1.0);
      const zf = (rng() * 2.0 - 1.0);
      const rSq = xf * xf * 0.88 + zf * zf;
      if (rSq > 1.0) continue;
      const lx = cx + xf * 3.45;
      const lz = cz + zf * 1.28;
      const n3 = fbm3(lx * 1.2, 0.3, lz * 1.2);
      const ly = Math.pow(1.0 - rSq, 0.78) * 0.38 * (0.82 + 0.36 * n3);
      // Lush dark grassy moss turf blending seamlessly with the meadow ground
      const sh = 0.72 + 0.38 * n3;
      pushPt(lx, ly, lz, 0, 0.95, zf * 0.3,
        0.045 * sh, 0.21 * sh, 0.028 * sh,
        1, 3, 0.068, 0, rng(), 0.62);
    }
    // 5 Dense interlocking alternating Hawthorn & Blackthorn mounds forming a continuous living country hedgerow!
    buildThornShrubClump(cx - 2.25, cz, 1.32, 1.12, 1.98, false, 0.04, 0.04, 8);
    buildThornShrubClump(cx - 1.10, cz + 0.08, 1.28, 1.08, 2.12, true, -0.03, 0.05, 8);
    buildThornShrubClump(cx + 0.05, cz - 0.05, 1.38, 1.14, 2.22, false, 0.02, -0.04, 8);
    buildThornShrubClump(cx + 1.22, cz + 0.06, 1.28, 1.08, 2.08, false, 0.05, 0.03, 8);
    buildThornShrubClump(cx + 2.30, cz - 0.04, 1.22, 1.04, 1.88, true, 0.06, 0.04, 8);
    emitLushVergeSkirt(cx, cz, 3.70, 1.50, true);
  };

  if (view === 'hawthorn') {
    buildHawthornMound(0, 0);
    centerX = 0; centerY = 1.22; centerZ = 0; radius = 2.85;
    blossomTarget = [0.75, 1.42, 1.05];
    thornTarget = [-0.55, 0.62, 0.78];
  } else if (view === 'blackthorn') {
    buildBlackthornThicket(0, 0);
    centerX = 0; centerY = 1.32; centerZ = 0; radius = 2.95;
    blossomTarget = [0.65, 1.52, 0.95];
    thornTarget = [-0.50, 0.78, 0.75];
  } else if (view === 'outcrop') {
    buildOutcropBush(0, 0);
    centerX = 0; centerY = 1.15; centerZ = 0; radius = 3.25;
    blossomTarget = [-0.85, 1.38, 0.98];
    thornTarget = [0.15, 0.62, 0.55];
  } else if (view === 'hedgerow') {
    buildHedgerowBank(0, 0);
    centerX = 0; centerY = 1.22; centerZ = 0; radius = 4.30;
    blossomTarget = [0.45, 1.42, 0.96];
    thornTarget = [-1.45, 0.68, 0.82];
  } else {
    // Cleanly separated All 4 Meadow Showcase (zero colliding/merged blobs & locked 60 FPS!)
    buildHawthornMound(-4.40, 2.25);
    buildBlackthornThicket(4.40, 2.25);
    buildOutcropBush(-4.20, -3.35);
    buildHedgerowBank(2.35, -3.65);
    centerX = 0.0; centerY = 1.25; centerZ = -0.65; radius = 7.4;
    blossomTarget = [-3.65, 1.42, 3.20];
    thornTarget = [3.95, 0.85, 3.05];
  }

  // ===========================================================================
  // 6. POPULATE DENSE BILLOWING FOLIAGE, PLUMP BLOSSOM BOUQUETS & BERRIES
  // ===========================================================================
  const aCount = Math.max(1, anchors.length);
  const targetFoliagePts = view === 'all' ? 210000 : (view === 'hedgerow' ? 148000 : 112000);
  const clustersPerAnchor = clamp(Math.round(targetFoliagePts / (aCount * 9)), 2, 10);
  const golden = 2.39996323;

  for (let i = 0; i < anchors.length; i++) {
    const sh = anchors[i];

    for (let f = 0; f < clustersPerAnchor; f++) {
      const ang = f * golden + rng() * 0.65;
      const distR = rRange(0.04, sh.isLeader ? 0.24 : 0.42);
      const liftY = (rng() - 0.42) * (sh.isLeader ? 0.24 : 0.36);
      const ox = sh.x + Math.cos(ang) * distR;
      const oy = Math.max(0.16, sh.y + liftY);
      const oz = sh.z + Math.sin(ang) * distR;

      const [cNx, cNy, cNz] = normalize3(
        (ox - sh.clumpCx) / Math.max(0.5, sh.clumpRadX),
        (oy - sh.clumpCy) / Math.max(0.5, sh.clumpRadY) + 0.36,
        (oz - sh.clumpCz) / Math.max(0.5, sh.clumpRadZ)
      );
      const crownDist = clamp(
        Math.hypot((ox - sh.clumpCx) / Math.max(0.6, sh.clumpRadX),
                   (oy - sh.clumpCy) / Math.max(0.6, sh.clumpRadY),
                   (oz - sh.clumpCz) / Math.max(0.6, sh.clumpRadZ)),
        0, 1.15
      );
      const heightShade = clamp(oy / 2.4, 0, 1);
      const lightMix = clamp(0.10 + 0.48 * clamp(crownDist, 0, 1) + 0.42 * heightShade, 0.08, 0.98);
      const pSeed = clamp(lightMix * 0.42 + rng() * 0.58, 0, 1);
      const leafRad = rRange(0.20, 0.32);

      emitShrubLeafCluster(ox, oy, oz, cNx, cNy, cNz, leafRad, sh.flex, lightMix, sh.isBlackthorn, pSeed, rng());

      // Plump Foaming White Blossom Bouquets billowing over the outer sunlit hedge crown (9073-9082.jpg!)
      const bloomProb = sh.isOuter ? (sh.isBlackthorn ? 0.46 : 0.50) : 0.08;
      if (f < 2 && lightMix > 0.34 && rng() < bloomProb) {
        const blRad = sh.isBlackthorn ? rRange(0.11, 0.17) : rRange(0.14, 0.22);
        emitBlossomBouquet(
          ox + cNx * 0.08, oy + cNy * 0.08, oz + cNz * 0.08,
          cNx, cNy, cNz, blRad, sh.flex, lightMix, sh.isBlackthorn, pSeed
        );
      }
    }

    if (sh.isOuter && rng() < 0.36) {
      emitHedgerowBerries(sh.x, sh.y, sh.z, sh.flex, sh.isBlackthorn);
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / THORN_ASCII_STRIDE,
    branchCount,
    centerX,
    centerY,
    centerZ,
    radius,
    blossomTarget,
    thornTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Countryside Sky, Rolling Meadow Ground & Pure 3D ASCII Bushes!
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

  vec3 emeraldTurf = mix(vec3(0.055, 0.25, 0.045), vec3(0.18, 0.39, 0.07), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.24, 0.18, 0.06), vec3(0.42, 0.27, 0.07), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.16, 0.17, 0.10), vec3(0.26, 0.22, 0.14), n1);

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

// --- 100% Pure 3D ASCII Dual-Species Hawthorn & Blackthorn Shader (v2 Rich Contrast & Plump Blossoms) ---
const PURE_THORN_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 4.5) ? clamp(variant, 0.38, 0.84) : 0.52;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC DUAL-SPECIES HAWTHORN & BLACKTHORN PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 4.5) {
      vDiscard = 1.0;
    }

    if (kind > 5.5) {
      // kind=6: Blackthorn Dusty Glaucous Blue-Black Sloes
      float grow = smoothstep(0.46 + pSeed * 0.05, 0.58 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.92 + pSeed * 0.04, 0.99, uSeason);
      sizeScale = grow * drop;
      float ripe = smoothstep(0.54, 0.66, uSeason);
      albedo = mix(vec3(0.24, 0.40, 0.16), aColor, ripe);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Hawthorn Glossy Scarlet-Crimson Haws
      float grow = smoothstep(0.48 + pSeed * 0.05, 0.60 + pSeed * 0.05, uSeason);
      float drop = 1.0 - smoothstep(0.94 + pSeed * 0.04, 0.995, uSeason);
      sizeScale = grow * drop;
      float ripe = smoothstep(0.56, 0.68, uSeason);
      albedo = mix(vec3(0.32, 0.48, 0.12), aColor, ripe);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Blackthorn Pure Snow-White Early Spring Blossoms (0.04..0.19 — BEFORE LEAVES!)
      float bloom = smoothstep(0.03 + pSeed * 0.025, 0.075 + pSeed * 0.025, uSeason);
      float fade  = 1.0 - smoothstep(0.165 + pSeed * 0.03, 0.215 + pSeed * 0.03, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Hawthorn Foaming Creamy-White May Blossoms (0.14..0.33 — AFTER LEAVES!)
      float bloom = smoothstep(0.13 + pSeed * 0.03, 0.18 + pSeed * 0.03, uSeason);
      float fade  = 1.0 - smoothstep(0.28 + pSeed * 0.04, 0.34 + pSeed * 0.04, uSeason);
      sizeScale = bloom * fade;
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else if (kind > 1.5) {
      // kind=2: Blackthorn Leaves (flushes AFTER bloom ~0.16..0.24, drops late Autumn)
      float flush = smoothstep(0.15 + pSeed * 0.04, 0.24 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.75 + pSeed * 0.07, 0.87 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngGreen = smoothstep(0.15, 0.22, uSeason) * (1.0 - smoothstep(0.26, 0.36, uSeason));
      float autColor = smoothstep(0.58 + pSeed * 0.06, 0.72 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.09, 0.29, 0.06), youngGreen * 0.38);
      vec3 autCol = mix(vec3(0.50, 0.34, 0.06), vec3(0.38, 0.18, 0.05), variant);
      albedo = mix(albedo, autCol, autColor * 0.86);
      if (sizeScale < 0.06) vDiscard = 1.0;
    } else {
      // kind=1: Hawthorn Deeply-Lobed Leaves (flushes BEFORE May bloom ~0.07..0.15, fiery Autumn!)
      float flush = smoothstep(0.07 + pSeed * 0.04, 0.15 + pSeed * 0.04, uSeason);
      float fall  = 1.0 - smoothstep(0.77 + pSeed * 0.07, 0.89 + pSeed * 0.06, uSeason);
      sizeScale = flush * fall;
      float youngGreen = smoothstep(0.07, 0.14, uSeason) * (1.0 - smoothstep(0.22, 0.34, uSeason));
      float autColor = smoothstep(0.56 + pSeed * 0.06, 0.71 + pSeed * 0.06, uSeason);
      albedo = mix(albedo, vec3(0.11, 0.34, 0.05), youngGreen * 0.36);
      vec3 autCol = mix(vec3(0.64, 0.32, 0.04), vec3(0.56, 0.10, 0.04), variant);
      albedo = mix(albedo, autCol, autColor * 0.90);
      if (sizeScale < 0.06) vDiscard = 1.0;
    }
  }

  // --- 2. SPRINGY THORNY BUSH BREEZE SWAY + RAIN WETNESS + SNOW BLANKET ---
  if (flex > 0.001) {
    float phase = pos.x * 1.1 + pos.z * 0.9 + pos.y * 0.8;
    float gust = sin(uTime * (1.7 + uWind * 2.4) + phase) * 0.65
               + sin(uTime * (3.2 + uWind * 3.0) + phase * 1.7) * 0.35;
    float sway = gust * (0.018 + uWind * 0.15) * flex;
    pos.x += sway;
    pos.z += sway * 0.56;
    pos.y -= abs(sway) * 0.08;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.84), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.26, 0.74, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. DEEP VELVETY HEDGEROW RELIEF + LUMINOUS FOAMING WHITE BLOSSOMS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isFoliage = (kind > 0.5 && kind < 4.5) ? 1.0 : 0.0;
  float isBlossom = (kind > 2.5 && kind < 4.5) ? 1.0 : 0.0;
  float sss = isFoliage * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.18 + 0.22 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);

  vec3 leafHemi = mix(vec3(0.010, 0.028, 0.010), uSkyCol * 0.36 + vec3(0.03, 0.06, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 blossomHemi = mix(vec3(0.20, 0.22, 0.24), uSkyCol * 0.56 + vec3(0.24, 0.24, 0.22), N.y * 0.5 + 0.5) * 0.64;
  vec3 barkHemi = mix(vec3(0.055, 0.05, 0.045), uSkyCol * 0.38 + vec3(0.08, 0.075, 0.07), N.y * 0.5 + 0.5) * 0.46;
  vec3 hemi = mix(mix(leafHemi, blossomHemi, isBlossom), barkHemi, (kind < 0.5) ? 0.80 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.18, ndl * 0.78 + wrapNdl * 0.24, isFoliage);
  vec3 sssTint = mix(vec3(0.24, 0.48, 0.12), vec3(0.58, 0.56, 0.48), isBlossom);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  // Tighter maxPx cap prevents chunky giant ASCII squares on macro close-ups!
  float maxPx = (kind < 0.5 || kind > 4.5) ? 32.0 : 26.0;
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

const PURE_THORN_FS = `#version 300 es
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
      // Solid opaque satin-aware cells for bark, sharp thorns, granite crags, crimson haws & sloes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.82, vSatin);
      float fgMult = mix(1.20, 1.10, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 2.5) {
      // Pillowy foaming blossom floret: soft rounded creamy petal backing + crisp bright ASCII petal highlights!
      vec2 c = gl_PointCoord - 0.5;
      float r2 = dot(c, c);
      if (r2 > 0.36 && ink < 0.34) discard;
      vec3 bgPetal = vColor * 0.78;
      vec3 fgPetal = min(vColor * 1.14 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgPetal, fgPetal, smoothstep(0.24, 0.70, ink)), 1.0);
    } else {
      // Lush dense dark hedgerow leaf: inner core stays opaque to prevent see-through broom look, outer rim uses crisp ASCII cutouts!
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
  vActive = (uMode > 0.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode < 1.5) {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(3.4, 0.0, t);
    p.x += sin(uTime * 1.8 + ph * 22.0) * 0.8 + t * (0.9 + uWind * 2.4);
    p.z += cos(uTime * 1.4 + ph * 16.0) * 0.6;
    vColor = vec3(0.98, 0.97, 0.92);
    vGlyphId = 9.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.0, 6.0);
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

export class HawthornBlackthornLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: ThornBushLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private bushProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private bushVao: WebGLVertexArrayObject;
  private bushVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 750;

  private cloud: GeneratedThornBushCloud;

  private orbitYaw = 0.56;
  private orbitPitch = 0.16;
  private orbitDist = 8.4;
  private orbitTarget: [number, number, number] = [0, 1.22, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: ThornBushLabState = {
    seed: 20261207,
    view: 'hedgerow',
    seasonPhase: 0.21,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    branchCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: ThornBushLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Hawthorn & Blackthorn Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.bushProg = compileProgram(gl, PURE_THORN_VS, PURE_THORN_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.bushVao = mkVao();
    this.bushVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateHawthornBlackthorn(this.state.seed, this.state.view);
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
    const rng = createRng(88412);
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
    const strideBytes = THORN_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.bushVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bushVbo);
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
    this.state.branchCount = this.cloud.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: ThornBushView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateHawthornBlackthorn(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: ThornBushView): void {
    if (view === 'blackthorn' && this.state.seasonPhase > 0.17 && this.state.seasonPhase < 0.28) {
      this.state.seasonPhase = 0.11;
    } else if ((view === 'hawthorn' || view === 'hedgerow' || view === 'outcrop') && this.state.seasonPhase < 0.14) {
      this.state.seasonPhase = 0.21;
    }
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

  public setWeather(w: ThornWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: ThornTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: ThornAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: ThornCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = this.state.view === 'hedgerow' ? 0.56 : 0.34;
      this.orbitPitch = 0.16;
      this.orbitDist = r * 1.95;
    } else if (preset === 'blossom') {
      this.orbitTarget = [...this.cloud.blossomTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.12;
      this.orbitDist = 2.15;
    } else if (preset === 'thorns') {
      this.orbitTarget = [...this.cloud.thornTarget];
      this.orbitYaw = -0.32;
      this.orbitPitch = 0.04;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.1, 28.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.1, 28.0);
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
      Math.max(0.32, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Rolling Meadow Ground Disc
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

    // 3. 100% Pure 3D ASCII Hawthorn & Blackthorn Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.bushProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.bushProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.bushProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.bushProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.bushProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.bushProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.bushProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.bushProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.bushVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Drifting Spring Blossom Petals OR Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;
    else if (!this.state.bareSkeleton && this.state.seasonPhase > 0.07 && this.state.seasonPhase < 0.31) pMode = 1.0;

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
      gl.drawArrays(gl.POINTS, 0, pMode < 1.5 ? 240 : this.partCount);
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
