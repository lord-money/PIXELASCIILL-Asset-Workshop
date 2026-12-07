// PIXELASCIILL Asset Workshop — Botanical Specimen Study #9: Montane Cedar (Cedrus deodara / libani)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Montane Cedar Botanical Specimens for visual approval before building the full tree:
//       1. Deeply Furrowed Dark Grey-Brown Montane Cedar Bark Log with scaly rectangular ridges,
//          warm cinnamon-umber inner fissures, full axial micro-jitter (zero scanlines), and closed
//          aromatic pale-ochre / warm reddish-tan cedar heartwood end-grain caps.
//       2. Evergreen Glaucous Needle Rosette Shoot: horizontal-to-arching woody branchlet studded with
//          short dark spur-shoots (brachyblasts), each bursting into a 3D star-burst rosette of 24-28
//          continuous solid blue-green needles (tight 0.011m sampling -> zero beaded dots!).
//       3. Upright Cylindrical Male Pollen Cones: cedar shoot carrying 5 tall, erect, slightly curved
//          golden-ochre / sulfur-tan cylindrical pollen cones rising straight UP out of needle rosettes!
//       4. Upright Barrel-Shaped Cedar Cones on Branch: horizontal cedar branch bearing a powdery
//          glaucous blue-green immature barrel cone (with mauve-purple apex) beside a mature warm
//          chestnut-brown horizontal-scaled barrel cone sitting straight UP on the branch!
//       5. Enlarged Macro Barrel Cone, Fan-Shaped Scale & Winged Seed: densely sculpted macro upright
//          cedar barrel cone with tight horizontal overlapping scale bands & subtle concave apex,
//          paired with a detached broad fan-shaped velvety tan cone scale and triangular winged seed!

export type CedarSpecimenView = 'all' | 'bark' | 'rosettes' | 'pollen' | 'cones' | 'macro';
export type CedarSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface CedarBotanyState {
  view: CedarSpecimenView;
  season: CedarSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/scale/seed, 1=cedar needle, 2=upright pollen cone, 3=barrel cone),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const CEDAR_ASCII_STRIDE = 15;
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

