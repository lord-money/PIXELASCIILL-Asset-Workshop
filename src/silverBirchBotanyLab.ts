// PIXELASCIILL Asset Workshop — Botanical Specimen Study #2: Silver Birch (Betula pendula)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), solid opaque ASCII cells at macro zoom.
//   - Complete Betula pendula Botanical Specimens for visual approval before building the full tree:
//       1. Chalky Silvery-White Bark Trunk Section with horizontal dark lenticels, rough dark fissures,
//          and 3D curling papery bark peels revealing warm golden-cinnamon inner bark.
//       2. Leafy Arching Warty Twig with doubly-serrated (biserrate) diamond-ovate acuminate leaves,
//          crisp parallel pinnate veins, pointed reddish-brown buds & slender petioles.
//       3. Pendulous Paired Male Catkins (checkered golden-yellow pollen florets & dark brown scales).
//       4. Female Catkin / Ripening Seed Cone (green in Spring/Summer -> warm papery brown in Autumn).
//       5. Enlarged Double-Winged Samara Seed (butterfly nutlet) & 3-Lobed Cinnamon Bract Scale.

export type BirchSpecimenView = 'all' | 'bark' | 'twig' | 'male' | 'cone' | 'seed';
export type BirchSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface BirchBotanyState {
  view: BirchSpecimenView;
  season: BirchSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=solid bark/twig/bud/scale, 1=leaf, 2=male catkin, 3=female cone, 4=samara wing),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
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
  //   - Diamond-ovate / triangular-rhombic contour (broad truncate-wedge base,
  //     widest at t=0.28, long sharp drawn-out acuminate apex tip!)
  //   - Doubly-serrated (biserrate) margins (major primary saw-teeth + fine sub-teeth)
  //   - Crisp parallel pinnate lateral veins + pale central midrib + slender petiole
  // ===========================================================================
  const emitBirchLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    rollRad: number,
    length: number,
    widthRatio: number,
    petioleLen: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const baseFrame = tangentFrame(fx, fy, fz);
    const cr = Math.cos(rollRad);
    const sr = Math.sin(rollRad);
    const rx = baseFrame.u[0] * cr + baseFrame.v[0] * sr;
    const ry = baseFrame.u[1] * cr + baseFrame.v[1] * sr;
    const rz = baseFrame.u[2] * cr + baseFrame.v[2] * sr;
    const ux = -baseFrame.u[0] * sr + baseFrame.v[0] * cr;
    const uy = -baseFrame.u[1] * sr + baseFrame.v[1] * cr;
    const uz = -baseFrame.u[2] * sr + baseFrame.v[2] * cr;

    // 1. Slender fresh green-brown petiole stalk
    const petSteps = Math.max(6, Math.ceil(petioleLen / 0.022));
    for (let i = 0; i <= petSteps; i++) {
      const t = i / petSteps;
      const droop = -Math.sin(t * Math.PI) * petioleLen * 0.08;
      const px = ox + fx * (t * petioleLen) + ux * droop;
      const py = oy + fy * (t * petioleLen) + uy * droop;
      const pz = oz + fz * (t * petioleLen) + uz * droop;
      pushPt(px, py, pz, ux, uy, uz, 0.24, 0.38, 0.12, 0, 7, 0.032, flex * 0.4, pSeed, 0.2);
    }

    const bx = ox + fx * petioleLen;
    const by = oy + fy * petioleLen;
    const bz = oz + fz * petioleLen;

    // Doubly-serrated rhombic-triangular Silver Birch half-width profile!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      // Broad wedge/truncate base rising quickly to max width at t=0.28, then tapering to long sharp acuminate tip!
      let env: number;
      if (t < 0.28) {
        env = Math.pow(t / 0.28, 0.62);
      } else {
        const u = (t - 0.28) / 0.72;
        // Concave-ish taper near apex produces the iconic long pointed acuminate Silver Birch tip!
        env = Math.pow(1.0 - u, 1.32);
      }
      // Doubly-serrated (biserrate) sawtooth margin (starts just above the smooth wedge base t > 0.14)
      let serrate = 1.0;
      if (t > 0.14 && t < 0.94) {
        const majorPhase = (t - 0.14) * 7.5; // ~6 major forward-pointing saw teeth per side
        const majorSaw = 1.0 - (majorPhase - Math.floor(majorPhase)); // sharp forward-pointing tooth!
        const minorPhase = (t - 0.14) * 22.5; // smaller secondary serrations between major teeth!
        const minorSaw = 1.0 - (minorPhase - Math.floor(minorPhase));
        const serAmt = Math.sin(clamp((t - 0.14) / 0.80, 0, 1) * Math.PI);
        serrate = 0.86 + serAmt * (0.19 * Math.pow(majorSaw, 0.85) + 0.065 * minorSaw);
      }
      return length * widthRatio * 0.5 * env * serrate;
    };

    // High-density 2D grid mapped onto gently arched & V-cupped 3D leaf surface
    const step = 0.022;
    const nAlong = Math.max(22, Math.ceil(length / step));
    const denseLeafGlyphs = [0, 1, 2, 3, 4, 5, 6]; // @ # W M % & H
    const edgeLeafGlyphs = [8, 9, 10, 14, 15];     // * + ~ v ^

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));

      // Graceful longitudinal arch + subtle tip droop
      const archY = Math.sin(t * Math.PI) * length * 0.075 - t * t * length * 0.055;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross); // -1..1
        const lat = sFrac * hw;
        const absS = Math.abs(sFrac);
        // Subtle V-cup along central midrib
        const cupY = absS * hw * 0.14 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.24 + fx * (t - 0.35) * 0.28,
          uy - ry * sFrac * 0.24 + fy * (t - 0.35) * 0.28,
          uz - rz * sFrac * 0.24 + fz * (t - 0.35) * 0.28
        );

        // Crisp pinnate venation: central pale midrib + 6 pairs of straight diagonal lateral veins!
        const isMidrib = Math.abs(lat) < 0.015 && t < 0.92;
        const veinCoord = (t - 0.08) * 7.5 - absS * 1.45;
        const veinDist = Math.abs(veinCoord - Math.round(veinCoord));
        const isLatVein = (t > 0.10 && t < 0.88 && absS > 0.06 && absS < 0.90 && veinDist < 0.095);
        const isEdge = absS > 0.86;

        // Luminous Silver Birch leaf palette (fresh bright emerald-lime to deep botanical green)
        const baseShade = 0.72 + 0.34 * t + (rng() - 0.5) * 0.10;
        let lr = 0.12 * baseShade;
        let lg = 0.44 * baseShade;
        let lb = 0.055 * baseShade;

        if (isMidrib || isLatVein) {
          const vBoost = isMidrib ? 1.0 : 0.72;
          lr = mix(lr, 0.44, vBoost * 0.75);
          lg = mix(lg, 0.68, vBoost * 0.75);
          lb = mix(lb, 0.16, vBoost * 0.75);
        } else if (isEdge) {
          lr *= 0.85; lg *= 0.90; lb *= 0.85;
        }

        const glyphId = isMidrib
          ? 7 // '|'
          : isEdge
            ? edgeLeafGlyphs[(ia + Math.abs(ic)) % edgeLeafGlyphs.length]
            : denseLeafGlyphs[Math.floor(rng() * denseLeafGlyphs.length)];

        const ptSize = isMidrib ? 0.032 : (isEdge ? 0.030 : 0.036);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Slender Warty Chestnut-Brown Silver Birch Twig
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
      const steps = Math.max(4, Math.ceil(len / 0.024));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(6, Math.ceil((2 * Math.PI * rad) / 0.022));

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + (k & 1) * (Math.PI / around);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          // Tiny pale resinous warts (verrucae) hallmark of Betula pendula twigs!
          const isWart = rng() < 0.055;
          const wR = isWart ? rad * 1.24 : rad;
          const px = cx + nx * wR;
          const py = cy + ny * wR;
          const pz = cz + nz * wR;

          const tr = isWart ? 0.62 : 0.24 * (0.88 + rng() * 0.24);
          const tg = isWart ? 0.56 : 0.125 * (0.88 + rng() * 0.24);
          const tb = isWart ? 0.44 : 0.082 * (0.88 + rng() * 0.24);
          const glyphId = isWart ? 8 : (k % 2 === 0 ? 1 : 7); // '*' wart, '#' / '|' woody twig
          pushPt(px, py, pz, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.030, rad * 1.5), flex, 0.5, 0.1);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Pendulous Cylindrical Male Birch Catkin (Checkered Gold & Dark-Brown Scales!)
  // ===========================================================================
  const emitMaleCatkin = (
    ox: number, oy: number, oz: number,
    length: number, radius: number,
    curveX: number, curveZ: number,
    flex: number, pSeed: number
  ) => {
    const steps = Math.max(24, Math.ceil(length / 0.022));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ox + Math.sin(t * Math.PI * 0.85) * curveX;
      const cy = oy - t * length;
      const cz = oz + Math.sin(t * Math.PI * 0.85) * curveZ;
      // Taper gently at base and rounded blunt tip
      const rEnv = Math.sin(Math.pow(clamp(t, 0.02, 0.99), 0.78) * Math.PI);
      const rad = radius * (0.45 + 0.65 * Math.pow(rEnv, 0.45));
      const around = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.022));

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.52; // helical spiral phyllotaxis of catkin scales!
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const px = cx + ca * rad;
        const py = cy;
        const pz = cz + sa * rad;

        // Signature checkered golden-yellow pollen florets vs dark brown bract scale tips (8716.jpg & 8717.jpg!)
        const checker = Math.sin(t * 42.0 + ang * 3.0) * Math.cos(t * 21.0 - ang * 2.0);
        const isDarkScale = checker > 0.28;
        let cr: number, cg: number, cb: number, glyphId: number;
        if (isDarkScale) {
          cr = 0.22; cg = 0.13; cb = 0.05;
          glyphId = 15; // '^' overlapping dark bract tip
        } else {
          const glow = 0.85 + rng() * 0.28;
          cr = 0.78 * glow; cg = 0.68 * glow; cb = 0.16 * glow;
          glyphId = rng() < 0.5 ? 0 : 8; // '@' / '*' golden pollen anthers
        }
        pushPt(px, py, pz, ca, -0.15, sa, cr, cg, cb, 2, glyphId, 0.036, flex * (0.35 + 0.65 * t), pSeed, isDarkScale ? 0.15 : 0.85);
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a Plump Cylindrical Female Fruiting Catkin / Seed Cone (Green -> Paper Brown!)
  // ===========================================================================
  const emitFemaleCone = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number, pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Short slender stalk
    for (let s = 0; s <= 6; s++) {
      const t = s / 6;
      pushPt(ox + fx * (t * 0.18), oy + fy * (t * 0.18), oz + fz * (t * 0.18),
        u[0], u[1], u[2], 0.26, 0.34, 0.12, 0, 7, 0.030, flex * 0.4, pSeed, 0.2);
    }

    const sx = ox + fx * 0.18, sy = oy + fy * 0.18, sz = oz + fz * 0.18;
    const steps = Math.max(22, Math.ceil(length / 0.024));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = sx + fx * (t * length);
      const cy = sy + fy * (t * length);
      const cz = sz + fz * (t * length);
      const rEnv = Math.sin(clamp(t, 0.01, 0.99) * Math.PI);
      const rad = radius * Math.pow(rEnv, 0.42);
      const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.024));

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.65;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Overlapping imbricated scale bumps
        const scaleBump = (Math.sin(t * 36.0 + ang * 4.0) * 0.5 + 0.5);
        const localR = rad * (0.90 + 0.20 * scaleBump);
        const px = cx + nx * localR;
        const py = cy + ny * localR;
        const pz = cz + nz * localR;

        // Fresh botanical green in Spring/Summer (shader shifts smoothly to warm tan-brown in Autumn!)
        const shade = 0.65 + 0.45 * scaleBump;
        const cr = 0.22 * shade;
        const cg = 0.48 * shade;
        const cb = 0.10 * shade;
        const glyphId = scaleBump > 0.62 ? 15 : (scaleBump > 0.32 ? 3 : 1); // '^', 'M', '#'
        pushPt(px, py, pz, nx, ny, nz, cr, cg, cb, 3, glyphId, 0.040, flex * (0.4 + 0.6 * t), pSeed, scaleBump);
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Chalky Silvery-White Silver Birch Bark Trunk Section + Golden Peeling Curls!
  // Positioned at [-3.6, 0.0, 0.0] (matching 8720.jpg left + right!)
  // ===========================================================================
  {
    const bx = -3.6, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.036;
    const nY = Math.ceil(height / stepY);
    const around = 96;

    // Pre-generate deterministic horizontal dark charcoal lenticel slits across the white bark!
    const lenticels: { y: number; ang: number; halfAng: number; halfH: number; dark: number }[] = [];
    for (let l = 0; l < 115; l++) {
      lenticels.push({
        y: by0 + 0.12 + rng() * (height - 0.24),
        ang: rng() * Math.PI * 2,
        halfAng: 0.08 + rng() * 0.24,
        halfH: 0.014 + rng() * 0.022,
        dark: 0.10 + rng() * 0.14,
      });
    }

    for (let iy = 0; iy <= nY; iy++) {
      const y = by0 + (iy / nY) * height;
      const yNorm = iy / nY;
      const stagger = (iy & 1) * (Math.PI / around);

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + stagger;
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Check horizontal dark lenticel slits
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

        // Rough dark charcoal-brown diamond fissures / knothole scars breaking through lower & side bark
        const scar1 = Math.hypot((y - (by0 + 1.55)) * 1.4, (ang - 0.55) * 0.9);
        const scar2 = Math.hypot((y - (by0 + 0.35)) * 1.1, (ang - 5.95) * 0.8);
        const scar3 = Math.hypot((y - (by0 + 2.85)) * 1.5, (ang - 2.40) * 0.9);
        const fissureNoise = Math.sin(ang * 14.0 + y * 5.0) * 0.12 + Math.cos(ang * 7.0 - y * 8.0) * 0.08;
        const isDarkFissure = (scar1 + fissureNoise < 0.38) || (scar2 + fissureNoise < 0.44) || (scar3 + fissureNoise < 0.34) || (yNorm < 0.14 && Math.sin(ang * 8.0) > 0.1);

        // Subtle horizontal papery band variation on chalky white bark
        const paperBand = 0.94 + Math.sin(y * 16.0 + Math.sin(ang * 3.0) * 1.2) * 0.05;
        let r: number, g: number, b: number, glyphId: number;
        let localR = radius;

        if (isDarkFissure) {
          const crag = 0.45 + 0.55 * (Math.sin(ang * 24.0 + y * 9.0) * 0.5 + 0.5);
          localR = radius * (0.95 + 0.06 * crag);
          r = 0.16 * crag; g = 0.125 * crag; b = 0.095 * crag;
          glyphId = crag < 0.65 ? 7 : 1; // '|' / '#' rough craggy dark diamond fissure
        } else if (lenticelHit > 0.3) {
          localR = radius * 0.992;
          r = 0.18; g = 0.145; b = 0.115;
          glyphId = 10; // '~' horizontal dark lenticel slit!
        } else {
          // Chalky papery silvery-white outer bark with warm cream highlights
          const n = 0.94 + rng() * 0.10;
          r = 0.88 * paperBand * n;
          g = 0.85 * paperBand * n;
          b = 0.80 * paperBand * n;
          glyphId = rng() < 0.45 ? 3 : (rng() < 0.7 ? 6 : 0); // 'M', 'H', '@' dense papery bark
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.068, 0.0, 0.5, 0.0);
      }
    }

    // 3D Curling Papery Bark Peels on the right side revealing WARM GOLDEN-CINNAMON INNER BARK (8720.jpg right!)
    const peels = [
      { y0: by0 + 3.05, h: 0.55, startAng: 0.25, curlDir: 1, turns: 1.15 },
      { y0: by0 + 2.00, h: 0.68, startAng: -0.10, curlDir: 1, turns: 1.35 },
      { y0: by0 + 0.85, h: 0.62, startAng: 0.35, curlDir: -1, turns: 1.25 },
    ];
    for (const peel of peels) {
      const uSteps = 44;
      const vSteps = 18;
      for (let iv = 0; iv <= vSteps; iv++) {
        const vf = iv / vSteps;
        const py = peel.y0 + (vf - 0.5) * peel.h;
        for (let iu = 0; iu <= uSteps; iu++) {
          const uf = iu / uSteps; // 0 = attached to trunk, 1 = curled outward spiral tip!
          // Archimedean spiral curl peeling away from the trunk surface
          const spiralAng = uf * Math.PI * 2 * peel.turns;
          const curlR = 0.24 * (1.0 - uf * 0.55);
          const baseAng = peel.startAng + peel.curlDir * 0.12;
          const anchorX = bx + Math.cos(baseAng) * (radius + 0.02);
          const anchorZ = Math.sin(baseAng) * (radius + 0.02);

          // Curl outward along +X and spiral tightly
          const px = anchorX + uf * 0.48 + Math.sin(spiralAng) * curlR;
          const pz = anchorZ + (1.0 - Math.cos(spiralAng)) * curlR * peel.curlDir + vf * 0.08;
          const [nx, ny, nz] = normalize3(Math.cos(spiralAng), 0.15, Math.sin(spiralAng) * peel.curlDir);

          // Inner side of peel = warm golden-cinnamon / amber-orange with horizontal brown lenticels!
          const hasDash = (Math.sin(py * 32.0 + uf * 6.0) > 0.78 && Math.cos(uf * 26.0) > 0.2);
          let r: number, g: number, b: number, glyphId: number;
          if (hasDash) {
            r = 0.26; g = 0.14; b = 0.06;
            glyphId = 10; // '~' lenticel dash on curling cinnamon bark
          } else {
            const warm = 0.88 + rng() * 0.20;
            r = mix(0.84, 0.76, uf) * warm;
            g = mix(0.62, 0.46, uf) * warm;
            b = mix(0.32, 0.18, uf) * warm;
            glyphId = rng() < 0.5 ? 4 : 3; // '%' / 'M'
          }
          pushPt(px, py, pz, nx, ny, nz, r, g, b, 0, glyphId, 0.052, 0.04 * uf, 0.5, 0.5);
        }
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Arching Silver Birch Twig with Doubly-Serrated Leaves + Catkins!
  // Positioned at center [0.0, 0.25, 0.0] (matching 8716.jpg & 8720.jpg center!)
  // ===========================================================================
  {
    const mainTwig: [number, number, number][] = [
      [-0.85,  1.65, -0.10],
      [-0.30,  1.15,  0.05],
      [ 0.15,  0.55,  0.12],
      [ 0.48, -0.10,  0.08],
      [ 0.62, -0.80, -0.04],
    ];
    emitWartyTwig(mainTwig, 0.055, 0.028, 0.05, 0.35);

    // Side leafy shootlet branching upper-left
    const sideTwig: [number, number, number][] = [
      [-0.30, 1.15, 0.05],
      [-0.78, 0.65, 0.18],
      [-1.12, 0.05, 0.22],
    ];
    emitWartyTwig(sideTwig, 0.036, 0.020, 0.12, 0.38);

    // 7 iconic doubly-serrated diamond-ovate acuminate Silver Birch leaves along the twigs!
    emitBirchLeaf(-0.55, 1.40, -0.02, -0.82,  0.48,  0.22,  0.18, 0.88, 0.72, 0.22, 0.30, 0.20);
    emitBirchLeaf(-0.18, 1.02,  0.07,  0.86,  0.42,  0.25, -0.16, 0.96, 0.74, 0.24, 0.34, 0.35);
    emitBirchLeaf( 0.15, 0.55,  0.12,  0.88, -0.22,  0.34, -0.24, 0.92, 0.72, 0.22, 0.40, 0.48);
    emitBirchLeaf( 0.48,-0.10,  0.08, -0.78, -0.45,  0.38,  0.28, 0.84, 0.70, 0.20, 0.45, 0.62);
    emitBirchLeaf(-0.78, 0.65,  0.18, -0.88,  0.20,  0.35,  0.22, 0.82, 0.72, 0.20, 0.38, 0.28);
    emitBirchLeaf(-1.02, 0.22,  0.21, -0.42, -0.85,  0.24,  0.12, 0.78, 0.68, 0.18, 0.46, 0.70);
    emitBirchLeaf( 0.25, 0.35,  0.10, -0.25,  0.88,  0.32,  0.10, 0.72, 0.70, 0.18, 0.32, 0.42);

    // Paired drooping golden-and-brown Male Catkins hanging from the main twig tip!
    emitMaleCatkin(0.62, -0.80, -0.04, 1.25, 0.085, -0.08,  0.05, 0.65, 0.30);
    emitMaleCatkin(0.66, -0.82,  0.06, 1.08, 0.080,  0.10,  0.06, 0.68, 0.55);

    // Young slender green Female Catkin rising cleanly from the upper axil (matching 8716.jpg & 8721.jpg)
    emitFemaleCone(-0.16, 1.04, 0.08, 0.35, 0.88, 0.24, 0.48, 0.085, 0.32, 0.40);
  }

  // ===========================================================================
  // SPECIMEN 3: Macro Paired Pendulous Male Catkins Study
  // Positioned at [3.2, 1.25, 0.15] (matching 8716.jpg bottom-right & 8720.jpg)
  // ===========================================================================
  {
    const twig: [number, number, number][] = [
      [2.65, 1.85, -0.08],
      [3.15, 1.55,  0.05],
      [3.42, 1.38,  0.10],
    ];
    emitWartyTwig(twig, 0.055, 0.036, 0.08, 0.20);
    // 3 rich macro male catkins showing exact checkered golden-yellow & dark-brown bract pattern!
    emitMaleCatkin(3.18, 1.52,  0.05, 1.65, 0.125, -0.14,  0.06, 0.55, 0.22);
    emitMaleCatkin(3.38, 1.40,  0.12, 1.85, 0.130,  0.04,  0.08, 0.60, 0.48);
    emitMaleCatkin(3.48, 1.36, -0.04, 1.50, 0.120,  0.16, -0.05, 0.58, 0.72);
  }

  // ===========================================================================
  // SPECIMEN 4: Macro Mature Female Fruiting Catkin / Seed Cone
  // Positioned at [3.25, -1.35, 0.20] (matching 8716.jpg top, 8717.jpg, 8720.jpg bottom-center)
  // ===========================================================================
  {
    emitWartyTwig([[3.25, -2.05, 0.18], [3.25, -1.55, 0.20]], 0.045, 0.032, 0.04, 0.10);
    // Small flanking bract leaflet on cone stalk (like 8720.jpg bottom-center!)
    emitBirchLeaf(3.22, -1.78, 0.20, -0.82, 0.52, 0.20, 0.15, 0.44, 0.66, 0.08, 0.22, 0.35);
    // Plump erect/slightly tilted fruiting seed conelet
    emitFemaleCone(3.25, -1.55, 0.20, 0.08, 0.98, 0.10, 1.05, 0.26, 0.20, 0.50);
  }

  // ===========================================================================
  // SPECIMEN 5: Enlarged Double-Winged Samara Seed + 3-Lobed Bract Scale
  // Positioned at [-0.15, -2.15, 0.55] (matching 8716.jpg #7 & #8, 8717.jpg #6 & #7)
  // ===========================================================================
  {
    // 5A. Double-Winged Butterfly Samara Seed at [-0.65, -2.15, 0.55]
    const sx = -0.65, sy = -2.15, sz = 0.55;
    const step = 0.022;
    for (let dy = -0.34; dy <= 0.34; dy += step) {
      for (let dx = -0.52; dx <= 0.52; dx += step) {
        // Central oval golden-brown nutlet
        const nutD = (dx / 0.115) * (dx / 0.115) + (dy / 0.24) * (dy / 0.24);
        // Two broad rounded translucent papery wings (left & right lobes forming heart/butterfly disc!)
        const wL = ((dx + 0.24) / 0.26) * ((dx + 0.24) / 0.26) + ((dy - 0.02) / 0.29) * ((dy - 0.02) / 0.29);
        const wR = ((dx - 0.24) / 0.26) * ((dx - 0.24) / 0.26) + ((dy - 0.02) / 0.29) * ((dy - 0.02) / 0.29);
        // Apical notch between the two wings
        const notch = Math.abs(dx) < 0.06 && dy > 0.16;

        if (nutD <= 1.0) {
          const zBulge = Math.sqrt(Math.max(0, 1.0 - nutD)) * 0.065;
          for (const sgn of [-1, 1]) {
            pushPt(sx + dx, sy + dy, sz + sgn * zBulge, dx * 2.0, dy, sgn, 0.48, 0.29, 0.10, 0, 0, 0.036, 0.05, 0.5, 0.8);
          }
        } else if ((wL <= 1.0 || wR <= 1.0) && !notch) {
          const wingCurl = (dx * dx) * 0.14;
          const r = 0.80 + (rng() - 0.5) * 0.08;
          const g = 0.84 + (rng() - 0.5) * 0.08;
          const b = 0.54 + (rng() - 0.5) * 0.08;
          const glyph = rng() < 0.5 ? 10 : 4; // '~' / '%' translucent papery wing
          pushPt(sx + dx, sy + dy, sz + wingCurl, 0, 0.1, 1.0, r, g, b, 4, glyph, 0.034, 0.08, 0.5, 0.4);
        }
      }
    }

    // 5B. Iconic 3-Lobed Bird-in-Flight Fruiting Bract Scale at [0.55, -2.15, 0.55]
    const bx = 0.55, by = -2.15, bz = 0.55;
    for (let dy = -0.38; dy <= 0.34; dy += step) {
      for (let dx = -0.44; dx <= 0.44; dx += step) {
        // Tapered woody base stem (dy < 0)
        const inStem = (dy >= -0.36 && dy <= 0.08) && Math.abs(dx) <= mix(0.035, 0.13, (dy + 0.36) / 0.44);
        // Pointed central upright lobe
        const inCenter = (dy >= 0.0 && dy <= 0.32) && Math.abs(dx) <= 0.10 * (1.0 - dy / 0.34);
        // Two broader outward-sweeping lateral wing lobes (bird-in-flight shape of Betula pendula!)
        const wingY = -0.02 - Math.abs(dx) * 0.25;
        const inWing = (Math.abs(dx) >= 0.08 && Math.abs(dx) <= 0.42) && Math.abs(dy - wingY) <= 0.125 * Math.sin(((Math.abs(dx) - 0.08) / 0.34) * Math.PI);

        if (inStem || inCenter || inWing) {
          const ridge = 1.0 - Math.min(1.0, Math.abs(dx) * 1.4);
          const r = mix(0.46, 0.68, ridge) * (0.90 + rng() * 0.18);
          const g = mix(0.24, 0.40, ridge) * (0.90 + rng() * 0.18);
          const b = mix(0.08, 0.14, ridge) * (0.90 + rng() * 0.18);
          const glyph = inCenter ? 15 : (inStem ? 7 : 3); // '^' / '|' / 'M'
          pushPt(bx + dx, by + dy, bz + ridge * 0.035, 0, 0.15, 1.0, r, g, b, 0, glyph, 0.036, 0.04, 0.5, 0.6);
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
  // Clean dark-first botanical studio backdrop (#05060B -> subtle slate center vignette)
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
layout(location = 3) in vec4 aAttr; // x=kind, y=glyphId, z=size, w=flex
layout(location = 4) in vec2 aLife; // x=phenoSeed, y=variant

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason; // 0.14 Spring, 0.38 Summer, 0.66 Autumn, 0.92 Winter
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

  // Gentle living breeze sway on hanging catkins & leaves
  if (flex > 0.001) {
    float ph = pos.x * 1.4 + pos.y * 1.1 + pos.z * 0.9;
    float gust = sin(uTime * 1.9 + ph) * 0.65 + sin(uTime * 3.4 - ph * 1.6) * 0.35;
    pos.x += gust * 0.032 * flex;
    pos.z += gust * 0.018 * flex;
  }

  // Seasonal color evolution on Silver Birch botanical organs:
  //   - Leaves (kind=1): Spring fresh bright chartreuse-lime -> Summer emerald -> Autumn luminous GOLDEN-YELLOW!
  //   - Female Cone (kind=3): Spring/Summer fresh botanical green -> Autumn papery tan-brown!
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

// 100% Pure 3D ASCII Fragment Shader — Solid Opaque Macro Cells (zero see-through holes on bark/catkins/leaves!)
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
      // Translucent papery samara seed wings: delicate ASCII cutouts
      if (ink < 0.32) discard;
      vec3 col = mix(vColor * 0.85, min(vColor * 1.15 + vec3(0.02), vec3(1.0)), smoothstep(0.32, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      // Solid botanical specimens (white bark, curling cinnamon peels, birch leaves, catkins, cones, scales):
      // Opaque dark-recessed cell backing + crisp bright ASCII strokes -> zero see-through holes at macro zoom!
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
      this.orbitTarget = [-3.40, 0.0, 0.05];
      this.orbitYaw = 0.24;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.6;
    } else if (view === 'twig') {
      this.orbitTarget = [-0.08, 0.28, 0.08];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.2;
    } else if (view === 'male') {
      this.orbitTarget = [3.26, 0.65, 0.06];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.02;
      this.orbitDist = 2.9;
    } else if (view === 'cone') {
      this.orbitTarget = [3.22, -1.05, 0.20];
      this.orbitYaw = 0.18;
      this.orbitPitch = 0.04;
      this.orbitDist = 2.5;
    } else {
      this.orbitTarget = [-0.05, -2.15, 0.55];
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

    // 1. Clean Dark Botanical Studio Backdrop
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.bgProg);
    gl.bindVertexArray(this.bgVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. 100% Pure 3D ASCII Silver Birch Botanical Specimens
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
