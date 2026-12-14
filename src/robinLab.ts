// PIXELASCIILL Asset Workshop — 1. Sky & Canopy: European Robin (Erithacus rubecula) v2 Ultra-Hyper-Realistic (Bird Only)
// 100% Pure 3D ASCII · Exact 1:1 Main-Game Engine Parity (ROBIN_STRIDE = 15 floats / 60 bytes, 16-glyph atlas, GLSL ES 300):
//   loc 0: aPos   (vec3) -> x, y, z (true real-world meters: ~0.14 m length, ~0.215 m wingspan)
//   loc 1: aNormal(vec3) -> nx, ny, nz
//   loc 2: aColor (vec3) -> r, g, b
//   loc 3: aAttr  (vec4) -> partKind, glyphId (0..15), size (m), rigParam (0..1)
//                           partKind:
//                             0 = Seamless Body, Rounded Dome Head, Full Orange-Red Face/Breast, Silvery Blue-Grey Collar,
//                                 Warm Olive-Brown Back, Layered Folded Wings, Flush Liquid Eyes, Fine Bill & Angled Legs
//                             1 = Left Broad Rounded Olive-Brown Wing (Shrub Flutter view)
//                             2 = Right Broad Rounded Olive-Brown Wing (Shrub Flutter view)
//                             3 = Neat Straight Olive-Brown Tail (cocking / flicking rig)
//   loc 4: aLife  (vec2) -> animSeed (0..1), subTag (0..1 optical material tag)
//
// v2 Ultra-Hyper-Realism Overhaul (audited frame-by-frame against video_1.mp4 & photos 10572..10580.jpg):
//   1. ZERO head-shear / forehead lump: head + eyes + bill + inner cranial core use continuous smooth rigParam
//      weights multiplied directly into uHeadYaw/uHeadTilt/uHeadPitch in the vertex shader!
//   2. ZERO snout stump: rebuilt skull as a perfectly rounded cute passerine apple-dome flowing smoothly into the
//      plump chest, with the delicate slender black bill deeply embedded straight into the rounded orange forehead.
//   3. TRUE European Robin facial mask (10572..10580.jpg): vivid glowing orange-red covers the forehead above the bill,
//      lores, completely encircles both eyes, cheeks, throat & full heart-shaped breast, framed by the iconic soft
//      silvery powder-blue-grey collar wrapping from temple down the neck sides & breast border!
//   4. FLUSH liquid jet-black obsidian eyes: recessed cleanly into the rounded orange cheek contour (zero yellow
//      rubber rings, zero dorsal bug-eye protrusion!) with subtle warm orbital rim & crisp sky catchlight.
//   5. REAL bird leg anatomy: feathered drumstick -> backward-bending ankle joint -> smooth ultra-slender forward-angled
//      pinkish-brown tarsus (zero caterpillar rings!) -> delicate thin splayed toes gripping at y = 0.
//   6. SCULPTED shingled folded wings (zero thick boxy grey pad!) with individual buff-edged tertials, warm covert
//      wingbar & clean cotton-white belly; plus seamless broad fluttering wings with luminous warm buff underwings!
//   7. AUTHENTIC Winter Fluff Ball (10579, 10580.jpg): adorable puffed spherical cotton-puff robin nestled low over
//      half-tucked feet with silky downy feathers & delicate pinpoint frost crystals (zero blocky grey snow patches).

export type RobinView = 'perched' | 'winter_fluff' | 'foraging' | 'fluttering';
export type RobinBehavior = 'curious' | 'hop' | 'song' | 'inspect';
export type RobinWeather = 'clear' | 'breeze' | 'snow' | 'rain';
export type RobinTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type RobinCamPreset = 'hero' | 'front' | 'dorsal' | 'side' | 'portrait';
export type RobinAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RobinLabState {
  seed: number;
  view: RobinView;
  behavior: RobinBehavior;
  weather: RobinWeather;
  timePreset: RobinTimePreset;
  camPreset: RobinCamPreset;
  asciiMode: RobinAsciiMode;
  pointCount: number;
  fps: number;
}

export const ROBIN_STRIDE = 15;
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

