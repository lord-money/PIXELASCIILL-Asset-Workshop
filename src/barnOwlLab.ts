// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: Barn Owl (Tyto alba) v2 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (BARN_OWL_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.94 m wingspan × ~0.35 m body length)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Plush Body, Broad Hooded Owl Head, Large Luminous Snow-White Heart Disc
//                                 w/ Fine Velvety Golden-Chestnut Rim, Recessed Liquid Black Eyes, Half-Buried Hooked
//                                 Ivory Bill, Snow-White Belly, Golden-Apricot & Silvery-Grey Mottled Back & Legs/Talons
//                             1 = Left Broad Buoyant Silent-Flight Wing (anchored directly into shoulder — ZERO floating!)
//                             2 = Right Broad Buoyant Silent-Flight Wing (mirrored articulated wing)
//                             3 = 12-Feather Broad Barred Owl Tail (smooth rump blend + frosted scalloped edge)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag)
//
// v2 Ultra-Hyper-Realism Overhaul (audited frame-by-frame against video_1.mp4 & photos 10917..10926.jpg):
//   1. FIXED FLOATING WINGS IN WINGS SPREAD: wings now anchor directly to the pitched torso shoulder coordinates
//      in ALL winged views (gliding, hovering, dorsal_spread) with plush scapular feather collars bridging body->wing!
//   2. REBUILT HEART-SHAPED FACIAL DISC & HEAD:
//      * Full-size authentic Tyto alba snow-white heart disc filling ~88% of the front face (eliminating v1's tiny
//        heart on a huge bald beige helmet), bordered by a continuous fine velvety golden-chestnut & umber ruff
//        (eliminating v1's beaded brown necklace dots!).
//      * Uniform Fibonacci/area-distributed skull points + triplanar dorsal mottling -> ZERO north-pole bullseye ring!
//      * Larger soulful deep-set liquid obsidian eyes framed by soft cinnamon inner tear-shadows + shorter delicate
//        pale pinkish-ivory hooked bill nestled naturally in the white central nose-bridge ridge (zero ice-pick spike!).
//   3. SEAMLESS PLUSH OWL BODY & PERCHED SILHOUETTE (10923, 10924, 10925.jpg):
//      * Fuller plush owl chest/shoulders smoothly blending neck->head (eliminating v1's hot-dog tube & neck pinch!).
//      * Perched owl now wears full-length shingled golden-apricot & silvery-grey pearl-mottled folded wings sweeping
//        elegantly past the rump, plus natural angled downy legs & curved zygodactyl grasping talons (zero stilt tubes/rakes!).
//   4. ORGANIC CURVED SILENT-FLIGHT WINGS & DORSAL PLUMAGE (10917, 10918, 10920, 10922, 10926.jpg):
//      * Graceful forward-bowed wrist, smooth scalloped trailing edge, and dense zero-gap feathering (eliminating
//        v1's flat straight plank-boards & louver slats in dorsal_spread!).
//      * Rich apricot-golden buff + misty silvery ash-grey organic mottling & crisp charcoal-umber bars (zero uniform grid dots!).
//   5. FIXED FACE MACRO CAMERA PRESET: now locks dead-center onto the exact heart-shaped face in ALL 4 views
//      (including Wings Spread, which previously aimed at the feet!).

export type BarnOwlView = 'gliding' | 'hovering' | 'perched' | 'dorsal_spread';
export type BarnOwlFlightMode = 'silent_glide' | 'prey_hover' | 'head_scan' | 'inspect';
export type BarnOwlWeather = 'clear' | 'breeze' | 'mist' | 'rain';
export type BarnOwlTimePreset = 'moonlight' | 'dusk' | 'golden' | 'noon';
export type BarnOwlCamPreset = 'hero' | 'front' | 'underside' | 'dorsal' | 'portrait';
export type BarnOwlAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface BarnOwlLabState {
  seed: number;
  view: BarnOwlView;
  flightMode: BarnOwlFlightMode;
  weather: BarnOwlWeather;
  timePreset: BarnOwlTimePreset;
  camPreset: BarnOwlCamPreset;
  asciiMode: BarnOwlAsciiMode;
  pointCount: number;
  fps: number;
}

export const BARN_OWL_STRIDE = 15;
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