export interface GeneratedCedarBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateMontaneCedarBotany(seed = 20261207): GeneratedCedarBotany {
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
  // Helper: Woody Grey-Brown Cedar Branchlet (with closed aromatic end-caps)
  // ===========================================================================
  const emitCedarTwig = (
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
      const steps = Math.max(8, Math.ceil(len / 0.014));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = mix(flexStart, flexEnd, tAll);
        const around = Math.max(10, Math.ceil((2 * Math.PI * rad) / 0.015));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.12;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const rough = 0.5 + 0.5 * Math.sin(tAll * 38.0 + ang * 4.0);
          const n = 0.90 + rng() * 0.16;
          const tr = mix(0.24, 0.40, rough) * n;
          const tg = mix(0.18, 0.30, rough) * n;
          const tb = mix(0.12, 0.21, rough) * n;
          const glyphId = rough < 0.35 ? 7 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.022, rad * 1.18), flex, 0.5, 0.78);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirX: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.40 ? 0.84 : 0.94;
          pushPt(p[0], p[1] + Math.cos(ang) * rr, p[2] + Math.sin(ang) * rr,
            dirX, dirY, 0, shade * 0.92, shade * 0.74, shade * 0.52, 0, 0, 0.025, flex, 0.5, 0.82);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, 0.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, 0.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Iconic Montane Cedar Star-Burst Needle Rosette on Short Woody Spur!
  //   (matching 9027, 9030, 9031, 9033.jpg — 18-26 continuous solid glaucous blue-green
  //    needles radiating outward in a 3D funnel-rosette from a dark stubby brachyblast!)
  // ===========================================================================
  const emitCedarRosette = (
    ox: number, oy: number, oz: number,
    axX: number, axY: number, axZ: number,
    needleCount: number,
    needleLen: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(axX, axY, axZ);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Stubby dark woody short-shoot spur (brachyblast) at the center of the rosette (9030, 9033.jpg!)
    for (let s = 0; s <= 4; s++) {
      const st = s / 4;
      const sx = ox + fx * (st * 0.075);
      const sy = oy + fy * (st * 0.075);
      const sz = oz + fz * (st * 0.075);
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + s;
        const rnx = u[0] * Math.cos(a) + v[0] * Math.sin(a);
        const rny = u[1] * Math.cos(a) + v[1] * Math.sin(a);
        const rnz = u[2] * Math.cos(a) + v[2] * Math.sin(a);
        pushPt(sx + rnx * 0.026, sy + rny * 0.026, sz + rnz * 0.026,
          rnx, rny, rnz, 0.24, 0.18, 0.14, 0, 3, 0.024, flex * 0.4, pSeed, 0.72);
      }
    }

    const baseX = ox + fx * 0.070;
    const baseY = oy + fy * 0.070;
    const baseZ = oz + fz * 0.070;

    // Radiating 3D star-burst rosette of stiff, slightly curved glaucous blue-green cedar needles!
    for (let nIdx = 0; nIdx < needleCount; nIdx++) {
      const ringFrac = nIdx / needleCount;
      const ang = nIdx * 2.39996 + rng() * 0.18;
      // Inner needles stand steeper (~22°), outer rosette needles fan wide (~62°)!
      const coneAngle = mix(0.32, 1.08, Math.pow(ringFrac, 0.85)) + (rng() - 0.5) * 0.10;
      const sa = Math.sin(coneAngle), ca = Math.cos(coneAngle);
      const dirX = fx * ca + (u[0] * Math.cos(ang) + v[0] * Math.sin(ang)) * sa;
      const dirY = fy * ca + (u[1] * Math.cos(ang) + v[1] * Math.sin(ang)) * sa;
      const dirZ = fz * ca + (u[2] * Math.cos(ang) + v[2] * Math.sin(ang)) * sa;
      const [ndx, ndy, ndz] = normalize3(dirX, dirY, dirZ);

      const len = needleLen * (0.78 + 0.34 * (1.0 - Math.abs(ringFrac - 0.55)));
      // Tight 0.011m sampling -> 100% continuous solid crisp needles (zero beaded dots!)
      const steps = Math.max(18, Math.ceil(len / 0.011));

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const arch = Math.sin(t * Math.PI) * 0.018;
        const px = baseX + ndx * (t * len) + fx * arch;
        const py = baseY + ndy * (t * len) + fy * arch;
        const pz = baseZ + ndz * (t * len) + fz * arch;

        const [nx, ny, nz] = normalize3(ndx * 0.45 + fx * 0.35, ndy * 0.45 + fy * 0.35 + 0.55, ndz * 0.45 + fz * 0.35);
        // Classic silvery-blue-green Cedrus glaucous needle tone (cool waxy blue-sage + deep cedar green!)
        const isSilvery = ((i + nIdx) % 3 === 0);
        const tipFade = 0.78 + 0.28 * t;
        const r = (isSilvery ? 0.18 : 0.08) * tipFade;
        const g = (isSilvery ? 0.40 : 0.32) * tipFade;
        const b = (isSilvery ? 0.37 : 0.24) * tipFade;
        const ptSize = mix(0.024, 0.016, t);
        const glyphId = (i === steps) ? 15 : (i % 2 === 0 ? 7 : 12);
        pushPt(px, py, pz, nx, ny, nz, r, g, b, 1, glyphId, ptSize, flex * (0.4 + 0.6 * t), pSeed, t);
      }
    }
  };

  // ===========================================================================
  // Helper: Tall Upright Slightly-Curved Cylindrical Golden-Ochre Cedar Male Pollen Cone!
  //   (matching 9026 center & 9027 top — solid core + axial micro-jitter -> zero holes/rings!)
  // ===========================================================================
  const emitCedarPollenCone = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Solid golden-umber inner core
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.02, 0.99), 0.86) * Math.PI), 0.54);
      const rCore = maxRad * 0.72 * env;
      const bend = Math.sin(t * Math.PI) * length * 0.08;
      const cx = ox + fx * (t * length) + u[0] * bend;
      const cy = oy + fy * (t * length) + u[1] * bend;
      const cz = oz + fz * (t * length) + u[2] * bend;
      for (let j = 0; j < 12; j++) {
        const a = (j / 12) * Math.PI * 2 + i * 0.618;
        const nx = u[0] * Math.cos(a) + v[0] * Math.sin(a);
        const ny = u[1] * Math.cos(a) + v[1] * Math.sin(a);
        const nz = u[2] * Math.cos(a) + v[2] * Math.sin(a);
        pushPt(cx + nx * rCore, cy + ny * rCore, cz + nz * rCore,
          nx, ny, nz, 0.56, 0.42, 0.14, 2, 3, 0.030, flex + t * 0.10, 0.4, 0.80);
      }
    }

    // Outer dusty golden-ochre pollen scales with axial micro-jitter
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = 16;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.02, 0.99), 0.86) * Math.PI), 0.54);
        const rad = maxRad * env;
        const bend = Math.sin(t * Math.PI) * length * 0.08;
        const cx = ox + fx * (t * length) + u[0] * bend;
        const cy = oy + fy * (t * length) + u[1] * bend;
        const cz = oz + fz * (t * length) + u[2] * bend;

        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.16;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const scaleMottle = 0.5 + 0.5 * Math.sin(t * 36.0 + ang * 4.0) * Math.cos(t * 24.0 - ang * 3.0);
        const tipWarmth = t > 0.78 ? 0.86 : 1.0;
        const r = mix(0.68, 0.92, scaleMottle) * tipWarmth;
        const g = mix(0.52, 0.78, scaleMottle) * tipWarmth;
        const b = mix(0.16, 0.28, scaleMottle);
        pushPt(cx + nx * rad, cy + ny * rad, cz + nz * rad,
          nx, ny, nz, r, g, b, 2, scaleMottle > 0.5 ? 4 : 0, 0.026, flex + t * 0.12, 0.4, 0.86);
      }
    }
  };

  // ===========================================================================
  // Helper: Iconic Upright Barrel-Shaped Montane Cedar Cone!
  //   (matching 9026, 9027, 9029, 9030, 9033.jpg — stout barrel silhouette with flat-dimpled
  //    apex and tightly overlapping WIDE HORIZONTAL scale bands!)
  // ===========================================================================
  const emitCedarBarrelCone = (
    cx: number, cy: number, cz: number,
    height: number, maxRad: number,
    flex: number,
    mode: 'glaucousYoung' | 'matureBranch' | 'macro'
  ) => {
    const isYoung = mode === 'glaucousYoung';
    const isMacro = mode === 'macro';

    // Short stout woody peduncle base attaching the upright barrel cone directly to top of branch!
    for (let st = 0; st <= 4; st++) {
      const sy = cy - 0.07 + (st / 4) * 0.09;
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        pushPt(cx + Math.cos(a) * maxRad * 0.24, sy, cz + Math.sin(a) * maxRad * 0.24,
          Math.cos(a), -0.3, Math.sin(a), 0.30, 0.22, 0.16, 0, 3, 0.026, flex * 0.5, 0.5, 0.76);
      }
    }

    // Smooth stout barrel profile: full rounded belly tapering cleanly to the top shoulder rim (no bottle-cap!)
    const barrelProfile = (t: number): number => {
      // Smooth super-ellipsoid barrel curve reaching ~0.38*maxRad right at t=1.0 so the dimpled top blends flush!
      const u = clamp(t, 0.0, 1.0);
      if (u < 0.06) return mix(0.24, 0.58, u / 0.06);
      const shaped = Math.pow(Math.sin(Math.pow(clamp(u * 0.90 + 0.05, 0.05, 0.95), 0.92) * Math.PI), 0.46);
      return shaped;
    };

    // 1. Dense solid dark inner core so ZERO background holes ever show through!
    const coreRows = isMacro ? 44 : 30;
    const coreAround = isMacro ? 34 : 24;
    for (let ir = 0; ir <= coreRows; ir++) {
      const t = ir / coreRows;
      const rCore = maxRad * barrelProfile(t) * 0.90;
      const py = cy + t * height;
      for (let j = 0; j < coreAround; j++) {
        const a = (j / coreAround) * Math.PI * 2 + ir * 0.618;
        const ca = Math.cos(a), sa = Math.sin(a);
        pushPt(cx + ca * rCore, py, cz + sa * rCore, ca, (t - 0.5) * 0.4, sa,
          isYoung ? 0.18 : 0.16,
          isYoung ? 0.30 : 0.11,
          isYoung ? 0.26 : 0.07,
          3, 7, isMacro ? 0.044 : 0.036, flex, 0.5, 0.48);
      }
    }

    // 2. High-density sculpted outer barrel with crisp wide horizontal overlapping scale bands (9026, 9030, 9033.jpg!)
    const nRows = isMacro ? 78 : 54;
    const around = isMacro ? 64 : 44;
    const nScaleBands = isMacro ? 16 : 12;

    for (let ir = 0; ir <= nRows; ir++) {
      const t = ir / nRows;
      const env = barrelProfile(t);
      const py = cy + t * height;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + (ir % 2) * (Math.PI / around) + (rng() - 0.5) * 0.03;
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Clean wide horizontal overlapping crescent cedar scale rows (subtle scalloped wave, zero noisy speckles!)
        const rowIdx = Math.floor(t * nScaleBands);
        const wave = 0.18 * Math.sin(ang * 5.0 + rowIdx * 2.1);
        const bandCoord = t * nScaleBands + wave;
        const bandFrac = bandCoord - Math.floor(bandCoord);
        const isSeam = bandFrac < 0.24;
        const isLip  = bandFrac > 0.74;
        const scaleRidge = isSeam ? 0.96 : (isLip ? 1.025 : 1.00);

        const rad = maxRad * env * scaleRidge;
        const [nx, ny, nz] = normalize3(ca, (t - 0.48) * 0.52 + (isSeam ? -0.35 : 0.15), sa);
        const n = 0.94 + rng() * 0.10;

        let r: number, g: number, b: number;
        if (isYoung) {
          // Powdery glaucous blue-green immature barrel cone with rosy-mauve purple crown apex (9029.jpg!)
          const mauveTop = clamp((t - 0.64) / 0.36, 0, 1);
          const baseR = mix(0.28, 0.50, mauveTop);
          const baseG = mix(0.48, 0.34, mauveTop);
          const baseB = mix(0.40, 0.42, mauveTop);
          const sShade = isSeam ? 0.46 : (isLip ? 1.12 : 0.96);
          r = baseR * sShade * n;
          g = baseG * sShade * n;
          b = baseB * sShade * n;
        } else {
          // Mature warm chestnut-cinnamon / rich brown cedar barrel cone with dark horizontal scale crevices!
          const sShade = isSeam ? 0.28 : (isLip ? 1.14 : 0.92);
          r = (isMacro ? 0.54 : 0.50) * sShade * n;
          g = (isMacro ? 0.36 : 0.35) * sShade * n;
          b = (isMacro ? 0.20 : 0.21) * sShade * n;
        }

        const glyphId = isSeam ? 7 : (isLip ? 4 : 3);
        const ptSize = isMacro ? 0.038 : 0.031;
        pushPt(cx + ca * rad, py, cz + sa * rad, nx, ny, nz, r, g, b, 3, glyphId, ptSize, flex, 0.5, isSeam ? 0.44 : 0.84);
      }
    }

    // 3. Flush-blended subtle concave top cap (matches exact rim radius at t=1.0 -> zero protruding jar lid!)
    const topR = maxRad * barrelProfile(1.0);
    for (let ir = 0; ir <= 7; ir++) {
      const rf = ir / 7;
      const rr = rf * topR;
      const dimpleY = cy + height - (1.0 - rf * rf) * (isMacro ? 0.042 : 0.024);
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.020));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2;
        const shade = 0.62 + 0.34 * rf;
        pushPt(cx + Math.cos(a) * rr, dimpleY, cz + Math.sin(a) * rr,
          Math.cos(a) * rf * 0.3, 0.95, Math.sin(a) * rf * 0.3,
          (isYoung ? 0.48 : 0.42) * shade,
          (isYoung ? 0.32 : 0.28) * shade,
          (isYoung ? 0.40 : 0.16) * shade,
          3, 3, isMacro ? 0.036 : 0.028, flex, 0.5, 0.80);
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Deeply Furrowed Dark Silvery-Grey / Umber Montane Cedar Bark Log
  //             with Closed Warm Aromatic Cedar Heartwood End-Grain Caps
  // Positioned at [-3.65, 0.0, 0.0]
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Warm Aromatic Cedar Heartwood End-Grain Caps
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
          const isHeart = rr < radius * 0.62;
          const shade = (0.80 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0,
            shade * (isHeart ? 0.76 : 0.94),
            shade * (isHeart ? 0.50 : 0.82),
            shade * (isHeart ? 0.30 : 0.58),
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.82);
        }
      }
    }

    // 1B. Deeply Furrowed Dark Silvery-Grey / Scaly-Ridged Montane Cedar Bark (full axial micro-jitter!)
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Long sinuous vertical furrows breaking into rough rectangular grey-brown cedar scales!
        const w1 = Math.sin(y * 1.5 + ang * 2.0) * 0.55 + Math.cos(y * 2.8 - ang * 3.0) * 0.32;
        const vCrack = Math.abs(Math.sin(ang * 7.0 + w1)) * 0.74 + Math.abs(Math.cos(ang * 14.0 - w1 * 1.1)) * 0.26;
        const pIdx = Math.floor((ang * 7.0 + w1) / Math.PI);
        const hCrack = Math.abs(Math.sin(y * 2.8 + pIdx * 2.3 + Math.sin(ang * 3.0 + y) * 0.5));
        const ridge = clamp(Math.min(vCrack, hCrack * 1.35) / 0.34, 0, 1);

        const n = 0.90 + rng() * 0.16;
        const localR = radius * (0.935 + 0.092 * ridge);
        // Deep dark cinnamon-umber furrows -> rugged weathered dark charcoal-grey-brown cedar ridges!
        const r = mix(0.065, 0.34, ridge) * n;
        const g = mix(0.045, 0.30, ridge) * n;
        const b = mix(0.032, 0.26, ridge) * n;
        const glyphId = ridge < 0.38 ? 7 : (ridge < 0.68 ? 1 : 3);
        const satinFlag = mix(0.28, 0.66, ridge);

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Evergreen Glaucous Montane Cedar Needle Rosette Branchlet!
  // Positioned at center-left [-0.55, 0.12, 0.0] (matching 9027, 9031, 9033.jpg!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [-1.38, -0.58, -0.05],
      [-0.86, -0.18,  0.02],
      [-0.38,  0.14,  0.06],
      [ 0.10,  0.42,  0.04],
      [ 0.44,  0.64,  0.02],
    ];
    emitCedarTwig(twigPts, 0.054, 0.030, 0.03, 0.18, true, true);
    // Side branchlet forking downward-right
    emitCedarTwig([[-0.62, -0.02, 0.04], [-0.26, -0.44, 0.14], [0.14, -0.68, 0.18]], 0.040, 0.026, 0.08, 0.18, false, true);

    // 11 Dense 3D Star-Burst Glaucous Needle Rosettes perched along both branchlets!
    const rosettes: [number, number, number, number, number, number, number][] = [
      [-1.16, -0.40, -0.02, -0.22,  0.94,  0.24, 0.46],
      [-0.90, -0.20,  0.02,  0.12,  0.96, -0.22, 0.48],
      [-0.68, -0.04,  0.05, -0.15,  0.92,  0.34, 0.50],
      [-0.42,  0.12,  0.06,  0.18,  0.95,  0.22, 0.50],
      [-0.16,  0.28,  0.05, -0.10,  0.92, -0.34, 0.48],
      [ 0.10,  0.42,  0.04,  0.26,  0.92,  0.24, 0.46],
      [ 0.40,  0.62,  0.02,  0.76,  0.64,  0.10, 0.44],
      // Lower side-branchlet rosettes
      [-0.46, -0.22,  0.09, -0.32,  0.68,  0.66, 0.46],
      [-0.24, -0.46,  0.14,  0.24,  0.78,  0.56, 0.48],
      [-0.02, -0.58,  0.16, -0.16,  0.84, -0.50, 0.46],
      [ 0.14, -0.68,  0.18,  0.78, -0.34,  0.52, 0.44],
    ];
    for (let r = 0; r < rosettes.length; r++) {
      const [rx, ry, rz, ax, ay, az, nLen] = rosettes[r];
      emitCedarRosette(rx, ry, rz, ax, ay, az, 22, nLen, 0.10 + r * 0.015, rng());
    }
  }

  // ===========================================================================
  // SPECIMEN 3: Upright Cylindrical Golden-Ochre Cedar Male Pollen Cones!
  // Positioned at [1.55, 0.12, 0.10] (matching 9026 center & 9027 top!)
  // ===========================================================================
  {
    const px = 1.55, py = -0.38, pz = 0.10;
    emitCedarTwig([[px - 0.54, py - 0.16, pz - 0.04], [px, py + 0.04, pz], [px + 0.54, py + 0.22, pz + 0.04]], 0.052, 0.036, 0.03, 0.14, true, true);

    // 5 Upright Slightly-Curved Cylindrical Pollen Cones rising straight UP out of needle rosettes!
    const cones: [number, number, number, number, number, number, number][] = [
      [px - 0.42, py - 0.10, pz - 0.02, -0.12, 0.99,  0.06, 0.66],
      [px - 0.18, py - 0.01, pz + 0.04,  0.04, 0.99,  0.08, 0.88],
      [px + 0.06, py + 0.06, pz - 0.04,  0.10, 0.99, -0.06, 0.96],
      [px + 0.28, py + 0.14, pz + 0.05,  0.14, 0.98,  0.08, 0.80],
      [px + 0.46, py + 0.20, pz + 0.02,  0.22, 0.97,  0.04, 0.62],
    ];
    for (let c = 0; c < cones.length; c++) {
      const [cx, cy, cz, dx, dy, dz, len] = cones[c];
      // Basal glaucous needle rosette framing each upright pollen cone!
      emitCedarRosette(cx, cy, cz, dx * 0.4, 0.92, dz * 0.4 + 0.25, 18, 0.34, 0.12, rng());
      emitCedarPollenCone(cx, cy + 0.06, cz, dx, dy, dz, len, 0.095, 0.12);
    }
  }

  // ===========================================================================
  // SPECIMEN 4: Upright Barrel-Shaped Cedar Cones Perched on Horizontal Branch!
  //   - Left: Immature powdery glaucous blue-green barrel cone with mauve apex (9029.jpg!)
  //   - Right: Mature warm chestnut-brown horizontal-scaled barrel cone (9027.jpg!)
  // Positioned at [3.55, 0.96, 0.12]
  // ===========================================================================
  {
    const bx = 3.55, by = 0.56, bz = 0.12;
    emitCedarTwig([[bx - 0.72, by - 0.06, bz - 0.04], [bx, by + 0.02, bz], [bx + 0.80, by + 0.06, bz + 0.04]], 0.058, 0.040, 0.03, 0.10, true, true);

    // Framing glaucous needle rosettes underneath & flanking the two upright barrel cones
    emitCedarRosette(bx - 0.58, by - 0.04, bz + 0.02, -0.35,  0.76,  0.54, 18, 0.38, 0.10, rng());
    emitCedarRosette(bx - 0.12, by + 0.00, bz + 0.16,  0.04, -0.42,  0.90, 18, 0.36, 0.10, rng());
    emitCedarRosette(bx + 0.58, by + 0.04, bz + 0.08,  0.56,  0.68,  0.46, 20, 0.40, 0.10, rng());
    emitCedarRosette(bx + 0.76, by + 0.06, bz - 0.04,  0.88,  0.44, -0.18, 18, 0.36, 0.12, rng());

    // 2 Iconic Upright Barrel-Shaped Cones sitting straight UP on top of the horizontal branch!
    emitCedarBarrelCone(bx - 0.24, by + 0.06, bz + 0.02, 0.84, 0.30, 0.08, 'glaucousYoung');
    emitCedarBarrelCone(bx + 0.32, by + 0.08, bz + 0.04, 0.90, 0.33, 0.08, 'matureBranch');
  }

  // ===========================================================================
  // SPECIMEN 5: Enlarged Macro Upright Barrel Cone + Detached Fan-Shaped Cedar Scale
  //             + Broad Triangular Paper-Winged Cedar Seed (9026, 9033.jpg!)
  // Positioned at [3.55, -1.24, 0.18]
  // ===========================================================================
  {
    // Enlarged Macro Mature Upright Cedar Barrel Cone
    emitCedarBarrelCone(3.40, -1.78, 0.18, 1.24, 0.46, 0.06, 'macro');

    // Detached Broad Fan-Shaped Velvety Tan Cedar Cone Scale (exact 9033 #5!)
    const sx = 4.38, sy = -1.46, sz = 0.24;
    for (let ia = 0; ia <= 18; ia++) {
      const t = ia / 18;
      // Narrow claw base flaring smoothly into a broad rounded velvet fan lip!
      const halfW = mix(0.035, 0.24, Math.pow(t, 0.62)) * (t > 0.85 ? (1.0 - (t - 0.85) * 1.4) : 1.0);
      const nAcross = Math.max(2, Math.ceil(halfW / 0.018));
      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sf = ic / Math.max(1, nAcross);
        const isRim = t > 0.88;
        const stripe = 0.88 + 0.18 * Math.sin(sf * 16.0);
        pushPt(
          sx + sf * halfW,
          sy + t * 0.44,
          sz + (1.0 - sf * sf) * 0.035,
          sf * 0.25, 0.15, 0.95,
          (isRim ? 0.26 : mix(0.42, 0.68, t)) * stripe,
          (isRim ? 0.22 : mix(0.28, 0.50, t)) * stripe,
          (isRim ? 0.18 : mix(0.16, 0.30, t)) * stripe,
          0, isRim ? 1 : 4, 0.025, 0.08, 0.5, 0.84
        );
      }
    }

    // Broad Triangular Papery-Winged Cedar Seed right above the detached scale (exact 9033 #6!)
    const wx0 = 4.38, wy0 = -0.84, wz0 = 0.26;
    // Plump solid triangular dark mahogany seed kernel at bottom (zero sparse gaps!)
    for (let ia = 0; ia <= 10; ia++) {
      const t = ia / 10;
      const rK = Math.sin(Math.pow(clamp(t, 0.04, 0.96), 0.75) * Math.PI) * 0.056;
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * Math.PI * 2 + ia * 0.6;
        pushPt(wx0 + Math.cos(a) * rK, wy0 - 0.16 + t * 0.15, wz0 + Math.sin(a) * rK * 0.65,
          Math.cos(a), 0.1, Math.sin(a), 0.34, 0.18, 0.09, 0, 3, 0.026, 0.08, 0.5, 0.84);
      }
    }
    // Wide, 100% solid continuous wedge-shaped amber-tan cedar seed wing (dynamic width density!)
    for (let ia = 0; ia <= 24; ia++) {
      const t = ia / 24;
      const halfW = mix(0.040, 0.19, Math.pow(t, 0.68)) * (t > 0.90 ? (1.0 - (t - 0.90) * 1.2) : 1.0);
      const nAcross = Math.max(3, Math.ceil(halfW / 0.014));
      for (let ic = -nAcross; ic <= nAcross; ic++) {
        const sf = ic / Math.max(1, nAcross);
        const isVein = Math.abs(sf) > 0.82 || Math.abs(sf) < 0.06;
        pushPt(wx0 + sf * halfW + t * 0.035, wy0 - 0.03 + t * 0.38, wz0,
          sf * 0.15, 0.12, 0.98,
          isVein ? 0.68 : 0.84, isVein ? 0.46 : 0.66, isVein ? 0.22 : 0.36,
          0, isVein ? 7 : 4, 0.025, 0.10, 0.5, 0.86);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / CEDAR_ASCII_STRIDE,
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
    float gust = sin(uTime * 1.7 + ph) * 0.65 + sin(uTime * 3.0 - ph * 1.5) * 0.35;
    pos.x += gust * 0.018 * flex;
    pos.z += gust * 0.011 * flex;
  }

  // Authentic Evergreen Montane Cedar Seasonal Shifts:
  //   - Needles (kind=1): Evergreen year-round! Bright fresh spring-mint flush ->
  //                       silvery glaucous blue-green Summer -> rich deep alpine cedar green in Winter!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float winT = smoothstep(0.68, 0.90, uSeason);
    albedo = mix(albedo, vec3(0.22, 0.50, 0.30) * (0.86 + 0.24 * variant), springT * 0.44);
    albedo = mix(albedo, vec3(0.08, 0.24, 0.24) * (0.86 + 0.24 * pSeed), winT * 0.38);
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
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.42, 0.88) : 0.52;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5) ? 44.0 : 32.0;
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

export class MontaneCedarBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: CedarBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedCedarBotany;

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

  public state: CedarBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: CedarBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Montane Cedar Botany Lab');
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

    this.specimen = generateMontaneCedarBotany(20261207);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = CEDAR_ASCII_STRIDE * 4;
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

  public setView(view: CedarSpecimenView): void {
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
    } else if (view === 'rosettes') {
      this.orbitTarget = [-0.46, 0.02, 0.06];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.08;
      this.orbitDist = 3.8;
    } else if (view === 'pollen') {
      this.orbitTarget = [1.58, 0.14, 0.10];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.5;
    } else if (view === 'cones') {
      this.orbitTarget = [3.62, 0.92, 0.14];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.08;
      this.orbitDist = 3.5;
    } else {
      this.orbitTarget = [3.84, -1.16, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.6;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: CedarSeasonPreset): void {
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
