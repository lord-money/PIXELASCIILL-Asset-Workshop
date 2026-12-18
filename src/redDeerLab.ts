// PIXELASCIILL Asset Workshop — 2. Land Fauna: Red Deer (Cervus elaphus) v8 Ultra-Hyper-Realistic Royal Stag (Cervus elaphus)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (RED_DEER_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: Stag ~1.24 m shoulder / ~2.38 m crown, Hind ~1.09 m, Fawn ~0.75 m)
//   loc 1: aNormal(vec3) -> nx, ny, nz (exact analytical smooth-SDF surface normals!)
//   loc 2: aColor (vec3) -> r, g, b (linear space calibrated for pow(1/2.2) gamma + analytical 2-tap SDF crease AO!)
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Watertight SDF Torso, Withers, Archetype-Specific Barrel/Trim Chest, Flank Tuck-Up,
//                                 Balanced Fusiform Croup, Heart-Shaped Golden-Cream Rump Mirror & Snug Fluffy Tail
//                             1 = Seamless SDF Archetype-Specific Neck (Thick Shaggy Stag Pillar / Long Slender Swan-Neck Hind /
//                                 Delicate Fawn Neck), Compact Noble Cervid Skull, Sculpted Brow Shelves, Deep-Set Liquid Almond
//                                 Eyes + Tear Glands, Broad Forward-Cupped Leaf Tulip Ears, Fleshy Tapered Muzzle & 12-Pt Antlers
//                             2 = Front-Left Athletic Leg (Shoulder -> Knee -> Slender Cannon -> Fetlock -> Cloven Hoof at y = 0)
//                             3 = Front-Right Athletic Leg + Sleek Wedge Cloven Hoof (y = 0)
//                             4 = Back-Left Muscular Thigh -> Clean Angled Hock -> Slender Cannon -> Fetlock -> Cloven Hoof (y = 0)
//                             5 = Back-Right Muscular Thigh -> Clean Angled Hock -> Slender Cannon -> Fetlock -> Cloven Hoof (y = 0)
//   loc 4: aLife  (vec2) -> animSeed (0..1: herd ID / fur flow), subTag (0..1 optical material tag):
//                           0.00..0.34 = main reddish-chestnut coat (shifts smoothly to cool grey-brown in Winter!)
//                           0.36..0.54 = sculpted shaggy dark smoky-brown stag rutting mane & dark chocolate lower legs
//                           0.56..0.76 = golden-cream rump mirror, inner ear hair, fawn spots, compact chin & antlers
//                           0.86..1.00 = deep-set liquid espresso-black almond eyes, wet black rhinarium & glossy hooves
//
// v6 Nature-Calibrated Anatomy & Proportion Overhaul (audited 1:1 against video_1.mp4 + 10964_2..10973_2.jpg):
//   1. COMPACT NOBLE STAG FACE & REALISTIC MUZZLE/MOUTH (fixes v5's elongated face & white snout ring!):
//      * Shortens Stag head from 0.345 m -> 0.295 m with proud level head carriage (0.15 rad vs 0.26 rad), broader cranium,
//        sculpted supraorbital brow shelves, fuller masseter cheeks, sculpted upper/lower lip cleft, compact velvety black
//        rhinarium with twin nostril contour, natural taupe-brown fur up to the nose & compact cream chin strictly under lip.
//   2. BROAD NATURAL FORWARD-CUPPED LEAF TULIP EARS (fixes v5's thin twisted stick ears!):
//      * Full oval-leaf pinna width (~60% of ear length) with gentle concave cup opening forward-outward, feathered cream
//        inner hair & velvety dark outer margin — scaled specifically per archetype (Stag 17.5 cm, Hind 20.5 cm, Fawn 21.5 cm).
//   3. CONTINUOUS SCULPTED SHAGGY STAG MANE (eliminates v5's beaded polka-dot chest locks!):
//      * Sculpted directly into the continuous neck/brisket SDF with multi-frequency vertical shaggy fur ridges + rich
//        smoky-umber to frosted-taupe hair streaking + tight dark-blended lower brisket fringe (zero dangling dots!).
//   4. TRUE BIOLOGICAL ARCHETYPE PROPORTIONS (Stag vs. Sleek Long-Necked Hind vs. Spindly Long-Legged Baby Fawn!):
//      * Royal Stag: deep athletic chest (40% of shoulder H), proud withers, straight muscular dark legs & regal crown.
//      * Graceful Hind: trim slender torso (32% depth), long graceful legs (64% free leg H), long slender swan-like S-neck,
//        smooth fusiform dorsal contour (eliminating pear-shaped hips!), delicate doe skull & large cupped ears.
//      * Spotted Fawn: compact slim short torso (28% depth), long spindly calf legs (68% free leg H), short baby skull (0.225 m),
//        domed charcoal crown cap, huge liquid eyes, big ears & vivid ivory spot rows flanking the dark dorsal stripe.
//      * Natural Meadow Grazing Pose in Herd: long arched neck reaching grass level (y ~ 0.06 m) with splayed front legs.

export type RedDeerView = 'stag' | 'hind' | 'fawn' | 'herd';
export type RedDeerBehavior = 'alert' | 'graze' | 'bound' | 'inspect';
export type RedDeerSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type RedDeerTimePreset = 'dawn' | 'noon' | 'golden' | 'dusk' | 'studio';
export type RedDeerCamPreset =
  | 'hero'
  | 'front'
  | 'side'
  | 'right'
  | 'rear'
  | 'rear34'
  | 'portrait'
  | 'frontHoof'
  | 'rearHoof'
  | 'dorsal';
export type RedDeerAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RedDeerLabState {
  seed: number;
  view: RedDeerView;
  behavior: RedDeerBehavior;
  season: RedDeerSeason;
  timePreset: RedDeerTimePreset;
  camPreset: RedDeerCamPreset;
  asciiMode: RedDeerAsciiMode;
  pointCount: number;
  fps: number;
}

export const RED_DEER_STRIDE = 15;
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
  const denom = e1 - e0;
  if (Math.abs(denom) < 1e-8) return x >= e1 ? 1.0 : 0.0;
  const t = clamp((x - e0) / denom, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z) || 1.0;
  return [x / l, y / l, z / l];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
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
       + 0.30 * vnoise3(x * 2.13 + 1.9, y * 2.13 - 3.1, z * 2.13 + 2.7)
       + 0.14 * vnoise3(x * 4.37 - 2.5, y * 4.37 + 1.7, z * 4.37 - 1.3);
}

type Vec3 = [number, number, number];

function mixCol(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp(t, 0.0, 1.0);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

function scaleCol(a: Vec3, s: number): Vec3 {
  return [clamp(a[0] * s, 0.0, 1.0), clamp(a[1] * s, 0.0, 1.0), clamp(a[2] * s, 0.0, 1.0)];
}

function jitterCol(c: Vec3, rng: () => number, amp = 0.011): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.28, 0.0, 1.0),
  ];
}

// Polynomial smooth minimum for ZBrush-like organic muscle & joint blending
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

// Smooth tapered elliptical capsule SDF between A (radius rA) and B (radius rB)
function sdTaperedCapsule(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  rA: number, rB: number,
  xSquash = 1.0
): number {
  const pax = px - ax, pay = py - ay, paz = pz - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const baLen2 = bax * bax + bay * bay + baz * baz + 1e-8;
  const h = clamp((pax * bax + pay * bay + paz * baz) / baLen2, 0.0, 1.0);
  const dx = (pax - bax * h) * xSquash;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  const r = mix(rA, rB, h);
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
}

function sdEllipsoid(
  px: number, py: number, pz: number,
  cx: number, cy: number, cz: number,
  rx: number, ry: number, rz: number
): number {
  const dx = (px - cx) / rx, dy = (py - cy) / ry, dz = (pz - cz) / rz;
  const k0 = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const k1 = Math.sqrt((dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) + (dz / rz) * (dz / rz));
  return k0 * (k0 - 1.0) / Math.max(k1, 1e-6);
}

function evalCatmullRom(pts: Vec3[], tGlob: number): { p: Vec3; tan: Vec3 } {
  const n = pts.length - 1;
  const u = clamp(tGlob, 0.0, 1.0) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const f = u - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f, f3 = f2 * f;

  const p: Vec3 = [0, 0, 0];
  const d: Vec3 = [0, 0, 0];
  for (let k = 0; k < 3; ++k) {
    p[k] = 0.5 * (
      (2 * p1[k]) +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    );
    d[k] = 0.5 * (
      (-p0[k] + p2[k]) +
      2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f +
      3 * (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f2
    );
  }
  return { p, tan: normalize3(d[0], d[1], d[2]) };
}

function sampleScalarCurve(vals: number[], tGlob: number): number {
  const n = vals.length - 1;
  const u = clamp(tGlob, 0.0, 1.0) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const f = u - i;
  const s = f * f * (3.0 - 2.0 * f);
  return mix(vals[i], vals[i + 1], s);
}

export interface GeneratedRedDeerCloud {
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

  build(shuffleSeed = 0): GeneratedRedDeerCloud {
    const data = new Float32Array(this.buf);
    const count = Math.floor(data.length / RED_DEER_STRIDE);
    // Deterministic Fisher-Yates shuffle for smooth far LOD & zero draw-order bias
    if (count > 1) {
      const rng = createRng((shuffleSeed ^ 0x9e3779b9) >>> 0);
      const tmp = new Float32Array(RED_DEER_STRIDE);
      for (let i = count - 1; i > 0; --i) {
        const j = Math.floor(rng() * (i + 1));
        if (i === j) continue;
        const oi = i * RED_DEER_STRIDE;
        const oj = j * RED_DEER_STRIDE;
        for (let k = 0; k < RED_DEER_STRIDE; ++k) {
          tmp[k] = data[oi + k];
          data[oi + k] = data[oj + k];
          data[oj + k] = tmp[k];
        }
      }
    }
    return { data, pointCount: count };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE RED DEER PALETTE (v6 — 10964_2..10973_2.jpg!)
// -----------------------------------------------------------------------------
const COL_COAT_DEEP: Vec3     = [0.112, 0.040, 0.015]; // Rich mahogany-umber dorsal spine & shoulder depth
const COL_COAT_RUSSET: Vec3   = [0.295, 0.098, 0.028]; // Deep reddish-chestnut Red Deer summer pelage (10965_2, 10972_2)
const COL_COAT_WARM: Vec3     = [0.435, 0.192, 0.060]; // Sunlit russet-ochre flank coat (10964_2, 10968_2)
const COL_COAT_HIND: Vec3     = [0.355, 0.168, 0.062]; // Warm tawny-chestnut hind & fawn coat (10969, 10971, 10968_2)
const COL_COAT_FAWN: Vec3     = [0.320, 0.155, 0.058]; // Rich warm tawny-russet fawn upper coat (10970)
const COL_MANE_ROOT: Vec3     = [0.044, 0.029, 0.020]; // Deep dark-umber rutting mane base (10964_2, 10973_2)
const COL_MANE_DARK: Vec3     = [0.092, 0.060, 0.040]; // Thick smoky-brown stag neck mane (10964_2, 10965_2, 10973_2)
const COL_MANE_TIP: Vec3      = [0.168, 0.122, 0.084]; // Subtle natural frosted-brown outer mane guard hairs (zero bright dots!)
const COL_BELLY_DARK: Vec3    = [0.028, 0.018, 0.013]; // Deep espresso-black stag brisket & belly underline (10973_2, 10964_2)
const COL_BELLY_CREAM: Vec3   = [0.540, 0.438, 0.312]; // Warm sandy-cream hind & fawn underbelly (10969, 10970)
const COL_LEG_STAG: Vec3      = [0.036, 0.024, 0.018]; // Dark chocolate-umber stag lower legs (10965_2, 10973_2, 10964_2)
const COL_LEG_HIND: Vec3      = [0.172, 0.114, 0.074]; // Slender warm taupe-brown hind legs (10969, 10971)
const COL_LEG_FAWN: Vec3      = [0.275, 0.188, 0.115]; // Soft warm sandy-taupe fawn legs (10970)
const COL_RUMP_CREAM: Vec3    = [0.720, 0.550, 0.355]; // Iconic warm golden-cream/ochre Red Deer rump mirror (10964_2, 10971)
const COL_RUMP_EDGE: Vec3     = [0.050, 0.028, 0.016]; // Soft dark-umber lateral hamstring border (10964_2, 10971)
const COL_FACE_DARK: Vec3     = [0.125, 0.078, 0.052]; // Rich mahogany-umber stag forehead & crown (10965_2, 10973_2)
const COL_FACE_BRIDGE: Vec3   = [0.215, 0.158, 0.118]; // Natural warm brownish-taupe cheeks & nasal bridge (10964_2, 10973_2)
const COL_MUZZLE_TAUPE: Vec3  = [0.285, 0.232, 0.186]; // Soft natural grey-brown upper muzzle (zero clown white ring!)
const COL_MUZZLE_CHIN: Vec3   = [0.600, 0.535, 0.445]; // Compact natural pale-cream lower chin pad (10964_2, 10973_2)
const COL_EYELID_BUFF: Vec3   = [0.395, 0.305, 0.222]; // Subtle warm buff eyelid contour framing dark almond eyes
const COL_EAR_INNER: Vec3     = [0.680, 0.595, 0.480]; // Feathered cream-buff inner tulip ear hair (10964_2, 10968_2, 10970)
const COL_EAR_BACK: Vec3      = [0.165, 0.104, 0.066]; // Velvety warm brown outer ear back
const COL_ANTLER_BASE: Vec3   = [0.078, 0.052, 0.034]; // Dark gnarled pearled coronet burr & beam base (10973_2, 10965_2)
const COL_ANTLER_MID: Vec3    = [0.235, 0.178, 0.125]; // Weathered natural dark bone-brown fluted beam (10964_2, 10965_2)
const COL_ANTLER_TIP: Vec3    = [0.915, 0.880, 0.790]; // Sharp polished ivory-white tine tips
const COL_FAWN_SPOT: Vec3     = [0.910, 0.848, 0.715]; // Crisp bright ivory-cream Spring fawn spots (10970)
const COL_FAWN_STRIPE: Vec3   = [0.038, 0.025, 0.017]; // Bold charcoal-black fawn crown cap & dorsal stripe (10970)
const COL_HOOF_BLACK: Vec3    = [0.014, 0.013, 0.016]; // Glossy jet-black cloven hooves & wet rhinarium

// -----------------------------------------------------------------------------
// SMOOTH HELICAL SPLINE TUBE (USED FOR ROYAL ANTLERS & SNUG FLUFFY TAIL)
// -----------------------------------------------------------------------------
function addSmoothOrganicSplineTube(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  radXCurve: number[],
  radZCurve: number[],
  partKind: number,
  rigStart: number,
  rigEnd: number,
  colorFn: (t: number, ca: number, sa: number) => { col: Vec3; sub: number; glyph: number },
  stepDist: number,
  ptSizeBase: number,
  seedTag: number,
  fluteAmp = 0.0,
  sharpTip = false
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const steps = Math.max(24, Math.round(totalLen / Math.max(0.0018, stepDist)));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  const initRef: Vec3 = Math.abs(t0[1]) < 0.86 ? [0, 1, 0] : [1, 0, 0];
  let uAxis = normalize3(
    t0[1] * initRef[2] - t0[2] * initRef[1],
    t0[2] * initRef[0] - t0[0] * initRef[2],
    t0[0] * initRef[1] - t0[1] * initRef[0]
  );

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(
      tan[1] * uAxis[2] - tan[2] * uAxis[1],
      tan[2] * uAxis[0] - tan[0] * uAxis[2],
      tan[0] * uAxis[1] - tan[1] * uAxis[0]
    );

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.78) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(9, Math.round(circum / Math.max(0.0022, stepDist * 1.02)));
    const rigP = mix(rigStart, rigEnd, t);
    const angOff = (is & 1) * (Math.PI / ringN);

    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.14;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tJit = clamp(t + (rng() - 0.5) * (0.65 / steps), 0.0, 1.0);
      const flute = fluteAmp > 0.0
        ? (1.0 + Math.sin(a * 7.0 + t * 15.0) * fluteAmp + (vnoise3(p[0] * 52, p[1] * 52, p[2] * 52) - 0.5) * fluteAmp * 1.3)
        : 1.0;

      const ox = uAxis[0] * (ca * rx * flute) + vAxis[0] * (sa * rz * flute);
      const oy = uAxis[1] * (ca * rx * flute) + vAxis[1] * (sa * rz * flute);
      const oz = uAxis[2] * (ca * rx * flute) + vAxis[2] * (sa * rz * flute);
      const nx = uAxis[0] * ca + vAxis[0] * sa;
      const ny = uAxis[1] * ca + vAxis[1] * sa;
      const nz = uAxis[2] * ca + vAxis[2] * sa;

      const st = colorFn(tJit, ca, sa);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const sz = ptSizeBase * mix(1.06, sharpTip ? 0.44 : 0.90, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, partKind, st.glyph, sz, rigP, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 1.0);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], partKind, st.glyph, ptSizeBase * 0.36, rigEnd, seedTag, st.sub);
    }
  }
}