function fbm3(x: number, y: number, z: number): number {
  return 0.56 * vnoise3(x, y, z)
       + 0.30 * vnoise3(x * 2.07 + 3.1, y * 2.07 - 1.7, z * 2.07 + 5.3)
       + 0.14 * vnoise3(x * 4.19 - 2.3, y * 4.19 + 4.1, z * 4.19 - 1.9);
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

export interface GeneratedBarnOwlCloud {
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

  build(): GeneratedBarnOwlCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / BARN_OWL_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE EUROPEAN BARN OWL PALETTE (v2 — 10917..10926.jpg!)
// Rich apricot-tawny gold back, silky pearlescent blue-grey veil, crisp dark-umber bars,
// glowing pure snow-white heart disc, belly & underwings!
// -----------------------------------------------------------------------------
const COL_SNOW_WHITE: Vec3    = [0.960, 0.950, 0.928]; // Ghostly luminous snow-white heart disc, belly & underwings
const COL_CREAM_IVORY: Vec3   = [0.895, 0.840, 0.745]; // Soft warm ivory shading along inner feathers
const COL_GOLD_DEEP: Vec3     = [0.540, 0.245, 0.055]; // Rich deep apricot-ochre dorsal gold (10924, 10926!)
const COL_GOLD_WARM: Vec3     = [0.760, 0.420, 0.125]; // Warm sunlit golden-tawny mantle & wing coverts
const COL_SILVER_VEIL: Vec3   = [0.220, 0.235, 0.275]; // Soft pearlescent silvery-slate ash-grey veil (10925, 10923!)
const COL_RIM_CHESTNUT: Vec3  = [0.460, 0.210, 0.055]; // Warm golden-chestnut facial disc ruff border
const COL_RIM_UMBER: Vec3     = [0.055, 0.036, 0.024]; // Fine dark charcoal-umber heart edge & wing/tail bars
const COL_TEAR_CINNAMON: Vec3 = [0.440, 0.195, 0.062]; // Delicate warm cinnamon smudge at inner eye corners (10917, 10925!)
const COL_BILL_IVORY: Vec3    = [0.740, 0.615, 0.540]; // Pale pinkish-ivory hooked owl bill
const COL_TOE_TAN: Vec3       = [0.350, 0.275, 0.230]; // Pale dusky pinkish-tan toes beneath white down
const COL_TALON_DARK: Vec3    = [0.024, 0.022, 0.026]; // Sharp curved glossy dark talons

// -----------------------------------------------------------------------------
// ORGANIC 3D-NOISE DORSAL PLUMAGE EVALUATOR (ZERO POLKA-DOT GRIDS OR POLE BULLSEYES!)
// Models the real Tyto alba apricot-gold back overlaid with misty blue-grey feather-tip
// mottling and organic tiny paired dark-drop / snow-pearl flecks (10923, 10924, 10925, 10926!)
// -----------------------------------------------------------------------------
function evalBarnOwlDorsalPlumage(
  x: number, y: number, z: number,
  veilStrength: number, warmMix: number
): { col: Vec3; sub: number; glyph: number } {
  const macro = fbm3(x * 18.0 + 1.3, y * 18.0 - 0.7, z * 18.0 + 2.1);
  const fine  = fbm3(x * 58.0 - 3.2, y * 58.0 + 1.4, z * 58.0 - 2.6);

  // Rich organic apricot-gold base with dappled silvery-slate clouding (10924, 10925!)
  let c = mixCol(COL_GOLD_DEEP, COL_GOLD_WARM, clamp(warmMix + (macro - 0.5) * 0.55, 0.0, 1.0));
  const veil = clamp(veilStrength * smoothstepJS(0.32, 0.72, macro * 0.70 + fine * 0.30), 0.0, 0.90);
  c = mixCol(c, COL_SILVER_VEIL, veil);

  // Subtle organic paired dark/white pearl flecks along grey-veiled feathers (NO uniform repeating grid!)
  const f1 = vnoise3(x * 115.0 + 0.5, y * 115.0, z * 95.0);
  const f2 = vnoise3(x * 115.0 + 0.5, y * 115.0, z * 95.0 - 0.42);
  const darkDrop = smoothstepJS(0.76, 0.88, f1) * veilStrength;
  const whitePearl = smoothstepJS(0.79, 0.90, f2) * veilStrength * (1.0 - darkDrop * 0.8);

  c = mixCol(c, COL_RIM_UMBER, darkDrop * 0.82);
  c = mixCol(c, COL_SNOW_WHITE, whitePearl * 0.88);
  const glyph = whitePearl > 0.45 ? 10 : (darkDrop > 0.45 ? 2 : 3);
  return { col: c, sub: whitePearl > 0.45 ? 0.68 : 0.28, glyph };
}

// -----------------------------------------------------------------------------
// 1. UNMISTAKABLE BARN OWL HEAD (v2 OVERHAUL!):
//    * Golden-spiral uniform Fibonacci surface distribution -> ZERO north-pole crown bullseye!
//    * Large full-face snow-white heart-shaped facial disc (~88% of face width/height — 10917, 10920, 10923, 10924!)
//    * Smooth continuous fine golden-chestnut & delicate umber heart rim (ZERO beaded necklace dots!)
//    * Larger deep-set liquid jet-black eyes nestled close beside the white nose-bridge ridge
//    * Delicate pale pinkish-ivory hooked bill half-tucked into the facial feathers (ZERO long ice-pick spike!)
// -----------------------------------------------------------------------------
function addSculptedBarnOwlHead(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  pitchRad: number
): void {
  const cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);
  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    hx + lx * scale,
    hy + (ly * cp - lz * sp) * scale,
    hz + (ly * sp + lz * cp) * scale,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp - nz * sp,
    ny * sp + nz * cp,
  ];

  // Classic full rounded Barn Owl head (~10.4 cm wide × 10.2 cm tall × 9.6 cm deep — generous plush hood!)
  const rxBase = 0.052;
  const ryBase = 0.051;
  const rzBase = 0.048;

  // Full-face authentic Barn Owl heart contour (fills ~88% of the front silhouette just like 10917, 10920, 10924!):
  const evalHeartDist = (sx: number, sy: number): number => {
    const absX = Math.abs(sx);
    // Wide lush cheeks, crisp tapering V-chin at bottom, unmistakable twin brow arches with central forehead V-dip!
    const xHalf = sy < 0.0
      ? mix(0.93, 0.34, safePow(clamp(-sy / 0.88, 0.0, 1.0), 1.38))
      : mix(0.93, 0.80, safePow(clamp(sy / 0.84, 0.0, 1.0), 1.55));
    const upperCleft = 0.25 * safePow(clamp(absX / 0.66, 0.0, 1.0), 0.76);
    const yShifted = sy - upperCleft + 0.11;
    return Math.hypot(absX / Math.max(0.28, xHalf), yShifted / 0.80);
  };

  // A) Solid Opaque Inner Cranial Core (Fibonacci sphere, rigParam = 1.0 -> rotates seamlessly with head!)
  const coreN = 320;
  const goldenAng = Math.PI * (3.0 - Math.sqrt(5.0));
  for (let i = 0; i < coreN; ++i) {
    const sy = 1.0 - ((i + 0.5) / coreN) * 2.0;
    const rad = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
    const th = goldenAng * i;
    const sx = Math.cos(th) * rad;
    const sz = Math.sin(th) * rad;
    const [px, py, pz] = xf(sx * rxBase * 0.76, sy * ryBase * 0.76, sz * rzBase * 0.76);
    const [nx, ny, nz] = xfn(sx, sy, sz);
    const col = sz > 0.0 ? COL_SNOW_WHITE : COL_GOLD_DEEP;
    b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0125 * scale, 1.0, 0.5, 0.16);
  }

  // B) Uniform Area-Sampled Fibonacci Head Dome + Sculpted 3D Heart Facial Disc (ZERO POLE BULLSEYE!)
  const headPts = 4600;
  for (let i = 0; i < headPts; ++i) {
    const sy0 = 1.0 - ((i + 0.5) / headPts) * 2.0;
    const rad0 = Math.sqrt(Math.max(0.0, 1.0 - sy0 * sy0));
    const th = goldenAng * i + (rng() - 0.5) * 0.06;
    const sx = Math.cos(th) * rad0;
    const sy = clamp(sy0 + (rng() - 0.5) * 0.015, -0.999, 0.999);
    const sz = Math.sin(th) * rad0;
    const absSx = Math.abs(sx);

    const dHeart = evalHeartDist(sx, sy);
    const onFront = sz > -0.02;
    const inDisc = onFront && dHeart < 0.935;
    const onRim = onFront && dHeart >= 0.915 && dHeart <= 1.025;

    // Sculpt authentic 3D acoustic dish + soft raised white central nose-bridge + delicate feathered ruff lip
    let lx = sx * rxBase;
    let ly = sy * ryBase;
    let lz = sz * rzBase;
    if (onFront && dHeart < 1.06) {
      const bowlFlatten = (1.0 - smoothstepJS(0.76, 1.04, dHeart)) * 0.24;
      const eyeDish = (1.0 - smoothstepJS(0.06, 0.34, Math.hypot(absSx - 0.30, sy - 0.14))) * 0.0046;
      const noseRidge = (1.0 - smoothstepJS(0.02, 0.18, absSx)) * smoothstepJS(-0.40, 0.36, sy) * (1.0 - smoothstepJS(0.46, 0.66, sy)) * 0.0052;
      const ruffLip = Math.exp(-Math.pow((dHeart - 0.965) / 0.050, 2.0)) * 0.0032;
      lz = lz * (1.0 - bowlFlatten) - eyeDish + noseRidge + ruffLip;
      lx *= (1.0 + ruffLip * 4.5);
      ly *= (1.0 + ruffLip * 3.0);
    }

    const neckFade = 1.0 - smoothstepJS(-0.46, -0.94, sy) * smoothstepJS(-0.10, -0.78, sz) * 0.42;

    let col: Vec3;
    let sub = 0.28;
    let glyph = 12;

    if (onRim) {
      // Smooth continuous fine velvety golden-chestnut & delicate umber heart ruff (ZERO polka-dot beads!)
      const darkHairline = Math.exp(-Math.pow((dHeart - 0.978) / 0.020, 2.0));
      const goldBand = Math.exp(-Math.pow((dHeart - 0.950) / 0.042, 2.0));
      col = mixCol(COL_GOLD_WARM, COL_RIM_CHESTNUT, goldBand * 0.85);
      col = mixCol(col, COL_RIM_UMBER, darkHairline * 0.78);
      sub = 0.44;
      glyph = 12;
    } else if (inDisc) {
      // Pure luminous snow-white heart disc + delicate warm cinnamon inner eye-corner smudge (10917, 10924, 10925!)
      const tearDist = Math.hypot((absSx - 0.22) * 1.25, (sy - 0.14) * 1.45);
      const tearSmudge = (1.0 - smoothstepJS(0.05, 0.20, tearDist)) * 0.48;
      const softEdgeWarm = smoothstepJS(0.80, 0.93, dHeart) * 0.22;
      col = mixCol(COL_SNOW_WHITE, COL_CREAM_IVORY, softEdgeWarm);
      col = mixCol(col, COL_TEAR_CINNAMON, tearSmudge);
      sub = 0.74;
      glyph = 10;
    } else {
      // Organic apricot-gold & pearlescent silvery-grey dappled crown/nape hood (triplanar -> ZERO bullseye!)
      const veil = smoothstepJS(-0.20, 0.65, sy) * 0.58 * (1.0 - smoothstepJS(0.10, 0.55, sz) * 0.50);
      const st = evalBarnOwlDorsalPlumage(lx * 3.8, ly * 3.8, lz * 3.8, veil, 0.65);
      if (sy < -0.50 && sz > -0.25) {
        const chinT = smoothstepJS(-0.50, -0.78, sy);
        col = mixCol(st.col, COL_SNOW_WHITE, chinT * 0.94);
        sub = chinT > 0.5 ? 0.72 : st.sub;
        glyph = chinT > 0.5 ? 10 : st.glyph;
      } else {
        col = st.col; sub = st.sub; glyph = st.glyph;
      }
    }

    const [r, g, bl] = jitterCol(col, rng, 0.007);
    const [px, py, pz] = xf(lx, ly, lz);
    const [nx, ny, nz] = xfn(sx / rxBase, sy / ryBase, sz / rzBase);
    b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0068 * scale, neckFade, rng(), sub);
  }

  // C) RAZOR-SMOOTH CONTINUOUS HEART RUFF ACCENT LINE (dense overlapping micro-feathers — ZERO dotted beads!)
  for (let i = 0; i < 420; ++i) {
    const a = (i / 420) * Math.PI * 2.0;
    const dx = Math.cos(a), dy = Math.sin(a);
    let lo = 0.20, hi = 1.05;
    for (let it = 0; it < 7; ++it) {
      const mid = (lo + hi) * 0.5;
      if (evalHeartDist(dx * mid, dy * mid) < 0.975) lo = mid; else hi = mid;
    }
    const rad = (lo + hi) * 0.5;
    const sx = dx * rad, sy = dy * rad;
    const sz = Math.sqrt(Math.max(0.06, 1.0 - sx * sx - sy * sy));
    const lx = sx * rxBase * 1.015;
    const ly = sy * ryBase * 1.010;
    const lz = sz * rzBase * 0.88 + 0.0032;
    // Continuous warm chestnut-umber feather hairline (slightly darker at chin V just like 10917, 10923, 10925!)
    const chinDark = smoothstepJS(0.10, -0.65, sy) * 0.65;
    const col = jitterCol(mixCol(COL_RIM_CHESTNUT, COL_RIM_UMBER, 0.35 + chinDark * 0.55), rng, 0.010);
    const [px, py, pz] = xf(lx, ly, lz);
    const [nx, ny, nz] = xfn(sx * 0.4, sy * 0.4, 0.92);
    b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 12, 0.0038 * scale, 1.0, rng(), 0.44);
  }

  // D) LARGER DEEP-SET SOULFUL LIQUID JET-BLACK BARN OWL EYES (10917, 10920, 10924!)
  for (const side of [-1, 1]) {
    const ex = side * 0.0155;
    const ey = 0.0072;
    const ez = 0.0365;
    const eyeRad = 0.0074;
    const eYaw = side * 0.20;
    const ec = Math.cos(eYaw), es = Math.sin(eYaw);
    const rings = [
      { f: 0.14, n: 8,  col: [0.004, 0.004, 0.007] as Vec3, sub: 0.99, out: 0.0022 },
      { f: 0.46, n: 18, col: [0.006, 0.006, 0.010] as Vec3, sub: 0.98, out: 0.0019 },
      { f: 0.78, n: 26, col: [0.012, 0.011, 0.015] as Vec3, sub: 0.97, out: 0.0012 },
      { f: 1.00, n: 30, col: [0.180, 0.095, 0.048] as Vec3, sub: 0.36, out: 0.0004 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const du = Math.cos(a) * eyeRad * rg.f * 0.90;
        const dy = Math.sin(a) * eyeRad * rg.f * 1.08;
        const lx = ex + du * ec + rg.out * es;
        const ly = ey + dy;
        const lz = ez - du * es + rg.out * ec;
        const [px, py, pz] = xf(lx, ly, lz);
        const [nx, ny, nz] = xfn(es + Math.cos(a) * 0.2, Math.sin(a) * 0.2, ec);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 0, 0, 0.0034 * scale, 1.0, 0.5, rg.sub);
      }
    }
    // Crisp moonlight/sky catchlight
    const [cx, cy2, cz] = xf(ex - side * 0.0015 + 0.0024 * es, ey + 0.0020, ez + 0.0024 * ec);
    const [cnx, cny, cnz] = xfn(es, 0.35, ec);
    b.push(cx, cy2, cz, cnx, cny, cnz, 0.96, 0.98, 1.0, 0, 0, 0.0024 * scale, 1.0, 0.5, 0.99);
  }

  // E) DELICATE HALF-BURIED PALE PINKISH-IVORY HOOKED OWL BILL (FIXED v1 LONG ICE-PICK SPIKE! — 10917, 10920, 10924!)
  const bSteps = 22;
  for (let s = 0; s <= bSteps; ++s) {
    const t = s / bSteps;
    // Nestled tightly into the white nose-bridge ridge and curving smoothly DOWNWARD (barely protruding forward!)
    const zPos = 0.0365 + Math.sin(t * Math.PI * 0.58) * 0.0095;
    const yPos = -0.0045 - t * 0.0115 - safePow(t, 2.0) * 0.0065;
    const taper = 1.0 - safePow(t, 0.95) * 0.92;
    const hw = 0.0042 * taper;
    const hh = 0.0052 * taper;
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.38)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const col = mixCol(COL_BILL_IVORY, [0.54, 0.44, 0.40], smoothstepJS(0.65, 1.0, t) * 0.50);
      const [px, py, pz] = xf(ca * hw, yPos + sa * hh, zPos);
      const [nx, ny, nz] = xfn(ca * 1.4, sa - 0.30, 0.55);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0028 * scale * mix(1.0, 0.62, t), 1.0, 0.5, 0.94);
    }
  }
}

