// PIXELASCIILL Asset Workshop — Botanical Specimen Study #7: River Aspen (Populus tremula / tremuloides)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete River Aspen Botanical Specimens for visual approval before building the full tree:
//       1. Chalky Pale Silvery-Cream / Greenish-White Aspen Bark Log with signature dark charcoal
//          diamond-shaped "aspen eye" branch scars, dark furrowed basal bark, full axial micro-jitter
//          (zero scanlines) & closed pale creamy-white aspen end-grain wood caps.
//       2. Leafy Quaking Aspen Shoot with 6 alternating rounded/orbicular wavy-toothed leaves suspended
//          on extra-long slender flattened petioles (with subtle quaking flutter & 3D spiral tilt;
//          Spring bronze-lime -> Summer fresh green -> Autumn glowing golden-yellow -> Winter tan).
//       3. Winter Aspen Shoot with glossy mahogany-brown sharp conical-pointed overlapping-scale buds
//          curving slightly inward along the slender olive-brown stem + pale leaf scars.
//       4. Flowering Spring Aspen Catkin Shoot bearing 3 long, plush, pendulous silvery-fuzzy catkins
//          studded with crimson-red stamen anthers (axial micro-jitter -> zero stacked-disc rings) +
//          an enlarged macro hanging aspen catkin.
//       5. Fruiting Female Aspen Catkin with plump 3D green ovoid-beaked seed capsules bursting with
//          silky white cottony fluff + an enlarged macro 2-valved recurved green capsule releasing
//          its dark seed & arching silky white pappus plume!

export type AspenSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'catkins' | 'seeds';
export type AspenSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface AspenBotanyState {
  view: AspenSpecimenView;
  season: AspenSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/capsule, 1=quaking leaf, 2=spring catkin, 3=cotton plume),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ASPEN_ASCII_STRIDE = 15;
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