// -----------------------------------------------------------------------------
// SLEEK TWIN-TOED WEDGE CLOVEN HOOF + SUBTLE REAR DEWCLAWS AT y = 0
// -----------------------------------------------------------------------------
function addClovenHoof(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3,
  yawRad: number,
  sc: number,
  hoofScale: number,
  partKind: number,
  seedTag: number
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const hs = sc * hoofScale;
  const toW = (dx: number, dy: number, dz: number): Vec3 => [
    footBase[0] + (dx * cy + dz * sy) * hs,
    footBase[1] + dy * hs,
    footBase[2] + (-dx * sy + dz * cy) * hs,
  ];
  const nW = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy, ny, -nx * sy + nz * cy,
  ];
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 9; ++iy) {
      const fy = iy / 9;
      const toeZLen = mix(0.056, 0.032, fy);
      const toeXWid = mix(0.015, 0.013, fy);
      const zOff = mix(0.016, -0.004, fy);
      const xCenter = toeSide * mix(0.010, 0.0088, fy);
      for (let k = 0; k < 14; ++k) {
        const a = (k / 14) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const flatInner = (ca * toeSide < 0) ? 0.65 : 1.0;
        const frontPoint = sa > 0 ? mix(1.0, 0.68, sa) : 1.0;
        const dx = xCenter + ca * toeXWid * 0.55 * flatInner * frontPoint;
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.052;
        const col = jitterCol(COL_HOOF_BLACK, rng, 0.005);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, 0.30, sa);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0102 * hs, 1.0, seedTag, 0.96);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(xCenter + sx * 0.004, 0.001, zOff + sz * 0.0095);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.014, 0.013, 0.015, partKind, 0, 0.0102 * hs, 1.0, seedTag, 0.94);
          }
        }
      }
    }
    // Subtle dark rear dewclaws just behind the fetlock/pastern
    for (let id = 0; id < 6; ++id) {
      const f = id / 5;
      const [px, py, pz] = toW(toeSide * 0.0115, 0.092 - f * 0.018, -0.024 - f * 0.010);
      const [nx, ny, nz] = nW(toeSide * 0.4, -0.2, -0.9);
      b.push(px, py, pz, nx, ny, nz, 0.018, 0.016, 0.018, partKind, 0, 0.0090 * hs, 0.95, seedTag, 0.92);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. WIDE SWEEPING CHALICE 12-POINT ROYAL STAG ANTLERS (WITH ORGANIC SEED VARIATION!)
//    Matched 1:1 to 10964_2, 10965_2, 10968_2, 10971, 10972_2, 10973_2.jpg
// -----------------------------------------------------------------------------
function addRoyalAntlerRack(
  b: PointCloudBuilder,
  rng: () => number,
  pedicleBase: Vec3,
  xfHead: (hx: number, hy: number, hz: number) => Vec3,
  sc: number,
  seedTag: number,
  detailMul: number
): void {
  const antlerColor = (t: number, ca: number): { col: Vec3; sub: number; glyph: number } => {
    const flute = Math.sin(ca * 7.0 + t * 15.0) * 0.065;
    const tipT = smoothstepJS(0.75, 0.97, t);
    let c = mixCol(COL_ANTLER_BASE, COL_ANTLER_MID, smoothstepJS(0.06, 0.58, t) + flute);
    c = mixCol(c, COL_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.45 ? 0.74 : 0.62, glyph: tipT > 0.5 ? 10 : 3 };
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0046 / Math.max(0.65, detailMul)) * sc;
  const ptScale = (1.0 / Math.sqrt(Math.max(0.62, detailMul))) * sc;
  const rackSpread = 0.96 + rng() * 0.10;
  const rackHeight = 0.96 + rng() * 0.10;

  for (const side of [-1, 1]) {
    const asymW = rackSpread * (0.97 + rng() * 0.06);
    const asymH = rackHeight * (0.97 + rng() * 0.06);
    const asymZ = (rng() - 0.5) * 0.024;

    const p0: Vec3 = [pedicleBase[0] + side * 0.044, pedicleBase[1] + 0.046, pedicleBase[2] - 0.004];
    const p1: Vec3 = [pedicleBase[0] + side * 0.178 * asymW, pedicleBase[1] + 0.118 * asymH, pedicleBase[2] - 0.072 + asymZ];
    const p2: Vec3 = [pedicleBase[0] + side * 0.350 * asymW, pedicleBase[1] + 0.248 * asymH, pedicleBase[2] - 0.175 + asymZ];
    const p3: Vec3 = [pedicleBase[0] + side * 0.458 * asymW, pedicleBase[1] + 0.430 * asymH, pedicleBase[2] - 0.222 + asymZ];
    const p4: Vec3 = [pedicleBase[0] + side * 0.424 * asymW, pedicleBase[1] + 0.568 * asymH, pedicleBase[2] - 0.168 + asymZ];

    // Thick gnarled pearled coronet burr seated directly on the skull's hairy frontal pedicle
    for (let ring = 0; ring < 2; ++ring) {
      const yOff = ring * 0.009;
      for (let k = 0; k < 38; ++k) {
        const a = (k / 38) * Math.PI * 2.0 + ring * 0.08;
        const rad = (0.028 - ring * 0.0025) + (k % 2 === 0 ? 0.005 : 0.0);
        const bp = xfHead(p0[0] + Math.cos(a) * rad, p0[1] + yOff, p0[2] + Math.sin(a) * rad);
        const col = jitterCol(COL_ANTLER_BASE, rng, 0.015);
        b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.3, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0120 * ptScale, 1.0, seedTag, 0.60);
      }
    }

    // Thick gnarled fluted main beam
    addSmoothOrganicSplineTube(
      b, rng, xfArr([p0, p1, p2, p3, p4]),
      [0.0250 * sc, 0.0218 * sc, 0.0192 * sc, 0.0172 * sc, 0.0142 * sc],
      [0.0250 * sc, 0.0218 * sc, 0.0192 * sc, 0.0172 * sc, 0.0142 * sc],
      1, 1.0, 1.0, (t, ca) => antlerColor(t * 0.60, ca),
      stepA, 0.0126 * ptScale, seedTag, 0.10, false
    );

    // 1. BROW TINE: sweeps forward over the brow & hooks sharply upward
    const browPts: Vec3[] = [
      [p0[0] + side * 0.020, p0[1] + 0.020, p0[2] - 0.004],
      [p0[0] + side * 0.070 * asymW, p0[1] + 0.044, p0[2] + 0.130],
      [p0[0] + side * 0.060 * asymW, p0[1] + 0.186 * asymH, p0[2] + 0.208],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(browPts),
      [0.0148 * sc, 0.0094 * sc, 0.0018 * sc],
      [0.0148 * sc, 0.0094 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0105 * ptScale, seedTag, 0.05, true
    );

    // 2. BEZ TINE: rises forward-outward above the brow tine
    const bezPts: Vec3[] = [
      p1,
      [p1[0] + side * 0.072 * asymW, p1[1] + 0.088 * asymH, p1[2] + 0.095],
      [p1[0] + side * 0.094 * asymW, p1[1] + 0.240 * asymH, p1[2] + 0.145],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(bezPts),
      [0.0140 * sc, 0.0088 * sc, 0.0018 * sc],
      [0.0140 * sc, 0.0088 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 3. TREZ TINE: graceful inward-forward sweep from mid-beam
    const trezPts: Vec3[] = [
      p2,
      [p2[0] + side * 0.014, p2[1] + 0.126 * asymH, p2[2] + 0.115],
      [p2[0] - side * 0.062, p2[1] + 0.272 * asymH, p2[2] + 0.165],
    ];
    addSmoothOrganicSplineTube(
      b, rng, xfArr(trezPts),
      [0.0145 * sc, 0.0090 * sc, 0.0018 * sc],
      [0.0145 * sc, 0.0090 * sc, 0.0018 * sc],
      1, 1.0, 1.0, antlerColor, stepA, 0.0102 * ptScale, seedTag, 0.05, true
    );

    // 4-6. SWEEPING 3-POINT OPEN ROYAL CROWN CUP
    const crownSpecs: [Vec3, Vec3][] = [
      [[p4[0] - side * 0.076, p4[1] + 0.120 * asymH, p4[2] + 0.075], [p4[0] - side * 0.156, p4[1] + 0.242 * asymH, p4[2] + 0.104]],
      [[p4[0] + side * 0.016, p4[1] + 0.146 * asymH, p4[2] + 0.012], [p4[0] - side * 0.026, p4[1] + 0.292 * asymH, p4[2] + 0.036]],
      [[p4[0] + side * 0.066, p4[1] + 0.114 * asymH, p4[2] - 0.072], [p4[0] + side * 0.045, p4[1] + 0.230 * asymH, p4[2] - 0.120]],
    ];
    for (const [mid, tip] of crownSpecs) {
      addSmoothOrganicSplineTube(
        b, rng, xfArr([p4, mid, tip]),
        [0.0135 * sc, 0.0086 * sc, 0.0016 * sc],
        [0.0135 * sc, 0.0086 * sc, 0.0016 * sc],
        1, 1.0, 1.0, antlerColor, stepA, 0.0100 * ptScale, seedTag, 0.04, true
      );
    }
  }
}

// -----------------------------------------------------------------------------
// 2. NATURE-CALIBRATED ARCHETYPE ANATOMY PROFILES (STAG / HIND / SPRING FAWN!)
//    Each archetype has true biological body-depth, leg-length, neck-curve, skull & ear geometry!
// -----------------------------------------------------------------------------
export type DeerArchetype = 'stag' | 'hind' | 'fawn';

interface ArchetypeSpec {
  sc: number;
  wMul: number;
  bodyZScale: number;
  // Torso vertical anatomy (true depth vs leg-length ratio!)
  withersY: number;
  ribsY: number;
  ribsRA: number;
  ribsRB: number;
  chestY: number;
  chestRx: number;
  chestRy: number;
  chestRz: number;
  bellyYFront: number;
  bellyYBack: number;
  bellyRA: number;
  bellyRB: number;
  croupY: number;
  croupRx: number;
  croupRy: number;
  buttX: number;
  buttY: number;
  buttRx: number;
  buttRy: number;
  // Neck pillar
  neckBaseY: number;
  neckBaseZOff: number;
  rNeckBase: number;
  rNeckMid: number;
  rNeckTop: number;
  // Head & facial structure
  headLen: number;
  headPitchAlert: number;
  cranRx: number;
  cranRy: number;
  cranRz: number;
  jawRx: number;
  jawRy: number;
  jawY: number;
  muzMidR: number;
  muzTipR: number;
  muzXSq: number;
  browX: number;
  browY: number;
  eyeR: number;
  eyeY: number;
  eyeZFrac: number;
  // Broad cupped tulip ears
  earLen: number;
  earMaxW: number;
  earRootX: number;
  earRootY: number;
  earDirY: number;
  // Legs & hooves
  fShldX: number;
  fFootX: number;
  bHipX: number;
  bFootX: number;
  shldRA: number;
  shldRB: number;
  fArmRB: number;
  fCannRA: number;
  fCannRB: number;
  haunchRA: number;
  haunchRB: number;
  gaskRB: number;
  bCannRA: number;
  bCannRB: number;
  hoofScale: number;
  bellyMinY: number;
}

function getArchetypeSpec(archetype: DeerArchetype): ArchetypeSpec {
  if (archetype === 'stag') {
    return {
      sc: 1.00,
      wMul: 1.00,
      bodyZScale: 1.00,
      // Heroic athletic Royal Stag: ~40% torso depth, ~58% free leg length (10964_2, 10965_2, 10973_2!)
      withersY: 1.068,
      ribsY: 1.024, ribsRA: 0.214, ribsRB: 0.198,
      chestY: 0.925, chestRx: 0.192, chestRy: 0.212, chestRz: 0.242,
      bellyYFront: 0.915, bellyYBack: 0.975, bellyRA: 0.192, bellyRB: 0.162,
      croupY: 1.030, croupRx: 0.178, croupRy: 0.188,
      buttX: 0.064, buttY: 0.950, buttRx: 0.132, buttRy: 0.184,
      neckBaseY: 0.985, neckBaseZOff: 0.04,
      rNeckBase: 0.192, rNeckMid: 0.142, rNeckTop: 0.090,
      // COMPACT noble stag head (0.295 m vs v5's 0.345 m — fixes elongated snout completely!)
      headLen: 0.295,
      headPitchAlert: 0.15,
      cranRx: 0.092, cranRy: 0.074, cranRz: 0.096,
      jawRx: 0.075, jawRy: 0.064, jawY: -0.046,
      muzMidR: 0.046, muzTipR: 0.0325, muzXSq: 0.95,
      browX: 0.062, browY: 0.035,
      eyeR: 0.0215, eyeY: 0.018, eyeZFrac: 0.28,
      // Broad cupped stag tulip ears (width = 62% of length!)
      earLen: 0.175, earMaxW: 0.108, earRootX: 0.066, earRootY: 0.044, earDirY: 0.44,
      // Strong athletic dark-chocolate stag legs
      fShldX: 0.146, fFootX: 0.118, bHipX: 0.150, bFootX: 0.122,
      shldRA: 0.108, shldRB: 0.058, fArmRB: 0.0265, fCannRA: 0.0215, fCannRB: 0.0175,
      haunchRA: 0.142, haunchRB: 0.094, gaskRB: 0.030, bCannRA: 0.0255, bCannRB: 0.0185,
      hoofScale: 1.00,
      bellyMinY: 0.68,
    };
  }
  if (archetype === 'hind') {
    return {
      sc: 0.90,
      wMul: 0.74,
      bodyZScale: 0.98,
      // Sleek graceful Red Deer Hind (10969, 10971, 10968_2): ~32% torso depth, ~64% long slender legs!
      withersY: 1.068,
      ribsY: 1.046, ribsRA: 0.176, ribsRB: 0.164,
      chestY: 0.965, chestRx: 0.142, chestRy: 0.166, chestRz: 0.220,
      bellyYFront: 0.968, bellyYBack: 1.015, bellyRA: 0.158, bellyRB: 0.136,
      croupY: 1.046, croupRx: 0.136, croupRy: 0.160,
      buttX: 0.044, buttY: 0.972, buttRx: 0.100, buttRy: 0.156,
      // Long slender graceful swan-like S-neck flowing seamlessly from withers & brisket!
      neckBaseY: 1.010, neckBaseZOff: 0.05,
      rNeckBase: 0.122, rNeckMid: 0.076, rNeckTop: 0.056,
      // Refined triangular doe skull (10968_2, 10969!)
      headLen: 0.285,
      headPitchAlert: 0.17,
      cranRx: 0.070, cranRy: 0.066, cranRz: 0.088,
      jawRx: 0.056, jawRy: 0.054, jawY: -0.040,
      muzMidR: 0.035, muzTipR: 0.025, muzXSq: 1.02,
      browX: 0.048, browY: 0.030,
      eyeR: 0.0225, eyeY: 0.016, eyeZFrac: 0.27,
      // Large expressive broad cupped hind ears (10968_2, 10969!)
      earLen: 0.205, earMaxW: 0.118, earRootX: 0.052, earRootY: 0.044, earDirY: 0.64,
      // Long super-slender athletic doe legs
      fShldX: 0.112, fFootX: 0.094, bHipX: 0.118, bFootX: 0.098,
      shldRA: 0.082, shldRB: 0.045, fArmRB: 0.022, fCannRA: 0.0178, fCannRB: 0.0145,
      haunchRA: 0.112, haunchRB: 0.074, gaskRB: 0.025, bCannRA: 0.0210, bCannRB: 0.0155,
      hoofScale: 0.88,
      bellyMinY: 0.74,
    };
  }
  // Spotted Spring Fawn (10970 + real standing calf proportions):
  // Compact slim short back (~28% depth) on LONG spindly stilt legs (~68% free leg H), short baby skull & big ears!
  return {
    sc: 0.62,
    wMul: 0.68,
    bodyZScale: 0.84,
    withersY: 1.062,
    ribsY: 1.048, ribsRA: 0.154, ribsRB: 0.144,
    chestY: 0.985, chestRx: 0.124, chestRy: 0.145, chestRz: 0.185,
    bellyYFront: 0.992, bellyYBack: 1.028, bellyRA: 0.138, bellyRB: 0.118,
    croupY: 1.046, croupRx: 0.120, croupRy: 0.140,
    buttX: 0.038, buttY: 0.985, buttRx: 0.088, buttRy: 0.136,
    // Slender upright delicate calf neck flowing cleanly from chest & shoulders
    neckBaseY: 1.015, neckBaseZOff: 0.04,
    rNeckBase: 0.104, rNeckMid: 0.066, rNeckTop: 0.052,
    // Short baby-proportioned fawn skull with domed forehead & cute short snout (10970!)
    headLen: 0.228,
    headPitchAlert: 0.18,
    cranRx: 0.070, cranRy: 0.070, cranRz: 0.084,
    jawRx: 0.054, jawRy: 0.050, jawY: -0.036,
    muzMidR: 0.034, muzTipR: 0.0235, muzXSq: 0.98,
    browX: 0.046, browY: 0.028,
    eyeR: 0.0250, eyeY: 0.016, eyeZFrac: 0.29,
    // Adorably oversized broad cupped fawn tulip ears (10970!)
    earLen: 0.215, earMaxW: 0.122, earRootX: 0.050, earRootY: 0.046, earDirY: 0.62,
    // Long delicate spindly stilt calf legs!
    fShldX: 0.102, fFootX: 0.088, bHipX: 0.106, bFootX: 0.092,
    shldRA: 0.072, shldRB: 0.040, fArmRB: 0.020, fCannRA: 0.0165, fCannRB: 0.0135,
    haunchRA: 0.098, haunchRB: 0.066, gaskRB: 0.023, bCannRA: 0.0195, bCannRB: 0.0145,
    hoofScale: 0.84,
    bellyMinY: 0.78,
  };
}

function getPollPos(archetype: DeerArchetype, grazingPose: boolean): Vec3 {
  if (grazingPose) return [0.0, 0.28, 1.08]; // Deep natural meadow-grass grazing reach (10969, 10971!)
  if (archetype === 'stag') return [0.0, 1.54, 0.74];
  if (archetype === 'hind') return [0.0, 1.56, 0.78]; // High graceful slender swan-like Hind neck!
  return [0.0, 1.48, 0.67]; // Tall delicate baby Fawn neck!
}

function getNeckMid(archetype: DeerArchetype, grazingPose: boolean): Vec3 {
  if (grazingPose) return [0.0, 0.66, 0.76];
  if (archetype === 'stag') return [0.0, 1.24, 0.59];
  if (archetype === 'hind') return [0.0, 1.26, 0.61];
  return [0.0, 1.22, 0.53];
}

export function appendRedDeer(
  b: PointCloudBuilder,
  seed: number,
  archetype: DeerArchetype,
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const isStag = archetype === 'stag';
  const isFawn = archetype === 'fawn';
  const sp = getArchetypeSpec(archetype);
  const rng = createRng(seed ^ (isStag ? 0x51a7c2e3 : (isFawn ? 0x72f9a31b : 0x3e84b9d1)));

  const sc = sp.sc;
  const wMul = sp.wMul;
  const bodyZScale = sp.bodyZScale;
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);

  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // =========================================================================
  // ANATOMICAL SKELETON LANDMARKS (CALIBRATED 1:1 TO 10964_2..10973_2.jpg!)
  // =========================================================================
  const pollPos: Vec3 = getPollPos(archetype, grazingPose);
  const neckMid: Vec3 = getNeckMid(archetype, grazingPose);
  const headPitch = grazingPose ? 1.32 : sp.headPitchAlert;
  const chp = Math.cos(headPitch), shp = Math.sin(headPitch);

  const headToLocal = (hx: number, hy: number, hz: number): Vec3 => [
    pollPos[0] + hx,
    pollPos[1] + hy * chp - hz * shp,
    pollPos[2] + hy * shp + hz * chp,
  ];
  const localToHead = (lx: number, ly: number, lz: number): Vec3 => {
    const dy = ly - pollPos[1], dz = lz - pollPos[2];
    return [lx - pollPos[0], dy * chp + dz * shp, -dy * shp + dz * chp];
  };
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp,
  ];

  // Compact sculpted cervid skull landmarks
  const hLen = sp.headLen;
  const pCranium = headToLocal(0.0,  0.015, 0.008);
  const pJaw     = headToLocal(0.0, sp.jawY, 0.032);
  const pBridge  = headToLocal(0.0, -0.002, hLen * 0.48);
  const pNose    = headToLocal(0.0, -0.012, hLen * 0.88);
  const pLipLow  = headToLocal(0.0, -0.030, hLen * 0.82); // Sculpted fleshy lower jaw & chin!
  const pBrowL   = headToLocal(-sp.browX, sp.browY, hLen * 0.25);
  const pCheekL  = headToLocal(-(sp.cranRx * 0.78), -0.006, hLen * 0.26); // Zygomatic cheekbone arch below eye!
  const pPedL    = headToLocal(-0.044, 0.064, -0.012);

  const bzOff = -0.43 * bodyZScale;
  const fzOff =  0.34 * bodyZScale;
  const fShldX = sp.fShldX, fFootX = sp.fFootX;
  const bHipX  = sp.bHipX,  bFootX = sp.bFootX;
  const fKneeX = mix(fShldX, fFootX, 0.50);
  const bHockX = mix(bHipX, bFootX, 0.56);
  // Natural wider stance stride (especially grazing Hind who splays front legs slightly to reach grass!)
  const fStrideMag = grazingPose ? 0.085 : 0.042;
  const bStrideMag = grazingPose ? 0.055 : 0.042;

  // Exact Lipschitz-safe region AABB bounds (skips distant SDF regions with zero error -> fast build!)
  const boxDist = (
    px: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const qx = px < x0 ? x0 - px : (px > x1 ? px - x1 : 0.0);
    const qy = py < y0 ? y0 - py : (py > y1 ? py - y1 : 0.0);
    const qz = pz < z0 ? z0 - pz : (pz > z1 ? pz - z1 : 0.0);
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };

  const neckX1 = Math.max(sp.rNeckBase, isStag ? 0.165 : 0.115) + 0.03;
  const neckY0 = Math.min(sp.neckBaseY - sp.rNeckBase, isStag ? 0.67 : 0.85, neckMid[1] - sp.rNeckMid, pollPos[1] - 0.025 - sp.rNeckTop) - 0.03;
  const neckY1 = Math.max(sp.neckBaseY + sp.rNeckBase, neckMid[1] + 0.15 + 0.08, pollPos[1] - 0.025 + sp.rNeckTop) + 0.03;
  const neckZ0 = Math.min(fzOff + sp.neckBaseZOff - sp.rNeckBase, neckMid[2] - sp.rNeckMid, pollPos[2] - 0.022 - sp.rNeckTop) - 0.03;
  const neckZ1 = Math.max(fzOff + 0.17 + 0.16, neckMid[2] + 0.11 + 0.085, pollPos[2] - 0.022 + sp.rNeckTop) + 0.03;

  const headX1 = Math.max(sp.cranRx, sp.browX + 0.025, Math.abs(pPedL[0]) + 0.028) + 0.03;
  const headY0 = Math.min(pCranium[1] - sp.cranRy, pJaw[1] - sp.jawRy, pBridge[1] - sp.muzMidR, pNose[1] - sp.muzTipR, pLipLow[1] - 0.028) - 0.03;
  const headY1 = Math.max(pCranium[1] + sp.cranRy, pBrowL[1] + 0.020, pPedL[1] + 0.030, pNose[1] + sp.muzTipR) + 0.03;
  const headZ0 = Math.min(pCranium[2] - sp.cranRz, pJaw[2] - 0.084, pPedL[2] - 0.026, pNose[2] - sp.muzTipR) - 0.03;
  const headZ1 = Math.max(pCranium[2] + sp.cranRz, pBridge[2] + sp.muzMidR, pNose[2] + sp.muzTipR + 0.01) + 0.03;

  const bodyX1 = Math.max(sp.ribsRA, sp.chestRx, sp.croupRx, sp.buttX + sp.buttRx) + 0.03;
  const bodyY0 = Math.min(sp.chestY - sp.chestRy, sp.bellyYFront - sp.bellyRA, sp.buttY - sp.buttRy) - 0.03;
  const bodyY1 = Math.max(sp.withersY + sp.ribsRA, sp.ribsY + sp.ribsRA, sp.croupY + sp.croupRy) + 0.03;
  const bodyZ0 = bzOff - 0.285;
  const bodyZ1 = fzOff + 0.30;

  const frontX1 = fShldX * 0.96 + sp.shldRA + 0.03;
  const frontY0 = 0.02;
  const frontY1 = 1.00 + sp.shldRA + 0.03;
  const frontZ0 = fzOff - 0.12 - fStrideMag;
  const frontZ1 = fzOff + 0.14 + fStrideMag;

  const backX1 = bHipX * 0.94 + sp.haunchRA + 0.03;
  const backY0 = 0.02;
  const backY1 = 1.02 + sp.haunchRA + 0.03;
  const backZ0 = bzOff - 0.27 - bStrideMag;
  const backZ1 = bzOff + 0.24 + bStrideMag;

  const evalDeerSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, bodyX1, bodyY0, bodyY1, bodyZ0, bodyZ1);
    const lbNeck  = boxDist(ax, py, pz, 0.0, neckX1, neckY0, neckY1, neckZ0, neckZ1);
    const lbHead  = boxDist(ax, py, pz, 0.0, headX1, headY0, headY1, headZ0, headZ1);
    const lbFront = boxDist(ax, py, pz, 0.0, frontX1, frontY0, frontY1, frontZ0, frontZ1);
    const lbBack  = boxDist(ax, py, pz, 0.0, backX1, backY0, backY1, backZ0, backZ1);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. ARCHETYPE-CALIBRATED TORSO (Heroic Stag / Trim Sleek Hind / Slim Short-Backed Fawn — smooth fusiform dorsal line!)
    if (lbBody <= lbMin + 0.22) {
      const dWithers = sdEllipsoid(px, py, pz, 0.0, sp.withersY, fzOff - 0.02, sp.chestRx * 0.94, sp.ribsRA * 0.96, 0.235 * bodyZScale);
      const ribXSq   = isStag ? 1.15 : 1.18;
      const dRibs    = sdTaperedCapsule(px, py, pz, 0.0, sp.ribsY, fzOff, 0.0, sp.ribsY, bzOff + 0.04, sp.ribsRA, sp.ribsRB, ribXSq);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, sp.chestY, fzOff + 0.03, sp.chestRx, sp.chestRy, sp.chestRz * bodyZScale);
      const dBelly   = sdTaperedCapsule(px, py, pz, 0.0, sp.bellyYFront, fzOff, 0.0, sp.bellyYBack, bzOff + 0.16, sp.bellyRA, sp.bellyRB, isStag ? 1.16 : 1.20);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, sp.croupY, bzOff - 0.02, sp.croupRx, sp.croupRy, 0.225 * bodyZScale);
      const dButtock = sdEllipsoid(ax, py, pz, sp.buttX, sp.buttY, bzOff - 0.06, sp.buttRx, sp.buttRy, 0.195 * bodyZScale);

      let dBody = smin(dWithers, dRibs, 0.11);
      dBody = smin(dBody, dChest, 0.10);
      dBody = smin(dBody, dBelly, 0.095);
      dBody = smin(dBody, dCroup, 0.105);
      dBody = smin(dBody, dButtock, 0.085);
      d = dBody;
    }

    // 2. ARCHETYPE-CALIBRATED NECK & CONTINUOUS SCULPTED SHAGGY STAG MANE!
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.12) {
      const neckXSq = isStag ? 1.18 : 1.24;
      const dNeckLo = sdTaperedCapsule(px, py, pz, 0.0, sp.neckBaseY, fzOff + sp.neckBaseZOff, neckMid[0], neckMid[1], neckMid[2], sp.rNeckBase, sp.rNeckMid, neckXSq);
      const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.024, pollPos[2] - 0.020, sp.rNeckMid, sp.rNeckTop, neckXSq);
      let dNeck = smin(dNeckLo, dNeckHi, 0.08);
      if (isStag) {
        // Thick shaggy rutting mane keel sculpted CONTINUOUSLY into the SDF with organic vertical fur locks!
        const dMane = sdTaperedCapsule(px, py, pz, 0.0, 0.84, fzOff + 0.16, neckMid[0], neckMid[1] + 0.15, neckMid[2] + 0.095, 0.150, 0.078, 1.22);
        dNeck = smin(dNeck, dMane, 0.075);
        // Sculpted continuous multi-scale shaggy fur ridges on front/side mane (zero detached beads!)
        if (pz > fzOff + 0.05 && py > 0.68 && py < 1.46 && dNeck < 0.035 && dNeck > -0.045) {
          const maneFade = smoothstepJS(fzOff + 0.05, fzOff + 0.24, pz)
                         * smoothstepJS(0.68, 0.82, py)
                         * (1.0 - smoothstepJS(1.32, 1.46, py));
          const shaggyRidges = (vnoise3(px * 26.0, py * 11.0, pz * 24.0) - 0.42) * 0.019
                             + (vnoise3(px * 48.0, py * 20.0, pz * 48.0) - 0.50) * 0.008;
          dNeck -= shaggyRidges * maneFade;
        }
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, isStag ? 0.105 : 0.085);
    }

    // 3. COMPACT SCULPTED NOBLE CERVID SKULL (broad brow + cheek arches + crisp masseter jaw + realistic tapered muzzle & chin!)
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], sp.cranRx, sp.cranRy, sp.cranRz);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], sp.jawRx, sp.jawRy, 0.082);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.005, pCranium[2] + 0.018, pBridge[0], pBridge[1], pBridge[2], sp.cranRx * 0.72, sp.muzMidR, 1.12);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], sp.muzMidR * 0.96, sp.muzTipR, sp.muzXSq);
      // Fleshy sculpted lower jaw & chin meeting cleanly below the upper lip (creates natural deer mouth profile!)
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.008, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], sp.jawRx * 0.74, sp.muzTipR * 0.76, 1.08);
      // Supraorbital brow shelves & zygomatic cheekbone arches (classic wide noble Red Deer face!)
      const dBrow  = sdEllipsoid(ax, py, pz, Math.abs(pBrowL[0]), pBrowL[1], pBrowL[2], 0.025, 0.016, 0.034);
      const dCheek = sdEllipsoid(ax, py, pz, Math.abs(pCheekL[0]), pCheekL[1], pCheekL[2], 0.024, 0.022, 0.036);

      let dHead = smin(dCran, dJaw, 0.038);
      dHead = smin(dHead, dMuz1, 0.034);
      dHead = smin(dHead, dMuz2, 0.028);
      dHead = smin(dHead, dJawLn, 0.026);
      dHead = smin(dHead, dBrow, 0.024);
      dHead = smin(dHead, dCheek, 0.024);
      if (isStag) {
        // Hairy frontal skull pedicles anchoring the antler coronet burrs seamlessly
        const dPed = sdEllipsoid(ax, py, pz, Math.abs(pPedL[0]), pPedL[1], pPedL[2], 0.026, 0.028, 0.026);
        dHead = smin(dHead, dPed, 0.020);
      }
      d = d > 1e8 ? dHead : smin(d, dHead, isStag ? 0.050 : 0.038);
    }

    // 4. LONG SLENDER ATHLETIC FRONT LEGS (distinct Stag / slender Hind / spindly Fawn!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.09) {
      const fStride = px < 0 ? fStrideMag : -fStrideMag;
      const dShld  = sdTaperedCapsule(ax, py, pz, fShldX * 0.90, 0.99, fzOff, fShldX * 0.96, 0.69, fzOff + 0.025 + fStride * 0.25, sp.shldRA, sp.shldRB, 1.24);
      const dFArm  = sdTaperedCapsule(ax, py, pz, fShldX * 0.96, 0.69, fzOff + 0.025 + fStride * 0.25, fKneeX, 0.44, fzOff + 0.04 + fStride * 0.65, sp.shldRB * 0.96, sp.fArmRB, 1.15);
      const dFKnee = sdEllipsoid(ax, py, pz, fKneeX, 0.44, fzOff + 0.044 + fStride * 0.65, sp.fArmRB * 0.92, 0.030, sp.fArmRB * 1.04);
      const dFCann = sdTaperedCapsule(ax, py, pz, fKneeX, 0.44, fzOff + 0.04 + fStride * 0.65, fFootX, 0.135, fzOff + 0.032 + fStride * 0.86, sp.fCannRA, sp.fCannRB, 1.15);
      const dFFet  = sdEllipsoid(ax, py, pz, fFootX, 0.135, fzOff + 0.028 + fStride * 0.86, sp.fCannRB * 1.08, 0.021, sp.fCannRB * 1.22);
      const dFPast = sdTaperedCapsule(ax, py, pz, fFootX, 0.135, fzOff + 0.032 + fStride * 0.86, fFootX, 0.046, fzOff + 0.068 + fStride, sp.fCannRB * 1.05, sp.fCannRB * 1.12, 1.08);
      let dFront = smin(dShld, dFArm, 0.038);
      dFront = smin(dFront, dFKnee, 0.015);
      dFront = smin(dFront, dFCann, 0.020);
      dFront = smin(dFront, dFFet, 0.013);
      dFront = smin(dFront, dFPast, 0.015);
      d = d > 1e8 ? dFront : smin(d, dFront, isStag ? 0.078 : 0.064);
    }

    // 5. ATHLETIC HINDQUARTERS & HIND LEGS (muscular thigh -> clean stifle -> crisp calcaneal hock -> slender cannon!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.10) {
      const bStride = px < 0 ? -bStrideMag : bStrideMag;
      const dHaunch = sdTaperedCapsule(ax, py, pz, bHipX * 0.86, 1.01, bzOff, bHipX * 0.94, 0.74, bzOff - 0.015 + bStride * 0.20, sp.haunchRA, sp.haunchRB, 1.22);
      const dStifle = sdEllipsoid(ax, py, pz, bHipX * 0.82, 0.80, bzOff + 0.095, sp.haunchRB * 0.88, 0.102, 0.118);
      const dGaskin = sdTaperedCapsule(ax, py, pz, bHipX * 0.94, 0.74, bzOff - 0.015 + bStride * 0.20, bHockX, 0.465, bzOff - 0.165 + bStride * 0.55, sp.haunchRB * 0.84, sp.gaskRB, 1.24);
      const dBHock  = sdEllipsoid(ax, py, pz, bHockX, 0.47, bzOff - 0.175 + bStride * 0.55, sp.gaskRB * 0.78, 0.034, sp.gaskRB * 1.15);
      const dBCann  = sdTaperedCapsule(ax, py, pz, bHockX, 0.465, bzOff - 0.165 + bStride * 0.55, bFootX, 0.135, bzOff - 0.082 + bStride * 0.86, sp.bCannRA, sp.bCannRB, 1.16);
      const dBFet   = sdEllipsoid(ax, py, pz, bFootX, 0.135, bzOff - 0.088 + bStride * 0.86, sp.bCannRB * 1.08, 0.021, sp.bCannRB * 1.22);
      const dBPast  = sdTaperedCapsule(ax, py, pz, bFootX, 0.135, bzOff - 0.082 + bStride * 0.86, bFootX, 0.046, bzOff - 0.044 + bStride, sp.bCannRB * 1.05, sp.bCannRB * 1.12, 1.08);
      let dBack = smin(dHaunch, dStifle, 0.058);
      dBack = smin(dBack, dGaskin, 0.048);
      dBack = smin(dBack, dBHock, 0.016);
      dBack = smin(dBack, dBCann, 0.022);
      dBack = smin(dBack, dBFet, 0.013);
      dBack = smin(dBack, dBPast, 0.015);
      d = d > 1e8 ? dBack : smin(d, dBack, isStag ? 0.086 : 0.072);
    }

    return d;
  };

  // True Unnormalized 4-Tap Tetrahedron Gradient (exact Newton step length on squashed ellipsoids!)
  const evalDeerGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0024;
    const f1 = evalDeerSDF(x + e, y - e, z - e);
    const f2 = evalDeerSDF(x - e, y - e, z + e);
    const f3 = evalDeerSDF(x - e, y + e, z - e);
    const f4 = evalDeerSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  // Classify skeletal partKind & smooth rigParam for shader animation
  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const inNeckOrHead = isHead || (z > fzOff + 0.09 && y > 0.80) || (grazingPose && z > fzOff + 0.16);
    if (inNeckOrHead) {
      if (isHead) return [1, 1.0];
      const neckDist = Math.hypot(y - sp.neckBaseY, z - (fzOff + sp.neckBaseZOff));
      return [1, clamp(smoothstepJS(0.05, 0.56, neckDist) * 0.88, 0.0, 0.88)];
    }
    if (y < 0.86 && z > 0.05) {
      return [x < 0 ? 2 : 3, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    if (y < 0.86 && z < -0.12) {
      return [x < 0 ? 4 : 5, clamp((0.88 - y) / 0.84, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL SURFACE-VOXEL EXTRACTOR (100% WATERTIGHT — ZERO HOLES!)
  // =========================================================================
  const xMin = -0.32, xMax = 0.32;
  const yMin =  0.04, yMax = grazingPose ? 1.32 : 1.72;
  const zMin = bzOff - 0.36, zMax = grazingPose ? 1.44 : 1.24;
  const B = 0.064;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 5 : 4; // 12.8 mm solo / 16.0 mm herd
  const subLeg  = isSolo ? 7 : 5; //  9.1 mm solo / 12.8 mm herd
  const subHead = isSolo ? 8 : 6; //  8.0 mm solo / 10.7 mm herd

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B;
    const cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B;
      const cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B;
        const cz = z0 + B * 0.5;

        const dBlock = evalDeerSDF(cx, cy0, cz);
        // Warm recessed inner backup shell (prevents any grazing-angle sky-bleed with zero dark smudges!)
        if (dBlock < -0.032 && dBlock > -0.076 && cy0 > 0.66) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = isStag && cz > fzOff + 0.08 ? COL_MANE_DARK : (cz < bzOff - 0.10 ? COL_RUMP_CREAM : (isFawn ? COL_COAT_FAWN : COL_COAT_RUSSET));
          const shaded = scaleCol(inCol, 0.52);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.040 * sc, rp, seedTag, 0.20);
        }

        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.20 && cy0 > (grazingPose ? 0.01 : 1.14));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.78);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;

              const d0 = evalDeerSDF(vx, vy, vz);
              if (Math.abs(d0) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalDeerSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalDeerGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx;
                y -= step * gy;
                z -= step * gz;
                dVal = evalDeerSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.044) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const n = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const isHeadRegion = (hCoord[2] > -0.092 && Math.hypot(hCoord[0], hCoord[1]) < 0.155 && y > (grazingPose ? 0.02 : 1.16));
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 2-tap analytical SDF crease ambient occlusion (natural musculature & orbit depth)
              const ao1 = clamp(evalDeerSDF(x + n[0] * 0.040, y + n[1] * 0.040, z + n[2] * 0.040) / 0.040, 0.0, 1.0);
              const ao2 = clamp(evalDeerSDF(x + n[0] * 0.100, y + n[1] * 0.100, z + n[2] * 0.100) / 0.100, 0.0, 1.0);
              const sdfAO = mix(0.44, 1.0, clamp(ao1 * 0.58 + ao2 * 0.42, 0.0, 1.0));

              // ===============================================================
              // PHOTOGRAPHIC ANISOTROPIC RED DEER PELAGE COLORING (10964_2..10973_2.jpg!)
              // ===============================================================
              const hairGrain = (fbm3(x * 26.0, y * 18.0, z * 9.5) - 0.5) * 0.36;
              const macroPatch = (fbm3(x * 4.2, y * 4.2, z * 4.2) - 0.5) * 0.24;
              const baseLow = isStag ? COL_COAT_RUSSET : (isFawn ? COL_COAT_FAWN : COL_COAT_HIND);
              let col = mixCol(baseLow, COL_COAT_WARM, clamp((isStag ? 0.34 : 0.56) + hairGrain + macroPatch, 0.0, 1.0));
              let sub = 0.24;
              let glyph = hairGrain > 0.05 ? 12 : (hairGrain < -0.06 ? 3 : (macroPatch > 0.02 ? 13 : 11));

              // 1. Dorsal mahogany-chestnut spine ridge & withers depth
              const dorsalM = smoothstepJS(0.50, 0.94, n[1]) * (1.0 - smoothstepJS(bzOff - 0.16, bzOff - 0.28, z));
              col = mixCol(col, COL_COAT_DEEP, dorsalM * (isStag ? 0.62 : 0.42));

              // 2. Dark chocolate-black lower legs on Stag / warm taupe on Hind / sandy-taupe on Fawn
              const legFadeTop = isStag ? 0.72 : (isFawn ? 0.80 : 0.76);
              if (y < legFadeTop) {
                const legDarkAmt = smoothstepJS(legFadeTop, 0.36, y);
                const legCol = isStag ? COL_LEG_STAG : (isFawn ? COL_LEG_FAWN : COL_LEG_HIND);
                col = mixCol(col, legCol, legDarkAmt * (isStag ? 0.94 : 0.82));
                if (legDarkAmt > 0.45 && isStag) sub = 0.44;
              }

              // 3. Guarded underbelly shading (strictly y > sp.bellyMinY -> zero knee/fetlock cream bleed!)
              if (y > sp.bellyMinY && y < sp.bellyYBack - 0.04 && n[1] < -0.22 && z > bzOff + 0.02 && z < fzOff + 0.18) {
                const bAmt = smoothstepJS(-0.22, -0.76, n[1]);
                col = mixCol(col, isStag ? COL_BELLY_DARK : COL_BELLY_CREAM, bAmt * 0.90);
                sub = isStag ? 0.42 : 0.62;
              }

              // 4. CONTINUOUS SCULPTED SHAGGY DARK SMOKY-BROWN STAG MANE (ZERO SPECKLED BEADS!)
              if (isStag && z > fzOff - 0.08 && !isHeadRegion) {
                const neckZone = smoothstepJS(fzOff - 0.08, fzOff + 0.17, z) * smoothstepJS(0.62, 0.82, y);
                const maneFront = smoothstepJS(0.45, -0.35, n[1]) * 0.42 + 0.58;
                // Coarse continuous downward-combed shaggy hair streaks (warm dark-umber -> soft frosted brown!)
                const mStrand = clamp(0.48 + (fbm3(x * 24.0, y * 9.5, z * 22.0) - 0.5) * 0.78, 0.0, 1.0);
                let maneCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, clamp(mStrand * 1.05, 0.0, 1.0));
                maneCol = mixCol(maneCol, COL_MANE_TIP, smoothstepJS(0.56, 0.94, mStrand) * 0.65);
                col = mixCol(col, maneCol, clamp(neckZone * maneFront * 0.96, 0.0, 0.96));
                if (neckZone > 0.38) {
                  sub = 0.42;
                  glyph = mStrand > 0.58 ? 7 : 3;
                }
              }

              // 5. AUTHENTIC HEART-SHAPED GOLDEN-CREAM RUMP MIRROR (10964_2, 10971, 10968_2!)
              if (z < bzOff - 0.03 && y > 0.70) {
                const rumpNoise = (fbm3(x * 14, y * 14, z * 14) - 0.5) * 0.018;
                const rearFacing = smoothstepJS(-0.20, -0.60, n[2]);
                const rumpBot = isStag ? 0.72 : (isFawn ? 0.82 : 0.78);
                const rumpTop = isStag ? 1.15 : 1.14;
                const yT = clamp((y - rumpBot) / (rumpTop - rumpBot), 0.0, 1.0);
                const shieldHalfW = (0.044 + Math.sin(safePow(yT, 0.78) * Math.PI) * 0.105) * wMul;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.82, shieldHalfW * 1.12, absX))
                               * smoothstepJS(rumpBot, rumpBot + 0.08, y)
                               * (1.0 - smoothstepJS(rumpTop - 0.05, rumpTop + 0.02, y))
                               * rearFacing;
                const latEdge = smoothstepJS(shieldHalfW * 0.92, shieldHalfW * 1.16, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.26, shieldHalfW * 1.62, absX))
                              * smoothstepJS(rumpBot - 0.02, rumpBot + 0.08, y)
                              * (1.0 - smoothstepJS(rumpTop - 0.14, rumpTop - 0.04, y))
                              * smoothstepJS(-0.08, -0.46, n[2]);
                if (latEdge > 0.08) col = mixCol(col, COL_RUMP_EDGE, latEdge * 0.78);
                if (inShield > 0.08) {
                  col = mixCol(col, COL_RUMP_CREAM, inShield * 0.94);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. SPRING SPOTTED FAWN COAT (BOLD DARK DORSAL STRIPE + VIVID IVORY SPOT ROWS — 10970.jpg!)
              if (isFawn && z > bzOff - 0.12 && z < fzOff + 0.14 && y > 0.86) {
                const spineM = smoothstepJS(0.76, 0.92, n[1]) * (1.0 - smoothstepJS(0.026, 0.052, Math.abs(x)));
                if (spineM > 0.15) {
                  col = mixCol(col, COL_FAWN_STRIPE, spineM * 0.92);
                } else {
                  const dyC = y - 1.02;
                  const theta = Math.atan2(Math.abs(x), Math.max(0.02, dyC));
                  if (theta > 0.18 && theta < 1.38) {
                    const sZ = (z - (bzOff - 0.12)) / ((fzOff + 0.14) - (bzOff - 0.12));
                    const rowV = (theta - 0.18) * 3.80; // ~4-5 rich longitudinal spot rows down the flanks!
                    const rIdx = Math.floor(rowV);
                    const rowU = sZ * 10.2 + (rIdx & 1) * 0.48;
                    const cU = Math.floor(rowU);
                    const fU = rowU - cU;
                    const fV = rowV - rIdx;
                    const jU = (hash3(cU, rIdx, 17) - 0.5) * 0.24;
                    const jV = (hash3(cU, rIdx, 53) - 0.5) * 0.20;
                    const dSp = Math.hypot((fU - 0.5 + jU) * 1.38, (fV - 0.5 + jV) * 1.48);
                    const spFade = smoothstepJS(0.18, 0.30, theta) * (1.0 - smoothstepJS(1.16, 1.36, theta))
                                 * smoothstepJS(0.03, 0.12, sZ) * (1.0 - smoothstepJS(0.88, 0.98, sZ));
                    const spM = (1.0 - smoothstepJS(0.24, 0.46, dSp)) * spFade;
                    if (spM > 0.14) {
                      col = mixCol(col, COL_FAWN_SPOT, spM * 0.96);
                      sub = 0.68;
                      glyph = 10;
                    }
                  }
                }
              }

              // 7. PHOTOREALISTIC COMPACT CERVID HEAD, NATURAL TAUPE MUZZLE, COMPACT T-NOSE & LIP/CHIN (10964_2, 10973_2, 10970!)
              if (isHeadRegion) {
                const uH = clamp((hCoord[2] + 0.082) / (hLen + 0.082), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                // Rich dark forehead/crown fading smoothly to warm brownish-taupe cheeks & muzzle (NO pale mask!)
                const faceBase = isStag ? COL_FACE_DARK : (isFawn ? COL_COAT_FAWN : COL_COAT_HIND);
                col = mixCol(faceBase, COL_FACE_BRIDGE, clamp(smoothstepJS(0.24, 0.72, uH) * 0.74 + hairGrain * 0.35, 0.0, 1.0));
                if (isFawn && uH < 0.46 && hy > 0.018) {
                  // Iconic dark charcoal fawn forehead cap (10970.jpg!)
                  const capM = smoothstepJS(0.018, 0.044, hy) * (1.0 - smoothstepJS(0.32, 0.48, uH));
                  col = mixCol(col, COL_FAWN_STRIPE, capM * 0.92);
                }

                // Subtle darker dorsal nasal bridge stripe
                if (hy > 0.005 && absHx < 0.028 && uH > 0.22 && uH < 0.86) {
                  col = mixCol(col, COL_COAT_DEEP, (1.0 - smoothstepJS(0.010, 0.028, absHx)) * 0.44);
                }

                // Natural warm grey-taupe upper muzzle fur around the nose pad (subtle, NOT bright white!)
                if (uH > 0.74) {
                  const muzTone = smoothstepJS(0.74, 0.90, uH) * (1.0 - smoothstepJS(0.012, 0.032, hy));
                  col = mixCol(col, COL_MUZZLE_TAUPE, muzTone * 0.65);
                }

                // Subtle warm buff eyelid rim around orbital sockets
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * sp.eyeZFrac) * 1.0, (hy - sp.eyeY) * 1.25);
                if (absHx > sp.cranRx * 0.46 && dEyeOrb < 0.036) {
                  const rimM = smoothstepJS(0.016, 0.024, dEyeOrb) * (1.0 - smoothstepJS(0.026, 0.036, dEyeOrb));
                  col = mixCol(col, COL_EYELID_BUFF, rimM * 0.56);
                }

                // Dark preorbital lacrimal tear-gland slit forward-downward of inner eye corner
                const dTear = Math.hypot((hCoord[2] - hLen * (sp.eyeZFrac + 0.13)) * 0.95, (hy - (sp.eyeY - 0.014)) * 2.4);
                if (absHx > sp.cranRx * 0.40 && dTear < 0.013) {
                  col = mixCol(col, COL_HOOF_BLACK, (1.0 - dTear / 0.013) * 0.74);
                }

                // SCULPTED COMPACT T/ANCHOR WET BLACK RHINARIUM & FLARED NOSTRIL ZONE (only at very nose tip!)
                const noseFront = smoothstepJS(0.922, 0.960, uH);
                const noseUpper = smoothstepJS(-0.020, -0.011, hy) * (1.0 - smoothstepJS(0.003, 0.012, hy));
                const noseW = (hy > -0.014 ? sp.muzTipR * 0.80 : sp.muzTipR * 0.42);
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.75, noseW * 1.15, absHx));
                if (noseMask > 0.28) {
                  col = mixCol(col, COL_HOOF_BLACK, clamp(noseMask * 1.15, 0.0, 1.0));
                  sub = 0.96;
                  glyph = 0;
                } else {
                  // Subtle dark horizontal mouth-cleft seam separating upper lip & compact lower chin!
                  const mouthSeam = smoothstepJS(0.76, 0.84, uH) * (1.0 - smoothstepJS(0.94, 0.98, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.009, Math.abs(hy - (-0.025))));
                  if (mouthSeam > 0.20) {
                    col = mixCol(col, COL_MANE_ROOT, mouthSeam * 0.72);
                  }
                  if (uH > 0.78 && hy < -0.024) {
                    // Compact natural pale-cream chin pad strictly underneath lower lip + dark lateral lip corner!
                    const chinM = smoothstepJS(0.81, 0.91, uH) * (1.0 - smoothstepJS(sp.muzTipR * 0.48, sp.muzTipR * 0.85, absHx));
                    const latLipDark = smoothstepJS(0.79, 0.87, uH) * (1.0 - smoothstepJS(0.92, 0.97, uH))
                                     * smoothstepJS(sp.muzTipR * 0.44, sp.muzTipR * 0.68, absHx)
                                     * (1.0 - smoothstepJS(sp.muzTipR * 0.82, sp.muzTipR * 1.15, absHx))
                                     * smoothstepJS(-0.038, -0.025, hy);
                    if (chinM > 0.14) {
                      col = mixCol(col, COL_MUZZLE_CHIN, chinM * 0.84);
                      sub = 0.62;
                      glyph = 10;
                    }
                    if (latLipDark > 0.14) {
                      col = mixCol(col, COL_MANE_ROOT, latLipDark * 0.80);
                      sub = 0.44;
                    }
                  }
                }
              }

              // Apply analytical SDF crease AO cleanly to fur albedo
              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              // Subtle continuous shaggy silhouette displacement on Stag lower mane/brisket (zero detached dots!)
              let sx = x, sy2 = y, sz = z;
              if (isStag && z > fzOff + 0.04 && !isHeadRegion && n[1] < 0.15 && y > 0.68 && y < 1.40) {
                const shag = fbm3(x * 22, y * 13, z * 22) * 0.015;
                sx += n[0] * shag;
                sy2 += (n[1] - 0.45) * shag;
                sz += n[2] * shag;
              }

              const [r, g, bl] = jitterCol(col, rng, 0.010);
              const [pxW, pyW, pzW] = xf(sx, sy2, sz);
              const [nxW, nyW, nzW] = xfn(n[0], n[1], n[2]);
              const ptSz = cell * (isHeadRegion ? 2.22 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // TIGHT CONTINUOUS SHAGGY BRISKET SILHOUETTE FRINGE (STAG ONLY — ZERO SPECKLES!)
  // Dark-blended dense vertical hair fringe strictly along the lower mane keel for authentic 10973_2/10968_2 silhouette!
  // =========================================================================
  if (isStag && !grazingPose) {
    const fringeCount = Math.round(280 * detailMul);
    const ptSc = (1.0 / Math.sqrt(Math.max(0.65, detailMul))) * sc;
    for (let il = 0; il < fringeCount; ++il) {
      const uNeck = rng();
      const ang = (rng() - 0.5) * Math.PI * 0.72; // Focused along front throat & brisket silhouette!
      const baseY = mix(0.75, 1.32, uNeck);
      const baseZ = mix(fzOff + 0.21, pollPos[2] - 0.08, uNeck) + Math.cos(ang) * mix(0.15, 0.085, uNeck);
      const baseX = Math.sin(ang) * mix(0.145, 0.080, uNeck);

      let rx = baseX, ry = baseY, rz = baseZ;
      for (let it = 0; it < 3; ++it) {
        const dv = evalDeerSDF(rx, ry, rz);
        const gr = evalDeerGradRaw(rx, ry, rz);
        const g2 = Math.max(gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2], 0.25);
        rx -= (dv / g2) * gr[0];
        ry -= (dv / g2) * gr[1];
        rz -= (dv / g2) * gr[2];
      }
      if (Math.abs(evalDeerSDF(rx, ry, rz)) > 0.014) continue;
      const rn = normalize3(...evalDeerGradRaw(rx, ry, rz));
      if (rn[1] > 0.10) continue;

      // Short, tightly attached continuous locks (2.2-3.8 cm) in rich dark-umber matching the mane (NO pale beads!)
      const lockLen = mix(0.036, 0.020, uNeck) * (0.75 + 0.45 * rng());
      const [pk, rp] = classifyRig(rx, ry, rz, false);
      const tipWarm = 0.25 + 0.40 * rng();
      for (let k = 0; k < 5; ++k) {
        const ft = k / 4;
        const lx = rx + rn[0] * lockLen * ft * 0.35;
        const ly = ry + (rn[1] * 0.25 - 0.88) * lockLen * (ft * 0.75 + ft * ft * 0.25);
        const lz = rz + (rn[2] * 0.45 + 0.12) * lockLen * ft;
        let lCol = mixCol(COL_MANE_ROOT, COL_MANE_DARK, clamp(0.35 + ft * 0.65, 0.0, 1.0));
        lCol = mixCol(lCol, COL_MANE_TIP, ft * tipWarm * 0.38);
        lCol = jitterCol(lCol, rng, 0.008);
        const [pxW, pyW, pzW] = xf(lx, ly, lz);
        const [nxW, nyW, nzW] = xfn(rn[0], rn[1] - 0.20 * ft, rn[2]);
        const sz = mix(0.019, 0.012, ft) * ptSc;
        b.push(pxW, pyW, pzW, nxW, nyW, nzW, lCol[0], lCol[1], lCol[2], pk, 7, sz, rp, seedTag, 0.42);
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED FLUSH ON THE SDF SURFACE
  // =========================================================================

  // 1. LARGE EXPRESSIVE LIQUID ALMOND DEER EYES NESTLED UNDER SCULPTED BROW SHELVES (10964_2, 10973_2, 10970!)
  const eyeZ = hLen * sp.eyeZFrac;
  for (const side of [-1, 1]) {
    let ex = side * (sp.cranRx * 0.88);
    const ey = sp.eyeY;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalDeerSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = sp.eyeR;
    const eYaw = side * 0.62;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { f: 0.20, n: 12, col: [0.003, 0.003, 0.004] as Vec3, sub: 0.99, out: 0.0064 },
      { f: 0.54, n: 20, col: [0.011, 0.006, 0.004] as Vec3, sub: 0.98, out: 0.0054 },
      { f: 0.86, n: 26, col: [0.032, 0.016, 0.008] as Vec3, sub: 0.97, out: 0.0036 },
      { f: 1.08, n: 32, col: [0.014, 0.010, 0.008] as Vec3, sub: 0.30, out: 0.0014 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.f * 0.84; // Fuller round-almond deer eye height (zero narrow slit!)
        const du = Math.cos(a) * eyeR * rg.f * 1.08;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.30);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0076 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Crisp wet corneal sky catchlight
    const cLoc = headToLocal(ex + side * 0.0070 * ec, ey + 0.0048, eyeZ + 0.0070 * es + 0.0026);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.94, 0.96, 1.00, 1, 0, 0.0054 * sc, 1.0, seedTag, 0.99);
  }

  // 2. BROAD FULL-LEAF FORWARD-CUPPED TULIP DEER EARS (10964_2, 10973_2, 10968_2, 10969, 10970!)
  const earLen  = sp.earLen;
  const earMaxW = sp.earMaxW;
  for (const side of [-1, 1]) {
    const eRoot: Vec3 = [side * sp.earRootX, sp.earRootY, -0.028];
    const eDir = normalize3(side * (isStag ? 0.85 : 0.72), sp.earDirY, 0.24);
    // Clean forward-facing concave cup normal (+Z forward, slight upward tilt so front view shows broad open leaf!)
    const rawCup: Vec3 = [side * 0.14, -0.08, 0.98];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(34 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0135 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      // Full broad oval-tulip leaf silhouette (stays wide across mid-ear u=0.22..0.72, tapers cleanly to pointed tip!)
      const env = safePow(Math.sin(clamp(u, 0.02, 0.995) * Math.PI), 0.68);
      const halfW = earMaxW * 0.5 * Math.max(0.14, env);
      const arch = Math.sin(u * Math.PI) * 0.010;

      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = (iv / vSteps) * 2.0 - 1.0;
        // Natural gentle tulip concavity (0.018 m deep — lush open leaf from front, zero pinched stick!)
        const cupDepth = (1.0 - v * v) * 0.018 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI);
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0068, 0.0028, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.30),
            eCup[1] * surf + eWid[1] * (v * 0.30),
            eCup[2] * surf + eWid[2] * (v * 0.30)
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.78, 1.0, u) * 0.72 + smoothstepJS(0.76, 0.98, Math.abs(v)) * 0.58;
          const innerShade = surf > 0 ? mix(0.72, 1.0, Math.abs(v) * 0.45 + u * 0.55) : 1.0;
          let col = surf > 0
            ? scaleCol(mixCol(COL_EAR_INNER, COL_COAT_DEEP, clamp(rimDark, 0.0, 0.88)), innerShade)
            : mixCol(COL_EAR_BACK, COL_COAT_DEEP, clamp(rimDark * 0.7 + 0.16, 0.0, 0.92));
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.62 : 0.28);
        }
      }
    }
  }

  // 3. WIDE SWEEPING CHALICE 12-POINT ROYAL ANTLERS (STAG ONLY!)
  if (isStag) {
    const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
      const hl = headToLocal(lx, ly, lz);
      return xf(hl[0], hl[1], hl[2]);
    };
    addRoyalAntlerRack(b, rng, [0.0, 0.028, -0.012], xfAntler, sc, seedTag, detailMul);
  }

  // 4. SNUG PLUMP FLUFFY RUSSET-BUFF TAIL NESTLED DOWN THE HEART RUMP MIRROR (10964_2, 10968_2, 10971!)
  const tailZ0 = bzOff - 0.185;
  const tailY0 = sp.croupY + 0.01;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, tailY0, tailZ0), xf(0.0, tailY0 - 0.085, tailZ0 - 0.052), xf(0.0, tailY0 - 0.170, tailZ0 - 0.044)],
    [0.044 * sc * wMul, 0.036 * sc * wMul, 0.013 * sc * wMul],
    [0.026 * sc, 0.022 * sc, 0.011 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => {
      const dorsalWarm = mixCol(isStag ? COL_COAT_RUSSET : COL_COAT_HIND, COL_RUMP_CREAM, 0.18 + t * 0.28);
      return {
        col: sa > -0.15 ? dorsalWarm : COL_RUMP_CREAM,
        sub: sa > -0.15 ? 0.26 : 0.64,
        glyph: 12,
      };
    },
    0.007 * sc, (0.018 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 5. FOUR SLEEK TWIN-TOED WEDGE CLOVEN HOOVES + REAR DEWCLAWS AT y = 0!
  for (const side of [-1, 1]) {
    const fS = side < 0 ? fStrideMag : -fStrideMag;
    const bS = side < 0 ? -bStrideMag : bStrideMag;
    addClovenHoof(b, rng, xf(side * fFootX, 0.003, fzOff + 0.068 + fS), yawRad, sc, sp.hoofScale, side < 0 ? 2 : 3, seedTag);
    addClovenHoof(b, rng, xf(side * bFootX, 0.003, bzOff - 0.044 + bS), yawRad, sc, sp.hoofScale, side < 0 ? 4 : 5, seedTag);
  }
}


// =============================================================================
// 3. MASTER ANATOMICAL ROYAL STAG (Cervus elaphus) v8 — ULTRA-HYPER-REALISM
//    * Egg-shaped non-cylindrical thoracic cross-section (narrow dorsal spine ridge,
//      full arched mid-ribcage, costal arch, narrow sternum keel, paralumbar flank
//      hollow, axillary girth hollow, scapula/deltoid/triceps relief & hamstring furrow).
//    * Bony cervid skull planes: narrow forehead with subtle frontal dip, temporal
//      fossa, malar depression, planar masseter cheek, crisp throat-latch hollow,
//      upper & lower sculpted eyelids, horizontal ungulate pupils, carved comma
//      nostrils + vertical philtrum cleft + pebbled wet rhinarium, 3D inner-ear folds.
//    * Anatomically rebuilt non-rod legs: angled humerus + triceps + exposed olecranon
//      elbow + forearm + carpus with accessory carpal bulge + flexor-tendon-grooved
//      metacarpal/metatarsal cannons + Achilles tendon chord & pre-Achilles hollow +
//      beveled twin keratin cloven hooves with cleft & wear + rear dewclaws.
//    * Oval cross-section 12-point Royal Antlers with vascular fluting normal relief,
//      flared bony fork-web fillets, irregular pearled coronet burrs & natural asymmetry.
//    * Biological directional fur flow + Kajiya-Kay anisotropic hair sheen in VS +
//      3-tap analytical SDF crease AO + grounded 4-hoof contact shadows.
//    * Hind (2d777299cf3cc7eb) & Fawn (244b15456b911c77) remain 100% bit-for-bit untouched!
// =============================================================================
const COL_STAG_COAT_RICH: Vec3     = [0.335, 0.122, 0.036]; // Rich natural reddish-brown summer coat (11000, 11004, 11005)
const COL_STAG_COAT_WARM: Vec3     = [0.472, 0.218, 0.072]; // Sunlit warm russet-chestnut summer fur sheen (10997, 11000)
const COL_STAG_BACK: Vec3          = [0.222, 0.094, 0.033]; // Natural medium-brown dorsal back (no artificial stripe!)
const COL_STAG_NECK_DARK: Vec3     = [0.150, 0.079, 0.041]; // Slightly darker reddish-brown neck & shoulder transition (11000, 11004)
const COL_STAG_THROAT_SHAG: Vec3   = [0.096, 0.055, 0.032]; // Dense darker directional hair along lower neck & throat
const COL_STAG_THROAT_TIP: Vec3    = [0.248, 0.178, 0.120]; // Natural warm-taupe sunlit throat fur tips (10998, 11000)
const COL_STAG_BELLY_LIGHT: Vec3   = [0.492, 0.372, 0.238]; // Naturally lighter warm buff-brown underside/belly (10997, 11000)
const COL_STAG_LEG_DARK: Vec3      = [0.094, 0.057, 0.037]; // Subtle darker brown markings down lower cannons
const COL_STAG_RUMP: Vec3          = [0.772, 0.638, 0.458]; // Distinctive light cream-buff rump mirror (10999)
const COL_STAG_RUMP_EDGE: Vec3     = [0.092, 0.050, 0.027]; // Soft natural darker brown hamstring border (10999)
const COL_STAG_FACE_CROWN: Vec3    = [0.166, 0.102, 0.060]; // Natural medium-dark brown forehead & crown (11001, 11002)
const COL_STAG_FACE_CHEEK: Vec3    = [0.278, 0.198, 0.134]; // Warm brownish-tan cheeks & lateral skull (11001, 11002)
const COL_STAG_MUZZLE_GB: Vec3     = [0.234, 0.196, 0.162]; // Greyish-brown muzzle colouring (11001, 11002, 10998)
const COL_STAG_CHIN_PALE: Vec3     = [0.612, 0.550, 0.462]; // Subtle pale fur around lips and chin (11001, 11002)
const COL_STAG_LIP_SPOT: Vec3      = [0.050, 0.033, 0.024]; // Natural dark charcoal-brown lower-lip corner patch (11002)
const COL_STAG_NOSE: Vec3          = [0.027, 0.021, 0.019]; // Moist textured dark charcoal-brown nose pad (11001, 11002)
const COL_STAG_NOSTRIL: Vec3       = [0.004, 0.003, 0.003]; // Deep carved natural comma nostrils (11001)
const COL_STAG_EAR_PINK: Vec3      = [0.428, 0.254, 0.200]; // Natural pinkish-brown inner ear concha (11001, 10998)
const COL_STAG_EAR_HAIR: Vec3      = [0.728, 0.652, 0.542]; // Fine pale cream inner-ear guard hairs (11001)
const COL_STAG_EAR_BACK: Vec3      = [0.175, 0.110, 0.068]; // Velvety medium-dark brown outer ear back
const COL_STAG_HOOF: Vec3          = [0.029, 0.023, 0.020]; // Dark charcoal-brown keratin cloven hooves (10997)
const COL_STAG_HOOF_WEAR: Vec3     = [0.068, 0.055, 0.046]; // Subtle earthy scuffing & keratin wear near toe/ground edge
const COL_STAG_ANTLER_BASE: Vec3   = [0.072, 0.046, 0.028]; // Dark rougher pearled antler base & coronet burr (11002)
const COL_STAG_ANTLER_MID: Vec3    = [0.238, 0.174, 0.116]; // Natural weathered medium-brown bone beams (10998, 11004)
const COL_STAG_ANTLER_GROOVE: Vec3 = [0.088, 0.060, 0.038]; // Darker recessed longitudinal vascular bone grooves/gutters
const COL_STAG_ANTLER_TIP: Vec3    = [0.800, 0.735, 0.608]; // Burnished lighter weathered ivory-brown sharp tips (11002, 11004)

// Smooth maximum for subtle anatomical concavities (flank hollow, girth hollow, hamstring furrow, malar/tear/throat hollows, tendon grooves)
function smax(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
}

// Oval tendon-fluted leg capsule SDF: narrower laterally, deeper front-to-back
function sdOvalLimbCapsule(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  rxA: number, rzA: number,
  rxB: number, rzB: number
): number {
  const pax = px - ax, pay = py - ay, paz = pz - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const baLen2 = bax * bax + bay * bay + baz * baz + 1e-8;
  const h = clamp((pax * bax + pay * bay + paz * baz) / baLen2, 0.0, 1.0);
  const dx = pax - bax * h;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  const rx = mix(rxA, rxB, h);
  const rz = mix(rzA, rzB, h);
  const ratio = rz / Math.max(rx, 1e-4);
  const sx = dx * ratio;
  return (Math.sqrt(sx * sx + dy * dy + dz * dz) - rz) / Math.max(1.0, ratio * 0.85);
}

// Dedicated fluted-bone spline tube for Royal Stag antlers (with explicit groove normal relief & natural cross-section ovality!)
function addGroovedAntlerTube(
  b: PointCloudBuilder,
  rng: () => number,
  ctrlPts: Vec3[],
  radXCurve: number[],
  radZCurve: number[],
  colorFn: (t: number, ca: number, grooveSlope: number) => { col: Vec3; sub: number; glyph: number },
  stepDist: number,
  ptSizeBase: number,
  seedTag: number,
  fluteAmp: number,
  sharpTip: boolean
): void {
  let totalLen = 0.0;
  let prev = evalCatmullRom(ctrlPts, 0.0).p;
  for (let i = 1; i <= 40; ++i) {
    const cur = evalCatmullRom(ctrlPts, i / 40).p;
    totalLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    prev = cur;
  }
  const steps = Math.max(26, Math.round(totalLen / Math.max(0.0018, stepDist)));

  const t0 = evalCatmullRom(ctrlPts, 0.0).tan;
  const initRef: Vec3 = Math.abs(t0[1]) < 0.86 ? [0, 1, 0] : [1, 0, 0];
  let uAxis = normalize3(
    t0[1] * initRef[2] - t0[2] * initRef[1],
    t0[2] * initRef[0] - t0[0] * initRef[2],
    t0[0] * initRef[1] - t0[1] * initRef[0]
  );

  for (let is = 0; is <= steps; ++is) {
    const t = is / steps;
    const { p, tan } = evalCatmullRom(ctrlPts, t);
    const dotUT = uAxis[0] * tan[0] + uAxis[1] * tan[1] + uAxis[2] * tan[2];
    uAxis = normalize3(uAxis[0] - tan[0] * dotUT, uAxis[1] - tan[1] * dotUT, uAxis[2] - tan[2] * dotUT);
    const vAxis = normalize3(
      tan[1] * uAxis[2] - tan[2] * uAxis[1],
      tan[2] * uAxis[0] - tan[0] * uAxis[2],
      tan[0] * uAxis[1] - tan[1] * uAxis[0]
    );

    const tipPinch = sharpTip ? (1.0 - smoothstepJS(0.84, 1.0, t) * 0.80) : 1.0;
    const rx = sampleScalarCurve(radXCurve, t) * tipPinch;
    const rz = sampleScalarCurve(radZCurve, t) * tipPinch;
    const circum = Math.PI * 2.0 * Math.max(rx, rz);
    const ringN = Math.max(10, Math.round(circum / Math.max(0.0022, stepDist * 1.00)));
    const angOff = (is & 1) * (Math.PI / ringN);
    const grooveFade = 1.0 - smoothstepJS(0.62, 0.96, t);

    for (let ic = 0; ic < ringN; ++ic) {
      const a = (ic / ringN) * Math.PI * 2.0 + angOff + (rng() - 0.5) * 0.12;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tJit = clamp(t + (rng() - 0.5) * (0.60 / steps), 0.0, 1.0);

      // Multi-harmonic longitudinal vascular bone grooves + organic roughness
      const phase = a * 9.0 + t * 13.0;
      const gWave = Math.sin(phase) * 0.65 + Math.sin(a * 5.0 - t * 8.0) * 0.35;
      const gSlope = (Math.cos(phase) * 0.65 + Math.cos(a * 5.0 - t * 8.0) * 0.35) * grooveFade;
      const roughN = (vnoise3(p[0] * 56, p[1] * 56, p[2] * 56) - 0.5) * 1.4;
      const flute = 1.0 + (gWave * fluteAmp * grooveFade) + (roughN * fluteAmp * 0.72 * grooveFade);

      const ox = uAxis[0] * (ca * rx * flute) + vAxis[0] * (sa * rz * flute);
      const oy = uAxis[1] * (ca * rx * flute) + vAxis[1] * (sa * rz * flute);
      const oz = uAxis[2] * (ca * rx * flute) + vAxis[2] * (sa * rz * flute);

      // Perturb bone normal tangentially across longitudinal ridges so sunlight highlights every groove!
      const tangX = -uAxis[0] * sa + vAxis[0] * ca;
      const tangY = -uAxis[1] * sa + vAxis[1] * ca;
      const tangZ = -uAxis[2] * sa + vAxis[2] * ca;
      const nPert = gSlope * fluteAmp * 2.4;
      const nx = uAxis[0] * ca + vAxis[0] * sa - tangX * nPert;
      const ny = uAxis[1] * ca + vAxis[1] * sa - tangY * nPert;
      const nz = uAxis[2] * ca + vAxis[2] * sa - tangZ * nPert;

      const st = colorFn(tJit, ca, gWave * grooveFade);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const sz = ptSizeBase * mix(1.06, sharpTip ? 0.42 : 0.90, t);
      b.push(p[0] + ox, p[1] + oy, p[2] + oz, nx, ny, nz, r, g, bl, 1, st.glyph, sz, 1.0, seedTag, st.sub);
    }

    if (sharpTip && is === steps) {
      const st = colorFn(1.0, 0.0, 0.5);
      b.push(p[0] + tan[0] * 0.004, p[1] + tan[1] * 0.004, p[2] + tan[2] * 0.004,
             tan[0], tan[1], tan[2], st.col[0], st.col[1], st.col[2], 1, st.glyph, ptSizeBase * 0.34, 1.0, seedTag, st.sub);
    }
  }
}

// Anatomical twin-toed cloven hoof with beveled pointed keratin halves, crisp cleft, growth rings, ground wear & dewclaws!
function addRoyalStagClovenHoof(
  b: PointCloudBuilder,
  rng: () => number,
  footBase: Vec3,
  yawRad: number,
  sc: number,
  partKind: number,
  seedTag: number
): void {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const toW = (dx: number, dy: number, dz: number): Vec3 => [
    footBase[0] + (dx * cy + dz * sy) * sc,
    footBase[1] + dy * sc,
    footBase[2] + (-dx * sy + dz * cy) * sc,
  ];
  const nW = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy, ny, -nx * sy + nz * cy,
  ];

  // Two distinct anatomical keratin hoof halves (beveled pointed toes, 52 deg sloped dorsal wall, visible front cleft!)
  for (const toeSide of [-1, 1]) {
    for (let iy = 0; iy <= 11; ++iy) {
      const fy = iy / 11;
      const toeZLen = mix(0.066, 0.036, fy);
      const toeXWid = mix(0.0172, 0.0142, fy);
      const zOff = mix(0.021, -0.005, fy);
      // Distinct separation near ground & toe tip so the cloven split reads clearly in Front & Hoof Close-Up!
      const xCenter = toeSide * mix(0.0124, 0.0094, fy);
      for (let k = 0; k < 16; ++k) {
        const a = (k / 16) * Math.PI * 2.0;
        const ca = Math.cos(a), sa = Math.sin(a);
        const flatInner = (ca * toeSide < 0) ? 0.50 : 1.0;
        const frontPoint = sa > 0 ? mix(1.0, 0.50, sa * sa) : 1.0;
        const dx = xCenter + ca * toeXWid * 0.56 * flatInner * frontPoint;
        const dz = zOff + sa * toeZLen * 0.5;
        const dy = fy * 0.056;
        // Subtle keratin growth rings + earthy ground/toe wear + coronary rim shading + inner cleft shadow!
        const growthRing = Math.sin(fy * 30.0) * 0.06;
        const wearAmt = (1.0 - smoothstepJS(0.0, 0.25, fy)) * 0.68;
        const crownAmt = smoothstepJS(0.78, 1.0, fy) * 0.40;
        const cleftAO = (ca * toeSide < -0.25) ? 0.58 : 1.0;
        let col = mixCol(COL_STAG_HOOF, COL_STAG_HOOF_WEAR, clamp(wearAmt + crownAmt + growthRing, 0.0, 0.82));
        col = jitterCol(scaleCol(col, cleftAO), rng, 0.005);
        const [px, py, pz] = toW(dx, dy, dz);
        const [nx, ny, nz] = nW(ca, 0.30, sa);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0094 * sc, 1.0, seedTag, 0.89);
      }
      if (iy === 0) {
        for (let sx = -1; sx <= 1; ++sx) {
          for (let sz = -2; sz <= 2; ++sz) {
            const [px, py, pz] = toW(xCenter + sx * 0.0042, 0.000, zOff + sz * 0.010);
            b.push(px, py, pz, 0.0, -1.0, 0.0, 0.022, 0.018, 0.016, partKind, 0, 0.0094 * sc, 1.0, seedTag, 0.87);
          }
        }
      }
    }
    // Distinct dark charcoal-brown keratin rear dewclaws perched cleanly behind the fetlock/pastern!
    for (let id = 0; id <= 8; ++id) {
      const f = id / 8;
      const dRad = mix(0.0074, 0.0020, f);
      for (let k = 0; k < 6; ++k) {
        const a = (k / 6) * Math.PI * 2.0;
        const [px, py, pz] = toW(
          toeSide * 0.0130 + Math.cos(a) * dRad,
          0.118 - f * 0.026,
          -0.027 - f * 0.015 + Math.sin(a) * dRad
        );
        const [nx, ny, nz] = nW(Math.cos(a) * 0.6 + toeSide * 0.3, -0.25, -0.75 + Math.sin(a) * 0.4);
        const col = jitterCol(COL_STAG_HOOF, rng, 0.004);
        b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], partKind, 0, 0.0070 * sc, 0.96, seedTag, 0.89);
      }
    }
  }
}