// -----------------------------------------------------------------------------
// 2. ANATOMICAL SNOW-WHITE DOWNY BARN OWL LEGS & CURVED ZYGODACTYL TALONS (10918, 10921, 10923, 10924!)
//    FIXED v1 straight stilt tubes & flat pitchfork rakes!
//    Natural angled thigh -> backward-bending ankle -> slender forward-angled downy tarsus -> curved grasping toes!
// -----------------------------------------------------------------------------
function addBarnOwlLegs(
  b: PointCloudBuilder,
  rng: () => number,
  hipX: number, hipY: number, hipZ: number,
  scale: number,
  mode: 'perched' | 'gliding' | 'strike'
): void {
  let kneeX = hipX * 1.04, kneeY = hipY - 0.046 * scale, kneeZ = hipZ - 0.022 * scale;
  let footX = hipX * 1.16, footY = 0.012 * scale, footZ = hipZ + 0.018 * scale;

  if (mode === 'gliding') {
    kneeX = hipX * 0.88; kneeY = hipY - 0.014 * scale; kneeZ = hipZ - 0.048 * scale;
    footX = hipX * 0.82; footY = hipY - 0.022 * scale; footZ = hipZ - 0.098 * scale;
  } else if (mode === 'strike') {
    kneeX = hipX * 1.12; kneeY = hipY - 0.048 * scale; kneeZ = hipZ + 0.026 * scale;
    footX = hipX * 1.24; footY = hipY - 0.098 * scale; footZ = hipZ + 0.062 * scale;
  }

  // A) Plush soft snow-white feathered upper thigh (tapers organically from wide belly down to slender ankle!)
  for (let s = 0; s <= 18; ++s) {
    const t = s / 18;
    const cx = mix(hipX, kneeX, t);
    const cy = mix(hipY, kneeY, t);
    const cz = mix(hipZ, kneeZ, t);
    const rad = mix(0.0240, 0.0082, safePow(t, 0.85)) * scale;
    const ringN = Math.round(mix(20, 12, t));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0 + s * 0.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      const [r, g, bl] = jitterCol(COL_SNOW_WHITE, rng, 0.010);
      b.push(cx + ca * rad, cy, cz + sa * rad, ca, -0.15, sa, r, g, bl, 0, 10, 0.0072 * scale, 0.0, rng(), 0.72);
    }
  }

  // B) Slender downy white-to-dusky-tan tarsus angling naturally forward from ankle to toes! (10923, 10924!)
  for (let s = 0; s <= 24; ++s) {
    const t = s / 24;
    const cx = mix(kneeX, footX, t);
    const cy = mix(kneeY, footY, t);
    const cz = mix(kneeZ, footZ, t);
    const rad = mix(0.0075, 0.0038, t) * scale;
    for (let k = 0; k < 10; ++k) {
      const a = (k / 10) * Math.PI * 2.0 + s * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const col = jitterCol(mixCol(COL_SNOW_WHITE, COL_TOE_TAN, smoothstepJS(0.55, 1.0, t) * 0.78), rng, 0.010);
      b.push(cx + ca * rad, cy, cz + sa * rad, ca, 0.05, sa, col[0], col[1], col[2], 0, 12, 0.0046 * scale, 0.0, rng(), 0.66);
    }
  }

  // C) Curved Zygodactyl Grasping Owl Toes + Sharp Curved Glossy Dark Talons (ZERO flat pitchfork sticks!)
  const toes: [number, number, number, number][] = mode === 'gliding'
    ? [
        [ 0.22, -0.35, -0.90, 0.020],
        [-0.22, -0.35, -0.90, 0.020],
        [ 0.00, -0.48, -0.86, 0.022],
        [ 0.00, -0.24,  0.94, 0.016],
      ]
    : (mode === 'strike'
        ? [
            [ 0.64, -0.54,  0.54, 0.032],
            [-0.60, -0.54,  0.58, 0.032],
            [ 0.04, -0.44,  0.88, 0.036],
            [ 0.00, -0.50, -0.86, 0.028],
          ]
        : [
            // True zygodactyl owl perch grasp: 2 arched forward toes + 1 outer reversible toe + 1 arched rear hallux!
            [ 0.34, -0.22,  0.91, 0.026],
            [-0.26, -0.22,  0.93, 0.028],
            [ 0.58, -0.30, -0.75, 0.022],
            [-0.18, -0.26, -0.95, 0.024],
          ]);

  for (const [dx, dy, dz, toeLen] of toes) {
    for (let s = 0; s <= 16; ++s) {
      const t = s / 16;
      const isTalon = t > 0.68;
      // Tight organic branch-hugging C-hook curvature!
      const curlY = mode === 'perched' ? safePow(t, 1.75) * 0.016 : safePow(t, 1.95) * 0.018;
      const curlIn = mode === 'perched' && t > 0.55 ? safePow((t - 0.55) / 0.45, 2.0) * 0.007 * Math.sign(dz) : 0.0;
      const px = footX + dx * t * toeLen * scale;
      const py = footY + (dy * t * toeLen - curlY) * scale;
      const pz = footZ + (dz * t * toeLen - curlIn) * scale;
      const col = isTalon ? COL_TALON_DARK : COL_TOE_TAN;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], 0, 0, (isTalon ? 0.0028 : 0.0040) * scale, 0.0, 0.5, isTalon ? 0.96 : 0.34);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. BROAD VELVETY SILENT-FLIGHT BARN OWL FEATHER BLADE (ZERO LOUVER GAPS!)
