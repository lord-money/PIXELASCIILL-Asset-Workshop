// PIXELASCIILL Asset Workshop — Botanical Specimen Study #2: Silver Birch (Betula pendula)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque ASCII cells at macro zoom.
//   - Complete Betula pendula Botanical Specimens polished to field-guide accuracy:
//       1. Solid Cut Chalky Silvery-White Bark Log (closed sapwood/heartwood end-grain caps!),
//          organic horizontal dark lenticels, craggy dark diamond fissures, and raggedly torn
//          diagonal papery peeling ribbons revealing warm golden-cinnamon inner bark.
//       2. Leafy Arching Warty Chestnut Twig with pointed reddish-brown axillary buds and
//          face-forward doubly-serrated (biserrate) diamond-ovate acuminate leaves + pinnate veins.
//       3. Slender, Elongated Pendulous Male Catkins with fine helical imbricated golden-anther
//          & dark-brown bract scales (not thick sausages).
//       4. Cylindrical-Ovoid Female Fruiting Catkin / Seed Cone (fresh green -> papery tan-brown).
//       5. Enlarged Double-Winged Butterfly Samara Seed (with twin apical stigma horns!) &
//          smoothly curved 3-Lobed Bird-in-Flight Cinnamon Bract Scale.

export type BirchSpecimenView = 'all' | 'bark' | 'twig' | 'male' | 'cone' | 'seed';
export type BirchSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface BirchBotanyState {
  view: BirchSpecimenView;
  season: BirchSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

export const BIRCH_ASCII_STRIDE = 15;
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

export interface GeneratedBirchBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateSilverBirchBotany(seed = 20261206): GeneratedBirchBotany {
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
  // Helper: Draw a true 3D Betula pendula (Silver Birch) Leaf!
  //   - Uses explicit face-toward-sun/viewer up vector so every leaf showcases its broad
  //     doubly-serrated (biserrate) diamond-ovate blade, long sharp acuminate tip, & pinnate veins!
  // ===========================================================================
  const emitBirchLeaf = (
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
    // Construct orthonormal leaf blade frame where `u` is the upper leaf face (facing viewer/sun!)
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    // 1. Slender arched petiole stalk
    const petSteps = Math.max(7, Math.ceil(petioleLen / 0.020));
    for (let i = 0; i <= petSteps; i++) {
      const t = i / petSteps;
      const droop = -Math.sin(t * Math.PI) * petioleLen * 0.07;
      const px = ox + fx * (t * petioleLen) + ux * droop;
      const py = oy + fy * (t * petioleLen) + uy * droop;
      const pz = oz + fz * (t * petioleLen) + uz * droop;
      pushPt(px, py, pz, ux, uy, uz, 0.24, 0.39, 0.12, 0, 7, 0.030, flex * 0.4, pSeed, 0.2);
    }

    const bx = ox + fx * petioleLen;
    const by = oy + fy * petioleLen;
    const bz = oz + fz * petioleLen;

    // Crisp doubly-serrated (biserrate) rhombic-ovate Silver Birch half-width profile!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      let env: number;
      if (t < 0.26) {
        // Broad truncate-wedge base rising rapidly to widest shoulder at t=0.26
        env = Math.pow(t / 0.26, 0.56);
      } else {
        // Long, sharp, drawn-out acuminate Silver Birch tip!
        const u = (t - 0.26) / 0.74;
        env = Math.pow(1.0 - u, 1.38);
      }
      // Pronounced forward-pointing doubly-serrated (biserrate) saw-teeth along margins!
      let serrate = 1.0;
      if (t > 0.12 && t < 0.92) {
        const majorPhase = (t - 0.12) * 7.2;
        const majorSaw = 1.0 - (majorPhase - Math.floor(majorPhase));
        const minorPhase = (t - 0.12) * 21.6;
        const minorSaw = 1.0 - (minorPhase - Math.floor(minorPhase));
        const serAmt = Math.sin(clamp((t - 0.12) / 0.80, 0, 1) * Math.PI);
        serrate = 0.80 + serAmt * (0.28 * Math.pow(majorSaw, 0.75) + 0.095 * minorSaw);
      }
      return length * widthRatio * 0.5 * env * serrate;
    };

    const step = 0.020;
    const nAlong = Math.max(26, Math.ceil(length / step));
    const denseLeafGlyphs = [0, 1, 2, 3, 4, 5, 6]; // @ # W M % & H
    const edgeLeafGlyphs = [8, 9, 10, 14, 15];     // * + ~ v ^

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));

      // Natural organic longitudinal arch + subtle tip curl
      const archY = Math.sin(t * Math.PI) * length * 0.065 - t * t * length * 0.048;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        // Subtle organic jitter breaks robotic grid lines while preserving crisp serrated edges!
        const jScale = absS > 0.85 ? 0.002 : 0.006;
        const jt = (rng() - 0.5) * jScale;
        const js = (rng() - 0.5) * jScale;
        const lat = sFrac * hw + js;
        const cupY = absS * hw * 0.13 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + jt) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + jt) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + jt) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.24 + fx * (t - 0.35) * 0.25,
          uy - ry * sFrac * 0.24 + fy * (t - 0.35) * 0.25,
          uz - rz * sFrac * 0.24 + fz * (t - 0.35) * 0.25
        );

        // Crisp pinnate venation: central pale midrib + 6 pairs of straight diagonal lateral veins running into major teeth!
        const isMidrib = Math.abs(lat) < 0.015 && t < 0.92;
        const veinCoord = (t - 0.08) * 7.2 - absS * 1.40;
        const veinDist = Math.abs(veinCoord - Math.round(veinCoord));
        const isLatVein = (t > 0.09 && t < 0.88 && absS > 0.06 && absS < 0.90 && veinDist < 0.105);
        const isEdge = absS > 0.86;

        // Luminous Betula pendula foliage palette (deep forest green at base -> vibrant bright emerald toward tip)
        const baseShade = 0.68 + 0.38 * t + (rng() - 0.5) * 0.10;
        let lr = 0.11 * baseShade;
        let lg = 0.44 * baseShade;
        let lb = 0.052 * baseShade;

        if (isMidrib || isLatVein) {
          const vBoost = isMidrib ? 1.0 : 0.78;
          lr = mix(lr, 0.48, vBoost * 0.78);
          lg = mix(lg, 0.72, vBoost * 0.78);
          lb = mix(lb, 0.18, vBoost * 0.78);
        } else if (isEdge) {
          lr *= 0.82; lg *= 0.88; lb *= 0.82;
        }

        const glyphId = isMidrib
          ? 7 // '|'
          : isEdge
            ? edgeLeafGlyphs[(ia + Math.abs(ic)) % edgeLeafGlyphs.length]
            : denseLeafGlyphs[Math.floor(rng() * denseLeafGlyphs.length)];

        const ptSize = isMidrib ? 0.032 : (isEdge ? 0.028 : 0.035);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Slender Warty Chestnut-Brown Silver Birch Twig + Pointed Axillary Buds
  // ===========================================================================
  const emitWartyTwig = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number
  ) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.005) continue;
      const [nx0, ny0, nz0] = [dx / len, dy / len, dz / len];
      const { u, v } = tangentFrame(nx0, ny0, nz0);
      const steps = Math.max(4, Math.ceil(len / 0.022));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(6, Math.ceil((2 * Math.PI * rad) / 0.020));

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + (k & 1) * (Math.PI / around) + (rng() - 0.5) * 0.14;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isWart = rng() < 0.055;
          const wR = isWart ? rad * 1.24 : rad;
          const px = cx + nx * wR;
          const py = cy + ny * wR;
          const pz = cz + nz * wR;

          const tr = isWart ? 0.64 : 0.24 * (0.88 + rng() * 0.24);
          const tg = isWart ? 0.58 : 0.125 * (0.88 + rng() * 0.24);
          const tb = isWart ? 0.45 : 0.082 * (0.88 + rng() * 0.24);
          const glyphId = isWart ? 8 : (k % 2 === 0 ? 1 : 7);
          pushPt(px, py, pz, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.028, rad * 1.48), flex, 0.5, 0.1);
        }
      }
    }
  };

  // Pointed ovoid reddish-brown axillary bud (Betula pendula winter/spring twig bud)
  const emitAxillaryBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const rad = 0.032 * Math.sin(clamp(t, 0.05, 0.98) * Math.PI) * (1.0 - t * 0.35);
      for (let j = 0; j < 6; j++) {
        const ang = (j / 6) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        pushPt(
          ox + fx * (t * 0.13) + nx * rad,
          oy + fy * (t * 0.13) + ny * rad,
          oz + fz * (t * 0.13) + nz * rad,
          nx, ny, nz,
          mix(0.32, 0.46, t), mix(0.16, 0.24, t), mix(0.08, 0.11, t),
          0, t > 0.7 ? 15 : 0, 0.028, flex, 0.5, 0.2
        );
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a SLENDER, ELONGATED Pendulous Male Birch Catkin
  //   - Fine crisp helical imbricated golden-yellow pollen florets & dark brown bract scale tips
  //     (exact proportions of 8716.jpg & 8720.jpg — NOT thick sausage blobs!)
  // ===========================================================================
  const emitMaleCatkin = (
    ox: number, oy: number, oz: number,
    length: number, radius: number,
    curveX: number, curveZ: number,
    flex: number, pSeed: number
  ) => {
    const steps = Math.max(38, Math.ceil(length / 0.020));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ox + Math.sin(t * Math.PI * 0.85) * curveX;
      const cy = oy - t * length;
      const cz = oz + Math.sin(t * Math.PI * 0.85) * curveZ;
      const rEnv = Math.sin(Math.pow(clamp(t, 0.02, 0.99), 0.80) * Math.PI);
      const rad = radius * (0.42 + 0.62 * Math.pow(rEnv, 0.36));
      const around = Math.max(9, Math.ceil((2 * Math.PI * rad) / 0.019));

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.72;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        // Fine helical diamond scale-and-anther pattern (high-frequency overlapping bracts!)
        const scaleWave = Math.sin(t * 78.0 + ang * 4.0) * Math.cos(t * 39.0 - ang * 3.0);
        const isDarkTip = scaleWave > 0.32;
        const bumpR = rad * (isDarkTip ? 1.07 : 0.96);
        const px = cx + ca * bumpR;
        const py = cy + (rng() - 0.5) * 0.004;
        const pz = cz + sa * bumpR;

        let cr: number, cg: number, cb: number, glyphId: number;
        if (isDarkTip) {
          cr = 0.24; cg = 0.14; cb = 0.05;
          glyphId = 15; // '^' tiny dark-brown bract scale tip
        } else {
          const glow = 0.84 + rng() * 0.28;
          cr = 0.80 * glow; cg = 0.70 * glow; cb = 0.16 * glow;
          glyphId = rng() < 0.55 ? 8 : 0; // '*' / '@' fine golden pollen florets
        }
        pushPt(px, py, pz, ca, -0.15, sa, cr, cg, cb, 2, glyphId, 0.030, flex * (0.30 + 0.70 * t), pSeed, isDarkTip ? 0.15 : 0.85);
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Slender Cylindrical-Ovoid Female Fruiting Catkin / Seed Cone
  //   (matching 8716.jpg top, 8717.jpg center, 8720.jpg bottom-center — cylindrical, NOT a round ball!)
  // ===========================================================================
  const emitFemaleCone = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number, pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Slender woody cone stalk
    for (let s = 0; s <= 7; s++) {
      const t = s / 7;
      pushPt(ox + fx * (t * 0.22), oy + fy * (t * 0.22), oz + fz * (t * 0.22),
        u[0], u[1], u[2], 0.26, 0.34, 0.12, 0, 7, 0.028, flex * 0.4, pSeed, 0.2);
    }

    const sx = ox + fx * 0.22, sy = oy + fy * 0.22, sz = oz + fz * 0.22;
    const steps = Math.max(30, Math.ceil(length / 0.020));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = sx + fx * (t * length);
      const cy = sy + fy * (t * length);
      const cz = sz + fz * (t * length);
      // Cylindrical-ovoid profile: flat cylindrical sides with gently rounded ends!
      const endRound = Math.sin(clamp(t, 0.01, 0.99) * Math.PI);
      const rad = radius * Math.pow(endRound, 0.26);
      const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.021));

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.78;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Tightly packed fine overlapping bract scales
        const scaleBump = (Math.sin(t * 58.0 + ang * 5.0) * 0.5 + 0.5);
        const localR = rad * (0.91 + 0.18 * scaleBump);
        const px = cx + nx * localR;
        const py = cy + ny * localR;
        const pz = cz + nz * localR;

        const shade = 0.62 + 0.48 * scaleBump;
        const cr = 0.22 * shade;
        const cg = 0.48 * shade;
        const cb = 0.10 * shade;
        const glyphId = scaleBump > 0.60 ? 15 : (scaleBump > 0.30 ? 3 : 1);
        pushPt(px, py, pz, nx, ny, nz, cr, cg, cb, 3, glyphId, 0.034, flex * (0.4 + 0.6 * t), pSeed, scaleBump);
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Solid Cut Chalky Silvery-White Silver Birch Log + Organic Ragged Curling Peels!
  // Positioned at [-3.6, 0.0, 0.0] (matching 8720.jpg left + right!)
  // ===========================================================================
  {
    const bx = -3.6, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.034;
    const nY = Math.ceil(height / stepY);
    const around = 96;

    // 1A. Closed Top & Bottom Woody Cut End-Grain Caps (eliminates hollow pipe look!)
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const ringStep = 0.036;
      const nRings = Math.ceil(radius / ringStep);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 38.0 + Math.sin(ang * 3.0) * 0.6) * 0.5 + 0.5;
          const isHeart = rr < radius * 0.36;
          const base = isHeart ? 0.62 : 0.78;
          const shade = base * (0.86 + 0.18 * ringBand);
          pushPt(
            bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0,
            shade * 1.02, shade * 0.90, shade * 0.72,
            0, ringBand > 0.5 ? 4 : 3, 0.056, 0.0, 0.5, 0.0
          );
        }
      }
    }

    // 1B. Horizontal Dark Charcoal Lenticel Slits across White Papery Bark
    const lenticels: { y: number; ang: number; halfAng: number; halfH: number; dark: number }[] = [];
    for (let l = 0; l < 130; l++) {
      lenticels.push({
        y: by0 + 0.12 + rng() * (height - 0.24),
        ang: rng() * Math.PI * 2,
        halfAng: 0.07 + rng() * 0.25,
        halfH: 0.013 + rng() * 0.020,
        dark: 0.10 + rng() * 0.14,
      });
    }

    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const yNorm = iy / nY;
      const stagger = (iy & 1) * (Math.PI / around);

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + stagger + (rng() - 0.5) * 0.022;
        const y = clamp(yBase + (rng() - 0.5) * 0.012, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        let lenticelHit = 0.0;
        for (let l = 0; l < lenticels.length; l++) {
          const lt = lenticels[l];
          const dy = Math.abs(y - lt.y);
          if (dy > lt.halfH) continue;
          let da = Math.abs(ang - lt.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          if (da < lt.halfAng) {
            const taper = 1.0 - (da / lt.halfAng);
            if (dy < lt.halfH * Math.sqrt(Math.max(0.05, taper))) {
              lenticelHit = Math.max(lenticelHit, 1.0 - lt.dark);
            }
          }
        }

        const scar1 = Math.hypot((y - (by0 + 1.55)) * 1.4, (ang - 0.55) * 0.9);
        const scar2 = Math.hypot((y - (by0 + 0.35)) * 1.1, (ang - 5.95) * 0.8);
        const scar3 = Math.hypot((y - (by0 + 2.85)) * 1.5, (ang - 2.40) * 0.9);
        const fissureNoise = Math.sin(ang * 14.0 + y * 5.0) * 0.12 + Math.cos(ang * 7.0 - y * 8.0) * 0.08;
        const isDarkFissure = (scar1 + fissureNoise < 0.38) || (scar2 + fissureNoise < 0.44) || (scar3 + fissureNoise < 0.34) || (yNorm < 0.14 && Math.sin(ang * 8.0) > 0.1);

        const paperBand = 0.94 + Math.sin(y * 16.0 + Math.sin(ang * 3.0) * 1.2) * 0.05;
        let r: number, g: number, b: number, glyphId: number;
        let localR = radius;

        if (isDarkFissure) {
          const crag = 0.45 + 0.55 * (Math.sin(ang * 24.0 + y * 9.0) * 0.5 + 0.5);
          localR = radius * (0.95 + 0.06 * crag);
          r = 0.16 * crag; g = 0.125 * crag; b = 0.095 * crag;
          glyphId = crag < 0.65 ? 7 : 1;
        } else if (lenticelHit > 0.3) {
          localR = radius * 0.992;
          r = 0.17; g = 0.14; b = 0.11;
          glyphId = 10; // '~'
        } else {
          const n = 0.94 + rng() * 0.10;
          r = 0.89 * paperBand * n;
          g = 0.86 * paperBand * n;
          b = 0.81 * paperBand * n;
          glyphId = rng() < 0.45 ? 3 : (rng() < 0.7 ? 6 : 0);
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.068, 0.0, 0.5, 0.0);
      }
    }

    // 1C. Organic Raggedly Torn Papery Bark Peeling Ribbons (NOT uniform square tabs! Matches 8720.jpg right!)
    const peels = [
      { y0: by0 + 3.25, h: 0.42, startAng:  0.18, tiltY: -0.22, curlDir:  1, turns: 1.05, reach: 0.52 },
      { y0: by0 + 2.35, h: 0.62, startAng: -0.20, tiltY: -0.35, curlDir:  1, turns: 1.30, reach: 0.66 },
      { y0: by0 + 1.38, h: 0.34, startAng:  0.34, tiltY:  0.18, curlDir: -1, turns: 0.95, reach: 0.46 },
      { y0: by0 + 0.68, h: 0.52, startAng: -0.05, tiltY: -0.28, curlDir:  1, turns: 1.20, reach: 0.58 },
    ];
    for (let pIdx = 0; pIdx < peels.length; pIdx++) {
      const peel = peels[pIdx];
      const uSteps = 42;
      const vSteps = 16;
      for (let iu = 0; iu <= uSteps; iu++) {
        const uf = iu / uSteps; // 0 = attached to trunk, 1 = tapered torn curled tip!
        // Taper & raggedly tear the ribbon edges organically along its peel length!
        const raggedWidth = peel.h * (1.0 - uf * 0.48) * (0.82 + 0.24 * Math.sin(uf * 11.0 + pIdx * 2.1));
        const spiralAng = uf * Math.PI * 2 * peel.turns;
        const curlR = 0.21 * (1.0 - uf * 0.52);
        const baseAng = peel.startAng;
        const anchorX = bx + Math.cos(baseAng) * (radius + 0.015);
        const anchorZ = Math.sin(baseAng) * (radius + 0.015);

        for (let iv = 0; iv <= vSteps; iv++) {
          const vf = iv / vSteps;
          // Ragged torn edge notch near the tip
          if (uf > 0.72 && Math.sin(vf * 14.0 + pIdx * 3.7) > (1.1 - uf)) continue;

          const py = peel.y0 + (vf - 0.5) * raggedWidth + uf * peel.tiltY + (rng() - 0.5) * 0.008;
          const px = anchorX + uf * peel.reach + Math.sin(spiralAng) * curlR + (rng() - 0.5) * 0.006;
          const pz = anchorZ + (1.0 - Math.cos(spiralAng)) * curlR * peel.curlDir + (vf - 0.5) * 0.14;
          const [nx, ny, nz] = normalize3(Math.cos(spiralAng), 0.18, Math.sin(spiralAng) * peel.curlDir);

          // Warm golden-cinnamon inner bark with delicate horizontal lenticel dashes
          const hasDash = (Math.sin(py * 34.0 + uf * 5.0) > 0.78 && Math.cos(uf * 24.0) > 0.15);
          let r: number, g: number, b: number, glyphId: number;
          if (hasDash) {
            r = 0.26; g = 0.13; b = 0.05;
            glyphId = 10;
          } else {
            const warm = 0.88 + rng() * 0.18;
            // Creamier near attachment edge, richer golden-cinnamon inside the curl!
            r = mix(0.86, 0.78, uf) * warm;
            g = mix(0.66, 0.45, uf) * warm;
            b = mix(0.36, 0.16, uf) * warm;
            glyphId = rng() < 0.5 ? 4 : 3;
          }
          pushPt(px, py, pz, nx, ny, nz, r, g, b, 0, glyphId, 0.048, 0.05 * uf, 0.5, 0.5);
        }
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Arching Silver Birch Twig with Face-Forward Doubly-Serrated Leaves!
  // Positioned at center [0.0, 0.25, 0.0] (matching 8716.jpg & 8720.jpg center!)
  // ===========================================================================
  {
    const mainTwig: [number, number, number][] = [
      [-0.85,  1.65, -0.10],
      [-0.30,  1.15,  0.04],
      [ 0.15,  0.55,  0.10],
      [ 0.48, -0.10,  0.06],
      [ 0.62, -0.78, -0.04],
    ];
    emitWartyTwig(mainTwig, 0.052, 0.026, 0.05, 0.32);

    const sideTwig: [number, number, number][] = [
      [-0.30, 1.15, 0.04],
      [-0.78, 0.65, 0.14],
      [-1.12, 0.05, 0.18],
    ];
    emitWartyTwig(sideTwig, 0.034, 0.018, 0.12, 0.36);

    // Pointed reddish-brown axillary buds nestled at leaf nodes
    emitAxillaryBud(-0.55, 1.40, -0.02, -0.4,  0.8, 0.3, 0.10);
    emitAxillaryBud(-0.18, 1.02,  0.06,  0.5,  0.7, 0.3, 0.14);
    emitAxillaryBud( 0.15, 0.55,  0.10,  0.6,  0.5, 0.3, 0.18);
    emitAxillaryBud( 0.48,-0.10,  0.06, -0.4,  0.5, 0.5, 0.22);

    // 7 face-forward doubly-serrated diamond-ovate acuminate Silver Birch leaves!
    // Each leaf faces primarily forward (+Z) with organic 3D tilt so the saw-teeth & veins shine from Hero view!
    emitBirchLeaf(-0.55, 1.40, -0.02, -0.82,  0.48,  0.10, [-0.18,  0.22, 0.96], 0.92, 0.74, 0.22, 0.28, 0.20);
    emitBirchLeaf(-0.18, 1.02,  0.06,  0.86,  0.40,  0.12, [ 0.20,  0.24, 0.95], 1.00, 0.76, 0.24, 0.32, 0.35);
    emitBirchLeaf( 0.15, 0.55,  0.10,  0.88, -0.24,  0.16, [ 0.24,  0.18, 0.95], 0.96, 0.74, 0.22, 0.38, 0.48);
    emitBirchLeaf( 0.48,-0.10,  0.06, -0.80, -0.44,  0.18, [-0.22,  0.20, 0.95], 0.88, 0.72, 0.20, 0.42, 0.62);
    emitBirchLeaf(-0.78, 0.65,  0.14, -0.90,  0.16,  0.16, [-0.18,  0.26, 0.94], 0.86, 0.74, 0.20, 0.36, 0.28);
    emitBirchLeaf(-1.02, 0.22,  0.17, -0.42, -0.86,  0.14, [-0.24,  0.14, 0.96], 0.82, 0.70, 0.18, 0.44, 0.70);
    emitBirchLeaf( 0.25, 0.35,  0.09, -0.26,  0.88,  0.18, [ 0.16,  0.22, 0.96], 0.76, 0.72, 0.18, 0.30, 0.42);

    // Paired slender drooping golden-and-brown Male Catkins hanging from the main twig tip!
    emitMaleCatkin(0.60, -0.78, -0.04, 1.38, 0.056, -0.10,  0.04, 0.62, 0.30);
    emitMaleCatkin(0.68, -0.80,  0.05, 1.18, 0.052,  0.12,  0.06, 0.66, 0.55);

    // Young slender green Female Catkin rising cleanly from the upper axil
    emitFemaleCone(-0.16, 1.04, 0.07, 0.32, 0.90, 0.18, 0.48, 0.068, 0.30, 0.40);
  }

  // ===========================================================================
  // SPECIMEN 3: Macro Slender Pendulous Male Catkins Study
  // Positioned at [3.2, 1.25, 0.15] (matching 8716.jpg & 8720.jpg — slender & gracefully separated!)
  // ===========================================================================
  {
    const twig: [number, number, number][] = [
      [2.65, 1.92, -0.08],
      [3.15, 1.62,  0.05],
      [3.46, 1.44,  0.10],
    ];
    emitWartyTwig(twig, 0.048, 0.032, 0.08, 0.18);
    // 3 slender elongated pendulous male catkins with graceful separation & fine checkered golden-brown scales!
    emitMaleCatkin(3.14, 1.60,  0.05, 1.90, 0.074, -0.20,  0.06, 0.55, 0.22);
    emitMaleCatkin(3.34, 1.48,  0.12, 2.15, 0.078,  0.02,  0.08, 0.60, 0.48);
    emitMaleCatkin(3.50, 1.42, -0.04, 1.72, 0.070,  0.22, -0.05, 0.58, 0.72);
  }

  // ===========================================================================
  // SPECIMEN 4: Macro Cylindrical-Ovoid Female Fruiting Catkin / Seed Cone
  // Positioned at [3.25, -1.45, 0.20] (matching 8716.jpg top, 8717.jpg, 8720.jpg bottom-center)
  // ===========================================================================
  {
    emitWartyTwig([[3.25, -2.18, 0.18], [3.25, -1.68, 0.20]], 0.042, 0.030, 0.04, 0.10);
    // Small face-forward flanking bract leaflet on cone stalk (like 8720.jpg bottom-center!)
    emitBirchLeaf(3.22, -1.88, 0.20, -0.82, 0.52, 0.08, [-0.15, 0.20, 0.96], 0.48, 0.68, 0.08, 0.20, 0.35);
    // True slender cylindrical-ovoid birch fruiting seed cone (NOT a fat ball!)
    emitFemaleCone(3.25, -1.68, 0.20, 0.06, 0.99, 0.08, 1.18, 0.175, 0.20, 0.50);
  }

  // ===========================================================================
  // SPECIMEN 5: Enlarged Double-Winged Butterfly Samara Seed (with Twin Stigma Horns!)
  //             + Smoothly Curved 3-Lobed Bird-in-Flight Bract Scale
  // Positioned at [-0.10, -2.18, 0.55] (matching 8716.jpg #7 & #8, 8717.jpg #6 & #7)
  // ===========================================================================
  {
    // 5A. Double-Winged Butterfly Samara Seed at [-0.65, -2.18, 0.55]
    const sx = -0.65, sy = -2.18, sz = 0.55;
    const step = 0.019;
    for (let dy = -0.34; dy <= 0.36; dy += step) {
      for (let dx = -0.54; dx <= 0.54; dx += step) {
        const nutD = (dx / 0.11) * (dx / 0.11) + (dy / 0.23) * (dy / 0.23);
        const wL = ((dx + 0.25) / 0.27) * ((dx + 0.25) / 0.27) + ((dy - 0.02) / 0.29) * ((dy - 0.02) / 0.29);
        const wR = ((dx - 0.25) / 0.27) * ((dx - 0.25) / 0.27) + ((dy - 0.02) / 0.29) * ((dy - 0.02) / 0.29);
        const notch = Math.abs(dx) < 0.055 && dy > 0.15;

        if (nutD <= 1.0) {
          const zBulge = Math.sqrt(Math.max(0, 1.0 - nutD)) * 0.062;
          for (const sgn of [-1, 1]) {
            pushPt(sx + dx, sy + dy, sz + sgn * zBulge, dx * 2.0, dy, sgn, 0.48, 0.29, 0.10, 0, 0, 0.034, 0.05, 0.5, 0.8);
          }
        } else if ((wL <= 1.0 || wR <= 1.0) && !notch) {
          const wingCurl = (dx * dx) * 0.14;
          const r = 0.82 + (rng() - 0.5) * 0.08;
          const g = 0.85 + (rng() - 0.5) * 0.08;
          const b = 0.56 + (rng() - 0.5) * 0.08;
          const glyph = rng() < 0.5 ? 10 : 4;
          pushPt(sx + dx + (rng() - 0.5) * 0.005, sy + dy + (rng() - 0.5) * 0.005, sz + wingCurl, 0, 0.1, 1.0, r, g, b, 4, glyph, 0.032, 0.08, 0.5, 0.4);
        }
      }
    }
    // Twin tiny curved apical stigma horns emerging from the top of the nutlet (8716.jpg #7 & 8721.jpg f!)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const hx = sx + side * (0.015 + t * t * 0.065);
        const hy = sy + 0.21 + t * 0.11;
        pushPt(hx, hy, sz + 0.01, side * 0.4, 0.6, 0.7, 0.42, 0.16, 0.10, 0, 7, 0.022, 0.06, 0.5, 0.9);
      }
    }

    // 5B. Smoothly Curved 3-Lobed Bird-in-Flight Fruiting Bract Scale at [0.55, -2.18, 0.55]
    const bx = 0.55, by = -2.18, bz = 0.55;
    for (let dy = -0.38; dy <= 0.34; dy += step) {
      for (let dx = -0.45; dx <= 0.45; dx += step) {
        const inStem = (dy >= -0.36 && dy <= 0.08) && Math.abs(dx) <= mix(0.032, 0.125, (dy + 0.36) / 0.44);
        const inCenter = (dy >= 0.0 && dy <= 0.31) && Math.abs(dx) <= 0.095 * Math.pow(Math.max(0, 1.0 - dy / 0.32), 0.72);
        const ax = Math.abs(dx);
        const wingY = 0.02 - ax * 0.30;
        const wingHalfH = (ax >= 0.07 && ax <= 0.43) ? 0.135 * Math.sin(((ax - 0.07) / 0.36) * Math.PI) : 0.0;
        const inWing = wingHalfH > 0.005 && Math.abs(dy - wingY) <= wingHalfH;

        if (inStem || inCenter || inWing) {
          const ridge = 1.0 - Math.min(1.0, ax * 1.45);
          const r = mix(0.48, 0.70, ridge) * (0.90 + rng() * 0.18);
          const g = mix(0.24, 0.40, ridge) * (0.90 + rng() * 0.18);
          const b = mix(0.08, 0.14, ridge) * (0.90 + rng() * 0.18);
          const glyph = inCenter ? 15 : (inStem ? 7 : 3);
          pushPt(bx + dx, by + dy, bz + ridge * 0.035, 0, 0.15, 1.0, r, g, b, 0, glyph, 0.034, 0.04, 0.5, 0.6);
        }
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / BIRCH_ASCII_STRIDE,
  };
}

// ==============================================================================
// Shaders — Clean Botanical Studio Backdrop + 100% Pure 3D ASCII Specimen Renderer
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
    float gust = sin(uTime * 1.9 + ph) * 0.65 + sin(uTime * 3.4 - ph * 1.6) * 0.35;
    pos.x += gust * 0.032 * flex;
    pos.z += gust * 0.018 * flex;
  }

  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.46, 0.68, uSeason);
    albedo = mix(albedo, vec3(0.32, 0.64, 0.10) * (0.80 + 0.35 * variant), springT * 0.55);
    vec3 birchGold = mix(vec3(0.86, 0.68, 0.08), vec3(0.95, 0.80, 0.16), variant);
    albedo = mix(albedo, birchGold * (0.78 + 0.35 * pSeed), autT * 0.92);
  } else if (kind > 2.5 && kind < 3.5) {
    float ripeT = smoothstep(0.48, 0.68, uSeason);
    vec3 dryCone = mix(vec3(0.38, 0.25, 0.13), vec3(0.58, 0.43, 0.24), variant);
    albedo = mix(albedo, dryCone, ripeT * 0.92);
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
  float maxPx = (kind < 0.5 || (kind > 1.5 && kind < 3.5)) ? 46.0 : 34.0;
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

out vec4 outColor;

void main() {
  if (vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind > 3.5) {
      if (ink < 0.32) discard;
      vec3 col = mix(vColor * 0.85, min(vColor * 1.15 + vec3(0.02), vec3(1.0)), smoothstep(0.32, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      vec3 bgCell = vColor * 0.42;
      vec3 fgCell = min(vColor * 1.22 + vec3(0.018), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.26, 0.70, ink));
      outColor = vec4(col, 1.0);
    }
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

export class SilverBirchBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: BirchBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedBirchBotany;

  private orbitYaw = 0.08;
  private orbitPitch = 0.05;
  private orbitDist = 9.2;
  private orbitTarget: [number, number, number] = [0.0, -0.1, 0.1];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: BirchBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: BirchBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Silver Birch Botany Lab');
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

    this.specimen = generateSilverBirchBotany(20261206);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = BIRCH_ASCII_STRIDE * 4;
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

  public setView(view: BirchSpecimenView): void {
    this.state.view = view;
    if (view === 'all') {
      this.orbitTarget = [0.0, -0.15, 0.15];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.04;
      this.orbitDist = 9.4;
    } else if (view === 'bark') {
      this.orbitTarget = [-3.35, 0.0, 0.05];
      this.orbitYaw = 0.24;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.6;
    } else if (view === 'twig') {
      this.orbitTarget = [-0.08, 0.28, 0.08];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.2;
    } else if (view === 'male') {
      this.orbitTarget = [3.30, 0.65, 0.06];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.02;
      this.orbitDist = 3.1;
    } else if (view === 'cone') {
      this.orbitTarget = [3.22, -1.12, 0.20];
      this.orbitYaw = 0.16;
      this.orbitPitch = 0.04;
      this.orbitDist = 2.6;
    } else {
      this.orbitTarget = [-0.05, -2.18, 0.55];
      this.orbitYaw = 0.04;
      this.orbitPitch = 0.04;
      this.orbitDist = 2.4;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: BirchSeasonPreset): void {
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
