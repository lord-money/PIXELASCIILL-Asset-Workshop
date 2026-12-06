// PIXELASCIILL Asset Workshop — Botanical Specimen Study #4.2: Wild Crabapple (Malus sylvestris)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Malus sylvestris Botanical Specimens for visual approval before building the full tree:
//       1. Scaly Flaking Grey-Brown Crabapple Bark Log (closed warm pinkish heartwood / creamy sapwood
//          end-grain caps) with irregular blocky cracking plates, deep dark fissures, green moss tufts,
//          pale crustose lichen & full axial micro-jitter (zero horizontal scanlines!).
//       2. Knotted Fruiting Spur Twig with alternating broadly ovate-elliptic finely crenate-serrate
//          crabapple leaves featuring deeply impressed pinnate/reticulate veins (Spring fresh green ->
//          Summer glossy forest green -> Autumn golden-amber & russet-crimson mottled!).
//       3. Gnarled Ringed-Spur Winter Twig with stubby fruiting spurs, a characteristic sharp wild
//          crabapple spur-thorn, and plump reddish-brown ovoid buds with pale downy scale tips.
//       4. Spring Apple Blossom Cluster: deep rose-pink rounded flower buds opening into 5-petaled
//          cupped snow-white blossoms flushed with blush pink and golden-yellow stamen rings + a
//          densely sculpted stalked macro single blossom.
//       5. Hanging Wild Crabapple Cluster: 5 plump glossy pomes dangling on slender curved stalks
//          (green in Summer -> warm yellow-green with a vivid rosy-red sun-blushed cheek in Autumn,
//          tiny dark calyx crown at bottom) + true 3D hemispherical halved crabapple cross-section
//          showing creamy flesh and the iconic 5-pointed star core with dark brown apple pips!

export type CrabappleSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'blossoms' | 'fruit';
export type CrabappleSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface CrabappleBotanyState {
  view: CrabappleSpecimenView;
  season: CrabappleSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/pip, 1=leaf, 2=blossom/pink bud, 3=crabapple pome),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const CRABAPPLE_ASCII_STRIDE = 15;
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