function jitterCol(c: Vec3, rng: () => number, amp = 0.011): Vec3 {
  const d = (rng() - 0.5) * 2.0 * amp;
  return [
    clamp(c[0] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[1] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
    clamp(c[2] + d + (rng() - 0.5) * amp * 0.25, 0.0, 1.0),
  ];
}

export interface GeneratedRobinCloud {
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

  build(): GeneratedRobinCloud {
    const data = new Float32Array(this.buf);
    return { data, pointCount: data.length / ROBIN_STRIDE };
  }
}

// -----------------------------------------------------------------------------
// CALIBRATED PHOTOGRAPHIC LINEAR-SPACE EUROPEAN ROBIN PALETTE (v2 — 10572..10580.jpg!)
// Warm mossy olive-chestnut upperparts, glowing vivid orange-red face/breast,
// cool misty powder-blue-grey border, pure luminous cotton-white lower belly!
// -----------------------------------------------------------------------------
const COL_ORANGE_CORE: Vec3  = [0.920, 0.215, 0.006]; // Vivid glowing European Robin orange-red face & breast!
const COL_ORANGE_DEEP: Vec3  = [0.680, 0.115, 0.003]; // Deep warm fiery orange-chestnut throat/breast shading
const COL_ORANGE_SOFT: Vec3  = [0.960, 0.345, 0.020]; // Sunlit silky tangerine feather highlights (10574!)
const COL_BLUE_GREY: Vec3    = [0.255, 0.295, 0.360]; // Iconic misty silvery-blue-grey margin framing the orange bib!
const COL_OLIVE_DARK: Vec3   = [0.105, 0.078, 0.036]; // Deep rich warm olive-umber crown & back shadow (NOT khaki-grey!)
const COL_OLIVE_WARM: Vec3   = [0.215, 0.162, 0.074]; // Warm mossy chestnut-olive mantle & back (10572, 10575, 10576, 10578!)
const COL_WING_DARK: Vec3    = [0.055, 0.040, 0.022]; // Rich dark umber-brown flight feather inner webs
const COL_WING_BUFF: Vec3    = [0.360, 0.265, 0.125]; // Warm golden-ochre outer feather margins & covert bar!
const COL_BELLY_WHITE: Vec3  = [0.930, 0.920, 0.895]; // Pure luminous soft cotton-white lower belly (10573, 10577, 10579, 10580!)
const COL_FLANK_BUFF: Vec3   = [0.390, 0.325, 0.215]; // Warm olive-taupe lower flank wash
const COL_LEG_PINK: Vec3     = [0.220, 0.115, 0.090]; // Slender dusky pinkish-brown passerine legs (10572, 10573!)
const COL_SNOW_CRYSTAL: Vec3 = [0.980, 0.990, 1.000]; // Delicate tiny winter frost crystals (10579, 10580!)

// -----------------------------------------------------------------------------
// 1. TRUE ROUNDED PASSERINE HEAD + FULL ORANGE-RED FACIAL MASK + FLUSH LIQUID EYES + FINE BILL!
//    Built in clean local head-sphere coordinates (center = [hx, hy, hz], rigParam = 1.0 across entire head!)
//    so the head rotates & tilts as ONE seamless solid unit — ZERO snout stump, ZERO shear, ZERO yellow rings!
// -----------------------------------------------------------------------------
function addSculptedRobinHead(
  b: PointCloudBuilder,
  rng: () => number,
  hx: number, hy: number, hz: number,
  scale: number,
  pitchRad: number,
  isWinter: boolean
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

  // Cute plump rounded robin apple-dome head dimensions (10572, 10573, 10574, 10579!)
  const rxBase = isWinter ? 0.0172 : 0.0156;
  const ryBase = isWinter ? 0.0158 : 0.0148;
  const rzBase = isWinter ? 0.0185 : 0.0182;

  const skullRadii = (sx: number, sy: number, sz: number): [number, number, number] => {
    // Smooth organic round passerine dome: slightly fuller cheeks/nape, gently tapered round face (NO pig snout!)
    const frontRound = sz > 0 ? (1.0 - safePow(sz, 1.55) * 0.24) : (1.0 + Math.abs(sz) * 0.08);
    const crownDome = sy > 0.2 ? (1.0 - (sy - 0.2) * 0.08) : 1.0;
    const rx = rxBase * frontRound;
    const ry = ryBase * crownDome * (sz > 0.35 ? (1.0 - (sz - 0.35) * 0.14) : 1.0);
    const rz = rzBase * (sz > 0 ? 0.96 : 1.04);
    void sx;
    return [rx, ry, rz];
  };

  // A) Solid Opaque Inner Cranial Core (WITH rigParam = 1.0 so it ALWAYS moves cleanly inside the head!)
  for (let iv = 1; iv < 14; ++iv) {
    const v = (iv / 14) * Math.PI;
    const sv = Math.sin(v), cv = Math.cos(v);
    for (let iu = 0; iu < 22; ++iu) {
      const u = (iu / 22) * Math.PI * 2.0;
      const sx = sv * Math.cos(u), sy = cv, sz = sv * Math.sin(u);
      const [rx, ry, rz] = skullRadii(sx, sy, sz);
      const [px, py, pz] = xf(sx * rx * 0.80, sy * ry * 0.80, sz * rz * 0.80);
      const [nx, ny, nz] = xfn(sx, sy, sz);
      const col = sz > 0.15 ? COL_ORANGE_DEEP : COL_OLIVE_DARK;
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0046 * scale, 1.0, 0.5, 0.16);
    }
  }

  // B) Outer Fine-Feathered Rounded Robin Skull:
  //    Full bright orange-red forehead/lores/eye-surround/cheeks/throat + silvery blue-grey temple/neck margin + olive-brown crown!
  const vSteps = 44;
  const uSteps = 64;
  for (let iv = 0; iv <= vSteps; ++iv) {
    const v = (iv / vSteps) * Math.PI;
    for (let iu = 0; iu < uSteps; ++iu) {
      const u = (iu / uSteps) * Math.PI * 2.0;
      const jU = u + (rng() - 0.5) * 0.06;
      const jV = clamp(v + (rng() - 0.5) * 0.045, 0.03, Math.PI - 0.03);
      const sv = Math.sin(jV), cv = Math.cos(jV);
      const sx = sv * Math.cos(jU);
      const sy = cv;
      const sz = sv * Math.sin(jU);
      const absSx = Math.abs(sx);

      const [rx, ry, rz] = skullRadii(sx, sy, sz);
      const lx = sx * rx;
      const ly = sy * ry;
      const lz = sz * rz;

      // Directional fine silky facial feather grain radiating naturally back from the bill! (10574.jpg!)
      const barbFlow = (vnoise3(lx * 340, ly * 340, lz * 210) - 0.5) * 0.065;
      const edgeN = (vnoise3(lx * 240, ly * 240, lz * 240) - 0.5) * 0.06;
      const szN = sz + edgeN;

      // TRUE EUROPEAN ROBIN FACIAL MASK (exact 10572, 10573, 10574, 10576, 10579, 10580!):
      // * Forehead above bill (sz > 0.44, sy up to +0.62) is BRIGHT ORANGE-RED!
      // * Eyes (at sz ≈ 0.56, sy ≈ 0.15) are COMPLETELY SURROUNDED by glowing orange-red lores, supercilium & cheeks!
      // * Throat & lower cheeks (sy < 0.05) carry the orange down seamlessly into the plump chest bib!
      const orangeBoundaryZ = mix(0.46, -0.08, smoothstepJS(0.55, -0.35, sy)) + absSx * 0.12;
      const orangeMask = smoothstepJS(orangeBoundaryZ - 0.06, orangeBoundaryZ + 0.06, szN) * (1.0 - smoothstepJS(0.54, 0.68, sy));

      // Iconic SILVERY POWDER-BLUE-GREY MARGIN directly bordering the orange face behind the eye & down the neck side! (10574, 10576!)
      const blueGreyDist = Math.abs(szN - (orangeBoundaryZ - 0.18));
      const blueGreyMask = (1.0 - smoothstepJS(0.10, 0.24, blueGreyDist))
                         * smoothstepJS(-0.45, 0.52, sy) * (1.0 - smoothstepJS(0.48, 0.64, sy))
                         * smoothstepJS(0.22, 0.48, absSx)
                         * (1.0 - orangeMask * 0.92);

      // Smooth neck weight fade only at very bottom-rear of skull so head blends effortlessly into torso!
      const neckFade = 1.0 - smoothstepJS(-0.35, -0.88, sy) * smoothstepJS(-0.10, -0.75, sz) * 0.45;

      let col: Vec3;
      let sub = 0.28;
      let glyph = 12;

      if (orangeMask > 0.42) {
        // Silky luminous European Robin orange-red facial plumage (10574!)
        const faceGlow = smoothstepJS(0.25, 0.85, sz) * (1.0 - absSx * 0.4);
        col = mixCol(COL_ORANGE_DEEP, COL_ORANGE_CORE, smoothstepJS(0.42, 0.86, orangeMask));
        col = mixCol(col, COL_ORANGE_SOFT, clamp(faceGlow * 0.34 + barbFlow, 0.0, 1.0));
        sub = 0.44;
        glyph = 12;
      } else if (blueGreyMask > 0.32) {
        // Cool misty silvery powder-blue-grey side-of-head border (10574, 10576, 10579!)
        col = mixCol(COL_OLIVE_WARM, COL_BLUE_GREY, smoothstepJS(0.32, 0.82, blueGreyMask));
        sub = 0.46;
        glyph = 12;
      } else {
        // Warm mossy olive-brown crown & nape (10574, 10576, 10578!)
        col = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, smoothstepJS(-0.1, 0.85, sy) * 0.72 + barbFlow);
        if (isWinter && sy > 0.62 && vnoise3(lx * 380, ly * 380, lz * 380) > 0.84) {
          col = COL_SNOW_CRYSTAL;
          sub = 0.78;
          glyph = 10;
        } else {
          sub = 0.26;
          glyph = 3;
        }
      }

      const [r, g, bl] = jitterCol(col, rng, 0.009);
      const [px, py, pz] = xf(lx, ly, lz);
      const [nx, ny, nz] = xfn(sx / Math.max(rx, 0.002), sy / Math.max(ry, 0.002), sz / rz);
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, glyph, 0.0029 * scale, neckFade, rng(), sub);
    }
  }

  // C) FLUSH RECESSED LARGE LIQUID OBSIDIAN EYES (ZERO YELLOW RUBBER RINGS! ZERO DORSAL PROTRUSION!)
  //    Compute exact skull surface coordinates at eye direction so the dark glassy eye dome sits flush in the orange face!
  for (const side of [-1, 1]) {
    const dir = normalize3(side * 0.72, 0.16, 0.67);
    const [rxE, ryE, rzE] = skullRadii(dir[0], dir[1], dir[2]);
    // Base center seated slightly INSIDE the skull surface (-0.0005 m) so only the smooth curved cornea dome emerges cleanly!
    const ex = dir[0] * rxE * 0.94;
    const ey = dir[1] * ryE * 0.96;
    const ez = dir[2] * rzE * 0.94;
    const nEye = normalize3(dir[0] / rxE, dir[1] / ryE, dir[2] / rzE);
    // Tangent basis on the eye plane
    const tUp = normalize3(-nEye[0] * nEye[1], 1.0 - nEye[1] * nEye[1], -nEye[2] * nEye[1]);
    const tSide = normalize3(
      tUp[1] * nEye[2] - tUp[2] * nEye[1],
      tUp[2] * nEye[0] - tUp[0] * nEye[2],
      tUp[0] * nEye[1] - tUp[1] * nEye[0]
    );

    const eyeRad = 0.0031; // Large soulful liquid European Robin eye (10573, 10574!)
    const rings = [
      { f: 0.12, n: 8,  col: [0.004, 0.004, 0.007] as Vec3, sub: 0.99, lift: 0.0011 },
      { f: 0.42, n: 16, col: [0.007, 0.007, 0.011] as Vec3, sub: 0.98, lift: 0.00095 },
      { f: 0.74, n: 24, col: [0.014, 0.013, 0.018] as Vec3, sub: 0.97, lift: 0.00065 },
      { f: 0.96, n: 28, col: [0.025, 0.022, 0.026] as Vec3, sub: 0.94, lift: 0.00025 }, // Thin dark glossy eyelid — NO yellow ring!
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; ++k) {
        const a = (k / rg.n) * Math.PI * 2.0;
        const ca = Math.cos(a) * eyeRad * rg.f;
        const sa = Math.sin(a) * eyeRad * rg.f;
        const px0 = ex + tSide[0] * ca + tUp[0] * sa + nEye[0] * rg.lift;
        const py0 = ey + tSide[1] * ca + tUp[1] * sa + nEye[1] * rg.lift;
        const pz0 = ez + tSide[2] * ca + tUp[2] * sa + nEye[2] * rg.lift;
        const [px, py, pz] = xf(px0, py0, pz0);
        const [nx, ny, nz] = xfn(nEye[0] + tSide[0] * Math.cos(a) * 0.25, nEye[1] + tUp[1] * Math.sin(a) * 0.25, nEye[2]);
        b.push(px, py, pz, nx, ny, nz, rg.col[0], rg.col[1], rg.col[2], 0, 0, 0.0014 * scale, 1.0, 0.5, rg.sub);
      }
    }
    // Crisp sky-blue/white glossy specular catchlight on upper-front cornea (exact 10574.jpg reflection!)
    const [cx, cy2, cz] = xf(
      ex + tUp[0] * 0.0008 + tSide[0] * (-side * 0.0006) + nEye[0] * 0.0012,
      ey + tUp[1] * 0.0008 + tSide[1] * (-side * 0.0006) + nEye[1] * 0.0012,
      ez + tUp[2] * 0.0008 + tSide[2] * (-side * 0.0006) + nEye[2] * 0.0012
    );
    const [cnx, cny, cnz] = xfn(nEye[0], nEye[1] + 0.35, nEye[2] + 0.25);
    b.push(cx, cy2, cz, cnx, cny, cnz, 0.94, 0.97, 1.0, 0, 0, 0.0011 * scale, 1.0, 0.5, 0.99);
  }

  // D) SLENDER POINTED DARK INSECTIVORE BILL DEEPLY EMBEDDED IN THE ROUNDED ORANGE FOREHEAD (10574.jpg!)
  const beakLen = 0.0155; // 4 mm embedded root + 11.5 mm sleek exposed dark bill!
  const zBase = rzBase * 0.72;
  const steps = 24;
  for (let s = 0; s <= steps; ++s) {
    const t = s / steps;
    const taper = 1.0 - safePow(t, 0.92) * 0.94;
    const halfW = 0.0029 * taper;
    const halfHU = 0.0023 * taper;
    const halfHL = 0.0018 * taper;
    const zPos = zBase + t * beakLen;
    const yCulmen = 0.0002 - safePow(t, 1.75) * 0.0011;
    const ringN = Math.max(6, Math.round(14 * (1.0 - t * 0.40)));
    for (let k = 0; k < ringN; ++k) {
      const a = (k / ringN) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const hh = sa >= 0 ? halfHU : halfHL;
      const lowerBase = (sa < -0.15) ? (1.0 - smoothstepJS(0.10, 0.48, t)) : 0.0;
      const culmenGlint = (sa > 0.55) ? 0.32 : 0.0;
      let col = mixCol([0.020, 0.019, 0.024], [0.220, 0.165, 0.145], lowerBase * 0.65);
      col = mixCol(col, [0.095, 0.100, 0.115], culmenGlint);
      const [px, py, pz] = xf(ca * halfW, yCulmen + sa * hh, zPos);
      const [nx, ny, nz] = xfn(ca * 1.3, sa, 0.25);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0014 * scale * mix(1.0, 0.62, t), 1.0, 0.5, 0.95);
    }
  }
}

