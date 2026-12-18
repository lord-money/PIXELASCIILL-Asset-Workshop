// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Butterflies & Dragonflies (Peacock, Brimstone, Emperor Dragonfly) v1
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
//                           0.00..0.35 = matte dark wing margins, camouflaged underside, dark veins & black legs
//                           0.36..0.58 = metallic/iridescent blue-violet Peacock eyespots & Dragonfly emerald/sky-blue chitin!
//                           0.59..0.84 = backlit translucent scarlet/sulphur butterfly scales & sunlit leaf veins!
//                           0.85..1.00 = crystalline gossamer dragonfly wing sheen, glossy compound eyes & specular highlights
//
// Built with every proven anti-artifact lock + Close-Up Anti-Split Micro-ASCII Freeze (128 px + 10x14 px anchored tiling > 14 px).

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

function jitterCol(c: Vec3, rng: () => number, amp = 0.012): Vec3 {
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
// 1. PEACOCK BUTTERFLY (Aglais io) — MATCHED DIRECTLY TO 10931, 10932, 10939.jpg!
//    Real-world wingspan ~0.062 m, scalloped angular wings, vivid scarlet-crimson
//    upperwings, 4 electric blue/violet/gold peacock eyespots, zebra costal margin,
//    golden-dusted fuzzy brown body, and dark charcoal-leaf camouflaged undersides!
// =============================================================================
export function appendPeacockButterfly(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  scale = 1.0,
  detailMul = 1.0,
  trioTag = 0.0 // 0=Peacock solo, >0 adds subtle phase offset for trio
): void {
  const rng = createRng(seed ^ 0x49c2a17f);

  const COL_SCARLET: Vec3     = [0.680, 0.058, 0.010]; // Deep velvety crimson-scarlet ground (10931, 10932, 10939!)
  const COL_SCARLET_HI: Vec3  = [0.840, 0.115, 0.018]; // Warm sunlit brick-red wing highlight
  const COL_BURNT_BASE: Vec3  = [0.065, 0.036, 0.016]; // Rich dark velvet-brown thoracic base
  const COL_GOLD_DUST: Vec3   = [0.580, 0.360, 0.055]; // Shimmering golden-ochre basal hairs (10931, 10939!)
  const COL_MARGIN_DRK: Vec3  = [0.062, 0.052, 0.044]; // Charcoal-olive scalloped outer border
  const COL_JET_BLACK: Vec3   = [0.008, 0.008, 0.011]; // Intense velvety black eyespot rings & costal wedges
  const COL_CREAM_GOLD: Vec3  = [0.960, 0.870, 0.420]; // Glowing butter-cream eyespot crescent & costal bar!
  const COL_EYE_BLUE: Vec3    = [0.045, 0.240, 0.940]; // Electric iridescent cobalt-sapphire eyespot shimmer!
  const COL_EYE_VIOLET: Vec3  = [0.340, 0.180, 0.880]; // Iridescent lilac-violet eyespot arc!
  const COL_EYE_CORE: Vec3    = [0.160, 0.012, 0.014]; // Deep burgundy-mahogany forewing eyespot pupil
  const COL_WHITE_DOT: Vec3   = [0.970, 0.975, 1.000]; // Crisp twin snow-white sub-apical dots!
  const COL_UNDER_LEAF: Vec3  = [0.032, 0.026, 0.022]; // Camouflaged charred dead-leaf underside!

  // A) Fuzzy Velvet-Brown Thorax, Segmented Abdomen, Head, Eyes, Clubbed Antennae & Legs
  const bodySteps = Math.round(52 * detailMul);
  for (let is = 0; is <= bodySteps; ++is) {
    const s = is / bodySteps; // 0 = abdomen tip (-0.013), 0.58 = plush thorax (+0.002), 1.0 = head (+0.011)
    const lz = mix(-0.0135, 0.0110, s);
    const abdEnv = Math.sin(safePow(clamp(s / 0.56, 0.0, 1.0), 0.72) * Math.PI);
    const thxEnv = Math.sin(safePow(clamp((s - 0.42) / 0.44, 0.0, 1.0), 0.78) * Math.PI);
    const hdEnv  = Math.sin(safePow(clamp((s - 0.80) / 0.20, 0.0, 1.0), 0.78) * Math.PI);
    const rx = Math.max(0.0007, abdEnv * 0.0020 + thxEnv * 0.0028 + hdEnv * 0.0016);
    const ry = Math.max(0.0007, abdEnv * 0.0019 + thxEnv * 0.0026 + hdEnv * 0.0016);
    const ringN = 20;
    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + (rng() - 0.5) * 0.10;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fuzz = 1.0 + (rng() - 0.5) * 0.14;
      const lx = ca * rx * fuzz;
      const ly = sa * ry * fuzz;
      const isEye = (s > 0.84 && s < 0.96 && Math.abs(ca) > 0.62);
      let col = isEye ? [0.020, 0.012, 0.008] as Vec3 : mixCol(COL_BURNT_BASE, COL_GOLD_DUST, (sa > 0 ? 0.35 : 0.12) * vnoise3(lx * 800, ly * 800, lz * 800));
      const [r, g, bl] = jitterCol(col, rng, 0.012);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, isEye ? 0 : 12, (isEye ? 0.00065 : 0.00090) * scale, 0.0, trioTag + rng() * 0.1, isEye ? 0.96 : 0.30);
    }
  }

  // Slender straight-angled clubbed antennae tipped pale ochre-yellow (10931, 10932, 10939!)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 26; ++i) {
      const t = i / 26;
      const ax = side * (0.0010 + t * 0.0078);
      const ay = 0.0008 + t * 0.0038 + safePow(t, 2.0) * 0.0014;
      const az = 0.0108 + t * 0.0115;
      const isClub = t > 0.86;
      const col = isClub ? (t > 0.94 ? COL_CREAM_GOLD : COL_JET_BLACK) : [0.025, 0.022, 0.020] as Vec3;
      b.push(ox + ax * scale, oy + ay * scale, oz + az * scale,
             side * 0.3, 0.8, 0.5, col[0], col[1], col[2], 0, 0, (isClub ? 0.00072 : 0.00042) * scale, 0.0, trioTag, 0.32);
    }
    // 2 visible delicate dark legs tucked below thorax
    for (let li = 0; li < 2; ++li) {
      const bz = 0.0045 - li * 0.0035;
      for (let s = 0; s <= 12; ++s) {
        const t = s / 12;
        const lx = side * (0.0018 + Math.sin(t * Math.PI * 0.7) * 0.0030);
        const ly = -0.0016 - t * 0.0052;
        const lz = bz + (li === 0 ? 0.0025 : -0.0022) * t;
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               side * 0.5, -0.8, 0.0, 0.03, 0.024, 0.020, 0, 0, 0.00045 * scale, 0.0, trioTag, 0.28);
      }
    }
  }

  // B) FOUR ICONIC SCALLOPED PEACOCK BUTTERFLY WINGS (Left Pair = partKind 1, Right Pair = partKind 2)
  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const uSteps = Math.round(74 * detailMul);
    const vSteps = Math.round(52 * detailMul);

    // ---- B1. FOREWING (u: 0=root -> 1=outer margin, v: 0=inner trailing edge -> 1=leading costal edge) ----
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        // Authentic Aglais io jagged angular forewing silhouette (10931, 10932, 10939!):
        // Sharp projecting apical hook/tooth at v ≈ 0.78, subtle concave sweep below, scalloped outer edge!
        const hookTooth = Math.exp(-Math.pow((v - 0.80) / 0.085, 2.0)) * 0.0044;
        const subScallop = Math.sin(v * Math.PI * 5.0) * 0.0009 * smoothstepJS(0.10, 0.65, v);
        const reach = (mix(0.0215, 0.0285, safePow(v, 0.55)) + hookTooth + subScallop) * (1.0 - smoothstepJS(0.92, 1.0, v) * 0.14);

        const lx = side * (0.0022 + u * reach);
        // Leading edge sweeps gracefully forward (+0.0155 m at apex), trailing edge sweeps slightly back (-0.002 m)
        const leadZ = 0.0055 + Math.sin(u * Math.PI * 0.55) * 0.0115;
        const trailZ = 0.0005 - u * 0.0038 + Math.sin(u * Math.PI) * 0.0012;
        const lz = mix(trailZ, leadZ, safePow(v, 0.88));
        // Gentle natural cambered wing arch
        const camberY = 0.0012 + Math.sin(u * Math.PI) * 0.0010 + Math.sin(v * Math.PI) * 0.0005;

        // Evaluate BOTH top dorsal peacock pattern & bottom camouflaged leaf underside!
        for (const surf of [1, -1]) {
          const ly = camberY + surf * 0.00024;
          let col: Vec3;
          let sub = 0.62;
          let glyph = 12;

          if (surf > 0) {
            // --- DORSAL PEACOCK FOREWING PATTERN (exact 10931, 10932, 10939.jpg!) ---
            col = mixCol(COL_SCARLET, COL_SCARLET_HI, smoothstepJS(0.22, 0.72, u) * 0.65);

            // Subtle dark wing veins radiating smoothly outward
            const veinAngle = Math.atan2(v - 0.18, u + 0.08);
            const veinLine = smoothstepJS(0.88, 0.99, Math.abs(Math.sin(veinAngle * 7.5)));
            col = mixCol(col, [0.22, 0.02, 0.008], veinLine * 0.28);

            // Golden-ochre dusted dark basal hair-scales near thorax
            const baseMask = (1.0 - smoothstepJS(0.06, 0.24, u)) * (1.0 - smoothstepJS(0.55, 0.92, v));
            if (baseMask > 0.05) {
              const dust = smoothstepJS(0.45, 0.82, vnoise3(u * 48, v * 48, side * 3.1));
              col = mixCol(col, mixCol(COL_BURNT_BASE, COL_GOLD_DUST, dust * 0.82), baseMask * 0.88);
            }

            // Leading costal edge: alternating crisp cream-and-black zebra striae! (10931, 10932, 10939!)
            if (v > 0.925 && u < 0.56) {
              const zebra = Math.sin(u * 68.0) > 0.0 ? 1.0 : 0.0;
              col = mixCol(COL_JET_BLACK, COL_CREAM_GOLD, zebra * 0.85);
              sub = 0.30;
            }

            // Outer scalloped dark charcoal-olive wing margin (~11% border)
            const outerBorder = smoothstepJS(0.875, 0.935, u);
            if (outerBorder > 0.05) {
              col = mixCol(col, COL_MARGIN_DRK, outerBorder * 0.92);
              sub = 0.26;
            }

            // Bold black costal bar + glowing butter-cream bar right beside the eyespot!
            const blackPatch1 = (1.0 - smoothstepJS(0.06, 0.11, Math.hypot((u - 0.34) * 1.4, (v - 0.88) * 1.1)));
            const blackPatch2 = (1.0 - smoothstepJS(0.09, 0.15, Math.hypot((u - 0.55) * 1.0, (v - 0.82) * 0.95)));
            const creamBar1   = (1.0 - smoothstepJS(0.04, 0.08, Math.hypot((u - 0.45) * 1.6, (v - 0.89) * 1.1)));
            if (blackPatch1 > 0.25 || blackPatch2 > 0.25) {
              col = mixCol(col, COL_JET_BLACK, clamp(Math.max(blackPatch1, blackPatch2), 0.0, 1.0));
              sub = 0.22;
            }
            if (creamBar1 > 0.25) {
              col = mixCol(col, COL_CREAM_GOLD, creamBar1);
              sub = 0.72;
            }

            // ICONIC LARGE APICAL PEACOCK EYESPOT (u ≈ 0.73, v ≈ 0.76 — exact 10931, 10932, 10939!)
            const ex = (u - 0.735) / 0.155;
            const ey = (v - 0.755) / 0.165;
            const er = Math.hypot(ex, ey);
            if (er < 1.12) {
              // Outer cream-yellow crescent on inner/upper side + electric lilac-blue crescent on outer/lower side!
              const outerRing = smoothstepJS(0.56, 0.72, er) * (1.0 - smoothstepJS(0.92, 1.06, er));
              const isOuterBlueArc = smoothstepJS(-0.15, 0.35, ex - ey * 0.55);
              if (outerRing > 0.15) {
                const ringCol = mixCol(COL_CREAM_GOLD, mixCol(COL_EYE_VIOLET, COL_EYE_BLUE, smoothstepJS(0.75, 0.98, er)), isOuterBlueArc);
                col = mixCol(col, ringCol, outerRing);
                sub = isOuterBlueArc > 0.45 ? 0.50 : 0.74;
                glyph = isOuterBlueArc > 0.45 ? 5 : 10;
              }
              // Deep mahogany-burgundy eyespot pupil with electric sapphire/white crescent glints inside!
              if (er < 0.68) {
                const pupilT = 1.0 - smoothstepJS(0.50, 0.68, er);
                const innerBlueGlint = smoothstepJS(0.28, 0.55, er) * smoothstepJS(0.05, 0.55, ex - ey * 0.4);
                const darkTopCore = (1.0 - smoothstepJS(0.18, 0.44, Math.hypot(ex + 0.15, ey - 0.24)));
                let pCol = mixCol(COL_EYE_CORE, COL_JET_BLACK, darkTopCore * 0.88);
                pCol = mixCol(pCol, mixCol(COL_EYE_VIOLET, COL_WHITE_DOT, 0.35), innerBlueGlint * 0.85);
                col = mixCol(col, pCol, pupilT);
                sub = innerBlueGlint > 0.35 ? 0.52 : 0.24;
              }
            }

            // Twin crisp snow-white sub-apical dots sitting right beneath the eyespot (10931, 10932, 10939!)
            const wd1 = 1.0 - smoothstepJS(0.022, 0.042, Math.hypot(u - 0.74, v - 0.50));
            const wd2 = 1.0 - smoothstepJS(0.018, 0.036, Math.hypot(u - 0.71, v - 0.37));
            const wDot = Math.max(wd1, wd2);
            if (wDot > 0.25) {
              col = mixCol(col, COL_WHITE_DOT, wDot);
              sub = 0.78;
              glyph = 10;
            }
          } else {
            // --- VENTRAL CAMOUFLAGED DEAD-LEAF UNDERSIDE (striated dark charcoal-umber!) ---
            const ripple = Math.sin(u * 75.0 + vnoise3(u * 18, v * 18, 2.0) * 6.0) * 0.5 + 0.5;
            const midBand = smoothstepJS(0.45, 0.58, u) * 0.35;
            col = mixCol(COL_UNDER_LEAF, [0.095, 0.080, 0.066], ripple * 0.48 + midBand);
            sub = 0.24;
            glyph = 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.008);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, glyph, 0.00086 * scale, u, trioTag + rng() * 0.1, sub);
        }
      }
    }

    // ---- B2. HINDWING (u: 0=root -> 1=outer scalloped edge, v: 0=anal/abdomen edge -> 1=front edge under forewing) ----
    const huSteps = Math.round(62 * detailMul);
    const hvSteps = Math.round(48 * detailMul);
    for (let iu = 0; iu <= huSteps; ++iu) {
      const u = iu / huSteps;
      for (let iv = 0; iv <= hvSteps; ++iv) {
        const v = iv / hvSteps;
        // Scalloped hindwing fan with characteristic subtle tail-tooth at v ≈ 0.42 (10931, 10932, 10939!)
        const tailPoint = Math.exp(-Math.pow((v - 0.42) / 0.11, 2.0)) * 0.0028;
        const scallop = Math.sin(v * Math.PI * 6.0) * 0.0008;
        const radMax = (mix(0.0175, 0.0218, Math.sin(v * Math.PI * 0.85)) + tailPoint + scallop);
        // Fan angle from straight back along abdomen (ang = -1.42) up to tucked under forewing (ang = +0.10)
        const ang = mix(-1.42, 0.06, v);
        const rDist = u * radMax;
        const lx = side * (0.0018 + Math.cos(ang) * rDist);
        const lz = -0.0005 + Math.sin(ang) * rDist;
        const camberY = 0.0007 + Math.sin(u * Math.PI) * 0.0007;

        for (const surf of [1, -1]) {
          const ly = camberY + surf * 0.00022;
          let col: Vec3;
          let sub = 0.62;
          let glyph = 12;

          if (surf > 0) {
            col = mixCol(COL_SCARLET, COL_SCARLET_HI, smoothstepJS(0.20, 0.72, u) * 0.45);
            // Rich golden-dusted dark umber basal/inner hair zone hugging the abdomen (10931, 10932, 10939!)
            const innerDark = clamp((1.0 - smoothstepJS(0.18, 0.48, u)) + (1.0 - smoothstepJS(0.10, 0.34, v)) * 0.85, 0.0, 1.0);
            if (innerDark > 0.05) {
              const goldHairs = smoothstepJS(0.42, 0.78, vnoise3(u * 46, v * 46, side * 4.2));
              col = mixCol(col, mixCol(COL_BURNT_BASE, COL_GOLD_DUST, goldHairs * 0.85), innerDark * 0.88);
            }
            // Wide charcoal-olive outer border with faint blue sub-marginal dust
            const margin = smoothstepJS(0.84, 0.93, u);
            if (margin > 0.05) {
              col = mixCol(col, COL_MARGIN_DRK, margin * 0.92);
              sub = 0.26;
            }

            // ICONIC HUGE COBALT-BLUE & JET-BLACK HINDWING EYESPOT (u ≈ 0.66, v ≈ 0.66 — 10931, 10932, 10939!)
            const hx = (u - 0.66) / 0.195;
            const hy = (v - 0.66) / 0.220;
            const hr = Math.hypot(hx, hy);
            if (hr < 1.15) {
              // Pale creamy-buff outer halo ring
              const halo = smoothstepJS(0.74, 0.90, hr) * (1.0 - smoothstepJS(0.98, 1.14, hr));
              if (halo > 0.1) {
                col = mixCol(col, [0.76, 0.72, 0.64], halo * 0.88);
                sub = 0.66;
              }
              // Bold jet-black iris ring
              if (hr < 0.84) {
                const blackT = 1.0 - smoothstepJS(0.70, 0.84, hr);
                col = mixCol(col, COL_JET_BLACK, blackT);
                sub = 0.22;
              }
              // Luminous electric cobalt-blue & violet speckled pupil center (metallic iridescent shimmer!)
              if (hr < 0.56) {
                const blueT = 1.0 - smoothstepJS(0.38, 0.56, hr);
                const specBlue = vnoise3(u * 55, v * 55, 7.1);
                let eyeC = mixCol(COL_EYE_BLUE, COL_EYE_VIOLET, smoothstepJS(0.30, 0.72, specBlue));
                if (specBlue > 0.74) eyeC = mixCol(eyeC, COL_WHITE_DOT, 0.55);
                col = mixCol(col, eyeC, blueT);
                sub = 0.52; // Metallic blue-violet iridescence!
                glyph = 5;
              }
            }
          } else {
            const ripple = Math.sin(u * 72.0 + vnoise3(u * 18, v * 18, 5.0) * 6.0) * 0.5 + 0.5;
            col = mixCol(COL_UNDER_LEAF, [0.090, 0.076, 0.062], ripple * 0.45);
            sub = 0.24;
            glyph = 2;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.008);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, glyph, 0.00084 * scale, u * 0.85, trioTag + rng() * 0.1, sub);
        }
      }
    }
  }
}