export interface GeneratedCrabappleBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateCrabappleBotany(seed = 20261206): GeneratedCrabappleBotany {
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
  // Helper: Solid Continuous Stem / Pedicel Segment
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
      if (radius < 0.015) {
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.019, radius * 2.0), flex, pSeed, 0.76);
      } else {
        for (let j = 0; j < 5; j++) {
          const ang = (j / 5) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.022, radius * 1.4), flex, pSeed, 0.76);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Gnarled Grey-Brown Crabapple Twig (optional ringed-spur ridges, closed end-cap!)
  // ===========================================================================
  const emitCrabappleTwig = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number,
    ringedSpur = false,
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
      const steps = Math.max(6, Math.ceil(len / 0.016));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const ringBump = ringedSpur ? (1.0 + 0.055 * Math.sin(tAll * 34.0)) : 1.0;
        const rad = mix(rStart, rEnd, tAll) * ringBump;
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.016));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isLent = rng() < 0.045;
          const n = 0.90 + rng() * 0.18;
          // Weathered grey-brown gnarled Malus sylvestris twig
          const tr = isLent ? 0.68 : 0.36 * n;
          const tg = isLent ? 0.64 : 0.28 * n;
          const tb = isLent ? 0.54 : 0.21 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.023, rad * 1.18), flex, 0.5, 0.78);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.86 : 0.70;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 1.0, shade * 0.86, shade * 0.70, 0, 0, 0.026, flex, 0.5, 0.78);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Broadly Ovate-Elliptic Finely Crenate-Serrate Wild Crabapple Leaf
  //   (matching 8873.jpg, 8872.jpg, 8871.jpg, 8867.jpg!)
  // ===========================================================================
  const emitCrabappleLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    widthRatio: number,
    petioleLen: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    const bx = ox + fx * petioleLen;
    const by = oy + fy * petioleLen;
    const bz = oz + fz * petioleLen;
    emitSolidStem(ox, oy, oz, bx, by, bz, 0.011, 0.36, 0.44, 0.16, 1, flex * 0.4, flex * 0.6, pSeed);

    // Broadly ovate apple leaf with rounded base, finely crenate-serrate margin & short acuminate tip!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      const env = Math.pow(Math.sin(Math.pow(t, 0.76) * Math.PI), 0.82);
      let ser = 1.0;
      if (t > 0.12 && t < 0.94) {
        const ph = (t - 0.12) * 14.0;
        const tooth = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
        const mask = Math.sin(clamp((t - 0.12) / 0.82, 0, 1) * Math.PI);
        ser = 0.92 + mask * 0.10 * tooth;
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.019;
    const nAlong = Math.max(24, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.068 - t * t * length * 0.052;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.86 ? 0.002 : 0.004;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;

        // Curved arcuate apple-leaf veins sweeping upward toward the tip!
        const veinCoord = (t - 0.04) * 6.5 - Math.pow(absS, 1.15) * 1.45;
        const veinFrac = veinCoord - Math.round(veinCoord);
        const isMidrib = Math.abs(lat) < 0.013 && t < 0.94;
        const isLatVein = (t > 0.08 && t < 0.90 && absS > 0.06 && absS < 0.92 && Math.abs(veinFrac) < 0.092);
        const isEdge = absS > 0.88;
        const cupY = absS * hw * 0.16 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.24 + fx * (t - 0.42) * 0.22,
          uy - ry * sFrac * 0.24 + fy * (t - 0.42) * 0.22,
          uz - rz * sFrac * 0.24 + fz * (t - 0.42) * 0.22
        );

        const shade = 0.68 + 0.34 * t + (rng() - 0.5) * 0.08;
        let lr = 0.088 * shade;
        let lg = 0.365 * shade;
        let lb = 0.068 * shade;

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.74;
          lr = mix(lr, 0.50, vb * 0.74);
          lg = mix(lg, 0.66, vb * 0.74);
          lb = mix(lb, 0.26, vb * 0.74);
        } else if (isEdge) {
          lr *= 0.86; lg *= 0.92; lb *= 0.86;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.028 : (isEdge ? 0.025 : 0.032);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Plump Reddish-Brown Blunt Ovoid Crabapple Winter Bud with Pale Downy Tips!
  // ===========================================================================
  const emitCrabappleWinterBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(12, Math.ceil(length / 0.013));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const env = Math.pow(Math.sin(clamp(t, 0.04, 0.98) * Math.PI), 0.62);
      const rad = maxRad * env;
      const around = Math.max(7, Math.ceil((2 * Math.PI * rad) / 0.013));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        const isDowny = t > 0.66 && (i + j) % 2 === 0;
        const r = isDowny ? 0.72 : mix(0.46, 0.34, t);
        const g = isDowny ? 0.68 : mix(0.18, 0.13, t);
        const b = isDowny ? 0.64 : mix(0.14, 0.10, t);
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, isDowny ? 8 : 3, 0.024, flex, 0.5, 0.76);
      }
    }
  };

  // ===========================================================================
  // Helper: Densely Sculpted 5-Petaled Blush-Pink & Snow-White Wild Crabapple Blossom!
  //   (matching 8873, 8871, 8870, 8868, 8867.jpg!)
  // ===========================================================================
  const emitCrabappleBlossom = (
    cx: number, cy: number, cz: number,
    normalDir: [number, number, number],
    radius: number,
    flex: number,
    isMacro = false
  ) => {
    const [ux, uy, uz] = normalize3(normalDir[0], normalDir[1], normalDir[2]);
    const { u: rx, v: bx } = tangentFrame(ux, uy, uz);

    // Solid filled pale green-cream receptacle cup closing the blossom center completely (ZERO dark ring!)
    for (let ir = 0; ir <= 4; ir++) {
      const rr = (ir / 4) * radius * 0.28;
      const nPts = Math.max(1, Math.round(ir * 7));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = cx + (rx[0] * ca + bx[0] * sa) * rr + ux * (radius * 0.03);
        const py = cy + (rx[1] * ca + bx[1] * sa) * rr + uy * (radius * 0.03);
        const pz = cz + (rx[2] * ca + bx[2] * sa) * rr + uz * (radius * 0.03);
        const innerT = ir / 4;
        pushPt(px, py, pz, ux, uy, uz,
          mix(0.68, 0.92, innerT), mix(0.76, 0.90, innerT), mix(0.32, 0.74, innerT),
          2, 0, isMacro ? 0.036 : 0.028, flex, 0.4, 0.86);
      }
    }

    // 5 Broad Cupped Rounded Petals: Snow-white inner heart -> vivid rosy-pink wild crabapple blush rim!
    const nRad = isMacro ? 14 : 9;
    for (let p = 0; p < 5; p++) {
      const pAng = (p / 5) * Math.PI * 2 + 0.18;
      const pc = Math.cos(pAng), ps = Math.sin(pAng);
      const pdx = rx[0] * pc + bx[0] * ps;
      const pdy = rx[1] * pc + bx[1] * ps;
      const pdz = rx[2] * pc + bx[2] * ps;
      const tdx = -rx[0] * ps + bx[0] * pc;
      const tdy = -rx[1] * ps + bx[1] * pc;
      const tdz = -rx[2] * ps + bx[2] * pc;

      for (let ir = 1; ir <= nRad; ir++) {
        const rt = ir / nRad;
        const pWidth = Math.pow(Math.sin(Math.pow(rt, 0.66) * Math.PI), 0.65) * radius * 0.46;
        const nLat = isMacro ? Math.max(1, Math.ceil(pWidth / 0.016)) : Math.max(1, Math.ceil(pWidth / 0.019));
        const radDist = radius * (0.14 + 0.86 * rt);
        const cup = Math.pow(rt, 1.25) * radius * 0.22;

        for (let il = -nLat; il <= nLat; il++) {
          const latFrac = nLat > 0 ? il / nLat : 0;
          const latDist = latFrac * pWidth;
          const px = cx + pdx * radDist + tdx * latDist + ux * cup;
          const py = cy + pdy * radDist + tdy * latDist + uy * cup;
          const pz = cz + pdz * radDist + tdz * latDist + uz * cup;
          // Distinct rose-pink outer blush over snow-white inner petal (exact 8867, 8868, 8870.jpg!)
          const pinkEdge = clamp(Math.pow(rt, 1.45) * 0.72 + Math.abs(latFrac) * 0.34, 0, 1);
          const pr = mix(0.98, 0.96, pinkEdge);
          const pg = mix(0.96, 0.36, pinkEdge * 0.86);
          const pb = mix(0.94, 0.50, pinkEdge * 0.82);
          pushPt(px, py, pz, ux, uy, uz, pr, pg, pb, 2, (ir + Math.abs(il)) % 2 === 0 ? 0 : 4, isMacro ? 0.028 : 0.026, flex, 0.4, 0.88);
        }
      }
    }
    const nStamens = isMacro ? 20 : 10;
    for (let s = 0; s < nStamens; s++) {
      const a = (s / nStamens) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const sr = radius * (isMacro ? 0.36 : 0.32);
      const sx = cx + (rx[0] * ca + bx[0] * sa) * sr + ux * (radius * 0.32);
      const sy = cy + (rx[1] * ca + bx[1] * sa) * sr + uy * (radius * 0.32);
      const sz = cz + (rx[2] * ca + bx[2] * sa) * sr + uz * (radius * 0.32);
      if (isMacro) {
        emitSolidStem(
          cx + (rx[0] * ca + bx[0] * sa) * (radius * 0.14) + ux * (radius * 0.08),
          cy + (rx[1] * ca + bx[1] * sa) * (radius * 0.14) + uy * (radius * 0.08),
          cz + (rx[2] * ca + bx[2] * sa) * (radius * 0.14) + uz * (radius * 0.08),
          sx, sy, sz, 0.008, 0.94, 0.92, 0.78, 2, flex, flex, 0.4
        );
      }
      pushPt(sx, sy, sz, ux, uy, uz, 0.96, 0.80, 0.10, 2, 8, isMacro ? 0.024 : 0.021, flex, 0.4, 0.88);
    }
  };

  // Unopened Deep Rose-Pink Rounded Apple Blossom Bud (8867.jpg, 8869.jpg!)
  const emitPinkBlossomBud = (
    cx: number, cy: number, cz: number,
    radius: number,
    flex: number
  ) => {
    const nLat = 15;
    for (let i = 0; i <= nLat; i++) {
      const phi = (i / nLat) * Math.PI;
      const sinP = Math.sin(phi), cosP = Math.cos(phi);
      const around = Math.max(6, Math.round(sinP * 24));
      for (let j = 0; j < around; j++) {
        const theta = (j / around) * Math.PI * 2 + i * 0.618;
        const nx = sinP * Math.cos(theta), ny = cosP, nz = sinP * Math.sin(theta);
        const isBase = i > nLat - 4;
        const r = isBase ? 0.28 : mix(0.92, 0.96, 1.0 - i / nLat);
        const g = isBase ? 0.46 : mix(0.18, 0.44, 1.0 - i / nLat);
        const b = isBase ? 0.14 : mix(0.30, 0.52, 1.0 - i / nLat);
        pushPt(cx + nx * radius * 0.88, cy + ny * radius * 1.12, cz + nz * radius * 0.88,
          nx, ny, nz, r, g, b, 2, 0, 0.029, flex, 0.3, 0.88);
      }
    }
  };

  // ===========================================================================
  // Helper: Smooth, Plump, Glossy Wild Crabapple Pome (Apple Shape with Dimpled Base & Sun-Blush Cheek!)
  //   (matching 8874.jpg, 8873.jpg, 8872.jpg, 8867.jpg!)
  // ===========================================================================
  const emitWildCrabapple = (
    cx: number, cy: number, cz: number,
    radius: number,
    blushDirX: number, blushDirZ: number,
    flex: number,
    pSeed: number
  ) => {
    const [bdx, , bdz] = normalize3(blushDirX, 0.0, blushDirZ);
    // High spherical density (24x46) + solid 0.036 cell size -> completely smooth, seamless waxy apple skin!
    const nLat = 24;
    for (let i = 0; i <= nLat; i++) {
      const phi = (i / nLat) * Math.PI;
      const sinP = Math.sin(phi), cosP = Math.cos(phi);
      const around = Math.max(8, Math.round(sinP * 46));
      const dimple = (i <= 2 || i >= nLat - 2) ? 0.86 : 1.0;
      const shoulder = 1.0 + 0.07 * Math.sin(phi * 2.0);

      for (let j = 0; j < around; j++) {
        const theta = (j / around) * Math.PI * 2 + i * 0.618;
        const nx = sinP * Math.cos(theta);
        const ny = cosP;
        const nz = sinP * Math.sin(theta);

        const isCalyx = (i >= nLat - 1);
        const blushMask = clamp((nx * bdx + nz * bdz + ny * 0.45) * 0.65 + 0.35, 0, 1);
        const lentDot = rng() < 0.035 ? 0.88 : 1.0;

        let r: number, g: number, b: number;
        if (isCalyx) {
          r = 0.16; g = 0.14; b = 0.08;
        } else {
          r = mix(0.56, 0.88, blushMask * blushMask) * lentDot;
          g = mix(0.68, 0.10, blushMask * blushMask) * lentDot;
          b = mix(0.08, 0.05, blushMask * blushMask) * lentDot;
        }

        pushPt(
          cx + nx * radius * shoulder,
          cy + ny * radius * 0.90 * dimple,
          cz + nz * radius * shoulder,
          nx, ny, nz, r, g, b, isCalyx ? 0 : 3, isCalyx ? 8 : 0, 0.036, flex, pSeed,
          isCalyx ? 0.50 : clamp(blushMask, 0.05, 0.95)
        );
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Scaly Flaking Grey-Brown Crabapple Bark Log (closed warm heartwood caps!)
  // Positioned at [-3.65, 0.0, 0.0] (matching 8869.jpg & 8868.jpg!)
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Warm Pinkish-Brown Heartwood / Creamy Sapwood End-Grain Caps (exact 8869.jpg!)
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.034);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.034));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 42.0 + Math.sin(ang * 3.0) * 0.4) * 0.5 + 0.5;
          const isHeart = rr < radius * 0.48;
          const shade = (isHeart ? 0.62 : 0.86) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 1.02, shade * (isHeart ? 0.72 : 0.88), shade * (isHeart ? 0.54 : 0.70),
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.80);
        }
      }
    }

    // Pre-generate organic ruffled moss tufts & round pale crustose lichen patches (NO diagonal stripes!)
    const mossPads: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let m = 0; m < 10; m++) {
      mossPads.push({
        y: by0 + 0.25 + rng() * 2.1,
        ang: 2.0 + rng() * 2.2, // sheltered flank
        radY: 0.16 + rng() * 0.28,
        radA: 0.16 + rng() * 0.26,
      });
    }
    const lichenPads: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let l = 0; l < 22; l++) {
      lichenPads.push({
        y: by0 + 0.30 + rng() * (height - 0.60),
        ang: rng() * Math.PI * 2,
        radY: 0.09 + rng() * 0.18,
        radA: 0.12 + rng() * 0.22,
      });
    }

    // 1B. Organic Irregular Scaly Flaking Grey-Brown Wild Crabapple Bark (NO uniform brick grid!)
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Multi-harmonic organic warping for authentic jagged vertical flaking apple-bark scales (8869.jpg!)
        const w1 = Math.sin(y * 1.7 + ang * 2.0) * 0.72 + Math.cos(y * 3.1 - ang * 3.0) * 0.42;
        const vCrack = Math.abs(Math.sin(ang * 6.0 + w1)) * 0.70 + Math.abs(Math.cos(ang * 10.0 - w1 * 1.3)) * 0.30;
        const plateIdx = Math.floor((ang * 6.0 + w1) / Math.PI);
        const hCrack = Math.abs(Math.sin(y * 2.8 + plateIdx * 2.3 + Math.sin(ang * 4.0 + y) * 0.75));
        const plateRelief = clamp(Math.min(vCrack, hCrack * 1.35) / 0.32, 0, 1);

        let isMoss = false;
        for (let m = 0; m < mossPads.length; m++) {
          const mp = mossPads[m];
          const dy = (y - mp.y) / mp.radY;
          if (Math.abs(dy) > 1.2) continue;
          let da = Math.abs(ang - mp.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          const dx = da / mp.radA;
          if (dx * dx + dy * dy < 0.80 + 0.32 * Math.sin(ang * 11.0 + y * 9.0)) { isMoss = true; break; }
        }

        let isLichen = false;
        if (!isMoss && plateRelief > 0.45) {
          for (let l = 0; l < lichenPads.length; l++) {
            const lp = lichenPads[l];
            const dy = (y - lp.y) / lp.radY;
            if (Math.abs(dy) > 1.2) continue;
            let da = Math.abs(ang - lp.ang);
            if (da > Math.PI) da = Math.PI * 2 - da;
            const dx = da / lp.radA;
            if (dx * dx + dy * dy < 0.82 + 0.28 * Math.sin(ang * 9.0 - y * 8.0)) { isLichen = true; break; }
          }
        }

        const n = 0.92 + rng() * 0.14;
        let localR = radius * (0.965 + 0.048 * plateRelief);
        let r: number, g: number, b: number, glyphId: number, satinFlag = 0.74;

        if (isMoss) {
          localR = radius * 1.022;
          r = 0.11 * n; g = 0.31 * n; b = 0.07 * n;
          glyphId = rng() < 0.5 ? 4 : 5;
          satinFlag = 0.48;
        } else if (isLichen) {
          localR = radius * 1.015;
          r = 0.72 * n; g = 0.76 * n; b = 0.68 * n;
          glyphId = 4;
          satinFlag = 0.84;
        } else {
          r = mix(0.14, 0.48, plateRelief) * n;
          g = mix(0.11, 0.42, plateRelief) * n;
          b = mix(0.08, 0.35, plateRelief) * n;
          glyphId = plateRelief < 0.28 ? 7 : (plateRelief < 0.65 ? 1 : 3);
          satinFlag = mix(0.42, 0.80, plateRelief);
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Knotted Crabapple Spur Twig (Broadly Ovate Crenate-Serrate Leaves!)
  // Positioned at center-left [-0.55, 0.20, 0.0] (matching 8872, 8873, 8867.jpg!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [-1.12, -1.42, -0.05],
      [-0.84, -0.70,  0.02],
      [-0.58,  0.02,  0.06],
      [-0.38,  0.72,  0.05],
      [-0.22,  1.28,  0.02],
    ];
    emitCrabappleTwig(twigPts, 0.050, 0.028, 0.04, 0.22, false, true, false);
    emitCrabappleWinterBud(-0.22, 1.28, 0.02, 0.22, 0.96, 0.08, 0.22, 0.055, 0.22);

    // 6 Broadly Ovate-Elliptic Crabapple Leaves with Arcuate Veins & Crenate-Serrate Margins!
    emitCrabappleLeaf(-0.84, -0.70,  0.02, -0.84,  0.44,  0.10, [-0.12, 0.18, 0.97], 0.92, 0.72, 0.22, 0.24, 0.16);
    emitCrabappleLeaf(-0.70, -0.35,  0.04,  0.88, -0.18,  0.12, [ 0.14, 0.18, 0.97], 0.96, 0.74, 0.24, 0.28, 0.30);
    emitCrabappleLeaf(-0.58,  0.02,  0.06, -0.86,  0.38,  0.12, [-0.14, 0.18, 0.97], 1.00, 0.74, 0.24, 0.32, 0.44);
    emitCrabappleLeaf(-0.46,  0.42,  0.06,  0.86,  0.30,  0.12, [ 0.14, 0.18, 0.97], 0.94, 0.72, 0.22, 0.36, 0.58);
    emitCrabappleLeaf(-0.34,  0.82,  0.04, -0.68,  0.70,  0.10, [-0.10, 0.16, 0.98], 0.88, 0.70, 0.20, 0.40, 0.72);
    emitCrabappleLeaf(-0.22,  1.28,  0.02,  0.24,  0.96,  0.08, [ 0.06, 0.16, 0.98], 0.84, 0.68, 0.18, 0.42, 0.84);
  }

  // ===========================================================================
  // SPECIMEN 3: Gnarled Ringed-Spur Winter Twig with Sharp Wild Spur-Thorn & Plump Buds!
  // Positioned at [1.55, 0.18, 0.10] (matching 8873 right, 8871 right, 8868 top-center!)
  // ===========================================================================
  {
    const mainPts: [number, number, number][] = [
      [1.46, -1.70, 0.05],
      [1.56, -0.88, 0.08],
      [1.48, -0.04, 0.10],
      [1.62,  0.82, 0.08],
      [1.54,  1.68, 0.06],
    ];
    emitCrabappleTwig(mainPts, 0.064, 0.038, 0.02, 0.14, true, true, false);
    emitCrabappleWinterBud(1.54, 1.68, 0.06, -0.05, 0.99, 0.06, 0.26, 0.068, 0.14);

    // Classic Wild Crabapple stubby ringed fruiting spurs + sharp spur-thorn!
    emitCrabappleTwig([[1.56, -0.88, 0.08], [1.96, -0.58, 0.14]], 0.044, 0.032, 0.05, 0.09, true, false, false);
    emitCrabappleWinterBud(1.96, -0.58, 0.14, 0.78, 0.60, 0.14, 0.24, 0.064, 0.09);

    emitCrabappleTwig([[1.48, -0.04, 0.10], [1.08, 0.22, 0.14]], 0.044, 0.030, 0.07, 0.11, true, false, false);
    emitCrabappleWinterBud(1.08, 0.22, 0.14, -0.82, 0.56, 0.12, 0.24, 0.064, 0.11);

    // Sharp wild Malus sylvestris thorn-tipped side spur (distinctive wild crabapple feature!)
    emitCrabappleTwig([[1.62, 0.82, 0.08], [1.94, 1.12, 0.12], [2.10, 1.32, 0.14]], 0.036, 0.007, 0.09, 0.14, false, false, false);
  }

  // ===========================================================================
  // SPECIMEN 4: Spring Blush-Pink & Snow-White Apple Blossom Cluster + Macro Blossom!
  // Positioned at [3.55, 1.05, 0.12] (matching 8873, 8870, 8868, 8867.jpg!)
  // ===========================================================================
  {
    const fx = 3.38, fy = 0.62, fz = 0.12;
    emitCrabappleTwig([[fx - 0.28, fy - 0.42, fz - 0.04], [fx, fy + 0.06, fz]], 0.048, 0.036, 0.04, 0.12, true, true, true);

    // 4 Open Blush-Pink & White 5-Petaled Blossoms + 3 Deep Rose-Pink Unopened Buds!
    const flowers: { bx: number; by: number; bz: number; nx: number; ny: number; nz: number; isBud: boolean }[] = [
      { bx: fx - 0.34, by: fy + 0.56, bz: fz + 0.14, nx: -0.32, ny: 0.44, nz: 0.84, isBud: false },
      { bx: fx + 0.06, by: fy + 0.72, bz: fz + 0.18, nx:  0.06, ny: 0.46, nz: 0.88, isBud: false },
      { bx: fx + 0.42, by: fy + 0.50, bz: fz + 0.10, nx:  0.38, ny: 0.36, nz: 0.85, isBud: false },
      { bx: fx - 0.08, by: fy + 0.28, bz: fz + 0.26, nx: -0.06, ny: 0.14, nz: 0.98, isBud: false },
      { bx: fx - 0.46, by: fy + 0.26, bz: fz + 0.02, nx: -0.50, ny: 0.50, nz: 0.70, isBud: true },
      { bx: fx + 0.36, by: fy + 0.84, bz: fz - 0.02, nx:  0.30, ny: 0.80, nz: 0.50, isBud: true },
      { bx: fx - 0.14, by: fy + 0.90, bz: fz - 0.08, nx: -0.10, ny: 0.88, nz: 0.46, isBud: true },
    ];
    for (const fl of flowers) {
      emitSolidStem(fx, fy + 0.05, fz, fl.bx, fl.by - 0.06, fl.bz - 0.03, 0.011, 0.34, 0.50, 0.16, 2, 0.08, 0.26, 0.3);
      if (fl.isBud) {
        emitPinkBlossomBud(fl.bx, fl.by, fl.bz, 0.105, 0.28);
      } else {
        emitCrabappleBlossom(fl.bx, fl.by, fl.bz, [fl.nx, fl.ny, fl.nz], 0.26, 0.28, false);
      }
    }

    // Densely Sculpted Macro Single 5-Petaled Wild Crabapple Blossom on its own curved stalk!
    const mx = 4.66, my = 1.02, mz = 0.22;
    emitSolidStem(mx - 0.12, my - 0.48, mz - 0.06, mx, my - 0.06, mz - 0.04, 0.012, 0.34, 0.50, 0.16, 2, 0.08, 0.18, 0.4);
    emitCrabappleBlossom(mx, my, mz, [0.0, 0.12, 0.99], 0.42, 0.18, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Hanging Wild Crabapple Cluster (5 Plump Sun-Blushed Pomes)
  //             + True 3D Hemispherical Halved Apple Cross-Section (5-Star Seed Core!)
  // Positioned at [3.55, -1.20, 0.18] (matching 8874, 8872, 8871, 8868, 8867.jpg!)
  // ===========================================================================
  {
    const fx0 = 3.36, fy0 = -0.58, fz0 = 0.18;
    emitCrabappleTwig([[fx0 - 0.52, fy0 + 0.26, fz0 - 0.05], [fx0, fy0, fz0], [fx0 + 0.26, fy0 - 0.06, fz0 + 0.02]], 0.052, 0.038, 0.04, 0.12, true, true, true);

    // 5 Plump Hanging Wild Crabapples on graceful slender curved apple stalks!
    const apples: { ax: number; ay: number; az: number; r: number; bx: number; bz: number; ps: number }[] = [
      { ax: fx0 - 0.36, ay: fy0 - 0.64, az: fz0 + 0.10, r: 0.23, bx: -0.6, bz:  0.8, ps: 0.22 },
      { ax: fx0 + 0.02, ay: fy0 - 0.80, az: fz0 + 0.26, r: 0.25, bx:  0.4, bz:  0.9, ps: 0.42 },
      { ax: fx0 + 0.42, ay: fy0 - 0.66, az: fz0 + 0.08, r: 0.23, bx:  0.8, bz:  0.6, ps: 0.58 },
      { ax: fx0 - 0.16, ay: fy0 - 0.54, az: fz0 - 0.22, r: 0.22, bx: -0.4, bz:  0.9, ps: 0.72 },
      { ax: fx0 + 0.24, ay: fy0 - 0.58, az: fz0 - 0.24, r: 0.22, bx:  0.5, bz:  0.8, ps: 0.86 },
    ];
    for (const ap of apples) {
      const midX = (fx0 + ap.ax) * 0.5 + (ap.ax - fx0) * 0.18;
      const midY = (fy0 + ap.ay) * 0.5 + 0.14;
      const midZ = (fz0 + ap.az) * 0.5;
      emitSolidStem(fx0, fy0 - 0.02, fz0, midX, midY, midZ, 0.010, 0.44, 0.38, 0.16, 0, 0.06, 0.20, 0.4);
      emitSolidStem(midX, midY, midZ, ap.ax, ap.ay + ap.r * 0.72, ap.az, 0.010, 0.48, 0.34, 0.16, 0, 0.20, 0.32, 0.4);
      emitWildCrabapple(ap.ax, ap.ay, ap.az, ap.r, ap.bx, ap.bz, 0.32, ap.ps);
    }

    // True 3D Hemispherical Halved Wild Crabapple Cross-Section (5-Pointed Star Core + Dark Brown Pips!)
    const mx = 4.62, my = -1.24, mz = 0.26, mRad = 0.36;
    // 5A. Flat Cut Front Cross-Section Face (facing +Z, exact 8871.jpg & 8868.jpg!)
    for (let ir = 0; ir <= 16; ir++) {
      const rf = ir / 16;
      const rr = rf * mRad;
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isSkin = rf > 0.90;
        const star5 = Math.cos(a * 5.0);
        // Classic 5-pointed star carpels with dark mahogany apple pips tucked inside!
        const isPip = rf > 0.12 && rf < 0.36 && star5 > 0.72;
        const isCoreRing = Math.abs(rf - (0.44 + 0.06 * star5)) < 0.035;
        let r: number, g: number, b: number, kind: number;
        if (isSkin) {
          const blush = clamp(ca * 0.5 + sa * 0.5 + 0.35, 0, 1);
          r = mix(0.56, 0.86, blush); g = mix(0.66, 0.14, blush); b = mix(0.10, 0.06, blush); kind = 3;
        } else if (isPip) {
          r = 0.26; g = 0.11; b = 0.04; kind = 0;
        } else if (isCoreRing) {
          r = 0.76; g = 0.74; b = 0.52; kind = 0;
        } else {
          r = 0.94; g = 0.92; b = 0.74; kind = 0;
        }
        pushPt(mx + ca * rr, my + sa * rr, mz, 0.0, 0.08, 0.99, r, g, b, kind, isPip ? 7 : 0, 0.027, 0.08, 0.5, 0.86);
      }
    }
    // 5B. Rounded 3D Glossy Sun-Blushed Back Hemisphere (solid 3D half-apple from every angle!)
    for (let i = 1; i <= 10; i++) {
      const phi = (i / 10) * (Math.PI * 0.5);
      const ringR = Math.cos(phi) * mRad;
      const backZ = -Math.sin(phi) * mRad;
      const around = Math.max(6, Math.round(Math.cos(phi) * 30));
      for (let j = 0; j < around; j++) {
        const a = (j / around) * Math.PI * 2 + i * 0.4;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * Math.cos(phi), ny = sa * Math.cos(phi), nz = -Math.sin(phi);
        const blush = clamp(ca * 0.5 + sa * 0.5 + 0.35, 0, 1);
        pushPt(mx + ca * ringR, my + sa * ringR, mz + backZ, nx, ny, nz,
          mix(0.56, 0.86, blush), mix(0.66, 0.14, blush), mix(0.10, 0.06, blush),
          3, 0, 0.027, 0.08, 0.5, clamp(blush, 0.05, 0.95));
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / CRABAPPLE_ASCII_STRIDE,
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
    float ph = pos.x * 1.4 + pos.y * 1.1 + pos.z * 0.9;
    float gust = sin(uTime * 1.8 + ph) * 0.65 + sin(uTime * 3.2 - ph * 1.6) * 0.35;
    pos.x += gust * 0.022 * flex;
    pos.z += gust * 0.013 * flex;
  }

  // Authentic Malus sylvestris Seasonal Shifts:
  //   - Leaves (kind=1): Spring bright fresh green -> Summer glossy deep woodland green ->
  //                      Autumn golden-amber & russet-crimson mottled -> Winter dry brown!
  //   - Wild Crabapples (kind=3): Spring/Summer crisp apple-green -> Autumn golden-yellow with rosy-red cheek -> Winter russet-gold!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.46, 0.68, uSeason);
    float winT = smoothstep(0.76, 0.90, uSeason);
    albedo = mix(albedo, vec3(0.26, 0.60, 0.11) * (0.84 + 0.28 * variant), springT * 0.58);
    vec3 goldAmber = vec3(0.86, 0.62, 0.08);
    vec3 russetRed = vec3(0.74, 0.20, 0.06);
    vec3 autCol = mix(goldAmber, russetRed, variant);
    albedo = mix(albedo, autCol * (0.84 + 0.28 * pSeed), autT * 0.94);
    albedo = mix(albedo, vec3(0.42, 0.24, 0.10), winT * 0.65);
  } else if (kind > 2.5 && kind < 3.5) {
    float greenT = 1.0 - smoothstep(0.32, 0.56, uSeason);
    float winT = smoothstep(0.78, 0.92, uSeason);
    vec3 appleGreen = mix(vec3(0.30, 0.56, 0.08), vec3(0.46, 0.64, 0.14), variant);
    albedo = mix(albedo, appleGreen, greenT * 0.88);
    albedo = mix(albedo, vec3(0.54, 0.30, 0.08), winT * 0.42);
  }

  vec3 N = normalize(aNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.38) / 1.38, 0.0, 1.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16;
  // Waxy glossy apple skin highlight on wild crabapples!
  float spec = (kind > 2.5 && kind < 3.5) ? pow(max(dot(reflect(-L, N), V), 0.0), 22.0) * 0.52 : 0.0;

  vec3 lit = albedo * (vec3(0.36, 0.39, 0.44) + vec3(1.18, 1.15, 1.08) * (ndl * 0.72 + wrapNdl * 0.34)) + albedo * rim + vec3(1.0, 0.96, 0.90) * spec;
  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;
  vSatin = (kind > 2.5) ? 0.88 : ((kind < 0.5 || kind > 1.5) ? clamp(variant, 0.45, 0.90) : 0.48);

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

export class CrabappleBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: CrabappleBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedCrabappleBotany;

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

  public state: CrabappleBotanyState = {
    view: 'all',
    season: 'autumn',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: CrabappleBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Wild Crabapple Botany Lab');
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

    this.specimen = generateCrabappleBotany(20261206);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = CRABAPPLE_ASCII_STRIDE * 4;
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

  public setView(view: CrabappleSpecimenView): void {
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
      this.orbitTarget = [-0.55, 0.20, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.3;
    } else if (view === 'buds') {
      this.orbitTarget = [1.58, 0.18, 0.10];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.9;
    } else if (view === 'blossoms') {
      this.orbitTarget = [4.04, 0.98, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.10;
      this.orbitDist = 3.55;
    } else {
      this.orbitTarget = [3.86, -1.20, 0.18];
      this.orbitYaw = 0.10;
      this.orbitPitch = 0.08;
      this.orbitDist = 2.8;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: CrabappleSeasonPreset): void {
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
