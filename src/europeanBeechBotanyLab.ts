// PIXELASCIILL Asset Workshop — Botanical Specimen Study #3.2: European Beech (Fagus sylvatica)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque ASCII cells at macro zoom.
//   - Complete Fagus sylvatica Botanical Specimens for visual approval before building the full tree:
//       1. Smooth "Elephant-Skin" Silvery-Grey Bark Log (closed pinkish-cream sapwood end-grain caps)
//          with horizontal branch-scar stretch creases ("Chinese eyes"), faint olive-moss tint,
//          and scattered pale creamy-white crustose lichen discs.
//       2. Leafy Zig-Zagging Chestnut Twig with alternating broad elliptic-ovate leaves featuring
//          wavy (undulate) margins, 7 pairs of deeply impressed parallel pinnate veins, and pale
//          silky edge cilia (Spring lime -> Summer glossy emerald -> Autumn copper-gold/russet!).
//       3. Slender Zig-Zag Winter Twig bearing the iconic long, sharply pointed, cigar-shaped
//          copper-brown buds angled outward at ~45° with overlapping imbricated scales.
//       4. Spring Flowers: pendulous globose creamy-yellow-green male stamen tassels on long curving
//          stalks + upright bristly paired female flower cups with crimson stigmas.
//       5. Beech Mast (Fruit & Seed): closed bristly ovoid cupule, open 4-valved woody bristly husk
//          revealing twin glossy mahogany triangular beechnuts, plus an enlarged macro 3-sided nut.

export type BeechSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'flowers' | 'mast';
export type BeechSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface BeechBotanyState {
  view: BeechSpecimenView;
  season: BeechSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/nut, 1=leaf, 2=flower, 3=bristly cupule),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const BEECH_ASCII_STRIDE = 15;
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

