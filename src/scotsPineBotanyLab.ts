// PIXELASCIILL Asset Workshop — Botanical Specimen Study #8: Scots Pine (Pinus sylvestris)
// 100% Pure 3D ASCII Botanical Component Lab (following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on specimens: 15-float (60-byte) stride Pure 3D ASCII point cloud,
//     shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells at macro zoom.
//   - Complete Pinus sylvestris Botanical Specimens for visual approval before building the full tree:
//       1. Iconic Two-Tone Scots Pine Bark Log: thick deeply-fissured dark greyish-brown blocky lower
//          plates transitioning organically upward into flaking, papery glowing foxy orange-red /
//          terracotta upper bark, full axial micro-jitter (zero scanlines) & creamy-amber resinous
//          pine end-grain caps with concentric growth rings.
//       2. Evergreen Needle Fascicle Shoot: cinnamon-brown scaly shoot densely clothed in 3D spiral
//          paired (2-needle) fascicles wrapped in papery basal sheaths — stiff, slightly twisted
//          glaucous blue-green needles (evergreen across all 4 seasons with crisp winter blue-teal tone).
//       3. Winter Whorled Resinous Bud Shoot: pale-scaled pine twig crowned by Pinus sylvestris's
//          signature whorled cluster of plump pointed reddish-brown winter buds glazed with silvery-white
//          resin droplets (central terminal bud ringed by 5 lateral whorl buds).
//       4. Spring Flowering Candle Shoot: elongating pale-green spring candle collared at its base by
//          a dense cluster of ovoid sulfur-yellow male pollen cones, topped by tiny erect crimson-pink
//          female conelets, plus an enlarged macro pollen cone (axial micro-jitter -> zero disc rings).
//       5. Woody Scots Pine Cone Cluster & Winged Seed: pair of stalked ovoid-conical woody pine cones
//          with Fibonacci-spiraled diamond-tipped scales, plus an enlarged 100% solid 3D macro open
//          Scots Pine cone (connected woody wedge-scales, zero floating halos) & papery winged pine seed!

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
//   loc3: aAttr  (vec4) -> kind(0=bark/twig/bud/seed, 1=pine needle, 2=pollen/female conelet, 3=woody pine cone),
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
  // Helper: Solid Continuous Woody Stalk / Needle Segment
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
        pushPt(cx, cy, cz, u[0], u[1], u[2], r, g, b, kind, 7, Math.max(0.018, radius * 2.1), flex, pSeed, 0.80);
      } else {
        for (let j = 0; j < 5; j++) {
          const ang = (j / 5) * Math.PI * 2 + i * 0.618;
          const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
          const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
          const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
          pushPt(cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, r, g, b, kind, 3, Math.max(0.022, radius * 1.4), flex, pSeed, 0.80);
        }
      }
    }
  };

  // ===========================================================================
  // Helper: Scaly Cinnamon-Tan / Greenish-Tan Scots Pine Shoot (closed creamy cap!)
  // ===========================================================================
  const emitPineShoot = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    flexStart: number, flexEnd: number,
    isSpringCandle = false,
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
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.10;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          // Diamond scale-scar texture along pine twigs
          const scaleBump = 0.5 + 0.5 * Math.sin(tAll * 34.0 + ang * 4.0) * Math.cos(tAll * 22.0 - ang * 3.0);
          const n = 0.90 + rng() * 0.16;
          let tr: number, tg: number, tb: number;
          if (isSpringCandle) {
            // Pale greenish-cream / silvery-tan elongating spring candle
            tr = mix(0.56, 0.72, scaleBump) * n;
            tg = mix(0.64, 0.74, scaleBump) * n;
            tb = mix(0.36, 0.44, scaleBump) * n;
          } else {
            // Warm cinnamon-ochre / greyish-tan scaly Scots Pine shoot
            tr = mix(0.42, 0.62, scaleBump) * n;
            tg = mix(0.28, 0.42, scaleBump) * n;
            tb = mix(0.18, 0.26, scaleBump) * n;
          }
          const localR = rad * (0.96 + 0.08 * scaleBump);
          const glyphId = twigGlyphs[Math.floor(rng() * twigGlyphs.length)];
          pushPt(cx + nx * localR, cy + ny * localR, cz + nz * localR, nx, ny, nz, tr, tg, tb, 0, glyphId, Math.max(0.022, rad * 1.22), flex, 0.5, 0.80);
        }
      }
    }

    const emitCap = (p: [number, number, number], rCap: number, dirY: number, flex: number) => {
      for (let ir = 0; ir <= 3; ir++) {
        const rr = (ir / 3) * rCap;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.018));
        for (let jp = 0; jp < nPts; jp++) {
          const ang = (jp / nPts) * Math.PI * 2;
          const shade = rr < rCap * 0.35 ? 0.92 : 0.82;
          pushPt(p[0] + Math.cos(ang) * rr, p[1], p[2] + Math.sin(ang) * rr,
            0, dirY, 0, shade * 0.98, shade * 0.86, shade * 0.60, 0, 0, 0.025, flex, 0.5, 0.82);
        }
      }
    };
    if (capBottom) emitCap(pts[0], rStart, -1.0, flexStart);
    if (capTop) emitCap(pts[pts.length - 1], rEnd, 1.0, flexEnd);
  };

  // ===========================================================================
  // Helper: Paired (2-Needle) Twisted Glaucous Blue-Green Scots Pine Fascicle!
  //   (Every Pinus sylvestris needle bundle has a tiny papery basal sheath + 2 stiff
  //    slightly diverging, gently twisting blue-green needles!)
  // ===========================================================================
  const emitNeedleFascicle = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number,
    flex: number,
    pSeed: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // Tiny papery greyish-brown basal fascicle sheath (0..12% of length)
    const sheathLen = length * 0.13;
    const sx = ox + fx * sheathLen;
    const sy = oy + fy * sheathLen;
    const sz = oz + fz * sheathLen;
    emitSolidStem(ox, oy, oz, sx, sy, sz, 0.012, 0.56, 0.46, 0.34, 0, flex * 0.4, flex * 0.5, pSeed);

    // 2 stiff slightly diverging, gently twisted blue-green Scots Pine needles!
    const spreadAng = rng() * Math.PI * 2;
    const [spX, spY, spZ] = [
      u[0] * Math.cos(spreadAng) + v[0] * Math.sin(spreadAng),
      u[1] * Math.cos(spreadAng) + v[1] * Math.sin(spreadAng),
      u[2] * Math.cos(spreadAng) + v[2] * Math.sin(spreadAng),
    ];
    const [twX, twY, twZ] = [
      -u[0] * Math.sin(spreadAng) + v[0] * Math.cos(spreadAng),
      -u[1] * Math.sin(spreadAng) + v[1] * Math.cos(spreadAng),
      -u[2] * Math.sin(spreadAng) + v[2] * Math.cos(spreadAng),
    ];

    const steps = Math.max(14, Math.ceil((length - sheathLen) / 0.022));
    for (const side of [-1, 1]) {
      const nLen = (length - sheathLen) * (0.94 + rng() * 0.12);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Subtle V-divergence + gentle spiral twist characteristic of Pinus sylvestris needles
        const div = side * (0.012 + t * 0.085);
        const twist = Math.sin(t * Math.PI * 1.4) * 0.022 * side;
        const px = sx + fx * (t * nLen) + spX * div + twX * twist;
        const py = sy + fy * (t * nLen) + spY * div + twY * twist;
        const pz = sz + fz * (t * nLen) + spZ * div + twZ * twist;

        const [nx, ny, nz] = normalize3(
          spX * side * 0.45 + twX * 0.35 + fx * 0.20,
          spY * side * 0.45 + twY * 0.35 + fy * 0.20 + 0.35,
          spZ * side * 0.45 + twZ * 0.35 + fz * 0.20
        );

        // Signature glaucous blue-green Scots Pine needle color (silvery stomatal lines on inner face!)
        const isStomatalGlint = (i % 3 === 0);
        const shade = 0.72 + 0.32 * t + (rng() - 0.5) * 0.06;
        const r = (isStomatalGlint ? 0.16 : 0.075) * shade;
        const g = (isStomatalGlint ? 0.42 : 0.310) * shade;
        const b = (isStomatalGlint ? 0.34 : 0.195) * shade;
        const glyphId = (i === steps) ? 15 : (i % 2 === 0 ? 7 : 12);
        const ptSize = mix(0.024, 0.015, Math.pow(t, 1.4));
        pushPt(px, py, pz, nx, ny, nz, r, g, b, 1, glyphId, ptSize, mix(flex * 0.5, flex, t), pSeed, clamp(t, 0, 1));
      }
    }
  };

  // ===========================================================================
  // Helper: Resinous Pointed Ovoid-Conical Reddish-Brown Scots Pine Winter Bud!
  //   (coated in pale silvery-white waxy resin streaks — zero concentric rings!)
  // ===========================================================================
  const emitPineWinterBud = (
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);
    const steps = Math.max(22, Math.ceil(length / 0.010));
    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      const around = Math.max(10, Math.ceil((2 * Math.PI * maxRad) / 0.012));
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = t < 0.30 ? Math.pow(t / 0.30, 0.48) : Math.pow(Math.max(0.01, 1.0 - (t - 0.30) / 0.70), 1.15);
        const rad = maxRad * env;
        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.14;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        // Resinous pale silvery-white waxy glaze frosting the reddish-brown scales!
        const resinWave = Math.sin(t * 14.0 + ang * 3.0) * Math.cos(t * 9.0 - ang * 2.0);
        const isResin = (t > 0.25 && resinWave > 0.42);
        const r = isResin ? 0.82 : mix(0.54, 0.38, t);
        const g = isResin ? 0.78 : mix(0.24, 0.15, t);
        const b = isResin ? 0.70 : mix(0.12, 0.08, t);
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 0, isResin ? 4 : 3, 0.022, flex, 0.5, isResin ? 0.90 : 0.82);
      }
    }
  };

  // ===========================================================================
  // Helper: Ovoid Sulfur-Yellow Scots Pine Male Pollen Cone (axial micro-jitter!)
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
    const steps = isMacro ? 44 : 20;
    const around = isMacro ? 20 : 12;

    for (let i = 0; i <= steps; i++) {
      const tBase = i / steps;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + ((rng() - 0.5) * 0.85) / steps, 0.0, 1.0);
        const env = Math.pow(Math.sin(clamp(t, 0.03, 0.97) * Math.PI), 0.52);
        const rad = maxRad * env;
        const ang = (j / around) * Math.PI * 2 + i * 0.618 + (rng() - 0.5) * 0.16;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = u[0] * ca + v[0] * sa;
        const ny = u[1] * ca + v[1] * sa;
        const nz = u[2] * ca + v[2] * sa;

        const scalePattern = Math.sin(t * 28.0 + ang * 4.0) * Math.cos(t * 20.0 - ang * 3.0);
        const isCrevice = scalePattern < -0.35;
        const r = isCrevice ? 0.74 : 0.96;
        const g = isCrevice ? 0.58 : 0.88;
        const b = isCrevice ? 0.14 : 0.24;
        pushPt(ox + fx * (t * length) + nx * rad, oy + fy * (t * length) + ny * rad, oz + fz * (t * length) + nz * rad,
          nx, ny, nz, r, g, b, 2, isCrevice ? 3 : 4, isMacro ? 0.030 : 0.023, flex, 0.3, 0.88);
      }
    }
  };

  // ===========================================================================
  // Helper: 100% Solid 3D Woody Ovoid-Conical Scots Pine Cone (Connected Wedge-Scales!)
  //   (Fibonacci-spiraled diamond-tipped woody scales with raised pale-tan umbo — ZERO floating halos!)
  // ===========================================================================
  const emitScotsPineCone = (
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
    length: number, maxRad: number,
    flex: number,
    isOpen = true,
    isMacro = false
  ) => {
    const [fx, fy, fz] = normalize3(dx, dy, dz);
    const { u, v } = tangentFrame(fx, fy, fz);

    // 1. Solid dark-umber ovoid-conical woody core (100% opaque from every angle)
    const coreSteps = isMacro ? 34 : 20;
    for (let i = 0; i <= coreSteps; i++) {
      const t = i / coreSteps;
      // Classic asymmetric ovoid-conical pine cone silhouette (widest at t ~ 0.34, tapering to conical tip!)
      const env = Math.pow(Math.sin(Math.pow(clamp(t, 0.02, 0.98), 0.76) * Math.PI), 0.56);
      const rad = maxRad * (isOpen ? 0.70 : 0.84) * env;
      const around = isMacro ? 22 : 14;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + i * 0.618;
        const nx = u[0] * Math.cos(ang) + v[0] * Math.sin(ang);
        const ny = u[1] * Math.cos(ang) + v[1] * Math.sin(ang);
        const nz = u[2] * Math.cos(ang) + v[2] * Math.sin(ang);
        pushPt(cx + fx * (t * length) + nx * rad, cy + fy * (t * length) + ny * rad, cz + fz * (t * length) + nz * rad,
          nx, ny, nz, 0.17, 0.11, 0.08, 3, 7, isMacro ? 0.036 : 0.028, flex, 0.5, 0.48);
      }
    }

    // 2. Solid 3D connected woody wedge-scales radiating smoothly FROM core OUT to diamond apophysis + raised umbo!
    const nScales = isMacro ? 64 : 36;
    for (let s = 0; s < nScales; s++) {
      const t = 0.05 + (s / nScales) * 0.90;
      const env = Math.pow(Math.sin(Math.pow(t, 0.76) * Math.PI), 0.56);
      const ang = s * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const outX = u[0] * ca + v[0] * sa;
      const outY = u[1] * ca + v[1] * sa;
      const outZ = u[2] * ca + v[2] * sa;
      const tanX = -u[0] * sa + v[0] * ca;
      const tanY = -u[1] * sa + v[1] * ca;
      const tanZ = -u[2] * sa + v[2] * ca;

      const rInner = maxRad * 0.64 * env;
      const rOuter = maxRad * (isOpen ? 1.06 : 0.94) * env;
      const [snx, sny, snz] = normalize3(outX * 0.84 + fx * 0.54, outY * 0.84 + fy * 0.54, outZ * 0.84 + fz * 0.54);

      const radSteps = isMacro ? 3 : 2;
      for (let rd = 1; rd <= radSteps; rd++) {
        const rf = rd / radSteps;
        const rCur = mix(rInner, rOuter, rf);
        const axialTilt = rf * length * (isOpen ? 0.055 : 0.075);
        const scX = cx + fx * (t * length + axialTilt) + outX * rCur;
        const scY = cy + fy * (t * length + axialTilt) + outY * rCur;
        const scZ = cz + fz * (t * length + axialTilt) + outZ * rCur;

        const halfSpan = (rd === radSteps) ? (isMacro ? 2 : 1) : 1;
        const spanW = (isMacro ? 0.068 : 0.042) * (0.45 + 0.55 * rf) * Math.max(0.50, env);
        for (let k = -halfSpan; k <= halfSpan; k++) {
          const lat = (k / Math.max(1, halfSpan)) * spanW;
          const isUmbo = (rd === radSteps && k === 0);
          const shade = mix(0.64, 1.08, rf) * (Math.abs(k) === halfSpan ? 0.84 : 1.04);
          // Warm greyish-umber woody scales with pale grey-tan raised central umbo!
          const cr = (isUmbo ? 0.56 : 0.38) * shade;
          const cg = (isUmbo ? 0.44 : 0.28) * shade;
          const cb = (isUmbo ? 0.34 : 0.20) * shade;
          pushPt(scX + tanX * lat, scY + tanY * lat, scZ + tanZ * lat,
            snx, sny, snz, cr, cg, cb, 3, isUmbo ? 4 : (rd === radSteps ? 3 : 1),
            isMacro ? 0.033 : 0.026, flex, 0.5, mix(0.54, 0.86, rf));
        }
      }
    }
  };

  // ===========================================================================
  // SPECIMEN 1: Iconic Two-Tone Scots Pine Bark Log!
  //   - Lower half: Thick deeply-fissured dark greyish-brown blocky bark plates
  //   - Upper half: Flaky papery glowing FOXY ORANGE-RED / TERRACOTTA upper bark!
  // Positioned at [-3.65, 0.0, 0.0] (full axial micro-jitter -> zero scanlines!)
  // ===========================================================================
  {
    const bx = -3.65, by0 = -2.05, height = 4.10, radius = 0.72;
    const stepY = 0.028;
    const nY = Math.ceil(height / stepY);
    const around = 104;

    // 1A. Closed Resinous Creamy-Amber Pine Wood End-Grain Caps with Heartwood Rings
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
          const shade = (isHeart ? 0.74 : 0.90) * (0.88 + 0.16 * ringBand);
          pushPt(bx + Math.cos(ang) * rr, capY, Math.sin(ang) * rr,
            0.0, capNy, 0.0,
            shade * (isHeart ? 0.98 : 1.00),
            shade * (isHeart ? 0.64 : 0.84),
            shade * (isHeart ? 0.36 : 0.56),
            0, ringBand > 0.5 ? 4 : 3, 0.052, 0.0, 0.5, 0.82);
        }
      }
    }

    // 1B. Two-Tone Scots Pine Bark: Deeply Fissured Dark Grey-Brown Base -> Glowing Foxy Orange-Red Upper Plates!
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = by0 + (iy / nY) * height;
      const ringPhase = iy * 0.6180339887 * Math.PI * 2;

      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.025;
        const y = clamp(yBase + (rng() - 0.5) * stepY * 0.90, by0, by0 + height);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        // Organic uneven transition line between lower dark plated bark & upper foxy orange-red flaky bark!
        const transY = by0 + height * (0.46 + 0.09 * Math.sin(ang * 2.0 + 0.5) + 0.05 * Math.cos(ang * 5.0 - 0.8));
        const upperT = clamp((y - transY) / 0.55, 0, 1);

        // Deep blocky lower fissures + thinner irregular flaky papery scales on upper orange bark
        const w1 = Math.sin(y * 1.7 + ang * 2.0) * 0.65 + Math.cos(y * 3.1 - ang * 3.0) * 0.38;
        const vCrack = Math.abs(Math.sin(ang * 5.5 + w1)) * 0.72 + Math.abs(Math.cos(ang * 11.0 - w1 * 1.2)) * 0.28;
        const pIdx = Math.floor((ang * 5.5 + w1) / Math.PI);
        const hCrack = Math.abs(Math.sin(y * 2.8 + pIdx * 2.2 + Math.sin(ang * 4.0 + y) * 0.65));
        const plateRelief = clamp(Math.min(vCrack, hCrack * 1.30) / 0.34, 0, 1);

        // Thin papery flaking scales on upper orange trunk
        const flake = clamp(Math.sin(y * 6.5 + ang * 7.0 + Math.sin(y * 3.0) * 1.2) * 0.5 + 0.5, 0, 1);

        const n = 0.90 + rng() * 0.16;
        let localR = radius * (0.945 + 0.070 * mix(plateRelief, 0.55 + 0.35 * flake, upperT));

        // Lower dark grey-brown / warm umber plates
        const lowR = mix(0.08, 0.36, plateRelief);
        const lowG = mix(0.06, 0.27, plateRelief);
        const lowB = mix(0.05, 0.22, plateRelief);

        // Upper iconic glowing FOXY ORANGE-RED / TERRACOTTA flaky Scots Pine bark!
        const hiR = mix(0.42, 0.86, 0.35 + 0.65 * flake);
        const hiG = mix(0.18, 0.42, 0.35 + 0.65 * flake);
        const hiB = mix(0.09, 0.18, 0.35 + 0.65 * flake);

        const r = mix(lowR, hiR, upperT) * n;
        const g = mix(lowG, hiG, upperT) * n;
        const b = mix(lowB, hiB, upperT) * n;
        const glyphId = (upperT < 0.5 && plateRelief < 0.34) ? 7 : (flake > 0.62 ? 4 : 3);
        const satinFlag = mix(mix(0.36, 0.70, plateRelief), mix(0.62, 0.84, flake), upperT);

        pushPt(bx + ca * localR, y, sa * localR, ca, 0.0, sa, r, g, b, 0, glyphId, 0.062, 0.0, 0.5, satinFlag);
      }
    }
  }

  // ===========================================================================
  // SPECIMEN 2: Evergreen Twisted Blue-Green Paired-Needle Fascicle Shoot!
  // Positioned at center-left [-0.55, 0.12, 0.0]
  // ===========================================================================
  {
    const shootPts: [number, number, number][] = [
      [-0.78, -1.62, -0.04],
      [-0.64, -0.80,  0.02],
      [-0.56,  0.05,  0.05],
      [-0.48,  0.88,  0.03],
      [-0.44,  1.42,  0.00],
    ];
    emitPineShoot(shootPts, 0.052, 0.034, 0.03, 0.20, false, true, false);
    // Resinous terminal bud at apex of needle shoot
    emitPineWinterBud(-0.44, 1.42, 0.00, 0.08, 0.99, 0.04, 0.32, 0.068, 0.20);

    // 48 densely spiraled 2-needle glaucous blue-green fascicles clothing the upper 75% of the shoot!
    const nFascicles = 48;
    for (let i = 0; i < nFascicles; i++) {
      const f = i / (nFascicles - 1);
      const segPos = 0.22 + f * 0.76; // bare scaly base -> plush evergreen bottlebrush top!
      const idx = Math.min(shootPts.length - 2, Math.floor(segPos * (shootPts.length - 1)));
      const lt = segPos * (shootPts.length - 1) - idx;
      const sx = mix(shootPts[idx][0], shootPts[idx + 1][0], lt);
      const sy = mix(shootPts[idx][1], shootPts[idx + 1][1], lt);
      const sz = mix(shootPts[idx][2], shootPts[idx + 1][2], lt);

      const az = i * 2.39996;
      // Needles sweep outward & upward at 32°-58° along the shoot
      const upPitch = mix(0.42, 0.92, f) + (rng() - 0.5) * 0.14;
      const ndx = Math.cos(az) * Math.cos(upPitch);
      const ndy = Math.sin(upPitch);
      const ndz = Math.sin(az) * Math.cos(upPitch);
      const nLen = mix(0.76, 0.62, f) * (0.90 + rng() * 0.20);
      emitNeedleFascicle(sx + Math.cos(az) * 0.035, sy, sz + Math.sin(az) * 0.035,
        ndx, ndy, ndz, nLen, 0.14 + f * 0.18, (i % 13) / 13);
    }
  }

  // ===========================================================================
  // SPECIMEN 3: Winter Whorled Resinous Bud Shoot!
  // Positioned at [1.55, 0.12, 0.10] (central dominant leader bud + 5 whorled lateral buds!)
  // ===========================================================================
  {
    const budTwigPts: [number, number, number][] = [
      [1.50, -1.68, 0.05],
      [1.54, -0.78, 0.08],
      [1.52,  0.12, 0.10],
      [1.55,  0.96, 0.08],
    ];
    emitPineShoot(budTwigPts, 0.068, 0.056, 0.02, 0.14, false, true, false);

    // Central dominant resinous terminal bud!
    emitPineWinterBud(1.55, 0.96, 0.08, 0.02, 1.00, 0.04, 0.62, 0.125, 0.15);

    // 5 smaller resinous lateral buds arranged in Pinus sylvestris's classic star-whorl around the apex!
    for (let w = 0; w < 5; w++) {
      const ang = (w / 5) * Math.PI * 2 + 0.3;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      emitPineWinterBud(1.55 + ca * 0.065, 0.88, 0.08 + sa * 0.065,
        ca * 0.68, 0.72, sa * 0.68, 0.42, 0.092, 0.14);
    }

    // Sparse lower paired needles left near the base of the winter shoot for botanical scale!
    for (let n = 0; n < 10; n++) {
      const ang = n * 2.39996;
      const py = -1.15 + n * 0.16;
      emitNeedleFascicle(1.52 + Math.cos(ang) * 0.055, py, 0.08 + Math.sin(ang) * 0.055,
        Math.cos(ang) * 0.82, 0.56, Math.sin(ang) * 0.82, 0.54, 0.08, n / 10);
    }
  }

  // ===========================================================================
  // SPECIMEN 4: Spring Flowering Candle Shoot (Clustered Sulfur-Yellow Male Pollen Cones
  //             + Tiny Erect Crimson-Pink Female Conelets + Enlarged Macro Pollen Cone!)
  // Positioned at [3.55, 1.05, 0.12]
  // ===========================================================================
  {
    const fx = 3.36, fy = 0.25, fz = 0.12;
    // Woody base twig -> elongating pale-green spring candle rising straight upward!
    emitPineShoot([[fx, fy - 0.10, fz], [fx, fy + 0.55, fz]], 0.052, 0.044, 0.03, 0.08, false, true, false);
    emitPineShoot([[fx, fy + 0.55, fz], [fx + 0.02, fy + 1.48, fz]], 0.044, 0.028, 0.08, 0.18, true, false, true);

    // Dense collar of 14 ovoid sulfur-yellow male pollen cones clustered around the base of the spring candle!
    for (let p = 0; p < 14; p++) {
      const ang = p * 2.39996;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const py = fy + 0.42 + (p / 14) * 0.44;
      emitPollenCone(fx + ca * 0.045, py, fz + sa * 0.045,
        ca * 0.84, 0.54, sa * 0.84, 0.28, 0.086, 0.12, false);
    }

    // 2 tiny erect crimson-pink / ruby-magenta 1st-year female conelets perched right at the candle tip!
    for (const side of [-1, 1]) {
      const fcx = fx + 0.02 + side * 0.075;
      const fcy = fy + 1.50;
      const fcz = fz + side * 0.03;
      emitSolidStem(fx + 0.02, fy + 1.46, fz, fcx, fcy, fcz, 0.012, 0.46, 0.54, 0.28, 0, 0.16, 0.18, 0.5);
      for (let k = 0; k < 22; k++) {
        const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 22));
        const th = k * 2.39996;
        pushPt(fcx + Math.sin(phi) * Math.cos(th) * 0.072, fcy + 0.08 + Math.cos(phi) * 0.105, fcz + Math.sin(phi) * Math.sin(th) * 0.072,
          Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
          0.76, 0.14, 0.28, 2, 0, 0.025, 0.18, 0.3, 0.86);
      }
    }

    // Enlarged Macro Single Sulfur-Yellow Scots Pine Male Pollen Cone standing upright beside the shoot!
    emitSolidStem(4.40, 0.44, 0.20, 4.40, 0.64, 0.20, 0.018, 0.46, 0.34, 0.20, 0, 0.06, 0.10, 0.5);
    emitPollenCone(4.40, 0.62, 0.20, 0.04, 0.99, 0.06, 0.96, 0.26, 0.12, true);
  }

  // ===========================================================================
  // SPECIMEN 5: Woody Scots Pine Cone Cluster (Closed + Open)
  //             + Enlarged Solid 3D Macro Open Pine Cone & Papery Winged Pine Seed!
  // Positioned at [3.55, -1.18, 0.18]
  // ===========================================================================
  {
    const cx0 = 3.32, cy0 = -0.78, cz0 = 0.18;
    emitPineShoot([[cx0 - 0.52, cy0 + 0.22, cz0 - 0.04], [cx0 + 0.22, cy0 - 0.06, cz0 + 0.02]], 0.056, 0.040, 0.04, 0.12, false, true, true);

    // Pair of stalked hanging Scots Pine cones (left: mature open woody cone, right: tighter closed cone)
    emitSolidStem(cx0 - 0.16, cy0 + 0.06, cz0, cx0 - 0.26, cy0 - 0.14, cz0 + 0.10, 0.018, 0.38, 0.26, 0.18, 0, 0.08, 0.12, 0.5);
    emitScotsPineCone(cx0 - 0.26, cy0 - 0.14, cz0 + 0.10, -0.22, -0.95, 0.20, 0.72, 0.27, 0.14, true, false);

    emitSolidStem(cx0 + 0.10, cy0 - 0.02, cz0 + 0.02, cx0 + 0.24, cy0 - 0.18, cz0 - 0.06, 0.018, 0.38, 0.26, 0.18, 0, 0.08, 0.12, 0.5);
    emitScotsPineCone(cx0 + 0.24, cy0 - 0.18, cz0 - 0.06, 0.24, -0.95, -0.14, 0.66, 0.22, 0.14, false, false);

    // Enlarged Solid 3D Macro Open Scots Pine Cone standing beside the pair!
    const mx = 4.38, my = -1.64, mz = 0.24;
    emitSolidStem(mx, my - 0.22, mz, mx, my + 0.02, mz, 0.022, 0.38, 0.26, 0.18, 0, 0.06, 0.08, 0.5);
    emitScotsPineCone(mx, my, mz, 0.03, 0.99, 0.06, 0.96, 0.36, 0.10, true, true);

    // Classic Asymmetrical Papery Winged Scots Pine Seed floating right above the macro cone!
    const sx0 = 4.38, sy0 = -0.46, sz0 = 0.28;
    // Dark brown mottled seed nutlet at bottom
    for (let k = 0; k < 12; k++) {
      const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 12));
      const th = k * 2.39996;
      pushPt(sx0 + Math.sin(phi) * Math.cos(th) * 0.048, sy0 - 0.14 + Math.cos(phi) * 0.068, sz0 + Math.sin(phi) * Math.sin(th) * 0.036,
        Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th),
        0.24, 0.14, 0.08, 0, 0, 0.025, 0.10, 0.5, 0.80);
    }
    // Delicate translucent tan asymmetrical papery wing extending upward
    for (let ia = 0; ia <= 14; ia++) {
      const t = ia / 14;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.11;
      for (let ic = -3; ic <= 3; ic++) {
        const s = ic / 3;
        const asym = (s > 0 ? 1.25 : 0.70);
        pushPt(sx0 + s * w * asym + t * 0.04, sy0 - 0.08 + t * 0.34, sz0, 0, 0.1, 0.99,
          mix(0.68, 0.82, t), mix(0.50, 0.68, t), mix(0.30, 0.44, t), 0, 4, 0.021, 0.12, 0.5, 0.86);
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
    float gust = sin(uTime * 1.7 + ph) * 0.65 + sin(uTime * 3.1 - ph * 1.6) * 0.35;
    pos.x += gust * 0.018 * flex;
    pos.z += gust * 0.011 * flex;
  }

  // Authentic Evergreen Pinus sylvestris Seasonal Shifts:
  //   - Pine Needles (kind=1): NEVER drop or turn yellow! Spring fresh bright sage-green tips ->
  //                            Summer glaucous blue-green -> Autumn deep rich pine green ->
  //                            Winter crisp frosty blue-teal evergreen!
  if (kind > 0.5 && kind < 1.5) {
    float springT = 1.0 - smoothstep(0.14, 0.32, uSeason);
    float winT = smoothstep(0.76, 0.92, uSeason);
    albedo = mix(albedo, vec3(0.18, 0.48, 0.22) * (0.86 + 0.24 * variant), springT * 0.45);
    albedo = mix(albedo, vec3(0.08, 0.28, 0.24) * (0.88 + 0.24 * pSeed), winT * 0.42);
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
  vSatin = (kind < 0.5 || kind > 1.5) ? clamp(variant, 0.42, 0.90) : 0.54;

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
      this.orbitTarget = [-0.56, 0.12, 0.03];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.05;
      this.orbitDist = 4.4;
    } else if (view === 'buds') {
      this.orbitTarget = [1.54, 0.25, 0.09];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.08;
      this.orbitDist = 3.8;
    } else if (view === 'pollen') {
      this.orbitTarget = [3.86, 0.98, 0.16];
      this.orbitYaw = 0.06;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.1;
    } else {
      this.orbitTarget = [3.82, -1.16, 0.20];
      this.orbitYaw = 0.08;
      this.orbitPitch = 0.06;
      this.orbitDist = 4.0;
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
