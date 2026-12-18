// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Fireflies (Luciola / Glow-Beetles) v2 Ultra-Hyper-Realistic (Insect Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (FIREFLY_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.014 m beetle length, ~0.024 m open wingspan)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Beetle Body (cradled glossy compound eyes, serrated antennae, rosy-coral pronotum hood,
//                                 scutellum, dark glossy segmented abdomen, incandescent chartreuse-gold lantern & 3-segment legs)
//                             1 = Left Elytron (sleek pebbled obsidian-black wing cover w/ delicate golden-tan margin)
//                             2 = Right Elytron (mirrored hard wing cover)
//                             3 = Left Membranous Hindwing (continuous smoky-veined flight wing — zero pegboard dots!)
//                             4 = Right Membranous Hindwing (mirrored smoky-veined flight wing)
//                             5 = Swarm Firefly Point (crisp luminous drifting chartreuse-gold lantern in Night Swarm view)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag):
//                           0.00..0.34 = pebbled obsidian-charcoal elytra, dark legs, dark abdomen & antennae
//                           0.36..0.56 = rosy-crimson / terracotta pronotum chitin sheen & warm russet femora
//                           0.64..0.78 = SELF-ILLUMINATED BIOLUMINESCENT LANTERN (incandescent lemon-white -> chartreuse-gold!)
//                           0.88..1.00 = glossy obsidian compound eyes + translucent smoky hindwing specular sheen
//
// v2 Ultra-Hyper-Realism Overhaul (audited frame-by-frame against video_1.mp4 & photos 10948..10957.jpg):
//   1. REMOVED ALL FLOATING OPAQUE YELLOW BUBBLE DOTS: eliminated the 90 floating halo spheres around the lantern
//      (00:01-00:12, 00:23-00:25) and replaced lumpy popcorn clusters in Summer Night Swarm (00:13-00:21) with crisp
//      pinpoint-glowing drifting firefly lanterns!
//   2. SCULPTED SEAMLESS PRONOTUM, SCUTELLUM & CRADLED EYES (10949, 10950, 10951, 10955.jpg):
//      * Rich glossy rosy-crimson/coral dome pronotum cleanly cradling slightly smaller recessed obsidian compound eyes
//        (eliminating v1's detached black golf-ball eyes & hollow neck gap!).
//      * Added crisp triangular scutellum bridging pronotum -> closed elytra cleanly; deepened ventral thorax & S1-S4
//        from pale tan cylinder to rich glossy dark mahogany-black chitin with warm russet coxae!
//   3. NATURAL CURVED FLYING ELYTRA & CONTINUOUS VEINED SMOKY HINDWINGS (10948, 10954.jpg):
//      * Angled lifted flying elytra gracefully backward & upward (~42 deg yaw, ~24 deg lift, curved carapace — zero
//        flat horizontal plank boards!) with a hairline golden-tan border.
//      * Rebuilt membranous hindwings with continuous unbroken dark costal/radial veins & sleek smoky translucent sheen
//        (eliminating v1's grey chain-link / pegboard dot grid!).
//   4. 3-SEGMENT CURVED BEETLE LEGS & CLEAN PORTRAIT CAMERA FRAMING:
//      * Upgraded stiff 2-stick legs to organic 3-segment beetle legs (warm amber femur -> dark tibia -> angled tarsus/claw).
//      * Fixed sky star aspect-ratio distortion (zero vertical star dashes on tall mobile screens!) and tuned camera
//        distances so the entire beetle, antennae & lantern fit comfortably inside portrait viewports.

export type FireflyView = 'flying' | 'perched' | 'pair' | 'night_swarm';
export type FireflyPulseMode = 'soft_blink' | 'courtship' | 'steady_glow' | 'inspect';
export type FireflyWeather = 'calm_summer' | 'warm_mist' | 'high_wind' | 'rain';
export type FireflyTimePreset = 'summer_night' | 'twilight' | 'moonlight' | 'dusk';
export type FireflyCamPreset = 'hero' | 'dorsal' | 'side' | 'underside' | 'macro';
export type FireflyAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface FireflyLabState {
  seed: number;
  view: FireflyView;
  pulseMode: FireflyPulseMode;
  weather: FireflyWeather;
  timePreset: FireflyTimePreset;
  camPreset: FireflyCamPreset;
  asciiMode: FireflyAsciiMode;
  pointCount: number;
  fps: number;
}

export const FIREFLY_STRIDE = 15;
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.009): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

export interface GeneratedFireflyCloud {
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