export interface GeneratedBeechBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateEuropeanBeechBotany(seed = 20261206): GeneratedBeechBotany {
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
  // Helper: Solid Continuous Stem / Stalk Segment (zero floating dots!)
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
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.024, radius * 2.2), flex, pSeed, 0.15);
      } else {
        for (let j = 0; j < 5; j++) {
          const ang = (j / 5) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.028, radius * 1.6), flex, pSeed, 0.15);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Slender Zig-Zagging Beech Twig (zero vertical seam, closed end-cap!)
  // ===========================================================================
  const emitBeechTwig = (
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
      const steps = Math.max(6, Math.ceil(len / 0.019));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.019));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isLent = rng() < 0.045;
          const n = 0.90 + rng() * 0.20;
          const tr = isLent ? 0.68 : 0.34 * n;
          const tg = isLent ? 0.62 : 0.22 * n;
          const tb = isLent ? 0.50 : 0.16 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.028, rad * 1.44), flex, 0.5, 0.20);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.020));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.88 : 0.72;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 1.0, shade * 0.88, shade * 0.74, 0, 0, 0.030, flex, 0.5, 0.2);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Draw a True 3D European Beech Leaf (Fagus sylvatica)
  //   - Broad elliptic-ovate contour with gently WAVY (undulate) margins (NOT jagged teeth!)
  //   - 7 pairs of deeply impressed, straight parallel pinnate lateral veins creating subtle pleated ribs
  //   - Pale central midrib + delicate silky pale edge cilia hairs + slender short petiole
  // ===========================================================================
  const emitBeechLeaf = (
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
    emitSolidStem(ox, oy, oz, bx, by, bz, 0.012, 0.30, 0.42, 0.14, 1, flex * 0.4, flex * 0.6, pSeed);

    // Broad elliptic-ovate contour with signature gentle UNDULATE wavy margin (7 subtle waves per side!)
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      const env = Math.pow(Math.sin(Math.pow(t, 0.82) * Math.PI), 0.86);
      const waveMask = Math.sin(clamp((t - 0.10) / 0.84, 0, 1) * Math.PI);
      const undulate = 1.0 + waveMask * 0.065 * Math.sin(t * 7.5 * Math.PI * 2);
      return length * widthRatio * 0.5 * env * undulate;
    };

    const step = 0.020;
    const nAlong = Math.max(26, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.065 - t * t * length * 0.045;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.86 ? 0.002 : 0.005;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;

        // 7 pairs of deeply impressed parallel pinnate veins + subtle pleated corrugation!
        const veinCoord = (t - 0.06) * 7.5 - absS * 1.45;
        const veinFrac = veinCoord - Math.round(veinCoord);
        const isMidrib = Math.abs(lat) < 0.014 && t < 0.94;
        const isLatVein = (t > 0.08 && t < 0.90 && absS > 0.06 && absS < 0.92 && Math.abs(veinFrac) < 0.095);
        const isEdge = absS > 0.88;
        const pleatY = Math.cos(veinCoord * Math.PI * 2) * 0.016 * Math.sin(absS * Math.PI) * Math.sin(t * Math.PI);
        const cupY = absS * hw * 0.14 * Math.sin(t * Math.PI) + pleatY;

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.24 + fx * (t - 0.42) * 0.22,
          uy - ry * sFrac * 0.24 + fy * (t - 0.42) * 0.22,
          uz - rz * sFrac * 0.24 + fz * (t - 0.42) * 0.22
        );

        // Rich glossy European Beech emerald-green with bright pale-ivory/lime impressed parallel veins!
        const shade = 0.68 + 0.34 * t + pleatY * 4.0 + (rng() - 0.5) * 0.08;
        let lr = 0.092 * shade;
        let lg = 0.375 * shade;
        let lb = 0.062 * shade;

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.78;
          lr = mix(lr, 0.52, vb * 0.78);
          lg = mix(lg, 0.68, vb * 0.78);
          lb = mix(lb, 0.24, vb * 0.78);
        } else if (isEdge) {
          // Subtle silky pale edge cilia sheen (signature of Fagus sylvatica!)
          lr = mix(lr, 0.44, 0.35);
          lg = mix(lg, 0.54, 0.35);
          lb = mix(lb, 0.26, 0.35);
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
  // Helper: Draw Fagus sylvatica's ICONIC Long Pointed Cigar-Shaped Copper-Brown Winter Bud!
  //   (matching 8817.jpg #5/#6 left — slender fusiform spindle with overlapping scales!)
  // ===========================================================================
  const emitCigarBeechBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(16, Math.ceil(length / 0.017));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Sleek fusiform "cigar" silhouette: narrow base, widest at t=0.38, needle-sharp tip at t=1.0!
      const env = t < 0.38 ? Math.pow(t / 0.38, 0.55) : Math.pow(Math.max(0.01, 1.0 - (t - 0.38) / 0.62), 1.05);
      const rad = maxRad * env;
      const around = Math.max(6, Math.ceil((2 * Math.PI * rad) / 0.017));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        // Overlapping spiral copper-brown bud scale bands
        const scaleEdge = (Math.sin(t * 28.0 + ang * 2.0) * 0.5 + 0.5);
        const shade = 0.72 + 0.34 * scaleEdge;
        const r = mix(0.54, 0.38, t) * shade;
        const g = mix(0.28, 0.17, t) * shade;
        const b = mix(0.11, 0.08, t) * shade;
        const glyphId = t > 0.80 ? 15 : (scaleEdge > 0.62 ? 15 : 3);
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, glyphId, 0.028, flex, 0.5, 0.35);
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Glossy 3-Sided (Trigonous) Mahogany-Chestnut Triangular Beechnut!
  //   (matching 8814.jpg bottom-left, 8817.jpg #3, 8818.jpg #5/#6/#7, 8820.jpg k/l!)
  // ===========================================================================
  const emitTriangularBeechnut = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(14, Math.ceil(length / 0.018));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Flat/rounded triangular base (t=0..0.25) tapering smoothly into a sharp pyramidal beak (t=1.0)!
      const env = t < 0.24 ? Math.pow(t / 0.24, 0.42) : Math.pow(Math.max(0.01, 1.0 - (t - 0.24) / 0.76), 0.92);
      const around = 15;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2;
        // 3-sided triangular cross-section (3 sharp winged ridges at 120° intervals!)
        const triMod = 0.72 + 0.34 * Math.pow(Math.max(0, Math.cos(ang * 1.5)), 2.0);
        const triAngle = Math.cos(ang * 3.0);
        const rLocal = radius * env * (0.82 + 0.24 * Math.max(0, triAngle));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const isRidge = triAngle > 0.78;
        const gloss = isRidge ? 1.18 : (0.82 + 0.16 * triMod);
        const r = 0.56 * gloss;
        const g = 0.26 * gloss;
        const b = 0.08 * gloss;
        pushPt(ox + fx * (t * length) + nx * rLocal, oy + fy * (t * length) + ny * rLocal, oz + fz * (t * length) + nz * rLocal,
          nx, ny, nz, r, g, b, 0, isRidge ? 7 : 0, 0.032, flex, 0.5, 0.40);
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Smooth "Elephant-Skin" Silvery-Grey Beech Bark Log + White Lichen Spots!
  // Positioned at [-3.65, 0.0, 0.0] (matching 8822.jpg & 8823.jpg!)
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.034;
    const nY = Math.ceil(height / stepY);
    const around = 96;

    // 1A. Closed Creamy-Pinkish Beech Wood End-Grain Caps
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.036);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 40.0 + Math.sin(ang * 3.0) * 0.4) * 0.5 + 0.5;
          const isHeart = rr < radius * 0.38;
          const shade = (isHeart ? 0.64 : 0.84) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 1.02, shade * 0.86, shade * 0.72,
            0, ringBand > 0.5 ? 4 : 3, 0.056, 0.0, 0.5, 0.2);
        }
      }
    }

    // Pre-generate iconic round pale creamy-white crustose lichen discs (exact 8823.jpg!)
    const lichens: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let l = 0; l < 68; l++) {
      lichens.push({
        y: by0 + 0.18 + rng() * (height - 0.36),
        ang: rng() * Math.PI * 2,
        radY: 0.055 + rng() * 0.11,
        radA: 0.09 + rng() * 0.16,
      });
    }

    // 1B. Smooth Silvery-Grey "Elephant-Skin" Beech Bark with Horizontal Stretch Creases ("Chinese Eyes")!
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.018;
        const y = clamp(yBase + (rng() - 0.5) * 0.012, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Subtle horizontal stretch-wrinkle bands & occasional arched "Chinese eye" branch-scar crease (8822.jpg!)
        const eye1 = Math.hypot((y - (by0 + 2.85)) * 2.4, (ang - 0.35) * 0.75);
        const eye2 = Math.hypot((y - (by0 + 1.15)) * 2.4, (ang - 5.90) * 0.75);
        const isCrease = (Math.abs(eye1 - 0.24) < 0.045) || (Math.abs(eye2 - 0.26) < 0.045)
          || (Math.sin(y * 9.5 + Math.sin(ang * 2.0) * 0.8) > 0.94 && Math.cos(ang * 3.0) > 0.3);

        // Check pale creamy-white crustose lichen spots
        let inLichen = false;
        for (let l = 0; l < lichens.length; l++) {
          const lc = lichens[l];
          const dy = (y - lc.y) / lc.radY;
          if (Math.abs(dy) > 1.1) continue;
          let da = Math.abs(ang - lc.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          const dx = da / lc.radA;
          if (dx * dx + dy * dy < 0.85 + 0.25 * Math.sin(ang * 9.0 + y * 11.0)) {
            inLichen = true;
            break;
          }
        }

        // Subtle olive-moss patina on one flank (-X/+Z side, matching 8822.jpg left!)
        const mossTint = clamp((-ca * 0.6 + sa * 0.5) * 0.65, 0, 0.55);
        const n = 0.94 + rng() * 0.10;
        let r: number, g: number, b: number, glyphId: number;
        let localR = radius;

        if (isCrease) {
          localR = radius * 0.988;
          r = 0.26 * n; g = 0.26 * n; b = 0.24 * n;
          glyphId = 10; // '~' horizontal elephant-skin crease
        } else if (inLichen) {
          localR = radius * 1.006;
          r = 0.86 * n; g = 0.87 * n; b = 0.80 * n;
          glyphId = rng() < 0.5 ? 0 : 4; // '@' / '%' chalky crustose lichen spot
        } else {
          // Iconic smooth satin silvery-grey beech bark!
          const smoothBand = 0.95 + 0.05 * Math.sin(y * 6.0 + ang * 2.0);
          r = mix(0.60, 0.50, mossTint) * smoothBand * n;
          g = mix(0.60, 0.57, mossTint) * smoothBand * n;
          b = mix(0.58, 0.44, mossTint) * smoothBand * n;
          glyphId = rng() < 0.5 ? 3 : 6; // 'M' / 'H' smooth satin bark
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.068, 0.0, 0.5, inLichen ? 0.80 : 0.45);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Zig-Zagging Beech Twig with Wavy-Margined Parallel-Veined Leaves!
  // Positioned at center-left [-0.55, 0.20, 0.0] (matching 8814.jpg, 8816.jpg, 8821.jpg!)
  // ===========================================================================
  {
    // Subtle zig-zagging chestnut beech shoot
    const twigPts: [number, number, number][] = [
      [-1.18, -1.45, -0.06],
      [-0.86, -0.78,  0.02],
      [-0.56, -0.15,  0.07],
      [-0.36,  0.52,  0.06],
      [-0.12,  1.18,  0.02],
    ];
    emitBeechTwig(twigPts, 0.052, 0.028, 0.04, 0.24, true, false);
    // Pointed cigar terminal bud at shoot tip
    emitCigarBeechBud(-0.12, 1.18, 0.02, 0.35, 0.92, 0.10, 0.34, 0.055, 0.24);

    // 6 Alternating Broad Elliptic-Ovate Beech Leaves with Wavy Margins & 7 Parallel Veins!
    emitBeechLeaf(-0.86, -0.78,  0.02, -0.84,  0.48,  0.10, [-0.12, 0.18, 0.97], 0.96, 0.62, 0.14, 0.24, 0.18);
    emitBeechLeaf(-0.70, -0.45,  0.05,  0.90, -0.18,  0.12, [ 0.14, 0.18, 0.97], 1.04, 0.64, 0.15, 0.28, 0.30);
    emitBeechLeaf(-0.56, -0.15,  0.07, -0.86,  0.42,  0.12, [-0.14, 0.18, 0.97], 1.08, 0.64, 0.15, 0.32, 0.42);
    emitBeechLeaf(-0.36,  0.52,  0.06,  0.86,  0.34,  0.12, [ 0.14, 0.18, 0.97], 1.02, 0.62, 0.14, 0.36, 0.56);
    emitBeechLeaf(-0.24,  0.86,  0.04, -0.68,  0.72,  0.10, [-0.10, 0.16, 0.98], 0.94, 0.60, 0.13, 0.40, 0.68);
    emitBeechLeaf(-0.12,  1.18,  0.02,  0.22,  0.96,  0.08, [ 0.06, 0.16, 0.98], 0.88, 0.60, 0.12, 0.42, 0.78);
  }

  // ===========================================================================
  // SPECIMEN 3: Slender Zig-Zag Winter Twig with Iconic Long Cigar-Shaped Copper Buds!
  // Positioned at [1.55, 0.15, 0.10] (matching 8817.jpg #5/#6 left!)
  // ===========================================================================
  {
    // Pronounced zig-zagging winter beech twig (nodes alternate left-right!)
    const zigPts: [number, number, number][] = [
      [1.48, -1.72, 0.05],
      [1.62, -0.95, 0.08],
      [1.46, -0.18, 0.11],
      [1.64,  0.58, 0.09],
      [1.48,  1.32, 0.07],
      [1.60,  1.88, 0.05],
    ];
    emitBeechTwig(zigPts, 0.058, 0.032, 0.02, 0.16, true, false);

    // Long, sharply pointed copper-brown cigar buds angling sharply outward (~42°) at each zig-zag elbow!
    emitCigarBeechBud(1.62, -0.95, 0.08,  0.62, 0.76, 0.14, 0.52, 0.072, 0.06);
    emitCigarBeechBud(1.46, -0.18, 0.11, -0.64, 0.74, 0.15, 0.56, 0.076, 0.09);
    emitCigarBeechBud(1.64,  0.58, 0.09,  0.62, 0.76, 0.14, 0.58, 0.078, 0.12);
    emitCigarBeechBud(1.48,  1.32, 0.07, -0.60, 0.78, 0.12, 0.54, 0.074, 0.14);
    // Terminal cigar bud continuing the apex!
    emitCigarBeechBud(1.60,  1.88, 0.05,  0.18, 0.98, 0.06, 0.62, 0.082, 0.16);
  }

  // ===========================================================================
  // SPECIMEN 4: Spring Flowers — Pendulous Male Pom-Pom Tassels + Upright Female Cups!
  // Positioned at [3.55, 1.05, 0.12] (matching 8814.jpg, 8815.jpg, 8818.jpg, 8819.jpg!)
  // ===========================================================================
  {
    const fx = 3.55, fy = 1.05, fz = 0.12;
    emitBeechTwig([[fx - 0.55, fy + 0.35, fz - 0.05], [fx, fy + 0.18, fz], [fx + 0.45, fy + 0.30, fz + 0.04]], 0.046, 0.032, 0.04, 0.14, true, true);

    // 4A. Three Pendulous Globose Male Flower Tassels dangling on long curving silky stalks!
    const maleHeads = [
      { ax: fx - 0.25, ay: fy + 0.25, tx: fx - 0.40, ty: fy - 0.65, tz: fz + 0.08, rad: 0.22 },
      { ax: fx - 0.02, ay: fy + 0.18, tx: fx + 0.02, ty: fy - 0.92, tz: fz + 0.14, rad: 0.24 },
      { ax: fx + 0.22, ay: fy + 0.24, tx: fx + 0.40, ty: fy - 0.58, tz: fz + 0.04, rad: 0.21 },
    ];
    for (const mh of maleHeads) {
      // Gently curved continuous silky green-cream stalk
      const midX = (mh.ax + mh.tx) * 0.5 + (mh.tx - mh.ax) * 0.22;
      const midY = (mh.ay + mh.ty) * 0.5 + 0.12;
      emitSolidStem(mh.ax, mh.ay, fz, midX, midY, (fz + mh.tz) * 0.5, 0.011, 0.52, 0.62, 0.28, 2, 0.12, 0.30, 0.3);
      emitSolidStem(midX, midY, (fz + mh.tz) * 0.5, mh.tx, mh.ty + mh.rad * 0.7, mh.tz, 0.011, 0.52, 0.62, 0.28, 2, 0.30, 0.48, 0.3);

      // Globose pom-pom cluster of creamy-yellow-green stamens radiating in 3D!
      for (let st = 0; st < 28; st++) {
        const phi = Math.acos(1.0 - 2.0 * ((st + 0.5) / 28));
        const theta = st * 2.39996;
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.cos(phi);
        const nz = Math.sin(phi) * Math.sin(theta);
        // Inner calyx cup + radiating golden-cream anther tips
        const rInner = mh.rad * 0.55;
        const rOuter = mh.rad * (0.90 + rng() * 0.22);
        pushPt(mh.tx + nx * rInner, mh.ty + ny * rInner, mh.tz + nz * rInner, nx, ny, nz, 0.44, 0.54, 0.22, 2, 3, 0.036, 0.52, 0.3, 0.2);
        pushPt(mh.tx + nx * rOuter, mh.ty + ny * rOuter, mh.tz + nz * rOuter, nx, ny, nz, 0.88, 0.86, 0.44, 2, 8, 0.036, 0.56, 0.3, 0.85);
      }
    }

    // 4B. Upright Bristly Paired Female Flower Cup on top of the shoot with feathery crimson stigmas!
    const femX = fx + 0.10, femY = fy + 0.58, femZ = fz + 0.02;
    emitSolidStem(fx + 0.04, fy + 0.20, fz, femX, femY - 0.14, femZ, 0.018, 0.38, 0.48, 0.18, 0, 0.10, 0.18, 0.4);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const rad = 0.16 * Math.sin(clamp(t, 0.08, 0.95) * Math.PI);
      for (let j = 0; j < 10; j++) {
        const ang = (j / 10) * Math.PI * 2 + i * 0.5;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const isBristle = (j % 2 === 0);
        const bR = isBristle ? rad * 1.24 : rad;
        pushPt(femX + ca * bR, femY - 0.14 + t * 0.30, femZ + sa * bR, ca, 0.2, sa,
          isBristle ? 0.58 : 0.34, isBristle ? 0.32 : 0.50, isBristle ? 0.28 : 0.18,
          2, isBristle ? 15 : 3, 0.034, 0.22, 0.4, 0.5);
      }
    }
    // Feathery reddish-crimson stigmas emerging from top of female cup
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      emitSolidStem(femX + Math.cos(a) * 0.04, femY + 0.14, femZ + Math.sin(a) * 0.04,
        femX + Math.cos(a) * 0.13, femY + 0.30, femZ + Math.sin(a) * 0.13,
        0.011, 0.72, 0.16, 0.26, 2, 0.22, 0.28, 0.4);
    }
  }

  // ===========================================================================
  // SPECIMEN 5: Beech Mast — Closed Bristly Cupule, Open 4-Valved Husk + Twin Beechnuts,
  //             & Enlarged Macro Triangular Beechnut!
  // Positioned at [3.55, -1.25, 0.18] (matching 8814, 8816, 8817, 8818, 8819, 8820.jpg!)
  // ===========================================================================
  {
    const mx = 3.30, my = -1.35, mz = 0.18;
    // Short fruiting beech twig
    emitBeechTwig([[mx - 0.48, my - 0.42, mz - 0.05], [mx, my - 0.18, mz], [mx + 0.45, my - 0.05, mz + 0.02]], 0.052, 0.036, 0.04, 0.12, true, true);

    // 5A. Closed Bristly Ovoid Beech Cupule (left, rising on woody stalk!)
    const c1x = mx - 0.22, c1y = my + 0.14, c1z = mz + 0.06;
    emitSolidStem(mx - 0.22, my - 0.28, mz - 0.02, c1x, c1y - 0.22, c1z, 0.022, 0.36, 0.24, 0.14, 0, 0.06, 0.14, 0.5);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const rad = 0.24 * Math.pow(Math.sin(clamp(t, 0.04, 0.98) * Math.PI), 0.72);
      const around = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.024));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const px = c1x + ca * rad, py = c1y - 0.22 + t * 0.58, pz = c1z + sa * rad;
        // Woody cupule shell
        pushPt(px, py, pz, ca, (t - 0.5) * 0.8, sa, 0.48, 0.32, 0.15, 3, 1, 0.038, 0.15, 0.35, 0.3);
        // Soft recurved bristles radiating outward from every 3rd point!
        if ((i + j) % 3 === 0 && t > 0.12 && t < 0.92) {
          const bLen = 0.095;
          pushPt(px + ca * bLen, py + 0.03, pz + sa * bLen, ca, 0.3, sa, 0.64, 0.46, 0.22, 3, 15, 0.028, 0.18, 0.35, 0.85);
        }
      }
    }

    // 5B. Split 4-Valved Woody Bristly Cupule Revealing Twin Glossy Mahogany Triangular Beechnuts!
    const c2x = mx + 0.48, c2y = my + 0.20, c2z = mz + 0.08;
    emitSolidStem(mx + 0.28, my - 0.10, mz + 0.01, c2x, c2y - 0.14, c2z, 0.024, 0.36, 0.24, 0.14, 0, 0.08, 0.14, 0.5);

    // 4 Reflexed Petal-Like Bristly Woody Valves splayed outward at 90° intervals!
    for (let v = 0; v < 4; v++) {
      const vAng = (v / 4) * Math.PI * 2 + 0.42;
      const vx = Math.cos(vAng), vz = Math.sin(vAng);
      const tx = -vz, tz = vx;
      for (let ia = 0; ia <= 14; ia++) {
        const t = ia / 14;
        // Splay gracefully outward & arch slightly back like an open 4-pointed star!
        const outD = t * 0.42 + t * t * 0.12;
        const upD = -0.14 + Math.sin(t * Math.PI * 0.72) * 0.42;
        const hw = 0.17 * Math.sin(clamp(t, 0.05, 0.96) * Math.PI);
        const nAcross = Math.max(1, Math.ceil(hw / 0.024));
        for (let ic = -nAcross; ic <= nAcross; ic++) {
          const sFrac = ic / Math.max(1, nAcross);
          const lat = sFrac * hw;
          const px = c2x + vx * outD + tx * lat;
          const py = c2y + upD;
          const pz = c2z + vz * outD + tz * lat;
          // Pale velvety golden-tan inner valve surface vs darker bristly outer husk
          const isInner = Math.abs(sFrac) < 0.65;
          pushPt(px, py, pz, vx * 0.4, 0.85, vz * 0.4,
            isInner ? 0.70 : 0.48, isInner ? 0.54 : 0.30, isInner ? 0.28 : 0.14,
            3, isInner ? 4 : 3, 0.036, 0.15, 0.65, isInner ? 0.8 : 0.25);
          // Outward prickles along the outer back & edges of each valve!
          if (!isInner || (ia % 3 === 0 && ic === 0)) {
            pushPt(px + vx * 0.085, py - 0.03, pz + vz * 0.085, vx, -0.3, vz, 0.60, 0.40, 0.18, 3, 15, 0.026, 0.16, 0.65, 0.9);
          }
        }
      }
    }

    // Twin Glossy Mahogany-Chestnut Triangular Beechnuts nestled snugly inside the 4 open valves!
    emitTriangularBeechnut(c2x - 0.08, c2y - 0.02, c2z - 0.02, -0.14, 0.98, -0.04, 0.44, 0.125, 0.12);
    emitTriangularBeechnut(c2x + 0.08, c2y - 0.02, c2z + 0.02,  0.14, 0.98,  0.04, 0.44, 0.125, 0.12);

    // 5C. Enlarged Macro Isolated Triangular Beechnut beside the open husk!
    emitTriangularBeechnut(mx + 1.18, my - 0.32, mz + 0.24, 0.04, 0.99, 0.04, 0.64, 0.20, 0.06);
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BEECH_ASCII_STRIDE,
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

  // Signature Fagus sylvatica Seasonal Transitions:
  //   - Leaves (kind=1): Spring fresh translucent lime -> Summer deep glossy emerald ->
  //                      Autumn iconic LUMINOUS COPPER-GOLD / RUSSET-BRONZE -> Winter marcescent dry tan!
  //   - Cupules (kind=3): Spring/Summer greenish-tan -> Autumn/Winter warm woody russet-brown!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.46, 0.68, uSeason);
    float winT = smoothstep(0.76, 0.90, uSeason);
    albedo = mix(albedo, vec3(0.34, 0.64, 0.12) * (0.82 + 0.30 * variant), springT * 0.62);
    vec3 beechCopper = mix(vec3(0.84, 0.44, 0.08), vec3(0.68, 0.24, 0.06), variant);
    albedo = mix(albedo, beechCopper * (0.82 + 0.32 * pSeed), autT * 0.94);
    vec3 dryMarcescent = mix(vec3(0.54, 0.32, 0.12), vec3(0.42, 0.24, 0.10), variant);
    albedo = mix(albedo, dryMarcescent, winT * 0.72);
  } else if (kind > 2.5 && kind < 3.5) {
    float greenT = 1.0 - smoothstep(0.32, 0.56, uSeason);
    vec3 youngCupule = mix(vec3(0.30, 0.46, 0.16), vec3(0.44, 0.54, 0.20), variant);
    albedo = mix(albedo, youngCupule, greenT * 0.75);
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

// Solid Opaque Macro Pure 3D ASCII Fragment Shader (zero see-through holes at macro zoom!)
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
    float bgMult = (vKind > 1.5 && vKind < 2.5) ? 0.56 : 0.46;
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

export class EuropeanBeechBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BeechBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedBeechBotany;

  private orbitYaw = 0.06;
  private orbitPitch = 0.04;
  private orbitDist = 10.0;
  private orbitTarget: [number, number, number] = [0.25, 0.0, 0.10];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BeechBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BeechBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for European Beech Botany Lab');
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

    this.specimen = generateEuropeanBeechBotany(20261206);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = BEECH_ASCII_STRIDE * 4;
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

  public setView(view: BeechSpecimenView): void {
    this.state.view = view;
    if (view === 'all') {
      this.orbitTarget = [0.25, 0.0, 0.10];
      this.orbitYaw = 0.05;
      this.orbitPitch = 0.04;
      this.orbitDist = 10.4;
    } else if (view === 'bark') {
      this.orbitTarget = [-3.65, 0.0, 0.0];
      this.orbitYaw = 0.22;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.5;
    } else if (view === 'leaf') {
      this.orbitTarget = [-0.55, 0.25, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.3;
    } else if (view === 'buds') {
      this.orbitTarget = [1.55, 0.25, 0.08];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.8;
    } else if (view === 'flowers') {
      this.orbitTarget = [3.55, 0.85, 0.12];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.05;
      this.orbitDist = 2.6;
    } else {
      this.orbitTarget = [3.70, -1.25, 0.20];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.12;
      this.orbitDist = 2.7;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: BeechSeasonPreset): void {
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
