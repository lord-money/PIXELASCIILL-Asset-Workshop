// PIXELASCIILL Asset Workshop — Botanical Specimen Study #3.1: European Ash (Fraxinus excelsior)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque ASCII cells at macro zoom.
//   - Complete Fraxinus excelsior Botanical Specimens polished to botanical-plate fidelity:
//       1. Solid Cut Pale Ash-Grey Bark Log (closed sapwood/heartwood end-grain caps) with deep
//          high-contrast interwoven diamond-lattice ridges, dark-umber furrows & subtle sage lichen.
//       2. Graceful Odd-Pinnate Compound Leaf: arching green rachis with 9 smooth oval-lanceolate
//          finely-serrated leaflets sweeping naturally forward (4 opposite pairs + 1 terminal leaflet)
//          with crisp pale midribs & arcuate lateral veins.
//       3. Organic Olive-Grey Ash Twig (closed cut end-cap, opposite node swellings, pale lenticels,
//          curved pale horseshoe leaf scars, NO vertical seam!) with velvety JET-BLACK opposite lateral
//          buds & large pyramidal jet-black terminal bud.
//       4. Dense Bushy Spring Flower Panicles: solid branching yellow-green pedicels visibly anchored
//          to the twig below the black terminal bud, densely clustered with deep purple-crimson &
//          burgundy-pink anthers (zero floating confetti!).
//       5. Connected Pendulous Bunch of 14 Single-Winged Samara "Ash Keys" hanging from continuous
//          branching fruiting stalks + macro single key with exposed oval brown seed.