// =============================================================================
// 2. BRIMSTONE BUTTERFLY (Gonepteryx rhamni) — MATCHED DIRECTLY TO 10933, 10934.jpg!
//    Real-world wingspan ~0.062 m, unmistakable hooked leaf-shaped silhouette,
//    luminous sulphur-amber-yellow upperside, leaf-veined chartreuse-yellow underside,
//    crisp rusty-orange discal spot on each wing, rosy-pink antennae & fuzzy white thorax!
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

  const COL_SULPHUR_TOP: Vec3   = [0.920, 0.860, 0.018]; // Brilliant glowing male sulphur-yellow upperside!
  const COL_SULPHUR_WARM: Vec3  = [0.960, 0.910, 0.055]; // Bright sunlit lemon-amber sheen
  const COL_LEAF_UNDER: Vec3    = [0.540, 0.720, 0.055]; // Translucent chartreuse-greenish leaf underside (10933, 10934!)
  const COL_VEIN_PALE: Vec3     = [0.840, 0.900, 0.340]; // Crisp raised pale leaf veins radiating across wing!
  const COL_RUST_SPOT: Vec3     = [0.680, 0.210, 0.015]; // Iconic rusty-orange discal spot on every wing!
  const COL_BODY_WHITE: Vec3    = [0.920, 0.910, 0.830]; // Plump velvety pale-cream furry thorax & abdomen!
  const COL_ROSY_ANT: Vec3      = [0.480, 0.155, 0.095]; // Distinctive rosy-pinkish-brown curved antennae & collar (10933, 10934!)

  // A) Plump Furry Cream-White Thorax, Abdomen, Head, Brown Eyes, Rosy Collar, Curved Antennae & Proboscis
  const bodySteps = Math.round(50 * detailMul);
  for (let is = 0; is <= bodySteps; ++is) {
    const s = is / bodySteps;
    const lz = mix(-0.0130, 0.0108, s);
    const abdEnv = Math.sin(safePow(clamp(s / 0.56, 0.0, 1.0), 0.72) * Math.PI);
    const thxEnv = Math.sin(safePow(clamp((s - 0.42) / 0.44, 0.0, 1.0), 0.78) * Math.PI);
    const hdEnv  = Math.sin(safePow(clamp((s - 0.80) / 0.20, 0.0, 1.0), 0.78) * Math.PI);
    const rx = Math.max(0.0007, abdEnv * 0.0020 + thxEnv * 0.0028 + hdEnv * 0.0017);
    const ry = Math.max(0.0007, abdEnv * 0.0019 + thxEnv * 0.0027 + hdEnv * 0.0017);
    for (let ic = 0; ic < 20; ++ic) {
      const a = (ic / 20) * Math.PI * 2.0 + (rng() - 0.5) * 0.10;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fuzz = 1.0 + (rng() - 0.5) * 0.16;
      const isEye = (s > 0.84 && s < 0.96 && Math.abs(ca) > 0.62);
      const isRosyCollar = (s > 0.70 && s < 0.84 && sa > 0.10);
      let col = isEye ? [0.16, 0.075, 0.045] as Vec3 : (isRosyCollar ? mixCol(COL_BODY_WHITE, COL_ROSY_ANT, 0.55) : COL_BODY_WHITE);
      const [r, g, bl] = jitterCol(col, rng, 0.012);
      b.push(ox + ca * rx * fuzz * scale, oy + sa * ry * fuzz * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, isEye ? 0 : 12, (isEye ? 0.00065 : 0.00090) * scale, 0.0, trioTag + rng() * 0.1, isEye ? 0.95 : 0.70);
    }
  }

  // Curved rosy-pinkish clubbed antennae + delicate curved dark proboscis + pale white legs (10933, 10934!)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 24; ++i) {
      const t = i / 24;
      const ax = side * (0.0009 + t * 0.0052);
      const ay = 0.0010 + Math.sin(t * Math.PI * 0.72) * 0.0052 + t * 0.0038;
      const az = 0.0106 + t * 0.0068 - safePow(t, 2.2) * 0.0018;
      const col = mixCol(COL_ROSY_ANT, [0.28, 0.08, 0.04], smoothstepJS(0.75, 1.0, t));
      b.push(ox + ax * scale, oy + ay * scale, oz + az * scale,
             side * 0.3, 0.8, 0.5, col[0], col[1], col[2], 0, 0, (t > 0.82 ? 0.00072 : 0.00046) * scale, 0.0, trioTag, 0.36);
    }
    for (let li = 0; li < 2; ++li) {
      const bz = 0.0045 - li * 0.0036;
      for (let s = 0; s <= 12; ++s) {
        const t = s / 12;
        const lx = side * (0.0018 + Math.sin(t * Math.PI * 0.7) * 0.0030);
        const ly = -0.0018 - t * 0.0055;
        const lz = bz + (li === 0 ? 0.0028 : -0.0022) * t;
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               side * 0.5, -0.8, 0.0, 0.86, 0.88, 0.72, 0, 0, 0.00046 * scale, 0.0, trioTag, 0.68);
      }
    }
  }
  // Delicate curled dark nectar-sipping proboscis (10933, 10934!)
  for (let i = 0; i <= 18; ++i) {
    const t = i / 18;
    const py = -0.0008 - Math.sin(t * Math.PI * 0.9) * 0.0036;
    const pz = 0.0112 + t * 0.0052;
    b.push(ox, oy + py * scale, oz + pz * scale, 0.0, -0.5, 0.85, 0.03, 0.025, 0.025, 0, 0, 0.00035 * scale, 0.0, trioTag, 0.30);
  }

  // B) LEAF-SHAPED HOOKED BRIMSTONE WINGS WITH PROMINENT PALE VEINS & RUSTY-ORANGE DISCAL SPOTS!
  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const uSteps = Math.round(72 * detailMul);
    const vSteps = Math.round(52 * detailMul);

    // ---- B1. HOOKED FALCATE FOREWING (10933, 10934!) ----
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        // Iconic Brimstone falcate leaf hook at apex (v ≈ 0.94) + concave outer sweep below apex!
        const apexHook = Math.exp(-Math.pow((v - 0.94) / 0.075, 2.0)) * 0.0046;
        const outerDip = -Math.sin(clamp((v - 0.25) / 0.62, 0.0, 1.0) * Math.PI) * 0.0022;
        const reach = mix(0.0210, 0.0285, safePow(v, 0.52)) + apexHook + outerDip;

        const lx = side * (0.0022 + u * reach);
        const leadZ = 0.0052 + Math.sin(u * Math.PI * 0.65) * 0.0118;
        const trailZ = -0.0002 - u * 0.0028;
        const lz = mix(trailZ, leadZ, safePow(v, 0.82));
        const camberY = 0.0012 + Math.sin(u * Math.PI) * 0.0010;

        // Prominent branching leaf-like wing veins (midrib + 7 smooth radial veins!)
        const midrib = Math.exp(-Math.pow((v - (0.52 + u * 0.16)) / 0.024, 2.0)) * (1.0 - smoothstepJS(0.68, 0.96, u));
        const vAng = Math.atan2(v - 0.12, u + 0.10);
        const radialVein = smoothstepJS(0.89, 0.99, Math.abs(Math.sin(vAng * 8.5))) * smoothstepJS(0.18, 0.45, u);
        const veinMask = clamp(Math.max(midrib, radialVein * 0.85), 0.0, 1.0);

        // Single crisp rusty-orange discal spot near cell apex (u ≈ 0.48, v ≈ 0.58 — 10933, 10934!)
        const spotDist = Math.hypot((u - 0.48) / 0.044, (v - 0.58) / 0.056);
        const orangeSpot = 1.0 - smoothstepJS(0.55, 1.0, spotDist);

        // Delicate rosy-brown margin flecks where veins touch outer border
        const rimDot = smoothstepJS(0.955, 0.995, u) * smoothstepJS(0.82, 0.96, Math.abs(Math.sin(v * 24.0)));
        const rootCurve = (1.0 - smoothstepJS(0.02, 0.12, u)) * smoothstepJS(0.35, 0.78, v);

        for (const surf of [1, -1]) {
          const ly = camberY + surf * (0.00024 + veinMask * 0.00018);
          let col = surf > 0
            ? mixCol(COL_SULPHUR_TOP, COL_SULPHUR_WARM, smoothstepJS(0.15, 0.85, u) * 0.55)
            : mixCol(COL_LEAF_UNDER, COL_SULPHUR_TOP, smoothstepJS(0.45, 0.98, u) * 0.28);
          col = mixCol(col, COL_VEIN_PALE, veinMask * (surf < 0 ? 0.82 : 0.42));
          if (orangeSpot > 0.15) col = mixCol(col, COL_RUST_SPOT, orangeSpot);
          if (rimDot > 0.25) col = mixCol(col, COL_ROSY_ANT, rimDot * 0.78);
          if (rootCurve > 0.45 && surf < 0) col = mixCol(col, COL_ROSY_ANT, rootCurve * 0.55);

          const [r, g, bl] = jitterCol(col, rng, 0.008);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, veinMask > 0.45 ? 10 : 12, 0.00086 * scale, u, trioTag + rng() * 0.1, 0.74);
        }
      }
    }

    // ---- B2. POINTED LEAF-TAIL HINDWING (10933, 10934!) ----
    const huSteps = Math.round(62 * detailMul);
    const hvSteps = Math.round(48 * detailMul);
    for (let iu = 0; iu <= huSteps; ++iu) {
      const u = iu / huSteps;
      for (let iv = 0; iv <= hvSteps; ++iv) {
        const v = iv / hvSteps;
        // Sharp pointed leaf-tail tooth at v ≈ 0.46! (Unmistakable Brimstone silhouette in 10933, 10934!)
        const tailSpike = Math.exp(-Math.pow((v - 0.46) / 0.085, 2.0)) * 0.0048;
        const radMax = mix(0.0178, 0.0226, Math.sin(v * Math.PI * 0.86)) + tailSpike;
        const ang = mix(-1.45, 0.08, v);
        const rDist = u * radMax;
        const lx = side * (0.0018 + Math.cos(ang) * rDist);
        const lz = -0.0005 + Math.sin(ang) * rDist;
        const camberY = 0.0007 + Math.sin(u * Math.PI) * 0.0007;

        // Bold central leaf-midrib vein running straight out to the pointed tail + branching lateral leaf veins!
        const mainRib = Math.exp(-Math.pow((v - 0.46) / 0.025, 2.0));
        const latVein = smoothstepJS(0.89, 0.99, Math.abs(Math.sin((v - 0.46) * 20.0 + u * 2.5))) * smoothstepJS(0.16, 0.45, u);
        const veinMask = clamp(Math.max(mainRib * 0.95, latVein * 0.80), 0.0, 1.0);

        // Crisp larger rusty-orange discal spot in center of hindwing (u ≈ 0.50, v ≈ 0.56 — 10933, 10934!)
        const spotDist = Math.hypot((u - 0.50) / 0.056, (v - 0.56) / 0.068);
        const orangeSpot = 1.0 - smoothstepJS(0.55, 1.0, spotDist);
        const rimDot = smoothstepJS(0.955, 0.995, u) * smoothstepJS(0.84, 0.96, Math.abs(Math.sin(v * 22.0)));

        for (const surf of [1, -1]) {
          const ly = camberY + surf * (0.00022 + veinMask * 0.00018);
          let col = surf > 0
            ? mixCol(COL_SULPHUR_TOP, COL_SULPHUR_WARM, smoothstepJS(0.15, 0.85, u) * 0.50)
            : mixCol(COL_LEAF_UNDER, COL_SULPHUR_TOP, smoothstepJS(0.55, 0.98, u) * 0.24);
          col = mixCol(col, COL_VEIN_PALE, veinMask * (surf < 0 ? 0.86 : 0.45));
          if (orangeSpot > 0.15) col = mixCol(col, COL_RUST_SPOT, orangeSpot);
          if (rimDot > 0.25) col = mixCol(col, COL_ROSY_ANT, rimDot * 0.78);

          const [r, g, bl] = jitterCol(col, rng, 0.008);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 0.0, surf, 0.0, r, g, bl, wPart, veinMask > 0.45 ? 10 : 12, 0.00084 * scale, u * 0.85, trioTag + rng() * 0.1, 0.74);
        }
      }
    }
  }
}

