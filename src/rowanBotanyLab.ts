// PIXELASCIILL Asset Workshop — Botanical Specimen Study #4.1: Rowan / Mountain Ash (Sorbus aucuparia)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Sorbus aucuparia Botanical Specimens for visual approval before building the full tree:
//       1. Smooth Silvery-Grey / Warm-Brown Rowan Bark Log (closed pale-cream end-grain caps) with
//          prominent short horizontal corky lenticel dashes, cinnamon-brown mottling & pale lichen patches.
//       2. Feathery 13-Leaflet Odd-Pinnate Compound Leaf: arching green-reddish rachis with 6 opposite
//          pairs + 1 terminal sharply-serrated oblong-lanceolate leaflet (Spring lime -> Summer woodland
//          green -> Autumn fiery scarlet-orange -> Winter russet).
//       3. Slender Grey-Brown Winter Twig with Sorbus aucuparia's iconic plump dark purplish-black
//          pointed winter buds frosted in silvery-white silky woolly hairs.
//       4. Broad Flat-Topped Creamy-White Flower Corymb: continuous branching green pedicels supporting
//          26 distinct 5-petaled creamy-white blossoms with golden stamen centers + enlarged macro flower.
//       5. Hanging Corymb of 22 Glossy Scarlet-Red Rowan Berries (pomes with tiny dark calyx dimples)
//          on continuous branching stalks + enlarged macro halved berry cross-section showing seeds.

export type RowanSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'flowers' | 'berries';
export type RowanSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface RowanBotanyState {
  view: RowanSpecimenView;
  season: RowanSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/seed, 1=leaflet, 2=flower corymb, 3=rowan berry),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ROWAN_ASCII_STRIDE = 15;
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