export interface GeneratedAspenBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateRiverAspenBotany(seed = 20261207): GeneratedAspenBotany {
  const rng = createRng(seed);
  const buf: number[] = [];

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  // ===========================================================================
  // Helper: Solid Continuous Stem / Long Quaking Petiole
  // ===========================================================================
  const emitSolidStem = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    radius: number,
    r: number, g: number, b: number,
    kind: number, flexStart: number, flexEnd: number, pSeed: number
  ) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.004) return;
    const steps = Math.max(5, Math.ceil(len / 0.012));
    const [fx, fy, fz] = [dx / len, dy / len, dz / len];
    const { u, v } = tangentFrame(fx, fy, fz);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ax + dx * t, cy = ay + dy * t, cz = az + dz * t;
      const flex = mix(flexStart, flexEnd, t);
      if (radius < 0.014) {
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.018, radius * 2.1), flex, pSeed, 0.78);
      } else {
        for (let j = 0; j < 5; j++) {
          const ang = (j / 5) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.022, radius * 1.4), flex, pSeed, 0.78);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Smooth Olive-Brown / Reddish-Tan Aspen Twig (closed pale-cream cap!)
  // ===========================================================================
  const emitAspenTwig = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number,
    capBottom = true,
    capTop = false
  ) => {
    const twigGlyphs = [1, 3, 6, 4];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.005) continue;
      const [fx, fy, fz] = [dx / len, dy / len, dz / len];
      const { u, v } = tangentFrame(fx, fy, fz);
      const steps = Math.max(6, Math.ceil(len / 0.015));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(9, Math.ceil((2 * Math.PI * rad) / 0.015));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isLent = rng() < 0.04;
          const n = 0.92 + rng() * 0.14;
          // Smooth glossy olive-chestnut / warm reddish-tan aspen twig (8952, 8955, 8956.jpg!)
          const tr = isLent ? 0.78 : 0.46 * n;
          const tg = isLent ? 0.72 : 0.34 * n;
          const tb = isLent ? 0.56 : 0.22 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.022, rad * 1.22), flex, 0.5, 0.80);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.90 : 0.80;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 0.98, shade * 0.94, shade * 0.84, 0, 0, 0.025, flex, 0.5, 0.82);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Rounded Orbicular Wavy-Toothed River Aspen Leaf on Extra-Long Quaking Petiole!
  //   (matching 8952, 8953, 8954, 8955, 8956.jpg — sub-circular coin-shaped blade,
  //    coarsely scalloped wavy-dentate teeth, short point, extra-long slender petiole!)
  // ===========================================================================
  const emitAspenLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    widthRatio: number,
    petioleLen: number,
    flex: number,
    pSeed: number,
    showSilveryBack = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    // Signature EXTRA-LONG slender gracefully curved quaking-aspen petiole!
    const midX = ox + fx * (petioleLen * 0.52) + ux * 0.03;
    const midY = oy + fy * (petioleLen * 0.52) + uy * 0.03;
    const midZ = oz + fz * (petioleLen * 0.52) + uz * 0.03;
    const bx = ox + fx * petioleLen;
    const by = oy + fy * petioleLen;
    const bz = oz + fz * petioleLen;
    emitSolidStem(ox, oy, oz, midX, midY, midZ, 0.009, 0.44, 0.54, 0.22, 1, flex * 0.35, flex * 0.60, pSeed);
    emitSolidStem(midX, midY, midZ, bx, by, bz, 0.009, 0.46, 0.58, 0.24, 1, flex * 0.60, flex * 0.85, pSeed);

    // Sub-circular / orbicular aspen blade with broad slightly flattened base & wavy crenate-dentate teeth!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      // Wide rounded coin-like heart/circle peaking near t = 0.44 with crisp short apex tip
      const env = Math.pow(Math.sin(Math.pow(t, 0.78) * Math.PI), 0.72);
      let ser = 1.0;
      if (t > 0.14 && t < 0.94) {
        const ph = (t - 0.14) * 9.5;
        const tooth = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
        const mask = Math.sin(clamp((t - 0.14) / 0.80, 0, 1) * Math.PI);
        ser = 0.88 + mask * 0.15 * tooth;
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.017;
    const nAlong = Math.max(24, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.052 - t * t * length * 0.036;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.86 ? 0.002 : 0.0035;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;

        // Palm-pinnate radiating aspen veins (2 strong basal lateral veins + 4 upper pairs!)
        const veinCoord = (t - 0.02) * 5.2 - Math.pow(absS, 1.05) * 1.65;
        const veinFrac = veinCoord - Math.round(veinCoord);
        const isMidrib = Math.abs(lat) < 0.012 && t < 0.94;
        const isLatVein = (t > 0.06 && t < 0.90 && absS > 0.05 && absS < 0.92 && Math.abs(veinFrac) < 0.095);
        const isEdge = absS > 0.88;
        const cupY = absS * hw * 0.12 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.22 + fx * (t - 0.45) * 0.20,
          uy - ry * sFrac * 0.22 + fy * (t - 0.45) * 0.20,
          uz - rz * sFrac * 0.22 + fz * (t - 0.45) * 0.20
        );

        const shade = 0.72 + 0.30 * t + (rng() - 0.5) * 0.08;
        let lr: number, lg: number, lb: number;
        if (showSilveryBack) {
          // Pale chalky silvery-mint underside (8955, 8956.jpg!)
          lr = 0.44 * shade;
          lg = 0.58 * shade;
          lb = 0.42 * shade;
        } else {
          // Fresh luminous emerald-green aspen upper face
          lr = 0.12 * shade;
          lg = 0.42 * shade;
          lb = 0.10 * shade;
        }

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.75;
          lr = mix(lr, 0.58, vb * 0.72);
          lg = mix(lg, 0.72, vb * 0.72);
          lb = mix(lb, 0.32, vb * 0.72);
        } else if (isEdge) {
          lr *= 0.86; lg *= 0.92; lb *= 0.86;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.025 : (isEdge ? 0.023 : 0.029);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Glossy Conical-Pointed Mahogany-Brown Aspen Winter Bud (8953, 8955.jpg!)
  // ===========================================================================
  const emitAspenWinterBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    inwardCurveX = 0.0
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    // High-density axial sampling with micro-jitter + subtle inward hug curvature (zero traffic-cone rings!)
    const steps = Math.max(22, Math.ceil(length / 0.009));
    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = Math.max(9, Math.ceil((2 * Math.PI * maxRad) / 0.012));
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = t < 0.26 ? Math.pow(t / 0.26, 0.52) : Math.pow(Math.max(0.01, 1.0 - (t - 0.26) / 0.74), 1.24);
        const rad = maxRad * env;
        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.14;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Subtle curved claw-like tip hugging slightly back toward the aspen stem (8953 & 8955.jpg!)
        const bend = inwardCurveX * Math.pow(t, 1.85) * length * 0.26;
        // Diagonal overlapping bud-scale shading instead of horizontal stripes
        const scaleDiag = 0.88 + 0.18 * Math.sin(t * 16.0 + ang * 2.0);
        const r = mix(0.40, 0.22, t) * scaleDiag;
        const g = mix(0.14, 0.07, t) * scaleDiag;
        const b = mix(0.06, 0.03, t) * scaleDiag;
        pushPt(ox + fx * (t * length) + bend + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, 3, 0.021, flex, 0.5, 0.88);
      }
    }
  };

  // ===========================================================================
  // Helper: Plush Pendulous Silvery-Fuzzy & Crimson-Anthered Spring Aspen Catkin!
  //   (matching 8952, 8953, 8955.jpg — axial micro-jitter -> ZERO stacked-disc rings!)
  // ===========================================================================
  const emitAspenMaleCatkin = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = isMacro ? 68 : 48;

    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = isMacro ? 20 : 14;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        // Graceful organic teardrop-taper (fuller near upper third, tapering softly to a feathery dangling tip!)
        const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.02, 0.98), 0.84) * Math.PI), 0.44);
        const rCore = radius * 0.64 * env;
        const rAnther = radius * 0.94 * env;
        const rFuzzy = radius * (1.08 + rng() * 0.12) * env;
        const curveSway = Math.sin(t * Math.PI) * length * 0.065;
        const cx = ox + fx * (t * length) + u[0] * curveSway;
        const cy = oy + fy * (t * length) + u[1] * curveSway;
        const cz = oz + fz * (t * length) + u[2] * curveSway;

        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.20;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Warm smoky-taupe fuzzy core + deep crimson-maroon bract scales & pollen anthers (matching 8952, 8953, 8955.jpg!)
        const antherWave = Math.sin(t * 38.0 + ang * 3.0) * Math.cos(t * 26.0 - ang * 4.0);
        const isAnther = antherWave > 0.22;
        pushPt(cx + nx * rCore, cy + ny * rCore, cz + nz * rCore,
          nx, ny, nz, 0.56, 0.52, 0.48, 2, 4, isMacro ? 0.034 : 0.027, flex + t * 0.22, 0.3, 0.84);

        if (isAnther) {
          pushPt(cx + nx * rAnther, cy + ny * rAnther, cz + nz * rAnther,
            nx, ny, nz, 0.58, 0.12, 0.14, 2, 0, isMacro ? 0.030 : 0.024, flex + t * 0.23, 0.33, 0.82);
        } else if ((i + j) % 2 === 0) {
          // Soft feathery silvery-grey hairs haloing the catkin
          pushPt(cx + nx * rFuzzy, cy + ny * rFuzzy, cz + nz * rFuzzy,
            nx, ny, nz, 0.78, 0.78, 0.80, 2, 8, isMacro ? 0.024 : 0.019, flex + t * 0.25, 0.36, 0.88);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Fruiting Female Aspen Catkin with Plump 3D Green Beaked Capsules & Cotton Down!
  //   (matching 8952 center & 8953 right!)
  // ===========================================================================
  const emitAspenSeedCatkin = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    emitSolidStem(ox, oy, oz, ox + fx * length, oy + fy * length, oz + fz * length, 0.015, 0.38, 0.50, 0.20, 0, flex * 0.5, flex, 0.5);

    const nCapsules = 30;
    for (let i = 0; i < nCapsules; i++) {
      const t = 0.06 + (i / nCapsules) * 0.90;
      const ang = i * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const [cdx, cdy, cdz] = normalize3(
        (u[0] * ca + v[0] * sa) * 0.72 + fx * 0.68,
        (u[1] * ca + v[1] * sa) * 0.72 + fy * 0.68,
        (u[2] * ca + v[2] * sa) * 0.72 + fz * 0.68
      );
      const { u: cu, v: cv } = tangentFrame(cdx, cdy, cdz);
      const bx = ox + fx * (t * length);
      const by = oy + fy * (t * length);
      const bz = oz + fz * (t * length);
      const capLen = radius * 1.15;

      // Plump 3D pear-shaped green Populus seed capsule
      for (let s = 1; s <= 5; s++) {
        const st = s / 5;
        const cRad = Math.sin(Math.pow(st, 0.72) * Math.PI) * 0.036;
        const px = bx + cdx * (st * capLen);
        const py = by + cdy * (st * capLen);
        const pz = bz + cdz * (st * capLen);
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * Math.PI * 2 + s;
          const rnx = cu[0] * Math.cos(a) + cv[0] * Math.sin(a);
          const rny = cu[1] * Math.cos(a) + cv[1] * Math.sin(a);
          const rnz = cu[2] * Math.cos(a) + cv[2] * Math.sin(a);
          pushPt(px + rnx * cRad, py + rny * cRad, pz + rnz * cRad,
            rnx, rny, rnz,
            mix(0.32, 0.46, st), mix(0.54, 0.60, st), mix(0.16, 0.22, st),
            0, s === 5 ? 15 : 3, 0.025, flex, 0.5, 0.80);
        }
      }

      // Soft billowing silky white aspen cotton nested inside mature split capsules!
      if (i % 3 === 0) {
        const tipX = bx + cdx * (capLen * 0.96);
        const tipY = by + cdy * (capLen * 0.96);
        const tipZ = bz + cdz * (capLen * 0.96);
        for (let f = 0; f < 9; f++) {
          const phi = Math.acos(1.0 - 2.0 * ((f + 0.5) / 9));
          const th = f * 2.39996;
          const fR = 0.045 * (0.5 + 0.5 * rng());
          pushPt(
            tipX + Math.sin(phi) * Math.cos(th) * fR,
            tipY + Math.cos(phi) * fR,
            tipZ + Math.sin(phi) * Math.sin(th) * fR,
            cdx, cdy + 0.3, cdz, 0.95, 0.96, 0.98, 3, 8, 0.024, flex + 0.08, 0.6, 0.88
          );
        }
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Chalky Silvery-Cream / Greenish-White River Aspen Bark Log
  //             with Signature Dark Charcoal "Aspen Eyes" & Basal Furrows (8958.jpg!)
  // Positioned at [-3.65, 0.0, 0.0]
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Pale Creamy-White Aspen End-Grain Wood Caps
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.034);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.034));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 38.0 + Math.sin(ang * 3.0) * 0.4) * 0.5 + 0.5;
          const shade = (0.82 + 0.14 * ringBand) * (rr < radius * 0.35 ? 0.94 : 1.0);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 0.96, shade * 0.92, shade * 0.80,
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.84);
        }
      }
    }

    // Pre-generate iconic dark charcoal diamond/almond-shaped "aspen eye" branch scars!
    const eyeScars: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let e = 0; e < 18; e++) {
      eyeScars.push({
        y: by0 + 0.95 + rng() * (height - 1.25),
        ang: rng() * Math.PI * 2,
        radY: 0.075 + rng() * 0.095,
        radA: 0.18 + rng() * 0.24,
      });
    }

    // 1B. Smooth Chalky Greenish-Cream / Bone-White Aspen Bark + Crisp Charcoal Eyes + Irregular Corky Base!
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Organic uneven corky basal bark (multi-harmonic warped height & diamond cracks — zero regular barcode slits!)
        const baseEdgeH = 0.82 + 0.34 * Math.sin(ang * 2.0 + 0.7) + 0.22 * Math.cos(ang * 5.0 - 1.1) + 0.12 * Math.sin(ang * 8.0 + 2.3);
        const baseT = clamp(1.0 - (y - by0) / baseEdgeH, 0, 1);
        const wB = Math.sin(y * 3.1 + ang * 3.0) * 0.65 + Math.cos(y * 5.2 - ang * 4.0) * 0.40;
        const cCrack = Math.abs(Math.sin(ang * 6.0 + wB)) * 0.60 + Math.abs(Math.sin(y * 4.5 + ang * 2.0 - wB)) * 0.40;
        const isBaseRough = baseT > 0.14 && (cCrack < 0.42 + baseT * 0.38);

        // Crisp dark charcoal-black arched "aspen eye" branch scars with subtle horizontal brow & knot center!
        let eyeStrength = 0.0;
        for (let e = 0; e < eyeScars.length; e++) {
          const es = eyeScars[e];
          const dy = (y - es.y) / es.radY;
          if (Math.abs(dy) > 1.35) continue;
          let da = Math.abs(ang - es.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          const dx = da / es.radA;
          // Curved eyebrow arch + central dark diamond knot
          const archDy = dy - 0.35 * (1.0 - dx * dx);
          const distEye = Math.abs(archDy) * 1.15 + 0.68 * dx * dx;
          if (distEye < 0.82) {
            eyeStrength = Math.max(eyeStrength, clamp(1.0 - distEye / 0.82, 0.25, 1.0));
          }
        }
        const isFineLent = eyeStrength < 0.1 && !isBaseRough && Math.abs(Math.sin(y * 15.0 + Math.sin(ang * 4.0) * 0.8)) > 0.968 && Math.sin(ang * 5.0 + y * 2.5) > 0.30;

        const n = 0.95 + rng() * 0.10;
        let localR = radius;
        let r: number, g: number, b: number, glyphId: number, satinFlag = 0.86;

        if (isBaseRough) {
          const plate = clamp((cCrack - 0.16) / 0.42, 0, 1);
          localR = radius * (0.965 + 0.042 * plate);
          r = mix(0.07, 0.28, plate) * n;
          g = mix(0.065, 0.26, plate) * n;
          b = mix(0.06, 0.23, plate) * n;
          glyphId = plate < 0.35 ? 7 : 1;
          satinFlag = mix(0.36, 0.62, plate);
        } else if (eyeStrength > 0.1) {
          localR = radius * (1.004 + 0.010 * eyeStrength);
          const dark = mix(0.24, 0.065, eyeStrength);
          r = dark * n; g = dark * 0.96 * n; b = dark * 0.90 * n;
          glyphId = eyeStrength > 0.55 ? 0 : 1;
          satinFlag = 0.42;
        } else if (isFineLent) {
          r = 0.36 * n; g = 0.38 * n; b = 0.34 * n;
          glyphId = 10;
          satinFlag = 0.68;
        } else {
          // Warm chalky bone-white / pale greenish-cream aspen bark (8958.jpg!)
          const greenWash = 0.5 + 0.5 * Math.sin(y * 1.4 + ang * 2.0);
          r = mix(0.76, 0.88, greenWash) * n;
          g = mix(0.81, 0.89, greenWash) * n;
          b = mix(0.69, 0.80, greenWash) * n;
          glyphId = rng() < 0.5 ? 4 : 3;
          satinFlag = 0.88;
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Quaking Aspen Shoot (6 Alternating Orbicular Leaves on Long Petioles!)
  // Positioned at center-left [-0.55, 0.18, 0.0] (matching 8953, 8955, 8956.jpg!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [-1.08, -1.44, -0.05],
      [-0.82, -0.72,  0.02],
      [-0.58,  0.00,  0.06],
      [-0.40,  0.72,  0.05],
      [-0.24,  1.30,  0.02],
    ];
    emitAspenTwig(twigPts, 0.044, 0.024, 0.04, 0.22, true, false);
    emitAspenWinterBud(-0.24, 1.30, 0.02, 0.24, 0.96, 0.08, 0.24, 0.052, 0.22);

    // 6 Rounded Coin-Like Quaking Aspen Leaves suspended on extra-long slender petioles with 3D spiral tilt!
    emitAspenLeaf(-0.82, -0.72, 0.02, -0.78,  0.42,  0.30, [-0.24, 0.20, 0.95], 0.82, 0.94, 0.44, 0.28, 0.16, false);
    emitAspenLeaf(-0.68, -0.34, 0.04,  0.80, -0.10, -0.28, [ 0.26, 0.22, 0.94], 0.88, 0.96, 0.48, 0.34, 0.30, false);
    emitAspenLeaf(-0.58,  0.00, 0.06, -0.80,  0.36, -0.26, [-0.26, 0.18, 0.95], 0.90, 0.96, 0.50, 0.38, 0.44, true);
    emitAspenLeaf(-0.46,  0.42, 0.06,  0.78,  0.34,  0.28, [ 0.24, 0.20, 0.95], 0.86, 0.94, 0.46, 0.42, 0.58, false);
    emitAspenLeaf(-0.34,  0.84, 0.04, -0.60,  0.72,  0.24, [-0.20, 0.18, 0.96], 0.80, 0.92, 0.42, 0.46, 0.72, false);
    emitAspenLeaf(-0.24,  1.30, 0.02,  0.24,  0.94, -0.16, [ 0.12, 0.16, 0.98], 0.76, 0.92, 0.36, 0.50, 0.84, false);
  }

  // ===========================================================================
  // SPECIMEN 3: Winter Aspen Twig with Glossy Sharp Conical-Pointed Mahogany Buds!
  // Positioned at [1.55, 0.18, 0.10] (matching 8952 top-right, 8953 right, 8955!)
  // ===========================================================================
  {
    const budTwigPts: [number, number, number][] = [
      [1.48, -1.72, 0.05],
      [1.54, -0.86, 0.08],
      [1.50,  0.02, 0.10],
      [1.56,  0.88, 0.08],
      [1.52,  1.66, 0.06],
    ];
    emitAspenTwig(budTwigPts, 0.052, 0.028, 0.02, 0.16, true, false);

    // Alternating sharp conical-pointed mahogany winter buds hugging slightly inward + larger terminal bud!
    const nodes: [number, number, number, number][] = [
      [1.53, -1.04, 0.08,  1],
      [1.51, -0.36, 0.09, -1],
      [1.52,  0.34, 0.09,  1],
      [1.55,  1.02, 0.08, -1],
    ];
    for (let bi = 0; bi < nodes.length; bi++) {
      const [bx, by, bz, side] = nodes[bi];
      emitAspenWinterBud(bx + side * 0.022, by, bz + 0.01, side * 0.36, 0.92, 0.08, 0.36, 0.066, 0.06 + bi * 0.03, -side);
      for (let sc = -1; sc <= 1; sc++) {
        pushPt(bx + side * 0.042, by - 0.03 + Math.abs(sc) * 0.01, bz + 0.02 + sc * 0.018,
          side, -0.2, 0.5, 0.78, 0.72, 0.58, 0, 14, 0.024, 0.05, 0.5, 0.78);
      }
    }
    emitAspenWinterBud(1.52, 1.66, 0.06, -0.02, 1.00, 0.05, 0.42, 0.078, 0.16);
  }

  // ===========================================================================
  // SPECIMEN 4: Flowering Spring Aspen Catkin Shoot (3 Plush Silvery-Fuzzy &
  //             Crimson-Anthered Hanging Catkins + Enlarged Macro Hanging Catkin!)
  // Positioned at [3.55, 1.05, 0.12] (matching 8952, 8953, 8955.jpg!)
  // ===========================================================================
  {
    const fx = 3.34, fy = 1.66, fz = 0.12;
    emitAspenTwig([[fx - 0.44, fy - 0.24, fz - 0.04], [fx - 0.06, fy + 0.06, fz], [fx + 0.34, fy - 0.02, fz + 0.04]], 0.044, 0.028, 0.04, 0.14, true, true);

    const catkins: { x: number; y: number; z: number; dx: number; len: number }[] = [
      { x: fx - 0.14, y: fy + 0.02, z: fz + 0.06, dx: -0.06, len: 1.18 },
      { x: fx + 0.10, y: fy + 0.04, z: fz + 0.14, dx:  0.02, len: 1.28 },
      { x: fx + 0.32, y: fy - 0.01, z: fz + 0.02, dx:  0.07, len: 1.14 },
    ];
    for (const c of catkins) {
      emitAspenMaleCatkin(c.x, c.y, c.z, c.dx, -0.99, 0.05, c.len, 0.110, 0.14, false);
    }

    // Enlarged Macro Single Silvery-Fuzzy Crimson-Anthered Aspen Catkin!
    emitSolidStem(4.42, 1.74, 0.20, 4.42, 1.56, 0.20, 0.015, 0.44, 0.32, 0.20, 0, 0.08, 0.12, 0.5);
    emitAspenMaleCatkin(4.42, 1.56, 0.20, 0.03, -0.99, 0.05, 1.30, 0.165, 0.14, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Fruiting Female Aspen Catkin with Plump 3D Green Beaked Capsules
  //             + Macro Open 2-Valved Recurved Green Capsule & Silky White Cotton Plume!
  // Positioned at [3.55, -1.18, 0.18] (matching 8952 bottom-right & 8953 bottom-right!)
  // ===========================================================================
  {
    const sx = 3.36, sy = -1.24, sz = 0.18;
    emitAspenTwig([[sx - 0.44, sy + 0.48, sz - 0.04], [sx, sy + 0.20, sz]], 0.042, 0.026, 0.04, 0.14, true, true);

    emitAspenSeedCatkin(sx, sy + 0.18, sz, 0.42, -0.86, 0.22, 0.96, 0.15, 0.24);
    emitAspenSeedCatkin(sx - 0.16, sy + 0.28, sz, -0.34, -0.90, 0.22, 0.84, 0.14, 0.28);

    // Enlarged Macro Open 2-Valved Recurved Green Aspen Seed Capsule + Silky White Plume (8952 bottom-right!)
    const mx = 4.38, my = -1.48, mz = 0.24;
    emitSolidStem(mx, my - 0.26, mz, mx, my + 0.02, mz, 0.015, 0.36, 0.48, 0.18, 0, 0.06, 0.10, 0.5);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const flareX = 0.03 + Math.pow(t, 1.35) * 0.26;
        const vy = my + t * 0.38 - Math.pow(t, 2.8) * 0.09;
        const halfAng = Math.sin(clamp(t, 0.05, 0.96) * Math.PI) * 1.05;
        const nArc = 9;
        for (let k = -nArc; k <= nArc; k++) {
          const af = k / nArc;
          const phi = af * halfAng;
          const boatR = 0.12 * Math.sin(clamp(t, 0.08, 0.95) * Math.PI) + 0.02;
          const vx = mx + side * (flareX + (Math.cos(phi) - 1.0) * boatR * 0.55);
          const vz = mz + Math.sin(phi) * boatR;
          const [nx, ny, nz] = normalize3(side * Math.cos(phi), 0.25, Math.sin(phi));
          pushPt(vx, vy, vz, nx, ny, nz,
            mix(0.24, 0.44, t), mix(0.46, 0.58, t), mix(0.14, 0.20, t), 0, 3, 0.026, 0.10, 0.5, 0.84);
        }
      }
    }
    // Glossy dark chestnut aspen seed + billowing silky cotton halo & 18 arching wisps!
    for (let si = 0; si < 12; si++) {
      const phi = Math.acos(1.0 - 2.0 * ((si + 0.5) / 12));
      const th = si * 2.39996;
      pushPt(mx + Math.sin(phi) * Math.cos(th) * 0.044, my + 0.18 + Math.cos(phi) * 0.066, mz + Math.sin(phi) * Math.sin(th) * 0.044,
        Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
        0.24, 0.12, 0.06, 0, 0, 0.026, 0.12, 0.5, 0.82);
    }
    for (let f = 0; f < 36; f++) {
      const phi = Math.acos(1.0 - 2.0 * ((f + 0.5) / 36));
      const th = f * 2.39996;
      const rad = 0.06 + rng() * 0.11;
      pushPt(mx + Math.sin(phi) * Math.cos(th) * rad, my + 0.30 + Math.cos(phi) * rad * 0.85, mz + Math.sin(phi) * Math.sin(th) * rad,
        Math.sin(phi) * Math.cos(th), Math.cos(phi) + 0.3, Math.sin(phi) * Math.sin(th),
        0.95, 0.96, 0.98, 3, 8, 0.025, 0.18, 0.6, 0.90);
    }
    for (let h = 0; h < 26; h++) {
      const a = (h / 26) * Math.PI * 2 + rng() * 0.18;
      const ca = Math.cos(a), sa = Math.sin(a);
      const strandLen = 0.20 + (h % 3) * 0.075;
      for (let st = 1; st <= 14; st++) {
        const ft = st / 14;
        const archOut = Math.pow(ft, 1.30) * strandLen * 0.78;
        const liftY = ft * strandLen * 0.92 - Math.pow(ft, 2.4) * 0.07;
        const wave = Math.sin(ft * 5.0 + h) * 0.015;
        pushPt(mx + ca * archOut + wave, my + 0.22 + liftY, mz + sa * archOut * 0.82,
          ca, 0.5, sa, 0.95, 0.96, 0.98, 3, st % 2 === 0 ? 10 : 8, mix(0.021, 0.015, ft), 0.16 + ft * 0.16, 0.6, 0.90);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ASPEN_ASCII_STRIDE,
  };
}

// ==============================================================================
// Shaders — Clean Dark Botanical Studio Backdrop + Satin-Aware Pure 3D ASCII Renderer
// ==============================================================================
const BG_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const BG_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 c = vUv - 0.5;
  float rad = length(c * vec2(1.1, 1.0));
  vec3 centerCol = vec3(0.075, 0.090, 0.125);
  vec3 edgeCol   = vec3(0.020, 0.024, 0.043);
  vec3 col = mix(centerCol, edgeCol, smoothstep(0.08, 0.82, rad));
  outColor = vec4(col, 1.0);
}
`;

const SPECIMEN_VS = `#version 300 es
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
uniform float uSeason;
uniform vec3 uSunDir;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vKind;
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vec3 pos = aPos;
  vec3 albedo = aColor;

  // Iconic Quaking Aspen flutter: gentle macro sway + rapid delicate leaf tremble on long petioles!
  if (flex > 0.001) {
    float ph = pos.x * 1.4 + pos.y * 1.1 + pos.z * 0.9;
    float gust = sin(uTime * 1.8 + ph) * 0.65 + sin(uTime * 3.2 - ph * 1.6) * 0.35;
    float quake = (kind > 0.5 && kind < 1.5) ? sin(uTime * 9.5 + pSeed * 24.0 + pos.y * 5.0) * 0.011 : 0.0;
    pos.x += (gust * 0.022 + quake) * flex;
    pos.z += (gust * 0.014 + quake * 0.7) * flex;
  }

  // Authentic River Aspen Seasonal Shifts:
  //   - Leaves (kind=1): Spring bronze-flushed lime -> Summer luminous emerald ->
  //                      Autumn ELECTRIFYING GLOWING GOLDEN-YELLOW & AMBER (8957, 8959.jpg!) -> Winter dry russet!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.46, 0.68, uSeason);
    float winT = smoothstep(0.78, 0.92, uSeason);
    albedo = mix(albedo, vec3(0.44, 0.62, 0.14) * (0.86 + 0.26 * variant), springT * 0.60);
    vec3 aspenGold = mix(vec3(1.00, 0.78, 0.04), vec3(0.94, 0.46, 0.03), clamp(pSeed * 0.65 + variant * 0.35, 0.0, 1.0));
    albedo = mix(albedo, aspenGold * (0.92 + 0.18 * pSeed), autT * 0.98);
    albedo = mix(albedo, vec3(0.46, 0.30, 0.14), winT * 0.66);
  }

  vec3 N = normalize(aNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.38) / 1.38, 0.0, 1.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16;

  vec3 lit = albedo * (vec3(0.36, 0.39, 0.44) + vec3(1.18, 1.15, 1.08) * (ndl * 0.72 + wrapNdl * 0.34)) + albedo * rim;
  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.44, 0.90) : 0.50;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5) ? 44.0 : 30.0;
  float ptSize = clamp((baseSize * uProjScale) / dist, 2.2, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const SPECIMEN_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vKind;
in float vSatin;

out vec4 outColor;

void main() {
  if (vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.42) discard;
    float bgMult = mix(0.48, 0.84, vSatin);
    float fgMult = mix(1.22, 1.10, vSatin);
    vec3 bgCell = vColor * bgMult;
    vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
    vec3 col = mix(bgCell, fgCell, smoothstep(0.26, 0.70, ink));
    outColor = vec4(col, 1.0);
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.34) discard;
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

function lookAtMat4(eye: [number, number, number], target: [number, number, number]): Float32Array {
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

  return new Float32Array([
    rx, ux, -fx, 0,
    ry, uy, -fy, 0,
    rz, uz, -fz, 0,
    -(rx * eye[0] + ry * eye[1] + rz * eye[2]),
    -(ux * eye[0] + uy * eye[1] + uz * eye[2]),
    fx * eye[0] + fy * eye[1] + fz * eye[2],
    1,
  ]);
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

export class RiverAspenBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AspenBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedAspenBotany;

  private orbitYaw = 0.06;
  private orbitPitch = 0.04;
  private orbitDist = 10.6;
  private orbitTarget: [number, number, number] = [0.35, 0.0, 0.10];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: AspenBotanyState = {
    view: 'all',
    season: 'autumn',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AspenBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for River Aspen Botany Lab');
    this.gl = gl;

    this.bgProg = compileProgram(gl, BG_VS, BG_FS);
    this.specProg = compileProgram(gl, SPECIMEN_VS, SPECIMEN_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const bgVao = gl.createVertexArray();
    const specVao = gl.createVertexArray();
    const specVbo = gl.createBuffer();
    if (!bgVao || !specVao || !specVbo) throw new Error('Failed to create VAO/VBO');
    this.bgVao = bgVao;
    this.specVao = specVao;
    this.specVbo = specVbo;

    this.specimen = generateRiverAspenBotany(20261207);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = ASPEN_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.specVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.specVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.specimen.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.specimen.pointCount;
    this.onUpdate?.(this.state);
  }

  public setView(view: AspenSpecimenView): void {
    this.state.view = view;
    if (view === 'all') {
      this.orbitTarget = [0.35, 0.0, 0.10];
      this.orbitYaw = 0.05;
      this.orbitPitch = 0.04;
      this.orbitDist = 10.6;
    } else if (view === 'bark') {
      this.orbitTarget = [-3.65, 0.0, 0.0];
      this.orbitYaw = 0.22;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.5;
    } else if (view === 'leaf') {
      this.orbitTarget = [-0.55, 0.18, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.04;
      this.orbitDist = 4.6;
    } else if (view === 'buds') {
      this.orbitTarget = [1.54, 0.16, 0.09];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.8;
    } else if (view === 'catkins') {
      this.orbitTarget = [3.86, 1.05, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.1;
    } else {
      this.orbitTarget = [3.84, -1.16, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.9;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: AspenSeasonPreset): void {
    this.state.season = s;
    this.onUpdate?.(this.state);
  }

  public toggleAutoSpin(): void {
    this.state.autoSpin = !this.state.autoSpin;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.1, 18.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.007;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.006, -1.25, 1.25);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.1, 18.0);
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
      if (this.state.autoSpin) {
        this.orbitYaw += dt * 0.42;
      }
      this.render((now - this.startMs) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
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
      this.orbitTarget[1] + sp * this.orbitDist,
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (46 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.08, 80.0);
    const view = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, view);
    const projScale = (h * 0.5) / tanHalf;

    const seasonPhase =
      this.state.season === 'spring' ? 0.14 :
      this.state.season === 'summer' ? 0.38 :
      this.state.season === 'autumn' ? 0.68 : 0.90;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0.02, 0.024, 0.043, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.bgProg);
    gl.bindVertexArray(this.bgVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    gl.useProgram(this.specProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.specProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.specProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.specProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.specProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.specProg, 'uSeason'), seasonPhase);
    gl.uniform3f(gl.getUniformLocation(this.specProg, 'uSunDir'), 0.48, 0.68, 0.55);
    gl.uniform1i(gl.getUniformLocation(this.specProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.specProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);

    gl.bindVertexArray(this.specVao);
    gl.drawArrays(gl.POINTS, 0, this.specimen.pointCount);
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
