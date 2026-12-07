// PIXELASCIILL Asset Workshop — Botanical Specimen Study #8: Scots Pine (Pinus sylvestris)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Pinus sylvestris Botanical Specimens for visual approval before building the full tree:
//       1. Iconic Two-Tone Scots Pine Bark Log: deeply fissured dark greyish-brown plated lower bark
//          transitioning into flaky, papery, glowing foxy-orange / terracotta-salmon upper bark,
//          full axial micro-jitter (zero scanlines), and closed honey-cream/amber-heartwood caps.
//       2. Glaucous Blue-Green Needle Shoot: scaly orange-brown branchlet bristling with 3D spiraled
//          fascicles of paired, slightly twisted blue-green needles emerging from papery basal sheaths
//          (evergreen across all 4 seasons with subtle Winter deepening & Spring bright tip flush).
//       3. Winter Buds & Spring Candles: scaly pine shoot crowned with a whorl of pointed resinous
//          reddish-brown winter buds + elongating pale silvery-tan Spring candle shoots tipped with
//          tiny erect ruby-pink female conelets.
//       4. Golden-Yellow Spring Male Pollen Cones: dense cluster of ovoid sulfur-yellow pollen cones
//          packed around the base of an elongating candle framed by paired needles + enlarged macro cone.
//       5. Scots Pine Cones & Winged Seed: paired green 1st-year immature cones, closed diamond-faceted
//          tan-brown cone, enlarged macro wide-open flared woody pine cone (solid 3D connected scales,
//          zero floating halos), and a dark oval pine seed with its papery amber-tan wing!

export type PineSpecimenView = 'all' | 'bark' | 'needles' | 'buds' | 'pollen' | 'cones';
export type PineSeasonPreset = 'spring' | 'summer' | 'autumn' | 'winter';

export interface PineBotanyState {
  view: PineSpecimenView;
  season: PineSeasonPreset;
  autoSpin: boolean;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/seed, 1=pine needle, 2=pollen cone/female flower, 3=pine cone),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const PINE_ASCII_STRIDE = 15;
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

export interface GeneratedPineBotany {
  data: Float32Array;
  pointCount: number;
}