export type AshSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'flowers' | 'keys';
export type AshSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface AshBotanyState {
  view: AshSpecimenView;
  season: AshSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

export const ASH_ASCII_STRIDE = 15;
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

export interface GeneratedAshBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateEuropeanAshBotany(seed = 20261206): GeneratedAshBotany {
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
  // Helper: Draw a Smooth Oval-Lanceolate European Ash Leaflet (Fraxinus excelsior)
  //   - Smooth organic elliptical-lanceolate curve (NO sharp angular diamond corners!)
  //   - Crisp visible fine forward-pointing marginal teeth, pale central midrib & arcuate lateral veins
  // ===========================================================================
  const emitAshLeaflet = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    widthRatio: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    // Short continuous petiolule
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      pushPt(ox + fx * (t * 0.045), oy + fy * (t * 0.045), oz + fz * (t * 0.045),
        ux, uy, uz, 0.30, 0.46, 0.14, 1, 7, 0.026, flex * 0.5, pSeed, 0.1);
    }

    const bx = ox + fx * 0.045;
    const by = oy + fy * 0.045;
    const bz = oz + fz * 0.045;

    // Smooth oval-lanceolate Fraxinus excelsior contour (rounded widest belly at t=0.40, tapered pointed tip!)
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      const env = Math.pow(Math.sin(Math.pow(t, 0.78) * Math.PI), 0.92);
      // Clear, crisp fine forward-pointing serrations along the margin (t = 0.14..0.94)
      let ser = 1.0;
      if (t > 0.14 && t < 0.94) {
        const ph = (t - 0.14) * 12.5;
        const saw = 1.0 - (ph - Math.floor(ph));
        const mask = Math.sin(clamp((t - 0.14) / 0.80, 0, 1) * Math.PI);
        ser = 0.85 + mask * 0.22 * Math.pow(saw, 0.80);
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.019;
    const nAlong = Math.max(28, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.060 - t * t * length * 0.040;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.85 ? 0.002 : 0.005;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;
        const cupY = absS * hw * 0.13 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.24 + fx * (t - 0.40) * 0.22,
          uy - ry * sFrac * 0.24 + fy * (t - 0.40) * 0.22,
          uz - rz * sFrac * 0.24 + fz * (t - 0.40) * 0.22
        );

        const isMidrib = Math.abs(lat) < 0.014 && t < 0.93;
        const veinCoord = (t - 0.08) * 11.0 - absS * 1.35;
        const veinDist = Math.abs(veinCoord - Math.round(veinCoord));
        const isLatVein = (t > 0.10 && t < 0.88 && absS > 0.08 && absS < 0.88 && veinDist < 0.105);
        const isEdge = absS > 0.86;

        // Rich glossy deep emerald European Ash leaflet palette with crisp pale yellow-green veins!
        const shade = 0.66 + 0.36 * t + (rng() - 0.5) * 0.09;
        let lr = 0.095 * shade;
        let lg = 0.375 * shade;
        let lb = 0.062 * shade;

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.72;
          lr = mix(lr, 0.46, vb * 0.78);
          lg = mix(lg, 0.66, vb * 0.78);
          lb = mix(lb, 0.18, vb * 0.78);
        } else if (isEdge) {
          lr *= 0.82; lg *= 0.88; lb *= 0.82;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.030 : (isEdge ? 0.026 : 0.034);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Solid Continuous Stem / Pedicel Segment (NO dotted gaps!)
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
    const steps = Math.max(4, Math.ceil(len / 0.015));
    const [fx, fy, fz] = [dx / len, dy / len, dz / len];
    const { u, v } = tangentFrame(fx, fy, fz);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ax + dx * t, cy = ay + dy * t, cz = az + dz * t;
      const flex = mix(flexStart, flexEnd, t);
      if (radius < 0.018) {
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.026, radius * 2.2), flex, pSeed, 0.15);
      } else {
        for (let j = 0; j < 4; j++) {
          const ang = (j / 4) * Math.PI * 2 + i * 0.5;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.028, radius * 1.6), flex, pSeed, 0.15);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Draw an Organic Olive-Grey Ash Twig with Node Swellings, Closed Cut End-Cap & Zero Seam!
  // ===========================================================================
  const emitAshTwig = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number,
    nodeYs: number[] = [],
    capBottom = true,
    capTop = false
  ) => {
    const twigGlyphs = [1, 3, 6, 4]; // '#', 'M', 'H', '%' — NO alternating '|' vertical seam!
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.005) continue;
      const [nx0, ny0, nz0] = [dx / len, dy / len, dz / len];
      const { u, v } = tangentFrame(nx0, ny0, nz0);
      const steps = Math.max(6, Math.ceil(len / 0.020));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;

        // Subtle anatomical node swelling where opposite buds/leaves attach!
        let nodeSwell = 1.0;
        for (const ny of nodeYs) {
          const d = Math.abs(cy - ny);
          if (d < 0.14) nodeSwell = Math.max(nodeSwell, 1.0 + 0.16 * Math.cos((d / 0.14) * Math.PI * 0.5));
        }

        const rad = mix(rStart, rEnd, tAll) * nodeSwell;
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.020));
        // Golden-ratio angular offset per ring completely eliminates any vertical seam line!
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.12;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isLent = rng() < 0.042;
          const n = 0.90 + rng() * 0.20;
          const tr = isLent ? 0.68 : 0.41 * n;
          const tg = isLent ? 0.66 : 0.44 * n;
          const tb = isLent ? 0.55 : 0.35 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.032, rad * 1.42), flex, 0.5, 0.18);
        }
      }
    }

    // Closed pale-cream woody pith cut end-cap so twigs never look like hollow pipes!
    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 4; ir++) {
        const rr = (ir / 4) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.022));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const isPith = rr < rCap * 0.32;
          const shade = isPith ? 0.90 : 0.72;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade, shade * 0.94, shade * 0.78, 0, 0, 0.034, flex, 0.5, 0.2);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Draw Fraxinus excelsior's ICONIC Velvety JET-BLACK Pyramidal Bud!
  // ===========================================================================
  const emitJetBlackBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(8, Math.ceil(length / 0.017));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const env = t < 0.30 ? Math.pow(t / 0.30, 0.45) : Math.pow(1.0 - (t - 0.30) / 0.70, 0.78);
      const rad = radius * env;
      const around = Math.max(6, Math.ceil((2 * Math.PI * rad) / 0.017));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.45;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const seam = 0.92 + 0.08 * Math.abs(Math.cos(ang * 2.0));
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        const px = ox + fx * (t * length) + nx * rad * seam;
        const py = oy + fy * (t * length) + ny * rad * seam;
        const pz = oz + fz * (t * length) + nz * rad * seam;
        const sheen = 0.75 + 0.35 * (Math.sin(t * 9.0 + ang * 2.0) * 0.5 + 0.5);
        pushPt(px, py, pz, nx, ny, nz, 0.068 * sheen, 0.062 * sheen, 0.058 * sheen, 0, t > 0.75 ? 15 : 0, 0.032, flex, 0.5, 0.05);
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Single-Winged European Ash Samara ("Ash Key") with Continuous Attached Stalk!
  // ===========================================================================
  const emitAshSamaraKey = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    width: number,
    flex: number,
    pSeed: number,
    showSplitSeed = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    // Continuous solid pedicel stalk (zero floating dots!)
    const stalkLen = length * 0.22;
    const sx = ox + fx * stalkLen;
    const sy = oy + fy * stalkLen;
    const sz = oz + fz * stalkLen;
    emitSolidStem(ox, oy, oz, sx, sy, sz, 0.012, 0.34, 0.44, 0.14, 3, flex * 0.35, flex * 0.50, pSeed);

    const step = 0.019;
    const nAlong = Math.max(20, Math.ceil(length / step));

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      let wEnv: number;
      if (t < 0.15) wEnv = mix(0.22, 0.74, t / 0.15);
      else if (t < 0.78) wEnv = mix(0.74, 1.00, (t - 0.15) / 0.63);
      else wEnv = Math.pow(Math.max(0.01, 1.0 - (t - 0.78) / 0.22), 0.55);

      const hw = width * 0.5 * wEnv;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const twist = (t - 0.25) * 0.36;
      const ct = Math.cos(twist), st = Math.sin(twist);
      const trx = rx * ct + ux * st, try_ = ry * ct + uy * st, trz = rz * ct + uz * st;
      const tux = -rx * st + ux * ct, tuy = -ry * st + uy * ct, tuz = -rz * st + uz * ct;

      const isSeedRegion = t > 0.06 && t < 0.44;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        if (t > 0.93 && absS < 0.28) continue;

        const lat = sFrac * hw;
        const bulge = isSeedRegion
          ? Math.sqrt(Math.max(0, 1.0 - absS * absS)) * Math.sin(((t - 0.06) / 0.38) * Math.PI) * (width * 0.24)
          : 0.0;

        const sides = bulge > 0.012 ? [-1, 1] : [1];
        for (const sgn of sides) {
          const px = sx + fx * (t * length) + trx * lat + tux * (bulge * sgn);
          const py = sy + fy * (t * length) + try_ * lat + tuy * (bulge * sgn);
          const pz = sz + fz * (t * length) + trz * lat + tuz * (bulge * sgn);

          const vein = Math.abs(Math.sin(absS * 12.0)) > 0.85 ? 0.88 : 1.0;
          const isExposedSeed = showSplitSeed && isSeedRegion && absS < 0.58;

          let r: number, g: number, b: number, glyphId: number;
          if (isExposedSeed) {
            r = 0.56; g = 0.34; b = 0.10;
            glyphId = 0;
          } else if (isSeedRegion) {
            r = 0.34 * vein; g = 0.50 * vein; b = 0.14 * vein;
            glyphId = absS < 0.3 ? 7 : 3;
          } else {
            r = 0.42 * vein; g = 0.58 * vein; b = 0.16 * vein;
            glyphId = absS > 0.78 ? 10 : (ia % 2 === 0 ? 4 : 6);
          }

          pushPt(px, py, pz, tux * sgn, tuy * sgn, tuz * sgn, r, g, b,
            isExposedSeed ? 0 : 3, glyphId, 0.032, flex * (0.35 + 0.65 * t), pSeed, isSeedRegion ? 0.25 : 0.82);
        }
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Solid Cut Pale Ash-Grey Bark Log (High-Contrast Interwoven Diamond-Lattice!)
  // Positioned at [-3.65, 0.0, 0.0]
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.034;
    const nY = Math.ceil(height / stepY);
    const around = 96;

    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.036);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 42.0 + Math.sin(ang * 3.0) * 0.5) * 0.5 + 0.5;
          const isHeart = rr < radius * 0.42;
          const shade = (isHeart ? 0.54 : 0.82) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 1.00, shade * 0.92, shade * 0.76,
            0, ringBand > 0.5 ? 4 : 3, 0.056, 0.0, 0.5, 0.2);
        }
      }
    }

    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const stagger = (iy & 1) * (Math.PI / around);

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + stagger + (rng() - 0.5) * 0.02;
        const y = clamp(yBase + (rng() - 0.5) * 0.012, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        const warp = Math.sin(y * 1.8 + ang * 2.0) * 0.45;
        const diagA = Math.abs(Math.sin(ang * 5.5 + y * 3.2 + warp));
        const diagB = Math.abs(Math.sin(ang * 5.5 - y * 3.2 - warp));
        const diamondNet = Math.max(diagA, diagB);
        const fineCrack = 0.85 + 0.15 * Math.sin(ang * 22.0 + y * 9.0);
        const relief = clamp(Math.pow(diamondNet, 1.45) * fineCrack, 0, 1);

        const localR = radius * (0.92 + 0.11 * relief);
        // Stronger contrast: dark umber-charcoal diamond furrows vs warm pale ash-grey ridges!
        const shade = 0.16 + 0.84 * relief;
        const n = 0.92 + rng() * 0.16;

        const hasLichen = relief > 0.74 && Math.sin(ang * 7.0 + y * 4.5) > 0.82 && rng() < 0.35;
        let r: number, g: number, b: number, glyphId: number;
        if (hasLichen) {
          r = 0.56 * n; g = 0.62 * n; b = 0.52 * n;
          glyphId = 4;
        } else {
          r = 0.59 * shade * n;
          g = 0.57 * shade * n;
          b = 0.51 * shade * n;
          if (relief < 0.28) glyphId = 7;
          else if (relief < 0.52) glyphId = 1;
          else if (relief < 0.78) glyphId = 3;
          else glyphId = 6;
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.068, 0.0, 0.5, relief > 0.65 ? 0.65 : 0.20);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Graceful Odd-Pinnate Compound Ash Leaf (9 Smooth Oval-Lanceolate Leaflets!)
  // Positioned at center-left [-0.55, 0.30, 0.0] (matching 8768.jpg, 8769.jpg, 8775.jpg!)
  // ===========================================================================
  {
    const rachisPts: [number, number, number][] = [
      [-1.58, -1.35, -0.06],
      [-1.12, -0.60,  0.02],
      [-0.64,  0.14,  0.07],
      [-0.14,  0.86,  0.06],
      [ 0.36,  1.52,  0.00],
    ];
    for (let s = 0; s < rachisPts.length - 1; s++) {
      emitSolidStem(
        rachisPts[s][0], rachisPts[s][1], rachisPts[s][2],
        rachisPts[s + 1][0], rachisPts[s + 1][1], rachisPts[s + 1][2],
        0.016, 0.32, 0.50, 0.14, 1, 0.12 + s * 0.05, 0.17 + s * 0.05, 0.4
      );
    }

    // 4 Strictly Opposite Pairs sweeping gracefully forward (~58° along the arching rachis) + 1 Terminal Leaflet!
    const pairAnchors: { p: [number, number, number]; len: number }[] = [
      { p: [-1.18, -0.70,  0.01], len: 0.90 },
      { p: [-0.78, -0.08,  0.06], len: 1.10 },
      { p: [-0.38,  0.52,  0.07], len: 1.14 },
      { p: [ 0.02,  1.08,  0.05], len: 0.98 },
    ];
    for (let pi = 0; pi < pairAnchors.length; pi++) {
      const a = pairAnchors[pi];
      // Left leaflet sweeping gracefully outward & forward
      emitAshLeaflet(a.p[0], a.p[1], a.p[2], -0.76, 0.64, 0.08, [-0.10, 0.14, 0.98], a.len, 0.36, 0.24 + pi * 0.04, 0.20 + pi * 0.14);
      // Right opposite leaflet sweeping outward & slightly forward
      emitAshLeaflet(a.p[0], a.p[1], a.p[2],  0.96, -0.18, 0.08, [ 0.12, 0.16, 0.98], a.len, 0.36, 0.24 + pi * 0.04, 0.26 + pi * 0.14);
    }
    // Single Odd Terminal Leaflet continuing the arching rachis tip!
    emitAshLeaflet(0.36, 1.52, 0.00, 0.60, 0.80, 0.04, [0.04, 0.14, 0.99], 1.06, 0.36, 0.40, 0.78);
  }

  // ===========================================================================
  // SPECIMEN 3: Organic Olive-Grey Ash Winter Twig with Velvety JET-BLACK Opposite & Terminal Buds!
  // Positioned at [1.55, 0.10, 0.10] (matching 8769.jpg #4 — organic slight bend, node swellings, ZERO seam!)
  // ===========================================================================
  {
    const nodes: [number, number, number][] = [
      [1.52, -0.75, 0.08],
      [1.58,  0.22, 0.11],
      [1.56,  1.15, 0.09],
    ];
    const twigPts: [number, number, number][] = [
      [1.46, -1.75, 0.05],
      [1.52, -0.75, 0.08],
      [1.58,  0.22, 0.11],
      [1.56,  1.15, 0.09],
      [1.60,  1.88, 0.06],
    ];
    emitAshTwig(twigPts, 0.092, 0.072, 0.02, 0.12, [-0.75, 0.22, 1.15, 1.82], true, false);

    for (const nd of nodes) {
      for (const side of [-1, 1]) {
        emitJetBlackBud(nd[0] + side * 0.072, nd[1], nd[2] + 0.02, side * 0.62, 0.78, 0.14, 0.22, 0.084, 0.08);
        // Curved pale corky horseshoe leaf scar directly beneath each opposite bud
        for (let sc = -1; sc <= 1; sc++) {
          pushPt(nd[0] + side * 0.082, nd[1] - 0.075 + Math.abs(sc) * 0.015, nd[2] + 0.02 + sc * 0.025,
            side, -0.2, 0.4, 0.66, 0.60, 0.48, 0, 14, 0.036, 0.05, 0.5, 0.3);
        }
      }
    }

    // Iconic Large Pyramidal JET-BLACK Terminal Bud flanked by two opposite black lateral buds!
    emitJetBlackBud(1.60, 1.88, 0.06, 0.04, 1.0, 0.05, 0.34, 0.132, 0.12);
    emitJetBlackBud(1.50, 1.76, 0.07, -0.58, 0.80, 0.12, 0.21, 0.084, 0.12);
    emitJetBlackBud(1.70, 1.76, 0.07,  0.58, 0.80, 0.12, 0.21, 0.084, 0.12);
  }

  // ===========================================================================
  // SPECIMEN 4: Dense Bushy Spring Flower Panicles Below Black Terminal Bud!
  // Positioned at [3.55, 1.10, 0.12] — Solid branching yellow-green pedicels + tightly clustered
  // purple-crimson & burgundy-pink anther tufts (ZERO floating confetti!)
  // ===========================================================================
  {
    const fx = 3.55, fy = 0.62, fz = 0.12;
    const fTwig: [number, number, number][] = [
      [fx - 0.04, fy - 0.68, fz],
      [fx,        fy + 0.02, fz + 0.02],
      [fx + 0.02, fy + 0.56, fz],
    ];
    emitAshTwig(fTwig, 0.086, 0.076, 0.04, 0.12, [fy + 0.02, fy + 0.38], true, false);
    emitJetBlackBud(fx + 0.02, fy + 0.56, fz, 0.02, 1.0, 0.04, 0.30, 0.115, 0.12);
    // Flanking small black side-buds at base of terminal bud
    emitJetBlackBud(fx - 0.06, fy + 0.46, fz + 0.02, -0.6, 0.78, 0.1, 0.17, 0.068, 0.12);
    emitJetBlackBud(fx + 0.10, fy + 0.46, fz + 0.02,  0.6, 0.78, 0.1, 0.17, 0.068, 0.12);

    // Opposite dense upright-branching panicle tufts at two nodes below the terminal bud (matching 8769.jpg #1 & 8775.jpg!)
    const tuftLevels = [
      { y: fy + 0.38, rLen: 0.56, nBranches: 10 },
      { y: fy + 0.04, rLen: 0.46, nBranches: 9 },
    ];
    for (let li = 0; li < tuftLevels.length; li++) {
      const lv = tuftLevels[li];
      for (let b = 0; b < lv.nBranches; b++) {
        const az = (b / lv.nBranches) * Math.PI * 2 + li * 0.35;
        const elev = 0.25 + rng() * 0.62;
        const pLen = lv.rLen * (0.80 + rng() * 0.36);
        const [bdx, bdy, bdz] = normalize3(Math.cos(az) * Math.cos(elev), Math.sin(elev), Math.sin(az) * Math.cos(elev));

        const sx = fx + Math.cos(az) * 0.065;
        const sz = fz + Math.sin(az) * 0.065;
        const ex = sx + bdx * pLen;
        const ey = lv.y + bdy * pLen;
        const ez = sz + bdz * pLen;

        // SOLID visible yellow-green branching panicle stem (kind=0 so it is NEVER invisible!)
        emitSolidStem(sx, lv.y, sz, ex, ey, ez, 0.014, 0.50, 0.58, 0.20, 0, 0.12, 0.32, rng());

        // 3 short attached sub-branchlets along the outer half of each panicle stem, each tipped with plump purple-crimson anthers!
        for (let sb = 0; sb < 3; sb++) {
          const frac = 0.45 + sb * 0.26;
          const mx = mix(sx, ex, frac);
          const my = mix(lv.y, ey, frac);
          const mz = mix(sz, ez, frac);
          const subAz = az + (sb - 1) * 0.65;
          const subLen = 0.16 + rng() * 0.08;
          const tx = mx + Math.cos(subAz) * subLen;
          const ty = my + (0.04 + rng() * 0.10);
          const tz = mz + Math.sin(subAz) * subLen;

          emitSolidStem(mx, my, mz, tx, ty, tz, 0.011, 0.54, 0.60, 0.22, 0, 0.22, 0.38, rng());

          // Tight cluster of 5 plump burgundy-crimson & rose-pink anthers right at the sub-branchlet tip!
          for (let fl = 0; fl < 5; fl++) {
            const fa = (fl / 5) * Math.PI * 2 + rng() * 0.4;
            const fr = 0.022 + rng() * 0.032;
            const isCrimson = (fl % 2 === 0);
            const cr = isCrimson ? 0.50 : 0.78;
            const cg = isCrimson ? 0.10 : 0.30;
            const cb = isCrimson ? 0.22 : 0.44;
            pushPt(tx + Math.cos(fa) * fr, ty + (rng() - 0.3) * 0.03, tz + Math.sin(fa) * fr,
              Math.cos(fa), 0.5, Math.sin(fa), cr, cg, cb, 2, isCrimson ? 0 : 8, 0.038, 0.40, rng(), isCrimson ? 0.2 : 0.85);
          }
        }
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 5: Connected Pendulous Hanging Bunch of 14 Single-Winged Samara "Ash Keys"
  //             + Connected Macro Single Key & Exposed Oval Seed Study!
  // Positioned at [3.55, -1.25, 0.18] (matching 8769.jpg g/h, 8772.jpg, 8773.jpg!)
  // ===========================================================================
  {
    const kx = 3.35, ky = -0.58, kz = 0.18;
    // Short fruiting spur twig with closed cut end-caps
    emitAshTwig([[kx - 0.36, ky + 0.28, kz - 0.05], [kx, ky, kz]], 0.062, 0.046, 0.04, 0.10, [], true, true);

    // Central branching fruiting panicle rachis descending from the spur twig so EVERY Ash Key is visibly attached!
    const rachisEndY = ky - 0.30;
    emitSolidStem(kx, ky, kz, kx, rachisEndY, kz, 0.018, 0.34, 0.44, 0.14, 3, 0.10, 0.25, 0.4);

    // Dense pendulous hanging bunch of 14 overlapping single-winged Ash Keys connected by solid branching stalks!
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2 + rng() * 0.25;
      const tier = k % 3;
      const spreadR = 0.07 + tier * 0.10;
      const anchorY = mix(ky - 0.03, rachisEndY, tier / 2.0);
      const ox = kx + Math.cos(ang) * spreadR;
      const oy = anchorY - 0.06;
      const oz = kz + Math.sin(ang) * spreadR;

      // Solid connecting branchlet from fruiting rachis to each key's pedicel!
      emitSolidStem(kx, anchorY, kz, ox, oy, oz, 0.013, 0.34, 0.44, 0.14, 3, 0.18, 0.28, 0.3);

      const [dx, dy, dz] = normalize3(Math.cos(ang) * 0.24, -0.96, Math.sin(ang) * 0.24);
      emitAshSamaraKey(ox, oy, oz, dx, dy, dz, [Math.cos(ang) * 0.3, 0.1, 0.95], 0.82 + rng() * 0.18, 0.17, 0.44, 0.20 + (k / 14) * 0.70, false);
    }

    // Macro Enlarged Single Ash Key with Exposed Glossy Oval Seed cleanly anchored to a curved side stem!
    emitSolidStem(kx, ky - 0.04, kz, 4.28, -0.78, 0.28, 0.015, 0.34, 0.44, 0.14, 3, 0.12, 0.22, 0.5);
    emitAshSamaraKey(4.28, -0.78, 0.28, 0.04, -0.99, 0.04, [0.0, 0.1, 1.0], 1.15, 0.24, 0.24, 0.55, true);
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ASH_ASCII_STRIDE,
  };
}

// ==============================================================================
// Shaders — Clean Dark Botanical Studio Backdrop + Solid Opaque Pure 3D ASCII Renderer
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
    pos.x += gust * 0.026 * flex;
    pos.z += gust * 0.015 * flex;
  }

  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.48, 0.70, uSeason);
    albedo = mix(albedo, vec3(0.30, 0.58, 0.12) * (0.82 + 0.30 * variant), springT * 0.55);
    vec3 ashAutumn = mix(vec3(0.76, 0.74, 0.16), vec3(0.88, 0.78, 0.22), variant);
    albedo = mix(albedo, ashAutumn * (0.80 + 0.32 * pSeed), autT * 0.88);
  } else if (kind > 2.5 && kind < 3.5) {
    float ripeT = smoothstep(0.46, 0.68, uSeason);
    vec3 dryKey = mix(vec3(0.68, 0.52, 0.20), vec3(0.52, 0.36, 0.16), variant);
    albedo = mix(albedo, dryKey * (0.84 + 0.26 * pSeed), ripeT * 0.92);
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

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5 || kind > 2.5) ? 46.0 : 34.0;
  float ptSize = clamp((baseSize * uProjScale) / dist, 2.2, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

// Solid Opaque Macro Pure 3D ASCII Fragment Shader (every botanical specimen stays solid at macro zoom!)
const SPECIMEN_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vKind;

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
    float bgMult = (vKind > 1.5 && vKind < 2.5) ? 0.56 : 0.44;
    vec3 bgCell = vColor * bgMult;
    vec3 fgCell = min(vColor * 1.22 + vec3(0.018), vec3(1.0));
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

export class EuropeanAshBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AshBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedAshBotany;

  private orbitYaw = 0.06;
  private orbitPitch = 0.04;
  private orbitDist = 9.8;
  private orbitTarget: [number, number, number] = [0.25, 0.0, 0.1];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: AshBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AshBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for European Ash Botany Lab');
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

    this.specimen = generateEuropeanAshBotany(20261206);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = ASH_ASCII_STRIDE * 4;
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

  public setView(view: AshSpecimenView): void {
    this.state.view = view;
    if (view === 'all') {
      this.orbitTarget = [0.25, 0.0, 0.10];
      this.orbitYaw = 0.05;
      this.orbitPitch = 0.04;
      this.orbitDist = 10.2;
    } else if (view === 'bark') {
      this.orbitTarget = [-3.65, 0.0, 0.0];
      this.orbitYaw = 0.22;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.5;
    } else if (view === 'leaf') {
      this.orbitTarget = [-0.55, 0.35, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.6;
    } else if (view === 'buds') {
      this.orbitTarget = [1.56, 0.35, 0.08];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.6;
    } else if (view === 'flowers') {
      this.orbitTarget = [3.55, 0.90, 0.12];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.05;
      this.orbitDist = 2.5;
    } else {
      this.orbitTarget = [3.65, -1.22, 0.22];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.04;
      this.orbitDist = 2.9;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: AshSeasonPreset): void {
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
