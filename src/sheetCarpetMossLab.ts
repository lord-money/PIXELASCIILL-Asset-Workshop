// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 2. Sheet / Carpet Moss (v2 Ultra-Hyper-Realistic)
// Sheet / Carpet Moss (Hypnum cupressiforme / Thuidium tamariscinum — thick emerald woven blankets
// wrapping fallen logs, boulder tops, gnarled root bridges & solid damp stream cut-banks)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on weathered logs, wet stream boulders, earthen cut-bank mounds, moss mats,
//     woven feathery shoots, shaggy hanging curtains, bracket fungi & fallen leaves:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), dual-layer woven carpet construction (solid deep-emerald clinging mat
//     underlay topped by thousands of tangentially combed feathery pleurocarpous shoots & gravity-draped
//     overhang curtains!), luminous backlit emerald-lime ridge sheen, exposed damp furrowed log bark
//     underneath, dark wet granite boulder flanks, tiny golden-tan shelf bracket fungi & curled leaves.
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9472-9480.jpg):
//       1. Fixed Inverted Log Up-Vector — Plush Moss Blanket Now Wraps the TOP & Flanks (00:10-00:18, 00:27):
//          corrected cross-product orientation (up = lat x tangent with upY > 0) so thick billowy
//          woven emerald sheet moss blankets the upper crest and flanks of Fallen Log & Root Bridge,
//          with shaggy hanging curtains draping downward and dark wet furrowed timber underneath
//          (matching 9472, 9474, 9478, 9480.jpg!).
//       2. Solid 3D Sculpted Stream Cut-Bank — ZERO Hollow Floating Ramp or Square Box (00:23-00:26):
//          rebuilt Stream Cut-Bank as a fully enclosed, organically curved 3D wet-rock-and-earth
//          embankment mound grounded cleanly to y=0 on all sides (front cascade ledges, terraced moss
//          overhangs, diagonal soil cleft, solid rear/side earth slopes & nested wet stream rocks —
//          matching 9473, 9479.jpg!).
//       3. Exposed Wet Dark Granite Boulder Flanks & Anchored Cobbles (00:13-00:22):
//          raised moss cap threshold on Boulder Top & flanking stream cobbles (with ragged overhanging
//          moss lips & shaggy curtains) so wet dark charcoal-grey stone flanks & bases contrast
//          dramatically against the bright emerald carpet cap (no green pompom balls! 9476, 9477, 9480.jpg!).
//       4. Solid Plush Density in All 4 Blankets & Stronger Hero Framing (00:10, 00:29-00:32):
//          raised All 4 Blankets density (dens=0.44, 1.18x point radius compensation) eliminating
//          see-through wireframe gaps, and tightened Hero camera framing (1.42x) for immediate macro presence.

export type SheetMossView = 'all' | 'log' | 'boulder' | 'bank' | 'bridge';
export type SheetMossWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type SheetMossTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type SheetMossCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type SheetMossAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface SheetMossLabState {
  seed: number;
  view: SheetMossView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: SheetMossWeather;
  timePreset: SheetMossTimePreset;
  camPreset: SheetMossCamPreset;
  asciiMode: SheetMossAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  blanketCount: number;
  fps: number;
}

export const SHEET_MOSS_STRIDE = 15;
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

function smoothstepJS(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

function hash3(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz),     n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz), n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1), n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1), n111 = hash3(ix + 1, iy + 1, iz + 1);
  return mix(
    mix(mix(n000, n100, ux), mix(n010, n110, ux), uy),
    mix(mix(n001, n101, ux), mix(n011, n111, ux), uy),
    uz
  );
}

function fbm3(x: number, y: number, z: number): number {
  return vnoise3(x, y, z) * 0.56
       + vnoise3(x * 2.07 + 11.3, y * 2.07 - 5.1, z * 2.07 + 7.7) * 0.29
       + vnoise3(x * 4.31 - 3.7, y * 4.31 + 9.2, z * 4.31 - 13.4) * 0.15;
}