export function generateScotsPineBotany(seed = 20261207): GeneratedPineBotany {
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
  // Helper: Scaly Orange-Brown Scots Pine Twig (with raised spiral needle-base scales!)
  // ===========================================================================
  const emitPineTwig = (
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

          // Rough scaly diamond-cushion pine shoot bark (warm foxy orange-brown, 8974, 8979.jpg!)
          const scaleBump = 0.5 + 0.5 * Math.sin(tAll * 46.0 + ang * 4.0) * Math.cos(tAll * 32.0 - ang * 3.0);
          const localR = rad * (0.94 + 0.14 * scaleBump);
          const n = 0.90 + rng() * 0.16;
          const tr = mix(0.36, 0.62, scaleBump) * n;
          const tg = mix(0.20, 0.36, scaleBump) * n;
          const tb = mix(0.10, 0.17, scaleBump) * n;
          const glyphId = scaleBump < 0.35 ? 7 : twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * localR, cy + ny * localR, cz + nz * localR, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.023, rad * 1.18), flex, 0.5, 0.78);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.86 : 0.94;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 0.96, shade * 0.80, shade * 0.54, 0, 0, 0.026, flex, 0.5, 0.82);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Paired Slightly-Twisted Glaucous Blue-Green Scots Pine Needle Fascicle!
  //   (matching 8974, 8975, 8978, 8981.jpg — 2 needles per papery basal sheath!)
  // ===========================================================================
  const emitNeedlePair = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Tiny pale grey-tan papery basal fascicle sheath wrapping the needle pair base!
    for (let sh = 0; sh <= 3; sh++) {
      const st = sh / 3;
      const sx = ox + fx * (st * 0.075);
      const sy = oy + fy * (st * 0.075);
      const sz = oz + fz * (st * 0.075);
      pushPt(sx, sy, sz, u[0], u[1], u[2], 0.64, 0.54, 0.40, 0, 3, 0.022, flex * 0.4, pSeed, 0.78);
    }

    // Two continuous, solid, slightly twisted glaucous blue-green needles (tight 0.011m spacing -> zero beaded gaps!)
    const spreadAng = 0.085 + rng() * 0.055;
    const twistDir = rng() < 0.5 ? 1 : -1;
    const steps = Math.max(28, Math.ceil(length / 0.011));

    for (const side of [-1, 1]) {
      for (let i = 3; i <= steps; i++) {
        const t = i / steps;
        const spread = side * Math.pow(t, 1.08) * length * spreadAng;
        const twist = Math.sin(t * Math.PI * 1.4) * 0.024 * twistDir * side;
        const curve = Math.sin(t * Math.PI) * 0.032;

        const px = ox + fx * (t * length) + u[0] * (spread + curve) + v[0] * twist;
        const py = oy + fy * (t * length) + u[1] * (spread + curve) + v[1] * twist;
        const pz = oz + fz * (t * length) + u[2] * (spread + curve) + v[2] * twist;

        const [nx, ny, nz] = normalize3(u[0] * side * 0.4 + v[0] * 0.4 + fx * 0.3, u[1] * side * 0.4 + v[1] * 0.4 + 0.55, u[2] * side * 0.4 + v[2] * 0.4 + fz * 0.3);

        // Iconic glaucous blue-green Scots Pine needle color (cool teal-sage highlight + deeper pine green!)
        const isGlaucous = (i % 3 === 0);
        const tipBright = 0.78 + 0.28 * t;
        const r = (isGlaucous ? 0.15 : 0.07) * tipBright;
        const g = (isGlaucous ? 0.42 : 0.34) * tipBright;
        const b = (isGlaucous ? 0.33 : 0.17) * tipBright;
        const ptSize = mix(0.027, 0.018, t);
        const glyphId = (i === steps) ? 15 : (i % 2 === 0 ? 7 : 12);
        pushPt(px, py, pz, nx, ny, nz, r, g, b, 1, glyphId, ptSize, flex * (0.4 + 0.6 * t), pSeed, t);
      }
    }
  };

  // ===========================================================================
  // Helper: Resinous Pointed Scots Pine Winter Bud / Silvery-Tan Spring Candle Shoot
  // ===========================================================================
  const emitPineBudOrCandle = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    isCandle = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(24, Math.ceil(length / 0.010));
    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = Math.max(10, Math.ceil((2 * Math.PI * maxRad) / 0.012));
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = isCandle
          ? Math.pow(Math.sin(clamp(t, 0.02, 0.98) * Math.PI), 0.36)
          : (t < 0.28 ? Math.pow(t / 0.28, 0.50) : Math.pow(Math.max(0.01, 1.0 - (t - 0.28) / 0.72), 1.15));
        const rad = maxRad * env;
        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.16;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const scaleDiag = 0.86 + 0.22 * Math.sin(t * 22.0 + ang * 3.0);
        let r: number, g: number, b: number;
        if (isCandle) {
          // Pale silvery-cream / papery tan elongating spring pine candle (8974, 8978.jpg!)
          const isBract = scaleDiag < 0.92;
          r = (isBract ? 0.62 : 0.82) * scaleDiag;
          g = (isBract ? 0.44 : 0.76) * scaleDiag;
          b = (isBract ? 0.28 : 0.62) * scaleDiag;
        } else {
          // Pointed reddish-chestnut resinous winter pine bud with frosty white resin flecks!
          const isResin = rng() < 0.12 && t > 0.35;
          r = isResin ? 0.84 : mix(0.56, 0.42, t) * scaleDiag;
          g = isResin ? 0.80 : mix(0.24, 0.16, t) * scaleDiag;
          b = isResin ? 0.74 : mix(0.11, 0.08, t) * scaleDiag;
        }
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, isCandle ? 4 : 3, 0.022, flex + t * 0.08, 0.5, 0.84);
      }
    }
  };

  // ===========================================================================
  // Helper: Sulfur-Yellow Ovoid Scots Pine Male Pollen Cone (8974, 8975, 8978, 8979.jpg!)
  // ===========================================================================
  const emitPollenCone = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Solid golden-ochre inner core on macro pollen cone so ZERO dark background holes show through!
    if (isMacro) {
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.52);
        const rCore = maxRad * 0.78 * env;
        for (let j = 0; j < 18; j++) {
          const ang = (j / 18) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(ox + fx * (t * length) + nx * rCore, oy + fy * (t * length) + ny * rCore, oz + fz * (t * length) + nz * rCore,
            nx, ny, nz, 0.68, 0.48, 0.08, 2, 3, 0.038, flex, 0.35, 0.82);
        }
      }
    }

    const steps = isMacro ? 48 : 20;
    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = isMacro ? 24 : 12;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.52);
        const rad = maxRad * env;
        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.16;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Plump checkered sulfur-yellow pollen sacs with warm golden-ochre scale seams!
        const sac = 0.5 + 0.5 * Math.sin(t * 28.0 + ang * 4.0) * Math.cos(t * 22.0 - ang * 3.0);
        const r = mix(0.76, 0.98, sac);
        const g = mix(0.56, 0.88, sac);
        const b = mix(0.08, 0.16, sac);
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 2, sac > 0.55 ? 0 : 4, isMacro ? 0.036 : 0.026, flex, 0.35, 0.88);
      }
    }
  };

  // ===========================================================================
  // Helper: Solid 3D Sculpted Scots Pine Cone (Green 1st-Year, Closed Tan, OR Wide-Open Flared Macro!)
  //   (Solid core + 3D connected diamond-faceted woody scales -> ZERO floating halos!)
  // ===========================================================================
  const emitScotsPineCone = (
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    mode: 'green' | 'closed' | 'openMacro'
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const isOpen = mode === 'openMacro';
    const isGreen = mode === 'green';

    // 1. Dense solid dark inner core axis (zero hollow dark voids!)
    const coreSteps = isOpen ? 36 : 26;
    for (let i = 0; i <= coreSteps; i++) {
      const t = i / coreSteps;
      const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.03, 0.97), 0.78) * Math.PI), 0.56);
      const rad = maxRad * (isOpen ? 0.66 : 0.86) * env;
      const around = isOpen ? 24 : 18;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
        const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
        const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
        pushPt(cx + fx * (t * length) + nx * rad, cy + fy * (t * length) + ny * rad, cz + fz * (t * length) + nz * rad,
          nx, ny, nz,
          isGreen ? 0.14 : 0.20,
          isGreen ? 0.29 : 0.11,
          isGreen ? 0.08 : 0.06,
          3, 7, isOpen ? 0.040 : 0.032, flex, 0.5, 0.48);
      }
    }

    // 2. Solid 3D tightly-sculpted diamond-faceted woody cone scales in Fibonacci spiral!
    const nScales = isOpen ? 68 : (isGreen ? 40 : 54);
    for (let s = 0; s < nScales; s++) {
      const t = 0.05 + (s / nScales) * 0.90;
      const env = Math.pow(Math.sin(Math.pow(t, 0.78) * Math.PI), 0.56);
      const ang = s * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const outX = u[0] * ca + v[0] * sa;
      const outY = u[1] * ca + v[1] * sa;
      const outZ = u[2] * ca + v[2] * sa;
      const tanX = -u[0] * sa + v[0] * ca;
      const tanY = -u[1] * sa + v[1] * ca;
      const tanZ = -u[2] * sa + v[2] * ca;

      const rInner = maxRad * (isOpen ? 0.56 : 0.78) * env;
      const rOuter = maxRad * (isOpen ? (1.14 + 0.12 * env) : 1.02) * env;
      const [snx, sny, snz] = normalize3(outX * 0.82 + fx * 0.57, outY * 0.82 + fy * 0.57, outZ * 0.82 + fz * 0.57);

      const radSteps = isOpen ? 6 : 3;
      for (let rd = 1; rd <= radSteps; rd++) {
        const rf = rd / radSteps;
        const rCur = mix(rInner, rOuter, rf);
        const axialTilt = rf * length * (isOpen ? 0.10 : 0.035);
        const scX = cx + fx * (t * length + axialTilt) + outX * rCur;
        const scY = cy + fy * (t * length + axialTilt) + outY * rCur;
        const scZ = cz + fz * (t * length + axialTilt) + outZ * rCur;

        const halfSpan = (rd >= radSteps - 1) ? (isOpen ? 2 : 1) : 1;
        const spanW = (isOpen ? 0.084 : 0.048) * (0.48 + 0.52 * rf) * Math.max(0.55, env);
        for (let k = -halfSpan; k <= halfSpan; k++) {
          const lat = (k / Math.max(1, halfSpan)) * spanW;
          const isUmbo = (rd === radSteps && k === 0);
          let r: number, g: number, b: number;
          if (isGreen) {
            r = isUmbo ? 0.48 : mix(0.18, 0.34, rf);
            g = isUmbo ? 0.56 : mix(0.36, 0.54, rf);
            b = isUmbo ? 0.22 : mix(0.10, 0.16, rf);
          } else if (isOpen) {
            r = isUmbo ? 0.68 : mix(0.28, 0.54, rf);
            g = isUmbo ? 0.56 : mix(0.14, 0.36, rf);
            b = isUmbo ? 0.40 : mix(0.08, 0.22, rf);
          } else {
            r = isUmbo ? 0.70 : mix(0.36, 0.56, rf);
            g = isUmbo ? 0.60 : mix(0.28, 0.44, rf);
            b = isUmbo ? 0.44 : mix(0.18, 0.28, rf);
          }
          pushPt(scX + tanX * lat, scY + tanY * lat, scZ + tanZ * lat,
            snx, sny, snz, r, g, b, 3, isUmbo ? 0 : 3, isOpen ? 0.036 : 0.028, flex, 0.5, mix(0.54, 0.86, rf));
        }
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Iconic Two-Tone Scots Pine Bark Log!
  //   - Lower half: Deeply fissured dark greyish-brown scaly plates
  //   - Upper half: Flaky, papery, glowing FOXY-ORANGE / TERRACOTTA-SALMON bark!
  // Positioned at [-3.65, 0.0, 0.0]
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Warm Honey-Cream Sapwood & Resinous Amber-Red Heartwood End-Grain Caps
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
          const isHeart = rr < radius * 0.52;
          const shade = (0.80 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0,
            shade * (isHeart ? 0.86 : 0.96),
            shade * (isHeart ? 0.54 : 0.82),
            shade * (isHeart ? 0.32 : 0.56),
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.82);
        }
      }
    }

    // 1B. Two-Tone Scots Pine Bark (Lower Plated Dark Grey-Brown -> Upper Flaky Foxy-Orange!)
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        const hFrac = clamp((y - by0) / height, 0, 1);
        // Organic wavy transition line between lower dark plated bark and upper glowing foxy-orange papery bark!
        const transWave = 0.44 + 0.10 * Math.sin(ang * 2.0 + 0.8) + 0.06 * Math.cos(ang * 5.0 - 0.4);
        const orangeT = clamp((hFrac - (transWave - 0.14)) / 0.28, 0, 1);

        // Large irregular puzzle-plate fissures below, peeling papery flakes above
        const w1 = Math.sin(y * 1.6 + ang * 2.0) * 0.65 + Math.cos(y * 2.9 - ang * 3.0) * 0.35;
        const vCrack = Math.abs(Math.sin(ang * 5.2 + w1)) * 0.72 + Math.abs(Math.cos(ang * 10.0 - w1)) * 0.28;
        const pIdx = Math.floor((ang * 5.2 + w1) / Math.PI);
        const hCrack = Math.abs(Math.sin(y * 2.4 + pIdx * 1.9 + Math.sin(ang * 3.0 + y) * 0.6));
        const plateRelief = clamp(Math.min(vCrack, hCrack * 1.30) / 0.32, 0, 1);

        // Irregular papery peeling orange-rust flakes on upper half
        const flakeRaw = Math.sin(y * 5.8 + ang * 3.0 + Math.sin(y * 2.4 - ang * 2.0) * 0.9) * 0.5 + 0.5;
        const flakeEdge = Math.abs(Math.sin(y * 10.5 + Math.sin(ang * 4.0) * 1.1));
        const flake = clamp(flakeRaw * 0.72 + flakeEdge * 0.28, 0, 1);

        const n = 0.90 + rng() * 0.16;
        const localR = radius * (0.945 + mix(0.082 * plateRelief, 0.036 * flake, orangeT));

        // Lower deeply fissured dark charcoal-brown plated bark
        const lowR = mix(0.055, 0.34, plateRelief);
        const lowG = mix(0.045, 0.25, plateRelief);
        const lowB = mix(0.040, 0.19, plateRelief);

        // Upper iconic Scots Pine glowing FOXY-ORANGE / rusty terracotta papery bark!
        const hiR = mix(0.46, 0.92, flake);
        const hiG = mix(0.16, 0.37, flake);
        const hiB = mix(0.06, 0.14, flake);

        const r = mix(lowR, hiR, orangeT) * n;
        const g = mix(lowG, hiG, orangeT) * n;
        const b = mix(lowB, hiB, orangeT) * n;
        const glyphId = (orangeT < 0.5 && plateRelief < 0.34) ? 7 : (flake < 0.32 ? 1 : (flake > 0.66 ? 4 : 3));
        const satinFlag = mix(mix(0.32, 0.66, plateRelief), mix(0.56, 0.82, flake), orangeT);

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Glaucous Blue-Green Scots Pine Needle Shoot (3D Bottlebrush Fascicles!)
  // Positioned at center-left [-0.55, 0.12, 0.0] (matching 8975, 8977, 8978.jpg!)
  // ===========================================================================
  {
    const twigPts: [number, number, number][] = [
      [-0.68, -1.62, -0.04],
      [-0.60, -0.82,  0.02],
      [-0.54,  0.00,  0.05],
      [-0.50,  0.80,  0.04],
      [-0.48,  1.42,  0.02],
    ];
    emitPineTwig(twigPts, 0.064, 0.042, 0.02, 0.16, true, false);
    emitPineBudOrCandle(-0.48, 1.42, 0.02, 0.04, 0.99, 0.04, 0.34, 0.068, 0.16, false);

    // 48 Spiraled 3D Fascicles of Paired Blue-Green Needles (dense iconic Scots Pine bottlebrush!)
    const nFascicles = 72;
    for (let f = 0; f < nFascicles; f++) {
      const t = 0.08 + (f / nFascicles) * 0.88;
      const sx = mix(-0.66, -0.49, t);
      const sy = mix(-1.46,  1.34, t);
      const sz = mix(-0.02,  0.03, Math.sin(t * Math.PI));
      const ang = f * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Needles sweep upward at ~42-55° around the full 360° circumference!
      const pitch = mix(0.68, 1.02, t) + (rng() - 0.5) * 0.14;
      const dx = ca * Math.cos(pitch);
      const dy = Math.sin(pitch);
      const dz = sa * Math.cos(pitch);
      emitNeedlePair(sx + ca * 0.045, sy, sz + sa * 0.045, dx, dy, dz, 0.72 + rng() * 0.16, 0.10 + t * 0.14, rng());
    }
  }

  // ===========================================================================
  // SPECIMEN 3: Winter Buds, Elongating Spring Candles & Tiny Ruby-Pink Female Conelets!
  // Positioned at [1.55, 0.12, 0.10] (matching 8974 top-left, 8975 bottom-left, 8979 center-left!)
  // ===========================================================================
  {
    const budTwigPts: [number, number, number][] = [
      [1.52, -1.68, 0.06],
      [1.54, -0.78, 0.09],
      [1.54,  0.14, 0.10],
    ];
    emitPineTwig(budTwigPts, 0.066, 0.052, 0.02, 0.10, true, false);

    // Lower collar of blue-green needle pairs framing the bud & candle whorl
    for (let f = 0; f < 16; f++) {
      const t = f / 16;
      const ang = f * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      emitNeedlePair(1.53 + ca * 0.055, mix(-1.35, -0.15, t), 0.08 + sa * 0.055,
        ca * 0.80, 0.58, sa * 0.80, 0.62, 0.12, rng());
    }

    // Tall central silvery-tan Spring candle shoot + 2 flanking candles + 2 resinous reddish-brown winter buds!
    emitPineBudOrCandle(1.54, 0.14, 0.10,  0.02, 1.00,  0.04, 1.38, 0.082, 0.14, true);
    emitPineBudOrCandle(1.54, 0.12, 0.10, -0.46, 0.88,  0.12, 0.92, 0.068, 0.14, true);
    emitPineBudOrCandle(1.54, 0.12, 0.10,  0.46, 0.88, -0.10, 0.88, 0.066, 0.14, true);
    emitPineBudOrCandle(1.54, 0.10, 0.10, -0.62, 0.72, -0.32, 0.44, 0.072, 0.10, false);
    emitPineBudOrCandle(1.54, 0.10, 0.10,  0.60, 0.74,  0.32, 0.44, 0.072, 0.10, false);

    // Pair of solid, densely sculpted ruby-crimson female pine conelets mounted on short woody stalks atop the candle!
    for (const side of [-1, 1]) {
      const sx = 1.57 + side * 0.03;
      const sy = 1.49;
      const sz = 0.14;
      const fx = 1.57 + side * 0.11;
      const fy = 1.60;
      const fz = 0.15;
      // Short woody stalk connecting conelet cleanly to candle tip
      for (let st = 0; st <= 5; st++) {
        const t = st / 5;
        pushPt(mix(sx, fx, t), mix(sy, fy - 0.08, t), mix(sz, fz, t),
          side * 0.5, 0.5, 0.7, 0.52, 0.34, 0.22, 0, 3, 0.024, 0.17, 0.5, 0.80);
      }
      // Solid 3D ovoid ruby-crimson mini-cone (14 axial rings x 12 radial pts -> zero floating pink dots!)
      for (let ir = 0; ir <= 14; ir++) {
        const t = ir / 14;
        const env = Math.pow(Math.sin(clamp(t, 0.04, 0.96) * Math.PI), 0.56);
        const rad = 0.076 * env;
        const py = fy - 0.09 + t * 0.18;
        for (let j = 0; j < 12; j++) {
          const ang = (j / 12) * Math.PI * 2 + ir * 0.618;
          const nx = Math.cos(ang), nz = Math.sin(ang);
          const scaleTip = ((ir + j) % 2 === 0);
          pushPt(fx + nx * rad, py, fz + nz * rad, nx, (t - 0.5) * 0.6, nz,
            scaleTip ? 0.78 : 0.54, scaleTip ? 0.16 : 0.09, scaleTip ? 0.26 : 0.18,
            2, scaleTip ? 0 : 3, 0.026, 0.18, 0.3, 0.86);
        }
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 4: Sulfur-Yellow Spring Male Pollen Cone Cluster + Macro Pollen Cone!
  // Positioned at [3.55, 1.05, 0.12] (matching 8974, 8975, 8978, 8979.jpg!)
  // ===========================================================================
  {
    const px0 = 3.44, py0 = 0.38, pz0 = 0.12;
    emitPineTwig([[px0, py0 - 0.48, pz0], [px0, py0 + 0.16, pz0]], 0.056, 0.044, 0.04, 0.10, true, false);
    // Elongating pale-tan candle rising out the top of the golden pollen-cone cluster!
    emitPineBudOrCandle(px0, py0 + 0.16, pz0, 0.03, 1.00, 0.04, 1.18, 0.058, 0.14, true);

    // Framing collar of paired blue-green needles beneath the pollen cones
    for (let f = 0; f < 10; f++) {
      const ang = (f / 10) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      emitNeedlePair(px0 + ca * 0.05, py0 - 0.14, pz0 + sa * 0.05, ca * 0.88, 0.46, sa * 0.88, 0.56, 0.12, rng());
    }

    // 22 Ovoid Sulfur-Yellow Male Pollen Cones packed tightly in a 3D spiral around the candle base!
    for (let c = 0; c < 22; c++) {
      const t = c / 22;
      const ang = c * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const cy = py0 + 0.12 + t * 0.74;
      emitPollenCone(px0 + ca * 0.05, cy, pz0 + sa * 0.05, ca * 0.72, 0.68, sa * 0.72, 0.24, 0.075, 0.12 + t * 0.08, false);
    }

    // Enlarged Macro Single Sulfur-Yellow Pollen Cone standing beside the cluster!
    emitPollenCone(4.42, 0.62, 0.22, 0.05, 0.99, 0.06, 0.92, 0.25, 0.12, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Scots Pine Cones (Green 1st-Year Pair + Closed Tan Cone +
  //             Macro Wide-Open Flared Woody Cone + Winged Pine Samara Seed!)
  // Positioned at [3.55, -1.16, 0.18] (matching 8974, 8975, 8979, 8981.jpg!)
  // ===========================================================================
  {
    const cx0 = 3.34, cy0 = -0.78, cz0 = 0.18;
    emitPineTwig([[cx0 - 0.44, cy0 + 0.18, cz0 - 0.04], [cx0 + 0.18, cy0 - 0.06, cz0 + 0.02]], 0.056, 0.042, 0.04, 0.10, true, true);

    // Pair of plump green 1st-year immature Scots Pine cones
    emitScotsPineCone(cx0 - 0.26, cy0 + 0.06, cz0 + 0.10, -0.35, -0.92,  0.18, 0.44, 0.19, 0.14, 'green');
    emitScotsPineCone(cx0 - 0.02, cy0 + 0.02, cz0 - 0.14, -0.12, -0.94, -0.28, 0.42, 0.18, 0.14, 'green');

    // Closed diamond-faceted tan-brown 2nd-year cone hanging right beside them
    emitScotsPineCone(cx0 + 0.16, cy0 - 0.06, cz0 + 0.16,  0.22, -0.94,  0.22, 0.74, 0.26, 0.16, 'closed');

    // Enlarged Macro Wide-Open Flared Woody Brown Scots Pine Cone (solid 3D connected scales, 8981.jpg!)
    const mx = 4.38, my = -1.60, mz = 0.24;
    emitScotsPineCone(mx, my, mz, 0.04, 0.99, 0.08, 0.92, 0.36, 0.10, 'openMacro');

    // Winged Scots Pine Seed (dark oval seed tucked inside a translucent papery amber-tan wing, 8974 & 8979 g!)
    const sx0 = 4.38, sy0 = -0.44, sz0 = 0.28;
    // Oval dark brown pine seed nut
    for (let k = 0; k < 14; k++) {
      const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 14));
      const th = k * 2.39996;
      pushPt(sx0 + Math.sin(phi) * Math.cos(th) * 0.048, sy0 - 0.12 + Math.cos(phi) * 0.072, sz0 + Math.sin(phi) * Math.sin(th) * 0.036,
        Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
        0.24, 0.14, 0.08, 0, 0, 0.024, 0.10, 0.5, 0.82);
    }
    // Delicate papery amber-tan asymmetric pine seed wing!
    for (let ia = 0; ia <= 16; ia++) {
      const t = ia / 16;
      const w = Math.sin(Math.pow(t, 0.70) * Math.PI) * 0.12;
      for (let ic = -3; ic <= 3; ic++) {
        const s = ic / 3;
        const wx = sx0 + s * w + Math.sin(t * Math.PI) * 0.04;
        const wy = sy0 - 0.06 + t * 0.38;
        const isVein = Math.abs(s) > 0.72 || ic === 0;
        pushPt(wx, wy, sz0, 0, 0.1, 0.99,
          isVein ? 0.76 : 0.88, isVein ? 0.56 : 0.76, isVein ? 0.28 : 0.46,
          0, isVein ? 7 : 4, 0.021, 0.12, 0.5, 0.86);
      }
    }
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / PINE_ASCII_STRIDE,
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

  // Authentic Evergreen Pinus sylvestris Seasonal Nuance:
  //   - Evergreen Needles (kind=1): NEVER drop! Spring fresh bright teal-green flush ->
  //                                 Summer classic glaucous blue-green -> Autumn/Winter rich deep blue-pine!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float winT = smoothstep(0.68, 0.90, uSeason);
    albedo = mix(albedo, vec3(0.20, 0.52, 0.24) * (0.86 + 0.24 * variant), springT * 0.45);
    albedo = mix(albedo, vec3(0.08, 0.26, 0.20) * (0.86 + 0.24 * pSeed), winT * 0.42);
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

export class ScotsPineBotanyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: PineBotanyState) => void;

  private bgProg: WebGLProgram;
  private specProg: WebGLProgram;
  private atlas: WebGLTexture;

  private bgVao: WebGLVertexArrayObject;
  private specVao: WebGLVertexArrayObject;
  private specVbo: WebGLBuffer;
  private specimen: GeneratedPineBotany;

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

  public state: PineBotanyState = {
    view: 'all',
    season: 'summer',
    autoSpin: false,
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: PineBotanyState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Scots Pine Botany Lab');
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

    this.specimen = generateScotsPineBotany(20261207);
    this.uploadSpecimen();
    this.setView('all');
    this.bindControls();
  }

  private uploadSpecimen(): void {
    const gl = this.gl;
    const stride = PINE_ASCII_STRIDE * 4;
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

  public setView(view: PineSpecimenView): void {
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
    } else if (view === 'needles') {
      this.orbitTarget = [-0.55, 0.12, 0.04];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.3;
    } else if (view === 'buds') {
      this.orbitTarget = [1.54, 0.12, 0.10];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.0;
    } else if (view === 'pollen') {
      this.orbitTarget = [3.88, 0.92, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.9;
    } else {
      this.orbitTarget = [3.84, -1.12, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 3.9;
    }
    this.onUpdate?.(this.state);
  }

  public setSeason(s: PineSeasonPreset): void {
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