// -----------------------------------------------------------------------------
// 2. TRUE PASSERINE LEG ANATOMY: FEATHERED DRUMSTICK -> BACKWARD-BENDING ANKLE ->
//    ULTRA-SLENDER CONTINUOUS PINKISH-BROWN TARSUS -> THIN SPLAYED DELICATE TOES! (10572, 10573, 10576!)
// -----------------------------------------------------------------------------
function addRobinBirdLeg(
  b: PointCloudBuilder,
  rng: () => number,
  hipX: number, hipY: number, hipZ: number,
  scale: number,
  mode: 'perched' | 'winter' | 'foraging' | 'flight',
  strideZ: number,
  partKind: number
): void {
  const clawCol: Vec3 = [0.022, 0.020, 0.022];

  // Feathered soft white/buff upper drumstick (tibia) angling slightly backward to the bird ankle joint!
  const kneeX = hipX * 1.02;
  const kneeY = mode === 'winter' ? (hipY - 0.005 * scale) : (hipY - 0.007 * scale);
  const kneeZ = hipZ - 0.005 * scale;

  for (let i = 0; i < 34; ++i) {
    const t = rng();
    const a = rng() * Math.PI * 2.0;
    const r = mix(0.0048, 0.0020, t) * scale;
    const cx = mix(hipX, kneeX, t) + Math.cos(a) * r;
    const cy = mix(hipY, kneeY, t);
    const cz = mix(hipZ, kneeZ, t) + Math.sin(a) * r;
    const [cr, cg, cb] = jitterCol(mixCol(COL_BELLY_WHITE, COL_FLANK_BUFF, t * 0.35), rng, 0.015);
    b.push(cx, cy, cz, Math.cos(a), -0.30, Math.sin(a), cr, cg, cb, partKind, 12, 0.0025 * scale, 0.0, rng(), 0.66);
  }

  // Ultra-slender smooth continuous pinkish-brown tarsus angling slightly FORWARD from ankle to toes! (10572, 10573, 10576!)
  const footX = hipX * 1.10;
  const footY = mode === 'flight' ? (kneeY - 0.005 * scale) : 0.0022 * scale;
  const footZ = mode === 'flight'
    ? (kneeZ - 0.008 * scale)
    : (kneeZ + (mode === 'winter' ? 0.007 : 0.011 + strideZ) * scale);

  // High-density smooth micro-steps (32 steps -> ZERO caterpillar rings!)
  const tSteps = mode === 'flight' ? 14 : 32;
  for (let s = 0; s <= tSteps; ++s) {
    const t = s / tSteps;
    const cx = mix(kneeX, footX, t);
    const cy = mix(kneeY, footY, t);
    const cz = mix(kneeZ, footZ, t);
    const rad = 0.00095 * scale; // Truly delicate thin robin wire-leg!
    for (let k = 0; k < 5; ++k) {
      const a = (k / 5) * Math.PI * 2.0 + s * 0.5;
      const [r, g, bl] = jitterCol(COL_LEG_PINK, rng, 0.012);
      b.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad,
             Math.cos(a), 0.1, Math.sin(a), r, g, bl, partKind, 0, 0.0012 * scale, 0.0, 0.5, 0.88);
    }
  }

  // Delicate thin splayed passerine toes (3 forward, 1 long hind hallux — 10572, 10573!)
  const isGrasp = (mode === 'perched' || mode === 'winter');
  const toes: [number, number, number, number][] = mode === 'flight'
    ? [
        [ 0.16, -0.35, -0.92, 0.0065],
        [-0.16, -0.35, -0.92, 0.0065],
        [ 0.00, -0.45, -0.88, 0.0075],
        [ 0.00, -0.22,  0.96, 0.0055],
      ]
    : [
        [ 0.38, -0.05,  0.92, 0.0110],
        [ 0.00, -0.03,  0.99, 0.0135],
        [-0.36, -0.05,  0.93, 0.0108],
        [ 0.00, -0.06, -0.99, 0.0105],
      ];
  for (const [dx, dy, dz, toeLen] of toes) {
    for (let s = 0; s <= 16; ++s) {
      const t = s / 16;
      const curlY = isGrasp ? safePow(t, 1.95) * 0.0038 : safePow(t, 2.2) * 0.0010;
      const px = footX + dx * t * toeLen * scale;
      const py = Math.max(0.0, footY + (dy * t * toeLen - curlY) * scale);
      const pz = footZ + dz * t * toeLen * scale;
      const col = t > 0.74 ? clawCol : COL_LEG_PINK;
      b.push(px, py, pz, dx, dy + 0.3, dz, col[0], col[1], col[2], partKind, 0, (t > 0.74 ? 0.0009 : 0.00115) * scale, 0.0, 0.5, 0.88);
    }
  }
}