// =============================================================================
// 3. EMPEROR DRAGONFLY (Anax imperator) — MATCHED DIRECTLY TO 10935..10940.jpg!
//    Real-world wingspan ~0.104 m, length ~0.078 m:
//    * Massive wrap-around turquoise-blue & apple-green compound eyes + lemon-green face
//    * Bright glossy apple-lime-green robust thorax with fine dark sutures
//    * Long 10-segment electric sky-blue abdomen w/ scalloped jet-black dorsal stripe & twin cerci
//    * 6 slender spiny jet-black legs
//    * 4 crystal-clear gossamer lacy veined wings with dark costal veins & crisp amber pterostigma!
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

  const COL_EYE_SKY: Vec3      = [0.045, 0.460, 0.780]; // Upper turquoise-sky compound eye dome (10936, 10935!)
  const COL_EYE_LIME: Vec3     = [0.220, 0.620, 0.140]; // Lower apple-lime compound eye cheek (10936, 10940!)
  const COL_FACE_YELLOW: Vec3  = [0.680, 0.740, 0.085]; // Bright chartreuse-yellow frons / face (10940!)
  const COL_THORAX_GREEN: Vec3 = [0.240, 0.560, 0.068]; // Vibrant glossy apple-lime-green thorax (10936, 10935, 10940!)
  const COL_THORAX_DARK: Vec3  = [0.065, 0.140, 0.028]; // Fine dark olive-brown thoracic sutures
  const COL_ABD_BLUE: Vec3     = [0.032, 0.460, 0.940]; // Dazzling electric sky-blue / azure abdomen! (10935, 10936, 10940!)
  const COL_ABD_CYAN: Vec3     = [0.090, 0.640, 0.960]; // Bright sunlit metallic cyan abdominal highlights
  const COL_JET_BLACK: Vec3    = [0.012, 0.014, 0.018]; // Bold scalloped jet-black dorsal stripe, claspers & spiny legs
  const COL_VEIN_DARK: Vec3    = [0.045, 0.042, 0.038]; // Ultra-fine dark-charcoal/amber wing costal & lattice veins
  const COL_STIGMA_AMB: Vec3   = [0.420, 0.210, 0.045]; // Crisp warm amber-brown pterostigma near each wingtip!
  const COL_GLASS_GLINT: Vec3  = [0.760, 0.840, 0.780]; // Delicate translucent gossamer cellophane-gold wing shimmer!

  // A) MASSIVE WRAP-AROUND COMPOUND EYES & LEMON-GREEN FRONS (z ≈ +0.019..+0.026 m — 10936, 10940!)
  const goldenAng = Math.PI * (3.0 - Math.sqrt(5.0));
  for (const side of [-1, 1]) {
    const ex = side * 0.0028, ey = 0.0014, ez = 0.0205;
    const eyePts = Math.round(480 * detailMul);
    for (let i = 0; i < eyePts; ++i) {
      const sy = 1.0 - ((i + 0.5) / eyePts) * 2.0;
      const rad = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
      const th = goldenAng * i;
      const sx = Math.cos(th) * rad, sz = Math.sin(th) * rad;
      // Eyes wrap generously around the head and meet right at the dorsal midline (x = 0)
      const lx = ex + sx * 0.0034;
      const ly = ey + sy * 0.0040;
      const lz = ez + sz * 0.0036;
      if (side * lx < -0.0002) continue;

      // Turquoise-sky upper dome smoothly blending into bright apple-lime lower cheeks + subtle dark pseudopupil!
      const topMix = smoothstepJS(-0.15, 0.65, sy);
      let col = mixCol(COL_EYE_LIME, COL_EYE_SKY, topMix);
      const pseudoDist = Math.hypot(sx * side - 0.55, sy - 0.15, sz - 0.50);
      if (pseudoDist < 0.36) {
        col = mixCol(col, [0.015, 0.035, 0.045], (1.0 - smoothstepJS(0.14, 0.36, pseudoDist)) * 0.78);
      }
      const [r, g, bl] = jitterCol(col, rng, 0.010);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             sx, sy, sz, r, g, bl, 0, 0, 0.00072 * scale, 0.0, trioTag, 0.94);
    }
  }
  // Bright chartreuse-yellow protruding frons & labrum face (10936, 10940!)
  for (let i = 0; i < 240; ++i) {
    const sy = 1.0 - ((i + 0.5) / 240) * 2.0;
    const rad = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
    const th = goldenAng * i;
    const sx = Math.cos(th) * rad, sz = Math.sin(th) * rad;
    if (sz < -0.1) continue;
    const lx = sx * 0.0032, ly = -0.0008 + sy * 0.0030, lz = 0.0222 + sz * 0.0028;
    const darkMouthBar = (sy < -0.35 && sy > -0.62 && sz > 0.45) ? 0.85 : 0.0;
    const col = jitterCol(mixCol(COL_FACE_YELLOW, COL_JET_BLACK, darkMouthBar), rng, 0.012);
    b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
           sx, sy, sz, col[0], col[1], col[2], 0, 12, 0.00070 * scale, 0.0, trioTag, 0.56);
  }

  // B) ROBUST GLOSSY APPLE-LIME-GREEN THORAX WITH FINE DARK SUTURES (z = +0.002..+0.0175 m — 10936, 10940!)
  const thxSteps = Math.round(44 * detailMul);
  for (let is = 0; is <= thxSteps; ++is) {
    const s = is / thxSteps;
    const lz = mix(0.0020, 0.0175, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.78) * Math.PI);
    const rx = Math.max(0.0018, env * 0.0052);
    const ry = Math.max(0.0018, env * 0.0058);
    for (let ic = 0; ic < 32; ++ic) {
      const a = (ic / 32) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * rx;
      const ly = 0.0004 + sa * ry;
      // Fine diagonal dark thoracic wing-muscle sutures + dorsal keel (10936!)
      const suture1 = Math.exp(-Math.pow((s - 0.46 + sa * 0.22) / 0.032, 2.0));
      const suture2 = Math.exp(-Math.pow((s - 0.72 + sa * 0.18) / 0.028, 2.0));
      const dorsalRidge = (sa > 0.82 && Math.abs(ca) < 0.28) ? 0.55 : 0.0;
      const darkLine = clamp(Math.max(Math.max(suture1, suture2) * 0.75, dorsalRidge), 0.0, 1.0);
      let col = mixCol(COL_THORAX_GREEN, [0.36, 0.68, 0.12], smoothstepJS(0.1, 0.9, sa) * 0.35);
      col = mixCol(col, COL_THORAX_DARK, darkLine);
      if (sa < -0.65) col = mixCol(col, COL_JET_BLACK, 0.65);
      const [r, g, bl] = jitterCol(col, rng, 0.010);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, (s - 0.5) * 0.3, r, g, bl, 0, 3, 0.00088 * scale, 0.0, trioTag + rng() * 0.1, 0.50);
    }
  }

  // C) LONG SLENDER 10-SEGMENT ELECTRIC SKY-BLUE ABDOMEN W/ SCALLOPED JET-BLACK DORSAL STRIPE (z = +0.002..-0.053 m!)
  const abdSteps = Math.round(135 * detailMul);
  for (let is = 0; is <= abdSteps; ++is) {
    const s = is / abdSteps; // 0 = S1 thorax base, 1 = S10 tip
    const lz = mix(0.0025, -0.0530, s);
    // Natural subtle downward predatory arch of flying Emperor Dragonfly (10935, 10940!)
    const archY = -safePow(s, 1.65) * 0.0042;
    // Authentic dragonfly waist pinch at S3 (s ≈ 0.20) + subtle rhythmic segment rings!
    const segF = s * 9.0;
    const segFrac = segF - Math.floor(segF);
    const segPinch = 1.0 - Math.exp(-Math.pow((segFrac - 0.05) / 0.08, 2.0)) * 0.12;
    const baseBulb = Math.exp(-Math.pow((s - 0.06) / 0.08, 2.0)) * 0.0014;
    const waistDip = -Math.exp(-Math.pow((s - 0.20) / 0.07, 2.0)) * 0.0009;
    const taper = mix(0.0024, 0.0014, safePow(s, 0.85));
    const rad = Math.max(0.0010, (taper + baseBulb + waistDip) * segPinch);

    for (let ic = 0; ic < 24; ++ic) {
      const a = (ic / 24) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * rad;
      const ly = archY + sa * rad * 0.96;

      // Iconic Anax imperator dorsal pattern (10935, 10936, 10940!):
      //   * S1 (s < 0.07): apple-lime green blending cleanly into electric sky-blue at S2!
      //   * S2..S10: brilliant electric sky-blue sides + scalloped jet-black midline stripe widening at each segment joint!
      const jointFlare = Math.exp(-Math.pow((segFrac - 0.90) / 0.18, 2.0)) * 0.36;
      const stripeHalfW = 0.28 + jointFlare + s * 0.18;
      const onBlackStripe = (sa > 0.20 && Math.abs(ca) < stripeHalfW);
      const onSegRing = (segFrac < 0.08 || segFrac > 0.94);
      const onDarkBelly = (sa < -0.58);

      let col: Vec3;
      let sub = 0.52;
      if (s < 0.075 && !onBlackStripe) {
        col = mixCol(COL_THORAX_GREEN, COL_ABD_BLUE, smoothstepJS(0.03, 0.075, s));
      } else if (onBlackStripe || onSegRing || onDarkBelly) {
        col = COL_JET_BLACK;
        sub = 0.44;
      } else {
        col = mixCol(COL_ABD_BLUE, COL_ABD_CYAN, smoothstepJS(-0.2, 0.7, sa) * 0.65);
        sub = 0.54; // Electric metallic azure-cyan sheen!
      }
      const [r, g, bl] = jitterCol(col, rng, 0.009);
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             ca, sa, 0.0, r, g, bl, 0, onBlackStripe ? 0 : 3, 0.00078 * scale, 0.0, trioTag + rng() * 0.1, sub);
    }
  }
  // Twin slender dark terminal claspers (cerci) at abdomen tip (10935, 10940!)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; ++i) {
      const t = i / 10;
      const lx = side * (0.0005 + Math.sin(t * Math.PI) * 0.0006);
      const ly = -0.0042 - t * 0.0005;
      const lz = -0.0530 - t * 0.0046;
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale, side * 0.4, 0.8, -0.3, 0.02, 0.02, 0.025, 0, 0, 0.00048 * scale, 0.0, trioTag, 0.40);
    }
  }

  // D) 6 SLENDER SPINY JET-BLACK HUNTING LEGS TUCKED BENEATH THORAX (10936, 10938, 10940!)
  for (const side of [-1, 1]) {
    for (let li = 0; li < 3; ++li) {
      const lz0 = 0.0145 - li * 0.0042;
      const knee: Vec3 = [side * (0.0046 + li * 0.0012), -0.0056 - li * 0.0008, lz0 + (li === 0 ? 0.0045 : -0.0018 * li)];
      const foot: Vec3 = [side * (0.0024 + li * 0.0008), -0.0098 - li * 0.0012, lz0 + (li === 0 ? 0.0092 : (li === 1 ? 0.0038 : -0.0065))];
      const root: Vec3 = [side * 0.0028, -0.0038, lz0];
      for (let seg = 0; seg < 2; ++seg) {
        const p0 = seg === 0 ? root : knee;
        const p1 = seg === 0 ? knee : foot;
        for (let s = 0; s <= 12; ++s) {
          const t = s / 12;
          const lx = mix(p0[0], p1[0], t);
          const ly = mix(p0[1], p1[1], t);
          const lz = mix(p0[2], p1[2], t);
          b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
                 side * 0.5, -0.8, 0.0, 0.015, 0.015, 0.018, 0, 0, 0.00045 * scale, 0.0, trioTag, 0.90);
        }
      }
    }
  }

  // E) 4 CRYSTAL-CLEAR GOSSAMER LACY VEINED DRAGONFLY WINGS (2 Forewings + 2 Broader Hindwings!)
  //    Exact 10935, 10936, 10938, 10940.jpg: crisp dark costal veins, warm amber pterostigma,
  //    delicate open lacy venation lattice & gossamer crystal sheen (NEVER opaque solid slabs!)
  const addDragonflyWing = (side: number, isHind: boolean, wPart: number): void => {
    const rootX = side * 0.0042;
    const rootY = isHind ? 0.0038 : 0.0044;
    const rootZ = isHind ? 0.0045 : 0.0118;
    const span  = isHind ? 0.0495 : 0.0525;
    const maxChord = isHind ? 0.0148 : 0.0112;

    const wingPos = (u: number, v: number): Vec3 => {
      // u: 0=root -> 1=rounded wingtip; v: 0=trailing edge -> 1=leading costal edge
      const sweepZ = isHind ? (-u * 0.0055) : (u * 0.0028 - safePow(u, 2.2) * 0.0035);
      // Forewing: sleek narrow blade; Hindwing: classic broad rounded anal lobe near the body (u in 0.08..0.48)!
      const analLobe = isHind ? Math.sin(clamp((u - 0.04) / 0.52, 0.0, 1.0) * Math.PI) * 0.0046 : 0.0;
      const tipTaper = u < 0.72 ? mix(0.68, 1.0, smoothstepJS(0.0, 0.30, u)) : Math.sqrt(Math.max(0.03, 1.0 - Math.pow((u - 0.72) / 0.28, 2.0)));
      const chord = maxChord * tipTaper + analLobe;
      const leadZ = rootZ + sweepZ + Math.sin(u * Math.PI * 0.65) * 0.0018;
      const trailZ = leadZ - chord;
      const lz = mix(trailZ, leadZ, v);
      const lx = rootX + side * u * span;
      // Subtle aerodynamic corrugation & gentle upward dihedral
      const ly = rootY + u * 0.0022 + Math.sin(v * Math.PI * 3.0) * 0.00028 * (1.0 - u * 0.4);
      return [lx, ly, lz];
    };

    // E1. Crisp Leading Costal Vein + Outer Trailing Perimeter Rim
    for (let iu = 0; iu <= 96; ++iu) {
      const u = iu / 96;
      const [lx, ly, lz] = wingPos(u, 1.0);
      const [tx, ty, tz] = wingPos(u, 0.0);
      // Slight thicker dark nodus notch at u ≈ 0.50 along leading edge!
      const isNodus = Math.abs(u - 0.50) < 0.02;
      b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
             0.0, 1.0, 0.1, COL_VEIN_DARK[0], COL_VEIN_DARK[1], COL_VEIN_DARK[2],
             wPart, 7, (isNodus ? 0.00068 : 0.00054) * scale, u, trioTag, 0.34);
      b.push(ox + tx * scale, oy + ty * scale, oz + tz * scale,
             0.0, 1.0, -0.1, COL_VEIN_DARK[0] * 1.3, COL_VEIN_DARK[1] * 1.3, COL_VEIN_DARK[2] * 1.3,
             wPart, 7, 0.00042 * scale, u, trioTag, 0.34);
    }

    // E2. Crisp Elongated Warm Amber-Brown Pterostigma Cell Near Wingtip (u = 0.78..0.88, v = 0.86..1.0 — 10936, 10940!)
    for (let iu = 0; iu <= 16; ++iu) {
      const u = mix(0.775, 0.880, iu / 16);
      for (let iv = 0; iv <= 4; ++iv) {
        const v = mix(0.84, 0.99, iv / 4);
        const [lx, ly, lz] = wingPos(u, v);
        const col = jitterCol(COL_STIGMA_AMB, rng, 0.015);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, 0, 0.00058 * scale, u, trioTag, 0.42);
      }
    }

    // E3. 6 Longitudinal Structural Wing Veins (Subcostal, Radial, Median, Cubital, Anal)
    const longVs = [0.84, 0.68, 0.52, 0.36, 0.22, 0.10];
    for (let lv = 0; lv < longVs.length; ++lv) {
      const vBase = longVs[lv];
      const uMax = vBase < 0.20 ? 0.58 : (vBase < 0.38 ? 0.82 : 0.96);
      const steps = Math.round(64 * uMax * detailMul);
      for (let iu = 0; iu <= steps; ++iu) {
        const u = (iu / steps) * uMax;
        const vCurve = clamp(vBase + Math.sin(u * Math.PI) * 0.04 * (0.5 - vBase), 0.02, 0.98);
        const [lx, ly, lz] = wingPos(u, vCurve);
        const col = jitterCol([0.075, 0.068, 0.056], rng, 0.010);
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, 11, 0.00040 * scale, u, trioTag, 0.36);
      }
    }

    // E4. Delicate Lacy Cross-Veins & Gossamer Translucent Cellophane-Gold Shimmer Lattice!
    const crossCount = Math.round(30 * detailMul);
    for (let ic = 1; ic < crossCount; ++ic) {
      const u = (ic / crossCount) * 0.96;
      const vSteps = 12;
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const [lx, ly, lz] = wingPos(u + (v - 0.5) * 0.012, v);
        // Alternate crisp ultra-fine vein filaments & delicate translucent crystalline membrane glints
        const isVein = (iv % 2 === 0) || (ic % 2 === 0);
        const col = isVein
          ? jitterCol([0.11, 0.10, 0.085], rng, 0.012)
          : jitterCol(mixCol(COL_GLASS_GLINT, [0.88, 0.82, 0.58], smoothstepJS(0.0, 0.35, 1.0 - u) * 0.45), rng, 0.018);
        const ptSz = isVein ? 0.00036 : 0.00048;
        b.push(ox + lx * scale, oy + ly * scale, oz + lz * scale,
               0.0, 1.0, 0.0, col[0], col[1], col[2], wPart, isVein ? 11 : 10, ptSz * scale, u, trioTag + rng() * 0.1, isVein ? 0.38 : 0.90);
      }
    }
  };

  addDragonflyWing(-1, false, 1); // Left Forewing
  addDragonflyWing( 1, false, 2); // Right Forewing
  addDragonflyWing(-1, true,  3); // Left Hindwing
  addDragonflyWing( 1, true,  4); // Right Hindwing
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
    // Live Meadow Trio Showcase: exact relative real-world scale side-by-side!
    // Emperor Dragonfly hovering proudly above center; Peacock left; Brimstone right!
    appendEmperorDragonfly(b, seed + 1, 0.0, 0.024, 0.0, 1.0, 0.92, 0.0);
    appendPeacockButterfly(b, seed + 2, -0.056, -0.014, 0.016, 1.0, 0.82, 0.35);
    appendBrimstoneButterfly(b, seed + 3, 0.056, -0.014, 0.016, 1.0, 0.82, 0.70);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (IRIDESCENT SCALES, GOSSAMER SHEEN + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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
    // Meadow Trio: animate each of the 3 insects around its own local anchor!
    bool isLeftBfly = (animSeed > 0.25 && animSeed < 0.60);
    bool isRightBfly = (animSeed >= 0.60);
    vec3 anchor = isLeftBfly ? vec3(-0.056, -0.014, 0.016)
                : (isRightBfly ? vec3(0.056, -0.014, 0.016) : vec3(0.0, 0.024, 0.0));
    vec3 lp = pos - anchor;
    if (part > 0.5) {
      float side = (part < 1.5 || (part > 2.5 && part < 3.5)) ? -1.0 : 1.0;
      float hingeX = (isLeftBfly || isRightBfly) ? 0.0022 : 0.0042;
      float hingeY = (isLeftBfly || isRightBfly) ? 0.0010 : 0.0042;
      vec3 wp = lp - vec3(side * hingeX, hingeY, 0.0);
      float ang = 0.0;
      if (isLeftBfly) {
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
    vec3 bob = isLeftBfly
      ? vec3(0.0, sin(uTime * 5.2) * 0.0035, 0.0)
      : (isRightBfly ? vec3(0.0, sin(uTime * 4.8 + 1.5) * 0.0035, 0.0) : vec3(0.0, sin(uTime * 2.4) * 0.0020, 0.0));
    pos = anchor + lp + bob * activeM;
  } else {
    if (part > 0.5) {
      float side = (part < 1.5 || (part > 2.5 && part < 3.5)) ? -1.0 : 1.0;
      float flapVal = (part > 2.5) ? uHindFlap : uForeFlap;
      vec3 hp = pos - vec3(side * uWingHingeX, uWingHingeY, 0.0);
      // Slight supple outer-tip aero lag on butterfly wings; crisp rigid blur-flap on dragonfly wings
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

  // Structural Iridescence (Peacock Blue-Violet Eyespots & Dragonfly Metallic Chitin!)
  float isIrid = smoothstep(0.42, 0.48, subTag) * (1.0 - smoothstep(0.56, 0.61, subTag));
  float fresnel = pow(1.0 - ndv, 2.4);
  vec3 iridTint = mix(vec3(0.08, 0.42, 0.96), vec3(0.42, 0.18, 0.98), clamp(fresnel * 1.1, 0.0, 1.0));

  // Sunlit Translucent Butterfly Wing Scales & Leaf Veins!
  float isTranslucent = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.83, 0.88, subTag));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.4);
  float sss = isTranslucent * (0.28 * fresnel + 0.72 * backLight);

  // Glossy Compound Eyes & Crystalline Gossamer Dragonfly Wing Specular Sheen!
  float isGloss = smoothstep(0.86, 0.94, subTag);
  float spec = (isGloss * 1.40 + isIrid * 0.55) * pow(ndh, mix(28.0, 110.0, isGloss));
  vec3 specCol = mix(vec3(0.65, 0.92, 1.0), vec3(1.0, 0.99, 0.94), isGloss);

  vec3 hemi = mix(vec3(0.10, 0.12, 0.09), uSkyCol * 0.48 + vec3(0.06, 0.07, 0.08), N.y * 0.5 + 0.5) * 0.62;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + iridTint * (isIrid * (pow(ndh, 12.0) * 0.55 + fresnel * 0.28)) * uSunCol
           + specCol * spec * uSunCol
           + albedo * vec3(1.16, 1.06, 0.88) * sss * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.008);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.04, 0.16, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.7, 128.0);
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
  private camDist = 0.115;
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
      this.camYaw = isDf ? 0.72 : 0.22;
      this.camPitch = isDf ? 0.24 : 1.05;
      this.camDist = isDf ? 0.062 : 0.054;
      this.camTarget = isDf ? [0.0, 0.002, 0.014] : [0.012, 0.002, 0.005];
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
    let horizon: Vec3 = [0.56, 0.76, 0.66]; // Soft sunlit meadow-pond backdrop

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
        // Perched on reed stem: wings swept slightly forward & downward at ~-12 deg! (10936.jpg)
        foreFlap = -0.18;
        hindFlap = -0.14;
        bodyPitch = 0.34;
      } else if (this.state.motion === 'hover_zip') {
        // Dead-still pond hover -> sudden razor-sharp lateral dart -> dead-still lock!
        const cyc = elapsed % 3.4;
        const zip = cyc > 2.4 ? Math.sin(((cyc - 2.4) / 1.0) * Math.PI) : 0.0;
        bodyOffset = [zip * 0.022, Math.sin(elapsed * 4.0) * 0.0008, 0.0];
        bodyBank = zip * 0.26;
        foreFlap = Math.sin(elapsed * 36.0) * 0.44 + 0.08;
        hindFlap = Math.sin(elapsed * 36.0 + 1.95) * 0.44 + 0.06; // Authentic dragonfly counter-phase wingbeats!
      } else {
        // Crisp stationary hover over water lilies!
        bodyOffset = [0.0, Math.sin(elapsed * 3.2) * 0.0012, 0.0];
        foreFlap = Math.sin(elapsed * 34.0) * 0.42 + 0.08;
        hindFlap = Math.sin(elapsed * 34.0 + 1.95) * 0.42 + 0.06;
      }
    } else if (!isTrio) {
      if (this.state.motion === 'land_fold') {
        // Landed on wildflower: folds wings tightly straight up (~82 deg) showing leaf-veined/camouflaged underside,
        // then slowly breathes them open & closed!
        const openPulse = Math.pow(0.5 + 0.5 * Math.sin(elapsed * 1.15), 2.5);
        const foldAng = mix(1.44, 0.22, openPulse);
        foreFlap = foldAng;
        hindFlap = foldAng;
      } else {
        // Erratic dancing butterfly flutter!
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
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uWingHingeX'), isDf ? 0.0042 : 0.0022);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uWingHingeY'), isDf ? 0.0042 : 0.0010);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uIsTrio'), isTrio ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.insectProg, 'uIsDragonfly'), isDf ? 1.0 : 0.0);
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