export interface GeneratedRowanBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateRowanBotany(seed = 20261206): GeneratedRowanBotany {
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
  // Helper: Solid Continuous Stem / Pedicel Segment (zero floating dots!)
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
    const steps = Math.max(4, Math.ceil(len / 0.013));
    const [fx, fy, fz] = [dx / len, dy / len, dz / len];
    const { u, v } = tangentFrame(fx, fy, fz);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ax + dx * t, cy = ay + dy * t, cz = az + dz * t;
      const flex = mix(flexStart, flexEnd, t);
      if (radius < 0.016) {
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.020, radius * 2.1), flex, pSeed, 0.72);
      } else {
        for (let j = 0; j < 5; j++) {
          const ang = (j / 5) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.024, radius * 1.45), flex, pSeed, 0.72);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Slender Grey-Brown / Purplish Rowan Twig (satin backing, closed end-cap!)
  // ===========================================================================
  const emitRowanTwig = (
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
      const steps = Math.max(6, Math.ceil(len / 0.017));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.016));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const isLent = rng() < 0.055;
          const n = 0.92 + rng() * 0.16;
          // Purplish-grey-brown young Rowan shoot with pale horizontal lenticel flecks (8842, 8846.jpg!)
          const tr = isLent ? 0.72 : 0.42 * n;
          const tg = isLent ? 0.68 : 0.34 * n;
          const tb = isLent ? 0.58 : 0.30 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.024, rad * 1.18), flex, 0.5, 0.78);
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
            0, dirY, 0, shade * 0.98, shade * 0.90, shade * 0.74, 0, 0, 0.026, flex, 0.5, 0.78);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Draw a Sharply-Serrated Oblong-Lanceolate Rowan Leaflet (Sorbus aucuparia)
  //   - Narrower, parallel-sided oblong-lanceolate shape (distinct from Ash!)
  //   - Bold, crisp forward-pointing saw teeth along upper 80% of margin + pale pinnate veins
  // ===========================================================================
  const emitRowanLeaflet = (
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

    // Nearly sessile leaflet attachment
    const bx = ox + fx * 0.025;
    const by = oy + fy * 0.025;
    const bz = oz + fz * 0.025;

    // Oblong-lanceolate Rowan leaflet with pronounced sharp saw-tooth serrations!
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      const env = Math.pow(Math.sin(Math.pow(t, 0.86) * Math.PI), 0.78);
      let ser = 1.0;
      if (t > 0.18 && t < 0.96) {
        const ph = (t - 0.18) * 11.5;
        const saw = 1.0 - (ph - Math.floor(ph));
        const mask = Math.sin(clamp((t - 0.18) / 0.78, 0, 1) * Math.PI);
        ser = 0.80 + mask * 0.28 * Math.pow(saw, 0.72);
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.017;
    const nAlong = Math.max(22, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.048 - t * t * length * 0.030;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);
        const jScale = absS > 0.85 ? 0.002 : 0.004;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;
        const cupY = absS * hw * 0.12 * Math.sin(t * Math.PI);

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.22 + fx * (t - 0.45) * 0.20,
          uy - ry * sFrac * 0.22 + fy * (t - 0.45) * 0.20,
          uz - rz * sFrac * 0.22 + fz * (t - 0.45) * 0.20
        );

        const isMidrib = Math.abs(lat) < 0.012 && t < 0.93;
        const veinCoord = (t - 0.08) * 10.5 - absS * 1.35;
        const veinDist = Math.abs(veinCoord - Math.round(veinCoord));
        const isLatVein = (t > 0.12 && t < 0.88 && absS > 0.08 && absS < 0.88 && veinDist < 0.105);
        const isEdge = absS > 0.86;

        // Fresh matte woodland Rowan green (slightly cooler sage-emerald than Ash/Beech!)
        const shade = 0.68 + 0.34 * t + (rng() - 0.5) * 0.08;
        let lr = 0.105 * shade;
        let lg = 0.385 * shade;
        let lb = 0.082 * shade;

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.72;
          lr = mix(lr, 0.48, vb * 0.75);
          lg = mix(lg, 0.66, vb * 0.75);
          lb = mix(lb, 0.24, vb * 0.75);
        } else if (isEdge) {
          lr *= 0.84; lg *= 0.90; lb *= 0.84;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.026 : (isEdge ? 0.023 : 0.030);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Draw Sorbus aucuparia's ICONIC Silvery-Woolly Dark Purplish-Black Winter Bud!
  //   (matching 8846.jpg #5 left — plump pointed dark purple-black scales frosted in white down!)
  // ===========================================================================
  const emitWoollyRowanBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(14, Math.ceil(length / 0.014));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Plump conical-ovoid silhouette curving gently at the pointed tip
      const env = t < 0.32 ? Math.pow(t / 0.32, 0.48) : Math.pow(Math.max(0.01, 1.0 - (t - 0.32) / 0.68), 0.92);
      const rad = maxRad * env;
      const around = Math.max(7, Math.ceil((2 * Math.PI * rad) / 0.014));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        const px = ox + fx * (t * length) + nx * rad;
        const py = oy + fy * (t * length) + ny * rad;
        const pz = oz + fz * (t * length) + nz * rad;

        // Dark purplish-black bud core + frosty silvery-white silky woolly hairs on scale margins & apex!
        const woolMask = (t > 0.48 && (i + j) % 2 === 0) || (Math.sin(t * 20.0 + ang * 2.0) > 0.45);
        if (woolMask) {
          const wR = rad + 0.012;
          pushPt(ox + fx * (t * length) + nx * wR, oy + fy * (t * length) + ny * wR, oz + fz * (t * length) + nz * wR,
            nx, ny, nz, 0.78, 0.79, 0.80, 0, 8, 0.024, flex, 0.5, 0.82);
        } else {
          pushPt(px, py, pz, nx, ny, nz, 0.14, 0.10, 0.13, 0, 0, 0.026, flex, 0.5, 0.65);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Draw a 5-Petaled Creamy-White Rowan Blossom with Golden-Yellow Stamen Ring!
  //   (matching 8841.jpg #1/#2, 8843.jpg #3, 8845.jpg, 8846.jpg!)
  // ===========================================================================
  const emitRowanBlossom = (
    cx: number, cy: number, cz: number,
    normalDir: [number, number, number],
    radius: number,
    flex: number,
    isMacro = false
  ) => {
    const [ux, uy, uz] = normalize3(normalDir[0], normalDir[1], normalDir[2]);
    const { u: rx, v: bx } = tangentFrame(ux, uy, uz);

    // 5 Rounded Creamy-White Petals arranged at 72° intervals
    const ptsPerPetal = isMacro ? 14 : 5;
    for (let p = 0; p < 5; p++) {
      const pAng = (p / 5) * Math.PI * 2 + 0.25;
      const pc = Math.cos(pAng), ps = Math.sin(pAng);
      const pdx = rx[0] * pc + bx[0] * ps;
      const pdy = rx[1] * pc + bx[1] * ps;
      const pdz = rx[2] * pc + bx[2] * ps;
      const tdx = -rx[0] * ps + bx[0] * pc;
      const tdy = -rx[1] * ps + bx[1] * pc;
      const tdz = -rx[2] * ps + bx[2] * pc;

      for (let k = 0; k < ptsPerPetal; k++) {
        const ringT = isMacro ? (k % 4) / 3.0 : (k / Math.max(1, ptsPerPetal - 1));
        const latT = isMacro ? (Math.floor(k / 4) - 1.2) * 0.42 : (k % 2 === 0 ? 0.35 : -0.35) * Math.sin(ringT * Math.PI);
        const radDist = radius * (0.34 + 0.62 * ringT);
        const latDist = radius * 0.34 * latT;
        const cup = Math.sin(ringT * Math.PI * 0.8) * radius * 0.16;
        const px = cx + pdx * radDist + tdx * latDist + ux * cup;
        const py = cy + pdy * radDist + tdy * latDist + uy * cup;
        const pz = cz + pdz * radDist + tdz * latDist + uz * cup;
        pushPt(px, py, pz, ux, uy, uz, 0.96, 0.95, 0.87, 2, 0, isMacro ? 0.036 : 0.030, flex, 0.4, 0.82);
      }
    }

    // Greenish-yellow nectar disc center + radiating golden-yellow stamens!
    pushPt(cx + ux * 0.01, cy + uy * 0.01, cz + uz * 0.01, ux, uy, uz, 0.56, 0.66, 0.22, 2, 4, isMacro ? 0.040 : 0.028, flex, 0.4, 0.72);
    const nStamens = isMacro ? 14 : 6;
    for (let s = 0; s < nStamens; s++) {
      const a = (s / nStamens) * Math.PI * 2;
      const sr = radius * (isMacro ? 0.38 : 0.32);
      const sx = cx + (rx[0] * Math.cos(a) + bx[0] * Math.sin(a)) * sr + ux * (radius * 0.28);
      const sy = cy + (rx[1] * Math.cos(a) + bx[1] * Math.sin(a)) * sr + uy * (radius * 0.28);
      const sz = cz + (rx[2] * Math.cos(a) + bx[2] * Math.sin(a)) * sr + uz * (radius * 0.28);
      pushPt(sx, sy, sz, ux, uy, uz, 0.94, 0.84, 0.22, 2, 8, isMacro ? 0.026 : 0.022, flex, 0.4, 0.86);
    }
  };

  // ===========================================================================
  // Helper: Draw a Glossy 3D Scarlet-Red Rowan Berry (Pome) with Dark 5-Star Calyx Dimple!
  // ===========================================================================
  const emitRowanBerry = (
    cx: number, cy: number, cz: number,
    radius: number,
    flex: number,
    pSeed: number
  ) => {
    const nLat = 7;
    for (let i = 0; i <= nLat; i++) {
      const phi = (i / nLat) * Math.PI;
      const sinP = Math.sin(phi), cosP = Math.cos(phi);
      const around = Math.max(4, Math.round(sinP * 12));
      for (let j = 0; j < around; j++) {
        const theta = (j / around) * Math.PI * 2 + i * 0.4;
        const nx = sinP * Math.cos(theta);
        const ny = cosP;
        const nz = sinP * Math.sin(theta);
        const isCalyx = (i === nLat || (i === nLat - 1 && j % 2 === 0));
        // Glossy scarlet-vermilion berry skin with tiny dark brown calyx star at the bottom!
        const r = isCalyx ? 0.20 : 0.88;
        const g = isCalyx ? 0.12 : 0.16;
        const b = isCalyx ? 0.08 : 0.06;
        pushPt(cx + nx * radius, cy + ny * radius * 0.94, cz + nz * radius,
          nx, ny, nz, r, g, b, isCalyx ? 0 : 3, isCalyx ? 8 : 0, 0.032, flex, pSeed, isCalyx ? 0.45 : 0.84);
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Smooth Silvery-Grey / Warm-Brown Rowan Bark Log with Horizontal Lenticels!
  // Positioned at [-3.65, 0.0, 0.0] (matching 8849.jpg & 8850.jpg!)
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.034;
    const nY = Math.ceil(height / stepY);
    const around = 96;

    // 1A. Closed Creamy-Pale Rowan Wood End-Grain Caps
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.036);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 42.0 + Math.sin(ang * 3.0) * 0.4) * 0.5 + 0.5;
          const isHeart = rr < radius * 0.40;
          const shade = (isHeart ? 0.56 : 0.84) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 1.00, shade * 0.88, shade * 0.72,
            0, ringBand > 0.5 ? 4 : 3, 0.056, 0.0, 0.5, 0.76);
        }
      }
    }

    // Pre-generate irregular pale-white lichen patches & prominent horizontal lenticel dashes (8849 & 8850.jpg!)
    const lichens: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let l = 0; l < 30; l++) {
      lichens.push({
        y: by0 + 0.25 + rng() * (height - 0.50),
        ang: rng() * Math.PI * 2,
        radY: 0.11 + rng() * 0.22,
        radA: 0.20 + rng() * 0.36,
      });
    }
    const lenticels: { y: number; ang: number; halfA: number }[] = [];
    for (let l = 0; l < 115; l++) {
      lenticels.push({
        y: by0 + 0.12 + rng() * (height - 0.24),
        ang: rng() * Math.PI * 2,
        halfA: 0.07 + rng() * 0.14,
      });
    }

    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.018;
        const y = clamp(yBase + (rng() - 0.5) * 0.012, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        let isLenticel = false;
        for (let l = 0; l < lenticels.length; l++) {
          const lt = lenticels[l];
          if (Math.abs(y - lt.y) > 0.024) continue;
          let da = Math.abs(ang - lt.ang);
          if (da > Math.PI) da = Math.PI * 2 - da;
          if (da < lt.halfA) {
            isLenticel = true;
            break;
          }
        }

        let inLichen = false;
        if (!isLenticel) {
          for (let l = 0; l < lichens.length; l++) {
            const lc = lichens[l];
            const dy = (y - lc.y) / lc.radY;
            if (Math.abs(dy) > 1.1) continue;
            let da = Math.abs(ang - lc.ang);
            if (da > Math.PI) da = Math.PI * 2 - da;
            const dx = da / lc.radA;
            if (dx * dx + dy * dy < 0.85 + 0.25 * Math.sin(ang * 7.0 + y * 8.0)) {
              inLichen = true;
              break;
            }
          }
        }

        const n = 0.94 + rng() * 0.10;
        let r: number, g: number, b: number, glyphId: number;
        let localR = radius;
        let satinFlag = 0.80;

        if (isLenticel) {
          localR = radius * 1.006;
          r = 0.26 * n; g = 0.20 * n; b = 0.15 * n;
          glyphId = 10; // '~' prominent horizontal corky Rowan lenticel dash!
          satinFlag = 0.45;
        } else if (inLichen) {
          localR = radius * 1.004;
          r = 0.78 * n; g = 0.80 * n; b = 0.76 * n;
          glyphId = rng() < 0.5 ? 4 : 3;
          satinFlag = 0.86;
        } else {
          // Smooth satin silvery-grey mottled with warm cinnamon-brown under-bark (exact 8849 & 8850.jpg!)
          const warmPatch = clamp(Math.sin(y * 1.9 + ang * 2.5) * 0.5 + 0.5, 0, 1);
          const smoothBand = 0.96 + 0.04 * Math.sin(y * 7.0 + ang * 2.0);
          r = mix(0.54, 0.52, warmPatch) * smoothBand * n;
          g = mix(0.52, 0.42, warmPatch) * smoothBand * n;
          b = mix(0.49, 0.34, warmPatch) * smoothBand * n;
          glyphId = rng() < 0.5 ? 3 : 6;
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.068, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Feathery 13-Leaflet Odd-Pinnate Rowan Compound Leaf!
  // Positioned at center-left [-0.55, 0.25, 0.0] (matching 8841, 8842, 8846.jpg!)
  // ===========================================================================
  {
    const rachisPts: [number, number, number][] = [
      [-1.42, -1.48, -0.05],
      [-1.08, -0.75,  0.01],
      [-0.70,  0.00,  0.06],
      [-0.30,  0.75,  0.06],
      [ 0.12,  1.46,  0.02],
    ];
    for (let s = 0; s < rachisPts.length - 1; s++) {
      emitSolidStem(
        rachisPts[s][0], rachisPts[s][1], rachisPts[s][2],
        rachisPts[s + 1][0], rachisPts[s + 1][1], rachisPts[s + 1][2],
        0.014, 0.34, 0.48, 0.16, 1, 0.10 + s * 0.05, 0.15 + s * 0.05, 0.4
      );
    }

    // 6 Strictly Opposite Pairs of Sharply-Serrated Oblong-Lanceolate Leaflets + 1 Terminal Leaflet = 13 Leaflets!
    const pairs: { p: [number, number, number]; len: number }[] = [
      { p: [-1.18, -0.96, -0.01], len: 0.64 },
      { p: [-0.96, -0.50,  0.03], len: 0.78 },
      { p: [-0.74, -0.06,  0.06], len: 0.86 },
      { p: [-0.52,  0.38,  0.06], len: 0.86 },
      { p: [-0.30,  0.80,  0.05], len: 0.78 },
      { p: [-0.08,  1.18,  0.03], len: 0.64 },
    ];
    for (let pi = 0; pi < pairs.length; pi++) {
      const a = pairs[pi];
      emitRowanLeaflet(a.p[0], a.p[1], a.p[2], -0.84, 0.54, 0.06, [-0.10, 0.14, 0.98], a.len, 0.32, 0.22 + pi * 0.03, 0.16 + pi * 0.12);
      emitRowanLeaflet(a.p[0], a.p[1], a.p[2],  0.94, -0.30, 0.06, [ 0.10, 0.14, 0.98], a.len, 0.32, 0.22 + pi * 0.03, 0.20 + pi * 0.12);
    }
    // Terminal odd leaflet at rachis apex
    emitRowanLeaflet(0.12, 1.46, 0.02, 0.48, 0.88, 0.04, [0.04, 0.14, 0.99], 0.76, 0.33, 0.40, 0.82);
  }

  // ===========================================================================
  // SPECIMEN 3: Slender Grey-Brown Winter Twig with Silvery-Woolly Dark Purple-Black Buds!
  // Positioned at [1.55, 0.20, 0.10] (matching 8846.jpg #5 left!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [1.50, -1.72, 0.05],
      [1.54, -0.85, 0.08],
      [1.52,  0.05, 0.10],
      [1.58,  0.95, 0.08],
      [1.56,  1.80, 0.06],
    ];
    emitRowanTwig(twigPts, 0.060, 0.042, 0.02, 0.14, true, false);

    // Alternating appressed lateral woolly buds hugged close to the slender shoot
    emitWoollyRowanBud(1.54, -0.85, 0.08,  0.34, 0.94, 0.12, 0.32, 0.072, 0.06);
    emitWoollyRowanBud(1.52,  0.05, 0.10, -0.34, 0.94, 0.12, 0.34, 0.074, 0.09);
    emitWoollyRowanBud(1.58,  0.95, 0.08,  0.32, 0.94, 0.12, 0.34, 0.074, 0.12);
    // Large plump conical silvery-woolly terminal bud crowning the apex!
    emitWoollyRowanBud(1.56,  1.80, 0.06,  0.04, 1.00, 0.05, 0.46, 0.105, 0.14);
  }

  // ===========================================================================
  // SPECIMEN 4: Broad Flat-Topped Creamy-White Rowan Flower Corymb + Enlarged Macro Blossom!
  // Positioned at [3.55, 1.05, 0.12] (matching 8841, 8842, 8845, 8846.jpg!)
  // ===========================================================================
  {
    const fx = 3.45, fy = 0.60, fz = 0.12;
    // Short fruiting/flowering spur twig
    emitRowanTwig([[fx - 0.15, fy - 0.42, fz - 0.04], [fx, fy + 0.06, fz]], 0.048, 0.036, 0.04, 0.12, true, true);

    // 26 creamy-white 5-petaled blossoms arranged in a classic broad flat-topped/gently domed corymb!
    const nBlossoms = 26;
    for (let b = 0; b < nBlossoms; b++) {
      const ringF = Math.sqrt((b + 0.5) / nBlossoms);
      const ang = b * 2.39996;
      const spreadX = Math.cos(ang) * ringF * 0.72;
      const spreadZ = Math.sin(ang) * ringF * 0.54;
      const domeY = fy + 0.68 - ringF * ringF * 0.20 + (rng() - 0.5) * 0.05;

      const bx = fx + spreadX;
      const by = domeY;
      const bz = fz + spreadZ;

      // Continuous branching green corymb stalk from spur apex -> mid-fork -> blossom base!
      const midX = fx + spreadX * 0.48;
      const midY = fy + 0.34;
      const midZ = fz + spreadZ * 0.48;
      emitSolidStem(fx, fy + 0.05, fz, midX, midY, midZ, 0.011, 0.34, 0.52, 0.16, 2, 0.10, 0.22, 0.3);
      emitSolidStem(midX, midY, midZ, bx, by - 0.04, bz, 0.009, 0.38, 0.56, 0.18, 2, 0.22, 0.34, 0.3);

      const [nx, ny, nz] = normalize3(spreadX * 0.35, 0.85, spreadZ * 0.35 + 0.30);
      emitRowanBlossom(bx, by, bz, [nx, ny, nz], 0.135, 0.35, false);
    }

    // Enlarged Macro Single 5-Petaled Rowan Blossom facing forward right beside the corymb (8841.jpg #1!)
    emitRowanBlossom(4.56, 1.02, 0.24, [0.0, 0.14, 0.99], 0.34, 0.18, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Hanging Corymb of 22 Glossy Scarlet-Red Rowan Berries
  //             + Enlarged Macro Halved Berry Cross-Section Showing Seeds!
  // Positioned at [3.55, -1.20, 0.18] (matching 8841, 8845, 8846, 8848.jpg!)
  // ===========================================================================
  {
    const bx0 = 3.38, by0 = -0.62, bz0 = 0.18;
    emitRowanTwig([[bx0 - 0.42, by0 + 0.26, bz0 - 0.05], [bx0, by0, bz0]], 0.052, 0.038, 0.04, 0.12, true, true);

    // 22 glossy scarlet-red globose pomes hanging in a full, heavy pendulous corymb cluster!
    const nBerries = 22;
    for (let k = 0; k < nBerries; k++) {
      const ringF = Math.sqrt((k + 0.5) / nBerries);
      const ang = k * 2.39996;
      const sx = Math.cos(ang) * ringF * 0.52;
      const sz = Math.sin(ang) * ringF * 0.42;
      const sy = -0.58 - (1.0 - ringF * 0.45) * 0.24 + (rng() - 0.5) * 0.08;

      const px = bx0 + sx;
      const py = by0 + sy;
      const pz = bz0 + sz;

      // Continuous branching green-reddish fruiting pedicel stalk!
      const midX = bx0 + sx * 0.45;
      const midY = by0 - 0.24;
      const midZ = bz0 + sz * 0.45;
      emitSolidStem(bx0, by0, bz0, midX, midY, midZ, 0.012, 0.44, 0.46, 0.16, 0, 0.08, 0.22, 0.4);
      emitSolidStem(midX, midY, midZ, px, py + 0.11, pz, 0.010, 0.52, 0.36, 0.16, 0, 0.22, 0.34, 0.4);

      emitRowanBerry(px, py, pz, 0.118 + rng() * 0.016, 0.36, 0.15 + (k / nBerries) * 0.75);
    }

    // Enlarged Macro Halved Rowan Berry Cross-Section beside the bunch (matching 8841.jpg #6 & 8848.jpg!)
    const mx = 4.46, my = -1.26, mz = 0.26, mRad = 0.34;
    for (let ir = 0; ir <= 12; ir++) {
      const rf = ir / 12;
      const rr = rf * mRad;
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.022));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isSkin = rf > 0.86;
        // 3 small brown teardrop seed chambers radiating at 120° in the pale orange-peach core
        const star3 = Math.cos(a * 3.0);
        const isSeed = rf > 0.14 && rf < 0.48 && star3 > 0.82;
        let r: number, g: number, b: number, kind: number;
        if (isSkin) {
          r = 0.88; g = 0.16; b = 0.06; kind = 3;
        } else if (isSeed) {
          r = 0.42; g = 0.22; b = 0.08; kind = 0;
        } else {
          r = 0.94; g = 0.64; b = 0.36; kind = 0;
        }
        pushPt(mx + ca * rr, my + sa * rr, mz, 0.0, 0.1, 0.99, r, g, b, kind, isSeed ? 7 : 0, 0.034, 0.08, 0.5, 0.82);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ROWAN_ASCII_STRIDE,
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
    pos.x += gust * 0.024 * flex;
    pos.z += gust * 0.014 * flex;
  }

  // Authentic Sorbus aucuparia Seasonal Shifts:
  //   - Leaflets (kind=1): Spring fresh lime -> Summer matte woodland green ->
  //                        Autumn FIERY SCARLET-RED & ORANGE-GOLD -> Winter dry russet!
  //   - Rowan Berries (kind=3): Spring yellow-green -> Summer ripening orange-gold ->
  //                             Autumn brilliant glossy scarlet-vermilion -> Winter deep ruby!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.46, 0.68, uSeason);
    float winT = smoothstep(0.76, 0.90, uSeason);
    albedo = mix(albedo, vec3(0.30, 0.60, 0.12) * (0.84 + 0.28 * variant), springT * 0.55);
    vec3 rowanAutumn = mix(vec3(0.86, 0.28, 0.06), vec3(0.76, 0.10, 0.08), variant);
    albedo = mix(albedo, rowanAutumn * (0.82 + 0.30 * pSeed), autT * 0.94);
    albedo = mix(albedo, vec3(0.48, 0.24, 0.10), winT * 0.65);
  } else if (kind > 2.5 && kind < 3.5) {
    float greenT = 1.0 - smoothstep(0.16, 0.34, uSeason);
    float orangeT = smoothstep(0.24, 0.42, uSeason) * (1.0 - smoothstep(0.48, 0.64, uSeason));
    float winT = smoothstep(0.76, 0.92, uSeason);
    albedo = mix(albedo, vec3(0.56, 0.68, 0.16), greenT * 0.90);
    albedo = mix(albedo, vec3(0.92, 0.46, 0.08), orangeT * 0.65);
    albedo = mix(albedo, vec3(0.62, 0.08, 0.06), winT * 0.55);
  }

  vec3 N = normalize(aNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.38) / 1.38, 0.0, 1.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16;
  // Subtle glossy highlight on scarlet Rowan berries!
  float spec = (kind > 2.5 && kind < 3.5) ? pow(max(dot(reflect(-L, N), V), 0.0), 18.0) * 0.42 : 0.0;

  vec3 lit = albedo * (vec3(0.36, 0.39, 0.44) + vec3(1.18, 1.15, 1.08) * (ndl * 0.72 + wrapNdl * 0.34)) + albedo * rim + vec3(1.0, 0.95, 0.90) * spec;
  lit = lit / (lit + vec3(0.72));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.42, 0.90) : 0.48;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5 || kind > 2.5) ? 44.0 : 32.0;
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
    float bgMult = mix(0.46, 0.80, vSatin);
    float fgMult = mix(1.22, 1.12, vSatin);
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

export class RowanBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: RowanBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedRowanBotany;

  private orbitYaw = 0.06;
  private orbitPitch = 0.04;
  private orbitDist = 10.4;
  private orbitTarget: [number, number, number] = [0.25, 0.0, 0.10];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: RowanBotanyState = {
    view: 'all',
    season: 'autumn',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: RowanBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Rowan Botany Lab');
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

    this.specimen = generateRowanBotany(20261206);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = ROWAN_ASCII_STRIDE * 4;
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

  public setView(view: RowanSpecimenView): void {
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
      this.orbitTarget = [-0.62, 0.15, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.4;
    } else if (view === 'buds') {
      this.orbitTarget = [1.55, 0.25, 0.08];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.8;
    } else if (view === 'flowers') {
      this.orbitTarget = [3.85, 0.96, 0.16];
      this.orbitYaw = 0.10;
      this.orbitPitch = 0.18;
      this.orbitDist = 2.8;
    } else {
      this.orbitTarget = [3.78, -1.20, 0.20];
      this.orbitYaw = 0.10;
      this.orbitPitch = 0.08;
      this.orbitDist = 2.7;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: RowanSeasonPreset): void {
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
