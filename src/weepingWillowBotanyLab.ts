// PIXELASCIILL Asset Workshop — Botanical Specimen Study #5: Weeping Willow (Salix babylonica)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Salix babylonica Botanical Specimens for visual approval before building the full tree:
//       1. Deeply Furrowed Interlaced Grey-Brown Willow Bark Log (closed pale-tan end-grain wood caps)
//          with rugged braided vertical ridges, dark umber fissures, sheltered moss pads & full vertical
//          micro-jitter (zero horizontal scanlines!).
//       2. Cascading Golden-Olive Weeping Whip Shoot draped with 11 long, narrow, gracefully curving
//          linear-lanceolate finely-serrulate willow leaves (pale midrib, silvery-glaucous underside;
//          Spring chartreuse-lime -> Summer fresh green -> Autumn luminous golden-yellow -> Winter amber).
//       3. Supple Golden-Olive / Reddish-Brown Winter Shoot with Salix's signature appressed pointed
//          single-scale hooded buds hugged flush along the slender stem + tiny crescent leaf scars.
//       4. Flowering Spring Catkin Shoot bearing 4 fuzzy cylindrical golden-yellow male catkins
//          (silvery fuzzy core bristling with golden stamens & leafy basal bracts) + enlarged macro catkin.
//       5. Fruiting Female Willow Catkin with pointed greenish-tan 2-valved seed capsules splitting open
//          into wispy silvery-white cottony willow down + enlarged macro splitting capsule with seed plume.

export type WillowSpecimenView = 'all' | 'bark' | 'whip' | 'buds' | 'catkins' | 'seeds';
export type WillowSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface WillowBotanyState {
  view: WillowSpecimenView;
  season: WillowSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/capsule, 1=willow leaf, 2=spring catkin, 3=cottony seed plume),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const WILLOW_ASCII_STRIDE = 15;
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