// Mature 12-Point Royal Stag Antlers (v8: Oval Cross-Sections + Vascular Groove Normals + Fork-Webs + Pearled Burrs!)
function addRoyalStagAntlerRack(
  b: PointCloudBuilder,
  rng: () => number,
  pedicleBase: Vec3,
  xfHead: (hx: number, hy: number, hz: number) => Vec3,
  sc: number,
  seedTag: number,
  detailMul: number
): void {
  const antlerColor = (t: number, _ca: number, grooveVal: number, isBeam = false): { col: Vec3; sub: number; glyph: number } => {
    const grooveDepth = clamp(0.5 - grooveVal * 0.55, 0.0, 1.0) * (1.0 - smoothstepJS(0.58, 0.94, t));
    const tipT = isBeam ? smoothstepJS(0.84, 1.0, t) * 0.32 : smoothstepJS(0.62, 0.96, t);
    let c = mixCol(COL_STAG_ANTLER_BASE, COL_STAG_ANTLER_MID, smoothstepJS(0.05, 0.50, t));
    c = mixCol(c, COL_STAG_ANTLER_GROOVE, grooveDepth * 0.64);
    c = mixCol(c, COL_STAG_ANTLER_TIP, tipT);
    return { col: c, sub: tipT > 0.38 ? 0.72 : 0.62, glyph: tipT > 0.46 ? 10 : (grooveDepth > 0.42 ? 7 : 3) };
  };

  // Bony flared fork-web collar where each tine emerges organically from the main beam
  const addForkWeb = (root: Vec3, tineNext: Vec3, beamTan: Vec3, rad: number, tAlongBeam: number, ptScale: number) => {
    const dir = normalize3(tineNext[0] - root[0], tineNext[1] - root[1], tineNext[2] - root[2]);
    const sideV = normalize3(...cross3(dir, beamTan));
    const webDir = normalize3(dir[0] + beamTan[0] * 0.55, dir[1] + beamTan[1] * 0.55, dir[2] + beamTan[2] * 0.55);
    const baseC = mixCol(COL_STAG_ANTLER_BASE, COL_STAG_ANTLER_MID, smoothstepJS(0.05, 0.55, tAlongBeam));
    for (let i = 0; i < 30; ++i) {
      const a = (i / 30) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const flare = 1.0 + Math.max(0.0, ca) * 0.45;
      const pxL = root[0] + (webDir[0] * ca * rad * flare + sideV[0] * sa * rad * 0.92);
      const pyL = root[1] + (webDir[1] * ca * rad * flare + sideV[1] * sa * rad * 0.92);
      const pzL = root[2] + (webDir[2] * ca * rad * flare + sideV[2] * sa * rad * 0.92);
      const pW = xfHead(pxL, pyL, pzL);
      const col = jitterCol(mixCol(baseC, COL_STAG_ANTLER_GROOVE, (1.0 - Math.abs(sa)) * 0.28), rng, 0.012);
      b.push(pW[0], pW[1], pW[2], webDir[0] * ca + sideV[0] * sa, webDir[1] * ca + sideV[1] * sa, webDir[2] * ca + sideV[2] * sa,
        col[0], col[1], col[2], 1, 3, 0.0110 * ptScale, 1.0, seedTag, 0.62);
    }
  };

  const xfArr = (pts: Vec3[]): Vec3[] => pts.map((q) => xfHead(q[0], q[1], q[2]));
  const stepA = (0.0040 / Math.max(0.65, detailMul)) * sc;
  const ptScale = (1.0 / Math.sqrt(Math.max(0.62, detailMul))) * sc;
  const rackSpread = 0.98 + rng() * 0.07;
  const rackHeight = 0.98 + rng() * 0.07;

  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const asymW = rackSpread * (isLeft ? 1.032 : 0.968) * (0.985 + rng() * 0.03);
    const asymH = rackHeight * (isLeft ? 1.024 : 0.976) * (0.985 + rng() * 0.03);
    const asymZ = (isLeft ? -0.012 : 0.014) + (rng() - 0.5) * 0.016;

    // 1. Main Beam (preserving proven majestic 12-point silhouette!)
    const beamLocal: Vec3[] = [
      [pedicleBase[0] + side * 0.042, pedicleBase[1] + 0.030, pedicleBase[2] - 0.002],
      [pedicleBase[0] + side * 0.094 * asymW, pedicleBase[1] + 0.094 * asymH, pedicleBase[2] - 0.034 + asymZ * 0.3],
      [pedicleBase[0] + side * 0.232 * asymW, pedicleBase[1] + 0.182 * asymH, pedicleBase[2] - 0.108 + asymZ * 0.6],
      [pedicleBase[0] + side * 0.374 * asymW, pedicleBase[1] + 0.312 * asymH, pedicleBase[2] - 0.188 + asymZ],
      [pedicleBase[0] + side * 0.460 * asymW, pedicleBase[1] + 0.482 * asymH, pedicleBase[2] - 0.224 + asymZ],
      [pedicleBase[0] + side * 0.424 * asymW, pedicleBase[1] + 0.616 * asymH, pedicleBase[2] - 0.168 + asymZ * 0.8],
    ];

    // Gnarled irregular pearled coronet burr gripping the top of each hairy frontal pedicle
    const burrCenter = evalCatmullRom(beamLocal, 0.050).p;
    for (let ring = 0; ring < 3; ++ring) {
      const yOff = (ring - 1) * 0.0072;
      for (let k = 0; k < 46; ++k) {
        const a = (k / 46) * Math.PI * 2.0 + ring * 0.13;
        const pearl = (k % 2 === 0 ? 0.0066 : 0.0) + (rng() - 0.5) * 0.0032;
        const rad = (0.0295 - Math.abs(ring - 1) * 0.0036) + pearl;
        const bp = xfHead(burrCenter[0] + Math.cos(a) * rad, burrCenter[1] + yOff, burrCenter[2] + Math.sin(a) * rad);
        const col = jitterCol(COL_STAG_ANTLER_BASE, rng, 0.015);
        b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.28, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0110 * ptScale, 1.0, seedTag, 0.60);
      }
    }

    // Thick gnarled fluted main bone beam with authentic biological cross-sectional ovality near forks & crown cup!
    addGroovedAntlerTube(
      b, rng, xfArr(beamLocal),
      [0.0245 * sc, 0.0222 * sc, 0.0196 * sc, 0.0176 * sc, 0.0160 * sc, 0.0148 * sc],
      [0.0278 * sc, 0.0256 * sc, 0.0228 * sc, 0.0205 * sc, 0.0192 * sc, 0.0182 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, true),
      stepA, 0.0120 * ptScale, seedTag, 0.15, false
    );

    // Organic bone pearling & gutter beading nodules along the lower half of each beam
    for (let ip = 0; ip < 56; ++ip) {
      const tp = 0.055 + rng() * 0.48;
      const { p } = evalCatmullRom(beamLocal, tp);
      const a = rng() * Math.PI * 2.0;
      const rP = mix(0.025, 0.019, tp) * (0.98 + rng() * 0.13);
      const bp = xfHead(p[0] + Math.cos(a) * rP, p[1] + Math.sin(a) * rP * 0.5, p[2] + Math.sin(a) * rP);
      const col = jitterCol(mixCol(COL_STAG_ANTLER_BASE, COL_STAG_ANTLER_MID, tp * 1.2), rng, 0.014);
      b.push(bp[0], bp[1], bp[2], Math.cos(a), 0.2, Math.sin(a), col[0], col[1], col[2], 1, 2, 0.0080 * ptScale, 1.0, seedTag, 0.61);
    }

    // POINT 1 — BROW TINE (flared bony fork web + fluted tapering bone!)
    const tBrow = isLeft ? 0.095 : 0.110;
    const { p: jBrow, tan: tanBrow } = evalCatmullRom(beamLocal, tBrow);
    const browLen = isLeft ? 1.02 : 0.95;
    const browPts: Vec3[] = [
      jBrow,
      [jBrow[0] + side * 0.056 * asymW, jBrow[1] + 0.026, jBrow[2] + 0.128 * browLen],
      [jBrow[0] + side * 0.044 * asymW, jBrow[1] + 0.174 * browLen, jBrow[2] + 0.204 * browLen],
    ];
    addForkWeb(jBrow, browPts[1], tanBrow, 0.0188, tBrow, ptScale);
    addGroovedAntlerTube(
      b, rng, xfArr(browPts),
      [0.0146 * sc, 0.0090 * sc, 0.0015 * sc],
      [0.0164 * sc, 0.0098 * sc, 0.0015 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, false),
      stepA, 0.0098 * ptScale, seedTag, 0.09, true
    );

    // POINT 2 — BEZ TINE (flared bony fork web + fluted tapering bone!)
    const tBez = isLeft ? 0.235 : 0.255;
    const { p: jBez, tan: tanBez } = evalCatmullRom(beamLocal, tBez);
    const bezLen = isLeft ? 0.96 : 1.05;
    const bezPts: Vec3[] = [
      jBez,
      [jBez[0] + side * 0.068 * asymW, jBez[1] + 0.078 * bezLen, jBez[2] + 0.104 * bezLen],
      [jBez[0] + side * 0.088 * asymW, jBez[1] + 0.228 * bezLen, jBez[2] + 0.152 * bezLen],
    ];
    addForkWeb(jBez, bezPts[1], tanBez, 0.0178, tBez, ptScale);
    addGroovedAntlerTube(
      b, rng, xfArr(bezPts),
      [0.0140 * sc, 0.0085 * sc, 0.0015 * sc],
      [0.0158 * sc, 0.0094 * sc, 0.0015 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, false),
      stepA, 0.0096 * ptScale, seedTag, 0.09, true
    );

    // POINT 3 — TREZ TINE (flared bony fork web + fluted tapering bone!)
    const tTrez = isLeft ? 0.535 : 0.570;
    const { p: jTrez, tan: tanTrez } = evalCatmullRom(beamLocal, tTrez);
    const trezLen = isLeft ? 1.04 : 0.97;
    const trezPts: Vec3[] = [
      jTrez,
      [jTrez[0] + side * 0.016, jTrez[1] + 0.122 * trezLen, jTrez[2] + 0.118 * trezLen],
      [jTrez[0] - side * 0.062, jTrez[1] + 0.268 * trezLen, jTrez[2] + 0.168 * trezLen],
    ];
    addForkWeb(jTrez, trezPts[1], tanTrez, 0.0174, tTrez, ptScale);
    addGroovedAntlerTube(
      b, rng, xfArr(trezPts),
      [0.0142 * sc, 0.0086 * sc, 0.0015 * sc],
      [0.0160 * sc, 0.0096 * sc, 0.0015 * sc],
      (t, ca, gv) => antlerColor(t, ca, gv, false),
      stepA, 0.0096 * ptScale, seedTag, 0.09, true
    );

    // POINTS 4, 5, 6 — UPPER ROYAL CROWN (3 terminal points with natural bony cup junction!)
    const { p: jCr1, tan: tanCr } = evalCatmullRom(beamLocal, 0.965);
    const jCr2 = evalCatmullRom(beamLocal, 1.000).p;
    const jCr3 = evalCatmullRom(beamLocal, 0.980).p;
    const crownSpecs: [Vec3, Vec3, Vec3][] = [
      [
        jCr1,
        [jCr1[0] - side * (isLeft ? 0.072 : 0.082), jCr1[1] + 0.118 * asymH, jCr1[2] + (isLeft ? 0.078 : 0.064)],
        [jCr1[0] - side * (isLeft ? 0.152 : 0.164), jCr1[1] + 0.238 * asymH, jCr1[2] + (isLeft ? 0.106 : 0.088)],
      ],
      [
        jCr2,
        [jCr2[0] + side * (isLeft ? 0.018 : 0.006), jCr2[1] + 0.148 * asymH, jCr2[2] + (isLeft ? 0.008 : 0.022)],
        [jCr2[0] - side * (isLeft ? 0.024 : 0.042), jCr2[1] + (isLeft ? 0.295 : 0.278) * asymH, jCr2[2] + (isLeft ? 0.028 : 0.046)],
      ],
      [
        jCr3,
        [jCr3[0] + side * (isLeft ? 0.068 : 0.056), jCr3[1] + 0.112 * asymH, jCr3[2] - (isLeft ? 0.070 : 0.082)],
        [jCr3[0] + side * (isLeft ? 0.046 : 0.032), jCr3[1] + (isLeft ? 0.228 : 0.244) * asymH, jCr3[2] - (isLeft ? 0.118 : 0.132)],
      ],
    ];
    for (const [root, mid, tip] of crownSpecs) {
      addForkWeb(root, mid, tanCr, 0.0160, 0.97, ptScale);
      addGroovedAntlerTube(
        b, rng, xfArr([root, mid, tip]),
        [0.0135 * sc, 0.0082 * sc, 0.0014 * sc],
        [0.0152 * sc, 0.0090 * sc, 0.0014 * sc],
        (t, ca, gv) => antlerColor(t, ca, gv, false),
        stepA, 0.0094 * ptScale, seedTag, 0.08, true
      );
    }
  }
}

