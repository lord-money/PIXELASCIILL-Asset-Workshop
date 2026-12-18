// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Butterflies & Dragonflies (Peacock, Brimstone, Emperor Dragonfly) v2
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (INSECT_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Peacock ~0.062 m, Brimstone ~0.062 m, Emperor Dragonfly ~0.104 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Insect Body (head, compound eyes, antennae, proboscis, thorax, segmented abdomen, legs)
//                             1 = Left Forewing (Butterfly: full left wing pair; Dragonfly: left forewing)
//                             2 = Right Forewing (Butterfly: full right wing pair; Dragonfly: right forewing)
//                             3 = Left Hindwing (Dragonfly independent counter-phase left hindwing)
//                             4 = Right Hindwing (Dragonfly independent counter-phase right hindwing)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.34 = matte dark wing borders, dead-leaf underside, crisp veins & jet-black legs
//                           0.36..0.46 = metallic emerald-cyan / sky-blue dragonfly chitin sheen (NO purple shift!)
//                           0.48..0.58 = Peacock electric sapphire-violet eyespot iridescence
//                           0.59..0.84 = backlit translucent scarlet/sulphur butterfly scales & glowing leaf veins
//                           0.86..1.00 = crystalline gossamer dragonfly wing sheen, glossy compound eyes & highlights
//
// v2 Ultra-Hyper-Realism Overhaul (audited frame-by-frame against video_1.mp4 & photos 10931..10940.jpg):
//   1. PEACOCK BUTTERFLY (10931, 10932, 10939.jpg):
//      * True round physical-space (lx, lz) forewing & hindwing peacock eyespots (eliminating v1's warped banana spot!).
//      * Deep velvety crimson-scarlet ground color (eliminating terracotta-orange washout), fine zebra costal edge,
//        sleeker dark mahogany-brown furry thorax/abdomen w/ golden basal wing hairs & continuous hairline antennae/legs.
//   2. BRIMSTONE BUTTERFLY (10933, 10934.jpg):
//      * Authentic broad leaf-arched hooked forewing & full pointed-tail hindwing (eliminating boomerang V-gap),
//        round physical-space rusty-orange discal spots, organic branching pale leaf veins, sleek creamy-yellow furry
//        body, and continuous fine rosy-brown curved antennae & curled dark proboscis.
//   3. EMPEROR DRAGONFLY (10935..10940.jpg):
//      * Unified sculpted helmet-dome head where wrap-around turquoise-to-lime compound eyes seamlessly cap the
//        chartreuse frons (eliminating v1's 3-ball snowman head!).
//      * Forward-sloped muscular prism-wedge apple-green thorax with crisp dark thoracic sutures & zero purple sheen
//        (eliminating v1's round green marble & purple underside reflection!).
//      * Ultra-fine continuous unbroken lacy wing venation lattice (2.5x vein density + delicate translucent gossamer
//        sheen, zero floating polka-dot beads even at extreme Macro zoom!) + high-density continuous spiny black legs.
//   4. MEADOW TRIO & CAMERA LOCK:
//      * Land & Wing Fold, Dart & Zip, and Still Inspect now animate cleanly in Meadow Trio too.
//      * Wing / Eye Macro camera preset locks dead-center on the focal eyespot / helmet eyes in every view.

export type InsectView = 'peacock' | 'brimstone' | 'dragonfly' | 'meadow_trio';
export type InsectMotion = 'flutter' | 'land_fold' | 'hover_zip' | 'inspect';
export type InsectWeather = 'clear' | 'breeze' | 'golden_haze' | 'dew';
export type InsectTimePreset = 'dawn' | 'noon' | 'golden' | 'dusk';
export type InsectCamPreset = 'hero' | 'dorsal' | 'side' | 'front' | 'macro';
export type InsectAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface InsectsLabState {
  seed: number;
  view: InsectView;
  motion: InsectMotion;
  weather: InsectWeather;
  timePreset: InsectTimePreset;
  camPreset: InsectCamPreset;
  asciiMode: InsectAsciiMode;
  pointCount: number;
  fps: number;
}

export const INSECT_STRIDE = 15;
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

function safePow(x: number, e: number): number {
  return x > 0.0 ? Math.pow(x, e) : 0.0;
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
  const l = Math.hypot(x, y, z) || 1.0;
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
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
  const x00 = mix(c000, c100, ux), x10 = mix(c010, c110, ux);
  const x01 = mix(c001, c101, ux), x11 = mix(c011, c111, ux);
  return mix(mix(x00, x10, uy), mix(x01, x11, uy), uz);
}

type Vec3 = [number, number, number];

function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

function jitterCol(c: Vec3, rng: () => number, amp = 0.010): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

export interface GeneratedInsectCloud {
  data: Float32Array;
  pointCount: number;
}

class PointCloudBuilder {
  private buf: number[] = [];

  push(
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    partKind: number, glyphId: number, size: number, rigParam: number,
    animSeed: number, subTag: number
  ): void {
    const [nnx, nny, nnz] = normalize3(nx, ny, nz);
    this.buf.push(
      x, y, z,
      nnx, nny, nnz,
      clamp(r, 0.0, 1.0), clamp(g, 0.0, 1.0), clamp(b, 0.0, 1.0),
      partKind, glyphId, size, rigParam,
      animSeed, subTag
    );
  }

  build(): GeneratedInsectCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / INSECT_STRIDE };
  }
}