export interface GeneratedSheetMossCloud {
  data: Float32Array;
  pointCount: number;
  blanketCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateSheetCarpetMoss(seed: number, view: SheetMossView): GeneratedSheetMossCloud {
  const rng = createRng(seed ^ 0x59e7c31b);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let blanketCount = 0;

  // Solid plush blankets solo (~55k-75k pts) AND completely solid in All 4 Blankets (dens=0.44, radComp=1.18)!
  const isAll = (view === 'all');
  const dens = isAll ? 0.44 : 1.0;
  const radComp = isAll ? 1.18 : 1.0;
  const sqrtDens = Math.sqrt(dens);

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size * radComp, flex, phenoSeed, variant);
  };

  // ===========================================================================
  // SHARED HELPER: WOVEN FEATHERY PLEUROCARPOUS CARPET SHOOT + SHAGGY HANGING CURTAIN
  // ===========================================================================
  const emitWovenMossCluster = (
    px: number, py: number, pz: number,
    nx: number, ny: number, nz: number,
    thickness: number, billow: number,
    limeWarmth: number, pSeed: number,
    isCurtainEdge: boolean
  ) => {
    // 1. Solid clinging deep forest-emerald woven mat underlay
    const matSh = mix(0.24, 0.78, clamp(ny * 0.75 + 0.25, 0, 1)) * mix(0.78, 1.16, billow);
    pushPt(
      px + nx * (thickness * 0.40),
      Math.max(0.005, py + ny * (thickness * 0.40)),
      pz + nz * (thickness * 0.40),
      nx, Math.max(0.10, ny), nz,
      0.014 * matSh, 0.165 * matSh, 0.010 * matSh,
      1, 0, rRange(0.016, 0.023), 0.0, pSeed, 0.12
    );

    // 2. Tangential downhill sweeping direction for prostrate feathery pleurocarpous shoots (9475.jpg!)
    let tx = -nx * (-ny);
    let ty = -1.0 - ny * (-ny);
    let tz = -nz * (-ny);
    if (Math.hypot(tx, ty, tz) < 0.12) {
      const randA = rng() * Math.PI * 2;
      tx = Math.cos(randA); ty = 0.0; tz = Math.sin(randA);
    }
    const [downX, downY, downZ] = normalize3(tx, ty, tz);
    const [sideX, sideY, sideZ] = normalize3(ny * downZ - nz * downY, nz * downX - nx * downZ, nx * downY - ny * downX);

    const swirl = (rng() - 0.5) * 1.45;
    const cs = Math.cos(swirl), ss = Math.sin(swirl);
    const [shX, shY, shZ] = normalize3(
      (downX * cs + sideX * ss) * 0.78 + nx * 0.62,
      (downY * cs + sideY * ss) * 0.78 + ny * 0.62 + 0.16,
      (downZ * cs + sideZ * ss) * 0.78 + nz * 0.62
    );

    const sLen = rRange(0.024, 0.044);
    const hue = rng();
    const sunElev = smoothstepJS(-0.08, 0.90, ny);
    const ridgeAO = mix(0.28, 1.24, Math.pow(sunElev, 0.60)) * mix(0.74, 1.22, billow);

    const bx = px + nx * (thickness * 0.72);
    const by = Math.max(0.006, py + ny * (thickness * 0.72));
    const bz = pz + nz * (thickness * 0.72);

    // 3-point curved feathery carpet shoot (deep shaded weave base -> rich emerald -> luminous lime-emerald tip!)
    for (let k = 0; k < 3; k++) {
      const kt = k / 2.0;
      const archLift = Math.sin(kt * Math.PI) * 0.009;
      const wx = bx + shX * (kt * sLen) + nx * archLift;
      const wy = Math.max(0.006, by + shY * (kt * sLen) + ny * archLift);
      const wz = bz + shZ * (kt * sLen) + nz * archLift;

      const shootAO = mix(0.30, 1.20, Math.pow(kt, 0.72)) * ridgeAO;
      const tipGlow = kt * kt;
      const r = mix(0.014, mix(0.18, 0.38, limeWarmth), tipGlow * 0.74 + sunElev * 0.26) * (0.86 + hue * 0.24) * shootAO;
      const g = mix(0.17,  mix(0.58, 0.70, limeWarmth), kt * 0.66 + sunElev * 0.34) * (0.88 + hue * 0.20) * shootAO;
      const b = mix(0.009, 0.050, tipGlow * 0.60) * shootAO;

      const ptRad = mix(0.0110, 0.0068, kt);
      const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
      pushPt(wx, wy, wz,
        nx * 0.55 + shX * 0.45, Math.max(0.15, ny * 0.55 + shY * 0.45), nz * 0.55 + shZ * 0.45,
        r, g, b, 2, gId, ptRad, kt * 0.14, pSeed, clamp(kt * 0.65 + sunElev * 0.35, 0.0, 1.0));
    }

    // 3. Shaggy Gravity-Draped Hanging Moss Curtain Fringe along overhangs & log/boulder lips (9472, 9474, 9477, 9479.jpg!)
    if (isCurtainEdge && rng() < 0.52) {
      const hangLen = rRange(0.07, 0.18);
      const hangSegs = 7;
      const outPush = rRange(0.010, 0.026);
      for (let h = 0; h < hangSegs; h++) {
        const ht = h / (hangSegs - 1);
        const hx = bx + nx * (outPush * (1.0 - ht * 0.50)) + (rng() - 0.5) * 0.008;
        const hy = Math.max(0.006, by - ht * hangLen);
        const hz = bz + nz * (outPush * (1.0 - ht * 0.50)) + (rng() - 0.5) * 0.008;
        const hAO = mix(0.58, 0.96, 1.0 - ht * 0.42) * mix(0.75, 1.14, billow);
        pushPt(hx, hy, hz, nx * 0.85, 0.22, nz * 0.85,
          mix(0.022, 0.15, ht) * hAO,
          mix(0.24,  0.48, ht) * hAO,
          0.016 * hAO,
          2, h === hangSegs - 1 ? 14 : 3, mix(0.0105, 0.0068, ht),
          clamp(0.18 + ht * 0.52, 0.15, 0.72), pSeed, mix(0.26, 0.56, ht));
      }
    }
  };

  // Tiny golden-tan shelf bracket fungus peeking along damp mossy log flank (exact 9472.jpg!)
  const emitBracketFungus = (cx: number, cy: number, cz: number, outX: number, outZ: number, rad: number, pSeed: number) => {
    const [ox, , oz] = normalize3(outX, 0, outZ);
    const sx = -oz, sz = ox;
    const pts = Math.max(14, Math.round(30 * sqrtDens));
    for (let i = 0; i < pts; i++) {
      const u = Math.sqrt(rng());
      const a = (rng() - 0.5) * Math.PI * 0.92;
      const fwd = Math.cos(a) * u * rad;
      const lat = Math.sin(a) * u * rad * 1.18;
      const px = cx + ox * fwd + sx * lat;
      const py = cy + (1.0 - u) * 0.006 + Math.sin(u * Math.PI * 2) * 0.002;
      const pz = cz + oz * fwd + sz * lat;
      const rim = smoothstepJS(0.62, 1.0, u);
      pushPt(px, py, pz, ox * 0.25, 0.94, oz * 0.25,
        mix(0.46, 0.84, rim), mix(0.30, 0.74, rim), mix(0.06, 0.26, rim),
        3, 3, mix(0.0092, 0.0066, rim), 0.0, pSeed, 0.25);
    }
  };

  // Curled fallen woodland leaf resting naturally atop the lush moss carpet (exact 9472, 9475.jpg!)
  const emitFallenLeafOnMat = (cx: number, cy: number, cz: number, yaw: number, len: number, pSeed: number) => {
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const sx = -sa, sz = ca;
    const hue = rng();
    for (let iu = 0; iu < 6; iu++) {
      const u = iu / 5.0;
      const wEnv = Math.sin(u * Math.PI) * (len * 0.30);
      for (let iv = -1; iv <= 1; iv++) {
        const lat = iv * wEnv * 0.65;
        const curl = Math.abs(iv) * 0.007 + Math.sin(u * Math.PI) * 0.006;
        const px = cx + ca * ((u - 0.5) * len) + sx * lat;
        const py = cy + 0.008 + curl;
        const pz = cz + sa * ((u - 0.5) * len) + sz * lat;
        pushPt(px, py, pz, sx * iv * 0.25, 0.96, sz * iv * 0.25,
          mix(0.34, 0.58, hue), mix(0.16, 0.30, hue), mix(0.04, 0.08, hue),
          3, 3, 0.0098, 0.04, pSeed, 0.58);
      }
    }
  };

  const emitSpringCarpetSpores = (px: number, py: number, pz: number, pSeed: number) => {
    const h = rRange(0.032, 0.056);
    const a = rng() * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < 6; k++) {
      const t = k / 5.0;
      const isTip = k === 5;
      pushPt(px + ca * (t * 0.010), py + t * h, pz + sa * (t * 0.010),
        ca * 0.25, 0.95, sa * 0.25,
        isTip ? 0.72 : 0.50, isTip ? 0.42 : 0.22, isTip ? 0.08 : 0.05,
        3, isTip ? 3 : 7, isTip ? 0.0064 : 0.0030, t * 0.38, pSeed, 0.88);
    }
  };

  // ===========================================================================
  // SUBSTRATE 1: ORGANICALLY FACETED WET DARK STREAM BOULDER + RAGGED EMERALD TOP BLANKET
  //    (Exposes dark wet granite flanks & base so moss clearly reads as a blanket OVER rock! 9476, 9477, 9480.jpg!)
  // ===========================================================================
  const emitMossWrappedBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, rockBudget: number, mossBudget: number,
    mossThresholdNy: number, limeWarmth: number, withCurtains: boolean
  ) => {
    blanketCount++;
    const pSeed = rng();
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;

    const planes: Array<[number, number, number, number]> = [];
    for (let p = 0; p < 3; p++) {
      const pa = rng() * Math.PI * 2;
      const [pnx, pny, pnz] = normalize3(Math.cos(pa) * 0.85, rRange(0.28, 0.86), Math.sin(pa) * 0.85);
      planes.push([pnx, pny, pnz, rRange(0.68, 0.88)]);
    }

    const evalStone = (phi: number, theta: number) => {
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      let rScale = 1.0;
      for (let p = 0; p < planes.length; p++) {
        const [pnx, pny, pnz, pDist] = planes[p];
        const dotP = sx * pnx + sy * pny + sz * pnz;
        if (dotP > pDist) rScale = Math.min(rScale, mix(1.0, pDist / Math.max(0.15, dotP), 0.72));
      }

      const nMacro = fbm3(cx * 1.9 + sx * 2.2, cy * 1.9 + sy * 2.2, cz * 1.9 + sz * 2.2);
      const nFine  = fbm3(cx * 4.8 + sx * 6.5 + 2.1, cy * 4.8 + sy * 6.5, cz * 4.8 + sz * 6.5 - 1.7);
      const warp = rScale * (0.86 + 0.24 * nMacro + 0.07 * (nFine - 0.5));
      const syDome = sy > 0 ? Math.pow(sy, 0.62) : sy * 0.28;

      const lx = sx * rx * warp;
      const ly = syDome * ry * warp;
      const lz = sz * rz * warp;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.08, rx)) * cyaw - (sz / Math.max(0.08, rz)) * syaw,
        Math.max(0.06, syDome / Math.max(0.06, ry)),
        (sx / Math.max(0.08, rx)) * syaw + (sz / Math.max(0.08, rz)) * cyaw
      );
      return { wx, wy, wz, nx, ny, nz, nMacro, nFine };
    };

    // 1. Solid dark wet granite/basalt stream boulder shell (clearly visible around flanks & wet base!)
    const nRock = Math.max(420, Math.round(rockBudget * dens));
    for (let i = 0; i < nRock; i++) {
      const u = (i + rng()) / nRock;
      const phi = Math.acos(clamp(1.0 - u * 1.15, -0.15, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.28;
      const s = evalStone(phi, theta);
      if (s.wy < -0.015) continue;

      const speckle = hash3(Math.floor(s.wx * 55), Math.floor(s.wy * 55), Math.floor(s.wz * 55));
      const st = mix(0.09, 0.27, s.nFine * 0.50 + s.nMacro * 0.35 + speckle * 0.15)
               * mix(0.55, 1.08, clamp(s.wy / Math.max(0.08, ry), 0, 1));
      const grain = 0.88 + rng() * 0.22;
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
        st * 0.92 * grain, st * 0.96 * grain, st * 0.99 * grain,
        0, 2, rRange(0.019, 0.027), 0.0, pSeed, 0.52);
    }

    // 2. Plush emerald Sheet Moss blanket draping over top & ragged overhanging shoulder lobes (leaving lower rock flanks exposed!)
    const nMoss = Math.round(mossBudget * dens);
    if (nMoss > 0) {
      for (let i = 0; i < nMoss; i++) {
        const u = (i + rng()) / nMoss;
        const phi = Math.acos(clamp(1.0 - u * 0.84, 0.16, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.34;
        const s = evalStone(phi, theta);
        if (s.wy < 0.02) continue;

        const billow = fbm3(s.wx * 3.2 + 4.2, s.wy * 3.2, s.wz * 3.2 - 2.9);
        // Ragged organic draping edge + lower height cutoff so dark wet stone base shows clearly! (9476, 9477, 9480.jpg!)
        const heightFrac = clamp((s.wy - cy) / Math.max(0.06, ry), 0.0, 1.0);
        const edgeTest = s.ny * 0.72 + heightFrac * 0.28 + (billow - 0.50) * 0.62;
        if (edgeTest < mossThresholdNy) continue;

        const thickness = mix(0.022, 0.062, smoothstepJS(mossThresholdNy, mossThresholdNy + 0.32, edgeTest)) * (0.76 + 0.48 * billow);
        const isEdge = withCurtains && (edgeTest < mossThresholdNy + 0.16);
        emitWovenMossCluster(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, thickness, billow, limeWarmth, pSeed, isEdge);

        if (i % 105 === 0 && s.ny > 0.72) {
          emitSpringCarpetSpores(s.wx + s.nx * thickness, s.wy + s.ny * thickness, s.wz + s.nz * thickness, pSeed);
        }
        if (i % 150 === 0 && s.ny > 0.65) {
          pushPt(s.wx + s.nx * (thickness + 0.018), s.wy + s.ny * (thickness + 0.018), s.wz + s.nz * (thickness + 0.018),
            s.nx, s.ny, s.nz, 0.72, 0.94, 0.70, 4, 0, rRange(0.005, 0.008), 0.08, pSeed, rng());
        }
      }
      if (mossBudget >= 2500) {
        for (let l = 0; l < 3; l++) {
          const s = evalStone(rRange(0.14, 0.52), rng() * Math.PI * 2);
          emitFallenLeafOnMat(s.wx + s.nx * 0.048, s.wy + s.ny * 0.048, s.wz + s.nz * 0.048, rng() * Math.PI * 2, rRange(0.065, 0.11), pSeed);
        }
      }
    }
  };

  // ===========================================================================
  // SUBSTRATE 2: CURVED WEATHERED FALLEN WOODLAND LOG / ROOT BRIDGE WRAPPED ON TOP IN SHEET MOSS!
  //    (v2 FIX: Right-handed up = lat x tangent with upY > 0 so moss blankets the TOP & FLANKS,
  //     with shaggy hanging curtains & dark damp timber underneath! Exact 9472, 9474, 9478, 9480.jpg!)
  // ===========================================================================
  const emitMossWrappedLog = (
    cx: number, cy: number, cz: number,
    length: number, radBase: number, radTip: number,
    yaw: number, archHeight: number, sCurveAmp: number,
    barkBudget: number, mossBudget: number,
    limeWarmth: number, withFungi: boolean, withStubBranch: boolean
  ) => {
    blanketCount++;
    const pSeed = rng();
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);

    const evalSpine = (t: number): { x: number; y: number; z: number; rad: number } => {
      const lx = (t - 0.5) * length;
      const lz = Math.sin(t * Math.PI * 1.35) * sCurveAmp;
      const ly = cy + Math.sin(t * Math.PI) * archHeight + (1.0 - t) * 0.05;
      const rad = mix(radBase, radTip, t) * (1.0 + 0.10 * Math.sin(t * Math.PI * 3.5));
      return {
        x: cx + lx * cyaw - lz * syaw,
        y: ly,
        z: cz + lx * syaw + lz * cyaw,
        rad,
      };
    };

    const evalLogSurface = (t: number, ang: number) => {
      const sp = evalSpine(t);
      const spN = evalSpine(Math.min(1.0, t + 0.02));
      const [tx, ty, tz] = normalize3(spN.x - sp.x, spN.y - sp.y, spN.z - sp.z);
      const [latX, latY, latZ] = normalize3(-tz, 0, tx);
      // FIXED: lat x t guarantees upY = tx^2 + tz^2 > 0 (+Y SKYWARD)!!
      let [upX, upY, upZ] = normalize3(
        latY * tz - latZ * ty,
        latZ * tx - latX * tz,
        latX * ty - latY * tx
      );
      if (upY < 0) { upX = -upX; upY = -upY; upZ = -upZ; }

      const ca = Math.cos(ang), sa = Math.sin(ang);
      const furrow = Math.sin(ang * 11.0 + t * 14.0) * 0.055;
      const nBark = fbm3(sp.x * 3.6 + ca * 2.0, sp.y * 3.6 + sa * 2.0, sp.z * 3.6);
      const r = sp.rad * (0.92 + 0.14 * nBark + furrow);

      const ox = (latX * ca + upX * sa) * r;
      const oy = (latY * ca + upY * sa) * r;
      const oz = (latZ * ca + upZ * sa) * r;
      const [nx, ny, nz] = normalize3(ox, oy, oz);
      return { wx: sp.x + ox, wy: sp.y + oy, wz: sp.z + oz, nx, ny, nz, nBark, rad: sp.rad };
    };

    // 1. Damp Weathered Furrowed Timber Log Shell (exposed naturally on shaded underside, split flanks & rough ends!)
    const nBarkPts = Math.max(1000, Math.round(barkBudget * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nBarkPts; i++) {
      const t = (i + rng()) / nBarkPts;
      const ang = i * golden * 1.7 + (rng() - 0.5) * 0.4;
      const s = evalLogSurface(t, ang);
      if (s.wy < -0.015) continue;

      const barkShade = mix(0.08, 0.24, s.nBark) * mix(0.45, 1.05, clamp(s.ny * 0.65 + 0.45, 0, 1));
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
        barkShade * 1.18, barkShade * 0.86, barkShade * 0.56,
        0, 1, rRange(0.019, 0.027), 0.0, pSeed, 0.20);
    }

    // Splintered dark weathered wood ends
    for (const endT of [0.0, 1.0]) {
      const sp = evalSpine(endT);
      const endPts = Math.max(55, Math.round(200 * dens));
      const endDir = endT < 0.5 ? -1.0 : 1.0;
      for (let i = 0; i < endPts; i++) {
        const rr = Math.sqrt(rng()) * sp.rad * 0.94;
        const a = rng() * Math.PI * 2;
        const wx = sp.x + (-syaw * Math.cos(a)) * rr;
        const wy = Math.max(0.005, sp.y + Math.sin(a) * rr);
        const wz = sp.z + (cyaw * Math.cos(a)) * rr;
        const ring = 0.5 + 0.5 * Math.sin(rr * 55.0);
        const sh = mix(0.08, 0.22, ring) * (0.65 + 0.35 * (rr / Math.max(0.05, sp.rad)));
        pushPt(wx, wy, wz, cyaw * endDir, 0.15, syaw * endDir,
          sh * 1.15, sh * 0.82, sh * 0.48, 0, 2, 0.017, 0.0, pSeed, 0.22);
      }
    }

    // Optional gnarled mossy rising branch / root fork fused cleanly into upper crest (exact 9474, 9480.jpg!)
    if (withStubBranch) {
      const baseSp = evalSpine(0.62);
      const stubLen = 0.66;
      const stubPts = Math.max(480, Math.round(2200 * dens));
      for (let i = 0; i < stubPts; i++) {
        const u = (i + rng()) / stubPts;
        const ang = i * golden * 1.5 + (rng() - 0.5) * 0.3;
        const r = mix(baseSp.rad * 0.68, baseSp.rad * 0.32, Math.pow(u, 0.85));
        const sx = baseSp.x + cyaw * (u * 0.16) - syaw * (u * 0.14);
        const sy = baseSp.y + baseSp.rad * 0.25 + u * stubLen;
        const sz = baseSp.z + syaw * (u * 0.16) + cyaw * (u * 0.14);
        const ox = Math.cos(ang) * r, oz = Math.sin(ang) * r;
        const [nx, ny, nz] = normalize3(ox, 0.26, oz);
        const nM = fbm3((sx + ox) * 3.8, sy * 3.8, (sz + oz) * 3.8);
        // Thick emerald moss sleeve climbing 70% up the gnarled fork, fading into weathered dark bark at the top!
        if (nM > mix(0.24, 0.68, u)) {
          emitWovenMossCluster(sx + ox, sy, sz + oz, nx, ny, nz, mix(0.042, 0.018, u), nM, limeWarmth, pSeed, u < 0.22);
        } else {
          const bk = mix(0.09, 0.22, nM);
          pushPt(sx + ox, sy, sz + oz, nx, ny, nz, bk * 1.15, bk * 0.85, bk * 0.54,
            0, 1, 0.019, 0.0, pSeed, 0.20);
        }
      }
    }

    // 2. Thick Lush Sheet / Carpet Moss Blanket wrapping UPPER CREST & FLANKS (ang = -0.25..PI+0.25 where +PI/2 = SKYWARD TOP!)
    const nMoss = Math.max(1800, Math.round(mossBudget * dens));
    for (let i = 0; i < nMoss; i++) {
      const t = (i + rng()) / nMoss;
      const ang = rRange(-0.24, Math.PI + 0.24);
      const s = evalLogSurface(t, ang);
      if (s.wy < 0.015) continue;

      const billow = fbm3(s.wx * 3.0 + 1.9, s.wy * 3.0, s.wz * 3.0 + 5.3);
      // Leave authentic exposed dark bark patches on the lower sides while blanketing the entire top crest thickly! (9472, 9478, 9480.jpg!)
      const cover = s.ny + (billow - 0.45) * 0.65;
      if (cover < -0.05) continue;

      const thickness = mix(0.024, 0.072, smoothstepJS(-0.04, 0.68, cover)) * (0.76 + 0.48 * billow);
      const isFlankEdge = (cover < 0.28);
      emitWovenMossCluster(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, thickness, billow, limeWarmth, pSeed, isFlankEdge);

      if (i % 130 === 0 && s.ny > 0.72) {
        emitSpringCarpetSpores(s.wx + s.nx * thickness, s.wy + s.ny * thickness, s.wz + s.nz * thickness, pSeed);
      }
      if (i % 180 === 0 && s.ny > 0.65) {
        pushPt(s.wx + s.nx * (thickness + 0.020), s.wy + s.ny * (thickness + 0.020), s.wz + s.nz * (thickness + 0.020),
          s.nx, s.ny, s.nz, 0.72, 0.94, 0.70, 4, 0, rRange(0.005, 0.008), 0.08, pSeed, rng());
      }
    }

    // 3. Signature Tiny Golden-Tan Shelf Bracket Fungi peeking right below the mossy blanket edge (exact 9472.jpg!)
    if (withFungi) {
      const nFungi = 8;
      for (let f = 0; f < nFungi; f++) {
        const ft = mix(0.16, 0.84, f / (nFungi - 1)) + rRange(-0.04, 0.04);
        const sideAng = (f % 2 === 0 ? 0.02 : Math.PI - 0.02) + rRange(-0.18, 0.18);
        const s = evalLogSurface(ft, sideAng);
        emitBracketFungus(s.wx + s.nx * 0.022, s.wy, s.wz + s.nz * 0.022, s.nx, s.nz, rRange(0.036, 0.062), pSeed);
      }
    }

    // 4. Scattered curled russet fallen leaves resting atop the plush log moss crest (exact 9472, 9475.jpg!)
    for (let l = 0; l < 5; l++) {
      const lt = mix(0.14, 0.86, l / 4.0) + rRange(-0.06, 0.06);
      const s = evalLogSurface(lt, Math.PI * 0.5 + rRange(-0.38, 0.38));
      emitFallenLeafOnMat(s.wx + s.nx * 0.058, s.wy + s.ny * 0.058, s.wz + s.nz * 0.058, rng() * Math.PI * 2, rRange(0.075, 0.125), pSeed);
    }
  };

  // ===========================================================================
  // SUBSTRATE 3: SOLID 3D SCULPTED STREAM CUT-BANK MOUND (ZERO HOLLOW FLOATING RAMP! 9473, 9479.jpg!)
  // ===========================================================================
  const emitSolidMossCutBank = (cx: number, cz: number) => {
    blanketCount++;
    const pSeed = rng();
    const rx = 1.28;
    const rz = 0.96;
    const maxH = 0.88;
    const golden = 2.39996323;

    // Organically curved, grounded 3D terraced stream embankment (front steep cascading face + solid earth back/side slopes down to y=0!)
    const evalMound = (u: number, v: number) => {
      // Polar disk sampling -> naturally organic rounded/curved hillside footprint (NO square corners!)
      const ang = v;
      const radFrac = u; // 0 = crest heart, 1 = grounded earth/rock skirt at y=0
      const wobble = 1.0 + 0.18 * Math.sin(ang * 2.0 + 0.7) + 0.12 * Math.cos(ang * 3.0 - 0.5);
      const sx = Math.cos(ang) * radFrac;
      const sz = Math.sin(ang) * radFrac;
      const wx = cx + sx * rx * wobble;
      const wz = cz + sz * rz * wobble;

      const nMacro = fbm3(wx * 1.55 + 2.3, 0.4, wz * 1.55 - 1.7);
      const nRipple = fbm3(wx * 3.6 - 4.1, 0.8, wz * 3.6 + 3.2);

      // Asymmetric stream cut-bank profile: steep terraced drop facing +Z (stream front), gentle grounded hill slope on back (-Z)!
      const frontBias = smoothstepJS(-0.2, 0.85, sz);
      const profile = Math.pow(Math.max(0.0, 1.0 - Math.pow(radFrac, mix(1.45, 2.6, frontBias))), 0.68);
      const terrace = Math.sin(radFrac * Math.PI * 3.2 + nMacro * 2.0) * 0.065 * frontBias * (1.0 - radFrac);
      const wy = Math.max(0.0, (profile * maxH + terrace) * (0.84 + 0.34 * nMacro));

      // Approximate outward surface normal
      const slopeOut = mix(0.65, 1.35, frontBias) * radFrac;
      const [nx, ny, nz] = normalize3(
        Math.cos(ang) * slopeOut + (nRipple - 0.5) * 0.35,
        Math.max(0.18, 1.0 - radFrac * 0.68),
        Math.sin(ang) * slopeOut + (nRipple - 0.5) * 0.35
      );
      return { wx, wy, wz, nx, ny, nz, nMacro, nRipple, sx, sz, radFrac };
    };

    // 1. Completely Solid Dark Damp Earth & Embedded Wet Rock Mound Shell (enclosed 360° all the way to y=0!)
    const nEarth = Math.max(1800, Math.round(5800 * dens));
    for (let i = 0; i < nEarth; i++) {
      const u = Math.sqrt((i + rng()) / nEarth);
      const v = i * golden + (rng() - 0.5) * 0.32;
      const m = evalMound(u, v);
      if (m.wy < 0.005) continue;
      const isEmbeddedRock = (m.nMacro > 0.58 && m.sz > 0.15);
      const sh = mix(0.06, 0.19, m.nRipple * 0.55 + m.nMacro * 0.45);
      if (isEmbeddedRock) {
        pushPt(m.wx, m.wy, m.wz, m.nx, m.ny, m.nz,
          sh * 0.96, sh * 1.02, sh * 1.05,
          0, 2, rRange(0.022, 0.030), 0.0, pSeed, 0.50);
      } else {
        pushPt(m.wx, m.wy, m.wz, m.nx, m.ny, m.nz,
          sh * 1.18, sh * 0.86, sh * 0.56,
          0, 2, rRange(0.022, 0.030), 0.0, pSeed, 0.85);
      }
    }

    // 2. Thick Billowy Cascading Emerald-Lime Sheet Moss Blanket draping over the upper mound & cascading front ledges! (9473, 9479.jpg!)
    const nMoss = Math.max(3000, Math.round(11500 * dens));
    for (let i = 0; i < nMoss; i++) {
      const u = Math.sqrt((i + rng()) / nMoss) * 0.94;
      const v = i * golden + (rng() - 0.5) * 0.35;
      const m = evalMound(u, v);
      if (m.wy < 0.04) continue;

      const billow = fbm3(m.wx * 3.0 + 7.1, m.wy * 3.0, m.wz * 3.0 - 3.3);
      // Natural dark moist soil & rock cleft cutting diagonally down the front cascade (exact 9473.jpg!)
      const cleftDist = Math.abs((m.sx - 0.10) + (m.sz - 0.25) * 0.52 + (m.nMacro - 0.5) * 0.24);
      if (cleftDist < 0.095 && m.sz > -0.10 && m.radFrac < 0.86) continue;

      const thickness = mix(0.025, 0.075, billow) * clamp(m.wy / 0.22, 0.35, 1.0);
      const isFrontLip = (m.sz > 0.20 && m.radFrac > 0.50 && m.ny < 0.72);
      emitWovenMossCluster(m.wx, m.wy, m.wz, m.nx, m.ny, m.nz, thickness, billow, 0.70, pSeed, isFrontLip);

      if (i % 135 === 0 && m.ny > 0.68) {
        emitSpringCarpetSpores(m.wx + m.nx * thickness, m.wy + m.ny * thickness, m.wz + m.nz * thickness, pSeed);
      }
      if (i % 160 === 0) {
        pushPt(m.wx + m.nx * (thickness + 0.020), m.wy + m.ny * (thickness + 0.020), m.wz + m.nz * (thickness + 0.020),
          m.nx, m.ny, m.nz, 0.74, 0.96, 0.72, 4, 0, rRange(0.005, 0.0085), 0.08, pSeed, rng());
      }
    }

    // 3. Asymmetrical wet dark stream boulders nestled tightly into the foot of the cut-bank (with exposed wet rock flanks!)
    emitMossWrappedBoulder(cx - 0.56, -0.02, cz + 0.66, 0.38, 0.20, 0.28,  0.42, 1600, 1100, 0.54, 0.66, true);
    emitMossWrappedBoulder(cx + 0.44, -0.02, cz + 0.72, 0.32, 0.16, 0.25, -0.50, 1300,  850, 0.56, 0.60, true);
    emitMossWrappedBoulder(cx - 0.08, -0.02, cz + 0.84, 0.24, 0.11, 0.19,  0.18,  950,  220, 0.70, 0.54, false);
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT SHEET / CARPET MOSS FORMS (v2!)
  // ===========================================================================
  const buildFallenLogPatch = (cx: number, cz: number) => {
    // Iconic mossy fallen woodland nurse log wrapped thickly ON TOP in woven emerald carpet + bracket fungi + anchored wet stream cobbles (9472, 9474, 9480.jpg!)
    emitMossWrappedLog(cx, 0.20, cz, 2.55, 0.33, 0.23, 0.28, 0.14, 0.14, 6800, 14800, 0.64, true, false);
    // Wet stream boulders nestled tightly against the log base (dark exposed stone flanks + partial moss cap!)
    emitMossWrappedBoulder(cx - 0.76, -0.02, cz + 0.32, 0.38, 0.19, 0.28,  0.44, 1600, 1050, 0.54, 0.58, true);
    emitMossWrappedBoulder(cx + 0.62, -0.02, cz - 0.34, 0.34, 0.17, 0.26, -0.52, 1450,  900, 0.56, 0.62, true);
    emitMossWrappedBoulder(cx + 0.12, -0.02, cz + 0.38, 0.25, 0.12, 0.20,  0.75, 1050,  340, 0.66, 0.52, false);
  };

  const buildBoulderTopPatch = (cx: number, cz: number) => {
    // Broad flat-topped dark wet stream boulder capped in thick luminous emerald moss blanket with exposed dark wet granite flanks & tucked cobbles! (9476, 9477, 9480.jpg!)
    emitMossWrappedBoulder(cx,        -0.02, cz,        0.86, 0.48, 0.70,  0.34, 5800, 8600, 0.46, 0.74, true);
    emitMossWrappedBoulder(cx - 0.74, -0.02, cz + 0.28, 0.40, 0.22, 0.32, -0.42, 1900, 1250, 0.54, 0.62, true);
    emitMossWrappedBoulder(cx + 0.72, -0.02, cz - 0.24, 0.44, 0.24, 0.34,  0.55, 2000, 1400, 0.52, 0.66, true);
    emitMossWrappedBoulder(cx + 0.22, -0.02, cz + 0.64, 0.28, 0.14, 0.22, -0.18, 1250,  320, 0.68, 0.54, false);
  };

  const buildStreamCutBankPatch = (cx: number, cz: number) => {
    emitSolidMossCutBank(cx, cz);
  };

  const buildRootBridgePatch = (cx: number, cz: number) => {
    // Dramatic arched mossy root-and-log bridge with rising mossy stub fork spanning wet dark stream cobbles (9474, 9478, 9480.jpg!)
    emitMossWrappedLog(cx, 0.14, cz, 2.65, 0.35, 0.24, -0.22, 0.38, 0.18, 6600, 14200, 0.60, false, true);
    // Wet stream boulders nestled tightly under and against the root-bridge arch (exposed dark wet granite!)
    emitMossWrappedBoulder(cx - 0.16, -0.02, cz + 0.14, 0.34, 0.15, 0.26,  0.22, 1500,  750, 0.58, 0.54, false);
    emitMossWrappedBoulder(cx + 0.34, -0.02, cz - 0.12, 0.28, 0.13, 0.22, -0.60, 1250,  550, 0.60, 0.58, false);
    emitMossWrappedBoulder(cx - 0.82, -0.02, cz - 0.26, 0.38, 0.19, 0.28,  0.48, 1600, 1050, 0.54, 0.64, true);
    emitMossWrappedBoulder(cx + 0.78, -0.02, cz + 0.28, 0.32, 0.16, 0.24, -0.30, 1400,  900, 0.56, 0.62, true);
  };

  let centerX = 0, centerY = 0.34, centerZ = 0, radius = 1.62;
  let macroTarget: [number, number, number] = [0.06, 0.46, 0.06];

  if (view === 'log') {
    buildFallenLogPatch(0, 0);
    centerX = 0; centerY = 0.34; centerZ = 0; radius = 1.60;
    macroTarget = [0.06, 0.48, 0.04];
  } else if (view === 'boulder') {
    buildBoulderTopPatch(0, 0);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 1.44;
    macroTarget = [0.06, 0.42, 0.08];
  } else if (view === 'bank') {
    buildStreamCutBankPatch(0, 0);
    centerX = 0; centerY = 0.38; centerZ = 0.06; radius = 1.60;
    macroTarget = [-0.06, 0.46, 0.14];
  } else if (view === 'bridge') {
    buildRootBridgePatch(0, 0);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.68;
    macroTarget = [0.04, 0.58, 0.04];
  } else {
    buildFallenLogPatch(    -2.05,  1.65);
    buildBoulderTopPatch(    2.05,  1.65);
    buildStreamCutBankPatch(-2.05, -1.65);
    buildRootBridgePatch(    2.05, -1.65);
    centerX = 0; centerY = 0.36; centerZ = 0; radius = 3.72;
    macroTarget = [-1.98, 0.48, 1.70];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / SHEET_MOSS_STRIDE,
    blanketCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Shaded Woodland Stream Sky, Damp Floor & Pure 3D ASCII Sheet / Carpet Moss v2!
// ==============================================================================
const PIXEL_ASCII_GLSL = `
float sampleAsciiAtlas(sampler2D atlas, float glyphCount, float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, glyphCount - 1.0);
  float u = (g + mix(0.06, 0.94, clamp(uv.x, 0.0, 1.0))) / glyphCount;
  float v = mix(0.06, 0.94, clamp(uv.y, 0.0, 1.0));
  return texture(atlas, vec2(u, v)).r;
}

float ignDither(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec3 applyPixelAscii(
  vec3 srgb,
  vec2 fragCoord,
  vec2 res,
  vec2 cellPx,
  float asciiDepth,
  float matBias,
  sampler2D atlas,
  float glyphCount
) {
  vec2 frag = vec2(fragCoord.x, res.y - fragCoord.y);
  float colIdx = floor(frag.x / cellPx.x);
  float stagger = (cellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / cellPx.x, frag.y / cellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float glyphPos = clamp(1.5 + lum * 9.5 + matBias * 4.5, 1.0, glyphCount - 1.001);
  float g0 = floor(glyphPos);
  float g1 = min(glyphCount - 1.0, g0 + 1.0);
  float stroke = mix(
    sampleAsciiAtlas(atlas, glyphCount, g0, cellUv),
    sampleAsciiAtlas(atlas, glyphCount, g1, cellUv),
    fract(glyphPos)
  );

  vec3 bgCell = srgb * (1.0 - asciiDepth * 0.44);
  vec3 fgCell = min(srgb * (1.0 + asciiDepth * 0.52) + vec3(0.014 * asciiDepth), vec3(1.0));
  vec3 outCol = mix(bgCell, fgCell, stroke);
  return clamp(outCol + vec3((ignDither(fragCoord) - 0.5) / 255.0), 0.0, 1.0);
}
`;

const SKY_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamFwd;
uniform float uAspect;
uniform float uTanHalf;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform float uStorm;
uniform float uTime;
out vec4 outColor;

${PIXEL_ASCII_GLSL}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0;
  vec3 rd = normalize(uCamFwd + uCamRight * (ndc.x * uAspect * uTanHalf) + uCamUp * (ndc.y * uTanHalf));
  float up = clamp(rd.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.48));

  if (rd.y > 0.02) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.02, 0.20, rd.y);
    vec3 cloudCol = mix(vec3(0.96, 0.97, 1.00), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 20.0) * 0.34 + pow(sunDot, 240.0) * 1.5) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol, vec3(0.04, 0.07, 0.04), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