  build(): GeneratedFireflyCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / FIREFLY_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE LUCIOLA FIREFLY PALETTE (v2 — 10948..10957.jpg!)
// Deeper rosy-crimson pronotum, obsidian-charcoal pebbled elytra, hairline golden rim,
// glossy dark mahogany-black abdomen & blazing incandescent chartreuse-gold lantern!
// -----------------------------------------------------------------------------
const COL_PRONOTUM_CRIMSON: Vec3 = [0.640, 0.072, 0.032]; // Deep glossy rosy-crimson/coral pronotum (10950, 10951, 10948!)
const COL_PRONOTUM_CORAL: Vec3   = [0.800, 0.220, 0.055]; // Warm sunlit terracotta-peach pronotum rim (10949, 10955!)
const COL_PRONOTUM_MARK: Vec3    = [0.140, 0.025, 0.018]; // Subtle dark central discal pronotum mark
const COL_ELYTRA_CHARCOAL: Vec3  = [0.018, 0.018, 0.022]; // Rich pebbled matte-glossy obsidian-charcoal elytra (10949, 10950!)
const COL_ELYTRA_RIM: Vec3       = [0.460, 0.310, 0.115]; // Hairline delicate golden-tan outer elytral border
const COL_ABD_DARK: Vec3         = [0.028, 0.018, 0.014]; // Deep glossy dark mahogany-black thorax & S1-S4 chitin!
const COL_COXA_RUSSET: Vec3      = [0.340, 0.105, 0.032]; // Warm russet-amber leg coxae & upper femora (10948, 10949!)
const COL_LEG_DARK: Vec3         = [0.020, 0.018, 0.020]; // Sleek dark charcoal tibiae, tarsi & serrated antennae
const COL_WING_VEIN: Vec3        = [0.032, 0.030, 0.036]; // Crisp continuous dark smoky flight wing veins (10948, 10954!)
const COL_WING_FILAMENT: Vec3    = [0.078, 0.080, 0.092]; // Ultra-fine translucent smoky membrane filament
const COL_LANTERN_GOLD: Vec3     = [0.880, 0.995, 0.045]; // Electric chartreuse-gold bioluminescent lantern (10949..10957!)
const COL_LANTERN_CORE: Vec3     = [0.995, 1.000, 0.620]; // Incandescent warm lemon-white glowing lantern heart!

// =============================================================================
// ULTRA-HYPER-REALISTIC LUCIOLA FIREFLY / GLOW-BEETLE GENERATOR (v2!)
// =============================================================================
export function appendLuciolaFirefly(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  scale = 1.0,
  flying = true,
  detailMul = 1.0,
  pulsePhaseSeed = 0.0
): void {
  const rng = createRng(seed ^ (flying ? 0x5c2e91b3 : 0x3b7a44d9));

  const bodyPitch = flying ? 0.72 : 0.14;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const baseLiftY = flying ? 0.0 : 0.0028;

  const toWorld = (ax: number, ay: number, az: number): Vec3 => {
    const py = baseLiftY + ay * cp + az * sp;
    const pz = -ay * sp + az * cp;
    return [
      ox + (ax * cy + pz * sy) * scale,
      oy + py * scale,
      oz + (-ax * sy + pz * cy) * scale,
    ];
  };
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => {
    const py = ny * cp + nz * sp;
    const pz = -ny * sp + nz * cp;
    return [nx * cy + pz * sy, py, -nx * sy + pz * cy];
  };

  // A) CRADLED GLOSSY OBSIDIAN COMPOUND EYES & DARK HEAD CAPSULE TUCKED CLEANLY UNDER PRONOTUM LIP! (10949, 10950!)
  const goldenAng = Math.PI * (3.0 - Math.sqrt(5.0));
  for (const side of [-1, 1]) {
    // Slightly smaller, sleeker, cleanly nestled right beneath the anterior pronotum hood (ZERO detached golf balls!)
    const ex = side * 0.00074, ey = -0.00010, ez = 0.00530;
    const eyePts = Math.round(160 * detailMul);
    for (let i = 0; i < eyePts; ++i) {
      const syE = 1.0 - ((i + 0.5) / eyePts) * 2.0;
      const rad = Math.sqrt(Math.max(0.0, 1.0 - syE * syE));
      const th = goldenAng * i;
      const sx = Math.cos(th) * rad, sz = Math.sin(th) * rad;
      const [px, py, pz] = toWorld(ex + sx * 0.00056, ey + syE * 0.00054, ez + sz * 0.00056);
      const [nx, ny, nz] = toNorm(sx, syE, sz);
      b.push(px, py, pz, nx, ny, nz, 0.008, 0.008, 0.012, 0, 0, 0.00021 * scale, 0.0, pulsePhaseSeed, 0.98);
    }
  }
  // Smooth dark head capsule & mouthparts tucked between eyes
  for (let i = 0; i < 110; ++i) {
    const syH = 1.0 - ((i + 0.5) / 110) * 2.0;
    const rad = Math.sqrt(Math.max(0.0, 1.0 - syH * syH));
    const th = goldenAng * i;
    const sx = Math.cos(th) * rad, sz = Math.sin(th) * rad;
    const [px, py, pz] = toWorld(sx * 0.00078, -0.00018 + syH * 0.00056, 0.00505 + sz * 0.00080);
    const [nx, ny, nz] = toNorm(sx, syH, sz);
    b.push(px, py, pz, nx, ny, nz, 0.024, 0.016, 0.014, 0, 0, 0.00024 * scale, 0.0, pulsePhaseSeed, 0.34);
  }

  // Pair of long graceful curved SERRATED DARK ANTENNAE (62 dense continuous steps — 10949, 10950, 10954!)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 62; ++i) {
      const t = i / 62;
      const segBump = 1.0 + Math.sin(t * 11.0 * Math.PI * 2.0) * 0.14;
      const ax = side * (0.00038 + t * 0.0026 + Math.sin(t * Math.PI) * 0.00055);
      const ay = -0.00005 + t * 0.0021 + safePow(t, 1.8) * 0.00075;
      const az = 0.00565 + t * 0.0044 - safePow(t, 2.4) * 0.0008;
      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(side * 0.4, 0.8, 0.4);
      const col = jitterCol(COL_LEG_DARK, rng, 0.006);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.00018 * segBump * scale, 0.0, pulsePhaseSeed, 0.30);
    }
  }

  // B) RICH GLOSSY ROSY-CRIMSON / CORAL PRONOTUM DOME HOOD + CRISP TRIANGULAR SCUTELLUM! (10949, 10950, 10951!)
  const prU = Math.round(40 * detailMul);
  const prV = Math.round(36 * detailMul);
  for (let iu = 0; iu <= prU; ++iu) {
    const u = iu / prU; // 0 = rear seam meeting elytra (z=+0.0027), 1 = rounded front lip over eyes (z=+0.00585)
    const az = mix(0.0027, 0.00585, u);
    const widthEnv = Math.sin(safePow(clamp(0.16 + u * 0.84, 0.0, 1.0), 0.70) * Math.PI);
    const halfW = 0.00208 * Math.max(0.22, widthEnv);
    for (let iv = 0; iv <= prV; ++iv) {
      const v = (iv / prV) * 2.0 - 1.0;
      const absV = Math.abs(v);
      const ax = v * halfW;
      // Full rounded dome curving snugly down around the prothorax sides (ZERO floating triangular visor!)
      const domeY = 0.00020 + (1.0 - v * v) * 0.00118 * (1.0 - safePow(u, 2.4) * 0.40);
      const flangeRim = smoothstepJS(0.72, 0.96, absV) + smoothstepJS(0.78, 1.0, u) * 0.45;
      const centerMark = (1.0 - smoothstepJS(0.08, 0.34, absV)) * smoothstepJS(0.14, 0.70, u) * (1.0 - smoothstepJS(0.78, 0.96, u));

      for (const surf of [1, -1]) {
        const ay = domeY + surf * 0.00016;
        let col = mixCol(COL_PRONOTUM_CRIMSON, COL_PRONOTUM_CORAL, clamp(flangeRim * 0.85, 0.0, 1.0));
        col = mixCol(col, COL_PRONOTUM_MARK, centerMark * 0.48);
        const [r, g, bl] = jitterCol(col, rng, 0.009);
        const [px, py, pz] = toWorld(ax, ay, az);
        const [nx, ny, nz] = toNorm(v * 0.68, surf * 0.82, (u - 0.42) * 0.35);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, 3, 0.00030 * scale, 0.0, pulsePhaseSeed, 0.46);
      }
    }
  }
  // Crisp triangular coral-dark scutellum bridging pronotum -> elytra suture seamlessly! (10949, 10950!)
  for (let iu = 0; iu <= 12; ++iu) {
    const u = iu / 12;
    const az = mix(0.0029, 0.0018, u);
    const hw = 0.00052 * (1.0 - u);
    for (let iv = -3; iv <= 3; ++iv) {
      const ax = (iv / 3) * hw;
      const [px, py, pz] = toWorld(ax, 0.00130, az);
      const [nx, ny, nz] = toNorm(0.0, 1.0, 0.0);
      const col = mixCol(COL_PRONOTUM_CRIMSON, COL_ELYTRA_CHARCOAL, u * 0.55);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 3, 0.00024 * scale, 0.0, pulsePhaseSeed, 0.44);
    }
  }

  // C) GLOSSY DARK MAHOGANY-BLACK THORAX & SEGMENTED ABDOMEN + INCANDESCENT CHARTREUSE-GOLD LANTERN!
  //    ZERO FLOATING HALO BUBBLES! Pure ultra-dense self-illuminated segmented lantern organ (S5-S7 — 10948..10955!)
  const abdSteps = Math.round(92 * detailMul);
  const abdCirc  = Math.round(42 * detailMul);
  for (let is = 0; is <= abdSteps; ++is) {
    const s = is / abdSteps; // 0 = tapered posterior tip (z=-0.0068), 1 = front prothorax under pronotum (z=+0.0044)
    const az = mix(-0.0068, 0.0044, s);
    // Natural beetle silhouette: full thoracic sternum tapering smoothly through S1-S4 into glowing S5-S7 tip!
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.66) * Math.PI);
    const rx = Math.max(0.00042, env * 0.00192);
    const ryTop = Math.max(0.00036, env * 0.00112);
    const ryBot = Math.max(0.00042, env * 0.00150);
    // Crisp 7-segment chitin abdominal sternite rings (10948, 10950, 10954!)
    const segF = s * 7.5;
    const segFrac = segF - Math.floor(segF);
    const segGroove = 1.0 - Math.exp(-Math.pow((segFrac - 0.07) / 0.09, 2.0)) * 0.09;

    // Iconic Luciola glowing lantern organ: S5, S6 & glowing tip (s in 0.05..0.38!)
    const lanternBand = smoothstepJS(0.03, 0.09, s) * (1.0 - smoothstepJS(0.32, 0.39, s));
    const lanternCenter = 1.0 - smoothstepJS(0.0, 0.14, Math.abs(s - 0.21));
    // Crisp dark micro-suture dividing the two bright glowing lantern segments (10948, 10950!)
    const lanternSegSeam = Math.exp(-Math.pow((s - 0.21) / 0.010, 2.0)) * 0.32;

    for (let ic = 0; ic < abdCirc; ++ic) {
      const a = (ic / abdCirc) * Math.PI * 2.0 + (rng() - 0.5) * 0.05;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? ryTop : ryBot) * segGroove;
      const ax = ca * rx * segGroove;
      const ay = -0.00012 + sa * ry;

      const lanternMask = lanternBand * smoothstepJS(0.55, -0.20, sa);
      let col: Vec3;
      let sub = 0.26;
      let glyph = 3;

      if (lanternMask > 0.25) {
        // ULTRA-CLEAN SOLID INCANDESCENT CHARTREUSE-GOLD BIOLUMINESCENT LANTERN (ZERO EXTERNAL BUBBLES!)
        const hotCore = clamp(lanternCenter * smoothstepJS(0.20, -0.82, sa) * (1.0 - lanternSegSeam), 0.0, 1.0);
        col = mixCol(COL_LANTERN_GOLD, COL_LANTERN_CORE, hotCore * 0.85);
        col = mixCol(col, [0.46, 0.52, 0.04], lanternSegSeam);
        sub = 0.74;
        glyph = 10;
      } else if (s > 0.76 && sa < 0.05) {
        // Warm rosy-coral ventral prothorax right behind head (10948, 10954!)
        col = mixCol(COL_COXA_RUSSET, COL_PRONOTUM_CRIMSON, 0.45);
        sub = 0.42;
        glyph = 12;
      } else {
        // Glossy dark mahogany-black abdominal segments (FIXED v1 pale tan tube!) + soft chartreuse bounce right near lantern!
        const nearGlow = smoothstepJS(0.54, 0.34, s) * smoothstepJS(0.30, -0.70, sa) * 0.35;
        const darkBase = mixCol(COL_ABD_DARK, COL_COXA_RUSSET, smoothstepJS(0.58, 0.82, s) * 0.22);
        col = mixCol(darkBase, COL_LANTERN_GOLD, nearGlow);
        sub = nearGlow > 0.12 ? 0.52 : 0.26;
      }

      const [r, g, bl] = jitterCol(col, rng, 0.007);
      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(rx, 0.0003), sa / Math.max(ry, 0.0003), 0.0);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.00032 * scale, lanternMask, pulsePhaseSeed + rng() * 0.02, sub);
    }
  }

  // D) SLEEK CURVED PEBBLED OBSIDIAN-CHARCOAL ELYTRA WITH DELICATE HAIRLINE GOLDEN-TAN RIM (10948..10955!)
  //    In flight, curved gracefully BACKWARD & UPWARD in a realistic swept beetle V (NOT stiff horizontal ruler planks!)
  const elU = Math.round(68 * detailMul);
  const elV = Math.round(26 * detailMul);
  for (const side of [-1, 1]) {
    const ePart = side < 0 ? 1 : 2;
    for (let iu = 0; iu <= elU; ++iu) {
      const u = iu / elU;
      const az = mix(0.0029, -0.0067, u);
      const widthTaper = u < 0.14
        ? mix(0.78, 1.0, u / 0.14)
        : (u < 0.74 ? mix(1.0, 0.94, (u - 0.14) / 0.60) : Math.sqrt(Math.max(0.04, 1.0 - Math.pow((u - 0.74) / 0.26, 2.0))) * 0.94);
      const maxW = 0.00208 * widthTaper;

      for (let iv = 0; iv <= elV; ++iv) {
        const v = iv / elV; // 0 = midline suture, 1 = outer rim
        const ax = side * (0.00006 + v * maxW);
        // Smooth organic domed beetle shell curvature (both lengthwise & crosswise!)
        const archY = 0.00126 * (1.0 - safePow(u, 2.2) * 0.56) - safePow(v, 1.70) * 0.00112;

        // Delicate HAIRLINE golden-tan outer edge (v > 0.93 — FIXED v1 thick yellow picture-frame border!)
        const isOuterRim = smoothstepJS(0.92, 0.99, v) + smoothstepJS(0.94, 1.0, u) * 0.55;
        const pebble = (vnoise3(ax * 2200, archY * 2200, az * 2200) - 0.5) * 0.016;
        const fineRib = smoothstepJS(0.82, 0.98, Math.abs(Math.sin(v * Math.PI * 3.5))) * 0.010;

        for (const surf of [1, -1]) {
          const ay = archY + surf * 0.00013;
          let col: Vec3 = [
            COL_ELYTRA_CHARCOAL[0] + pebble + fineRib,
            COL_ELYTRA_CHARCOAL[1] + pebble + fineRib,
            COL_ELYTRA_CHARCOAL[2] + pebble + fineRib,
          ];
          col = mixCol(col, COL_ELYTRA_RIM, clamp(isOuterRim, 0.0, 1.0) * 0.85);
          const [r, g, bl] = jitterCol(col, rng, 0.005);

          let lx = ax, ly = ay, lz = az;
          let nx0 = side * v * 0.72, ny0 = surf * 0.85, nz0 = (0.3 - u) * 0.25;
          if (flying) {
            // Graceful natural swept-back elevated beetle flight elytra (10948, 10954.jpg — ZERO horizontal planks!)
            const hx = side * 0.00085, hy = 0.00118, hz = 0.00285;
            const dx = lx - hx, dy = ly - hy, dz = lz - hz;
            // Pitch upward (+0.52 rad around X) + splay outward (-side * 0.74 rad around Y) + subtle wing-camber roll
            const pa = 0.50;
            const cpa = Math.cos(pa), spa = Math.sin(pa);
            const py1 = dy * cpa - dz * spa;
            const pz1 = dy * spa + dz * cpa;
            const ya = -side * 0.74;
            const cya = Math.cos(ya), sya = Math.sin(ya);
            const rx2 = dx * cya + pz1 * sya;
            const rz2 = -dx * sya + pz1 * cya;
            const ra = side * 0.28;
            const cra = Math.cos(ra), sra = Math.sin(ra);
            lx = hx + (rx2 * cra - py1 * sra);
            ly = hy + (rx2 * sra + py1 * cra);
            lz = hz + rz2;

            const npy1 = ny0 * cpa - nz0 * spa;
            const npz1 = ny0 * spa + nz0 * cpa;
            const nrx2 = nx0 * cya + npz1 * sya;
            const nrz2 = -nx0 * sya + npz1 * cya;
            nx0 = nrx2 * cra - npy1 * sra;
            ny0 = nrx2 * sra + npy1 * cra;
            nz0 = nrz2;
          }
          const [px, py, pz] = toWorld(lx, ly, lz);
          const [nx, ny, nz] = toNorm(nx0, ny0, nz0);
          b.push(px, py, pz, nx, ny, nz, r, g, bl, ePart, 3, 0.00030 * scale, u, pulsePhaseSeed, 0.30);
        }
      }
    }
  }

  // E) CONTINUOUS SMOKY-VEINED MEMBRANOUS HINDWINGS (ONLY IN FLYING VIEW — ZERO PEGBOARD DOTS! 10948, 10954!)
  if (flying) {
    for (const side of [-1, 1]) {
      const wPart = side < 0 ? 3 : 4;
      const wingPos = (u: number, v: number): Vec3 => {
        const chordEnv = u < 0.22
          ? mix(0.40, 1.0, u / 0.22)
          : (u < 0.74 ? mix(1.0, 0.90, (u - 0.22) / 0.52) : Math.sqrt(Math.max(0.05, 1.0 - Math.pow((u - 0.74) / 0.26, 2.0))) * 0.90);
        const chord = 0.0046 * chordEnv;
        const lx = side * (0.0012 + u * 0.0114);
        const leadZ = 0.0012 - u * 0.0018 + Math.sin(u * Math.PI * 0.72) * 0.0009;
        const lz = mix(leadZ - chord, leadZ, v);
        const ly = 0.0007 + Math.sin(u * Math.PI) * 0.00045;
        return [lx, ly, lz];
      };

      // E1. Continuous Razor-Crisp Costal Leading Edge & Trailing Rim (110 dense micro-steps!)
      for (let iu = 0; iu <= 110; ++iu) {
        const u = iu / 110;
        const lPt = wingPos(u, 1.0), tPt = wingPos(u, 0.0);
        const [px, py, pz] = toWorld(lPt[0], lPt[1], lPt[2]);
        const [tx, ty, tz] = toWorld(tPt[0], tPt[1], tPt[2]);
        const [nx, ny, nz] = toNorm(0.0, 1.0, 0.0);
        b.push(px, py, pz, nx, ny, nz, COL_WING_VEIN[0], COL_WING_VEIN[1], COL_WING_VEIN[2], wPart, 7, 0.00022 * scale, u, pulsePhaseSeed, 0.34);
        b.push(tx, ty, tz, nx, ny, nz, COL_WING_FILAMENT[0], COL_WING_FILAMENT[1], COL_WING_FILAMENT[2], wPart, 7, 0.00017 * scale, u, pulsePhaseSeed, 0.36);
      }

      // E2. 7 Continuous Unbroken Radiating Beetle Hindwing Veins (85 dense steps each — ZERO dotted chains!)
      const veinVs = [0.86, 0.72, 0.58, 0.44, 0.30, 0.18, 0.08];
      for (let lv = 0; lv < veinVs.length; ++lv) {
        const vBase = veinVs[lv];
        const uMax = vBase < 0.22 ? 0.62 : (vBase < 0.42 ? 0.86 : 0.97);
        const steps = Math.round(85 * uMax * detailMul);
        for (let iu = 0; iu <= steps; ++iu) {
          const u = (iu / steps) * uMax;
          const vC = clamp(vBase + Math.sin(u * Math.PI) * 0.045 * (0.5 - vBase), 0.02, 0.98);
          const pt = wingPos(u, vC);
          const [px, py, pz] = toWorld(pt[0], pt[1], pt[2]);
          const [nx, ny, nz] = toNorm(0.0, 1.0, 0.0);
          const col = jitterCol(lv < 2 ? COL_WING_VEIN : COL_WING_FILAMENT, rng, 0.007);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], wPart, 11, 0.00018 * scale, u, pulsePhaseSeed, 0.36);
        }
      }

      // E3. Ultra-Fine Smoky Cross-Filaments & Delicate Translucent Membrane Shimmer (10948, 10954!)
      const crossN = Math.round(22 * detailMul);
      for (let ic = 1; ic < crossN; ++ic) {
        const uBase = (ic / crossN) * 0.95;
        for (let iv = 0; iv <= 18; ++iv) {
          const v = iv / 18;
          const pt = wingPos(clamp(uBase + (v - 0.5) * 0.018, 0.02, 0.98), v);
          const [px, py, pz] = toWorld(pt[0], pt[1], pt[2]);
          const [nx, ny, nz] = toNorm(0.0, 1.0, 0.0);
          const col = jitterCol([0.072, 0.076, 0.088], rng, 0.008);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], wPart, 10, 0.00016 * scale, uBase, pulsePhaseSeed, 0.90);
        }
      }
    }
  }

  // F) 6 ANATOMICAL 3-SEGMENT CURVED BEETLE LEGS (Warm Russet Femur -> Dark Tibia -> Delicate Angled Tarsus!)
  for (const side of [-1, 1]) {
    for (let li = 0; li < 3; ++li) {
      const zRoot = 0.0033 - li * 0.0019;
      const root: Vec3 = toWorld(side * 0.00085, -0.00075, zRoot);
      let knee: Vec3, ankle: Vec3, foot: Vec3;
      if (flying) {
        // Organic curved curled hanging flight legs (10948, 10954.jpg)
        knee  = toWorld(side * (0.0022 + li * 0.00025), -0.0014 - li * 0.00018, zRoot + (li === 0 ? 0.0014 : -0.0005 * li));
        ankle = toWorld(side * (0.0018 + li * 0.00030), -0.0028 - li * 0.00026, zRoot + (li === 0 ? 0.0020 : -0.0012 * li));
        foot  = toWorld(side * (0.0011 + li * 0.00025), -0.0034 - li * 0.00022, zRoot + (li === 0 ? 0.0025 : -0.0016 * li));
      } else {
        // Natural graceful 3-joint beetle tripod gripping cleanly at y = 0! (10949, 10950.jpg)
        knee  = toWorld(side * (0.0023 + li * 0.00032), -0.00045, zRoot + (li === 0 ? 0.0014 : (li === 1 ? -0.0002 : -0.0016)));
        const aW = toWorld(side * (0.0031 + li * 0.00040), -0.0022, zRoot + (li === 0 ? 0.0026 : (li === 1 ? -0.0003 : -0.0032)));
        ankle = [aW[0], oy + 0.00045 * scale, aW[2]];
        const fW = toWorld(side * (0.0038 + li * 0.00048), -0.0027, zRoot + (li === 0 ? 0.0036 : (li === 1 ? -0.0004 : -0.0044)));
        foot  = [fW[0], oy, fW[2]]; // Seated EXACTLY at y = 0!
      }

      const segPts: [Vec3, Vec3, Vec3, number][] = [
        [root,  knee,  COL_COXA_RUSSET, 0.00022],
        [knee,  ankle, COL_LEG_DARK,    0.00017],
        [ankle, foot,  COL_LEG_DARK,    0.00013],
      ];
      for (const [p0, p1, cBase, rad] of segPts) {
        for (let s = 0; s <= 24; ++s) {
          const t = s / 24;
          const col = jitterCol(cBase, rng, 0.006);
          b.push(
            mix(p0[0], p1[0], t), mix(p0[1], p1[1], t), mix(p0[2], p1[2], t),
            side * 0.5, 0.6, 0.0, col[0], col[1], col[2],
            0, 0, rad * scale, 0.0, pulsePhaseSeed, 0.34
          );
        }
      }
    }
  }
}