// -----------------------------------------------------------------------------
// 3. OVERLAPPING BROAD ROUNDED ROBIN FEATHER BLADE (TAIL & WING REMIGES)
// -----------------------------------------------------------------------------
function addRobinFeather(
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
  ptSizeBase = 0.0030
): void {
  const [dx, dy, dz] = normalize3(dir[0], dir[1], dir[2]);
  const [wx, wy, wz] = normalize3(widthDir[0], widthDir[1], widthDir[2]);
  const [nx, ny, nz] = normalize3(normUp[0], normUp[1], normUp[2]);

  for (let iu = 0; iu <= lenSteps; ++iu) {
    const u = iu / lenSteps;
    let env: number;
    if (u < 0.10) env = mix(0.76, 1.0, u / 0.10);
    else if (u < 0.72) env = mix(1.0, 0.90, (u - 0.10) / 0.62);
    else {
      const tt = (u - 0.72) / 0.28;
      env = Math.sqrt(Math.max(0.04, 1.0 - tt * tt)) * 0.90;
    }

    const halfW = maxWidth * 0.5 * Math.max(0.08, env);
    const lift = safePow(u, 2.0) * curlUp;
    const cx = root[0] + dx * (u * length) + nx * lift;
    const cy = root[1] + dy * (u * length) + ny * lift;
    const cz = root[2] + dz * (u * length) + nz * lift;
    const rigP = mix(rigStart, rigEnd, u);

    const wCount = Math.max(4, Math.round(widSteps * clamp(env * 1.10, 0.38, 1.0)));
    for (let iw = 0; iw <= wCount; ++iw) {
      const v = (iw / wCount) * 2.0 - 1.0;
      const offW = v * halfW;
      const arch = (1.0 - v * v) * 0.00045 * ptScale;
      const px0 = cx + wx * offW;
      const py0 = cy + wy * offW;
      const pz0 = cz + wz * offW;

      for (const surf of [1, -1]) {
        const thk = surf * 0.00042 * ptScale + arch;
        const jx = (rng() - 0.5) * 0.00028 * ptScale;
        const jy = (rng() - 0.5) * 0.00018 * ptScale;
        const jz = (rng() - 0.5) * 0.00028 * ptScale;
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
          partKind, styled.glyph, ptSizeBase * ptScale * mix(1.06, 0.86, u), rigP, rng(), styled.sub
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// SHARED TORSO PLUMAGE COLORING (GLOWING ORANGE BREAST SHIELD, SILVERY BLUE-GREY SIDES,
// WARM OLIVE-BROWN BACK, PURE LUMINOUS COTTON-WHITE LOWER BELLY!)
// -----------------------------------------------------------------------------
function evalRobinTorsoPlumage(
  s: number, ca: number, sa: number,
  lx: number, ly: number, lz: number,
  isWinter: boolean
): { col: Vec3; sub: number; glyph: number } {
  const absCa = Math.abs(ca);
  const barb = (vnoise3(lx * 290, ly * 290, lz * 290) - 0.5) * 0.055;
  const edgeN = (vnoise3(lx * 210, ly * 210, lz * 210) - 0.5) * 0.025;
  const sN = s + edgeN;

  // Classic full rounded shield-shaped orange-red breast (10572, 10573, 10577, 10579, 10580!)
  const breastCut = 0.42 - (1.0 - absCa) * 0.08;
  const breastOrange = smoothstepJS(breastCut, breastCut + 0.06, sN)
                     * (1.0 - smoothstepJS(-0.02, 0.16, sa))
                     * (1.0 - smoothstepJS(0.62 + (sN - 0.42) * 0.25, 0.80 + (sN - 0.42) * 0.22, absCa));

  // Soft silvery powder-blue-grey border wrapping around both sides of the orange breast (10572, 10576, 10579!)
  const blueGreySide = smoothstepJS(0.38, 0.48, sN)
                     * smoothstepJS(-0.24, 0.02, sa) * (1.0 - smoothstepJS(0.30, 0.48, sa))
                     * smoothstepJS(0.56, 0.74, absCa)
                     * (1.0 - breastOrange * 0.92);

  if (breastOrange > 0.42) {
    const centerBright = (1.0 - absCa * 0.42);
    let c = mixCol(COL_ORANGE_DEEP, COL_ORANGE_CORE, smoothstepJS(0.42, 0.85, breastOrange));
    c = mixCol(c, COL_ORANGE_SOFT, clamp(centerBright * 0.34 + barb, 0.0, 1.0));
    return { col: c, sub: 0.44, glyph: 12 };
  }

  if (blueGreySide > 0.34) {
    const c = mixCol(COL_OLIVE_WARM, COL_BLUE_GREY, smoothstepJS(0.34, 0.82, blueGreySide));
    return { col: c, sub: 0.46, glyph: 12 };
  }

  // Warm mossy olive-brown back vs clean pure cotton-white lower belly & warm buff flanks!
  if (sa > -0.04) {
    let c = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, smoothstepJS(0.0, 0.85, sa) * 0.78 + barb);
    if (isWinter && sa > 0.60 && vnoise3(lx * 380, ly * 380, lz * 380) > 0.85) {
      return { col: COL_SNOW_CRYSTAL, sub: 0.78, glyph: 10 };
    }
    return { col: c, sub: 0.26, glyph: 3 };
  }

  // Pure luminous cotton-white belly with soft olive-buff outer flanks (10573, 10577, 10579, 10580!)
  const flankAmt = smoothstepJS(0.46, 0.86, absCa) * (1.0 - smoothstepJS(-0.95, -0.55, sa) * 0.65);
  const highFlankGrey = smoothstepJS(0.34, 0.56, sN) * smoothstepJS(0.68, 0.94, absCa) * smoothstepJS(-0.34, -0.04, sa);
  let c = mixCol(COL_BELLY_WHITE, COL_FLANK_BUFF, flankAmt * 0.78);
  c = mixCol(c, COL_BLUE_GREY, highFlankGrey * 0.62);
  return { col: c, sub: 0.68, glyph: 10 };
}

// -----------------------------------------------------------------------------
// 4. STANDING / PERCHED / WINTER FLUFF BALL / FLOOR FORAGING EUROPEAN ROBIN
// -----------------------------------------------------------------------------
export function appendRobinGrounded(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  stance: 'perched' | 'winter_fluff' | 'foraging' = 'perched'
): void {
  const rng = createRng(seed ^ (stance === 'winter_fluff' ? 0x71b3c49d : (stance === 'foraging' ? 0x4e82a13b : 0x3a67f219)));
  const isWinter = stance === 'winter_fluff';
  const isForage = stance === 'foraging';

  // Exact European Robin postures (10572, 10576, 10577, 10578, 10579, 10580!):
  const bodyPitch = isForage ? -0.14 : (isWinter ? 0.42 : 0.60);
  const cp = Math.cos(bodyPitch), sp = Math.sin(bodyPitch);
  const baseLiftY = isWinter ? 0.044 : (isForage ? 0.056 : 0.060);

  const toWorldBody = (ax: number, ay: number, az: number): Vec3 => [
    ax * scale,
    (baseLiftY + ay * cp + az * sp) * scale,
    (-ay * sp + az * cp) * scale,
  ];
  const toNormBody = (nx: number, ny: number, nz: number): Vec3 => [
    nx,
    ny * cp + nz * sp,
    -ny * sp + nz * cp,
  ];

  // Plump teardrop torso (s = 0 rump -> s = 1.0 upper neck/chest junction)
  const fluffX = isWinter ? 1.38 : 1.02;
  const fluffY = isWinter ? 1.24 : 1.02;
  const torsoRadii = (s: number): { az: number; rx: number; ryTop: number; ryBot: number } => {
    const az = mix(-0.044, 0.036, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.72) * Math.PI);
    const chestPlump = Math.sin(clamp((s - 0.12) / 0.76, 0.0, 1.0) * Math.PI) * (isWinter ? 0.0105 : 0.0055);
    const neckJoin = smoothstepJS(0.75, 1.0, s);
    const rx = Math.max(0.005, env * 0.0238 * fluffX + chestPlump * 0.42 + neckJoin * 0.0115);
    const ryTop = Math.max(0.0045, env * 0.0195 * (isWinter ? 1.18 : 1.0) + neckJoin * 0.0105);
    const ryBot = Math.max(0.0045, env * 0.0242 * fluffY + chestPlump + neckJoin * 0.0105);
    return { az, rx, ryTop, ryBot };
  };

  // A0) Solid Opaque Inner Torso Core
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? tr.ryTop : tr.ryBot) * 0.80;
      const [px, py, pz] = toWorldBody(ca * tr.rx * 0.80, sa * ry, tr.az);
      const [nx, ny, nz] = toNormBody(ca, sa, 0.0);
      const col: Vec3 = sa > 0 ? COL_OLIVE_DARK : (s > 0.42 ? COL_ORANGE_DEEP : [0.60, 0.59, 0.56]);
      b.push(px, py, pz, nx, ny, nz, col[0], col[1], col[2], 0, 0, 0.0052 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Plump Feathered Robin Torso (smooth neck weight ramp only at s > 0.84 so head motion blends softly!)
  const sSteps = isWinter ? 94 : 84;
  const cSteps = isWinter ? 68 : 62;
  for (let is = 0; is <= sSteps; ++is) {
    const s = is / sSteps;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < cSteps; ++ic) {
      const a = (ic / cSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? tr.ryTop : tr.ryBot;
      const puff = isWinter ? (1.0 + (vnoise3(ca * 7.5, sa * 7.5, s * 12.0) - 0.5) * 0.12) : 1.0;
      const ax = ca * tr.rx * puff;
      const ay = sa * ry * puff;
      const az = tr.az + (rng() - 0.5) * 0.0006;

      const [px, py, pz] = toWorldBody(ax, ay, az);
      const [nx, ny, nz] = toNormBody(ca / Math.max(tr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.25);
      const st = evalRobinTorsoPlumage(s, ca, sa, ax, ay, az, isWinter);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const neckRig = smoothstepJS(0.82, 1.0, s) * 0.65;
      b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, st.glyph, (isWinter ? 0.0036 : 0.0033) * scale, neckRig, rng(), st.sub);
    }
  }

  // B) SLEEK FLUSH-CONTOURED SHINGLED FOLDED WINGS (ZERO BOXY GREY PAD! — 10572, 10575, 10576, 10578!)
  //    Flush olive-brown coverts hugging the shoulder -> 6 individually sculpted dark-umber tertials & primaries
  //    with warm golden-buff margins tapering neatly above the tail base!
  for (const side of [-1, 1]) {
    // B1. Smooth flush-tapered upper wing coverts with delicate warm buff greater-covert tip bar
    const uSteps = 44;
    const vSteps = 22;
    for (let iu = 0; iu <= uSteps; ++iu) {
      const u = iu / uSteps; // 0 = front shoulder, 1 = greater covert edge
      const az = mix(0.015, -0.026, u);
      const startAng = mix(0.32, 0.40, u);
      const endAng = mix(1.42, 1.18, u);
      // Taper flush into torso at leading (u=0) and upper (v=0) edges so there is ZERO raised box edge!
      const edgeTaper = smoothstepJS(0.0, 0.16, u);
      for (let iv = 0; iv <= vSteps; ++iv) {
        const v = iv / vSteps;
        const ang = mix(startAng, endAng, v);
        const bulge = 0.0014 * edgeTaper * Math.sin(v * Math.PI);
        const sBody = clamp((az + 0.044) / 0.080, 0.05, 0.95);
        const tr = torsoRadii(sBody);
        const ax = side * Math.sin(ang) * (tr.rx + bulge);
        const ay = Math.cos(ang) * (tr.ryTop + bulge * 0.75);

        const [px, py, pz] = toWorldBody(ax, ay, az);
        const [nx, ny, nz] = toNormBody(side * Math.sin(ang), Math.cos(ang), -0.15);

        const tipBar = smoothstepJS(0.84, 0.94, u) * smoothstepJS(0.18, 0.85, v);
        let col = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, 0.68 + (1.0 - v) * 0.24);
        col = mixCol(col, COL_WING_BUFF, tipBar * 0.90);
        const [r, g, bl] = jitterCol(col, rng, 0.008);
        b.push(px, py, pz, nx, ny, nz, r, g, bl, 0, 3, 0.0029 * scale, 0.0, rng(), 0.28);
      }
    }

    // B2. 6 Distinct Shingled Dark-Umber Folded Primaries & Tertials Edged in Warm Golden-Buff (10572, 10575, 10576!)
    for (let p = 0; p < 6; ++p) {
      const pf = p / 5;
      const root = toWorldBody(
        side * mix(0.0225 * (isWinter ? 1.24 : 1.0), 0.0115, pf),
        mix(-0.003, 0.006, pf),
        mix(-0.014, -0.028, pf)
      );
      const dir = toNormBody(-side * mix(0.24, 0.14, pf), -0.04 + pf * 0.02, -0.96);
      const wid = toNormBody(side * 0.82, 0.54, -0.16);
      const nrm = toNormBody(side * 0.55, 0.82, 0.12);
      const fLen = mix(0.044, 0.056, pf) * scale;
      addRobinFeather(
        b, rng, root, dir, wid, nrm, fLen, 0.0082 * scale, 0.001 * scale, 0, 0.0, 0.0,
        (u, v, _surf) => {
          // Crisp golden-buff outer feather margin (classic robin folded-wing striations in 10572, 10575, 10576!)
          const buffRim = smoothstepJS(0.42, 0.92, v) * (1.0 - smoothstepJS(0.86, 1.0, u) * 0.4);
          const col = mixCol(COL_WING_DARK, COL_WING_BUFF, buffRim * 0.85);
          return { col, sub: 0.28, glyph: 7 };
        },
        24, 5, scale, 0.0023
      );
    }
  }

  // C) STRAIGHT MODERATELY-LONG OLIVE-BROWN ROBIN TAIL (~5.0 cm — neatly cocked in alert & foraging! 10572, 10576, 10578!)
  const tailCock = isForage ? 0.30 : (isWinter ? -0.12 : 0.08);
  for (let i = 0; i < 10; ++i) {
    const u = (i / 9) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.050, 0.054, absU * absU) * scale;
    const root = toWorldBody(u * 0.0046, -0.0015, -0.040);
    const dir = toNormBody(u * 0.06, tailCock, -0.992);
    const wid = toNormBody(1.0, 0.0, u * 0.06);
    const nrm = toNormBody(0.0, 1.0, tailCock);
    addRobinFeather(
      b, rng, root, dir, wid, nrm, len, 0.0082 * scale, 0.0, 3, 0.0, 1.0,
      (t, v, surf) => {
        const edgeBuff = smoothstepJS(0.55, 0.95, Math.abs(v)) * 0.38;
        if (surf > 0) {
          let c = mixCol(COL_OLIVE_WARM, COL_WING_DARK, smoothstepJS(0.15, 0.85, t) * 0.62);
          c = mixCol(c, COL_WING_BUFF, edgeBuff);
          return { col: c, sub: 0.28, glyph: 7 };
        }
        return { col: mixCol([0.15, 0.13, 0.11], COL_BELLY_WHITE, (1.0 - smoothstepJS(0.0, 0.28, t)) * 0.85), sub: 0.34, glyph: 0 };
      },
      26, 6, scale, 0.0026
    );
  }

  // D) CUTE ROUNDED ROBIN APPLE-DOME HEAD (SEAMLESSLY SEATED ON TOP OF CHEST — ZERO SNOUT STUMP, ZERO SHEAR!)
  const headPos = isForage
    ? toWorldBody(0.0, -0.006, 0.042)
    : (isWinter ? toWorldBody(0.0, 0.005, 0.032) : toWorldBody(0.0, 0.006, 0.038));
  const headPitch = isForage ? 0.56 : (isWinter ? 0.04 : 0.02);
  addSculptedRobinHead(b, rng, headPos[0], headPos[1], headPos[2], scale, headPitch, isWinter);

  // E) TRUE PASSERINE ANGLED SLENDER PINKISH-BROWN LEGS (drumstick -> backward ankle -> slender forward tarsus -> thin toes!)
  const hipY = (isWinter ? 0.0185 : (isForage ? 0.034 : 0.0355)) * scale;
  const hipZ = (isForage ? -0.004 : -0.006) * scale;
  const legMode = isWinter ? 'winter' : (isForage ? 'foraging' : 'perched');
  addRobinBirdLeg(b, rng, -0.0082 * scale, hipY, hipZ, scale, legMode, isForage ? 0.0065 : 0.0025, 0);
  addRobinBirdLeg(b, rng,  0.0082 * scale, hipY, hipZ, scale, legMode, isForage ? -0.0055 : -0.0020, 0);
}