// -----------------------------------------------------------------------------
function addBarnOwlFeather(
  b: PointCloudBuilder,
  rng: () => number,
  root: Vec3,
  dir: Vec3,
  widthDir: Vec3,
  normUp: Vec3,
  length: number,
  maxWidth: number,
  curlUp: number,
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (u: number, v: number, surf: number) => { col: Vec3; sub: number; glyph: number },
  lenSteps: number,
  widSteps: number,
  ptScale: number,
  ptSizeBase = 0.0080
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    let env: number;
    if (u < 0.08) env = mix(0.78, 1.0, u / 0.08);
    else if (u < 0.74) env = mix(1.0, 0.92, (u - 0.08) / 0.66);
    else {
      const tt = (u - 0.74) / 0.26;
      env = Math.sqrt(Math.max(0.05, 1.0 - tt * tt)) * 0.92;
    }

    const halfW = maxWidth * 0.5 * Math.max(0.10, env);
    const lift = safePow(u, 2.0) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.08, 0.40, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.0014 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.0012 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.0008 * ptScale;
        const jy = (rng() - 0.5) * 0.0006 * ptScale;
        const jz = (rng() - 0.5) * 0.0008 * ptScale;
        const styled = colorFn(u, v, surf);
        const [r, g, bl] = jitterCol(styled.col, rng, 0.008);
        b.push(
          px0 + nx * thk + jx,
          py0 + ny * thk + jy,
          pz0 + nz * thk + jz,
          nx * surf + wx * v * 0.14,
          ny * surf + wy * v * 0.14,
          nz * surf + wz * v * 0.14,
          r, g, bl,
          partKind, styled.glyph, ptSizeBase * ptScale * mix(1.06, 0.88, u), rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 4. AIRBORNE / SPREAD-WING BARN OWL (v2: ZERO FLOATING WINGS, PLUSH TORSO, ORGANIC CURVED AIRFOIL!):
//    - 'gliding': Ghostly buoyant gull-bow low-meadow glide (10917, 10920, 10922!)
//    - 'hovering': Moonlit turf-drop hover w/ high braking wings & thrust-forward white legs (10918, 10921!)
//    - 'dorsal_spread': Dramatic arched barred dorsal display anchored cleanly into the torso shoulders (10926!)
// -----------------------------------------------------------------------------
export function appendBarnOwlWinged(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  mode: 'gliding' | 'hovering' | 'dorsal_spread' = 'gliding',
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ (mode === 'hovering' ? 0x61c88647 : (mode === 'dorsal_spread' ? 0x9e3779b9 : 0x4b72e139)));
  const isHover = mode === 'hovering';
  const isSpread = mode === 'dorsal_spread';

  const bodyPitch = isHover ? 0.58 : (isSpread ? 0.52 : 0.06);
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = isSpread ? 0.148 : 0.0;

  const toWorld = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (baseLiftY + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // Plush buoyant owl fuselage (fuller chest & broad scapular shoulders — ZERO skinny hot-dog tube!)
  const torsoRadii = (s: number): { az: number; rx: number; ryTop: number; ryBot: number } => {
    const az = mix(-0.125, 0.105, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.72) * Math.PI);
    const neckJoin = smoothstepJS(0.70, 1.0, s);
    return {
      az,
      rx: Math.max(0.018, env * 0.068 + neckJoin * 0.044),
      ryTop: Math.max(0.016, env * 0.056 + neckJoin * 0.038),
      ryBot: Math.max(0.016, env * 0.066 + neckJoin * 0.040),
    };
  };

  // A0) Solid Opaque Inner Down Core
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? tr.ryTop : tr.ryBot) * 0.80;
      const [px, py, pz] = toWorld(ca * tr.rx * 0.80, sa * ry, tr.az);
      const [nx, ny, nz] = toNorm(ca, sa, 0.0);
      const col = sa > 0 ? COL_GOLD_DEEP : COL_SNOW_WHITE;
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.014 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Luminous Snow-White Underparts & Organic Golden-Apricot Silvery-Mottled Back!
  const sSteps = Math.round(78 * detailMul);
  const cSteps = Math.round(58 * detailMul);
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? tr.ryTop : tr.ryBot;
      const ax = ca * tr.rx, ay = sa * ry, az = tr.az + (rng() - 0.5) * 0.0015;
      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(tr.rx, 0.004), sa / Math.max(ry, 0.004), (s - 0.5) * 0.25);

      let col: Vec3;
      let sub = 0.74;
      let glyph = 10;
      if (sa > 0.04) {
        const veil = 0.64 * smoothstepJS(0.14, 0.85, sa);
        const st = evalBarnOwlDorsalPlumage(ax * 4.2, ay * 4.2, az * 4.2, veil, 0.60);
        col = st.col; sub = st.sub; glyph = st.glyph;
      } else {
        // Pure ghostly luminous snow-white breast & belly with very faint warm upper-flank wash!
        const flankTint = smoothstepJS(0.68, 0.96, Math.abs(ca)) * smoothstepJS(0.15, 0.78, s) * 0.18;
        col = mixCol(COL_SNOW_WHITE, COL_GOLD_WARM, flankTint);
        const fleckN = vnoise3(ax * 95, ay * 95, az * 95);
        if (Math.abs(ca) > 0.52 && fleckN > 0.89) {
          col = mixCol(col, COL_RIM_UMBER, 0.55);
          sub = 0.34;
        }
      }
      const [r, g, bl] = jitterCol(col, rng, 0.008);
      const neckRig = smoothstepJS(0.80, 1.0, s) * 0.62;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0086 * scale, neckRig, rng(), sub);
    }
  }

  // B) Full-Face Heart-Shaped Barn Owl Head + Anatomical Snow-White Feathered Legs & Curved Talons
  const headPos = isHover
    ? toWorld(0.0, 0.002, 0.114)
    : (isSpread ? toWorld(0.0, 0.006, 0.114) : toWorld(0.0, 0.012, 0.118));
  const headPitch = isHover ? 0.16 : (isSpread ? 0.04 : 0.04);
  addSculptedBarnOwlHead(b, rng, headPos[0], headPos[1], headPos[2], scale, headPitch);

  const legMode = isHover ? 'strike' : (isSpread ? 'perched' : 'gliding');
  const [lhx, lhy, lhz] = toWorld(-0.026, -0.036, -0.022);
  const [rhx, rhy, rhz] = toWorld( 0.026, -0.036, -0.022);
  addBarnOwlLegs(b, rng, lhx, lhy, lhz, scale, legMode);
  addBarnOwlLegs(b, rng, rhx, rhy, rhz, scale, legMode);

  // C) BROAD BUOYANT SILENT-FLIGHT BARN OWL WINGS — ANCHORED DIRECTLY INTO PITCHED TORSO SHOULDERS!
  //    Compute exact world shoulder socket from toWorld(±0.038, 0.018, 0.036) -> ZERO FLOATING GAP IN ANY VIEW!
  const shL = toWorld(-0.038, 0.018, 0.036);
  const shR = toWorld( 0.038, 0.018, 0.036);

  const wingSpan = 0.420;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const sh = side < 0 ? shL : shR;
    const x = sh[0] + side * s * wingSpan * scale;
    // Graceful forward wrist sweep (s in 0..0.44) tapering smoothly back into rounded primary wingtip!
    const wristArch = Math.sin(safePow(clamp(s / 0.44, 0.0, 1.0), 0.74) * Math.PI * 0.5);
    const outerSweep = safePow(Math.max(0.0, (s - 0.40) / 0.60), 1.38);
    if (isHover) {
      // Dramatic high V-upstroke braking wings anchored right at shoulder socket (10918, 10921!)
      const y = sh[1] + (safePow(s, 0.80) * 0.215 + Math.sin(s * Math.PI) * 0.028) * scale;
      const z = sh[2] + (wristArch * 0.075 - outerSweep * 0.120) * scale;
      return [x, y, z];
    }
    if (isSpread) {
      // Dramatic arched owl display bow anchored directly into the mantle shoulders (10926.jpg — ZERO floating!)
      const y = sh[1] + (Math.sin(s * Math.PI * 0.80) * 0.125 - outerSweep * 0.068) * scale;
      const z = sh[2] + (wristArch * 0.062 - outerSweep * 0.115) * scale;
      return [x, y, z];
    }
    // Iconic ghostly buoyant gull-bow Barn Owl gliding arch (10917, 10920, 10922!)
    const y = sh[1] + (wristArch * 0.056 - outerSweep * 0.098) * scale;
    const z = sh[2] + (wristArch * 0.078 - outerSweep * 0.125) * scale;
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;

    // C1. Broad Plush Cambered Wing Coverts + Scapular Shoulder Blend (ZERO leading-edge grid dots!)
    const armSteps = Math.round(80 * detailMul);
    const covSteps = Math.round(24 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.78;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.132, 0.052, smoothstepJS(0.0, 0.78, s)) * scale;
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        // Soft natural airfoil camber + subtle trailing covert scallop
        const camber = Math.sin(c * Math.PI * 0.85) * 0.015 * (1.0 - s * 0.50) * scale;
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.013 * (1.0 - s * 0.60) * scale;
        const wx = lx0 + (rng() - 0.5) * 0.0018 * scale;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0018 * scale;

        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.28;
          let glyph = 3;

          if (surf > 0) {
            const veil = 0.62 * (1.0 - smoothstepJS(0.55, 0.80, s) * 0.42);
            const st = evalBarnOwlDorsalPlumage(wx * 4.0, wy * 4.0, wz * 4.0, veil, 0.62 - c * 0.18);
            col = st.col; sub = st.sub; glyph = st.glyph;
          } else {
            // Silky ghostly snow-white underwing coverts with subtle golden wash along leading wrist!
            const warmLeading = (1.0 - smoothstepJS(0.04, 0.22, c)) * 0.18;
            col = mixCol(COL_SNOW_WHITE, COL_GOLD_WARM, warmLeading);
            sub = 0.76;
            glyph = 10;
          }

          const [r, g, bl] = jitterCol(col, rng, 0.007);
          b.push(wx, wy, wz,
                 side * -0.05, surf * 0.95, (0.25 - c) * 0.28,
                 r, g, bl, wPart, glyph, 0.0086 * scale, s, rng(), sub);
        }
      }
    }

    // C2. 12 Broad Tightly-Overlapping Silent Secondaries (S1..S12) — Smooth Scalloped Trailing Edge!
    const numSec = 12;
    for (let i = 0; i < numSec; ++i) {
      const f = i / (numSec - 1);
      const s = mix(0.00, 0.44, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx, ry + (0.001 - i * 0.0004) * scale, rz - 0.048 * scale];
      const fLen = mix(0.155, 0.185, Math.sin(f * Math.PI * 0.80)) * scale;
      const fWid = 0.048 * scale; // Wide >70% overlap -> ZERO vertical louver slats!
      const fanOut = side * mix(-0.08, 0.16, f);
      const dirY = isHover ? 0.18 : (isSpread ? -0.10 : -0.05);
      addBarnOwlFeather(
        b, rng, root,
        [fanOut, dirY, -0.96], [side * 0.96, dirY * 0.2, fanOut], [0.0, 1.0, 0.04],
        fLen, fWid, -0.006 * scale,
        wPart, s, clamp(s + 0.08, 0.0, 1.0),
        (u, v, surf) => {
          // Organic mottled transverse owl wing bars (subtle noise wobble -> natural plumage, NOT printed stripes!)
          const barWob = (vnoise3(u * 14.0 + i * 1.7, v * 5.0, side * 3.1) - 0.5) * 0.42;
          const barWave = Math.sin((u * 4.0 + barWob * 0.12) * Math.PI * 2.0 - 0.6);
          const barMask = smoothstepJS(0.56, 0.90, barWave) * smoothstepJS(0.14, 0.26, u) * (1.0 - smoothstepJS(0.86, 0.96, u));
          const trailingFringe = smoothstepJS(0.88, 1.0, u);
          if (surf > 0) {
            let c = mixCol(COL_GOLD_DEEP, COL_GOLD_WARM, 0.60 * (1.0 - u * 0.35));
            const tipFrost = smoothstepJS(0.72, 0.94, u) * 0.52;
            c = mixCol(c, COL_SILVER_VEIL, tipFrost);
            c = mixCol(c, COL_RIM_UMBER, barMask * 0.86);
            c = mixCol(c, COL_CREAM_IVORY, trailingFringe * 0.72);
            if (Math.abs(v) < 0.07) c = mixCol(c, COL_RIM_UMBER, 0.32);
            return { col: c, sub: trailingFringe > 0.5 ? 0.74 : 0.30, glyph: 7 };
          } else {
            let c = mixCol(COL_SNOW_WHITE, COL_CREAM_IVORY, u * 0.20);
            c = mixCol(c, [0.45, 0.38, 0.32], barMask * 0.28);
            return { col: c, sub: 0.78, glyph: 10 };
          }
        },
        Math.round(24 * detailMul), Math.round(9 * detailMul), scale, 0.0082
      );
    }

    // C3. 10 Long Broad Rounded Silent-Flight Primaries (P1..P10) — Smooth Curved Wingtip Arch!
    const numPrim = 10;
    for (let p = 0; p < numPrim; ++p) {
      const pf = p / (numPrim - 1);
      const s = mix(0.45, 0.78, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx, ry + (0.001 - p * 0.0004) * scale, rz - mix(0.045, 0.012, pf) * scale];
      const fanAng = mix(-1.24, -0.24, safePow(pf, 0.84));
      const tipEnv = Math.sin(clamp(0.24 + pf * 0.72, 0.0, 1.0) * Math.PI);
      const fLen = mix(0.172, 0.232, tipEnv) * scale;
      const fWid = mix(0.048, 0.036, pf) * scale;
      const dirY = isHover ? mix(0.22, 0.44, pf) : (isSpread ? mix(-0.10, -0.22, pf) : mix(-0.06, -0.15, pf));

      addBarnOwlFeather(
        b, rng, root,
        [side * Math.cos(fanAng), dirY, Math.sin(fanAng)],
        [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)],
        [0.0, 1.0, 0.0],
        fLen, fWid, (isHover ? 0.016 : 0.006) * pf * scale,
        wPart, s, clamp(s + 0.24, 0.0, 1.0),
        (u, v, surf) => {
          const barWob = (vnoise3(u * 14.0 + p * 2.1, v * 5.0, side * 1.9) - 0.5) * 0.38;
          const barWave = Math.sin((u * 4.5 + barWob * 0.12) * Math.PI * 2.0 - 0.4);
          const barMask = smoothstepJS(0.55, 0.90, barWave) * smoothstepJS(0.12, 0.24, u);
          const tipMottle = smoothstepJS(0.74, 0.98, u);
          if (surf > 0) {
            let c = mixCol(COL_GOLD_WARM, COL_GOLD_DEEP, u * 0.50);
            c = mixCol(c, COL_SILVER_VEIL, tipMottle * 0.55);
            c = mixCol(c, COL_RIM_UMBER, barMask * 0.88 + tipMottle * 0.35);
            if (Math.abs(v) < 0.07) c = mixCol(c, COL_CREAM_IVORY, 0.28);
            return { col: c, sub: 0.32, glyph: 7 };
          } else {
            let c = mixCol(COL_SNOW_WHITE, COL_CREAM_IVORY, smoothstepJS(0.35, 0.95, u) * 0.30);
            c = mixCol(c, [0.36, 0.30, 0.26], (barMask * (0.24 + 0.30 * pf) + tipMottle * 0.28 * pf));
            return { col: c, sub: 0.78, glyph: 10 };
          }
        },
        Math.round(28 * detailMul), Math.round(9 * detailMul), scale, 0.0080
      );
    }
  }

  // D) 12-FEATHER BROAD BARRED OWL TAIL (~0.135 m — natural mottled bars + frosted scalloped tip! 10926!)
  const numRect = 12;
  const spreadMul = isSpread ? 0.56 : (isHover ? 0.48 : 0.24);
  for (let i = 0; i < numRect; ++i) {
    const u = (i / (numRect - 1)) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.136, 0.124, absU * absU) * scale;
    const spreadAng = u * spreadMul;
    const root = toWorld(u * 0.022, -0.004, -0.115);
    const dir = toNorm(Math.sin(spreadAng), isHover ? -0.16 : (isSpread ? -0.22 : -0.03), -Math.cos(spreadAng));
    const wid = toNorm(Math.cos(spreadAng), 0.0, Math.sin(spreadAng));
    const nrm = toNorm(0.0, 1.0, -0.05);
    addBarnOwlFeather(
      b, rng, root, dir, wid, nrm, len, 0.032 * scale, 0.0, 3, 0.0, 1.0,
      (t, _v, surf) => {
        const wob = (vnoise3(t * 14.0 + i * 1.3, 0.5, 1.1) - 0.5) * 0.25;
        const bar = smoothstepJS(0.56, 0.88, Math.sin((t * 4.0 + wob * 0.10) * Math.PI * 2.0 - 0.5)) * smoothstepJS(0.14, 0.28, t) * (1.0 - smoothstepJS(0.88, 0.96, t));
        const tipEdge = smoothstepJS(0.88, 1.0, t);
        if (surf > 0) {
          let c = mixCol(COL_GOLD_DEEP, COL_CREAM_IVORY, absU * 0.42 + tipEdge * 0.62);
          c = mixCol(c, COL_RIM_UMBER, bar * 0.86);
          return { col: c, sub: tipEdge > 0.5 ? 0.72 : 0.30, glyph: 7 };
        }
        let c = mixCol(COL_SNOW_WHITE, COL_CREAM_IVORY, 0.15);
        c = mixCol(c, [0.45, 0.38, 0.32], bar * 0.22);
        return { col: c, sub: 0.76, glyph: 10 };
      },
      Math.round(22 * detailMul), Math.round(7 * detailMul), scale, 0.0078
    );
  }
}