export interface GeneratedWillowBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateWillowBotany(seed = 20261207): GeneratedWillowBotany {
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
  // Helper: Solid Continuous Stem / Petiole Segment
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
    const steps = Math.max(4, Math.ceil(len / 0.012));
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
  // Helper: Supple Golden-Olive / Reddish-Amber Willow Whip Shoot (closed end-cap!)
  // ===========================================================================
  const emitWillowShoot = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number,
    reddishTint = false,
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
        const around = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.015));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const n = 0.93 + rng() * 0.14;
          // Supple golden-olive / warm yellowish-brown willow shoot (or sun-flushed reddish winter whip, 8908.jpg!)
          const tr = (reddishTint ? 0.52 : 0.48) * n;
          const tg = (reddishTint ? 0.34 : 0.46) * n;
          const tb = (reddishTint ? 0.18 : 0.16) * n;
          const glyphId = twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.021, rad * 1.25), flex, 0.5, 0.82);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.88 : 0.72;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 0.96, shade * 0.92, shade * 0.76, 0, 0, 0.024, flex, 0.5, 0.80);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Long, Narrow, Gracefully Curving Linear-Lanceolate Weeping Willow Leaf!
  //   (matching 8901.jpg, 8902.jpg, 8904.jpg — 7:1 to 9:1 slender ribbon silhouette,
  //    long acuminate tail tip, finely serrulate edges, pale cream midrib & silvery underside!)
  // ===========================================================================
  const emitWillowLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    widthRatio: number,
    curveSide: number,
    flex: number,
    pSeed: number,
    showSilveryBack = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    // Short slender petiole
    const petLen = 0.06;
    const bx = ox + fx * petLen;
    const by = oy + fy * petLen;
    const bz = oz + fz * petLen;
    emitSolidStem(ox, oy, oz, bx, by, bz, 0.008, 0.44, 0.50, 0.16, 1, flex * 0.5, flex * 0.6, pSeed);

    // Classic Salix babylonica narrow linear-lanceolate blade with drawn-out acuminate tip!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      // Widest around t = 0.30, tapering smoothly into a long slender whip-like apex!
      const env = Math.pow(Math.sin(Math.pow(t, 0.68) * Math.PI), 0.92);
      let ser = 1.0;
      if (t > 0.10 && t < 0.92) {
        const ph = (t - 0.10) * 18.0;
        const tooth = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
        ser = 0.94 + 0.08 * tooth;
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.016;
    const nAlong = Math.max(28, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.003) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));

      // Graceful sickle-like side sweep + gentle downward droop along the long slender willow blade!
      const sweepLat = curveSide * Math.pow(t, 2.0) * length * 0.18;
      const archOut = Math.sin(t * Math.PI) * length * 0.055 - Math.pow(t, 2.2) * length * 0.045;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.85 ? 0.0015 : 0.003;
        const lat = sFrac * hw + sweepLat + (rng() - 0.5) * jScale;
        const cupY = absS * hw * 0.14 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archOut + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archOut + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archOut + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.22 + fx * (t - 0.40) * 0.18,
          uy - ry * sFrac * 0.22 + fy * (t - 0.40) * 0.18,
          uz - rz * sFrac * 0.22 + fz * (t - 0.40) * 0.18
        );

        const isMidrib = Math.abs(sFrac * hw) < 0.011 && t < 0.94;
        const isEdge = absS > 0.86;
        const shade = 0.72 + 0.32 * t + (rng() - 0.5) * 0.08;

        let lr: number, lg: number, lb: number;
        if (showSilveryBack) {
          // Pale silvery-glaucous willow leaf underside (classic Salix babylonica two-tone shimmer, 8902.jpg!)
          lr = 0.30 * shade;
          lg = 0.46 * shade;
          lb = 0.36 * shade;
        } else {
          // Luminous willow-green upper surface (fresh olive-emerald)
          lr = 0.11 * shade;
          lg = 0.39 * shade;
          lb = 0.09 * shade;
        }

        if (isMidrib) {
          lr = mix(lr, 0.66, 0.78);
          lg = mix(lg, 0.74, 0.78);
          lb = mix(lb, 0.34, 0.78);
        } else if (isEdge) {
          lr *= 0.88; lg *= 0.92; lb *= 0.88;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.023 : (isEdge ? 0.021 : 0.027);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Appressed Pointed Single-Scale Salix Winter Bud (hugged tight to stem, 8908.jpg!)
  // ===========================================================================
  const emitWillowWinterBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(12, Math.ceil(length / 0.012));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Sleek teardrop-hooded single-scale willow bud tapering to a crisp pointed beak
      const env = t < 0.28 ? Math.pow(t / 0.28, 0.50) : Math.pow(Math.max(0.01, 1.0 - (t - 0.28) / 0.72), 1.15);
      const rad = maxRad * env;
      const around = Math.max(7, Math.ceil((2 * Math.PI * rad) / 0.012));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        // Glossy warm reddish-amber / golden-chestnut single bud scale
        const r = mix(0.56, 0.38, t);
        const g = mix(0.28, 0.16, t);
        const b = mix(0.10, 0.07, t);
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, 3, 0.022, flex, 0.5, 0.82);
      }
    }
  };

  // ===========================================================================
  // Helper: Fuzzy Cylindrical Golden-Yellow Spring Willow Catkin (8905.jpg, 8908.jpg!)
  // ===========================================================================
  const emitWillowCatkin = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // 2 small leafy green basal bracts cradling the catkin base (exact 8905.jpg & 8908.jpg!)
    emitWillowLeaf(ox, oy, oz, fx * 0.7 + u[0] * 0.7, fy * 0.7 + u[1] * 0.7, fz * 0.7 + u[2] * 0.7, [0, 0.2, 0.98], length * 0.45, 0.28, 0.2, flex, 0.2, false);
    emitWillowLeaf(ox, oy, oz, fx * 0.7 - u[0] * 0.7, fy * 0.7 - u[1] * 0.7, fz * 0.7 - u[2] * 0.7, [0, 0.2, 0.98], length * 0.45, 0.28, -0.2, flex, 0.25, false);

    // Dense, plush, solid fuzzy silvery-greenish catkin core + radiating golden-yellow stamen filaments & anthers!
    const steps = isMacro ? 44 : 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.36);
      const rCore = radius * 0.64 * env;
      const rMid  = radius * 0.88 * env;
      const rAnther = radius * 1.12 * env;
      const curveOffset = Math.sin(t * Math.PI) * length * 0.06;
      const cx = ox + fx * (t * length) + v[0] * curveOffset;
      const cy = oy + fy * (t * length) + v[1] * curveOffset;
      const cz = oz + fz * (t * length) + v[2] * curveOffset;

      const around = isMacro ? 20 : 14;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Solid plush silvery-olive fuzzy inner catkin core (zero dark see-through holes!)
        const isDarkBract = ((i + j) % 3 === 0);
        pushPt(cx + nx * rCore, cy + ny * rCore, cz + nz * rCore,
          nx, ny, nz,
          isDarkBract ? 0.42 : 0.72,
          isDarkBract ? 0.48 : 0.74,
          isDarkBract ? 0.28 : 0.56,
          2, isDarkBract ? 3 : 4, isMacro ? 0.038 : 0.030, flex, 0.3, 0.86);

        // Delicate pale-gold stamen filament + bright golden-yellow pollen anther tip!
        if ((i + j) % 2 === 0) {
          pushPt(cx + nx * rMid, cy + ny * rMid, cz + nz * rMid,
            nx, ny, nz, 0.86, 0.86, 0.54, 2, 7, isMacro ? 0.022 : 0.017, flex, 0.32, 0.82);
          pushPt(cx + nx * rAnther, cy + ny * rAnther, cz + nz * rAnther,
            nx, ny, nz, 0.98, 0.86, 0.12, 2, 0, isMacro ? 0.028 : 0.022, flex, 0.35, 0.90);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Mature Fruiting Female Willow Catkin with Splitting 2-Valved Seed Capsules & Cottony Down!
  //   (matching 8901.jpg pistillate catkin & 8908.jpg right!)
  // ===========================================================================
  const emitWillowSeedCatkin = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    emitSolidStem(ox, oy, oz, ox + fx * length, oy + fy * length, oz + fz * length, 0.016, 0.40, 0.48, 0.20, 0, flex * 0.5, flex, 0.5);

    // 32 plump, densely sculpted 3D teardrop willow capsules packed tightly along the fruiting spike!
    const nCapsules = 32;
    for (let i = 0; i < nCapsules; i++) {
      const t = 0.06 + (i / nCapsules) * 0.90;
      const ang = i * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const dirX = (u[0] * ca + v[0] * sa) * 0.72 + fx * 0.68;
      const dirY = (u[1] * ca + v[1] * sa) * 0.72 + fy * 0.68;
      const dirZ = (u[2] * ca + v[2] * sa) * 0.72 + fz * 0.68;
      const [cdx, cdy, cdz] = normalize3(dirX, dirY, dirZ);
      const { u: cu, v: cv } = tangentFrame(cdx, cdy, cdz);

      const bx = ox + fx * (t * length);
      const by = oy + fy * (t * length);
      const bz = oz + fz * (t * length);
      const capLen = radius * 1.15;

      // Solid 3D teardrop capsule body (5 axial rings x 5 radial points)
      for (let s = 1; s <= 5; s++) {
        const st = s / 5;
        const cRad = Math.sin(Math.pow(st, 0.75) * Math.PI) * 0.036;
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
            mix(0.42, 0.56, st), mix(0.54, 0.44, st), mix(0.20, 0.16, st),
            0, s === 5 ? 15 : 3, 0.025, flex, 0.5, 0.80);
        }
      }

      // Soft billowing cottony willow fluff nested organically right inside the split capsule mouth!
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
  // SPECIMEN 1: Deeply Furrowed Interlaced Grey-Brown Weeping Willow Bark Log!
  // Positioned at [-3.65, 0.0, 0.0] (full axial micro-jitter -> zero scanlines!)
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Pale Creamy-Tan Willow Wood End-Grain Caps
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
          const isHeart = rr < radius * 0.44;
          const shade = (isHeart ? 0.64 : 0.86) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 0.98, shade * 0.84, shade * 0.68,
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.80);
        }
      }
    }

    // Pre-generate sheltered riverside moss pads on lower willow bark (visible around lower trunk!)
    const mossPads: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let m = 0; m < 12; m++) {
      mossPads.push({
        y: by0 + 0.20 + rng() * 1.85,
        ang: (m < 5 ? 0.5 : 2.1) + rng() * 1.8,
        radY: 0.14 + rng() * 0.24,
        radA: 0.14 + rng() * 0.22,
      });
    }

    // 1B. Deeply Furrowed Craggy Interlaced Diamond-Ridged Grey-Brown Willow Bark!
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Deep craggy braided diamond ridges + secondary fine vertical bark cracks (rugged wood, NOT smooth satin metal!)
        const d1 = Math.abs(Math.sin(ang * 5.5 + y * 1.15 + Math.sin(y * 1.9) * 0.42));
        const d2 = Math.abs(Math.sin(ang * 5.5 - y * 1.05 + Math.cos(y * 1.7) * 0.42));
        const fineCrack = Math.abs(Math.sin(ang * 17.0 + Math.sin(y * 2.8) * 0.8));
        const ridgeRaw = Math.max(d1, d2) * 0.82 + fineCrack * 0.18;
        const ridge = clamp((ridgeRaw - 0.22) / 0.70, 0, 1);

        let isMoss = false;
        for (let m = 0; m < mossPads.length; m++) {
          const mp = mossPads[m];
          const dy = (y - mp.y) / mp.radY;
          if (Math.abs(dy) > 1.2) continue;
          let da = Math.abs(ang - mp.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          const dx = da / mp.radA;
          if (dx * dx + dy * dy < 0.78 + 0.30 * Math.sin(ang * 10.0 + y * 8.0)) { isMoss = true; break; }
        }

        const n = 0.90 + rng() * 0.18;
        let localR = radius * (0.935 + 0.085 * ridge);
        let r: number, g: number, b: number, glyphId: number, satinFlag = 0.65;

        if (isMoss) {
          localR = radius * 1.006;
          r = 0.10 * n; g = 0.29 * n; b = 0.06 * n;
          glyphId = rng() < 0.5 ? 4 : 3;
          satinFlag = 0.58;
        } else {
          // Deep dark chocolate-umber fissures -> rugged weathered warm grey-brown willow ridges!
          r = mix(0.085, 0.42, ridge) * n;
          g = mix(0.065, 0.35, ridge) * n;
          b = mix(0.050, 0.26, ridge) * n;
          glyphId = ridge < 0.34 ? 7 : (ridge < 0.68 ? 1 : 3);
          satinFlag = mix(0.36, 0.72, ridge);
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Cascading Golden-Olive Weeping Whip Shoot with 11 Narrow Lanceolate Leaves!
  // Positioned at center-left [-0.55, 0.15, 0.0] (matching 8902.jpg & 8904.jpg!)
  // ===========================================================================
  {
    const whipPts: [number, number, number][] = [
      [-1.08,  1.65, -0.04],
      [-0.78,  1.56,  0.02],
      [-0.58,  1.02,  0.06],
      [-0.52,  0.25,  0.08],
      [-0.56, -0.58,  0.06],
      [-0.64, -1.48,  0.04],
    ];
    emitWillowShoot(whipPts, 0.036, 0.015, 0.04, 0.45, false, true, false);

    // 11 Long Narrow Curving Willow Leaves in true 3D helical spiral phyllotaxis around the weeping whip!
    const leafSpecs: { p: [number, number, number]; dir: [number, number, number]; face: [number, number, number]; len: number; curve: number; back: boolean; ps: number }[] = [
      { p: [-0.76,  1.52, 0.02], dir: [-0.82, -0.44,  0.36], face: [ 0.25, 0.20, 0.95], len: 1.06, curve: -0.9, back: false, ps: 0.12 },
      { p: [-0.62,  1.18, 0.05], dir: [ 0.64, -0.64, -0.42], face: [-0.35, 0.16, 0.92], len: 1.14, curve:  0.8, back: true,  ps: 0.20 },
      { p: [-0.56,  0.84, 0.07], dir: [-0.62, -0.68, -0.38], face: [ 0.35, 0.14, 0.92], len: 1.18, curve: -0.8, back: false, ps: 0.28 },
      { p: [-0.53,  0.48, 0.08], dir: [ 0.56, -0.74,  0.38], face: [-0.30, 0.14, 0.94], len: 1.16, curve:  0.7, back: false, ps: 0.36 },
      { p: [-0.52,  0.14, 0.08], dir: [-0.58, -0.74,  0.34], face: [ 0.32, 0.12, 0.94], len: 1.18, curve: -0.7, back: true,  ps: 0.44 },
      { p: [-0.54, -0.18, 0.07], dir: [ 0.52, -0.76, -0.38], face: [-0.34, 0.12, 0.93], len: 1.12, curve:  0.8, back: false, ps: 0.52 },
      { p: [-0.56, -0.50, 0.06], dir: [-0.54, -0.78, -0.32], face: [ 0.28, 0.12, 0.95], len: 1.08, curve: -0.7, back: false, ps: 0.60 },
      { p: [-0.59, -0.82, 0.05], dir: [ 0.46, -0.82,  0.34], face: [-0.28, 0.12, 0.95], len: 1.00, curve:  0.7, back: true,  ps: 0.68 },
      { p: [-0.61, -1.12, 0.05], dir: [-0.44, -0.84,  0.30], face: [ 0.24, 0.12, 0.96], len: 0.94, curve: -0.6, back: false, ps: 0.76 },
      { p: [-0.63, -1.36, 0.04], dir: [ 0.34, -0.88, -0.26], face: [-0.22, 0.10, 0.97], len: 0.86, curve:  0.5, back: false, ps: 0.84 },
      { p: [-0.64, -1.48, 0.04], dir: [-0.14, -0.96,  0.18], face: [ 0.10, 0.10, 0.99], len: 0.82, curve: -0.4, back: false, ps: 0.92 },
    ];
    for (let li = 0; li < leafSpecs.length; li++) {
      const ls = leafSpecs[li];
      emitWillowLeaf(ls.p[0], ls.p[1], ls.p[2], ls.dir[0], ls.dir[1], ls.dir[2],
        ls.face, ls.len, 0.135, ls.curve, 0.16 + li * 0.03, ls.ps, ls.back);
    }
  }

  // ===========================================================================
  // SPECIMEN 3: Supple Reddish-Golden Winter Shoot with Appressed Single-Scale Buds!
  // Positioned at [1.55, 0.18, 0.10] (matching 8908.jpg left!)
  // ===========================================================================
  {
    const budTwigPts: [number, number, number][] = [
      [1.50, -1.72, 0.06],
      [1.54, -0.85, 0.09],
      [1.52,  0.04, 0.10],
      [1.56,  0.94, 0.08],
      [1.54,  1.78, 0.06],
    ];
    emitWillowShoot(budTwigPts, 0.052, 0.028, 0.02, 0.16, true, true, false);

    // Classic Salix alternating appressed pointed single-scale buds hugged tight against the stem!
    const nodes: [number, number, number, number][] = [
      [1.53, -1.10, 0.08,  1],
      [1.54, -0.42, 0.09, -1],
      [1.52,  0.26, 0.10,  1],
      [1.55,  0.96, 0.08, -1],
    ];
    for (let bi = 0; bi < nodes.length; bi++) {
      const [bx, by, bz, side] = nodes[bi];
      emitWillowWinterBud(bx + side * 0.025, by, bz + 0.01, side * 0.24, 0.96, 0.08, 0.34, 0.065, 0.06 + bi * 0.03);
      // Tiny pale V-shaped crescent leaf scar directly beneath each appressed willow bud
      for (let sc = -1; sc <= 1; sc++) {
        pushPt(bx + side * 0.040, by - 0.03 + Math.abs(sc) * 0.01, bz + 0.02 + sc * 0.018,
          side, -0.2, 0.5, 0.72, 0.66, 0.52, 0, 14, 0.024, 0.05, 0.5, 0.76);
      }
    }
    emitWillowWinterBud(1.54, 1.78, 0.06, 0.02, 1.00, 0.05, 0.36, 0.062, 0.16);
  }

  // ===========================================================================
  // SPECIMEN 4: Spring Flowering Shoot with Fuzzy Golden-Yellow Male Catkins + Macro Catkin!
  // Positioned at [3.55, 1.00, 0.12] (matching 8905.jpg & 8908.jpg!)
  // ===========================================================================
  {
    const fx = 3.42, fy = 0.95, fz = 0.12;
    emitWillowShoot([[fx - 0.06, fy - 0.85, fz - 0.02], [fx, fy + 0.05, fz], [fx + 0.04, fy + 0.90, fz]], 0.044, 0.024, 0.04, 0.18, true, true, true);

    // 4 Fuzzy Cylindrical Golden-Yellow Spring Catkins emerging alternately along the shoot!
    emitWillowCatkin(fx - 0.03, fy - 0.42, fz, -0.78, 0.58, 0.22, 0.76, 0.125, 0.14, false);
    emitWillowCatkin(fx + 0.01, fy - 0.05, fz,  0.80, 0.56, 0.22, 0.80, 0.130, 0.18, false);
    emitWillowCatkin(fx + 0.02, fy + 0.34, fz, -0.74, 0.64, 0.20, 0.74, 0.120, 0.22, false);
    emitWillowCatkin(fx + 0.03, fy + 0.68, fz,  0.72, 0.66, 0.20, 0.68, 0.115, 0.26, false);

    // Enlarged Macro Single Fuzzy Golden-Yellow Catkin standing upright right beside the shoot!
    emitWillowCatkin(4.64, 0.54, 0.22, 0.14, 0.98, 0.12, 1.12, 0.20, 0.14, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Mature Fruiting Female Catkin with Splitting 2-Valved Seed Capsules
  //             & Cottony White Willow Down + Macro Open Seed Capsule!
  // Positioned at [3.55, -1.18, 0.18] (matching 8901.jpg & 8908.jpg!)
  // ===========================================================================
  {
    const sx = 3.36, sy = -1.25, sz = 0.18;
    emitWillowShoot([[sx - 0.42, sy + 0.45, sz - 0.04], [sx, sy + 0.18, sz]], 0.042, 0.028, 0.04, 0.14, false, true, true);

    // Pair of mature fruiting female willow catkins bursting with cottony white seed plumes!
    emitWillowSeedCatkin(sx, sy + 0.16, sz, 0.48, -0.84, 0.24, 0.96, 0.15, 0.24);
    emitWillowSeedCatkin(sx - 0.14, sy + 0.26, sz, -0.36, -0.90, 0.24, 0.84, 0.14, 0.28);

    // Enlarged Macro Open 2-Valved Willow Seed Capsule (true 3D curved boat valves + wispy curving cotton plume!)
    const mx = 4.62, my = -1.48, mz = 0.24;
    emitSolidStem(mx, my - 0.26, mz, mx, my + 0.02, mz, 0.015, 0.42, 0.46, 0.20, 0, 0.06, 0.10, 0.5);
    // Two deeply sculpted 3D recurved boat-shaped valves (solid from front AND side!)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const flareX = 0.03 + Math.pow(t, 1.35) * 0.26;
        const vy = my + t * 0.40 - Math.pow(t, 3.0) * 0.06;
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
            mix(0.44, 0.60, t), mix(0.52, 0.44, t), mix(0.20, 0.16, t), 0, 3, 0.026, 0.10, 0.5, 0.84);
        }
      }
    }
    // Glossy dark chestnut willow seed nestled inside the open cup + graceful wispy curving cottony filaments!
    for (let si = 0; si < 12; si++) {
      const phi = Math.acos(1.0 - 2.0 * ((si + 0.5) / 12));
      const th = si * 2.39996;
      pushPt(mx + Math.sin(phi) * Math.cos(th) * 0.045, my + 0.18 + Math.cos(phi) * 0.068, mz + Math.sin(phi) * Math.sin(th) * 0.045,
        Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
        0.28, 0.14, 0.06, 0, 0, 0.026, 0.12, 0.5, 0.82);
    }
    // Soft billowing cottony core halo + 18 gracefully arching wispy silk strands (zero rigid straight sticks!)
    for (let f = 0; f < 36; f++) {
      const phi = Math.acos(1.0 - 2.0 * ((f + 0.5) / 36));
      const th = f * 2.39996;
      const rad = 0.06 + rng() * 0.11;
      pushPt(mx + Math.sin(phi) * Math.cos(th) * rad, my + 0.30 + Math.cos(phi) * rad * 0.85, mz + Math.sin(phi) * Math.sin(th) * rad,
        Math.sin(phi) * Math.cos(th), Math.cos(phi) + 0.3, Math.sin(phi) * Math.sin(th),
        0.95, 0.96, 0.98, 3, 8, 0.025, 0.18, 0.6, 0.90);
    }
    for (let h = 0; h < 18; h++) {
      const a = (h / 18) * Math.PI * 2 + rng() * 0.2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const strandLen = 0.24 + (h % 3) * 0.09;
      for (let st = 1; st <= 9; st++) {
        const ft = st / 9;
        const archOut = Math.pow(ft, 1.35) * strandLen * 0.82;
        const liftY = ft * strandLen * 0.95 - Math.pow(ft, 2.4) * 0.08;
        const wave = Math.sin(ft * 5.0 + h) * 0.018;
        pushPt(mx + ca * archOut + wave, my + 0.24 + liftY, mz + sa * archOut * 0.85,
          ca, 0.5, sa, 0.96, 0.97, 0.99, 3, st % 2 === 0 ? 10 : 8, mix(0.018, 0.013, ft), 0.16 + ft * 0.16, 0.6, 0.88);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / WILLOW_ASCII_STRIDE,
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

  if (flex > 0.001) {
    float ph = pos.x * 1.3 + pos.y * 1.1 + pos.z * 0.9;
    float gust = sin(uTime * 1.7 + ph) * 0.65 + sin(uTime * 3.1 - ph * 1.5) * 0.35;
    pos.x += gust * 0.032 * flex;
    pos.z += gust * 0.018 * flex;
  }

  // Authentic Salix babylonica Seasonal Shifts:
  //   - Willow Leaves (kind=1): Spring glowing chartreuse-lime -> Summer olive-emerald with silvery underside ->
  //                             Autumn LUMINOUS GOLDEN-YELLOW -> Winter dry warm amber!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.48, 0.70, uSeason);
    float winT = smoothstep(0.78, 0.92, uSeason);
    albedo = mix(albedo, vec3(0.40, 0.68, 0.10) * (0.86 + 0.26 * variant), springT * 0.62);
    vec3 willowGold = mix(vec3(0.88, 0.76, 0.08), vec3(0.84, 0.58, 0.06), variant);
    albedo = mix(albedo, willowGold * (0.86 + 0.26 * pSeed), autT * 0.94);
    albedo = mix(albedo, vec3(0.48, 0.34, 0.14), winT * 0.62);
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
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.46, 0.90) : 0.50;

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

export class WillowBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WillowBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedWillowBotany;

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

  public state: WillowBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WillowBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Weeping Willow Botany Lab');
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

    this.specimen = generateWillowBotany(20261207);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = WILLOW_ASCII_STRIDE * 4;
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

  public setView(view: WillowSpecimenView): void {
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
    } else if (view === 'whip') {
      this.orbitTarget = [-0.62, 0.05, 0.05];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.04;
      this.orbitDist = 4.6;
    } else if (view === 'buds') {
      this.orbitTarget = [1.54, 0.16, 0.09];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.8;
    } else if (view === 'catkins') {
      this.orbitTarget = [4.04, 1.02, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.95;
    } else {
      this.orbitTarget = [3.90, -1.24, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.2;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: WillowSeasonPreset): void {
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