// =============================================================================
// 1. PEACOCK BUTTERFLY (Aglais io) v2 — MATCHED DIRECTLY TO 10931, 10932, 10939.jpg!
//    * Deep velvety crimson-scarlet wings (NOT pale orange!)
//    * True circular physical-space (lx, lz) forewing & hindwing peacock eyespots (ZERO banana warp!)
//    * Sleek dark furry mahogany-brown body dusted with golden basal hairs
//    * Continuous unbroken micro-stepped clubbed antennae & delicate dark legs (ZERO dotted chains!)
// =============================================================================
export function appendPeacockButterfly(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0,
  detailMul = 1.0,
  trioTag = 0.0
): void {
  const rng = createRng(seed ^ 0x49c2a17f);

  const COL_SCARLET: Vec3     = [0.680, 0.028, 0.006]; // Rich fiery velvety crimson-scarlet (10931, 10932, 10939!)
  const COL_SCARLET_HI: Vec3  = [0.860, 0.068, 0.012]; // Luminous sunlit ruby-red highlight
  const COL_BODY_DARK: Vec3   = [0.038, 0.018, 0.008]; // Deep dark velvety mahogany-brown thorax & abdomen!
  const COL_GOLD_DUST: Vec3   = [0.660, 0.420, 0.045]; // Sparkling golden-ochre basal hair dust (10931, 10939!)
  const COL_MARGIN_DRK: Vec3  = [0.052, 0.044, 0.036]; // Deep charcoal-olive scalloped outer border
  const COL_JET_BLACK: Vec3   = [0.007, 0.007, 0.010]; // Intense velvety black eyespot ring & costal wedges
  const COL_CREAM_GOLD: Vec3  = [0.960, 0.870, 0.360]; // Glowing butter-cream eyespot crescent & costal bar
  const COL_EYE_BLUE: Vec3    = [0.030, 0.220, 0.960]; // Electric iridescent cobalt-sapphire eyespot shimmer!
  const COL_EYE_VIOLET: Vec3  = [0.360, 0.160, 0.920]; // Iridescent lilac-violet eyespot arc
  const COL_EYE_PUPIL: Vec3   = [0.220, 0.010, 0.012]; // Deep mahogany-crimson forewing eyespot pupil
  const COL_WHITE_DOT: Vec3   = [0.980, 0.985, 1.000]; // Crisp twin snow-white sub-apical dots
  const COL_UNDER_LEAF: Vec3  = [0.028, 0.022, 0.018]; // Camouflaged charred dead-leaf underside

  // A) Sleek Dark Velvet-Mahogany Body (NOT a thick tan larva!)
  const bodySteps = Math.round(62 * detailMul);
  for (let is = 0; is <= bodySteps; ++is) {
    const s = is / bodySteps;
    const lz = mix(-0.0128, 0.0105, s);
    const abdEnv = Math.sin(safePow(clamp(s / 0.56, 0.0, 1.0), 0.72) * Math.PI);
    const thxEnv = Math.sin(safePow(clamp((s - 0.42) / 0.44, 0.0, 1.0), 0.78) * Math.PI);
    const hdEnv  = Math.sin(safePow(clamp((s - 0.80) / 0.20, 0.0, 1.0), 0.78) * Math.PI);
    const rx = Math.max(0.00055, abdEnv * 0.00145 + thxEnv * 0.00215 + hdEnv * 0.00135);
    const ry = Math.max(0.00055, abdEnv * 0.00140 + thxEnv * 0.00205 + hdEnv * 0.00135);
    for (let ic = 0; ic < 22; ++ic) {
      const a = (ic / 22) * Math.PI * 2.0 + (rng() - 0.5) * 0.10;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fuzz = 1.0 + (rng() - 0.5) * 0.14;
      const lx = ca * rx * fuzz, ly = sa * ry * fuzz;
      const isEye = (s > 0.84 && s < 0.96 && Math.abs(ca) > 0.62);
      const goldDust = (sa > 0.15 && s > 0.35 && s < 0.82) ? smoothstepJS(0.55, 0.88, vnoise3(lx * 950, ly * 950, lz * 950)) * 0.55 : 0.0;
      const col = isEye ? [0.015, 0.008, 0.006] as Vec3 : mixCol(COL_BODY_DARK, COL_GOLD_DUST, goldDust);
      const [r, g, bl] = jitterCol(col, rng, 0.010);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, isEye ? 0 : 12, (isEye ? 0.00058 : 0.00078) * scale, 0.0, trioTag + rng() * 0.1, isEye ? 0.96 : 0.28);
    }
  }

  // Continuous Unbroken Clubbed Antennae (56 dense overlapping steps -> ZERO Morse-code dots!) + Continuous Fine Legs
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 56; ++i) {
      const t = i / 56;
      const ax = side * (0.0007 + t * 0.0076);
      const ay = 0.0006 + t * 0.0036 + safePow(t, 2.0) * 0.0012;
      const az = 0.0102 + t * 0.0112;
      const isClub = t > 0.88;
      const col = isClub ? (t > 0.95 ? COL_CREAM_GOLD : COL_JET_BLACK) : [0.020, 0.018, 0.016] as Vec3;
      b.push(ox + ax * scale, oy + ay * scale, oz + az * scale,
             side * 0.3, 0.8, 0.5, col[0], col[1], col[2], 0, 0, (isClub ? 0.00062 : 0.00038) * scale, 0.0, trioTag, 0.32);
    }
    for (let li = 0; li < 2; ++li) {
      const bz = 0.0040 - li * 0.0032;
      for (let s = 0; s <= 28; ++s) {
        const t = s / 28;
        const lx = side * (0.0014 + Math.sin(t * Math.PI * 0.7) * 0.0024);
        const ly = -0.0014 - t * 0.0046;
        const lz = bz + (li === 0 ? 0.0022 : -0.0020) * t;
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               side * 0.5, -0.8, 0.0, 0.022, 0.018, 0.015, 0, 0, 0.00038 * scale, 0.0, trioTag, 0.28);
      }
    }
  }

  // B) FOUR SCALLOPED PEACOCK WINGS WITH TRUE CIRCULAR PHYSICAL-SPACE EYESPOTS (10931, 10932, 10939.jpg!)
  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const uSteps = Math.round(78 * detailMul);
    const vSteps = Math.round(54 * detailMul);

    // ---- B1. FOREWING ----
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const hookTooth = Math.exp(-Math.pow((v - 0.80) / 0.085, 2.0)) * 0.0044;
        const subScallop = Math.sin(v * Math.PI * 5.0) * 0.0009 * smoothstepJS(0.10, 0.65, v);
        const reach = (mix(0.0218, 0.0290, safePow(v, 0.55)) + hookTooth + subScallop) * (1.0 - smoothstepJS(0.92, 1.0, v) * 0.14);

        const ax = 0.0018 + u * reach; // Positive physical outward distance from midline (m)
        const lx = side * ax;
        const leadZ = 0.0052 + Math.sin(u * Math.PI * 0.55) * 0.0112;
        const trailZ = 0.0002 - u * 0.0034 + Math.sin(u * Math.PI) * 0.0012;
        const lz = mix(trailZ, leadZ, safePow(v, 0.88));
        const camberY = 0.0010 + Math.sin(u * Math.PI) * 0.0010 + Math.sin(v * Math.PI) * 0.0004;

        for (const surf of [1, -1]) {
          const ly = camberY + surf * 0.00022;
          let col: Vec3;
          let sub = 0.62;
          let glyph = 12;

          if (surf > 0) {
            col = mixCol(COL_SCARLET, COL_SCARLET_HI, smoothstepJS(0.22, 0.72, u) * 0.58);

            // Subtle dark wing veins
            const veinAngle = Math.atan2(lz - 0.001, ax + 0.002);
            const veinLine = smoothstepJS(0.90, 0.99, Math.abs(Math.sin(veinAngle * 9.0)));
            col = mixCol(col, [0.18, 0.012, 0.006], veinLine * 0.28);

            // Lush dark velvety mahogany-brown basal zone dusted with sparkling golden hair-scales (10931, 10939!)
            const baseDist = Math.hypot(ax * 1.15, (lz - 0.001) * 1.35);
            const baseMask = 1.0 - smoothstepJS(0.0035, 0.0082, baseDist);
            if (baseMask > 0.05) {
              const dust = smoothstepJS(0.42, 0.80, vnoise3(ax * 950, lz * 950, side * 3.1));
              col = mixCol(col, mixCol(COL_BODY_DARK, COL_GOLD_DUST, dust * 0.88), baseMask * 0.90);
            }

            // Crisp FINE black-and-cream zebra costal striae right on the leading edge (v > 0.945 — NOT a thick white bar!)
            if (v > 0.945 && u < 0.54) {
              const zebra = Math.sin(u * 86.0) > 0.0 ? 1.0 : 0.0;
              col = mixCol(COL_JET_BLACK, COL_CREAM_GOLD, zebra * 0.85);
              sub = 0.30;
            }

            // Outer scalloped dark charcoal-olive wing margin
            const outerBorder = smoothstepJS(0.880, 0.935, u);
            if (outerBorder > 0.05) {
              col = mixCol(col, COL_MARGIN_DRK, outerBorder * 0.92);
              sub = 0.26;
            }

            // Crisp triangular black costal wedges + bright butter-cream costal bar in physical (ax, lz) coords!
            const blackWedge1 = 1.0 - smoothstepJS(0.0016, 0.0028, Math.hypot((ax - 0.0115) * 1.3, (lz - 0.0115) * 0.95));
            const blackWedge2 = 1.0 - smoothstepJS(0.0024, 0.0040, Math.hypot((ax - 0.0170) * 1.05, (lz - 0.0112) * 0.95));
            const creamBar1   = 1.0 - smoothstepJS(0.0012, 0.0022, Math.hypot((ax - 0.0142) * 1.5, (lz - 0.0124) * 0.90));
            if (blackWedge1 > 0.20 || blackWedge2 > 0.20) {
              col = mixCol(col, COL_JET_BLACK, clamp(Math.max(blackWedge1, blackWedge2), 0.0, 1.0));
              sub = 0.22;
            }
            if (creamBar1 > 0.20) {
              col = mixCol(col, COL_CREAM_GOLD, creamBar1);
              sub = 0.72;
            }

            // TRUE CIRCULAR PHYSICAL-SPACE FOREWING PEACOCK EYESPOT (center: ax = 0.0222 m, lz = 0.0102 m, R = 0.0047 m!)
            const ex = (ax - 0.0222) / 0.0048;
            const ez = (lz - 0.0102) / 0.0045;
            const er = Math.hypot(ex, ez);
            if (er < 1.12) {
              const outerRing = smoothstepJS(0.56, 0.72, er) * (1.0 - smoothstepJS(0.92, 1.08, er));
              // Inner/upper arc = glowing golden butter-cream; outer/lower arc = electric iridescent cobalt-blue & lilac!
              const isOuterBlueArc = smoothstepJS(-0.18, 0.30, ex - ez * 0.52);
              if (outerRing > 0.15) {
                const ringCol = mixCol(COL_CREAM_GOLD, mixCol(COL_EYE_VIOLET, COL_EYE_BLUE, smoothstepJS(0.74, 0.98, er)), isOuterBlueArc);
                col = mixCol(col, ringCol, outerRing);
                sub = isOuterBlueArc > 0.45 ? 0.54 : 0.74;
                glyph = isOuterBlueArc > 0.45 ? 5 : 10;
              }
              if (er < 0.68) {
                const pupilT = 1.0 - smoothstepJS(0.52, 0.68, er);
                const innerBlueGlint = smoothstepJS(0.28, 0.56, er) * smoothstepJS(0.02, 0.52, ex - ez * 0.42);
                const darkTopCore = 1.0 - smoothstepJS(0.18, 0.46, Math.hypot(ex + 0.14, ez - 0.22));
                let pCol = mixCol(COL_EYE_PUPIL, COL_JET_BLACK, darkTopCore * 0.90);
                pCol = mixCol(pCol, mixCol(COL_EYE_VIOLET, COL_WHITE_DOT, 0.38), innerBlueGlint * 0.88);
                col = mixCol(col, pCol, pupilT);
                sub = innerBlueGlint > 0.35 ? 0.54 : 0.22;
              }
            }

            // Twin crisp round snow-white sub-apical dots in physical (ax, lz) coords! (10931, 10932, 10939!)
            const wd1 = 1.0 - smoothstepJS(0.00055, 0.00095, Math.hypot(ax - 0.0218, lz - 0.0044));
            const wd2 = 1.0 - smoothstepJS(0.00048, 0.00085, Math.hypot(ax - 0.0205, lz - 0.0020));
            const wDot = Math.max(wd1, wd2);
            if (wDot > 0.20) {
              col = mixCol(col, COL_WHITE_DOT, wDot);
              sub = 0.78;
              glyph = 10;
            }
          } else {
            const ripple = Math.sin(ax * 2600.0 + vnoise3(ax * 600, lz * 600, 2.0) * 6.0) * 0.5 + 0.5;
            const midBand = smoothstepJS(0.45, 0.58, u) * 0.32;
            col = mixCol(COL_UNDER_LEAF, [0.090, 0.075, 0.062], ripple * 0.45 + midBand);
            sub = 0.24;
            glyph = 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.007);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, glyph, 0.00082 * scale, u, trioTag + rng() * 0.1, sub);
        }
      }
    }

    // ---- B2. HINDWING WITH TRUE CIRCULAR COBALT-BLUE EYESPOT ----
    const huSteps = Math.round(64 * detailMul);
    const hvSteps = Math.round(50 * detailMul);
    for (let iu = 0; iu <= huSteps; ++iu) {
      const u = iu / huSteps;
      for (let iv = 0; iv <= hvSteps; ++iv) {
        const v = iv / hvSteps;
        const tailPoint = Math.exp(-Math.pow((v - 0.42) / 0.11, 2.0)) * 0.0028;
        const scallop = Math.sin(v * Math.PI * 6.0) * 0.0008;
        const radMax = mix(0.0175, 0.0220, Math.sin(v * Math.PI * 0.85)) + tailPoint + scallop;
        const ang = mix(-1.42, 0.06, v);
        const rDist = u * radMax;
        const ax = 0.0014 + Math.cos(ang) * rDist;
        const lx = side * ax;
        const lz = -0.0005 + Math.sin(ang) * rDist;
        const camberY = 0.0006 + Math.sin(u * Math.PI) * 0.0007;

        for (const surf of [1, -1]) {
          const ly = camberY + surf * 0.00020;
          let col: Vec3;
          let sub = 0.62;
          let glyph = 12;

          if (surf > 0) {
            col = mixCol(COL_SCARLET, COL_SCARLET_HI, smoothstepJS(0.20, 0.72, u) * 0.40);
            const innerDark = clamp((1.0 - smoothstepJS(0.18, 0.46, u)) + (1.0 - smoothstepJS(0.10, 0.34, v)) * 0.85, 0.0, 1.0);
            if (innerDark > 0.05) {
              const goldHairs = smoothstepJS(0.40, 0.78, vnoise3(ax * 920, lz * 920, side * 4.2));
              col = mixCol(col, mixCol(COL_BODY_DARK, COL_GOLD_DUST, goldHairs * 0.88), innerDark * 0.90);
            }
            const margin = smoothstepJS(0.84, 0.93, u);
            if (margin > 0.05) {
              col = mixCol(col, COL_MARGIN_DRK, margin * 0.92);
              sub = 0.26;
            }

            // TRUE CIRCULAR PHYSICAL-SPACE HINDWING EYESPOT (center: ax = 0.0138 m, lz = -0.0068 m, R = 0.0042 m!)
            const hx = (ax - 0.0138) / 0.0042;
            const hz = (lz + 0.0068) / 0.0041;
            const hr = Math.hypot(hx, hz);
            if (hr < 1.16) {
              const halo = smoothstepJS(0.74, 0.90, hr) * (1.0 - smoothstepJS(0.98, 1.15, hr));
              if (halo > 0.1) {
                col = mixCol(col, [0.80, 0.76, 0.66], halo * 0.90);
                sub = 0.66;
              }
              if (hr < 0.84) {
                col = mixCol(col, COL_JET_BLACK, 1.0 - smoothstepJS(0.70, 0.84, hr));
                sub = 0.22;
              }
              if (hr < 0.56) {
                const blueT = 1.0 - smoothstepJS(0.38, 0.56, hr);
                const specBlue = vnoise3(ax * 1400, lz * 1400, 7.1);
                let eyeC = mixCol(COL_EYE_BLUE, COL_EYE_VIOLET, smoothstepJS(0.30, 0.72, specBlue));
                if (specBlue > 0.72) eyeC = mixCol(eyeC, COL_WHITE_DOT, 0.58);
                col = mixCol(col, eyeC, blueT);
                sub = 0.54; // Electric blue-violet iridescence!
                glyph = 5;
              }
            }
          } else {
            const ripple = Math.sin(ax * 2500.0 + vnoise3(ax * 600, lz * 600, 5.0) * 6.0) * 0.5 + 0.5;
            col = mixCol(COL_UNDER_LEAF, [0.088, 0.074, 0.060], ripple * 0.45);
            sub = 0.24;
            glyph = 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.007);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, glyph, 0.00080 * scale, u * 0.85, trioTag + rng() * 0.1, sub);
        }
      }
    }
  }
}