// -----------------------------------------------------------------------------
// 5. COMPLETE REBUILD: STATELY PERCHED BARN OWL (EXACT 10923, 10924, 10925.jpg!)
//    * Plush upright pear-teardrop body flowing smoothly into full-face heart-shaped head
//    * Full-length shingled golden-apricot & silvery-grey pearl-mottled folded wing shields sweeping
//      gracefully around BOTH flanks all the way down past the rump (eliminating v1's tiny back cap!)
//    * Natural angled plush white thighs -> slender forward-angled downy tarsi -> curved zygodactyl talons!
// -----------------------------------------------------------------------------
export function appendBarnOwlPerchedPure(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0
): void {
  const rng = createRng(seed ^ 0x3c91a24b);

  // Classic stately upright perched Barn Owl stance (~56 deg torso tilt — 10924, 10925!)
  const bodyPitch = 0.98;
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = 0.168;

  const toWorld = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (baseLiftY + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNorm = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  const torsoRadii = (s: number): { az: number; rx: number; ryTop: number; ryBot: number } => {
    const az = mix(-0.130, 0.105, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.72) * Math.PI);
    const neckJoin = smoothstepJS(0.70, 1.0, s);
    return {
      az,
      rx: Math.max(0.020, env * 0.068 + neckJoin * 0.044),
      ryTop: Math.max(0.018, env * 0.056 + neckJoin * 0.038),
      ryBot: Math.max(0.018, env * 0.066 + neckJoin * 0.040),
    };
  };

  // A0) Solid Inner Core
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? tr.ryTop : tr.ryBot) * 0.80;
      const [px, py, pz] = toWorld(ca * tr.rx * 0.80, sa * ry, tr.az);
      const [nx, ny, nz] = toNorm(ca, sa, 0.0);
      const col = sa > 0 ? COL_GOLD_DEEP : COL_SNOW_WHITE;
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.014 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Luminous Snow-White Upright Chest/Belly + Golden-Apricot Silvery-Speckled Mantle!
  const sSteps = 86;
  const cSteps = 62;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? tr.ryTop : tr.ryBot;
      const ax = ca * tr.rx, ay = sa * ry, az = tr.az + (rng() - 0.5) * 0.0014;
      const [px, py, pz] = toWorld(ax, ay, az);
      const [nx, ny, nz] = toNorm(ca / Math.max(tr.rx, 0.004), sa / Math.max(ry, 0.004), (s - 0.5) * 0.25);

      let col: Vec3;
      let sub = 0.74;
      let glyph = 10;
      if (sa > 0.02) {
        const veil = 0.68 * smoothstepJS(0.10, 0.85, sa);
        const st = evalBarnOwlDorsalPlumage(ax * 4.4, ay * 4.4, az * 4.4, veil, 0.62);
        col = st.col; sub = st.sub; glyph = st.glyph;
      } else {
        const sideWarm = smoothstepJS(0.68, 0.96, Math.abs(ca)) * smoothstepJS(0.15, 0.75, s) * 0.18;
        col = mixCol(COL_SNOW_WHITE, COL_GOLD_WARM, sideWarm);
        const fleck = vnoise3(ax * 92, ay * 92, az * 92);
        if (Math.abs(ca) > 0.35 && s > 0.25 && s < 0.82 && fleck > 0.895) {
          col = mixCol(col, COL_RIM_UMBER, 0.60);
          sub = 0.32;
        }
      }
      const [r, g, bl] = jitterCol(col, rng, 0.008);
      const neckRig = smoothstepJS(0.78, 1.0, s) * 0.62;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0084 * scale, neckRig, rng(), sub);
    }
  }

  // B) FULL-LENGTH SHINGLED GOLDEN-APRICOT & SILVERY-GREY FOLDED WING SHIELDS (EXACT 10924, 10925.jpg!)
  //    Wraps generously around BOTH flanks from high shoulders all the way past the rump!
  for (const side of [-1, 1]) {
    // B1. Plush folded upper wing coverts & scapular cape hugging deep down the flanks (endAng up to 1.85 rad!)
    const uSteps = 56;
    const vSteps = 30;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      const az = mix(0.068, -0.108, u);
      const startAng = mix(0.18, 0.32, u);
      const endAng = mix(1.82, 1.38, safePow(u, 1.15)); // Wraps richly around the sides just like 10924 & 10925!
      const edgeTaper = smoothstepJS(0.0, 0.16, u);
      const sBody = clamp((az + 0.130) / 0.235, 0.05, 0.95);
      const tr = torsoRadii(sBody);
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const ang = mix(startAng, endAng, v);
        const bulge = 0.0060 * edgeTaper * Math.sin(v * Math.PI);
        const ax = side * Math.sin(ang) * (tr.rx + bulge);
        const ay = Math.cos(ang) * ((Math.cos(ang) >= 0 ? tr.ryTop : tr.ryBot) + bulge * 0.78);
        const [px, py, pz] = toWorld(ax, ay, az);
        const [nx, ny, nz] = toNorm(side * Math.sin(ang), Math.cos(ang), -0.14);

        // Rich apricot-gold flank edge transitioning into pearlescent silvery-grey mottled wing covert cape! (10924, 10925!)
        const veil = 0.74 * (1.0 - smoothstepJS(0.68, 0.98, v) * 0.55) * (1.0 - smoothstepJS(0.74, 1.0, u) * 0.30);
        const st = evalBarnOwlDorsalPlumage(ax * 4.6, ay * 4.6, az * 4.6, veil, 0.68);
        const [r, g, bl] = jitterCol(st.col, rng, 0.008);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, st.glyph, 0.0076 * scale, 0.0, rng(), st.sub);
      }
    }

    // B2. 7 Broad Layered Folded Barred Golden-Apricot & Silvery-Tipped Primaries Crossing Behind Tail (10924, 10925!)
    for (let p = 0; p < 7; ++p) {
      const pf = p / 6;
      const root = toWorld(side * mix(0.062, 0.024, pf), mix(-0.018, 0.016, pf), mix(-0.042, -0.100, pf));
      const dir = toNorm(-side * mix(0.24, 0.10, pf), -0.02 + pf * 0.02, -0.96);
      const wid = toNorm(side * 0.78, 0.58, -0.16);
      const nrm = toNorm(side * 0.58, 0.78, 0.14);
      const fLen = mix(0.125, 0.168, pf) * scale;
      addBarnOwlFeather(
        b, rng, root, dir, wid, nrm, fLen, 0.030 * scale, 0.002 * scale, 0, 0.0, 0.0,
        (u, v, _surf) => {
          const bar = smoothstepJS(0.58, 0.90, Math.sin(u * 3.5 * Math.PI * 2.0)) * smoothstepJS(0.15, 0.30, u);
          const frostTip = smoothstepJS(0.74, 1.0, u);
          let c = mixCol(COL_GOLD_WARM, COL_CREAM_IVORY, smoothstepJS(0.35, 0.95, v) * 0.52 + frostTip * 0.45);
          c = mixCol(c, COL_SILVER_VEIL, frostTip * 0.48);
          c = mixCol(c, COL_RIM_UMBER, bar * 0.84);
          return { col: c, sub: 0.32, glyph: 7 };
        },
        24, 6, scale, 0.0068
      );
    }
  }

  // C) Neat Closed Short Barred Owl Tail Tucked Under the Crossed Wingtips
  for (let i = 0; i < 8; ++i) {
    const u = (i / 7) * 2.0 - 1.0;
    const len = mix(0.118, 0.108, u * u) * scale;
    const root = toWorld(u * 0.016, -0.008, -0.115);
    const dir = toNorm(u * 0.05, -0.05, -0.996);
    const wid = toNorm(1.0, 0.0, u * 0.05);
    const nrm = toNorm(0.0, 1.0, -0.05);
    addBarnOwlFeather(
      b, rng, root, dir, wid, nrm, len, 0.022 * scale, 0.0, 3, 0.0, 1.0,
      (t, _v, surf) => {
        const bar = smoothstepJS(0.58, 0.88, Math.sin(t * 3.5 * Math.PI * 2.0)) * smoothstepJS(0.15, 0.30, t);
        if (surf > 0) {
          let c = mixCol(COL_GOLD_DEEP, COL_CREAM_IVORY, 0.35);
          c = mixCol(c, COL_RIM_UMBER, bar * 0.84);
          return { col: c, sub: 0.32, glyph: 7 };
        }
        return { col: COL_SNOW_WHITE, sub: 0.74, glyph: 10 };
      },
      20, 6, scale, 0.0064
    );
  }

  // D) Full-Face Heart-Shaped Barn Owl Head Perched Smoothly Atop Shoulders + Anatomical Downy Legs at y = 0!
  const [hx, hy, hz] = toWorld(0.0, 0.008, 0.116);
  addSculptedBarnOwlHead(b, rng, hx, hy, hz, scale, 0.04);

  const [lhx, lhy, lhz] = toWorld(-0.028, -0.040, -0.028);
  const [rhx, rhy, rhz] = toWorld( 0.028, -0.040, -0.028);
  addBarnOwlLegs(b, rng, lhx, lhy, lhz, scale, 'perched');
  addBarnOwlLegs(b, rng, rhx, rhy, rhz, scale, 'perched');
}

