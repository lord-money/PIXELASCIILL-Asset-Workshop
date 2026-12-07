// PIXELASCIILL Asset Workshop — Botanical Specimen Study #6: Black Alder (Alnus glutinosa)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Alnus glutinosa Botanical Specimens for visual approval before building the full tree:
//       1. Dark Charcoal-Brown Cracked & Fissured Black Alder Bark Log with blocky-plated dark bark,
//          sheltered lower moss pads, pale lichen flecks, full axial micro-jitter (zero scanlines),
//          and closed warm orange-salmon / peachy-ochre freshly cut alder wood end-grain caps!
//       2. Leafy Lenticelled Alder Twig bearing 6 alternating broadly obovate (reverse-egg-shaped)
//          glossy dark green leaves with the iconic notched/emarginate apex, double-toothed wavy
//          margin, wedge-shaped base & deeply impressed parallel pinnate veins.
//       3. Winter Alder Shoot showcasing Alnus glutinosa's unmistakable STALKED club-shaped
//          purplish-brown winter buds (with dusty violet bloom), plus overwintering tight purplish
//          male catkin rods & tiny erect ruby-red female bud-catkins.
//       4. Flowering Spring Catkin Shoot with 4 long, pendulous, cylindrical yellow-green male catkins
//          flecked with reddish-brown bract scales, tiny upright ruby-red female catkins above them,
//          plus a densely sculpted enlarged macro male catkin!
//       5. Fruiting Alder Cone Cluster: branched woody stalk carrying 4 ovoid pinecone-like woody
//          strobiles ("alder cones" — green in Summer -> dark charcoal-brown woody open scales in
//          Autumn/Winter) plus an enlarged macro open woody alder cone & reddish-brown winged nutlet!

export type AlderSpecimenView = 'all' | 'bark' | 'leaf' | 'buds' | 'catkins' | 'cones';
export type AlderSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface AlderBotanyState {
  view: AlderSpecimenView;
  season: AlderSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/nutlet, 1=alder leaf, 2=spring catkin, 3=alder cone),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ALDER_ASCII_STRIDE = 15;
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