const GROUND_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vWorldPos;
void main() {
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const GROUND_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
uniform vec2 uRes;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uHorizonCol;
uniform float uSeason;
uniform float uWet;
uniform float uSnow;
out vec4 outColor;

${PIXEL_ASCII_GLSL}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float r = length(vWorldPos.xz);
  if (r > 29.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.58);
  float n2 = noise2(vWorldPos.xz * 2.9);
  float grit = noise2(vWorldPos.xz * 24.0);

  vec3 dampSilt   = mix(vec3(0.036, 0.032, 0.024), vec3(0.082, 0.072, 0.056), n1 * 0.55 + grit * 0.45);
  vec3 wetStream  = mix(vec3(0.024, 0.058, 0.048), vec3(0.048, 0.092, 0.075), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(dampSilt, wetStream, smoothstep(0.42, 0.80, n2) * 0.44);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.11, 0.075, 0.030), vec3(0.18, 0.115, 0.042), n2), aut * 0.42);
  col = mix(col, vec3(0.06, 0.068, 0.068), win * 0.40);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Sheet / Carpet Moss Shader v2 ---
const PURE_SHEET_MOSS_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..4), y=glyphId, z=size, w=flex
layout(location = 4) in vec2 aLife; // x=phenoSeed, y=variant

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uSnow;
uniform float uBareMode;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;
out float vKind;
out float vVariant;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vVariant = variant;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    if (variant >= 0.75) {
      float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float fade   = 1.0 - smoothstep(0.42 + pSeed * 0.06, 0.56 + pSeed * 0.05, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
    } else if (variant >= 0.45) {
      albedo = mix(albedo, albedo * vec3(1.18, 0.92, 0.72), autPhase * 0.65);
    }
  } else if (kind > 3.5) {
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.82, 1.18, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      albedo = mix(albedo, albedo * vec3(1.14, 1.14, 0.86), springPop * 0.52 * variant);
      vec3 autGold = mix(albedo * vec3(1.10, 0.95, 0.70), vec3(0.40, 0.36, 0.05), smoothstep(0.55, 1.0, variant) * 0.55);
      albedo = mix(albedo, autGold, autPhase * 0.70);
      vec3 winVelvet = mix(albedo * vec3(0.66, 0.80, 0.76), vec3(0.60, 0.74, 0.68), smoothstep(0.68, 1.0, variant) * 0.52);
      albedo = mix(albedo, winVelvet, win * 0.70);
    }
  }

  if (flex > 0.001) {
    float wave = sin(pos.x * 2.8 + pos.z * 2.1 - uTime * (1.8 + uWind * 3.2));
    float sway = (0.004 + uWind * 0.036) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.42;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.64 : 0.86), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.36, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isShoot = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isWetRock = (kind < 0.5 && variant >= 0.35 && variant < 0.72) ? 1.0 : 0.0;
  float isDew   = (kind > 3.5) ? 1.0 : 0.0;

  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.1) * (0.42 + 0.58 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.28 + 0.42 * variant) + backLight * 0.24 * variant) * max(L.y + 0.25, 0.0);

  float wetSpec = (isWetRock * (0.20 + uWet * 0.30) + isDew * 1.15) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.005, 0.022, 0.005), uSkyCol * 0.28 + vec3(0.030, 0.084, 0.015), N.y * 0.5 + 0.5) * 0.34;
  vec3 rockHemi = mix(vec3(0.026, 0.030, 0.028), uSkyCol * 0.32 + vec3(0.038, 0.044, 0.042), N.y * 0.5 + 0.5) * 0.42;
  vec3 hemi = mix(mossHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.18);

  vec3 fuzzTint = mix(vec3(0.36, 0.84, 0.12), vec3(0.76, 0.92, 0.46), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.84, 0.96, 0.88) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isShoot > 0.5) ? 12.5 : ((kind < 1.5) ? 19.5 : ((kind > 3.5) ? 8.5 : 12.5));
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 1.8, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_SHEET_MOSS_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vVariant;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind > 1.5 && vKind < 2.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.46) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.24) discard;
      outColor = vec4(min(vColor * 1.18 + vec3(0.06), vec3(1.0)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.30) discard;
    outColor = vec4(vColor, 1.0);
  }
}
`;

const PARTICLE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed;
uniform mat4 uViewProj;
uniform float uProjScale;
uniform float uTime;
uniform float uMode;
uniform float uWind;
out vec3 vColor;
out float vGlyphId;
out float vActive;

void main() {
  vActive = (uMode > 1.5) ? 1.0 : 0.0;
  vec3 p = aSeed.xyz;
  float ph = aSeed.w;
  if (uMode > 1.5 && uMode < 2.5) {
    float t = fract(ph + uTime * 1.35);
    p.y = mix(6.5, 0.0, t);
    p.x += t * (1.0 + uWind * 2.6);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.5, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.9;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.7;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.060 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
  }
  gl_Position = uViewProj * vec4(p, 1.0);
  if (vActive < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
  }
}
`;