export function generateBarnOwlScene(seed: number, view: BarnOwlView): GeneratedBarnOwlCloud {
  const b = new PointCloudBuilder();
  if (view === 'gliding') {
    appendBarnOwlWinged(b, seed, 1.0, 'gliding', 1.0);
  } else if (view === 'hovering') {
    appendBarnOwlWinged(b, seed, 1.0, 'hovering', 1.0);
  } else if (view === 'dorsal_spread') {
    appendBarnOwlWinged(b, seed, 1.0, 'dorsal_spread', 1.0);
  } else {
    appendBarnOwlPerchedPure(b, seed, 1.0);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (EXACT SHOULDER WING PIVOT + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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
uniform float uNightAmt;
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
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.010, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.014, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.90, 0.94, 1.0), 0.35), cMask * (0.22 - uNightAmt * 0.10));
  if (uNightAmt > 0.4) {
    vec2 sc = floor(vUv * vec2(240.0, 140.0));
    float st = hash21(sc);
    if (st > 0.9965 && h > 0.25) {
      col += vec3(0.75, 0.84, 1.0) * smoothstep(0.9965, 1.0, st) * uNightAmt * 0.55;
    }
  }
  float sunGlow = pow(clamp(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0, 1.0), 14.0);
  col += uSunCol * sunGlow * 0.16;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const BARN_OWL_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=partKind, y=glyphId, z=size, w=rigParam