// -----------------------------------------------------------------------------
// 5. SHRUB FLUTTERING EUROPEAN ROBIN (BROAD ROUNDED OLIVE-BROWN WINGS + WARM BUFF UNDERWINGS!)
// -----------------------------------------------------------------------------
export function appendRobinFluttering(
  b: PointCloudBuilder,
  seed: number,
  scale = 1.0,
  detailMul = 1.0
): void {
  const rng = createRng(seed ^ 0x5d19e843);

  const torsoRadii = (s: number): { z: number; yC: number; rx: number; ryTop: number; ryBot: number } => {
    const z = mix(-0.044, 0.038, s);
    const env = Math.sin(safePow(clamp(s, 0.0, 1.0), 0.72) * Math.PI);
    const neckJoin = smoothstepJS(0.75, 1.0, s);
    const rx = Math.max(0.0045, env * 0.0210 + neckJoin * 0.0105);
    const ryTop = Math.max(0.0040, env * 0.0175 + neckJoin * 0.0095);
    const ryBot = Math.max(0.0040, env * 0.0212 + neckJoin * 0.0095);
    const yC = Math.sin(s * Math.PI) * 0.002;
    return { z, yC, rx, ryTop, ryBot };
  };

  // A0) Solid Inner Core
  for (let is = 1; is < 24; ++is) {
    const s = is / 24;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < 18; ++ic) {
      const a = (ic / 18) * Math.PI * 2.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = (sa >= 0 ? tr.ryTop : tr.ryBot) * 0.80;
      const col: Vec3 = sa > 0 ? COL_OLIVE_DARK : COL_ORANGE_DEEP;
      b.push(ca * tr.rx * 0.80 * scale, (tr.yC + sa * ry) * scale, tr.z * scale,
             ca, sa, 0.0, col[0], col[1], col[2], 0, 0, 0.0052 * scale, 0.0, 0.5, 0.16);
    }
  }

  // A1) Streamlined Airborne Robin Torso
  const spineSteps = Math.round(78 * detailMul);
  const circSteps = Math.round(56 * detailMul);
  for (let is = 0; is <= spineSteps; ++is) {
    const s = is / spineSteps;
    const tr = torsoRadii(s);
    for (let ic = 0; ic < circSteps; ++ic) {
      const a = (ic / circSteps) * Math.PI * 2.0 + (rng() - 0.5) * 0.07;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ry = sa >= 0 ? tr.ryTop : tr.ryBot;
      const lx = ca * tr.rx;
      const ly = tr.yC + sa * ry;
      const lz = tr.z + (rng() - 0.5) * 0.0007;

      const st = evalRobinTorsoPlumage(s, ca, sa, lx, ly, lz, false);
      const [r, g, bl] = jitterCol(st.col, rng, 0.009);
      const neckRig = smoothstepJS(0.82, 1.0, s) * 0.65;
      b.push(lx * scale, ly * scale, lz * scale,
             ca / Math.max(tr.rx, 0.002), sa / Math.max(ry, 0.002), (s - 0.5) * 0.30,
             r, g, bl, 0, st.glyph, 0.0034 * scale, neckRig, rng(), st.sub);
    }
  }

  // B) Cute Rounded Robin Head (Full Orange Face + Flush Liquid Eyes + Slender Bill) + Tucked Legs
  addSculptedRobinHead(b, rng, 0.0, 0.003 * scale, 0.042 * scale, scale, 0.04, false);
  addRobinBirdLeg(b, rng, -0.0065 * scale, -0.0155 * scale, -0.014 * scale, scale, 'flight', 0.0, 0);
  addRobinBirdLeg(b, rng,  0.0065 * scale, -0.0155 * scale, -0.014 * scale, scale, 'flight', 0.0, 0);

  // C) BROAD ROUNDED WARM OLIVE-BROWN WINGS (~0.215 m wingspan — ZERO COMB GAPS, LUMINOUS BUFF UNDERWINGS!)
  const wingSpan = 0.094;
  const wingLeadingCurve = (s: number, side: number): Vec3 => {
    const x = side * (0.010 + s * wingSpan);
    const wristArch = Math.sin(safePow(clamp(s / 0.46, 0.0, 1.0), 0.78) * Math.PI * 0.5);
    const tipRound = safePow(Math.max(0.0, (s - 0.46) / 0.54), 1.40);
    const z = 0.016 + wristArch * 0.016 - tipRound * 0.028;
    const y = 0.005 + wristArch * 0.014 - tipRound * 0.006;
    return [x, y, z];
  };

  for (const side of [-1, 1]) {
    const wPart = side < 0 ? 1 : 2;
    const armSteps = Math.round(74 * detailMul);
    const covSteps = Math.round(26 * detailMul);
    for (let is = 0; is <= armSteps; ++is) {
      const s = (is / armSteps) * 0.78;
      const [lx0, ly0, lz0] = wingLeadingCurve(s, side);
      const covDepth = mix(0.040, 0.018, smoothstepJS(0.0, 0.78, s));
      for (let ic = 0; ic <= covSteps; ++ic) {
        const c = ic / covSteps;
        const camber = Math.sin(c * Math.PI * 0.85) * 0.0046 * (1.0 - s * 0.55);
        const thick = Math.sin(safePow(c, 0.55) * Math.PI) * 0.0038 * (1.0 - s * 0.65);
        const wx = lx0 + (rng() - 0.5) * 0.0006;
        const wz = lz0 - c * covDepth + (rng() - 0.5) * 0.0006;
        for (const surf of [1, -1]) {
          const wy = ly0 + camber + surf * thick * 0.5;
          let col: Vec3;
          let sub = 0.28;
          if (surf > 0) {
            const tipBar = smoothstepJS(0.80, 0.90, c) * (1.0 - smoothstepJS(0.94, 1.0, c));
            col = mixCol(COL_OLIVE_DARK, COL_OLIVE_WARM, 0.68 + (1.0 - c) * 0.24);
            col = mixCol(col, COL_WING_BUFF, tipBar * 0.88);
          } else {
            // Warm sunlit creamy-buff underwing coverts (FIXED v1 dark black underside!)
            col = mixCol([0.82, 0.72, 0.56], [0.56, 0.48, 0.36], c * 0.55);
            sub = 0.68;
          }
          const [r, g, bl] = jitterCol(col, rng, 0.008);
          b.push(wx * scale, wy * scale, wz * scale,
                 side * -0.04, surf * 0.96, (0.25 - c) * 0.30,
                 r, g, bl, wPart, surf > 0 ? 3 : 10, 0.0032 * scale, s, rng(), sub);
        }
      }
    }

    // 10 Broad Tightly-Overlapping Rounded Secondaries + 10 Rounded Primaries (ZERO comb gaps!)
    for (let i = 0; i < 10; ++i) {
      const f = i / 9;
      const s = mix(0.0, 0.42, f);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0004 - i * 0.00012) * scale, (rz - 0.015) * scale];
      const fLen = mix(0.040, 0.048, Math.sin(f * Math.PI * 0.80)) * scale;
      const fanOut = side * mix(-0.06, 0.14, f);
      addRobinFeather(
        b, rng, root, [fanOut, -0.02, -0.96], [side * 0.96, 0.0, fanOut], [0.0, 1.0, 0.04],
        fLen, 0.0170 * scale, -0.001 * scale, wPart, s, clamp(s + 0.08, 0.0, 1.0),
        (u, v, surf) => {
          if (surf > 0) {
            const outerBuff = smoothstepJS(0.10, 0.62, v) * 0.65;
            return { col: mixCol(COL_WING_DARK, COL_WING_BUFF, outerBuff * (1.0 - u * 0.30)), sub: 0.28, glyph: 7 };
          }
          // Luminous warm translucent grey-buff underwing secondaries (FIXED v1 pitch-black underside!)
          return { col: mixCol([0.46, 0.40, 0.33], [0.24, 0.21, 0.18], u * 0.72), sub: 0.72, glyph: 7 };
        },
        Math.round(24 * detailMul), Math.round(10 * detailMul), scale, 0.0030
      );
    }

    for (let p = 0; p < 10; ++p) {
      const pf = p / 9;
      const s = mix(0.43, 0.78, pf);
      const [rx, ry, rz] = wingLeadingCurve(s, side);
      const root: Vec3 = [rx * scale, (ry + 0.0004 - p * 0.00012) * scale, (rz - mix(0.014, 0.003, pf)) * scale];
      const fanAng = mix(-1.24, -0.26, safePow(pf, 0.86));
      const env = Math.sin(clamp(0.24 + pf * 0.72, 0.0, 1.0) * Math.PI);
      const fLen = mix(0.044, 0.060, env) * scale;
      addRobinFeather(
        b, rng, root, [side * Math.cos(fanAng), 0.04 * pf, Math.sin(fanAng)],
        [-Math.sin(fanAng) * side, 0.0, Math.cos(fanAng)], [0.0, 1.0, 0.0],
        fLen, mix(0.0165, 0.0120, pf) * scale, 0.002 * pf * scale, wPart, s, clamp(s + 0.24, 0.0, 1.0),
        (u, v, surf) => {
          if (surf > 0) {
            const outerBuff = smoothstepJS(0.14, 0.65, v) * (1.0 - smoothstepJS(0.65, 0.95, u)) * 0.62;
            return { col: mixCol(COL_WING_DARK, COL_WING_BUFF, outerBuff), sub: 0.28, glyph: 7 };
          }
          return { col: mixCol([0.48, 0.42, 0.35], [0.22, 0.19, 0.17], u * 0.76), sub: 0.74, glyph: 7 };
        },
        Math.round(26 * detailMul), Math.round(10 * detailMul), scale, 0.0029
      );
    }
  }

  // D) Fanned Straight Olive-Brown Tail
  for (let i = 0; i < 12; ++i) {
    const u = (i / 11) * 2.0 - 1.0;
    const absU = Math.abs(u);
    const len = mix(0.050, 0.054, absU * absU) * scale;
    const spreadAng = u * 0.30;
    const root: Vec3 = [u * 0.0052 * scale, -0.001 * scale, -0.040 * scale];
    addRobinFeather(
      b, rng, root, [Math.sin(spreadAng), -0.03, -Math.cos(spreadAng)],
      [Math.cos(spreadAng), 0.0, Math.sin(spreadAng)], [0.0, 1.0, -0.03],
      len, 0.0092 * scale, 0.0, 3, 0.0, 1.0,
      (t, v, surf) => {
        if (surf > 0) {
          return { col: mixCol(COL_OLIVE_WARM, COL_WING_DARK, smoothstepJS(0.15, 0.85, t) * 0.62), sub: 0.28, glyph: 7 };
        }
        return { col: mixCol([0.30, 0.26, 0.22], COL_BELLY_WHITE, (1.0 - smoothstepJS(0.0, 0.30, t)) * 0.88), sub: 0.68, glyph: 0 };
      },
      Math.round(24 * detailMul), Math.round(6 * detailMul), scale, 0.0028
    );
  }
}