// =============================================================================
// 4. SUMMER NIGHT SWARM GENERATOR (v2: CRISP LUMINOUS PINPOINT LANTERNS — ZERO POPCORN CLUSTERS!)
//    Hero flying beetle + 56 sleek drifting bioluminescent fireflies (10952, 10953, 10956, 10957.jpg!)
// =============================================================================
export function appendFireflyNightSwarm(b: PointCloudBuilder, seed: number): void {
  const rng = createRng(seed ^ 0x91e10da5);
  appendLuciolaFirefly(b, seed + 1, 0.0, 0.0, 0.0, 0.35, 1.0, true, 0.90, 0.0);

  const swarmCount = 56;
  for (let i = 0; i < swarmCount; ++i) {
    const a = rng() * Math.PI * 2.0;
    const rad = mix(0.036, 0.175, safePow(rng(), 0.70));
    const sx = Math.cos(a) * rad;
    const sy = mix(-0.052, 0.062, rng());
    const sz = Math.sin(a) * rad - 0.012;
    const ph = (i + 1) / (swarmCount + 1);

    // Sleek crisp incandescent firefly lantern (tight compact 1+4 micro-cluster — ZERO cauliflower blobs!)
    b.push(sx, sy, sz, 0.0, 1.0, 0.0, COL_LANTERN_CORE[0], COL_LANTERN_CORE[1], COL_LANTERN_CORE[2], 5, 10, 0.00125, 0.0, ph, 0.74);
    for (let k = 0; k < 4; ++k) {
      const ka = (k / 4) * Math.PI * 2.0;
      const kr = 0.00028;
      b.push(sx + Math.cos(ka) * kr, sy + (k % 2 === 0 ? 0.00018 : -0.00018), sz + Math.sin(ka) * kr,
             0.0, 1.0, 0.0, COL_LANTERN_GOLD[0], COL_LANTERN_GOLD[1], COL_LANTERN_GOLD[2], 5, 10, 0.00090, 0.3, ph, 0.74);
    }
    // Tiny dark beetle body silhouette sitting cleanly above the lantern!
    b.push(sx, sy + 0.00095, sz + 0.00045, 0.0, 1.0, 0.0, 0.04, 0.025, 0.02, 5, 0, 0.00072, 0.0, ph, 0.28);
  }
}