function getStagPollPos(grazingPose: boolean): Vec3 {
  return grazingPose ? [0.0, 0.28, 1.18] : [0.0, 1.56, 0.89];
}

export function appendRoyalStag(
  b: PointCloudBuilder,
  seed: number,
  ox = 0.0, oy = 0.0, oz = 0.0,
  yawRad = 0.0,
  grazingPose = false,
  detailMul = 1.0,
  seedTag = 0.0
): void {
  const rng = createRng(seed ^ 0x51a7c2e3);
  const sc = 1.00;
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);

  const xf = (lx: number, ly: number, lz: number): Vec3 => [
    ox + (lx * cy + lz * sy) * sc,
    oy + ly * sc,
    oz + (-lx * sy + lz * cy) * sc,
  ];
  const xfn = (nx: number, ny: number, nz: number): Vec3 => [
    nx * cy + nz * sy,
    ny,
    -nx * sy + nz * cy,
  ];

  // =========================================================================
  // TRUE ATHLETIC EUROPEAN RED DEER SKELETON LANDMARKS (10997..11006.jpg!)
  // =========================================================================
  const fzOff = 0.47;
  const bzOff = -0.53;
  const pollPos: Vec3 = getStagPollPos(grazingPose);
  const neckMid: Vec3 = grazingPose ? [0.0, 0.68, 0.84] : [0.0, 1.27, 0.72];
  const headPitch = grazingPose ? 1.28 : 0.20;
  const chp = Math.cos(headPitch), shp = Math.sin(headPitch);

  const headToLocal = (hx: number, hy: number, hz: number): Vec3 => [
    pollPos[0] + hx,
    pollPos[1] + hy * chp - hz * shp,
    pollPos[2] + hy * shp + hz * chp,
  ];
  const localToHead = (lx: number, ly: number, lz: number): Vec3 => {
    const dy = ly - pollPos[1], dz = lz - pollPos[2];
    return [lx - pollPos[0], dy * chp + dz * shp, -dy * shp + dz * chp];
  };
  const headNormLocal = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * chp - nz * shp,
    ny * shp + nz * chp,
  ];

  // Sculpted bony cervid skull landmarks
  const hLen = 0.345;
  const pCranium    = headToLocal(0.0,   0.022, 0.008);
  const pSlope      = headToLocal(0.0,   0.011, hLen * 0.29);
  const pBridge     = headToLocal(0.0,  -0.008, hLen * 0.58);
  const pNose       = headToLocal(0.0,  -0.021, hLen * 0.91);
  const pJaw        = headToLocal(0.0,  -0.048, 0.036);
  const pLipLow     = headToLocal(0.0,  -0.039, hLen * 0.84);
  const pBrowL      = headToLocal(-0.064,  0.030, hLen * 0.29); // Bony supraorbital brow ridge!
  const pCheekL     = headToLocal(-0.062, -0.008, hLen * 0.28); // Planar zygomatic arch & masseter contour!
  const pTearPitL   = headToLocal(-0.056,  0.002, hLen * 0.44); // Preorbital lacrimal tear hollow!
  const pMalarHolL  = headToLocal(-0.052, -0.020, hLen * 0.54); // Subtle bony malar depression ahead of masseter!
  const pTempFossaL = headToLocal(-0.066,  0.034, hLen * 0.04); // Temporal hollow behind brow, below antler pedicle!
  const pThroatHol  = headToLocal(0.0,   -0.068, -0.042);       // Crisp throat-latch hollow behind jaw angle!
  const pNostrilL   = headToLocal(-0.015, -0.014, hLen * 0.95); // Carved comma nostril indentation!
  const pPedL       = headToLocal(-0.042,  0.062, -0.014);      // Separate frontal antler pedicles!

  // Natural weight-bearing staggered wildlife stance
  const fShldX = 0.144, fKneeX = 0.126, fFootX = 0.120;
  const bHipX  = 0.148, bHockX = 0.130, bFootX = 0.124;
  const fStrideL = grazingPose ?  0.085 :  0.044;
  const fStrideR = grazingPose ? -0.075 : -0.034;
  const bStrideL = grazingPose ? -0.050 :  0.038;
  const bStrideR = grazingPose ?  0.050 : -0.056;

  const boxDist = (
    px: number, py: number, pz: number,
    x0: number, x1: number, y0: number, y1: number, z0: number, z1: number
  ): number => {
    const qx = px < x0 ? x0 - px : (px > x1 ? px - x1 : 0.0);
    const qy = py < y0 ? y0 - py : (py > y1 ? py - y1 : 0.0);
    const qz = pz < z0 ? z0 - pz : (pz > z1 ? pz - z1 : 0.0);
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };

  const neckX1  = 0.21;
  const neckY0  = Math.min(0.70, neckMid[1] - 0.16, pollPos[1] - 0.12) - 0.03;
  const neckY1  = Math.max(1.22, neckMid[1] + 0.22, pollPos[1] + 0.12) + 0.03;
  const neckZ0  = Math.min(fzOff - 0.18, neckMid[2] - 0.16, pollPos[2] - 0.12) - 0.03;
  const neckZ1  = Math.max(fzOff + 0.36, neckMid[2] + 0.22, pollPos[2] + 0.12) + 0.03;

  const headX1  = 0.12;
  const headY0  = Math.min(pCranium[1] - 0.09, pJaw[1] - 0.08, pNose[1] - 0.05, pLipLow[1] - 0.04) - 0.03;
  const headY1  = Math.max(pCranium[1] + 0.09, pPedL[1] + 0.04, pBrowL[1] + 0.03) + 0.03;
  const headZ0  = Math.min(pCranium[2] - 0.11, pJaw[2] - 0.09, pPedL[2] - 0.04) - 0.03;
  const headZ1  = Math.max(pNose[2] + 0.06, pBridge[2] + 0.06, pCranium[2] + 0.11) + 0.03;

  const bodyX1  = 0.24;
  const bodyY0  = 0.68;
  const bodyY1  = 1.32;
  const bodyZ0  = bzOff - 0.30;
  const bodyZ1  = fzOff + 0.34;

  const frontX1 = 0.27;
  const frontY0 = 0.02;
  const frontY1 = 1.18;
  const frontZ0 = fzOff - 0.28;
  const frontZ1 = fzOff + 0.24;

  const backX1  = 0.30;
  const backY0  = 0.02;
  const backY1  = 1.20;
  const backZ0  = bzOff - 0.34;
  const backZ1  = bzOff + 0.32;

  const evalStagSDF = (px: number, py: number, pz: number): number => {
    const ax = Math.abs(px);
    let d = 1e9;

    const lbBody  = boxDist(ax, py, pz, 0.0, bodyX1, bodyY0, bodyY1, bodyZ0, bodyZ1);
    const lbNeck  = boxDist(ax, py, pz, 0.0, neckX1, neckY0, neckY1, neckZ0, neckZ1);
    const lbHead  = boxDist(ax, py, pz, 0.0, headX1, headY0, headY1, headZ0, headZ1);
    const lbFront = boxDist(ax, py, pz, 0.0, frontX1, frontY0, frontY1, frontZ0, frontZ1);
    const lbBack  = boxDist(ax, py, pz, 0.0, backX1, backY0, backY1, backZ0, backZ1);
    const lbMin   = Math.min(lbBody, lbNeck, lbHead, lbFront, lbBack);

    // 1. NON-CYLINDRICAL EGG-SHAPED THORAX + MUSCULOSKELETAL RELIEF (ZERO BALLOON TUBE!)
    if (lbBody <= lbMin + 0.20) {
      // Narrow dorsal thoracic spine & high withers ridge (egg-top apex of the cross-section!)
      const dWithers = sdEllipsoid(px, py, pz, 0.0, 1.102, fzOff - 0.09, 0.132, 0.165, 0.235);
      const dSpine   = sdTaperedCapsule(px, py, pz, 0.0, 1.125, fzOff - 0.08, 0.0, 1.115, bzOff + 0.02, 0.118, 0.112, 1.38);
      // Fuller arched lateral mid-ribcage tapering cleanly into costal arch & narrow sternum keel!
      const dThorax  = sdTaperedCapsule(px, py, pz, 0.0, 1.015, fzOff - 0.02, 0.0, 1.022, -0.14, 0.190, 0.178, 1.08);
      const dLoin    = sdTaperedCapsule(px, py, pz, 0.0, 1.045, -0.10, 0.0, 1.050, bzOff + 0.06, 0.162, 0.158, 1.26);
      const dChest   = sdEllipsoid(px, py, pz, 0.0, 0.935, fzOff + 0.02, 0.168, 0.182, 0.232);
      const dSternum = sdEllipsoid(px, py, pz, 0.0, 0.832, fzOff + 0.08, 0.098, 0.098, 0.190); // Crisp ventral sternum keel!
      const dAbdom   = sdTaperedCapsule(px, py, pz, 0.0, 0.916, fzOff - 0.10, 0.0, 0.996, bzOff + 0.20, 0.172, 0.130, 1.18);
      // Sculpted scapular blade ridge, iliac hip point (tuber coxae) & muscular bilateral gluteals!
      const dScapula = sdTaperedCapsule(ax, py, pz, 0.098, 1.152, fzOff - 0.15, 0.138, 0.972, fzOff + 0.04, 0.052, 0.070, 1.24);
      const dCroup   = sdEllipsoid(px, py, pz, 0.0, 1.048, bzOff - 0.02, 0.162, 0.168, 0.235);
      const dPelvis  = sdEllipsoid(ax, py, pz, 0.108, 1.076, bzOff + 0.09, 0.062, 0.076, 0.102);
      const dButtock = sdEllipsoid(ax, py, pz, 0.066, 0.958, bzOff - 0.08, 0.124, 0.174, 0.192);

      let dBody = smin(dWithers, dSpine, 0.065);
      dBody = smin(dBody, dThorax, 0.072);
      dBody = smin(dBody, dLoin, 0.068);
      dBody = smin(dBody, dChest, 0.072);
      dBody = smin(dBody, dSternum, 0.052);
      dBody = smin(dBody, dAbdom, 0.064);
      dBody = smin(dBody, dScapula, 0.046);
      dBody = smin(dBody, dCroup, 0.070);
      dBody = smin(dBody, dPelvis, 0.044);
      dBody = smin(dBody, dButtock, 0.062);

      // NEGATIVE-SDF ANATOMICAL HOLLOWS:
      // 1) Paralumbar flank hollow right behind the costal arch (last rib) and ahead of the hip!
      const dFlankHollow = sdEllipsoid(ax, py, pz, 0.200, 0.990, bzOff + 0.26, 0.076, 0.118, 0.142);
      dBody = smax(dBody, -dFlankHollow, 0.030);
      // 2) Axillary / girth hollow right behind the shoulder/triceps!
      const dGirthHollow = sdEllipsoid(ax, py, pz, 0.205, 0.920, fzOff - 0.21, 0.056, 0.108, 0.115);
      dBody = smax(dBody, -dGirthHollow, 0.028);
      // 3) Pectoral breastbone midline cleft on front chest!
      const dChestCleft = sdEllipsoid(px, py, pz, 0.0, 0.842, fzOff + 0.24, 0.036, 0.095, 0.065);
      dBody = smax(dBody, -dChestCleft, 0.024);
      // 4) Biceps femoris / semitendinosus vertical hamstring furrow down outer hindquarters!
      const dHamFurrow = sdTaperedCapsule(ax, py, pz, 0.168, 1.005, bzOff - 0.10, 0.164, 0.785, bzOff - 0.14, 0.032, 0.026, 1.10);
      dBody = smax(dBody, -dHamFurrow, 0.020);
      d = dBody;
    }

    // 2. LONG MUSCULAR DEER NECK & DIRECTIONAL LOWER-THROAT HAIR
    if (lbNeck <= Math.min(d, lbMin + 0.18) + 0.10) {
      const dNeckLo = sdTaperedCapsule(px, py, pz, 0.0, 1.00, fzOff + 0.02, neckMid[0], neckMid[1], neckMid[2], 0.166, 0.120, 1.22);
      const dNeckHi = sdTaperedCapsule(px, py, pz, neckMid[0], neckMid[1], neckMid[2], pollPos[0], pollPos[1] - 0.024, pollPos[2] - 0.020, 0.120, 0.076, 1.22);
      const dThroat = sdTaperedCapsule(px, py, pz, 0.0, 0.87, fzOff + 0.15, neckMid[0], neckMid[1] + 0.11, neckMid[2] + 0.074, 0.120, 0.062, 1.26);
      let dNeck = smin(dNeckLo, dNeckHi, 0.070);
      dNeck = smin(dNeck, dThroat, 0.056);
      if (!grazingPose && pz > fzOff + 0.08 && py > 0.72 && py < 1.42 && dNeck < 0.028 && dNeck > -0.038) {
        const tFade = smoothstepJS(fzOff + 0.08, fzOff + 0.26, pz)
                    * smoothstepJS(0.72, 0.84, py)
                    * (1.0 - smoothstepJS(1.28, 1.42, py));
        const furRidges = (vnoise3(px * 30.0, py * 11.0, pz * 28.0) - 0.44) * 0.013
                        + (vnoise3(px * 56.0, py * 20.0, pz * 56.0) - 0.50) * 0.005;
        dNeck -= furRidges * tFade;
      }
      d = d > 1e8 ? dNeck : smin(d, dNeck, 0.082);
    }

    // 3. BONY SCULPTED CERVID SKULL (planar cheeks, malar hollow, temporal fossa, throat-latch, tear pits & carved nostrils!)
    if (lbHead <= Math.min(d, lbMin + 0.18) + 0.06) {
      const dCran  = sdEllipsoid(px, py, pz, pCranium[0], pCranium[1], pCranium[2], 0.074, 0.068, 0.092);
      const dJaw   = sdEllipsoid(px, py, pz, pJaw[0], pJaw[1], pJaw[2], 0.064, 0.058, 0.078);
      const dMuz0  = sdTaperedCapsule(px, py, pz, pCranium[0], pCranium[1] - 0.004, pCranium[2] + 0.016, pSlope[0], pSlope[1], pSlope[2], 0.061, 0.049, 1.14);
      const dMuz1  = sdTaperedCapsule(px, py, pz, pSlope[0], pSlope[1], pSlope[2], pBridge[0], pBridge[1], pBridge[2], 0.049, 0.037, 1.16);
      const dMuz2  = sdTaperedCapsule(px, py, pz, pBridge[0], pBridge[1], pBridge[2], pNose[0], pNose[1], pNose[2], 0.036, 0.0272, 0.96);
      const dJawLn = sdTaperedCapsule(px, py, pz, pJaw[0], pJaw[1] - 0.006, pJaw[2], pLipLow[0], pLipLow[1], pLipLow[2], 0.048, 0.0205, 1.16);
      const dBrow  = sdEllipsoid(ax, py, pz, Math.abs(pBrowL[0]), pBrowL[1], pBrowL[2], 0.026, 0.015, 0.032);
      const dCheek = sdEllipsoid(ax, py, pz, Math.abs(pCheekL[0]), pCheekL[1], pCheekL[2], 0.022, 0.020, 0.038);
      const dPed   = sdEllipsoid(ax, py, pz, Math.abs(pPedL[0]), pPedL[1], pPedL[2], 0.025, 0.029, 0.025);

      let dHead = smin(dCran, dJaw, 0.032);
      dHead = smin(dHead, dMuz0, 0.026);
      dHead = smin(dHead, dMuz1, 0.024);
      dHead = smin(dHead, dMuz2, 0.020);
      dHead = smin(dHead, dJawLn, 0.020);
      dHead = smin(dHead, dBrow, 0.017);
      dHead = smin(dHead, dCheek, 0.018);
      dHead = smin(dHead, dPed, 0.017);

      // Negative-SDF bony facial planes & hollows:
      const dTearPit   = sdEllipsoid(ax, py, pz, Math.abs(pTearPitL[0]), pTearPitL[1], pTearPitL[2], 0.020, 0.016, 0.032);
      const dMalarHol  = sdEllipsoid(ax, py, pz, Math.abs(pMalarHolL[0]), pMalarHolL[1], pMalarHolL[2], 0.018, 0.018, 0.042);
      const dTempFossa = sdEllipsoid(ax, py, pz, Math.abs(pTempFossaL[0]), pTempFossaL[1], pTempFossaL[2], 0.018, 0.020, 0.028);
      const dNostril   = sdEllipsoid(ax, py, pz, Math.abs(pNostrilL[0]), pNostrilL[1], pNostrilL[2], 0.0086, 0.0076, 0.0092);
      dHead = smax(dHead, -dTearPit, 0.010);
      dHead = smax(dHead, -dMalarHol, 0.012);
      dHead = smax(dHead, -dTempFossa, 0.010);
      dHead = smax(dHead, -dNostril, 0.004);
      d = d > 1e8 ? dHead : smin(d, dHead, 0.038);

      // Crisp throat-latch hollow behind jaw angle separating clean jawline from neck!
      const dThroatLatch = sdEllipsoid(px, py, pz, pThroatHol[0], pThroatHol[1], pThroatHol[2], 0.068, 0.034, 0.036);
      d = smax(d, -dThroatLatch, 0.016);
    }

    // 4. ANATOMICALLY REBUILT FRONT LEGS (Shoulder -> Angled Humerus + Triceps -> Exposed Elbow -> Forearm ->
    //    Carpus + Accessory Carpal Bulge -> Tendon-Grooved Oval Metacarpal -> Fetlock -> 48 deg Pastern!)
    if (lbFront <= Math.min(d, lbMin + 0.18) + 0.08) {
      const fS  = px < 0 ? fStrideL : fStrideR;
      const shZ = fzOff + 0.04 + fS * 0.10;
      const eZ  = fzOff - 0.135 + fS * 0.22;
      const kZ  = fzOff - 0.050 + fS * 0.62;
      const fZ  = fzOff - 0.060 + fS * 0.88;
      const pZ  = fzOff - 0.005 + fS;

      const dPtShld = sdEllipsoid(ax, py, pz, fShldX * 0.92, 0.99, shZ, 0.068, 0.088, 0.082);
      const dHumer  = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.92, 0.99, shZ, fShldX * 0.95, 0.75, eZ, 0.062, 0.080, 0.040, 0.056);
      const dTricep = sdEllipsoid(ax, py, pz, fShldX * 0.94, 0.88, mix(shZ, eZ, 0.68) - 0.025, 0.044, 0.082, 0.054); // Triceps muscle belly!
      const dElbow  = sdEllipsoid(ax, py, pz, fShldX * 0.95, 0.752, eZ - 0.020, 0.034, 0.038, 0.046);                 // Exposed olecranon elbow!
      const dFArm   = sdOvalLimbCapsule(ax, py, pz, fShldX * 0.95, 0.75, eZ, fKneeX, 0.46, kZ, 0.041, 0.056, 0.019, 0.025);
      const dCarp   = sdEllipsoid(ax, py, pz, fKneeX, 0.46, kZ + 0.005, 0.021, 0.028, 0.027);
      const dAccCrp = sdEllipsoid(ax, py, pz, fKneeX, 0.455, kZ - 0.022, 0.012, 0.019, 0.016);                        // Posterior accessory carpal bone!
      const dMeta   = sdOvalLimbCapsule(ax, py, pz, fKneeX, 0.46, kZ, fFootX, 0.15, fZ, 0.0150, 0.0220, 0.0134, 0.0188);
      const dFFet   = sdEllipsoid(ax, py, pz, fFootX, 0.15, fZ - 0.005, 0.0180, 0.0215, 0.0235);
      const dFPast  = sdOvalLimbCapsule(ax, py, pz, fFootX, 0.15, fZ, fFootX, 0.044, pZ, 0.0160, 0.0195, 0.0176, 0.0215);

      let dFront = smin(dPtShld, dHumer, 0.028);
      dFront = smin(dFront, dTricep, 0.028);
      dFront = smin(dFront, dElbow, 0.020);
      dFront = smin(dFront, dFArm, 0.024);
      dFront = smin(dFront, dCarp, 0.012);
      dFront = smin(dFront, dAccCrp, 0.010);
      dFront = smin(dFront, dMeta, 0.014);
      dFront = smin(dFront, dFFet, 0.011);
      dFront = smin(dFront, dFPast, 0.011);

      // Authentic recessed lateral flexor-tendon groove along the metacarpal cannon (separates bone in front from tendon behind!)
      const dFrontGroove = sdTaperedCapsule(ax, py, pz, fKneeX + 0.016, 0.41, kZ - 0.006, fFootX + 0.015, 0.19, fZ - 0.006, 0.0072, 0.0062, 1.0);
      dFront = smax(dFront, -dFrontGroove, 0.004);
      d = d > 1e8 ? dFront : smin(d, dFront, 0.054);
    }

    // 5. ANATOMICALLY REBUILT REAR LEGS (Muscular Thigh -> Forward Stifle -> Gaskin + Taut Achilles Chord & Pre-Achilles Hollow ->
    //    Sharp Backward-Angled Hock -> Tendon-Grooved Metatarsal -> Fetlock -> 50 deg Sloped Pastern!)
    if (lbBack <= Math.min(d, lbMin + 0.18) + 0.09) {
      const bS  = px < 0 ? bStrideL : bStrideR;
      const stZ = bzOff + 0.17 + bS * 0.20;
      const hkZ = bzOff - 0.195 + bS * 0.56;
      const ftZ = bzOff - 0.095 + bS * 0.86;
      const psZ = bzOff - 0.040 + bS;

      const dThigh = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.86, 1.03, bzOff - 0.02, bHipX * 0.92, 0.80, stZ - 0.06, 0.106, 0.140, 0.070, 0.096);
      const dStif  = sdEllipsoid(ax, py, pz, bHipX * 0.88, 0.81, stZ, 0.062, 0.084, 0.092);
      const dGask  = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.92, 0.78, stZ - 0.08, bHockX, 0.50, hkZ + 0.014, 0.058, 0.082, 0.019, 0.029);
      const dAchil = sdOvalLimbCapsule(ax, py, pz, bHipX * 0.86, 0.78, bzOff - 0.14 + bS * 0.24, bHockX, 0.515, hkZ - 0.020, 0.022, 0.034, 0.011, 0.022);
      const dHock  = sdEllipsoid(ax, py, pz, bHockX, 0.505, hkZ - 0.010, 0.020, 0.037, 0.039);
      const dMetat = sdOvalLimbCapsule(ax, py, pz, bHockX, 0.50, hkZ, bFootX, 0.15, ftZ, 0.0165, 0.0255, 0.0140, 0.0198);
      const dBFet  = sdEllipsoid(ax, py, pz, bFootX, 0.15, ftZ - 0.006, 0.0182, 0.0215, 0.0235);
      const dBPast = sdOvalLimbCapsule(ax, py, pz, bFootX, 0.15, ftZ, bFootX, 0.044, psZ, 0.0162, 0.0195, 0.0176, 0.0215);

      let dBack = smin(dThigh, dStif, 0.044);
      dBack = smin(dBack, dGask, 0.036);
      dBack = smin(dBack, dAchil, 0.016);
      dBack = smin(dBack, dHock, 0.014);
      dBack = smin(dBack, dMetat, 0.015);
      dBack = smin(dBack, dBFet, 0.011);
      dBack = smin(dBack, dBPast, 0.011);

      // Concave pre-Achilles tendon hollow above the hock + recessed metatarsal flexor-tendon groove!
      const dAchilHollow = sdEllipsoid(ax, py, pz, bHockX + 0.034, 0.595, hkZ + 0.020, 0.030, 0.072, 0.029);
      const dRearGroove  = sdTaperedCapsule(ax, py, pz, bHockX + 0.017, 0.44, hkZ - 0.004, bFootX + 0.015, 0.19, ftZ - 0.006, 0.0078, 0.0064, 1.0);
      dBack = smax(dBack, -dAchilHollow, 0.011);
      dBack = smax(dBack, -dRearGroove, 0.004);
      d = d > 1e8 ? dBack : smin(d, dBack, 0.062);
    }

    return d;
  };

  const evalStagGradRaw = (x: number, y: number, z: number): [number, number, number] => {
    const e = 0.0022;
    const f1 = evalStagSDF(x + e, y - e, z - e);
    const f2 = evalStagSDF(x - e, y - e, z + e);
    const f3 = evalStagSDF(x - e, y + e, z - e);
    const f4 = evalStagSDF(x + e, y + e, z + e);
    const inv = 0.25 / e;
    return [
      (f1 - f2 - f3 + f4) * inv,
      (-f1 - f2 + f3 + f4) * inv,
      (-f1 + f2 - f3 + f4) * inv,
    ];
  };

  const classifyRig = (x: number, y: number, z: number, isHead: boolean): [number, number] => {
    const inNeckOrHead = isHead || (z > fzOff + 0.12 && y > 0.80) || (grazingPose && z > fzOff + 0.16);
    if (inNeckOrHead) {
      if (isHead) return [1, 1.0];
      const neckDist = Math.hypot(y - 1.00, z - (fzOff + 0.02));
      return [1, clamp(smoothstepJS(0.06, 0.62, neckDist) * 0.88, 0.0, 0.88)];
    }
    if (y < 0.88 && z > 0.06) {
      return [x < 0 ? 2 : 3, clamp((0.90 - y) / 0.86, 0.0, 1.0)];
    }
    if (y < 0.88 && z < -0.14) {
      return [x < 0 ? 4 : 5, clamp((0.90 - y) / 0.86, 0.0, 1.0)];
    }
    return [0, 0.0];
  };

  // =========================================================================
  // 2-LEVEL HIERARCHICAL WATERTIGHT SURFACE-VOXEL EXTRACTOR (ULTRA-FINE STAG!)
  // =========================================================================
  const xMin = -0.32, xMax = 0.32;
  const yMin =  0.04, yMax = grazingPose ? 1.32 : 1.76;
  const zMin = bzOff - 0.38, zMax = grazingPose ? 1.56 : 1.38;
  const B = 0.064;
  const nxB = Math.ceil((xMax - xMin) / B);
  const nyB = Math.ceil((yMax - yMin) / B);
  const nzB = Math.ceil((zMax - zMin) / B);

  const isSolo = detailMul >= 0.90;
  const subBody = isSolo ? 5 : 4; // 12.8 mm solo / 16.0 mm herd
  const subLeg  = isSolo ? 7 : 5; //  9.1 mm solo / 12.8 mm herd
  const subHead = isSolo ? 9 : 6; //  7.1 mm ultra-fine sculpted head solo / 10.7 mm herd

  const occupied = new Set<number>();
  const hashCell = (x: number, y: number, z: number, cell: number): number => {
    const ix = Math.floor((x + 2.0) / cell) & 1023;
    const iy = Math.floor((y + 1.0) / cell) & 1023;
    const iz = Math.floor((z + 2.0) / cell) & 1023;
    return ix + iy * 1024 + iz * 1048576;
  };

  for (let bx = 0; bx < nxB; ++bx) {
    const x0 = xMin + bx * B;
    const cx = x0 + B * 0.5;
    for (let by = 0; by < nyB; ++by) {
      const y0 = yMin + by * B;
      const cy0 = y0 + B * 0.5;
      for (let bz = 0; bz < nzB; ++bz) {
        const z0 = zMin + bz * B;
        const cz = z0 + B * 0.5;

        const dBlock = evalStagSDF(cx, cy0, cz);
        if (dBlock < -0.028 && dBlock > -0.072 && cy0 > 0.70) {
          const [ixW, iyW, izW] = xf(cx, cy0, cz);
          const inCol = cz > fzOff + 0.10 ? COL_STAG_NECK_DARK : (cz < bzOff - 0.10 ? COL_STAG_RUMP : COL_STAG_COAT_RICH);
          const shaded = scaleCol(inCol, 0.50);
          const [pk, rp] = classifyRig(cx, cy0, cz, false);
          b.push(ixW, iyW, izW, 0, 1, 0, shaded[0], shaded[1], shaded[2], pk, 0, 0.038 * sc, rp, seedTag, 0.20);
        }

        if (Math.abs(dBlock) > B * 1.35) continue;

        const hcB = localToHead(cx, cy0, cz);
        const blockNearHead = (hcB[2] > -0.14 && hcB[2] < hLen + 0.10 && Math.hypot(hcB[0], hcB[1]) < 0.20 && cy0 > (grazingPose ? 0.01 : 1.18));
        const blockLowerLeg = (!blockNearHead && cy0 < 0.80);
        const subDiv = blockNearHead ? subHead : (blockLowerLeg ? subLeg : subBody);
        const cell = B / subDiv;

        for (let ix = 0; ix < subDiv; ++ix) {
          const vx = x0 + (ix + 0.5) * cell;
          for (let iy = 0; iy < subDiv; ++iy) {
            const vy = y0 + (iy + 0.5) * cell;
            for (let iz = 0; iz < subDiv; ++iz) {
              const vz = z0 + (iz + 0.5) * cell;

              const d0 = evalStagSDF(vx, vy, vz);
              if (Math.abs(d0) > cell * 0.86) continue;

              let x = vx + (rng() - 0.5) * cell * 0.72;
              let y = vy + (rng() - 0.5) * cell * 0.72;
              let z = vz + (rng() - 0.5) * cell * 0.72;

              let dVal = evalStagSDF(x, y, z);
              let gx = 0.0, gy = 1.0, gz = 0.0;
              for (let it = 0; it < 3; ++it) {
                const gr = evalStagGradRaw(x, y, z);
                gx = gr[0]; gy = gr[1]; gz = gr[2];
                if (Math.abs(dVal) < 0.0008) break;
                const g2 = Math.max(gx * gx + gy * gy + gz * gz, 0.25);
                const step = dVal / g2;
                x -= step * gx;
                y -= step * gy;
                z -= step * gz;
                dVal = evalStagSDF(x, y, z);
              }
              if (Math.abs(dVal) > 0.008 || y < 0.042) continue;

              const dedupKey = hashCell(x, y, z, cell * 0.76);
              if (occupied.has(dedupKey)) continue;
              occupied.add(dedupKey);

              const nSurf = normalize3(gx, gy, gz);
              const hCoord = localToHead(x, y, z);
              const isHeadRegion = (hCoord[2] > -0.095 && Math.hypot(hCoord[0], hCoord[1]) < 0.155 && y > (grazingPose ? 0.02 : 1.20));
              const [partKind, rigParam] = classifyRig(x, y, z, isHeadRegion);

              // 3-TAP ANALYTICAL SDF CREASE AMBIENT OCCLUSION (2.8 cm, 7.2 cm, 16.0 cm -> crisp armpit/groin/throat/orbit depth!)
              const ao1 = clamp(evalStagSDF(x + nSurf[0] * 0.028, y + nSurf[1] * 0.028, z + nSurf[2] * 0.028) / 0.028, 0.0, 1.0);
              const ao2 = clamp(evalStagSDF(x + nSurf[0] * 0.072, y + nSurf[1] * 0.072, z + nSurf[2] * 0.072) / 0.072, 0.0, 1.0);
              const ao3 = clamp(evalStagSDF(x + nSurf[0] * 0.160, y + nSurf[1] * 0.160, z + nSurf[2] * 0.160) / 0.160, 0.0, 1.0);
              const sdfAO = mix(0.34, 1.0, clamp(ao1 * 0.50 + ao2 * 0.32 + ao3 * 0.18, 0.0, 1.0));

              // ===============================================================
              // BIOLOGICAL DIRECTIONAL FUR-GROWTH FLOW FIELD & LAYERED PELAGE!
              // ===============================================================
              let fDir: Vec3;
              if (isHeadRegion) {
                fDir = hCoord[1] > -0.005 ? headNormLocal(Math.sign(x) * 0.18, -0.20, 0.96) : headNormLocal(Math.sign(x) * 0.25, -0.45, -0.85);
              } else if (y < 0.78) {
                fDir = normalize3(Math.sign(x) * 0.08, -0.98, -0.16);
              } else if (z > fzOff + 0.06) {
                fDir = normalize3(Math.sign(x) * 0.16, -0.78, -0.60);
              } else {
                fDir = normalize3(Math.sign(x) * 0.12, -0.34, -0.93);
              }
              const dotFN = fDir[0] * nSurf[0] + fDir[1] * nSurf[1] + fDir[2] * nSurf[2];
              const furTan = normalize3(fDir[0] - nSurf[0] * dotFN, fDir[1] - nSurf[1] * dotFN, fDir[2] - nSurf[2] * dotFN);
              const furCross = normalize3(...cross3(nSurf, furTan));

              const uAlong  = x * furTan[0] + y * furTan[1] + z * furTan[2];
              const uAcross = x * furCross[0] + y * furCross[1] + z * furCross[2];
              const uDepth  = x * nSurf[0] + y * nSurf[1] + z * nSurf[2];

              // Multi-scale anisotropic directional hair fibers (fine guard hairs + soft layered clumps + organic coat patches)
              const strandFine  = fbm3(uAcross * 52.0, uAlong * 8.0, uDepth * 24.0) - 0.5;
              const tuftClump   = fbm3(uAcross * 19.0 + 3.1, uAlong * 5.0 - 1.7, uDepth * 14.0) - 0.5;
              const macroPelage = fbm3(x * 3.8, y * 3.8, z * 3.8) - 0.5;

              const normPerturb = isHeadRegion ? 0.15 : (y < 0.76 ? 0.18 : 0.27);
              const nFur = normalize3(
                nSurf[0] + furCross[0] * (strandFine * normPerturb) + furTan[0] * (tuftClump * normPerturb * 0.58),
                nSurf[1] + furCross[1] * (strandFine * normPerturb) + furTan[1] * (tuftClump * normPerturb * 0.58),
                nSurf[2] + furCross[2] * (strandFine * normPerturb) + furTan[2] * (tuftClump * normPerturb * 0.58)
              );

              const coatBlend = clamp(0.42 + strandFine * 0.58 + tuftClump * 0.36 + macroPelage * 0.24, 0.0, 1.0);
              let col = mixCol(COL_STAG_COAT_RICH, COL_STAG_COAT_WARM, coatBlend);
              col = scaleCol(col, 0.89 + (strandFine + 0.5) * 0.22);
              let sub = 0.24;
              let glyph = strandFine > 0.08 ? 12 : (strandFine < -0.08 ? 3 : (tuftClump > 0.04 ? 13 : 11));
              let finalN: Vec3 = nFur;

              // 1. Natural medium-brown dorsal back shading
              const dorsalM = smoothstepJS(0.56, 0.95, nSurf[1]) * (1.0 - smoothstepJS(bzOff - 0.18, bzOff - 0.28, z));
              col = mixCol(col, COL_STAG_BACK, dorsalM * 0.46);

              // 2. Subtle darker brown markings down lower legs + slight lighter inner leg transition
              if (y < 0.74) {
                const legAmt = smoothstepJS(0.74, 0.26, y);
                const frontTendonShade = smoothstepJS(0.10, 0.75, nSurf[2]) * 0.24 + 0.76;
                col = mixCol(col, COL_STAG_LEG_DARK, clamp(legAmt * frontTendonShade * 0.86, 0.0, 0.88));
                if (legAmt > 0.48) {
                  sub = 0.44;
                  glyph = 7;
                }
              }

              // 3. Naturally lighter warm brown belly / underside
              if (y > 0.70 && y < 0.98 && nSurf[1] < -0.22 && z > bzOff + 0.04 && z < fzOff + 0.14) {
                const bAmt = smoothstepJS(-0.22, -0.76, nSurf[1]);
                col = mixCol(col, COL_STAG_BELLY_LIGHT, bAmt * 0.85);
                sub = 0.26;
              }

              // 4. Slightly darker reddish-brown neck & layered coarse lower-throat hair
              if (z > fzOff - 0.08 && !isHeadRegion) {
                const neckZone = smoothstepJS(fzOff - 0.08, fzOff + 0.24, z) * smoothstepJS(0.68, 0.86, y);
                const lowerThroat = smoothstepJS(0.32, -0.35, nSurf[1]) * smoothstepJS(-0.12, 0.55, nSurf[2]);
                const lockStr = clamp(0.48 + strandFine * 0.88 + tuftClump * 0.58, 0.0, 1.0);
                let neckCol = mixCol(COL_STAG_NECK_DARK, COL_STAG_COAT_RICH, 0.25 * (1.0 - lowerThroat));
                const throatCol = mixCol(COL_STAG_THROAT_SHAG, COL_STAG_THROAT_TIP, smoothstepJS(0.50, 0.92, lockStr) * 0.64);
                neckCol = mixCol(neckCol, throatCol, lowerThroat * 0.80);
                col = mixCol(col, neckCol, clamp(neckZone * 0.88, 0.0, 0.90));
                if (neckZone > 0.40 && lowerThroat > 0.30) {
                  sub = 0.40;
                  glyph = lockStr > 0.54 ? 7 : 3;
                }
              }

              // 5. Distinctive light cream-buff rump mirror with soft natural border
              if (z < bzOff - 0.04 && y > 0.72) {
                const rumpNoise = (fbm3(x * 16, y * 16, z * 16) - 0.5) * 0.018;
                const rearFacing = smoothstepJS(-0.22, -0.62, nSurf[2]);
                const yT = clamp((y - 0.74) / 0.40, 0.0, 1.0);
                const shieldHalfW = 0.042 + Math.sin(safePow(yT, 0.78) * Math.PI) * 0.104;
                const absX = Math.abs(x) + rumpNoise;
                const inShield = (1.0 - smoothstepJS(shieldHalfW * 0.82, shieldHalfW * 1.12, absX))
                               * smoothstepJS(0.74, 0.82, y)
                               * (1.0 - smoothstepJS(1.10, 1.17, y))
                               * rearFacing;
                const latEdge = smoothstepJS(shieldHalfW * 0.92, shieldHalfW * 1.16, absX)
                              * (1.0 - smoothstepJS(shieldHalfW * 1.28, shieldHalfW * 1.62, absX))
                              * smoothstepJS(0.72, 0.82, y)
                              * (1.0 - smoothstepJS(1.02, 1.10, y))
                              * smoothstepJS(-0.10, -0.48, nSurf[2]);
                if (latEdge > 0.08) col = mixCol(col, COL_STAG_RUMP_EDGE, latEdge * 0.74);
                if (inShield > 0.08) {
                  col = mixCol(col, COL_STAG_RUMP, inShield * 0.94);
                  sub = 0.64;
                  glyph = 10;
                }
              }

              // 6. Sculpted head, greyish-brown muzzle, pebbled moist charcoal nose, philtrum cleft & comma nostrils!
              if (isHeadRegion) {
                const uH = clamp((hCoord[2] + 0.085) / (hLen + 0.085), 0.0, 1.0);
                const absHx = Math.abs(hCoord[0]);
                const hy = hCoord[1];

                col = mixCol(COL_STAG_FACE_CROWN, COL_STAG_FACE_CHEEK, clamp(smoothstepJS(0.20, 0.62, uH) * 0.72 + strandFine * 0.45, 0.0, 1.0));
                if (uH > 0.50) {
                  col = mixCol(col, COL_STAG_MUZZLE_GB, smoothstepJS(0.50, 0.86, uH) * 0.84);
                }
                if (hy > 0.002 && absHx < 0.028 && uH > 0.14 && uH < 0.88) {
                  col = mixCol(col, COL_STAG_FACE_CROWN, (1.0 - smoothstepJS(0.010, 0.028, absHx)) * 0.44);
                }

                // Subtle warm buff eyelid rim around deep-set eye sockets
                const dEyeOrb = Math.hypot((hCoord[2] - hLen * 0.30) * 1.0, (hy - 0.012) * 1.25);
                if (absHx > 0.038 && dEyeOrb < 0.036) {
                  const rimM = smoothstepJS(0.015, 0.023, dEyeOrb) * (1.0 - smoothstepJS(0.026, 0.036, dEyeOrb));
                  col = mixCol(col, COL_EYELID_BUFF, rimM * 0.60);
                }

                // Recessed preorbital lacrimal tear-gland slit
                const dTear = Math.hypot((hCoord[2] - hLen * 0.43) * 0.90, (hy - 0.001) * 2.4);
                if (absHx > 0.034 && dTear < 0.015) {
                  col = mixCol(col, COL_STAG_NOSE, (1.0 - dTear / 0.015) * 0.84);
                }

                // Moist textured dark charcoal-brown nose pad (rhinarium) + vertical philtrum cleft + carved comma nostrils!
                const noseFront = smoothstepJS(0.914, 0.952, uH);
                const noseUpper = smoothstepJS(-0.029, -0.019, hy) * (1.0 - smoothstepJS(-0.003, 0.007, hy));
                const noseW = hy > -0.020 ? 0.025 : 0.012;
                const noseMask = noseFront * noseUpper * (1.0 - smoothstepJS(noseW * 0.74, noseW * 1.12, absHx));
                if (noseMask > 0.26) {
                  const dNostril = Math.hypot((absHx - 0.0135) * 1.15, (hy - (-0.0135)) * 1.45);
                  const philtrum = (absHx < 0.0032 && hy < -0.016 && uH > 0.935);
                  if ((dNostril < 0.0080 && uH > 0.930) || philtrum) {
                    col = COL_STAG_NOSTRIL;
                    sub = 0.82;
                  } else {
                    const peb = (vnoise3(x * 260.0, y * 260.0, z * 260.0) - 0.5) * 0.25;
                    finalN = normalize3(nSurf[0] + peb, nSurf[1] + peb * 0.7, nSurf[2]);
                    col = mixCol(col, COL_STAG_NOSE, clamp(noseMask * 1.15, 0.0, 1.0));
                    sub = 0.95; // Wet reflective nose surface!
                  }
                  glyph = 0;
                } else {
                  const mouthSeam = smoothstepJS(0.76, 0.85, uH) * (1.0 - smoothstepJS(0.95, 0.99, uH))
                                  * (1.0 - smoothstepJS(0.002, 0.0085, Math.abs(hy - (-0.032))));
                  if (mouthSeam > 0.18) {
                    col = mixCol(col, COL_STAG_LIP_SPOT, mouthSeam * 0.80);
                  }
                  if (uH > 0.78 && hy < -0.028) {
                    const chinM = smoothstepJS(0.81, 0.91, uH) * (1.0 - smoothstepJS(0.014, 0.024, absHx));
                    const latLipSpot = smoothstepJS(0.80, 0.87, uH) * (1.0 - smoothstepJS(0.92, 0.97, uH))
                                     * smoothstepJS(0.012, 0.019, absHx) * (1.0 - smoothstepJS(0.023, 0.032, absHx))
                                     * smoothstepJS(-0.044, -0.031, hy);
                    if (chinM > 0.14) {
                      col = mixCol(col, COL_STAG_CHIN_PALE, chinM * 0.80);
                      sub = 0.62;
                      glyph = 10;
                    }
                    if (latLipSpot > 0.14) {
                      col = mixCol(col, COL_STAG_LIP_SPOT, latLipSpot * 0.84);
                      sub = 0.44;
                    }
                  }
                }
              }

              // Apply 3-tap analytical SDF crease AO cleanly to fur albedo
              if (sub < 0.85) {
                col = scaleCol(col, sdfAO);
              }

              // Subtle continuous directional fur shag relief along lower neck/throat
              let sx = x, sy2 = y, sz = z;
              if (z > fzOff + 0.06 && !isHeadRegion && nSurf[1] < 0.12 && y > 0.72 && y < 1.40) {
                const shag = fbm3(uAcross * 22.0, uAlong * 8.0, uDepth * 20.0) * 0.012;
                sx += nSurf[0] * shag;
                sy2 += (nSurf[1] - 0.50) * shag;
                sz += nSurf[2] * shag;
              }

              const [r, g, bl] = jitterCol(col, rng, 0.009);
              const [pxW, pyW, pzW] = xf(sx, sy2, sz);
              const [nxW, nyW, nzW] = xfn(finalN[0], finalN[1], finalN[2]);
              const ptSz = cell * (isHeadRegion ? 2.22 : (blockLowerLeg ? 2.26 : 2.34));
              b.push(pxW, pyW, pzW, nxW, nyW, nzW, r, g, bl, partKind, glyph, ptSz * sc, rigParam, seedTag, sub);
            }
          }
        }
      }
    }
  }

  // Tight blended directional lower-neck & throat hair drape (layered deer hair — zero floating dots!)
  if (!grazingPose) {
    const fringeCount = Math.round(250 * detailMul);
    const ptSc = (1.0 / Math.sqrt(Math.max(0.65, detailMul))) * sc;
    for (let il = 0; il < fringeCount; ++il) {
      const uNeck = rng();
      const ang = (rng() - 0.5) * Math.PI * 0.64;
      const baseY = mix(0.78, 1.32, uNeck);
      const baseZ = mix(fzOff + 0.22, pollPos[2] - 0.10, uNeck) + Math.cos(ang) * mix(0.13, 0.078, uNeck);
      const baseX = Math.sin(ang) * mix(0.128, 0.072, uNeck);

      let rx = baseX, ry = baseY, rz = baseZ;
      for (let it = 0; it < 3; ++it) {
        const dv = evalStagSDF(rx, ry, rz);
        const gr = evalStagGradRaw(rx, ry, rz);
        const g2 = Math.max(gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2], 0.25);
        rx -= (dv / g2) * gr[0];
        ry -= (dv / g2) * gr[1];
        rz -= (dv / g2) * gr[2];
      }
      if (Math.abs(evalStagSDF(rx, ry, rz)) > 0.014) continue;
      const rn = normalize3(...evalStagGradRaw(rx, ry, rz));
      if (rn[1] > 0.08) continue;

      const lockLen = mix(0.028, 0.017, uNeck) * (0.75 + 0.45 * rng());
      const [pk, rp] = classifyRig(rx, ry, rz, false);
      const tipWarm = 0.22 + 0.36 * rng();
      for (let k = 0; k < 5; ++k) {
        const ft = k / 4;
        const lx = rx + rn[0] * lockLen * ft * 0.30;
        const ly = ry + (rn[1] * 0.20 - 0.92) * lockLen * (ft * 0.72 + ft * ft * 0.28);
        const lz = rz + (rn[2] * 0.40 + 0.10) * lockLen * ft;
        let lCol = mixCol(COL_STAG_THROAT_SHAG, COL_STAG_NECK_DARK, clamp(0.32 + ft * 0.68, 0.0, 1.0));
        lCol = mixCol(lCol, COL_STAG_THROAT_TIP, ft * tipWarm * 0.36);
        lCol = jitterCol(lCol, rng, 0.008);
        const [pxW, pyW, pzW] = xf(lx, ly, lz);
        const [nxW, nyW, nzW] = xfn(rn[0], rn[1] - 0.22 * ft, rn[2]);
        const sz = mix(0.0178, 0.0110, ft) * ptSc;
        b.push(pxW, pyW, pzW, nxW, nyW, nzW, lCol[0], lCol[1], lCol[2], pk, 7, sz, rp, seedTag, 0.40);
      }
    }
  }

  // =========================================================================
  // FINE SCULPTED ANATOMICAL FEATURES MOUNTED FLUSH ON THE STAG SKULL & BODY
  // =========================================================================

  // 1. REALISTIC LATERAL DARK-BROWN DEER EYES (HORIZONTAL UNGULATE PUPIL + UPPER & LOWER EYELIDS!)
  const eyeZ = hLen * 0.30;
  for (const side of [-1, 1]) {
    let ex = side * 0.068;
    const ey = 0.012;
    for (let it = 0; it < 6; ++it) {
      const loc = headToLocal(ex, ey, eyeZ);
      const dv = evalStagSDF(loc[0], loc[1], loc[2]);
      ex -= side * dv * 0.85;
    }
    const eyeR = 0.0205;
    const eYaw = side * 0.68;
    const ec = Math.cos(eYaw), es = Math.abs(Math.sin(eYaw));
    const rings = [
      { fx: 0.36, fy: 0.18, n: 12, col: [0.003, 0.002, 0.003] as Vec3, sub: 0.99, out: 0.0062 },
      { fx: 0.62, fy: 0.50, n: 20, col: [0.020, 0.010, 0.005] as Vec3, sub: 0.98, out: 0.0052 },
      { fx: 0.90, fy: 0.78, n: 28, col: [0.056, 0.028, 0.012] as Vec3, sub: 0.97, out: 0.0034 },
      { fx: 1.12, fy: 0.94, n: 36, col: [0.016, 0.011, 0.009] as Vec3, sub: 0.30, out: 0.0014 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const dy = Math.sin(a) * eyeR * rg.fy;
        const du = Math.cos(a) * eyeR * rg.fx;
        const dx = side * (rg.out * ec) - side * du * es;
        const dz = rg.out * es + du * ec;
        const loc = headToLocal(ex + dx, ey + dy, eyeZ + dz);
        const nLoc = headNormLocal(side * ec, dy * 14.0, es + 0.32);
        const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
        const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 1, 0, 0.0070 * sc, 1.0, seedTag, rg.sub);
      }
    }
    // Sculpted overhanging upper eyelid hood + subtle lower eyelid rim
    for (let k = 0; k <= 14; ++k) {
      const f = k / 14;
      const aU = mix(0.12 * Math.PI, 0.88 * Math.PI, f);
      const dyU = Math.sin(aU) * eyeR * 0.90 + 0.0020;
      const duU = Math.cos(aU) * eyeR * 1.18;
      const locU = headToLocal(ex + side * (0.0044 * ec) - side * duU * es, ey + dyU, eyeZ + 0.0044 * es + duU * ec);
      const nLocU = headNormLocal(side * ec * 0.8, 0.48, es * 0.7);
      const [pxU, pyU, pzU] = xf(locU[0], locU[1], locU[2]);
      const [nxU, nyU, nzU] = xfn(nLocU[0], nLocU[1], nLocU[2]);
      const uCol = jitterCol(COL_STAG_FACE_CROWN, rng, 0.008);
      b.push(pxU, pyU, pzU, nxU, nyU, nzU, uCol[0], uCol[1], uCol[2], 1, 12, 0.0072 * sc, 1.0, seedTag, 0.28);

      const aL = mix(1.14 * Math.PI, 1.86 * Math.PI, f);
      const dyL = Math.sin(aL) * eyeR * 0.92 - 0.0014;
      const duL = Math.cos(aL) * eyeR * 1.14;
      const locL = headToLocal(ex + side * (0.0032 * ec) - side * duL * es, ey + dyL, eyeZ + 0.0032 * es + duL * ec);
      const nLocL = headNormLocal(side * ec * 0.8, -0.35, es * 0.7);
      const [pxL, pyL, pzL] = xf(locL[0], locL[1], locL[2]);
      const [nxL, nyL, nzL] = xfn(nLocL[0], nLocL[1], nLocL[2]);
      const lCol = jitterCol(COL_EYELID_BUFF, rng, 0.008);
      b.push(pxL, pyL, pzL, nxL, nyL, nzL, lCol[0], lCol[1], lCol[2], 1, 12, 0.0064 * sc, 1.0, seedTag, 0.28);
    }
    // Crisp wet sky reflection catchlight on upper-front cornea
    const cLoc = headToLocal(ex + side * 0.0068 * ec, ey + 0.0038, eyeZ + 0.0068 * es + 0.0026);
    const [cx, cy2, cz] = xf(cLoc[0], cLoc[1], cLoc[2]);
    b.push(cx, cy2, cz, side * 0.55, 0.55, 0.62, 0.94, 0.96, 1.00, 1, 0, 0.0046 * sc, 1.0, seedTag, 0.99);
  }

  // 2. LARGE POINTED ELONGATED EARS WITH 3D INNER-EAR CARTILAGE RIDGES & FINE MARGIN HAIRS
  const earLen = 0.206;
  const earMaxW = 0.100;
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const eRoot: Vec3 = [side * 0.060, 0.032, -0.044];
    const eDir = isLeft
      ? normalize3(-0.79, 0.45, 0.41)
      : normalize3( 0.88, 0.36, 0.31);
    const rawCup: Vec3 = isLeft ? [-0.20, -0.04, 0.98] : [0.30, -0.10, 0.95];
    const dotCD = rawCup[0] * eDir[0] + rawCup[1] * eDir[1] + rawCup[2] * eDir[2];
    const eCup = normalize3(rawCup[0] - eDir[0] * dotCD, rawCup[1] - eDir[1] * dotCD, rawCup[2] - eDir[2] * dotCD);
    const eWid = normalize3(...cross3(eCup, eDir));

    const uSteps = Math.round(36 * Math.max(0.75, detailMul));
    const vSteps = Math.round(20 * Math.max(0.75, detailMul));
    const earPtSz = (0.0126 / Math.sqrt(Math.max(0.68, detailMul))) * sc;

    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps;
      const env = u < 0.28
        ? mix(0.32, 1.0, safePow(u / 0.28, 0.72))
        : safePow(Math.sin(clamp((1.0 - u) / 0.72, 0.0, 1.0) * Math.PI * 0.5), 0.82);
      const halfW = earMaxW * 0.5 * Math.max(0.05, env);
      const arch = Math.sin(u * Math.PI) * 0.011;

      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = (iv / vSteps) * 2.0 - 1.0;
        const absV = Math.abs(v);
        const ridgeFold = Math.cos(v * Math.PI * 2.5) * 0.0038 * (1.0 - absV) * Math.sin(u * Math.PI);
        const cupDepth = (1.0 - v * v) * 0.022 * Math.sin(clamp(0.10 + u * 0.90, 0.0, 1.0) * Math.PI) - ridgeFold;
        const hx0 = eRoot[0] + eDir[0] * (u * earLen) + eWid[0] * (v * halfW) - eCup[0] * (cupDepth - arch);
        const hy0 = eRoot[1] + eDir[1] * (u * earLen) + eWid[1] * (v * halfW) - eCup[1] * (cupDepth - arch);
        const hz0 = eRoot[2] + eDir[2] * (u * earLen) + eWid[2] * (v * halfW) - eCup[2] * (cupDepth - arch);

        for (const surf of [1, -1]) {
          const thk = surf * mix(0.0066, 0.0025, u);
          const loc = headToLocal(hx0 + eCup[0] * thk, hy0 + eCup[1] * thk, hz0 + eCup[2] * thk);
          const nLoc = headNormLocal(
            eCup[0] * surf + eWid[0] * (v * 0.30 + (surf > 0 ? Math.sin(v * Math.PI * 2.5) * 0.18 : 0.0)),
            eCup[1] * surf + eWid[1] * (v * 0.30 + (surf > 0 ? Math.sin(v * Math.PI * 2.5) * 0.18 : 0.0)),
            eCup[2] * surf + eWid[2] * (v * 0.30 + (surf > 0 ? Math.sin(v * Math.PI * 2.5) * 0.18 : 0.0))
          );
          const [px, py, pz] = xf(loc[0], loc[1], loc[2]);
          const [nx, ny, nz] = xfn(nLoc[0], nLoc[1], nLoc[2]);

          const rimDark = smoothstepJS(0.80, 1.0, u) * 0.74 + smoothstepJS(0.84, 0.99, absV) * 0.64;
          const paleFringe = smoothstepJS(0.42, 0.76, absV) * (1.0 - smoothstepJS(0.84, 0.96, absV)) * (1.0 - smoothstepJS(0.74, 0.92, u));
          const baseTuft = (1.0 - smoothstepJS(0.18, 0.52, u)) * (1.0 - smoothstepJS(0.38, 0.85, absV)) * 0.62;
          const ridgeLight = surf > 0 ? (0.86 + Math.max(0.0, Math.cos(v * Math.PI * 2.5)) * 0.18) : 1.0;
          const innerShade = surf > 0 ? mix(0.72, 1.0, absV * 0.45 + u * 0.55) * ridgeLight : 1.0;

          let col: Vec3;
          if (surf > 0) {
            col = mixCol(COL_STAG_EAR_PINK, COL_STAG_EAR_HAIR, clamp(paleFringe * 0.90 + baseTuft, 0.0, 0.94));
            col = scaleCol(mixCol(col, COL_STAG_FACE_CROWN, clamp(rimDark, 0.0, 0.86)), innerShade);
          } else {
            col = mixCol(COL_STAG_EAR_BACK, COL_STAG_FACE_CROWN, clamp(rimDark * 0.7 + 0.16, 0.0, 0.90));
          }
          col = jitterCol(col, rng, 0.010);
          b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 1, surf > 0 ? 10 : 12, earPtSz, 1.0, seedTag, surf > 0 ? 0.60 : 0.28);
        }
      }
    }
  }

  // 3. REFINED 12-POINT HARD-BONE ROYAL ANTLERS (OVAL GROOVED BEAMS + NORMAL RELIEF + FORK WEBS + BURRS!)
  const xfAntler = (lx: number, ly: number, lz: number): Vec3 => {
    const hl = headToLocal(lx, ly, lz);
    return xf(hl[0], hl[1], hl[2]);
  };
  addRoyalStagAntlerRack(b, rng, [0.0, 0.028, -0.014], xfAntler, sc, seedTag, detailMul);

  // 4. SHORT NATURAL DEER TAIL (REDDISH-BROWN UPPER SURFACE, PALE UNDERSIDE)
  const tailZ0 = bzOff - 0.190;
  addSmoothOrganicSplineTube(
    b, rng,
    [xf(0.0, 1.055, tailZ0), xf(0.0, 0.972, tailZ0 - 0.052), xf(0.0, 0.892, tailZ0 - 0.044)],
    [0.042 * sc, 0.034 * sc, 0.012 * sc],
    [0.025 * sc, 0.020 * sc, 0.010 * sc],
    0, 0.0, 0.0,
    (t, _ca, sa) => {
      const upperCol = mixCol(COL_STAG_COAT_RICH, COL_STAG_COAT_WARM, 0.30 + t * 0.25);
      return {
        col: sa > -0.10 ? upperCol : COL_STAG_RUMP,
        sub: sa > -0.10 ? 0.26 : 0.64,
        glyph: 12,
      };
    },
    0.007 * sc, (0.0175 / Math.sqrt(Math.max(0.68, detailMul))) * sc, seedTag, 0.0, true
  );

  // 5. FOUR ANATOMICALLY COMPLETE CLOVEN HOOVES + REAR DEWCLAWS GROUNDED AT y = 0.000!
  addRoyalStagClovenHoof(b, rng, xf(-fFootX, 0.000, fzOff - 0.005 + fStrideL), yawRad, sc, 2, seedTag);
  addRoyalStagClovenHoof(b, rng, xf( fFootX, 0.000, fzOff - 0.005 + fStrideR), yawRad, sc, 3, seedTag);
  addRoyalStagClovenHoof(b, rng, xf(-bFootX, 0.000, bzOff - 0.040 + bStrideL), yawRad, sc, 4, seedTag);
  addRoyalStagClovenHoof(b, rng, xf( bFootX, 0.000, bzOff - 0.040 + bStrideR), yawRad, sc, 5, seedTag);
}