// =============================================================================
// 2. BRIMSTONE BUTTERFLY (Gonepteryx rhamni) v2 — MATCHED DIRECTLY TO 10933, 10934.jpg!
//    * Lush broad leaf-arched hooked forewing & full pointed-tail hindwing (ZERO boomerang gap!)
//    * Round physical-space rusty-orange discal spots & organic pale radiating leaf veins
//    * Sleek furry creamy-yellow thorax/abdomen + continuous fine rosy antennae & proboscis!
// =============================================================================
export function appendBrimstoneButterfly(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0,
  detailMul = 1.0,
  trioTag = 0.0
): void {
  const rng = createRng(seed ^ 0x62f1b83d);

  const COL_SULPHUR_TOP: Vec3   = [0.920, 0.850, 0.012]; // Vivid glowing male sulphur-yellow upperside
  const COL_SULPHUR_WARM: Vec3  = [0.965, 0.905, 0.048]; // Sunlit lemon-gold sheen
  const COL_LEAF_UNDER: Vec3    = [0.490, 0.690, 0.042]; // Translucent chartreuse-greenish leaf underside (10933, 10934!)
  const COL_VEIN_PALE: Vec3     = [0.850, 0.910, 0.350]; // Crisp raised pale botanical leaf veins
  const COL_RUST_SPOT: Vec3     = [0.680, 0.185, 0.012]; // Round crisp rusty-orange discal spot on every wing!
  const COL_BODY_CREAM: Vec3    = [0.920, 0.910, 0.780]; // Sleek velvety pale cream-yellow furry thorax & abdomen
  const COL_ROSY_ANT: Vec3      = [0.460, 0.145, 0.088]; // Rosy-pinkish-brown curved antennae & head collar (10933, 10934!)

  // A) Sleek Furry Creamy-Yellow Thorax, Abdomen, Head & Rosy Collar (NOT a chunky white sausage!)
  const bodySteps = Math.round(58 * detailMul);
  for (let is = 0; is <= bodySteps; ++is) {
    const s = is / bodySteps;
    const lz = mix(-0.0125, 0.0102, s);
    const abdEnv = Math.sin(safePow(clamp(s / 0.56, 0.0, 1.0), 0.72) * Math.PI);
    const thxEnv = Math.sin(safePow(clamp((s - 0.42) / 0.44, 0.0, 1.0), 0.78) * Math.PI);
    const hdEnv  = Math.sin(safePow(clamp((s - 0.80) / 0.20, 0.0, 1.0), 0.78) * Math.PI);
    const rx = Math.max(0.00055, abdEnv * 0.00145 + thxEnv * 0.00215 + hdEnv * 0.00135);
    const ry = Math.max(0.00055, abdEnv * 0.00140 + thxEnv * 0.00210 + hdEnv * 0.00135);
    for (let ic = 0; ic < 22; ++ic) {
      const a = (ic / 22) * Math.PI * 2.0 + (rng() - 0.5) * 0.10;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fuzz = 1.0 + (rng() - 0.5) * 0.15;
      const isEye = (s > 0.84 && s < 0.96 && Math.abs(ca) > 0.62);
      const isRosyCollar = (s > 0.72 && s < 0.84 && sa > 0.15);
      const col = isEye ? [0.14, 0.065, 0.038] as Vec3 : (isRosyCollar ? mixCol(COL_BODY_CREAM, COL_ROSY_ANT, 0.50) : COL_BODY_CREAM);
      const [r, g, bl] = jitterCol(col, rng, 0.010);
      b.push(ox + ca * rx * fuzz * scale, oy + sa * ry * fuzz * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, isEye ? 0 : 12, (isEye ? 0.00058 : 0.00078) * scale, 0.0, trioTag + rng() * 0.1, isEye ? 0.95 : 0.70);
    }
  }

  // Continuous Curved Rosy Antennae (48 dense steps) + Continuous Proboscis (36 steps) + Continuous Pale Legs!
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 48; ++i) {
      const t = i / 48;
      const ax = side * (0.0007 + t * 0.0046);
      const ay = 0.0008 + Math.sin(t * Math.PI * 0.72) * 0.0048 + t * 0.0034;
      const az = 0.0100 + t * 0.0064 - safePow(t, 2.2) * 0.0016;
      const col = mixCol(COL_ROSY_ANT, [0.28, 0.08, 0.04], smoothstepJS(0.75, 1.0, t));
      b.push(ox + ax * scale, oy + ay * scale, oz + az * scale,
             side * 0.3, 0.8, 0.5, col[0], col[1], col[2], 0, 0, (t > 0.84 ? 0.00060 : 0.00038) * scale, 0.0, trioTag, 0.36);
    }
    for (let li = 0; li < 2; ++li) {
      const bz = 0.0040 - li * 0.0034;
      for (let s = 0; s <= 28; ++s) {
        const t = s / 28;
        const lx = side * (0.0014 + Math.sin(t * Math.PI * 0.7) * 0.0025);
        const ly = -0.0015 - t * 0.0048;
        const lz = bz + (li === 0 ? 0.0024 : -0.0020) * t;
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               side * 0.5, -0.8, 0.0, 0.86, 0.88, 0.72, 0, 0, 0.00038 * scale, 0.0, trioTag, 0.68);
      }
    }
  }
  for (let i = 0; i <= 36; ++i) {
    const t = i / 36;
    const py = -0.0006 - Math.sin(t * Math.PI * 0.92) * 0.0034;
    const pz = 0.0104 + t * 0.0048;
    b.push(ox, oy + py * scale, oz + pz * scale, 0.0, -0.5, 0.85, 0.025, 0.020, 0.020, 0, 0, 0.00030 * scale, 0.0, trioTag, 0.30);
  }

  // B) AUTHENTIC LEAF-ARCHED BRIMSTONE WINGS WITH ROUND PHYSICAL-SPACE DISCAL SPOTS!
  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const uSteps = Math.round(74 * detailMul);
    const vSteps = Math.round(54 * detailMul);

    // ---- B1. BROAD LEAF-ARCHED HOOKED FOREWING (10933, 10934!) ----
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        // Graceful convex costal arch tapering into a sharp delicate falcate leaf-hook at apex (v ≈ 0.92)
        const apexHook = Math.exp(-Math.pow((v - 0.93) / 0.065, 2.0)) * 0.0036;
        const outerDip = -Math.sin(clamp((v - 0.28) / 0.58, 0.0, 1.0) * Math.PI) * 0.0018;
        const reach = mix(0.0225, 0.0285, safePow(v, 0.50)) + apexHook + outerDip;

        const ax = 0.0018 + u * reach;
        const lx = side * ax;
        // Smooth gentle botanical leaf sweep (NO extreme boomerang forward hook!)
        const leadZ = 0.0050 + Math.sin(u * Math.PI * 0.62) * 0.0085 + u * 0.0020;
        const trailZ = -0.0004 - u * 0.0024;
        const lz = mix(trailZ, leadZ, safePow(v, 0.86));
        const camberY = 0.0010 + Math.sin(u * Math.PI) * 0.0010;

        // Crisp raised pale leaf veins
        const midrib = Math.exp(-Math.pow((v - (0.50 + u * 0.14)) / 0.022, 2.0)) * (1.0 - smoothstepJS(0.72, 0.96, u));
        const vAng = Math.atan2(lz - 0.0008, ax + 0.003);
        const radialVein = smoothstepJS(0.91, 0.99, Math.abs(Math.sin(vAng * 10.5))) * smoothstepJS(0.18, 0.42, u);
        const veinMask = clamp(Math.max(midrib, radialVein * 0.82), 0.0, 1.0);

        // TRUE ROUND PHYSICAL-SPACE RUSTY-ORANGE DISCAL SPOT (center: ax = 0.0138 m, lz = 0.0064 m, R = 0.0011 m!)
        const orangeSpot = 1.0 - smoothstepJS(0.00075, 0.00125, Math.hypot(ax - 0.0138, lz - 0.0064));
        const rimDot = smoothstepJS(0.96, 0.995, u) * smoothstepJS(0.84, 0.96, Math.abs(Math.sin(v * 24.0)));
        const rootCurve = (1.0 - smoothstepJS(0.02, 0.12, u)) * smoothstepJS(0.35, 0.78, v);

        for (const surf of [1, -1]) {
          const ly = camberY + surf * (0.00022 + veinMask * 0.00018);
          let col = surf > 0
            ? mixCol(COL_SULPHUR_TOP, COL_SULPHUR_WARM, smoothstepJS(0.15, 0.85, u) * 0.52)
            : mixCol(COL_LEAF_UNDER, COL_SULPHUR_TOP, smoothstepJS(0.45, 0.98, u) * 0.25);
          col = mixCol(col, COL_VEIN_PALE, veinMask * (surf < 0 ? 0.85 : 0.42));
          if (orangeSpot > 0.15) col = mixCol(col, COL_RUST_SPOT, orangeSpot);
          if (rimDot > 0.25) col = mixCol(col, COL_ROSY_ANT, rimDot * 0.78);
          if (rootCurve > 0.45 && surf < 0) col = mixCol(col, COL_ROSY_ANT, rootCurve * 0.55);

          const [r, g, bl] = jitterCol(col, rng, 0.007);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, veinMask > 0.45 ? 10 : 12, 0.00082 * scale, u, trioTag + rng() * 0.1, 0.74);
        }
      }
    }

    // ---- B2. FULL LUSH POINTED LEAF-TAIL HINDWING ----
    const huSteps = Math.round(64 * detailMul);
    const hvSteps = Math.round(50 * detailMul);
    for (let iu = 0; iu <= huSteps; ++iu) {
      const u = iu / huSteps;
      for (let iv = 0; iv <= hvSteps; ++iv) {
        const v = iv / hvSteps;
        const tailSpike = Math.exp(-Math.pow((v - 0.45) / 0.080, 2.0)) * 0.0046;
        const radMax = mix(0.0185, 0.0235, Math.sin(v * Math.PI * 0.86)) + tailSpike;
        const ang = mix(-1.46, 0.12, v); // Overlaps cleanly under forewing -> ZERO V-gap!
        const rDist = u * radMax;
        const ax = 0.0014 + Math.cos(ang) * rDist;
        const lx = side * ax;
        const lz = -0.0005 + Math.sin(ang) * rDist;
        const camberY = 0.0006 + Math.sin(u * Math.PI) * 0.0007;

        const mainRib = Math.exp(-Math.pow((v - 0.45) / 0.022, 2.0));
        const latVein = smoothstepJS(0.91, 0.99, Math.abs(Math.sin((v - 0.45) * 18.0 + u * 2.2))) * smoothstepJS(0.16, 0.42, u);
        const veinMask = clamp(Math.max(mainRib * 0.95, latVein * 0.78), 0.0, 1.0);

        // TRUE ROUND PHYSICAL-SPACE HINDWING RUSTY-ORANGE DISCAL SPOT (center: ax = 0.0112 m, lz = -0.0066 m, R = 0.0013 m!)
        const orangeSpot = 1.0 - smoothstepJS(0.00085, 0.00145, Math.hypot(ax - 0.0112, lz + 0.0066));
        const rimDot = smoothstepJS(0.96, 0.995, u) * smoothstepJS(0.84, 0.96, Math.abs(Math.sin(v * 22.0)));

        for (const surf of [1, -1]) {
          const ly = camberY + surf * (0.00020 + veinMask * 0.00018);
          let col = surf > 0
            ? mixCol(COL_SULPHUR_TOP, COL_SULPHUR_WARM, smoothstepJS(0.15, 0.85, u) * 0.48)
            : mixCol(COL_LEAF_UNDER, COL_SULPHUR_TOP, smoothstepJS(0.55, 0.98, u) * 0.22);
          col = mixCol(col, COL_VEIN_PALE, veinMask * (surf < 0 ? 0.88 : 0.45));
          if (orangeSpot > 0.15) col = mixCol(col, COL_RUST_SPOT, orangeSpot);
          if (rimDot > 0.25) col = mixCol(col, COL_ROSY_ANT, rimDot * 0.78);

          const [r, g, bl] = jitterCol(col, rng, 0.007);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, veinMask > 0.45 ? 10 : 12, 0.00080 * scale, u * 0.85, trioTag + rng() * 0.1, 0.74);
        }
      }
    }
  }
}