layout(location = 4) in vec2 aLife; // x=animSeed, y=subTag

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uWind;
uniform float uWet;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform vec3 uHeadPivot;
uniform vec3 uWingPivot; // Exact positive-X shoulder socket (x, y, z) for the active view!
uniform float uWingFlap;
uniform float uWingDihed;
uniform float uTailPitch;
uniform float uHeadYaw;
uniform float uHeadTilt;
uniform float uHeadPitch;
uniform float uIsPerched;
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

  if (uIsPerched > 0.5) {
    float breath = sin(uTime * 1.9) * 0.0012 * activeM;
    pos.y += breath * smoothstep(0.05, 0.22, pos.y);
    if (part > 0.5 && part < 2.5) {
      // Anchored directly to exact shoulder socket uWingPivot -> ZERO shoulder detachment!
      float side = (part < 1.5) ? -1.0 : 1.0;
      vec3 sp = vec3(side * uWingPivot.x, uWingPivot.y, uWingPivot.z);
      vec3 lp = pos - sp;
      float sway = side * sin(uTime * 1.5) * 0.05 * rig * activeM;
      lp = rotZ(lp, sway);
      N = rotZ(N, sway);
      pos = lp + sp;
    } else if (rig > 0.01 && part < 0.5) {
      float w = clamp(rig, 0.0, 1.0);
      vec3 hp = pos - uHeadPivot;
      hp = rotY(rotX(rotZ(hp, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      N = rotY(rotX(rotZ(N, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      pos = hp + uHeadPivot;
    }
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(N, uBodyAngles.x));
  } else {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      vec3 sp = vec3(side * uWingPivot.x, uWingPivot.y, uWingPivot.z);
      vec3 lp = pos - sp;
      float outerSpan = max(0.0, rig - 0.36);
      float flapAng = side * (uWingFlap * (0.68 + 0.58 * rig) + uWingDihed * (1.0 - outerSpan * 0.45));
      float featherSilk = sin(uTime * 7.5 + animSeed * 17.0) * 0.0020 * outerSpan * (0.30 + uWind) * activeM;
      lp = rotZ(lp, flapAng);
      lp.y += featherSilk + outerSpan * outerSpan * uWingFlap * 0.044;
      N = rotZ(N, flapAng);
      pos = lp + sp;
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.004, -0.115);
      tp = rotX(tp, uTailPitch);
      N = rotX(N, uTailPitch);
      pos = tp + vec3(0.0, -0.004, -0.115);
    } else if (rig > 0.01) {
      float w = clamp(rig, 0.0, 1.0);
      vec3 hp = pos - uHeadPivot;
      hp = rotY(rotX(rotZ(hp, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      N = rotY(rotX(rotZ(N, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      pos = hp + uHeadPivot;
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

  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isGhostWhite = smoothstep(0.62, 0.70, subTag) * (1.0 - smoothstep(0.84, 0.89, subTag));
  float fresnel = pow(1.0 - ndv, 2.3);
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.4);

  float spec = (isGloss * 1.30 + uWet * 0.14) * pow(ndh, mix(36.0, 118.0, isGloss));
  float sss = isGhostWhite * (0.34 * fresnel + 0.68 * backLight);

  vec3 hemi = mix(vec3(0.14, 0.16, 0.19), uSkyCol * 0.56 + vec3(0.08, 0.10, 0.14), N.y * 0.5 + 0.5) * 0.68;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.26);
  vec3 lit = albedo * (hemi + direct)
           + vec3(0.96, 0.98, 1.0) * spec * uSunCol
           + albedo * vec3(1.12, 1.06, 0.96) * sss * uSunCol;

  lit = lit / (lit + vec3(0.68));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.04);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.28, 0.85, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const BARN_OWL_FS = `#version 300 es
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

export class BarnOwlLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: BarnOwlLabState) => void;
  private skyProg: WebGLProgram;
  private owlProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.48;
  private camPitch = 0.14;
  private camDist = 0.92;
  private camTarget: Vec3 = [0.0, 0.0, 0.0];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: BarnOwlLabState = {
    seed: 20261218,
    view: 'gliding',
    flightMode: 'silent_glide',
    weather: 'clear',
    timePreset: 'dusk',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: BarnOwlLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.owlProg = compileProgram(gl, BARN_OWL_VS, BARN_OWL_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.16, 3.20);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.16, 3.20);
    }, { passive: false });
  }

  private getHeadPivot(): Vec3 {
    if (this.state.view === 'perched') {
      const p = 0.98;
      return [0.0, 0.168 + 0.008 * Math.cos(p) + 0.116 * Math.sin(p), -0.008 * Math.sin(p) + 0.116 * Math.cos(p)];
    }
    if (this.state.view === 'dorsal_spread') {
      const p = 0.52;
      return [0.0, 0.148 + 0.006 * Math.cos(p) + 0.114 * Math.sin(p), -0.006 * Math.sin(p) + 0.114 * Math.cos(p)];
    }
    if (this.state.view === 'hovering') {
      const p = 0.58;
      return [0.0, 0.002 * Math.cos(p) + 0.114 * Math.sin(p), -0.002 * Math.sin(p) + 0.114 * Math.cos(p)];
    }
    const p = 0.06;
    return [0.0, 0.012 * Math.cos(p) + 0.118 * Math.sin(p), -0.012 * Math.sin(p) + 0.118 * Math.cos(p)];
  }

  private getWingPivot(): Vec3 {
    const p = this.state.view === 'hovering' ? 0.58 : (this.state.view === 'dorsal_spread' ? 0.52 : 0.06);
    const liftY = this.state.view === 'dorsal_spread' ? 0.148 : 0.0;
    return [0.038, liftY + 0.018 * Math.cos(p) + 0.036 * Math.sin(p), -0.018 * Math.sin(p) + 0.036 * Math.cos(p)];
  }

  private rebuildGeometry(): void {
    const cloud = generateBarnOwlScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = BARN_OWL_STRIDE * 4;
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

  setView(view: BarnOwlView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setFlightMode(mode: BarnOwlFlightMode): void {
    this.state.flightMode = mode;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: BarnOwlAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: BarnOwlWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: BarnOwlTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: BarnOwlCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: BarnOwlCamPreset): void {
    const isPerch = this.state.view === 'perched';
    const isSpread = this.state.view === 'dorsal_spread';
    const cy = isPerch ? 0.165 : (isSpread ? 0.175 : 0.02);
    if (c === 'front') {
      this.camYaw = 0.06; this.camPitch = 0.04; this.camDist = isPerch ? 0.56 : 0.92;
      this.camTarget = [0.0, cy, 0.02];
    } else if (c === 'underside') {
      this.camYaw = 0.25; this.camPitch = -0.68; this.camDist = 0.96;
      this.camTarget = [0.0, cy, 0.0];
    } else if (c === 'dorsal') {
      this.camYaw = 2.82; this.camPitch = 0.46; this.camDist = isPerch ? 0.58 : 0.94;
      this.camTarget = [0.0, cy, -0.02];
    } else if (c === 'portrait') {
      // EXACT heart-shaped facial disc lock across ALL 4 views (FIXED v1 dorsal_spread feet zoom!)
      const hp = this.getHeadPivot();
      this.camYaw = 0.18; this.camPitch = 0.04; this.camDist = 0.26;
      this.camTarget = [hp[0], hp[1], hp[2] + 0.015];
    } else {
      if (isPerch) {
        this.camYaw = 0.72; this.camPitch = 0.10; this.camDist = 0.58;
        this.camTarget = [0.0, 0.165, 0.0];
      } else if (isSpread) {
        this.camYaw = 2.94; this.camPitch = 0.18; this.camDist = 0.92;
        this.camTarget = [0.0, 0.175, 0.0];
      } else if (this.state.view === 'hovering') {
        this.camYaw = 0.34; this.camPitch = 0.06; this.camDist = 0.96;
        this.camTarget = [0.0, 0.04, 0.02];
      } else {
        this.camYaw = 0.48; this.camPitch = 0.14; this.camDist = 0.92;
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
    gl.clearColor(0.02, 0.03, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.50, 0.65, 0.55];
    let sunCol: Vec3 = [1.28, 1.24, 1.18];
    let skyCol: Vec3 = [0.56, 0.72, 0.92];
    let zenith: Vec3 = [0.22, 0.44, 0.78];
    let horizon: Vec3 = [0.64, 0.76, 0.90];
    let nightAmt = 0.0;

    if (this.state.timePreset === 'moonlight') {
      sunDir = [0.42, 0.68, 0.60]; sunCol = [0.88, 0.96, 1.18];
      zenith = [0.015, 0.028, 0.075]; horizon = [0.045, 0.078, 0.155];
      skyCol = [0.24, 0.34, 0.54];
      nightAmt = 1.0;
    } else if (this.state.timePreset === 'dusk') {
      sunDir = [0.68, 0.32, 0.66]; sunCol = [1.34, 1.06, 0.84];
      zenith = [0.09, 0.16, 0.36]; horizon = [0.48, 0.42, 0.48];
      skyCol = [0.46, 0.52, 0.68];
      nightAmt = 0.45;
    } else if (this.state.timePreset === 'golden') {
      sunDir = [0.66, 0.42, 0.62]; sunCol = [1.44, 1.10, 0.76];
      zenith = [0.18, 0.38, 0.72]; horizon = [0.80, 0.72, 0.64];
      skyCol = [0.74, 0.72, 0.70];
    }

    const wind = this.state.weather === 'breeze' ? 0.38 : (this.state.weather === 'clear' ? 0.12 : 0.45);
    const wet = this.state.weather === 'rain' ? 0.85 : 0.0;

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uNightAmt'), nightAmt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const eye: Vec3 = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.03, 35.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const isPerched = (this.state.view === 'perched' || this.state.view === 'dorsal_spread');
    const isStill = this.state.flightMode === 'inspect';

    const headPivot = this.getHeadPivot();
    const wingPivot = this.getWingPivot();

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0, bodyBank = 0.0;
    let wingFlap = 0.0, wingDihed = 0.04, tailPitch = 0.0;
    let headYaw = 0.0, headTilt = 0.0, headPitch = 0.0;

    if (isStill) {
      wingFlap = 0.0;
    } else if (isPerched) {
      headYaw = Math.sin(elapsed * 0.55) * 0.68;
      headTilt = Math.sin(elapsed * 0.82 + 0.6) * 0.16;
      headPitch = Math.sin(elapsed * 0.64) * 0.09;
    } else if (this.state.view === 'hovering' || this.state.flightMode === 'prey_hover') {
      wingFlap = Math.sin(elapsed * 5.2) * 0.40;
      bodyOffset = [0.0, Math.sin(elapsed * 2.6) * 0.025, 0.0];
      bodyPitch = 0.08 + Math.cos(elapsed * 5.2) * 0.04;
      tailPitch = -0.18;
      headPitch = 0.20;
      headYaw = Math.sin(elapsed * 0.8) * 0.14;
    } else if (this.state.flightMode === 'head_scan') {
      wingFlap = Math.sin(elapsed * 2.8) * 0.14;
      wingDihed = 0.05;
      headYaw = Math.sin(elapsed * 0.75) * 0.64;
      headTilt = Math.sin(elapsed * 1.1) * 0.18;
      headPitch = 0.14;
    } else {
      const beatBurst = Math.max(0.0, Math.sin(elapsed * 0.72) - 0.15) / 0.85;
      wingFlap = Math.sin(elapsed * 3.8) * 0.38 * beatBurst;
      bodyOffset = [Math.sin(elapsed * 0.62) * 0.042, Math.sin(elapsed * 1.24) * 0.020, 0.0];
      bodyBank = 0.26 * Math.sin(elapsed * 0.62);
      bodyYaw = 0.12 * Math.cos(elapsed * 0.62);
      wingDihed = 0.04;
      tailPitch = -0.05;
      headYaw = Math.sin(elapsed * 0.62) * -0.16;
      headPitch = 0.10;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.owlProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.owlProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.owlProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uWet'), wet);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.owlProg, 'uBodyAngles'), bodyYaw, bodyPitch, bodyBank);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uHeadPivot'), headPivot);
    gl.uniform3fv(gl.getUniformLocation(this.owlProg, 'uWingPivot'), wingPivot);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uWingDihed'), wingDihed);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uTailPitch'), tailPitch);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uHeadYaw'), headYaw);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uHeadTilt'), headTilt);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uHeadPitch'), headPitch);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uIsPerched'), isPerched ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.owlProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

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