export function generateRobinScene(seed: number, view: RobinView): GeneratedRobinCloud {
  const b = new PointCloudBuilder();
  if (view === 'perched') {
    appendRobinGrounded(b, seed, 1.0, 'perched');
  } else if (view === 'winter_fluff') {
    appendRobinGrounded(b, seed, 1.0, 'winter_fluff');
  } else if (view === 'foraging') {
    appendRobinGrounded(b, seed, 1.0, 'foraging');
  } else {
    appendRobinFluttering(b, seed, 1.0, 1.0);
  }
  return b.build();
}

// -----------------------------------------------------------------------------
// EXACT GLSL ES 300 SHADERS (SEAMLESS WEIGHTED HEAD RIG + 128 PX CLOSE-UP ANTI-SPLIT FREEZE!)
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

const ROBIN_VS = `#version 300 es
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
uniform float uSnowFluff;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

uniform vec3 uBodyOffset;
uniform vec3 uBodyAngles;
uniform vec3 uHeadPivot;
uniform float uWingFlap;
uniform float uTailCock;
uniform float uHeadYaw;
uniform float uHeadTilt;
uniform float uHeadPitch;
uniform float uSongPulse;
uniform float uIsAirborne;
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

  if (uSnowFluff > 0.05 && part < 0.5) {
    float torsoMask = smoothstep(0.02, 0.075, pos.y) * (1.0 - smoothstep(0.08, 0.11, pos.y));
    pos += N * (0.0022 * uSnowFluff * torsoMask);
  }

  if (uIsAirborne > 0.5) {
    if (part > 0.5 && part < 2.5) {
      float side = (part < 1.5) ? -1.0 : 1.0;
      float shoulderX = side * 0.010;
      vec3 lp = pos - vec3(shoulderX, 0.0, 0.0);
      float outerSpan = max(0.0, rig - 0.38);
      float flapAng = side * (uWingFlap * (0.72 + 0.55 * rig) + 0.06);
      float whip = sin(uTime * 18.0 + animSeed * 19.0) * 0.0009 * outerSpan * (0.35 + uWind) * activeM;
      lp = rotZ(lp, flapAng);
      lp.y += whip + outerSpan * outerSpan * uWingFlap * 0.016;
      N = rotZ(N, flapAng);
      pos = lp + vec3(shoulderX, 0.0, 0.0);
    } else if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, -0.001, -0.040);
      tp = rotX(tp, uTailCock);
      N = rotX(N, uTailCock);
      pos = tp + vec3(0.0, -0.001, -0.040);
    } else if (rig > 0.01) {
      // Smooth continuous weighted head rotation around exact head pivot (ZERO tear or shear!)
      float w = clamp(rig, 0.0, 1.0);
      vec3 hp = pos - uHeadPivot;
      hp = rotY(hp, uHeadYaw * 0.40 * w);
      N = rotY(N, uHeadYaw * 0.40 * w);
      pos = hp + uHeadPivot;
    }
    pos = rotZ(pos, uBodyAngles.z);
    pos = rotX(pos, uBodyAngles.y);
    pos = rotY(pos, uBodyAngles.x) + uBodyOffset;
    N = normalize(rotY(rotX(rotZ(N, uBodyAngles.z), uBodyAngles.y), uBodyAngles.x));
  } else {
    float breath = sin(uTime * 3.4) * 0.0005 * activeM;
    float songInflate = uSongPulse * 0.0022 * smoothstep(0.038, 0.082, pos.y) * max(0.0, pos.z * 24.0);
    pos.y += breath * smoothstep(0.02, 0.08, pos.y);
    pos += N * songInflate;

    if (part > 2.5) {
      vec3 tp = pos - vec3(0.0, 0.036, -0.034);
      tp = rotX(tp, uTailCock);
      N = rotX(N, uTailCock);
      pos = tp + vec3(0.0, 0.036, -0.034);
    } else if (rig > 0.01) {
      // SMOOTH WEIGHTED HEAD-COCKING: entire skull + eyes + bill + inner cranial core move cleanly as ONE!
      float w = clamp(rig, 0.0, 1.0);
      vec3 hp = pos - uHeadPivot;
      hp = rotY(rotX(rotZ(hp, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      N = rotY(rotX(rotZ(N, uHeadTilt * w), uHeadPitch * w), uHeadYaw * w);
      pos = hp + uHeadPivot;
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
  float wrapNdl = clamp((rawNdl + 0.50) / 1.50, 0.0, 1.0);
  float ndv = abs(dot(N, V));
  float ndh = max(dot(N, H), 0.0);

  // Soft Velvety Passerine Feather Rim Sheen + Liquid Glossy Obsidian Eye Specular + Backlit Underwing Wrap!
  float isGloss = smoothstep(0.88, 0.95, subTag);
  float isSoftDown = smoothstep(0.58, 0.68, subTag) * (1.0 - smoothstep(0.82, 0.88, subTag));
  float isOrangeSilk = smoothstep(0.38, 0.44, subTag) * (1.0 - smoothstep(0.54, 0.60, subTag));
  float fresnel = pow(1.0 - ndv, 2.4);
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.5);

  float spec = (isGloss * 1.32 + uWet * 0.16) * pow(ndh, mix(36.0, 120.0, isGloss));
  float velvetRim = (isSoftDown * (0.28 * fresnel + 0.42 * backLight) + isOrangeSilk * 0.22 * fresnel) * max(L.y + 0.35, 0.0);

  // Clean bright sky-bounce hemi lighting so underside cotton-white belly & buff underwings stay luminous (never dark grey!)
  vec3 hemi = mix(vec3(0.14, 0.15, 0.14), uSkyCol * 0.44 + vec3(0.05, 0.06, 0.08), N.y * 0.5 + 0.5) * 0.64;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.24);
  vec3 lit = albedo * (hemi + direct)
           + vec3(1.0, 0.98, 0.94) * spec * uSunCol
           + albedo * vec3(1.12, 1.04, 0.94) * velvetRim * uSunCol;

  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.020);
  // CLOSE-UP ANTI-SPLIT FREEZE: near solidBoost + continuous 1/dist up to 128 px!
  float solidBoost = mix(1.26, 1.0, smoothstep(0.14, 0.42, dist));
  float ptSize = clamp((baseSize * solidBoost * uProjScale) / dist, 1.8, 128.0);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const ROBIN_FS = `#version 300 es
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