export function generateRedDeerScene(seed: number, view: RedDeerView): GeneratedRedDeerCloud {
  const b = new PointCloudBuilder();
  if (view === 'stag') {
    appendRoyalStag(b, seed, 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'hind') {
    appendRedDeer(b, seed, 'hind', 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else if (view === 'fawn') {
    appendRedDeer(b, seed, 'fawn', 0.0, 0.0, 0.0, 0.0, false, 1.0, 0.0);
  } else {
    appendRoyalStag(b, seed + 1, -0.95, 0.0,  0.20,  0.35, false, 0.72, 0.00);
    appendRedDeer(b, seed + 2, 'hind',  0.65, 0.0, -0.45, -0.65, true,  0.68, 0.30);
    appendRedDeer(b, seed + 3, 'hind',  1.45, 0.0,  0.55, -1.25, false, 0.68, 0.60);
    appendRedDeer(b, seed + 4, 'fawn',  0.25, 0.0,  0.78, -0.30, false, 0.72, 0.90);
  }
  return b.build(seed);
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SEASONAL MOLTING + ARTICULATED RIG + 128 PX CLOSE-UP FREEZE!)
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
uniform float uStudioMode;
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
  vec3 col = mix(uHorizonCol, uZenithCol, pow(max(h, 0.0001), 0.62));
  float cloud = noise2(vec2(vUv.x * 4.0 + uTime * 0.010, vUv.y * 2.4)) * 0.65
              + noise2(vec2(vUv.x * 8.5 - uTime * 0.014, vUv.y * 5.0)) * 0.35;
  float cMask = smoothstep(0.58, 0.84, cloud) * smoothstep(0.25, 0.70, h) * (1.0 - smoothstep(0.90, 1.0, h));
  col = mix(col, mix(uHorizonCol * 1.15, vec3(0.97, 0.98, 1.0), 0.40), cMask * 0.24);
  float sunGlow = pow(max(dot(normalize(vec3(vUv.x * 2.0 - 1.0, vUv.y * 1.2 - 0.1, 1.0)), normalize(uSunDir)), 0.0001), 14.0);
  col += uSunCol * sunGlow * 0.16;
  col = mix(col, vec3(1.0, 1.0, 1.0), uStudioMode);
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;


const SHADOW_VS = `#version 300 es
precision highp float;
uniform mat4 uViewProj;
uniform vec2 uCenterXZ;
uniform float uHalfExtent;
out vec2 vWorldXZ;
void main() {
  vec2 corners[6] = vec2[6](
    vec2(-1.0, -1.0), vec2( 1.0, -1.0), vec2( 1.0,  1.0),
    vec2(-1.0, -1.0), vec2( 1.0,  1.0), vec2(-1.0,  1.0)
  );
  vec2 xz = uCenterXZ + corners[gl_VertexID] * uHalfExtent;
  vWorldXZ = xz;
  gl_Position = uViewProj * vec4(xz.x, 0.001, xz.y, 1.0);
}
`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vWorldXZ;
uniform vec2 uHoofFL;
uniform vec2 uHoofFR;
uniform vec2 uHoofBL;
uniform vec2 uHoofBR;
uniform vec2 uBodyXZ;
uniform vec2 uSunShift;
uniform float uLiftFade;
uniform float uStudioMode;
uniform float uIsHerd;
out vec4 outColor;

float hoofShadow(vec2 p, vec2 c) {
  vec2 d = (p - c) / vec2(0.072, 0.095);
  float r2 = dot(d, d);
  float core = exp(-r2 * 2.2) * 0.56;
  vec2 ds = (p - (c + uSunShift * 0.08)) / vec2(0.125, 0.165);
  float penumbra = exp(-dot(ds, ds) * 1.35) * 0.22;
  return core + penumbra;
}

void main() {
  float s = 0.0;
  if (uIsHerd > 0.5) {
    // Soft grounded shadow pool under the 4 herd deer
    vec2 c0 = (vWorldXZ - vec2(-0.95,  0.20)) / vec2(0.55, 0.85);
    vec2 c1 = (vWorldXZ - vec2( 0.65, -0.45)) / vec2(0.52, 0.72);
    vec2 c2 = (vWorldXZ - vec2( 1.45,  0.55)) / vec2(0.52, 0.72);
    vec2 c3 = (vWorldXZ - vec2( 0.25,  0.78)) / vec2(0.36, 0.48);
    s = exp(-dot(c0, c0) * 1.8) * 0.34
      + exp(-dot(c1, c1) * 1.8) * 0.30
      + exp(-dot(c2, c2) * 1.8) * 0.30
      + exp(-dot(c3, c3) * 1.8) * 0.26;
  } else {
    float h = max(max(hoofShadow(vWorldXZ, uHoofFL), hoofShadow(vWorldXZ, uHoofFR)),
                  max(hoofShadow(vWorldXZ, uHoofBL), hoofShadow(vWorldXZ, uHoofBR)));
    // Soft torso cast shadow shifted naturally along -uSunDir.xz
    vec2 bp = (vWorldXZ - (uBodyXZ + uSunShift * 0.52)) / vec2(0.34, 0.76);
    float bodyS = exp(-dot(bp, bp) * 1.45) * 0.24;
    s = clamp(h * uLiftFade + bodyS * mix(0.45, 1.0, uLiftFade), 0.0, 0.68);
  }
  if (s < 0.008) discard;
  vec3 shadowTint = mix(vec3(0.06, 0.08, 0.11), vec3(0.08, 0.08, 0.10), uStudioMode);
  float alphaMul = mix(0.68, 0.48, uStudioMode);
  outColor = vec4(shadowTint, s * alphaMul);
}
`;

const RED_DEER_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr;
layout(location = 4) in vec2 aLife;

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform float uWinterAmt;
uniform float uAutumnAmt;
uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform vec3 uNeckPivot;
uniform vec3 uHeadPivot;
uniform vec2 uLegPivotYZ;
uniform float uLegPivotY;
uniform float uNeckPitch;
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uFrontLegL;
uniform float uFrontLegR;
uniform float uBackLegL;
uniform float uBackLegR;
uniform float uIsHerd;
uniform float uStillFreeze;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vSubTag;

float safePow(float x, float e) {
  return x > 0.0 ? pow(x, e) : 0.0;
}
vec3 safePow3(vec3 v, vec3 e) {
  return vec3(safePow(v.x, e.x), safePow(v.y, e.y), safePow(v.z, e.z));
}
vec3 rotX(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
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

  // Authentic seasonal molting: summer reddish-chestnut -> autumn deep copper -> winter thick grey-brown (10973_2.jpg!)
  float isMainCoat = 1.0 - smoothstep(0.32, 0.36, subTag);
  if (isMainCoat > 0.08) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 winterGreyBrown = mix(vec3(luma * 0.94, luma * 0.84, luma * 0.72), albedo * vec3(0.62, 0.70, 0.76), 0.34);
    vec3 autumnCopper = albedo * vec3(0.90, 0.82, 0.75);
    vec3 seasonal = mix(albedo, autumnCopper, uAutumnAmt);
    seasonal = mix(seasonal, winterGreyBrown, uWinterAmt);
    albedo = mix(albedo, seasonal, isMainCoat);
  }
  float isMane = smoothstep(0.36, 0.40, subTag) * (1.0 - smoothstep(0.46, 0.52, subTag));
  if (isMane > 0.1 && uWinterAmt > 0.05) {
    albedo = mix(albedo, albedo * vec3(0.88, 0.90, 0.94) + vec3(0.015), uWinterAmt * 0.45 * isMane);
  }

  if (uIsHerd > 0.5) {
    float breath = sin(uTime * 1.6 + animSeed * 6.28) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.35, 1.15, pos.y);
  } else {
    float breath = sin(uTime * 1.7) * 0.005 * activeM;
    pos.y += breath * smoothstep(0.40, 1.25, pos.y);

    if (part > 0.5 && part < 1.5) {
      float w = clamp(rig, 0.0, 1.0);
      if (w > 0.85) {
        vec3 hp = pos - uHeadPivot;
        float hw = smoothstep(0.85, 1.0, w);
        hp = rotY(rotX(hp, uHeadPitch * hw), uHeadYaw * hw);
        N = rotY(rotX(N, uHeadPitch * hw), uHeadYaw * hw);
        pos = hp + uHeadPivot;
      }
      vec3 np = pos - uNeckPivot;
      np = rotX(np, uNeckPitch * w);
      N = rotX(N, uNeckPitch * w);
      pos = np + uNeckPivot;
    } else if (part > 1.5) {
      bool isFront = (part < 3.5);
      float ang = (part < 2.5) ? uFrontLegL : ((part < 3.5) ? uFrontLegR : ((part < 4.5) ? uBackLegL : uBackLegR));
      float swingW = smoothstep(0.10, 0.42, rig);
      vec3 lp = pos - vec3(0.0, uLegPivotY, isFront ? uLegPivotYZ.x : uLegPivotYZ.y);
      float lowerFold = max(0.0, -ang) * 0.34 * rig * rig;
      lp = rotX(lp, ang * swingW + lowerFold);
      N = rotX(N, ang * swingW);
      pos = lp + vec3(0.0, uLegPivotY, isFront ? uLegPivotYZ.x : uLegPivotYZ.y);
    }

    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(N, uBodyAngles.y), uBodyAngles.x));
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.48) / 1.48, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);
  float fresnel = safePow(1.0 - ndv, 2.5);

  // Material separation: anisotropic combed fur vs dry fluted bone vs satin keratin hooves vs glossy wet eyes/nose!
  float isGloss   = smoothstep(0.93, 0.97, subTag);
  float isKeratin = smoothstep(0.86, 0.91, subTag) * (1.0 - isGloss);
  float isBone    = smoothstep(0.58, 0.64, subTag) * (1.0 - smoothstep(0.76, 0.82, subTag));
  float isFur     = (1.0 - isGloss) * (1.0 - isKeratin) * (1.0 - isBone);

  // Kajiya-Kay-style anisotropic hair sheen along biological fur-growth flow (zero extra vertex attrs!)
  vec3 flowRef = (part > 1.5) ? vec3(0.0, -0.98, -0.18) : vec3(0.0, -0.44, -0.90);
  vec3 furT = flowRef - N * dot(flowRef, N);
  float tLen = length(furT);
  furT = (tLen > 0.001) ? (furT / tLen) : vec3(0.0, 0.0, -1.0);
  // Subtle cuticle tilt shift along surface normal for natural wild-coat sheen band
  vec3 shiftedT = normalize(furT + N * 0.14);
  float tdh = clamp(dot(shiftedT, H), -1.0, 1.0);
  float sinTH = sqrt(max(1.0 - tdh * tdh, 0.0));
  float anisoSheen = isFur * safePow(sinTH, 18.0) * 0.095 * smoothstep(-0.08, 0.58, rawNdl);

  // Crisp specular strictly isolated to wet eyes/moist nose, satin hoof keratin, and dry weathered bone
  float spec = (isGloss * 1.22 + isKeratin * 0.44 + isBone * 0.15) * safePow(ndh, mix(28.0, 132.0, isGloss));
  float furRim = isFur * fresnel * 0.19 * max(L.y + 0.35, 0.0) * smoothstep(-0.25, 0.65, rawNdl);
  // Subtle warm fur subsurface scattering near grazing terminator
  float furScatter = isFur * smoothstep(-0.35, 0.20, rawNdl) * (1.0 - smoothstep(0.20, 0.75, rawNdl)) * 0.095;
  float groundAO = mix(0.80, 1.0, smoothstep(0.0, 0.44, pos.y));

  vec3 hemi = mix(vec3(0.072, 0.080, 0.060), uSkyCol * 0.46 + vec3(0.05, 0.06, 0.07), N.y * 0.5 + 0.5) * 0.62 * groundAO;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.20);
  vec3 lit = albedo * (hemi + direct)
           + albedo * vec3(1.18, 0.88, 0.62) * furScatter * uSunCol
           + mix(albedo * 1.42 + vec3(0.03), vec3(1.0, 0.97, 0.92), 0.30) * anisoSheen * uSunCol
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.12, 1.02, 0.88) * furRim * uSunCol;

  lit = lit / (lit + vec3(0.70));
  vColor = safePow3(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.08);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.28, 1.0, smoothstep(0.55, 2.20, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const RED_DEER_FS = `#version 300 es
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
    float ink = textureLod(uAtlas, vec2(u, v), 0.0).r * glyphMask;
    float edgeShade = 1.0 - smoothstep(0.15, 0.244, r2) * 0.05;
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

export class RedDeerLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RedDeerLabState) => void;
  private skyProg: WebGLProgram;
  private shadowProg: WebGLProgram;
  private deerProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.88;
  private camPitch = 0.14;
  private camDist = 3.95;
  private camTarget: Vec3 = [0.0, 1.08, 0.08];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RedDeerLabState = {
    seed: 20261218,
    view: 'stag',
    behavior: 'alert',
    season: 'summer',
    timePreset: 'golden',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RedDeerLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.shadowProg = compileProgram(gl, SHADOW_VS, SHADOW_FS);
    this.deerProg = compileProgram(gl, RED_DEER_VS, RED_DEER_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.45, 11.0);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.45, 11.0);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRedDeerScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = RED_DEER_STRIDE * 4;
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

  setView(view: RedDeerView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setBehavior(b: RedDeerBehavior): void {
    this.state.behavior = b;
    this.onState({ ...this.state });
  }

  setSeason(s: RedDeerSeason): void {
    this.state.season = s;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RedDeerAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setTimePreset(t: RedDeerTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: RedDeerCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private getArchetype(): DeerArchetype {
    return this.state.view === 'fawn' ? 'fawn' : (this.state.view === 'hind' ? 'hind' : 'stag');
  }

  private getScale(): number {
    return getArchetypeSpec(this.getArchetype()).sc;
  }

  private applyCamPreset(c: RedDeerCamPreset): void {
    const isHerd = this.state.view === 'herd';
    const isStag = this.state.view === 'stag';
    const arch = this.getArchetype();
    const sc = getArchetypeSpec(arch).sc;
    const poll = isStag ? getStagPollPos(false) : getPollPos(arch, false);
    const cy = isHerd ? 0.95 : (isStag ? 1.15 : 0.86 * sc);
    const baseDist = isHerd ? 6.4 : (isStag ? 4.15 : 3.25 * sc);
    if (c === 'front') {
      this.camYaw = 0.00; this.camPitch = 0.05; this.camDist = baseDist * 0.96;
      this.camTarget = [0.0, cy, 0.14 * sc];
    } else if (c === 'side') {
      // Full-body left-side profile
      this.camYaw = -Math.PI * 0.5; this.camPitch = 0.04; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.02 * sc];
    } else if (c === 'right') {
      // Full-body right-side profile
      this.camYaw = Math.PI * 0.5; this.camPitch = 0.04; this.camDist = baseDist;
      this.camTarget = [0.0, cy, 0.02 * sc];
    } else if (c === 'rear') {
      // Direct rear view (rump mirror, tail & antlers)
      this.camYaw = Math.PI; this.camPitch = 0.05; this.camDist = baseDist * 0.98;
      this.camTarget = [0.0, cy, -0.10 * sc];
    } else if (c === 'rear34') {
      // Rear three-quarter view
      this.camYaw = 2.42; this.camPitch = 0.10; this.camDist = baseDist * 1.02;
      this.camTarget = [0.0, cy, -0.05 * sc];
    } else if (c === 'dorsal') {
      this.camYaw = 2.65; this.camPitch = 0.62; this.camDist = baseDist * 1.04;
      this.camTarget = [0.0, cy * 0.92, 0.0];
    } else if (c === 'portrait') {
      // Head & 12-point Royal Antlers close-up
      this.camYaw = 0.44; this.camPitch = 0.06; this.camDist = (isStag ? 1.72 : 0.96 * sc);
      this.camTarget = isHerd ? [-0.65, 1.68, 0.86] : [0.0, (isStag ? 1.70 : poll[1] * sc), (poll[2] + 0.06) * sc];
    } else if (c === 'frontHoof') {
      // Front-leg & cloven hoof close-up
      this.camYaw = 0.72; this.camPitch = 0.06; this.camDist = 1.18 * sc;
      this.camTarget = [0.0, 0.34 * sc, (isStag ? 0.43 : 0.36) * sc];
    } else if (c === 'rearHoof') {
      // Rear-leg, hock & cloven hoof close-up
      this.camYaw = 2.15; this.camPitch = 0.06; this.camDist = 1.24 * sc;
      this.camTarget = [0.0, 0.36 * sc, (isStag ? -0.60 : -0.48) * sc];
    } else {
      // Front three-quarter natural Hero view
      if (isHerd) {
        this.camYaw = 0.56; this.camPitch = 0.14; this.camDist = 6.4;
        this.camTarget = [0.20, 0.95, 0.15];
      } else {
        this.camYaw = 0.78; this.camPitch = 0.10; this.camDist = baseDist;
        this.camTarget = [0.0, cy, 0.06 * sc];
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
    gl.clearColor(0.02, 0.03, 0.04, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sunDir: Vec3 = [0.54, 0.62, 0.56];
    let sunCol: Vec3 = [1.34, 1.26, 1.14];
    let skyCol: Vec3 = [0.58, 0.76, 0.92];
    let zenith: Vec3 = [0.22, 0.44, 0.78];
    let horizon: Vec3 = [0.64, 0.76, 0.88];

    if (this.state.season === 'winter') {
      zenith = [0.44, 0.52, 0.62]; horizon = [0.78, 0.82, 0.88];
      skyCol = [0.72, 0.78, 0.85]; sunCol = [1.22, 1.24, 1.28];
    }
    if (this.state.timePreset === 'golden') {
      sunDir = [0.68, 0.34, 0.65]; sunCol = [1.46, 1.08, 0.74];
      zenith = [0.18, 0.36, 0.68]; horizon = [0.82, 0.70, 0.58];
      skyCol = [0.74, 0.70, 0.66];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.22, 0.52]; sunCol = [1.38, 0.88, 0.58];
      zenith = [0.14, 0.26, 0.52]; horizon = [0.84, 0.58, 0.46];
      skyCol = [0.74, 0.62, 0.58];
    } else if (this.state.timePreset === 'dusk') {
      sunDir = [-0.58, 0.24, 0.76]; sunCol = [1.14, 0.78, 0.62];
      zenith = [0.08, 0.14, 0.34]; horizon = [0.46, 0.38, 0.48];
      skyCol = [0.44, 0.48, 0.64];
    } else if (this.state.timePreset === 'studio') {
      // Pure clean white background + neutral balanced studio lighting (Sec 13)
      sunDir = [0.45, 0.68, 0.58]; sunCol = [1.18, 1.18, 1.18];
      zenith = [1.0, 1.0, 1.0]; horizon = [1.0, 1.0, 1.0];
      skyCol = [0.92, 0.92, 0.94];
    }

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), zenith);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), horizon);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), sunCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const eye: Vec3 = [
      this.camTarget[0] + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      this.camTarget[1] + Math.sin(this.camPitch) * this.camDist,
      this.camTarget[2] + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    ];
    const fovY = 40 * Math.PI / 180;
    const proj = perspectiveMat(fovY, w / h, 0.05, 50.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const arch = this.getArchetype();
    const isStagView = this.state.view === 'stag';
    const sp = getArchetypeSpec(arch);
    const sc = isStagView ? 1.00 : sp.sc;
    const isHerd = this.state.view === 'herd';
    const isStill = this.state.behavior === 'inspect';
    const winterAmt = this.state.season === 'winter' ? 1.0 : 0.0;
    const autumnAmt = this.state.season === 'autumn' ? 1.0 : 0.0;
    const poll = isStagView ? getStagPollPos(false) : getPollPos(arch, false);

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0;
    let neckPitch = 0.0, headYaw = 0.0, headPitch = 0.0;
    let fLegL = 0.0, fLegR = 0.0, bLegL = 0.0, bLegR = 0.0;

    if (!isHerd && !isStill) {
      if (this.state.behavior === 'alert') {
        // Section 11 Primary Pose for Royal Stag: relaxed alert stance with head turned ~15 deg toward Hero viewer!
        headYaw = isStagView
          ? (0.26 + Math.sin(elapsed * 0.48) * 0.055)
          : Math.tanh(Math.sin(elapsed * 0.52) * 2.0) * 0.36;
        headPitch = Math.sin(elapsed * 0.72) * 0.035;
        neckPitch = Math.sin(elapsed * 0.42) * 0.022;
      } else if (this.state.behavior === 'graze') {
        neckPitch = 1.24 + Math.sin(elapsed * 2.4) * 0.04;
        headPitch = 0.34 + Math.sin(elapsed * 5.2) * 0.035;
        headYaw = Math.sin(elapsed * 0.85) * 0.12;
      } else {
        const ph = elapsed * 5.8;
        const s0 = Math.sin(ph);
        const c0 = Math.cos(ph);
        bodyOffset = [0.0, Math.max(0.0, s0) * 0.24 * sc, 0.0];
        bodyPitch = -c0 * 0.14;
        neckPitch = 0.20 + c0 * 0.07;
        fLegL = Math.sin(ph) * 0.56;
        fLegR = Math.sin(ph + 0.45) * 0.56;
        bLegL = Math.sin(ph + Math.PI) * 0.60;
        bLegR = Math.sin(ph + Math.PI + 0.45) * 0.60;
      }
    }

    // Grounded 4-hoof contact shadows + soft body cast shadow at y = 0.001 (Sec 6 & 13)
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shadowProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uCenterXZ'), isHerd ? 0.25 : bodyOffset[0], isHerd ? 0.20 : bodyOffset[2]);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uHalfExtent'), isHerd ? 3.2 : 1.85 * sc);
    const fzHoof = isStagView ? 0.465 : (0.34 * sp.bodyZScale + 0.068) * sc;
    const bzHoof = isStagView ? -0.570 : (-0.43 * sp.bodyZScale - 0.044) * sc;
    const fxHoof = isStagView ? 0.120 : sp.fFootX * sc;
    const bxHoof = isStagView ? 0.124 : sp.bFootX * sc;
    const flZ = fzHoof + (isStagView ? 0.044 : 0.042 * sc) + Math.sin(fLegL) * 0.45 * sc;
    const frZ = fzHoof + (isStagView ? -0.034 : -0.042 * sc) + Math.sin(fLegR) * 0.45 * sc;
    const blZ = bzHoof + (isStagView ? 0.038 : -0.042 * sc) + Math.sin(bLegL) * 0.45 * sc;
    const brZ = bzHoof + (isStagView ? -0.056 : 0.042 * sc) + Math.sin(bLegR) * 0.45 * sc;
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofFL'), -fxHoof + bodyOffset[0], flZ + bodyOffset[2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofFR'),  fxHoof + bodyOffset[0], frZ + bodyOffset[2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofBL'), -bxHoof + bodyOffset[0], blZ + bodyOffset[2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uHoofBR'),  bxHoof + bodyOffset[0], brZ + bodyOffset[2]);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uBodyXZ'), bodyOffset[0], bodyOffset[2] - 0.03 * sc);
    const sunInvY = 1.0 / Math.max(sunDir[1], 0.36);
    gl.uniform2f(gl.getUniformLocation(this.shadowProg, 'uSunShift'), -sunDir[0] * sunInvY * 0.35, -sunDir[2] * sunInvY * 0.35);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uLiftFade'), clamp(1.0 - bodyOffset[1] * 2.6, 0.25, 1.0));
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uStudioMode'), this.state.timePreset === 'studio' ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.shadowProg, 'uIsHerd'), isHerd ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
    gl.depthMask(true);

    gl.useProgram(this.deerProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.deerProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.deerProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uTime'), elapsed);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uSkyCol'), skyCol);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uWinterAmt'), winterAmt);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uAutumnAmt'), autumnAmt);
    gl.uniform3fv(gl.getUniformLocation(this.deerProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uBodyAngles'), bodyYaw, bodyPitch, 0.0);
    gl.uniform3f(
      gl.getUniformLocation(this.deerProg, 'uNeckPivot'),
      0.0,
      (isStagView ? 1.00 : sp.neckBaseY) * sc,
      (isStagView ? 0.49 : (0.34 * sp.bodyZScale + sp.neckBaseZOff)) * sc
    );
    gl.uniform3f(gl.getUniformLocation(this.deerProg, 'uHeadPivot'), poll[0] * sc, poll[1] * sc, poll[2] * sc);
    gl.uniform2f(
      gl.getUniformLocation(this.deerProg, 'uLegPivotYZ'),
      (isStagView ? 0.48 : 0.36 * sp.bodyZScale) * sc,
      (isStagView ? -0.53 : -0.43 * sp.bodyZScale) * sc
    );
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uLegPivotY'), (isStagView ? 0.94 : 0.90) * sc);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uNeckPitch'), neckPitch);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uHeadYaw'), headYaw);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uHeadPitch'), headPitch);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uFrontLegL'), fLegL);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uFrontLegR'), fLegR);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBackLegL'), bLegL);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uBackLegR'), bLegR);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uIsHerd'), isHerd ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.deerProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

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