const PARTICLE_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vGlyphId;
in float vActive;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
out vec4 outColor;
void main() {
  if (vActive < 0.5) discard;
  float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
  float u = (g + mix(0.08, 0.92, gl_PointCoord.x)) / uGlyphCount;
  float v = mix(0.08, 0.92, gl_PointCoord.y);
  if (texture(uAtlas, vec2(u, v)).r < 0.42) discard;
  outColor = vec4(vColor, 0.90);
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

function lookAtMat4(eye: [number, number, number], target: [number, number, number]): {
  view: Float32Array;
  right: [number, number, number];
  up: [number, number, number];
  fwd: [number, number, number];
} {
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

  const view = new Float32Array([
    rx, ux, -fx, 0,
    ry, uy, -fy, 0,
    rz, uz, -fz, 0,
    -(rx * eye[0] + ry * eye[1] + rz * eye[2]),
    -(ux * eye[0] + uy * eye[1] + uz * eye[2]),
    fx * eye[0] + fy * eye[1] + fz * eye[2],
    1,
  ]);
  return { view, right: [rx, ry, rz], up: [ux, uy, uz], fwd: [fx, fy, fz] };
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

export class SheetCarpetMossLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: SheetMossLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private mossProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private mossVao: WebGLVertexArrayObject;
  private mossVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedSheetMossCloud;

  private orbitYaw = 0.54;
  private orbitPitch = 0.36;
  private orbitDist = 2.4;
  private orbitTarget: [number, number, number] = [0, 0.34, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: SheetMossLabState = {
    seed: 20261222,
    view: 'log',
    seasonPhase: 0.44,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    blanketCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: SheetMossLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Sheet / Carpet Moss Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.mossProg = compileProgram(gl, PURE_SHEET_MOSS_VS, PURE_SHEET_MOSS_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.mossVao = mkVao();
    this.mossVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateSheetCarpetMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 30.0;
    const verts = new Float32Array([
      -s, 0, -s,   s, 0, -s,   s, 0,  s,
      -s, 0, -s,   s, 0,  s,  -s, 0,  s,
    ]);
    gl.bindVertexArray(this.groundVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.groundVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    gl.bindVertexArray(null);
  }

  private initParticles(): void {
    const gl = this.gl;
    const rng = createRng(99993);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 6.5;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 5.5;
      data[i * 4 + 2] = Math.sin(ang) * rad;
      data[i * 4 + 3] = rng();
    }
    gl.bindVertexArray(this.partVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.bindVertexArray(null);
  }

  private uploadCloud(): void {
    const gl = this.gl;
    const strideBytes = SHEET_MOSS_STRIDE * 4;
    gl.bindVertexArray(this.mossVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mossVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.cloud.data, gl.STATIC_DRAW);

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, strideBytes, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, strideBytes, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, strideBytes, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, strideBytes, 36);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 2, gl.FLOAT, false, strideBytes, 52);
    gl.bindVertexArray(null);

    this.state.pointCount = this.cloud.pointCount;
    this.state.blanketCount = this.cloud.blanketCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: SheetMossView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateSheetCarpetMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: SheetMossView): void {
    this.regenerate(this.state.seed, view);
  }

  public setSeason(phase: number): void {
    this.state.seasonPhase = ((phase % 1) + 1) % 1;
    this.state.autoCycle = false;
    this.onUpdate?.(this.state);
  }

  public toggleAutoCycle(): void {
    this.state.autoCycle = !this.state.autoCycle;
    this.onUpdate?.(this.state);
  }

  public setWeather(w: SheetMossWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: SheetMossTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: SheetMossAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: SheetMossCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.54;
      this.orbitPitch = 0.36;
      this.orbitDist = r * 1.42;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.40;
      this.orbitPitch = 0.38;
      this.orbitDist = 0.68;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy * 0.84, cz];
      this.orbitYaw = 0.74;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.14;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.56;
    }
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.34, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.05, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.34, 14.0);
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
      if (this.state.autoCycle) {
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.030) % 1.0;
      }
      this.render((now - this.startMs) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private getLighting() {
    const storm = this.state.weather === 'storm' ? 0.85 : this.state.weather === 'rain' ? 0.55 : this.state.weather === 'snow' ? 0.45 : 0.0;
    let sunDir: [number, number, number] = [0.56, 0.58, -0.58];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.66, 0.24, -0.71];
      sunCol = [1.86, 1.36, 0.76];
      skyCol = [0.44, 0.60, 0.96];
      zenithCol = [0.16, 0.36, 0.76];
      horizonCol = [0.94, 0.74, 0.48];
    } else if (this.state.timePreset === 'night') {
      sunDir = [-0.42, 0.62, 0.66];
      sunCol = [0.24, 0.34, 0.56];
      skyCol = [0.06, 0.10, 0.20];
      zenithCol = [0.02, 0.03, 0.08];
      horizonCol = [0.06, 0.09, 0.16];
    }

    if (storm > 0.01) {
      sunCol = [mix(sunCol[0], 0.45, storm), mix(sunCol[1], 0.48, storm), mix(sunCol[2], 0.54, storm)];
      zenithCol = [mix(zenithCol[0], 0.16, storm), mix(zenithCol[1], 0.20, storm), mix(zenithCol[2], 0.26, storm)];
      horizonCol = [mix(horizonCol[0], 0.38, storm), mix(horizonCol[1], 0.42, storm), mix(horizonCol[2], 0.48, storm)];
    }

    return { sunDir, sunCol, skyCol, zenithCol, horizonCol };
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
      Math.max(0.08, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.04, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.44 :
      this.state.weather === 'rain' ? 0.56 :
      this.state.weather === 'snow' ? 0.32 : 0.98;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.0;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0.03, 0.04, 0.07, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);

    // 1. Sky Dome
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.skyProg);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.skyProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.skyProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamRight'), cam.right);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamUp'), cam.up);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uCamFwd'), cam.fwd);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTanHalf'), tanHalf);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uZenithCol'), light.zenithCol);
    gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uStorm'), storm);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), elapsed);
    gl.bindVertexArray(this.skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);

    // 2. Damp Stream-Bank Gravel Floor Disc
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.groundProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.groundProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.groundProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSnow'), snow);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII Sheet / Carpet Moss Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.mossProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.mossProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.mossProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.mossProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.mossProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.mossVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;

    if (pMode > 1.5) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(this.partProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.partProg, 'uViewProj'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uProjScale'), projScale);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uTime'), elapsed);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uMode'), pMode);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uWind'), wind);
      gl.uniform1i(gl.getUniformLocation(this.partProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.partProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
      gl.bindVertexArray(this.partVao);
      gl.drawArrays(gl.POINTS, 0, this.partCount);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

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