// =============================================================================
// 3. EMPEROR DRAGONFLY (Anax imperator) v2 — COMPLETE ANATOMICAL & WING OVERHAUL!
//    Matched directly to 10935, 10936, 10938, 10940.jpg:
//    * UNIFIED HELMET-DOME HEAD (single seamless wrap-around turquoise-to-lime compound eye hood
//      capping the sculpted lemon-green frons — ZERO 3-ball snowman head!)
//    * FORWARD-SLOPED MUSCULAR APPLE-GREEN THORAX WEDGE (taller angled insect synthorax with dark
//      lateral sutures & zero purple sheen — ZERO green beach ball!)
//    * ULTRA-FINE CONTINUOUS UNBROKEN LACY DRAGONFLY WING VENATION (dense continuous costal/longitudinal/
//      polygonal cross-veins + warm amber pterostigma — ZERO floating round polka-dot beads!)
//    * DENSE CONTINUOUS SPINY JET-BLACK LEGS (32 steps/segment — ZERO dotted stick chains!)
// =============================================================================
export function appendEmperorDragonfly(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0,
  detailMul = 1.0,
  trioTag = 0.0
): void {
  const rng = createRng(seed ^ 0x73e41b95);

  const COL_EYE_SKY: Vec3      = [0.032, 0.480, 0.800]; // Upper turquoise-sky compound eye dome (10936, 10935!)
  const COL_EYE_LIME: Vec3     = [0.220, 0.620, 0.120]; // Lower apple-lime compound eye cheek (10936, 10940!)
  const COL_FACE_YELLOW: Vec3  = [0.680, 0.740, 0.075]; // Sculpted chartreuse-yellow frons & face mask (10940!)
  const COL_THORAX_GREEN: Vec3 = [0.215, 0.540, 0.052]; // Vibrant glossy apple-lime-green synthorax (10936, 10940!)
  const COL_THORAX_DARK: Vec3  = [0.050, 0.115, 0.022]; // Crisp dark thoracic sutures
  const COL_ABD_BLUE: Vec3     = [0.024, 0.450, 0.940]; // Dazzling electric sky-blue abdomen! (10935, 10936, 10940!)
  const COL_ABD_CYAN: Vec3     = [0.085, 0.650, 0.970]; // Bright metallic azure-cyan abdominal sides
  const COL_JET_BLACK: Vec3    = [0.012, 0.014, 0.018]; // Scalloped jet-black dorsal stripe, claspers & spiny legs
  const COL_VEIN_DARK: Vec3    = [0.042, 0.038, 0.032]; // Crisp dark-charcoal/bronze wing veins
  const COL_VEIN_FINE: Vec3    = [0.088, 0.080, 0.068]; // Ultra-fine interior wing cell lattice filaments
  const COL_STIGMA_AMB: Vec3   = [0.440, 0.215, 0.042]; // Warm amber-brown pterostigma cell near each wingtip!
  const COL_GLASS_SHEEN: Vec3  = [0.760, 0.820, 0.720]; // Ultra-delicate gossamer wing shimmer

  // A) UNIFIED SCULPTED HELMET-DOME DRAGONFLY HEAD (z ≈ +0.0175..+0.0245 m — ZERO 3-BALL SNOWMAN!)
  //    One cohesive kidney-helmet surface where massive compound eyes cover the entire upper/side dome
  //    meeting seamlessly along the dorsal seam, and blend flush into the forward chartreuse frons!
  const goldenAng = Math.PI * (3.0 - Math.sqrt(5.0));
  const headPts = Math.round(1450 * detailMul);
  const hx0 = 0.0, hy0 = 0.0012, hz0 = 0.0204;
  for (let i = 0; i < headPts; ++i) {
    const sy = 1.0 - ((i + 0.5) / headPts) * 2.0;
    const rad = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
    const th = goldenAng * i;
    const sx = Math.cos(th) * rad, sz = Math.sin(th) * rad;
    const absSx = Math.abs(sx);

    // Sculpt authentic wrap-around dragonfly helmet contour:
    //   * Broad laterally (0.0056 m half-width), tall eye dome (0.0045 m), flatter rear (concave cup hugging thorax!)
    //   * Subtle central vertical crease between the two huge compound eyes on top/front
    const eyeSeamDip = Math.exp(-Math.pow(absSx / 0.14, 2.0)) * smoothstepJS(-0.1, 0.6, sy) * 0.0005;
    const rearCup = sz < -0.25 ? (1.0 - Math.abs(sz + 0.25) * 0.42) : 1.0;
    const fronsBulge = (sz > 0.45 && sy < 0.15 && absSx < 0.52) ? 0.0009 * (1.0 - absSx * 1.4) : 0.0;
    const lx = hx0 + sx * 0.0056;
    const ly = hy0 + sy * 0.0044 - eyeSeamDip;
    const lz = hz0 + sz * 0.0038 * rearCup + fronsBulge;

    // Region masks: lower-front center = chartreuse-yellow frons & mouthparts; rest of dome = massive wrap-around compound eyes!
    const isFrons = (sz > 0.36 && sy < 0.14 && absSx < 0.56);
    const isRearNeck = (sz < -0.45 && absSx < 0.45);
    let col: Vec3;
    let sub = 0.93;
    let glyph = 0;

    if (isRearNeck) {
      col = COL_THORAX_DARK;
      sub = 0.30;
    } else if (isFrons) {
      const mouthBar = (sy < -0.45 && sy > -0.68 && sz > 0.52) ? 0.85 : 0.0;
      const topBlueLip = smoothstepJS(-0.02, 0.14, sy) * 0.45;
      col = mixCol(COL_FACE_YELLOW, COL_EYE_SKY, topBlueLip);
      col = mixCol(col, COL_JET_BLACK, mouthBar);
      sub = 0.42;
      glyph = 12;
    } else {
      // Smooth wrap-around compound eyes: dazzling turquoise-sky top dome blending into apple-lime lower cheeks (10936, 10940!)
      const topMix = smoothstepJS(-0.18, 0.58, sy);
      col = mixCol(COL_EYE_LIME, COL_EYE_SKY, topMix);
      // Subtle dark pseudopupil glint on each lateral eye face
      const pDist = Math.hypot((absSx - 0.68) * 1.15, (sy - 0.14) * 1.15, (sz - 0.42) * 1.15);
      if (pDist < 0.34) {
        col = mixCol(col, [0.012, 0.032, 0.042], (1.0 - smoothstepJS(0.12, 0.34, pDist)) * 0.72);
      }
      // Ultra-fine dark dorsal eye-meeting line
      if (absSx < 0.07 && sy > 0.25) {
        col = mixCol(col, COL_THORAX_DARK, 0.65);
      }
      sub = 0.94;
    }
    const [r, g, bl] = jitterCol(col, rng, 0.008);
    b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
           sx, sy, sz, r, g, bl, 0, glyph, 0.00068 * scale, 0.0, trioTag, sub);
  }

  // B) FORWARD-SLOPED MUSCULAR APPLE-GREEN SYNTHORAX WEDGE (z = +0.001..+0.0175 m — ZERO GREEN BEACH BALL!)
  //    Authentic oblique dragonfly thorax (10936, 10940!): taller & narrower laterally, slanted backward from top wing-base
  //    down toward front legs, with crisp dark wing-muscle sutures & emerald-green dorsal sheen!
  const thxSteps = Math.round(56 * detailMul);
  for (let is = 0; is <= thxSteps; ++is) {
    const s = is / thxSteps; // 0 = rear thorax-to-abdomen taper, 1 = front neck collar
    const lzBase = mix(0.0015, 0.0172, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.74) * Math.PI);
    // Laterally compressed muscular prism (taller ry than rx!)
    const rx = Math.max(0.0015, env * 0.0044);
    const ry = Math.max(0.0016, env * 0.0056);
    for (let ic = 0; ic < 36; ++ic) {
      const a = (ic / 36) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Oblique synthorax shear: top shifts slightly back (-z), bottom shifts forward (+z) toward legs (10936, 10940!)
      const lx = ca * rx * (1.0 - Math.abs(sa) * 0.14);
      const ly = 0.0002 + sa * ry;
      const lz = lzBase - sa * 0.0022 * env;

      const suture1 = Math.exp(-Math.pow((s - 0.42 + sa * 0.28) / 0.026, 2.0));
      const suture2 = Math.exp(-Math.pow((s - 0.68 + sa * 0.24) / 0.024, 2.0));
      const dorsalKeel = (sa > 0.80 && Math.abs(ca) < 0.22) ? 0.60 : 0.0;
      const darkLine = clamp(Math.max(Math.max(suture1, suture2) * 0.78, dorsalKeel), 0.0, 1.0);

      let col = mixCol(COL_THORAX_GREEN, [0.34, 0.66, 0.10], smoothstepJS(0.0, 0.85, sa) * 0.36);
      col = mixCol(col, COL_THORAX_DARK, darkLine);
      if (sa < -0.62) col = mixCol(col, COL_JET_BLACK, 0.72);
      const [r, g, bl] = jitterCol(col, rng, 0.008);
      // subTag = 0.40 -> emerald-cyan metallic chitin sheen (NEVER Peacock violet!)
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, (s - 0.5) * 0.3, r, g, bl, 0, 3, 0.00078 * scale, 0.0, trioTag + rng() * 0.1, 0.40);
    }
  }

  // C) LONG SLENDER 10-SEGMENT ELECTRIC SKY-BLUE ABDOMEN W/ SCALLOPED JET-BLACK DORSAL STRIPE (10935, 10936, 10940!)
  const abdSteps = Math.round(150 * detailMul);
  for (let is = 0; is <= abdSteps; ++is) {
    const s = is / abdSteps;
    const lz = mix(0.0022, -0.0535, s);
    const archY = -safePow(s, 1.65) * 0.0044;
    const segF = s * 9.0;
    const segFrac = segF - Math.floor(segF);
    const segPinch = 1.0 - Math.exp(-Math.pow((segFrac - 0.05) / 0.08, 2.0)) * 0.11;
    const baseBulb = Math.exp(-Math.pow((s - 0.06) / 0.08, 2.0)) * 0.0014;
    const waistDip = -Math.exp(-Math.pow((s - 0.20) / 0.07, 2.0)) * 0.00095;
    const taper = mix(0.0023, 0.00135, safePow(s, 0.85));
    const rad = Math.max(0.00095, (taper + baseBulb + waistDip) * segPinch);

    for (let ic = 0; ic < 26; ++ic) {
      const a = (ic / 26) * Math.PI * 2.0 + (rng() - 0.5) * 0.05;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * rad, ly = archY + sa * rad * 0.96;

      const jointFlare = Math.exp(-Math.pow((segFrac - 0.90) / 0.18, 2.0)) * 0.36;
      const stripeHalfW = 0.28 + jointFlare + s * 0.18;
      const onBlackStripe = (sa > 0.20 && Math.abs(ca) < stripeHalfW);
      const onSegRing = (segFrac < 0.08 || segFrac > 0.94);
      const onDarkBelly = (sa < -0.58);

      let col: Vec3;
      let sub = 0.42;
      if (s < 0.075 && !onBlackStripe) {
        col = mixCol(COL_THORAX_GREEN, COL_ABD_BLUE, smoothstepJS(0.03, 0.075, s));
      } else if (onBlackStripe || onSegRing || onDarkBelly) {
        col = COL_JET_BLACK;
        sub = 0.30;
      } else {
        col = mixCol(COL_ABD_BLUE, COL_ABD_CYAN, smoothstepJS(-0.2, 0.7, sa) * 0.65);
        sub = 0.42; // Crisp azure-cyan metallic chitin sheen!
      }
      const [r, g, bl] = jitterCol(col, rng, 0.008);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, onBlackStripe ? 0 : 3, 0.00072 * scale, 0.0, trioTag + rng() * 0.1, sub);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 16; ++i) {
      const t = i / 16;
      const lx = side * (0.00045 + Math.sin(t * Math.PI) * 0.00055);
      const ly = -0.0044 - t * 0.0005;
      const lz = -0.0535 - t * 0.0046;
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale, side * 0.4, 0.8, -0.3, 0.018, 0.018, 0.022, 0, 0, 0.00042 * scale, 0.0, trioTag, 0.34);
    }
  }

  // D) 6 CONTINUOUS RAZOR-SHARP SPINY JET-BLACK HUNTING LEGS (32 steps/segment -> ZERO DOTTED CHAINS!)
  for (const side of [-1, 1]) {
    for (let li = 0; li < 3; ++li) {
      const lz0 = 0.0142 - li * 0.0038;
      const root: Vec3 = [side * 0.0024, -0.0036, lz0];
      const knee: Vec3 = [side * (0.0046 + li * 0.0010), -0.0056 - li * 0.0007, lz0 + (li === 0 ? 0.0046 : -0.0018 * li)];
      const foot: Vec3 = [side * (0.0022 + li * 0.0008), -0.0098 - li * 0.0012, lz0 + (li === 0 ? 0.0092 : (li === 1 ? 0.0038 : -0.0062))];
      for (let seg = 0; seg < 2; ++seg) {
        const p0 = seg === 0 ? root : knee;
        const p1 = seg === 0 ? knee : foot;
        for (let s = 0; s <= 32; ++s) {
          const t = s / 32;
          b.push(ox + mix(p0[0], p1[0], t) * scale, oy + mix(p0[1], p1[1], t) * scale, oz + mix(p0[2], p1[2], t) * scale,
                 side * 0.5, -0.8, 0.0, 0.015, 0.015, 0.018, 0, 0, 0.00038 * scale, 0.0, trioTag, 0.90);
        }
      }
    }
  }

  // E) 4 CRYSTAL-CLEAR CONTINUOUS LACY VEINED DRAGONFLY WINGS (ZERO FLOATING POLKA-DOT BEADS!)
  //    High-density unbroken dark leading/trailing veins, 6 continuous longitudinal ribs,
  //    dense unbroken diagonal/polygonal cross-vein filigree & crisp amber pterostigma!
  const addDragonflyWing = (side: number, isHind: boolean, wPart: number): void => {
    const rootX = side * 0.0038;
    const rootY = isHind ? 0.0036 : 0.0042;
    const rootZ = isHind ? 0.0042 : 0.0112;
    const span  = isHind ? 0.0495 : 0.0525;
    const maxChord = isHind ? 0.0150 : 0.0112;

    const wingPos = (u: number, v: number): Vec3 => {
      const sweepZ = isHind ? (-u * 0.0052) : (u * 0.0026 - safePow(u, 2.2) * 0.0032);
      const analLobe = isHind ? Math.sin(clamp((u - 0.04) / 0.52, 0.0, 1.0) * Math.PI) * 0.0048 : 0.0;
      const tipTaper = u < 0.72 ? mix(0.68, 1.0, smoothstepJS(0.0, 0.30, u)) : Math.sqrt(Math.max(0.03, 1.0 - Math.pow((u - 0.72) / 0.28, 2.0)));
      const chord = maxChord * tipTaper + analLobe;
      const leadZ = rootZ + sweepZ + Math.sin(u * Math.PI * 0.65) * 0.0018;
      const trailZ = leadZ - chord;
      const lz = mix(trailZ, leadZ, v);
      const lx = rootX + side * u * span;
      const ly = rootY + u * 0.0020 + Math.sin(v * Math.PI * 3.0) * 0.00024 * (1.0 - u * 0.4);
      return [lx, ly, lz];
    };

    // E1. Continuous Razor-Crisp Leading Costal Vein & Trailing Perimeter (160 dense micro-steps!)
    for (let iu = 0; iu <= 160; ++iu) {
      const u = iu / 160;
      const [lx, ly, lz] = wingPos(u, 1.0);
      const [tx, ty, tz] = wingPos(u, 0.0);
      const isNodus = Math.abs(u - 0.50) < 0.018;
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             0.0, 1.0, 0.1, COL_VEIN_DARK[0], COL_VEIN_DARK[1], COL_VEIN_DARK[2],
             wPart, 7, (isNodus ? 0.00056 : 0.00044) * scale, u, trioTag, 0.32);
      b.push(ox + tx * scale, oy + ty * scale, oz + tz * scale,
             0.0, 1.0, -0.1, COL_VEIN_FINE[0], COL_VEIN_FINE[1], COL_VEIN_FINE[2],
             wPart, 7, 0.00034 * scale, u, trioTag, 0.34);
    }

    // E2. Crisp Warm Amber-Brown Pterostigma Cell Near Wingtip (u = 0.775..0.880, v = 0.84..0.99 — 10936, 10940!)
    for (let iu = 0; iu <= 24; ++iu) {
      const u = mix(0.775, 0.880, iu / 24);
      for (let iv = 0; iv <= 6; ++iv) {
        const v = mix(0.84, 0.99, iv / 6);
        const [lx, ly, lz] = wingPos(u, v);
        const col = jitterCol(COL_STIGMA_AMB, rng, 0.012);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, 0, 0.00046 * scale, u, trioTag, 0.40);
      }
    }

    // E3. 6 Continuous Unbroken Longitudinal Wing Veins (120 dense micro-steps each!)
    const longVs = [0.86, 0.71, 0.55, 0.39, 0.24, 0.11];
    for (let lv = 0; lv < longVs.length; ++lv) {
      const vBase = longVs[lv];
      const uMax = vBase < 0.18 ? 0.60 : (vBase < 0.36 ? 0.84 : 0.97);
      const steps = Math.round(125 * uMax * detailMul);
      for (let iu = 0; iu <= steps; ++iu) {
        const u = (iu / steps) * uMax;
        const vCurve = clamp(vBase + Math.sin(u * Math.PI) * 0.038 * (0.5 - vBase), 0.02, 0.98);
        const [lx, ly, lz] = wingPos(u, vCurve);
        const col = jitterCol(COL_VEIN_FINE, rng, 0.008);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, 11, 0.00034 * scale, u, trioTag, 0.34);
      }
    }

    // E4. Continuous Unbroken Lacy Cross-Veins (34 cross-ribs × 26 dense micro-steps = crisp unbroken spiderweb filigree!)
    //     + Subtle Golden-Glass Glint along basal wing membrane (NO big floating polka-dot circles!)
    const crossCount = Math.round(34 * detailMul);
    for (let ic = 1; ic < crossCount; ++ic) {
      const uBase = (ic / crossCount) * 0.96;
      const vSteps = 26;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        // Slight organic hexagonal offset between longitudinal vein rows (real Odonata polygonal venation!)
        const rowBucket = Math.floor(v * 6.0);
        const hexJitter = ((rowBucket & 1) ? 0.007 : -0.005) + (v - 0.5) * 0.014;
        const u = clamp(uBase + hexJitter, 0.015, 0.985);
        const [lx, ly, lz] = wingPos(u, v);
        // Fine continuous bronze-charcoal filament; subtle warm cellophane glint on interior vertices
        const isGlint = (iv % 5 === 2) && (ic % 2 === 0);
        const col = isGlint
          ? jitterCol(mixCol(COL_GLASS_SHEEN, [0.88, 0.82, 0.58], (1.0 - u) * 0.50), rng, 0.012)
          : jitterCol(COL_VEIN_FINE, rng, 0.008);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, isGlint ? 10 : 11,
               (isGlint ? 0.00032 : 0.00030) * scale, u, trioTag + rng() * 0.1, isGlint ? 0.90 : 0.36);
      }
    }
  };

  addDragonflyWing(-1, false, 1);
  addDragonflyWing( 1, false, 2);
  addDragonflyWing(-1, true,  3);
  addDragonflyWing( 1, true,  4);
}