export interface GeneratedAlderBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateBlackAlderBotany(seed = 20261207): GeneratedAlderBotany {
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
  // Helper: Solid Continuous Stem / Petiole / Cone Stalk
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
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.019, radius * 2.1), flex, pSeed, 0.78);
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
  // Helper: Dark Purplish-Brown Lenticelled Alder Twig (closed warm-salmon end-cap!)
  // ===========================================================================
  const emitAlderTwig = (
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

          // Distinct pale orange-tan lenticel speckles along olive-purple-brown alder twigs!
          const isLent = rng() < 0.055;
          const n = 0.90 + rng() * 0.16;
          const tr = isLent ? 0.74 : 0.30 * n;
          const tg = isLent ? 0.58 : 0.24 * n;
          const tb = isLent ? 0.36 : 0.18 * n;
          const glyphId = isLent ? 10 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.022, rad * 1.22), flex, 0.5, 0.78);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.88 : 0.76;
          // Characteristic warm orange-peach freshly cut Black Alder wood (8938.jpg!)
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 1.02, shade * 0.66, shade * 0.44, 0, 0, 0.025, flex, 0.5, 0.80);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Broadly Obovate (Reverse-Egg-Shaped) Notched-Apex Black Alder Leaf!
  //   (matching 8931, 8932, 8933, 8934, 8935, 8936, 8937.jpg:
  //    cuneate wedge base -> widest in upper third -> unmistakable notched/emarginate tip ->
  //    doubly crenate-serrate wavy margin -> deeply impressed parallel straight pinnate veins!)
  // ===========================================================================
  const emitAlderLeaf = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    faceDir: [number, number, number],
    length: number,
    widthRatio: number,
    petioleLen: number,
    flex: number,
    pSeed: number,
    showLightBack = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const [rx, ry, rz] = normalize3(...cross3(faceDir[0], faceDir[1], faceDir[2], fx, fy, fz));
    const [ux, uy, uz] = normalize3(...cross3(fx, fy, fz, rx, ry, rz));

    const bx = ox + fx * petioleLen;
    const by = oy + fy * petioleLen;
    const bz = oz + fz * petioleLen;
    emitSolidStem(ox, oy, oz, bx, by, bz, 0.011, 0.34, 0.46, 0.16, 1, flex * 0.4, flex * 0.6, pSeed);

    // Obovate reverse-egg silhouette: narrow wedge base -> broad rounded upper shoulder (peak ~ t=0.66)
    const halfWidthAt = (t: number): number => {
      if (t <= 0 || t >= 1) return 0;
      const env = Math.pow(t, 0.65) * Math.pow(Math.max(0, 1.0 - t), 0.34) * 1.92;
      let ser = 1.0;
      if (t > 0.22 && t < 0.96) {
        const ph = (t - 0.22) * 11.0;
        const tooth = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
        const mask = Math.sin(clamp((t - 0.22) / 0.74, 0, 1) * Math.PI);
        ser = 0.90 + mask * 0.13 * tooth;
      }
      return length * widthRatio * 0.5 * env * ser;
    };

    const step = 0.018;
    const nAlong = Math.max(26, Math.ceil(length / step));
    const denseGlyphs = [0, 1, 2, 3, 4, 5, 6];
    const edgeGlyphs = [8, 9, 10, 14, 15];

    for (let ia = 0; ia <= nAlong; ia++) {
      const t = ia / nAlong;
      const hw = halfWidthAt(t);
      if (hw < 0.004) continue;
      const nAcross = Math.max(1, Math.ceil(hw / step));
      const archY = Math.sin(t * Math.PI) * length * 0.058 - t * t * length * 0.038;

      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sFrac = ic / Math.max(1, nAcross);
        const absS = Math.abs(sFrac);

        // Signature Alnus glutinosa EMARGINATE / NOTCHED APEX at the top center (t > 0.88 & absS < 0.34)!
        const notchDepth = 0.105 * Math.exp(-Math.pow(absS / 0.24, 2.0));
        if (t > 1.0 - notchDepth) continue;

        const jScale = absS > 0.86 ? 0.002 : 0.004;
        const lat = sFrac * hw + (rng() - 0.5) * jScale;

        // 7-8 deeply impressed straight parallel pinnate veins sweeping out to the marginal teeth!
        const veinCoord = (t - 0.06) * 7.2 - absS * 1.95;
        const veinFrac = veinCoord - Math.round(veinCoord);
        const isMidrib = Math.abs(lat) < 0.013 && t < 0.89;
        const isLatVein = (t > 0.08 && t < 0.90 && absS > 0.05 && absS < 0.94 && Math.abs(veinFrac) < 0.105);
        const isEdge = absS > 0.88 || t > 0.96 - notchDepth;
        // Pleated corrugated surface between lateral veins!
        const pleat = Math.cos(veinCoord * Math.PI * 2) * 0.012;
        const cupY = absS * hw * 0.14 * Math.sin(t * Math.PI) + pleat;

        const px = bx + fx * (t * length + (rng() - 0.5) * jScale) + rx * lat + ux * (archY + cupY);
        const py = by + fy * (t * length + (rng() - 0.5) * jScale) + ry * lat + uy * (archY + cupY);
        const pz = bz + fz * (t * length + (rng() - 0.5) * jScale) + rz * lat + uz * (archY + cupY);

        const [nx, ny, nz] = normalize3(
          ux - rx * sFrac * 0.22 + fx * (t - 0.45) * 0.20,
          uy - ry * sFrac * 0.22 + fy * (t - 0.45) * 0.20,
          uz - rz * sFrac * 0.22 + fz * (t - 0.45) * 0.20
        );

        const shade = 0.70 + 0.32 * t + (rng() - 0.5) * 0.08;
        let lr: number, lg: number, lb: number;
        if (showLightBack) {
          // Lighter matte yellowish-green underside (8932.jpg!)
          lr = 0.24 * shade;
          lg = 0.46 * shade;
          lb = 0.15 * shade;
        } else {
          // Deep glossy dark emerald-forest Black Alder upper blade (8932, 8936.jpg!)
          lr = 0.045 * shade;
          lg = 0.285 * shade;
          lb = 0.085 * shade;
        }

        if (isMidrib || isLatVein) {
          const vb = isMidrib ? 1.0 : 0.78;
          lr = mix(lr, 0.44, vb * 0.72);
          lg = mix(lg, 0.62, vb * 0.72);
          lb = mix(lb, 0.20, vb * 0.72);
        } else if (isEdge) {
          lr *= 0.84; lg *= 0.90; lb *= 0.84;
        }

        const glyphId = isMidrib
          ? 7
          : isEdge
            ? edgeGlyphs[(ia + Math.abs(ic)) % edgeGlyphs.length]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

        const ptSize = isMidrib ? 0.027 : (isEdge ? 0.024 : 0.031);
        pushPt(px, py, pz, nx, ny, nz, lr, lg, lb, 1, glyphId, ptSize, flex, pSeed, clamp(absS * 0.5 + t * 0.5, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Iconic STALKED Club-Shaped Purplish-Brown Black Alder Winter Bud!
  //   (exact 8931, 8933, 8935, 8936.jpg — mounted on a distinct little pedicel stalk!)
  // ===========================================================================
  const emitStalkedAlderBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    stalkLen: number, budLen: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Distinct woody bud stalk (signature Alnus trait!)
    const bx = ox + fx * stalkLen;
    const by = oy + fy * stalkLen;
    const bz = oz + fz * stalkLen;
    emitSolidStem(ox, oy, oz, bx, by, bz, maxRad * 0.36, 0.34, 0.22, 0.18, 0, flex * 0.8, flex, 0.5);

    // Plump club-shaped blunt-tipped purplish-brown bud with dusty violet-grey bloom!
    const steps = Math.max(12, Math.ceil(budLen / 0.012));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.03, 0.98), 0.78) * Math.PI), 0.56);
      const rad = maxRad * env;
      const around = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.012));
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;
        const isBloom = ((i + j) % 3 === 0) && t > 0.35;
        const r = isBloom ? 0.52 : mix(0.42, 0.34, t);
        const g = isBloom ? 0.36 : mix(0.16, 0.12, t);
        const b = isBloom ? 0.48 : mix(0.22, 0.20, t);
        pushPt(bx + fx * (t * budLen) + nx * rad, by + fy * (t * budLen) + ny * rad, bz + fz * (t * budLen) + nz * rad,
          nx, ny, nz, r, g, b, 0, isBloom ? 4 : 3, 0.023, flex, 0.5, 0.82);
      }
    }
  };

  // ===========================================================================
  // Helper: Long Pendulous Cylindrical Black Alder Male Catkin (8931, 8933, 8935, 8936.jpg!)
  //   (Yellow-green pollen flowers checkered with dark reddish-brown bract scales!)
  // ===========================================================================
  const emitAlderMaleCatkin = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    flex: number,
    isWinterTight = false,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    // High axial density + axial micro-jitter eliminates horizontal stacked-disc ring banding!
    const steps = isMacro ? 68 : (isWinterTight ? 30 : 52);
    const stepLen = length / steps;

    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = isMacro ? 20 : (isWinterTight ? 12 : 14);

      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.34);
        const rCore = radius * 0.74 * env;
        const rOuter = radius * 1.04 * env;
        const curveSway = Math.sin(t * Math.PI) * length * 0.04;
        const cx = ox + fx * (t * length) + u[0] * curveSway;
        const cy = oy + fy * (t * length) + u[1] * curveSway;
        const cz = oz + fz * (t * length) + u[2] * curveSway;

        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.18;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        if (isWinterTight) {
          const n = 0.90 + rng() * 0.16;
          pushPt(cx + nx * rCore, cy + ny * rCore, cz + nz * rCore,
            nx, ny, nz, 0.36 * n, 0.19 * n, 0.18 * n, 0, 3, Math.max(0.024, stepLen * 1.15), flex + t * 0.12, 0.5, 0.82);
        } else {
          // Expanded Spring Alder Catkin: plush yellow-green pollen florets checkered with dark ruby-brown bract scales!
          const scalePattern = Math.sin(t * 42.0 + ang * 3.0) * Math.cos(t * 28.0 - ang * 4.0);
          const isScaleSpot = scalePattern > 0.52;
          pushPt(cx + nx * rCore, cy + ny * rCore, cz + nz * rCore,
            nx, ny, nz, 0.74, 0.82, 0.20, 2, 4, isMacro ? 0.034 : 0.028, flex + t * 0.22, 0.3, 0.86);
          if (isScaleSpot) {
            pushPt(cx + nx * rOuter, cy + ny * rOuter, cz + nz * rOuter,
              nx, ny, nz, 0.44, 0.13, 0.10, 2, 0, isMacro ? 0.030 : 0.025, flex + t * 0.22, 0.35, 0.84);
          } else if ((i + j) % 2 === 0) {
            pushPt(cx + nx * rOuter, cy + ny * rOuter, cz + nz * rOuter,
              nx, ny, nz, 0.92, 0.88, 0.15, 2, 8, isMacro ? 0.026 : 0.022, flex + t * 0.22, 0.35, 0.88);
          }
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Woody Ovoid Pinecone-Like Black Alder Cone / Strobile (8931, 8932, 8933, 8936, 8937.jpg!)
  //   (Sculpted layered woody diamond-scales radiating in Fibonacci spiral — green in Summer ->
  //    dark charcoal-umber open woody scales in Autumn & Winter!)
  // ===========================================================================
  const emitAlderCone = (
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // 1. Dense solid dark-umber woody ovoid core (zero hollow gaps!)
    const coreSteps = isMacro ? 30 : 20;
    for (let i = 0; i <= coreSteps; i++) {
      const t = i / coreSteps;
      const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.54);
      const rad = maxRad * 0.78 * env;
      const around = isMacro ? 22 : 14;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
        const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
        const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
        pushPt(cx + fx * (t * length) + nx * rad, cy + fy * (t * length) + ny * rad, cz + fz * (t * length) + nz * rad,
          nx, ny, nz, 0.15, 0.10, 0.07, 3, 7, isMacro ? 0.036 : 0.028, flex, 0.5, 0.45);
      }
    }

    // 2. Solid 3D connected woody fan-wedge scales radiating smoothly FROM the core OUT to the thick scale rim!
    //    (Eliminates floating detached tile halos completely!)
    const nScales = isMacro ? 58 : 34;
    for (let s = 0; s < nScales; s++) {
      const t = 0.06 + (s / nScales) * 0.88;
      const env = Math.pow(Math.sin(t * Math.PI), 0.54);
      const ang = s * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const outX = u[0] * ca + v[0] * sa;
      const outY = u[1] * ca + v[1] * sa;
      const outZ = u[2] * ca + v[2] * sa;
      const tanX = -u[0] * sa + v[0] * ca;
      const tanY = -u[1] * sa + v[1] * ca;
      const tanZ = -u[2] * sa + v[2] * ca;

      const rInner = maxRad * 0.68 * env;
      const rOuter = maxRad * (0.98 + 0.08 * env) * env;
      const [snx, sny, snz] = normalize3(outX * 0.84 + fx * 0.54, outY * 0.84 + fy * 0.54, outZ * 0.84 + fz * 0.54);

      // 3 radial depth steps connecting core -> mid-scale -> thickened flared woody scale lip!
      const radSteps = isMacro ? 3 : 2;
      for (let rd = 1; rd <= radSteps; rd++) {
        const rf = rd / radSteps;
        const rCur = mix(rInner, rOuter, rf);
        const axialTilt = rf * length * 0.045;
        const scX = cx + fx * (t * length + axialTilt) + outX * rCur;
        const scY = cy + fy * (t * length + axialTilt) + outY * rCur;
        const scZ = cz + fz * (t * length + axialTilt) + outZ * rCur;

        const halfSpan = (rd === radSteps) ? (isMacro ? 2 : 1) : 1;
        const spanW = (isMacro ? 0.062 : 0.038) * (0.45 + 0.55 * rf) * Math.max(0.55, env);
        for (let k = -halfSpan; k <= halfSpan; k++) {
          const lat = (k / Math.max(1, halfSpan)) * spanW;
          const shade = mix(0.62, 1.08, rf) * (Math.abs(k) === halfSpan ? 0.86 : 1.04);
          pushPt(scX + tanX * lat, scY + tanY * lat, scZ + tanZ * lat,
            snx, sny, snz,
            0.34 * shade, 0.25 * shade, 0.17 * shade,
            3, rd === radSteps ? 3 : 1, isMacro ? 0.032 : 0.026, flex, 0.5, mix(0.52, 0.84, rf));
        }
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Dark Charcoal-Brown Cracked Black Alder Bark Log
  //             with Warm Orange-Salmon End-Grain Wood Caps (exact 8938.jpg!)
  // Positioned at [-3.65, 0.0, 0.0]
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Warm Orange-Salmon / Peachy-Ochre Freshly Cut Alder End-Grain Caps (8938.jpg!)
    for (const isTop of [true, false]) {
      const capY = isTop ? (by0 + height) : by0;
      const capNy = isTop ? 1.0 : -1.0;
      const nRings = Math.ceil(radius / 0.034);
      for (let ir = 0; ir <= nRings; ir++) {
        const rr = (ir / nRings) * (radius - 0.01);
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.034));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2 + ir * 0.3;
          const ringBand = Math.sin(rr * 40.0 + Math.sin(ang * 3.0) * 0.4) * 0.5 + 0.5;
          const shade = (0.78 + 0.18 * ringBand) * (rr < radius * 0.45 ? 0.90 : 1.0);
          // Signature bright salmon-orange alder wood oxidizing in air!
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0, shade * 0.98, shade * 0.58, shade * 0.36,
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.82);
        }
      }
    }

    // Sheltered riverside moss pads & pale crustose lichen spots on dark alder bark (visible on front-lower flank too!)
    const mossPads: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let m = 0; m < 12; m++) {
      mossPads.push({
        y: by0 + 0.18 + rng() * 1.85,
        ang: (m < 5 ? 0.9 : 2.2) + rng() * 1.6,
        radY: 0.14 + rng() * 0.24,
        radA: 0.14 + rng() * 0.24,
      });
    }
    const lichenPads: { y: number; ang: number; radY: number; radA: number }[] = [];
    for (let l = 0; l < 16; l++) {
      lichenPads.push({
        y: by0 + 0.40 + rng() * (height - 0.80),
        ang: rng() * Math.PI * 2,
        radY: 0.08 + rng() * 0.14,
        radA: 0.10 + rng() * 0.20,
      });
    }

    // 1B. Dark Charcoal-Grey-Brown Blocky Cracked Black Alder Bark (full axial micro-jitter!)
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Deeply cracked, dark charcoal-brown blocky plates with irregular horizontal & vertical fissures!
        const w1 = Math.sin(y * 1.9 + ang * 2.0) * 0.68 + Math.cos(y * 3.3 - ang * 3.0) * 0.38;
        const vCrack = Math.abs(Math.sin(ang * 6.5 + w1)) * 0.72 + Math.abs(Math.cos(ang * 12.0 - w1 * 1.2)) * 0.28;
        const pIdx = Math.floor((ang * 6.5 + w1) / Math.PI);
        const hCrack = Math.abs(Math.sin(y * 3.2 + pIdx * 2.1 + Math.sin(ang * 4.0 + y) * 0.70));
        const plateRelief = clamp(Math.min(vCrack, hCrack * 1.25) / 0.34, 0, 1);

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
        let isLichen = false;
        if (!isMoss && plateRelief > 0.50) {
          for (let l = 0; l < lichenPads.length; l++) {
            const lp = lichenPads[l];
            const dy = (y - lp.y) / lp.radY;
            if (Math.abs(dy) > 1.2) continue;
            let da = Math.abs(ang - lp.ang);
            if (da > Math.PI) da = Math.PI * 2 - da;
            const dx = da / lp.radA;
            if (dx * dx + dy * dy < 0.80 + 0.25 * Math.sin(ang * 9.0 - y * 8.0)) { isLichen = true; break; }
          }
        }

        const n = 0.90 + rng() * 0.16;
        let localR = radius * (0.955 + 0.058 * plateRelief);
        let r: number, g: number, b: number, glyphId: number, satinFlag = 0.66;

        if (isMoss) {
          localR = radius * 1.008;
          r = 0.10 * n; g = 0.29 * n; b = 0.06 * n;
          glyphId = rng() < 0.5 ? 4 : 3;
          satinFlag = 0.58;
        } else if (isLichen) {
          localR = radius * 1.010;
          r = 0.62 * n; g = 0.68 * n; b = 0.60 * n;
          glyphId = 4;
          satinFlag = 0.80;
        } else {
          // Deep blackish-umber fissures -> rugged smoky dark charcoal-brown alder bark plates!
          r = mix(0.045, 0.27, plateRelief) * n;
          g = mix(0.038, 0.24, plateRelief) * n;
          b = mix(0.034, 0.20, plateRelief) * n;
          glyphId = plateRelief < 0.36 ? 7 : (plateRelief < 0.68 ? 1 : 3);
          satinFlag = mix(0.32, 0.68, plateRelief);
        }

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Leafy Black Alder Twig (6 Alternating Broadly Obovate Notched-Apex Leaves!)
  // Positioned at center-left [-0.55, 0.18, 0.0] (matching 8931, 8932, 8936.jpg!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [-1.08, -1.44, -0.05],
      [-0.82, -0.72,  0.02],
      [-0.58,  0.00,  0.06],
      [-0.40,  0.72,  0.05],
      [-0.24,  1.30,  0.02],
    ];
    emitAlderTwig(twigPts, 0.048, 0.026, 0.04, 0.22, true, false);
    emitStalkedAlderBud(-0.24, 1.30, 0.02, 0.24, 0.96, 0.08, 0.09, 0.20, 0.055, 0.22);

    // 6 Alternating Obovate Emarginate-Tipped Black Alder Leaves with natural 3D spiral tilt!
    emitAlderLeaf(-0.82, -0.72,  0.02, -0.78,  0.42,  0.32, [-0.24, 0.20, 0.95], 0.90, 0.88, 0.20, 0.24, 0.16, false);
    emitAlderLeaf(-0.68, -0.34,  0.04,  0.80, -0.14, -0.30, [ 0.26, 0.22, 0.94], 0.96, 0.90, 0.22, 0.28, 0.30, false);
    emitAlderLeaf(-0.58,  0.00,  0.06, -0.80,  0.36, -0.28, [-0.26, 0.18, 0.95], 1.00, 0.90, 0.22, 0.32, 0.44, true);
    emitAlderLeaf(-0.46,  0.42,  0.06,  0.78,  0.34,  0.30, [ 0.24, 0.20, 0.95], 0.94, 0.88, 0.20, 0.36, 0.58, false);
    emitAlderLeaf(-0.34,  0.84,  0.04, -0.60,  0.72,  0.26, [-0.20, 0.18, 0.96], 0.88, 0.86, 0.18, 0.40, 0.72, false);
    emitAlderLeaf(-0.24,  1.30,  0.02,  0.24,  0.94, -0.16, [ 0.12, 0.16, 0.98], 0.84, 0.84, 0.16, 0.42, 0.84, false);
  }

  // ===========================================================================
  // SPECIMEN 3: Winter Alder Twig with Iconic STALKED Club-Shaped Purplish Buds
  //             + Tight Overwintering Male Catkin Rods (8931 left, 8935 top-right!)
  // Positioned at [1.55, 0.18, 0.10]
  // ===========================================================================
  {
    const budTwigPts: [number, number, number][] = [
      [1.46, -1.72, 0.05],
      [1.54, -0.86, 0.08],
      [1.48,  0.02, 0.10],
      [1.58,  0.88, 0.08],
      [1.52,  1.62, 0.06],
    ];
    emitAlderTwig(budTwigPts, 0.056, 0.032, 0.02, 0.16, true, false);

    // 4 Alternating STALKED Club-Shaped Purplish-Brown Winter Buds!
    emitStalkedAlderBud(1.54, -0.92, 0.08,  0.56, 0.82, 0.10, 0.14, 0.28, 0.072, 0.06);
    emitStalkedAlderBud(1.48, -0.10, 0.10, -0.58, 0.80, 0.10, 0.14, 0.28, 0.072, 0.09);
    emitStalkedAlderBud(1.56,  0.66, 0.08,  0.52, 0.84, 0.10, 0.14, 0.28, 0.072, 0.12);
    emitStalkedAlderBud(1.52,  1.62, 0.06, -0.06, 0.99, 0.06, 0.14, 0.30, 0.074, 0.16);

    // Pair of tight purplish-brown overwintering male catkin rods dangling from the upper side-spur!
    emitSolidStem(1.56, 1.06, 0.08, 1.88, 1.24, 0.12, 0.014, 0.34, 0.22, 0.18, 0, 0.12, 0.16, 0.5);
    emitAlderMaleCatkin(1.88, 1.24, 0.12,  0.14, -0.98, 0.08, 0.64, 0.068, 0.18, true, false);
    emitAlderMaleCatkin(1.76, 1.18, 0.10, -0.06, -0.99, 0.10, 0.58, 0.064, 0.18, true, false);
  }

  // ===========================================================================
  // SPECIMEN 4: Flowering Spring Alder Catkin Shoot (4 Long Pendulous Yellow-Green
  //             Red-Scaled Male Catkins + Upright Ruby-Red Female Catkins + Macro Catkin!)
  // Positioned at [3.55, 1.05, 0.12] (matching 8931, 8933, 8935, 8936.jpg!)
  // ===========================================================================
  {
    const fx = 3.36, fy = 1.62, fz = 0.12;
    emitAlderTwig([[fx - 0.42, fy - 0.26, fz - 0.04], [fx - 0.08, fy + 0.06, fz], [fx + 0.36, fy - 0.02, fz + 0.04]], 0.046, 0.030, 0.04, 0.14, true, true);

    // Tiny upright ruby-red female alder catkins perched on a side-stalk right above the male catkins (8933, 8936.jpg!)
    emitSolidStem(fx - 0.20, fy - 0.08, fz - 0.02, fx - 0.30, fy + 0.24, fz + 0.04, 0.011, 0.36, 0.22, 0.18, 0, 0.08, 0.14, 0.5);
    for (let fm = 0; fm < 3; fm++) {
      const fmx = fx - 0.38 + fm * 0.14;
      const fmy = fy + 0.26 + (fm === 1 ? 0.12 : 0.02);
      emitSolidStem(fx - 0.28, fy + 0.18, fz + 0.03, fmx, fmy, fz + 0.05, 0.009, 0.36, 0.22, 0.18, 0, 0.12, 0.16, 0.5);
      for (let k = 0; k < 14; k++) {
        const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 14));
        const th = k * 2.39996;
        pushPt(fmx + Math.sin(phi) * Math.cos(th) * 0.055, fmy + 0.06 + Math.cos(phi) * 0.085, fz + 0.05 + Math.sin(phi) * Math.sin(th) * 0.055,
          Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
          0.66, 0.10, 0.18, 2, 0, 0.024, 0.16, 0.3, 0.84);
      }
    }

    // 4 Long Pendulous Yellow-Green & Red-Scaled Male Catkins cascading down from the shoot tip!
    const catkins: { x: number; y: number; z: number; dx: number; len: number }[] = [
      { x: fx - 0.06, y: fy + 0.04, z: fz + 0.04, dx: -0.06, len: 1.18 },
      { x: fx + 0.10, y: fy + 0.04, z: fz + 0.14, dx:  0.02, len: 1.28 },
      { x: fx + 0.24, y: fy + 0.01, z: fz - 0.04, dx:  0.06, len: 1.12 },
      { x: fx + 0.36, y: fy - 0.02, z: fz + 0.06, dx:  0.09, len: 1.06 },
    ];
    for (const c of catkins) {
      emitAlderMaleCatkin(c.x, c.y, c.z, c.dx, -0.99, 0.05, c.len, 0.092, 0.14, false, false);
    }

    // Enlarged Macro Single Male Alder Catkin hanging beside the cluster!
    emitSolidStem(4.66, 1.72, 0.22, 4.66, 1.56, 0.22, 0.014, 0.34, 0.22, 0.18, 0, 0.08, 0.12, 0.5);
    emitAlderMaleCatkin(4.66, 1.56, 0.22, 0.04, -0.99, 0.05, 1.32, 0.145, 0.14, false, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Woody Pinecone-Like Black Alder Cone Cluster (4 Stalked Strobiles)
  //             + Enlarged Macro Open Woody Alder Cone & Reddish-Brown Winged Nutlet!
  // Positioned at [3.55, -1.20, 0.18] (matching 8932, 8933, 8936, 8937.jpg!)
  // ===========================================================================
  {
    const cx0 = 3.36, cy0 = -0.68, cz0 = 0.18;
    emitAlderTwig([[cx0 - 0.48, cy0 + 0.24, cz0 - 0.04], [cx0, cy0, cz0], [cx0 + 0.24, cy0 - 0.08, cz0 + 0.02]], 0.048, 0.032, 0.04, 0.12, true, true);

    // 4 Stalked Ovoid Woody Alder Cones hanging in a natural branched cluster!
    const cones: { x: number; y: number; z: number; dx: number; dy: number; dz: number; len: number; rad: number }[] = [
      { x: cx0 - 0.34, y: cy0 - 0.36, z: cz0 + 0.08, dx: -0.26, dy: -0.94, dz:  0.18, len: 0.44, rad: 0.16 },
      { x: cx0 + 0.00, y: cy0 - 0.44, z: cz0 + 0.22, dx:  0.04, dy: -0.96, dz:  0.26, len: 0.48, rad: 0.17 },
      { x: cx0 + 0.34, y: cy0 - 0.38, z: cz0 + 0.06, dx:  0.24, dy: -0.94, dz:  0.14, len: 0.44, rad: 0.16 },
      { x: cx0 + 0.08, y: cy0 - 0.32, z: cz0 - 0.20, dx:  0.10, dy: -0.96, dz: -0.22, len: 0.42, rad: 0.15 },
    ];
    for (const cn of cones) {
      emitSolidStem(cx0, cy0 - 0.02, cz0, cn.x, cn.y, cn.z, 0.011, 0.32, 0.22, 0.16, 0, 0.08, 0.18, 0.5);
      emitAlderCone(cn.x, cn.y, cn.z, cn.dx, cn.dy, cn.dz, cn.len, cn.rad, 0.20, false);
    }

    // Enlarged Macro Open Woody Black Alder Cone + Tiny Flat Reddish-Brown Winged Nutlet (8933.jpg!)
    const mx = 4.38, my = -1.56, mz = 0.24;
    emitSolidStem(mx, my - 0.26, mz, mx, my + 0.02, mz, 0.018, 0.32, 0.22, 0.16, 0, 0.06, 0.10, 0.5);
    emitAlderCone(mx, my, mz, 0.04, 0.99, 0.08, 0.72, 0.27, 0.12, true);

    // Tiny flat reddish-mahogany winged alder nutlet right beside the macro cone (8933 O!)
    const nx0 = 4.38, ny0 = -0.66, nz0 = 0.28;
    for (let ia = 0; ia <= 10; ia++) {
      const t = ia / 10;
      const w = Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.11;
      for (let ic = -3; ic <= 3; ic++) {
        const s = ic / 3;
        const isWing = Math.abs(s) > 0.65;
        pushPt(nx0 + s * w, ny0 + (t - 0.5) * 0.22, nz0, 0, 0.1, 0.99,
          isWing ? 0.68 : 0.44, isWing ? 0.40 : 0.16, isWing ? 0.18 : 0.06,
          0, 3, 0.024, 0.10, 0.5, 0.82);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ALDER_ASCII_STRIDE,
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

  // Authentic Alnus glutinosa Seasonal Shifts:
  //   - Leaves (kind=1): Spring bright fresh green -> Summer glossy deep dark emerald ->
  //                      Autumn olive-green & bronzed-ochre (Black Alder drops leaves mostly green-olive!) -> Winter dark dry brown!
  //   - Alder Cones (kind=3): Summer fresh green immature cones -> Autumn/Winter dark charcoal-umber woody cones!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float autT = smoothstep(0.50, 0.72, uSeason);
    float winT = smoothstep(0.78, 0.92, uSeason);
    albedo = mix(albedo, vec3(0.20, 0.56, 0.11) * (0.86 + 0.26 * variant), springT * 0.58);
    vec3 oliveAut = mix(vec3(0.24, 0.36, 0.10), vec3(0.52, 0.40, 0.10), variant);
    albedo = mix(albedo, oliveAut * (0.86 + 0.24 * pSeed), autT * 0.84);
    albedo = mix(albedo, vec3(0.32, 0.22, 0.12), winT * 0.68);
  } else if (kind > 2.5 && kind < 3.5) {
    float greenConeT = smoothstep(0.24, 0.40, uSeason) * (1.0 - smoothstep(0.52, 0.68, uSeason));
    vec3 youngGreenCone = mix(vec3(0.16, 0.34, 0.09), vec3(0.34, 0.52, 0.14), variant);
    albedo = mix(albedo, youngGreenCone, greenConeT * 0.88);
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
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.42, 0.88) : 0.50;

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

export class BlackAlderBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: AlderBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedAlderBotany;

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

  public state: AlderBotanyState = {
    view: 'all',
    season: 'autumn',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: AlderBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Black Alder Botany Lab');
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

    this.specimen = generateBlackAlderBotany(20261207);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = ALDER_ASCII_STRIDE * 4;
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

  public setView(view: AlderSpecimenView): void {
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
      this.orbitDist = 4.4;
    } else if (view === 'buds') {
      this.orbitTarget = [1.58, 0.16, 0.10];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.04;
      this.orbitDist = 3.9;
    } else if (view === 'catkins') {
      this.orbitTarget = [3.92, 1.08, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.25;
    } else {
      this.orbitTarget = [3.84, -1.16, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.95;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: AlderSeasonPreset): void {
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