export function generateFireflyScene(seed: number, view: FireflyView): GeneratedFireflyCloud {
  const b = new PointCloudBuilder();
  if (view === 'flying') {
    appendLuciolaFirefly(b, seed, 0.0, 0.0, 0.0, 0.0, 1.0, true, 1.0, 0.0);
  } else if (view === 'perched') {
    appendLuciolaFirefly(b, seed, 0.0, 0.0, 0.0, 0.0, 1.0, false, 1.0, 0.0);
  } else if (view === 'pair') {
    appendLuciolaFirefly(b, seed + 1, -0.0066, 0.0,  0.0020,  0.22, 1.0, false, 0.90, 0.0);
    appendLuciolaFirefly(b, seed + 2,  0.0066, 0.0, -0.0020, -2.92, 0.92, false, 0.90, 0.50);
  } else {
    appendFireflyNightSwarm(b, seed);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (ASPECT-CORRECT PINPOINT STARS, CLEAN BIOLUMINESCENT LANTERN,
// WEATHER HIDE IN RAIN/WIND + 128 PX CLOSE-UP ANTI-SPLIT MICRO-ASCII FREEZE!)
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
uniform vec2 uRes;
uniform float uTime;
uniform float uStarAmt;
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
  vec3 col = mix(uHorizonCol, uZenithCol, pow(h, 0.65));
  float mist = noise2(vec2(vUv.x * 4.5 + uTime * 0.008, vUv.y * 2.6)) * 0.65
             + noise2(vec2(vUv.x * 9.0 - uTime * 0.012, vUv.y * 5.2)) * 0.35;
  float mMask = smoothstep(0.55, 0.86, mist) * (1.0 - smoothstep(0.45, 0.95, h));
  col = mix(col, uHorizonCol * 1.25 + vec3(0.02, 0.05, 0.03), mMask * 0.22);
  // Aspect-correct crisp circular pinpoint stars (FIXED v1 stretched vertical tick-marks!)
  if (uStarAmt > 0.3 && h > 0.28) {
    vec2 cell = floor(gl_FragCoord.xy / 14.0);
    vec2 local = fract(gl_FragCoord.xy / 14.0) - 0.5;
    float st = hash21(cell);
    if (st > 0.992) {
      float d = length(local);
      float star = smoothstep(0.16, 0.02, d) * smoothstep(0.992, 1.0, st);
      col += vec3(0.76, 0.86, 1.0) * star * uStarAmt * 0.60;
    }
  }
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const FIREFLY_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=partKind(0=body,1/2=elytra,3/4=hindwings,5=swarm), y=glyphId, z=size, w=rigParam
layout(location = 4) in vec2 aLife; // x=animSeed, y=subTag

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uWeatherHide;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform float uWingFlap;
uniform float uPulseMode;
uniform float uIsFlying;
uniform float uStillFreeze;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;
out float vGlowBoost;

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

float luciolaPulse(float t, float ph) {
  float c = fract(t * 0.38 + ph);
  float rise = smoothstep(0.04, 0.16, c);
  float fall = 1.0 - smoothstep(0.24, 0.66, c);
  return rise * fall;
}

void main() {
  float part = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float animSeed = aLife.x;
  float subTag = aLife.y;

  vDiscard = 0.0;
  vGlowBoost = 0.0;
  vec3 pos = aPos;
  vec3 N = normalize(aNormal);
  vec3 albedo = aColor;
  float activeM = 1.0 - uStillFreeze;

  float pulse = 1.0;
  if (uPulseMode < 0.5) {
    pulse = mix(0.10, 1.0, luciolaPulse(uTime, animSeed));
  } else if (uPulseMode < 1.5) {
    float c = fract(uTime * 0.44 + animSeed);
    float b1 = smoothstep(0.02, 0.10, c) * (1.0 - smoothstep(0.14, 0.28, c));
    float b2 = smoothstep(0.32, 0.40, c) * (1.0 - smoothstep(0.45, 0.64, c));
    pulse = mix(0.08, 1.0, clamp(b1 + b2, 0.0, 1.0));
  } else {
    pulse = 1.0;
  }
  pulse *= (1.0 - uWeatherHide);

  if (part > 4.5) {
    float ph = animSeed * 6.2831853;
    vec3 drift = vec3(
      sin(uTime * (0.42 + animSeed * 0.25) + ph) * 0.012,
      sin(uTime * (0.68 + animSeed * 0.30) + ph * 1.7) * 0.008,
      cos(uTime * (0.38 + animSeed * 0.22) + ph * 1.3) * 0.012
    );
    pos += drift * activeM;
    if (uWeatherHide > 0.75) vDiscard = 1.0;
  } else {
    if (part > 2.5 && part < 4.5) {
      float side = (part < 3.5) ? -1.0 : 1.0;
      vec3 hinge = vec3(side * 0.0012, 0.0014, 0.0004);
      vec3 lp = pos - hinge;
      float ang = side * uWingFlap;
      lp = rotZ(lp, ang);
      N = rotZ(N, ang);
      pos = lp + hinge;
    } else if (part > 0.5 && part < 2.5 && uIsFlying > 0.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      vec3 hinge = vec3(side * 0.00085, 0.0026, 0.0012);
      vec3 lp = pos - hinge;
      float hum = side * sin(uTime * 42.0) * 0.04 * activeM;
      lp = rotZ(lp, hum);
      N = rotZ(N, hum);
      pos = lp + hinge;
    }
    pos = rotZ(pos, uBodyAngles.z);
    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(rotZ(N, uBodyAngles.z), uBodyAngles.y), uBodyAngles.x));
  }

  float isLantern = smoothstep(0.64, 0.70, subTag) * (1.0 - smoothstep(0.78, 0.82, subTag));
  float isGloss   = smoothstep(0.88, 0.94, subTag);
  float isCoral   = smoothstep(0.38, 0.42, subTag) * (1.0 - smoothstep(0.54, 0.58, subTag));

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
  float ndh = max(dot(N, H), 0.0);

  float spec = (isGloss * 1.45 + isCoral * 0.40 + 0.16) * pow(ndh, mix(26.0, 115.0, isGloss));
  vec3 hemi = mix(vec3(0.09, 0.12, 0.09), uSkyCol * 0.55 + vec3(0.05, 0.08, 0.10), N.y * 0.5 + 0.5) * 0.72;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.28);
  vec3 localLanternBounce = vec3(0.36, 0.44, 0.04) * pulse * smoothstep(0.003, -0.006, aPos.z) * (1.0 - isLantern);

  vec3 lit = albedo * (hemi + direct + localLanternBounce) + vec3(0.95, 0.98, 1.0) * spec * uSunCol;

  if (isLantern > 0.5) {
    vec3 dimLantern = vec3(0.16, 0.18, 0.05) * (hemi + direct);
    vec3 emissive = albedo * (1.55 + 1.45 * pulse);
    lit = mix(dimLantern, emissive, clamp(pulse, 0.0, 1.0));
    if (part > 4.5) baseSize *= (0.45 + 0.72 * pulse);
    vGlowBoost = pulse;
  }

  lit = lit / (lit + vec3(0.65));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.003);
  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  } else {
    // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
    float solidBoost = mix(1.28, 1.0, smoothstep(0.015, 0.065, dist));
    float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.6, 128.0);
    gl_PointSize = ptSize;
    vPointSize = ptSize;
  }
}
`;

const FIREFLY_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vGlowBoost;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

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
    vec3 col = mix(vColor * 0.91, min(vColor * 1.09 + vec3(0.012 + vGlowBoost * 0.08), vec3(1.0)), smoothstep(0.24, 0.74, ink));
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

export class FireflyLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: FireflyLabState) => void;
  private skyProg: WebGLProgram;
  private ffProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.72;
  private camPitch = 0.14;
  private camDist = 0.044;
  private camTarget: Vec3 = [0.0, 0.0, 0.0];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: FireflyLabState = {
    seed: 20261218,
    view: 'flying',
    pulseMode: 'soft_blink',
    weather: 'calm_summer',
    timePreset: 'summer_night',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: FireflyLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.ffProg = compileProgram(gl, FIREFLY_VS, FIREFLY_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.009, 0.45);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.009, 0.45);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateFireflyScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = FIREFLY_STRIDE * 4;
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

  setView(view: FireflyView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setPulseMode(m: FireflyPulseMode): void {
    this.state.pulseMode = m;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: FireflyAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: FireflyWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: FireflyTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: FireflyCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: FireflyCamPreset): void {
    const isSwarm = this.state.view === 'night_swarm';
    const isPair  = this.state.view === 'pair';
    const isPerch = this.state.view === 'perched';
    const baseDist = isSwarm ? 0.145 : (isPair ? 0.056 : (isPerch ? 0.036 : 0.044));
    const cy = isPerch || isPair ? 0.0026 : 0.0;
    if (c === 'dorsal') {
      this.camYaw = 0.08; this.camPitch = 1.24; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.0];
    } else if (c === 'side') {
      this.camYaw = 1.54; this.camPitch = 0.10; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.0];
    } else if (c === 'underside') {
      this.camYaw = 0.92; this.camPitch = -0.62; this.camDist = baseDist * 0.94;
      this.camTarget = [0.0, cy, -0.002];
    } else if (c === 'macro') {
      this.camYaw = 1.15; this.camPitch = -0.10; this.camDist = 0.022;
      this.camTarget = [0.0, isPerch ? 0.0020 : -0.0024, -0.0022];
    } else {
      if (isSwarm) {
        this.camYaw = 0.42; this.camPitch = 0.12; this.camDist = 0.145;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (isPair) {
        this.camYaw = 0.65; this.camPitch = 0.36; this.camDist = 0.056;
        this.camTarget = [0.0, 0.0026, 0.0];
      } else if (isPerch) {
        this.camYaw = 1.12; this.camPitch = 0.24; this.camDist = 0.036;
        this.camTarget = [0.0, 0.0026, 0.0005];
      } else {
        this.camYaw = 0.68; this.camPitch = 0.12; this.camDist = 0.044;
        this.camTarget = [0.0, 0.0, 0.0];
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
    gl.clearColor(0.01, 0.02, 0.015, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.46, 0.72, 0.52];
    let sunCol: Vec3 = [0.85, 0.92, 1.02];
    let skyCol: Vec3 = [0.18, 0.28, 0.24];
    let zenith: Vec3 = [0.008, 0.018, 0.022];
    let horizon: Vec3 = [0.022, 0.055, 0.042];
    let starAmt = 1.0;

    if (this.state.timePreset === 'twilight') {
      sunCol = [1.05, 0.96, 0.94]; skyCol = [0.28, 0.42, 0.52];
      zenith = [0.03, 0.08, 0.16]; horizon = [0.08, 0.20, 0.22];
      starAmt = 0.55;
    } else if (this.state.timePreset === 'moonlight') {
      sunCol = [0.92, 1.02, 1.24]; skyCol = [0.24, 0.34, 0.54];
      zenith = [0.012, 0.025, 0.068]; horizon = [0.04, 0.08, 0.15];
      starAmt = 0.90;
    } else if (this.state.timePreset === 'dusk') {
      sunCol = [1.32, 0.96, 0.70]; skyCol = [0.44, 0.48, 0.60];
      zenith = [0.08, 0.14, 0.30]; horizon = [0.36, 0.28, 0.32];
      starAmt = 0.25;
    }

    const weatherHide = (this.state.weather === 'rain' || this.state.weather === 'high_wind') ? 0.92 : 0.0;

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uRes'), w, h);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStarAmt'), starAmt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const eye: Vec3 = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.002, 8.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const isFlying = (this.state.view === 'flying' || this.state.view === 'night_swarm');
    const isStill = this.state.pulseMode === 'inspect';
    const pulseModeNum = this.state.pulseMode === 'soft_blink' ? 0.0
      : (this.state.pulseMode === 'courtship' ? 1.0 : (this.state.pulseMode === 'steady_glow' ? 2.0 : 3.0));

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0, bodyBank = 0.0;
    let wingFlap = 0.0;

    if (isFlying && !isStill) {
      bodyOffset = [
        Math.sin(elapsed * 0.85) * 0.0022,
        Math.sin(elapsed * 1.35) * 0.0018,
        Math.cos(elapsed * 0.72) * 0.0018,
      ];
      bodyBank = Math.sin(elapsed * 0.85) * 0.14;
      wingFlap = Math.sin(elapsed * 42.0) * 0.56 + 0.10;
    } else if (isFlying) {
      wingFlap = 0.12;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.ffProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.ffProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.ffProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.ffProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uWeatherHide'), weatherHide);
    gl.uniform3fv(gl.getUniformLocation(this.ffProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.ffProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.ffProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.ffProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.ffProg, 'uBodyAngles'), bodyYaw, bodyPitch, bodyBank);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uPulseMode'), pulseModeNum);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uIsFlying'), isFlying ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.ffProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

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