export function generateInsectScene(seed: number, view: InsectView): GeneratedInsectCloud {
  const b = new PointCloudBuilder();
  if (view === 'peacock') {
    appendPeacockButterfly(b, seed, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0);
  } else if (view === 'brimstone') {
    appendBrimstoneButterfly(b, seed, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0);
  } else if (view === 'dragonfly') {
    appendEmperorDragonfly(b, seed, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0);
  } else {
    appendEmperorDragonfly(b, seed + 1, 0.0, 0.024, 0.0, 1.0, 0.88, 0.0);
    appendPeacockButterfly(b, seed + 2, -0.056, -0.014, 0.016, 1.0, 0.82, 0.35);
    appendBrimstoneButterfly(b, seed + 3, 0.056, -0.014, 0.016, 1.0, 0.82, 0.70);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SEPARATE EMERALD/AZURE VS PEACOCK VIOLET IRIDESCENCE
// + FULL MEADOW TRIO MOTION MODES + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
// -----------------------------------------------------------------------------

const SKY_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform float uTime;
out vec4 outColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
void main() {
  float h = clamp(vUv.y, 0.0, 1.0);
  vec3 col = mix(uHorizonCol, uZenithCol, pow(h, 0.62));
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.012, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.016, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.42), cMask * 0.24);
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.16;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const INSECT_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=partKind(0=body,1=LFW,2=RFW,3=LHW,4=RHW), y=glyphId, z=size, w=rigParam
layout(location = 4) in vec2 aLife; // x=animSeed, y=subTag

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uWind;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform float uForeFlap;
uniform float uHindFlap;
uniform float uWingHingeX;
uniform float uWingHingeY;
uniform float uIsTrio;
uniform float uIsDragonfly;
uniform float uTrioFold;
uniform float uStillFreeze;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vSubTag;

vec3 rotX(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}
vec3 rotZ(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
}

void main() {
  float part = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float rig = aAttr.w;
  float animSeed = aLife.x;
  float subTag = aLife.y;

  vSubTag = subTag;
  vec3 pos = aPos;
  vec3 N = normalize(aNormal);
  vec3 albedo = aColor;
  float activeM = 1.0 - uStillFreeze;

  if (uIsTrio > 0.5) {
    bool isLeftBfly = (animSeed > 0.25 && animSeed < 0.60);
    bool isRightBfly = (animSeed >= 0.60);
    vec3 anchor = isLeftBfly ? vec3(-0.056, -0.014, 0.016)
                : (isRightBfly ? vec3(0.056, -0.014, 0.016) : vec3(0.0, 0.024, 0.0));
    vec3 lp = pos - anchor;
    if (part > 0.5) {
      float side = (part < 1.5 || (part > 2.5 && part < 3.5)) ? -1.0 : 1.0;
      float hingeX = (isLeftBfly || isRightBfly) ? 0.0018 : 0.0038;
      float hingeY = (isLeftBfly || isRightBfly) ? 0.0010 : 0.0040;
      vec3 wp = lp - vec3(side * hingeX, hingeY, 0.0);
      float ang = 0.0;
      if (uTrioFold > 0.5) {
        if (isLeftBfly || isRightBfly) {
          float p = pow(0.5 + 0.5 * sin(uTime * 1.1 + (isRightBfly ? 1.5 : 0.0)), 2.5);
          ang = side * mix(1.42, 0.24, p);
        } else {
          ang = side * -0.16;
        }
      } else if (isLeftBfly) {
        ang = side * (sin(uTime * 11.5) * 0.72 + 0.28) * activeM;
      } else if (isRightBfly) {
        ang = side * (sin(uTime * 10.2 + 1.8) * 0.72 + 0.32) * activeM;
      } else {
        float ph = (part > 2.5) ? 1.95 : 0.0;
        ang = side * (sin(uTime * 34.0 + ph) * 0.42 + 0.08) * activeM;
      }
      wp = rotZ(wp, ang);
      N = rotZ(N, ang);
      lp = wp + vec3(side * hingeX, hingeY, 0.0);
    }
    vec3 bob = (uTrioFold > 0.5) ? vec3(0.0) : (isLeftBfly
      ? vec3(0.0, sin(uTime * 5.2) * 0.0035, 0.0)
      : (isRightBfly ? vec3(0.0, sin(uTime * 4.8 + 1.5) * 0.0035, 0.0) : vec3(0.0, sin(uTime * 2.4) * 0.0020, 0.0)));
    pos = anchor + lp + bob * activeM;
  } else {
    if (part > 0.5) {
      float side = (part < 1.5 || (part > 2.5 && part < 3.5)) ? -1.0 : 1.0;
      float flapVal = (part > 2.5) ? uHindFlap : uForeFlap;
      vec3 hp = pos - vec3(side * uWingHingeX, uWingHingeY, 0.0);
      float lag = (uIsDragonfly > 0.5) ? 0.0 : (rig * rig * 0.14 * sin(uTime * 12.0 - 0.6) * activeM);
      float ang = side * (flapVal + lag);
      hp = rotZ(hp, ang);
      N = rotZ(N, ang);
      pos = hp + vec3(side * uWingHingeX, uWingHingeY, 0.0);
    }
    pos = rotZ(pos, uBodyAngles.z);
    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(rotZ(N, uBodyAngles.z), uBodyAngles.y), uBodyAngles.x));
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);
  float fresnel = pow(1.0 - ndv, 2.5);

  // Separate Chitin Emerald-Cyan Sheen (0.37..0.46, NO purple!) from Peacock Eyespot Violet-Blue Iridescence (0.49..0.58)!
  float isChitin = smoothstep(0.37, 0.40, subTag) * (1.0 - smoothstep(0.45, 0.48, subTag));
  float isPeacockEye = smoothstep(0.49, 0.52, subTag) * (1.0 - smoothstep(0.57, 0.60, subTag));
  vec3 chitinTint = mix(vec3(0.18, 0.72, 0.62), vec3(0.20, 0.85, 0.98), clamp(pow(ndh, 14.0), 0.0, 1.0));
  vec3 eyeTint = mix(vec3(0.06, 0.36, 0.98), vec3(0.42, 0.18, 0.98), clamp(fresnel * 1.1, 0.0, 1.0));

  // Sunlit Translucent Butterfly Wing Scales & Leaf Veins!
  float isTranslucent = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.83, 0.88, subTag));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.4);
  float sss = isTranslucent * (0.26 * fresnel + 0.70 * backLight);

  // Glossy Compound Eyes & Gossamer Wing Specular Sheen!
  float isGloss = smoothstep(0.86, 0.94, subTag);
  float spec = (isGloss * 1.35 + isChitin * 0.42 + isPeacockEye * 0.50) * pow(ndh, mix(28.0, 110.0, isGloss));
  vec3 specCol = mix(vec3(0.75, 0.96, 0.94), vec3(1.0, 0.99, 0.94), isGloss);

  vec3 hemi = mix(vec3(0.10, 0.12, 0.09), uSkyCol * 0.48 + vec3(0.06, 0.07, 0.08), N.y * 0.5 + 0.5) * 0.62;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + chitinTint * (isChitin * pow(ndh, 14.0) * 0.36) * uSunCol
           + eyeTint * (isPeacockEye * (pow(ndh, 12.0) * 0.55 + fresnel * 0.26)) * uSunCol
           + specCol * spec * uSunCol
           + albedo * vec3(1.14, 1.05, 0.88) * sss * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.008);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.04, 0.16, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.6, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const INSECT_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vSubTag;