export class RobinLab {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private onState: (s: RobinLabState) => void;
  private skyProg: WebGLProgram;
  private robinProg: WebGLProgram;
  private atlasTex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;

  private camYaw = 0.86;
  private camPitch = 0.14;
  private camDist = 0.22;
  private camTarget: Vec3 = [0.0, 0.056, 0.006];
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private rafId = 0;
  private startMs = performance.now();
  private lastFpsMs = performance.now();
  private frameCount = 0;

  public state: RobinLabState = {
    seed: 20261216,
    view: 'perched',
    behavior: 'curious',
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onState: (s: RobinLabState) => void) {
    this.canvas = canvas;
    this.onState = onState;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.robinProg = compileProgram(gl, ROBIN_VS, ROBIN_FS);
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
          this.camDist = clamp(this.camDist * (this.pinchDist / Math.max(d, 1)), 0.08, 1.40);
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
      this.camDist = clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.09), 0.08, 1.40);
    }, { passive: false });
  }

  private rebuildGeometry(): void {
    const cloud = generateRobinScene(this.state.seed, this.state.view);
    this.state.pointCount = cloud.pointCount;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    const stride = ROBIN_STRIDE * 4;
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

  setView(view: RobinView): void {
    this.state.view = view;
    this.rebuildGeometry();
    this.applyCamPreset('hero');
  }

  setBehavior(b: RobinBehavior): void {
    this.state.behavior = b;
    this.onState({ ...this.state });
  }

  setAsciiMode(mode: RobinAsciiMode): void {
    this.state.asciiMode = mode;
    this.onState({ ...this.state });
  }

  setWeather(w: RobinWeather): void {
    this.state.weather = w;
    this.onState({ ...this.state });
  }

  setTimePreset(t: RobinTimePreset): void {
    this.state.timePreset = t;
    this.onState({ ...this.state });
  }

  setCamPreset(c: RobinCamPreset): void {
    this.state.camPreset = c;
    this.applyCamPreset(c);
    this.onState({ ...this.state });
  }

  private applyCamPreset(c: RobinCamPreset): void {
    const isAir = this.state.view === 'fluttering';
    const cy = isAir ? 0.0 : (this.state.view === 'winter_fluff' ? 0.048 : 0.058);
    if (c === 'front') {
      this.camYaw = 0.06; this.camPitch = 0.06; this.camDist = isAir ? 0.25 : 0.19;
      this.camTarget = [0.0, cy, 0.01];
    } else if (c === 'dorsal') {
      this.camYaw = 2.58; this.camPitch = 0.72; this.camDist = isAir ? 0.26 : 0.21;
      this.camTarget = [0.0, cy, -0.005];
    } else if (c === 'side') {
      this.camYaw = 1.48; this.camPitch = 0.06; this.camDist = isAir ? 0.24 : 0.20;
      this.camTarget = [0.0, cy, 0.0];
    } else if (c === 'portrait') {
      this.camYaw = 0.90; this.camPitch = 0.05; this.camDist = 0.115;
      this.camTarget = isAir
        ? [0.0, 0.004, 0.042]
        : [0.0, this.state.view === 'winter_fluff' ? 0.062 : (this.state.view === 'foraging' ? 0.046 : 0.086), 0.032];
    } else {
      if (isAir) {
        this.camYaw = 0.88; this.camPitch = 0.18; this.camDist = 0.26;
        this.camTarget = [0.0, 0.0, 0.0];
      } else if (this.state.view === 'winter_fluff') {
        this.camYaw = 0.36; this.camPitch = 0.08; this.camDist = 0.20;
        this.camTarget = [0.0, 0.048, 0.006];
      } else if (this.state.view === 'foraging') {
        this.camYaw = 0.92; this.camPitch = 0.28; this.camDist = 0.21;
        this.camTarget = [0.0, 0.044, 0.006];
      } else {
        this.camYaw = 0.86; this.camPitch = 0.14; this.camDist = 0.21;
        this.camTarget = [0.0, 0.058, 0.006];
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

    let sunDir: Vec3 = [0.50, 0.74, 0.44];
    let sunCol: Vec3 = [1.34, 1.28, 1.18];
    let skyCol: Vec3 = [0.58, 0.78, 0.98];
    let zenith: Vec3 = [0.22, 0.48, 0.84];
    let horizon: Vec3 = [0.64, 0.79, 0.94];

    if (this.state.weather === 'snow' || this.state.view === 'winter_fluff') {
      zenith = [0.52, 0.58, 0.66]; horizon = [0.80, 0.84, 0.89];
      skyCol = [0.76, 0.80, 0.86]; sunCol = [1.18, 1.20, 1.24];
    }
    if (this.state.timePreset === 'golden') {
      sunDir = [0.66, 0.42, 0.62]; sunCol = [1.44, 1.10, 0.76];
      zenith = [0.18, 0.38, 0.72]; horizon = [0.80, 0.72, 0.64];
      skyCol = [0.74, 0.72, 0.70];
    } else if (this.state.timePreset === 'dawn') {
      sunDir = [0.82, 0.24, 0.52]; sunCol = [1.34, 0.88, 0.60];
      zenith = [0.14, 0.26, 0.54]; horizon = [0.84, 0.58, 0.44];
      skyCol = [0.76, 0.62, 0.60];
    } else if (this.state.timePreset === 'night') {
      sunDir = [-0.45, 0.52, -0.72]; sunCol = [0.22, 0.28, 0.46];
      zenith = [0.02, 0.03, 0.08]; horizon = [0.05, 0.08, 0.16];
      skyCol = [0.10, 0.14, 0.26];
    }

    const wind = this.state.weather === 'breeze' ? 0.38 : (this.state.weather === 'clear' ? 0.12 : 0.45);
    const wet = this.state.weather === 'rain' ? 0.85 : 0.0;
    const snowFluff = this.state.weather === 'snow' ? 1.0 : 0.0;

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
    const proj = perspectiveMat(fovY, w / h, 0.015, 25.0);
    const viewM = lookAtMat(eye, this.camTarget);
    const vp = mulMat4(proj, viewM);
    const modeMul = this.state.asciiMode === 'ultra' ? 1.16 : (this.state.asciiMode === 'cinema' ? 0.88 : 1.00);
    const projScale = (h / (2.0 * Math.tan(fovY * 0.5))) * modeMul;

    const isAir = this.state.view === 'fluttering';
    const isStill = this.state.behavior === 'inspect';

    // Exact view-matched head pivot matching addSculptedRobinHead() center!
    const headPivot: Vec3 = isAir
      ? [0.0, 0.003, 0.042]
      : (this.state.view === 'winter_fluff'
          ? [0.0, 0.0616, 0.0272]
          : (this.state.view === 'foraging' ? [0.0, 0.0442, 0.0408] : [0.0, 0.0864, 0.0280]));

    let bodyOffset: Vec3 = [0.0, 0.0, 0.0];
    let bodyYaw = 0.0, bodyPitch = 0.0, bodyBank = 0.0;
    let wingFlap = 0.0, tailCock = 0.0, headYaw = 0.0, headTilt = 0.0, headPitch = 0.0, songPulse = 0.0;

    if (isStill) {
      wingFlap = isAir ? -0.18 : 0.0;
    } else if (isAir) {
      wingFlap = Math.sin(elapsed * 15.0) * 0.54;
      bodyOffset = [Math.sin(elapsed * 1.4) * 0.014, Math.sin(elapsed * 3.0) * 0.008, 0.0];
      bodyBank = 0.36 * Math.sin(elapsed * 1.4);
      bodyPitch = -0.06 + Math.cos(elapsed * 15.0) * 0.04;
      tailCock = -0.10;
    } else if (this.state.behavior === 'curious') {
      const stepPhase = Math.sin(elapsed * 0.95);
      headYaw = Math.tanh(stepPhase * 2.5) * 0.38;
      headTilt = Math.tanh(Math.sin(elapsed * 0.72 + 0.8) * 2.2) * 0.22;
      headPitch = Math.sin(elapsed * 1.35) * 0.07;
      tailCock = Math.pow(Math.max(0.0, Math.sin(elapsed * 1.55)), 14.0) * 0.26;
    } else if (this.state.behavior === 'hop') {
      const cyc = (elapsed * 1.05) % 1.0;
      const inAir = cyc < 0.36;
      const u = inAir ? (cyc / 0.36) : 0.0;
      const hopArc = inAir ? Math.sin(u * Math.PI) : 0.0;
      bodyOffset = [0.0, hopArc * 0.030, Math.sin(elapsed * 0.85) * 0.016];
      bodyPitch = inAir ? (0.12 - u * 0.22) : 0.0;
      tailCock = inAir ? 0.20 : (Math.max(0.0, 0.14 - (cyc - 0.36) * 0.5) * 1.3);
      headYaw = Math.sin(elapsed * 1.6) * 0.20;
      headTilt = Math.sin(elapsed * 1.1) * 0.10;
    } else {
      headPitch = -0.20 - Math.abs(Math.sin(elapsed * 6.5)) * 0.05;
      headYaw = Math.sin(elapsed * 0.85) * 0.24;
      songPulse = 0.5 + 0.5 * Math.sin(elapsed * 14.0);
      tailCock = 0.12 + Math.sin(elapsed * 3.2) * 0.06;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.robinProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(gl.getUniformLocation(this.robinProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.robinProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uSnowFluff'), snowFluff);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSunCol'), sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uSkyCol'), skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uBodyOffset'), bodyOffset);
    gl.uniform3f(gl.getUniformLocation(this.robinProg, 'uBodyAngles'), bodyYaw, bodyPitch, bodyBank);
    gl.uniform3fv(gl.getUniformLocation(this.robinProg, 'uHeadPivot'), headPivot);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uWingFlap'), wingFlap);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uTailCock'), tailCock);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadYaw'), headYaw);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadTilt'), headTilt);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uHeadPitch'), headPitch);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uSongPulse'), songPulse);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uIsAirborne'), isAir ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.robinProg, 'uStillFreeze'), isStill ? 1.0 : 0.0);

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