out vec4 outColor;

void main() {
  if (vPointSize < 1.0) discard;

  vec2 c = gl_PointCoord - 0.5;
  float r2 = dot(c, c);
  if (r2 > 0.244) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    vec2 cellUv = clamp(gl_PointCoord, 0.04, 0.96);
    float cellTone = 1.0;
    float glyphMask = 1.0;

    if (vPointSize > 14.0) {
      // CLOSE-UP ANTI-SPLIT FREEZE (exact 1:1 with main-game 10x14 px anchored micro-ASCII tiling!):
      vec2 subPos = ((gl_PointCoord - 0.5) * vPointSize) / vec2(10.0, 14.0) + 0.5;
      vec2 subCell = floor(subPos);
      vec2 localUv = fract(subPos);
      if (localUv.x < 0.08 || localUv.x > 0.92 || localUv.y < 0.07 || localUv.y > 0.93) {
        glyphMask = 0.0;
      }
      cellUv = clamp((localUv - vec2(0.08, 0.07)) / vec2(0.84, 0.86), 0.01, 0.99);
      if (abs(subCell.x) > 0.5 || abs(subCell.y) > 0.5) {
        vec3 p3 = fract(vec3(subCell.xyx + vec3(g * 3.17, g * 7.13, g * 5.29)) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        float cellHash = fract((p3.x + p3.y) * p3.z);
        if (g < 7.0) {
          g = mod(g + floor(cellHash * 4.0), 7.0);
        } else if (cellHash > 0.45) {
          g = mod(g + floor(cellHash * 3.0), 7.0);
        }
        cellTone = 0.96 + 0.08 * cellHash;
      }
    }

    float u = (g + cellUv.x) / uGlyphCount;
    float v = cellUv.y;
    float ink = texture(uAtlas, vec2(u, v)).r * glyphMask;
    float edgeShade = 1.0 - smoothstep(0.15, 0.244, r2) * 0.06;
    vec3 col = mix(vColor * 0.91, min(vColor * 1.09 + vec3(0.008), vec3(1.0)), smoothstep(0.24, 0.74, ink));
    outColor = vec4(clamp(col * cellTone * edgeShade, 0.0, 1.0), 1.0);
  } else {
    outColor = vec4(vColor, 1.0);
  }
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
  ctx.font = 'bold 31px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; ++i) {
    ctx.fillText(PURE_ASCII_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
  }
  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create ASCII atlas texture');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function compileProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const compile = (type: number, src: string): WebGLShader => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error('Shader creation failed');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'unknown';
      gl.deleteShader(sh);
      throw new Error(`Shader compile error: ${log}`);
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Program creation failed');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'unknown';
    throw new Error(`Program link error: ${log}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

function perspectiveMat(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function lookAtMat(eye: Vec3, target: Vec3): Float32Array {
  const [zx, zy, zz] = normalize3(eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]);
  const [xx, xy, xz] = normalize3(zz, 0, -zx);
  const [yx, yy, yz] = [zy * xz - zz * xy, zz * xx - zx * xz, zx * xy - zy * xx];
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mulMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; ++c) {
    for (let r = 0; r < 4; ++r) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

export class InsectsLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: InsectsLabState) => void;
  private skyProg: WebGLProgram;
  private insectProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.42;
  private camPitch = 0.72;
  private camDist = 0.110;
  private camTarget: Vec3 = [0.0, 0.0, 0.0];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: InsectsLabState = {
    seed: 20261218,
    view: 'peacock',
    motion: 'flutter',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: InsectsLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.insectProg = compileProgram(gl, INSECT_VS, INSECT_FS);
    this.atlasTex = buildPureAsciiAtlas(gl);

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) throw new Error('VAO/VBO creation failed');
    this.vao = vao;
    this.vbo = vbo;

    this.bindInput();
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  private bindInput(): void {
    const pointers = new Map<number, { x: number; y: number }>();
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      } else if (pointers.size === 2) {
        this.dragging = false;
        const pts = Array.from(pointers.values());
        this.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchDist > 1) {
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.025, 0.55);
        }
        this.pinchDist = d;
      } else if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.camYaw -= dx * 0.0065;
        this.camPitch = clamp(this.camPitch + dy * 0.0065, -1.42, 1.42);
      }
    });
    const endPtr = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) this.pinchDist = 0;
      if (pointers.size === 0) this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.025, 0.55);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateInsectScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = INSECT_STRIDE * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 36);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 2, gl.FLOAT, false, stride, 52);
    gl.bindVertexArray(null);
    this.onState({ ...this.state });
  }

  shuffleDNA(): void {
    this.state.seed = ((this.state.seed * 1664525 + 1013904223) >>> 0) || 1;
    this.rebuildGeometry();
  }

  setView(view: InsectView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setMotion(m: InsectMotion): void {
    this.state.motion = m;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: InsectAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: InsectWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: InsectTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: InsectCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: InsectCamPreset): void {
    const isDf = this.state.view === 'dragonfly';
    const isTrio = this.state.view === 'meadow_trio';
    const baseDist = isTrio ? 0.24 : (isDf ? 0.165 : 0.110);
    const tgtZ = isDf ? -0.012 : 0.0;
    if (c === 'dorsal') {
      this.camYaw = 0.05; this.camPitch = 1.32; this.camDist = baseDist * 0.95;
      this.camTarget = [0.0, 0.0, tgtZ];
    } else if (c === 'side') {
      this.camYaw = 1.52; this.camPitch = 0.12; this.camDist = baseDist;
      this.camTarget = [0.0, isDf ? 0.0 : 0.006, tgtZ];
    } else if (c === 'front') {
      this.camYaw = 0.08; this.camPitch = 0.14; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, 0.004, tgtZ];
    } else if (c === 'macro') {
      // EXACT focal macro framing per view (fixed v1 empty wing-edge zoom in Meadow Trio!)
      if (isTrio) {
        this.camYaw = 0.65; this.camPitch = 0.28; this.camDist = 0.072;
        this.camTarget = [0.0, 0.025, 0.014]; // Locks straight onto the Emperor Dragonfly helmet head & thorax!
      } else if (isDf) {
        this.camYaw = 0.72; this.camPitch = 0.24; this.camDist = 0.058;
        this.camTarget = [0.0, 0.002, 0.015]; // Locks straight onto compound eyes + thorax!
      } else {
        this.camYaw = 0.24; this.camPitch = 1.05; this.camDist = 0.054;
        this.camTarget = [0.014, 0.002, 0.006]; // Locks straight onto forewing eyespot / discal spot!
      }
    } else {
      if (isTrio) {
        this.camYaw = 0.34; this.camPitch = 0.42; this.camDist = 0.235;
        this.camTarget = [0.0, 0.004, 0.004];
      } else if (isDf) {
        this.camYaw = 0.92; this.camPitch = 0.32; this.camDist = 0.155;
        this.camTarget = [0.0, 0.0, -0.010];
      } else {
        this.camYaw = 0.42; this.camPitch = 0.72; this.camDist = 0.110;
        this.camTarget = [0.0, 0.003, 0.0];
      }
    }
  }

  start(): void {
    const loop = (now: number) => {
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private renderFrame(nowMs: number): void {
    const gl = this.gl;
    const elapsed = (nowMs - this.startMs) * 0.001;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.04, 0.03, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.48, 0.78, 0.40];
    let sunCol: Vec3 = [1.38, 1.32, 1.20];
    let skyCol: Vec3 = [0.58, 0.80, 0.96];
    let zenith: Vec3 = [0.18, 0.44, 0.78];
    let horizon: Vec3 = [0.56, 0.76, 0.66];

    if (this.state.timePreset === 'golden') {
      sunDir = [0.68, 0.38, 0.62]; sunCol = [1.46, 1.12, 0.76];
      zenith = [0.18, 0.38, 0.70]; horizon = [0.82, 0.72, 0.56];
      skyCol = [0.76, 0.72, 0.64];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.80, 0.24, 0.54]; sunCol = [1.36, 0.90, 0.62];
      zenith = [0.14, 0.28, 0.54]; horizon = [0.84, 0.60, 0.46];
      skyCol = [0.76, 0.64, 0.58];
    } else if (this.state.timePreset === 'dusk') {
      sunDir = [-0.55, 0.26, 0.78]; sunCol = [1.18, 0.84, 0.68];
      zenith = [0.10, 0.18, 0.40]; horizon = [0.56, 0.44, 0.52];
      skyCol = [0.48, 0.52, 0.70];
    }

    const wind = this.state.weather === 'breeze' ? 0.45 : 0.14;

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const eye: Vec3 = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.005, 12.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const isDf = this.state.view === 'dragonfly';
    const isTrio = this.state.view === 'meadow_trio';
    const isStill = this.state.motion === 'inspect';

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0, bodyBank = 0.0;
    let foreFlap = 0.0, hindFlap = 0.0;

    if (isStill) {
      foreFlap = isDf ? 0.06 : 0.12;
      hindFlap = isDf ? 0.04 : 0.12;
    } else if (isDf) {
      if (this.state.motion === 'land_fold') {
        foreFlap = -0.18;
        hindFlap = -0.14;
        bodyPitch = 0.34;
      } else if (this.state.motion === 'hover_zip') {
        const cyc = elapsed % 3.4;
        const zip = cyc > 2.4 ? Math.sin(((cyc - 2.4) / 1.0) * Math.PI) : 0.0;
        bodyOffset = [zip * 0.022, Math.sin(elapsed * 4.0) * 0.0008, 0.0];
        bodyBank = zip * 0.26;
        foreFlap = Math.sin(elapsed * 36.0) * 0.44 + 0.08;
        hindFlap = Math.sin(elapsed * 36.0 + 1.95) * 0.44 + 0.06;
      } else {
        bodyOffset = [0.0, Math.sin(elapsed * 3.2) * 0.0012, 0.0];
        foreFlap = Math.sin(elapsed * 34.0) * 0.42 + 0.08;
        hindFlap = Math.sin(elapsed * 34.0 + 1.95) * 0.42 + 0.06;
      }
    } else if (!isTrio) {
      if (this.state.motion === 'land_fold') {
        const openPulse = Math.pow(0.5 + 0.5 * Math.sin(elapsed * 1.15), 2.5);
        const foldAng = mix(1.44, 0.22, openPulse);
        foreFlap = foldAng;
        hindFlap = foldAng;
      } else {
        const flap = Math.sin(elapsed * 12.2) * 0.88 + 0.34;
        foreFlap = flap;
        hindFlap = flap;
        bodyOffset = [
          Math.sin(elapsed * 2.1) * 0.0042,
          -Math.sin(elapsed * 12.2 - 0.35) * 0.0028 + Math.sin(elapsed * 3.4) * 0.0024,
          Math.cos(elapsed * 1.7) * 0.0025,
        ];
        bodyBank = Math.sin(elapsed * 2.1) * 0.22;
        bodyPitch = -0.14 + Math.cos(elapsed * 12.2) * 0.08;
      }
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.insectProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.insectProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.insectProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.insectProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uWind'), wind);
    gl.uniform3fv(gl.getUniformLocation(this.insectProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.insectProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.insectProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.insectProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.insectProg, 'uBodyAngles'), bodyYaw, bodyPitch, bodyBank);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uForeFlap'), foreFlap);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uHindFlap'), hindFlap);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uWingHingeX'), isDf ? 0.0038 : 0.0018);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uWingHingeY'), isDf ? 0.0040 : 0.0010);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uIsTrio'), isTrio ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uIsDragonfly'), isDf ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uTrioFold'), (isTrio && this.state.motion === 'land_fold') ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.state.pointCount);
    gl.bindVertexArray(null);

    this.frameCount++;
    if (nowMs - this.lastFpsMs >= 500) {
      this.state.fps = Math.round((this.frameCount * 1000) / (nowMs - this.lastFpsMs));
      this.frameCount = 0;
      this.lastFpsMs = nowMs;
      this.onState({ ...this.state });
    }
  }
}
