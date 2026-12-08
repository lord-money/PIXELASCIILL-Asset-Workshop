// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 2. Sheet / Carpet Moss
// Sheet / Carpet Moss (Hypnum curvifolium / Thuidium delicatulum — thick emerald blankets wrapping fallen logs,
// boulder tops, and damp stream cut-banks with creeping interwoven feathery shoots & cascading moss curtains)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on logs, bark scars, boulders, cut-bank soil, moss under-mat, creeping shoots,
//     bracket fungi, fallen leaves & mist dew:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), dual-layer pleurocarpous carpet construction (solid sculpted wood/stone/bank
//     substrate + deep shadowed forest-emerald felt under-mat + thousands of creeping, curved, downslope-
//     draping 3-point feathery shoots & hanging flank curtains!), tiny golden-olive shelf bracket fungi
//     peeking along mossy log flanks, scattered fallen woodland leaves, backlit velvet carpet sheen,
//     and resilient evergreen bryophyte phenology!
//   - Botanical Anatomy (matching reference photos 9472-9480.jpg):
//       * Pleurocarpous Interwoven Emerald Blankets: Continuous, thick, quilted mats of prostrate
//         branching Hypnum/Thuidium frondlets that hug & wrap curved logs, boulder tops & damp banks
//         (distinct from Cushion Moss's isolated dome pincushions!). Shoots sweep downslope and cascade
//         into shaggy overhanging moss fringes along lower edges and rock lips (9472, 9474, 9475, 9477.jpg).
//       * Authentic Exposed Substrate Contrast: Dark furrowed weathered oak/alder log bark peeking out
//         on shaded undersides & bark scars (9472, 9478.jpg), organically faceted wet dark stream boulders
//         beneath lush chartreuse-emerald boulder blankets (9476, 9477.jpg), and damp dark cut-bank earth
//         & gnarled roots under cascading bank overhangs (9473, 9479.jpg).
//       * Micro-Habitat Accents: Tiny yellow-olive shelf bracket fungi (Stereum/Trametes) emerging along
//         the mossy log flank (9472.jpg), occasional crisp fallen brown woodland leaves resting on the
//         emerald carpet (9472, 9475.jpg), and subtle mist-kissed dew droplets on sunlit ridges.
//   - 4 Distinct Sheet / Carpet Moss Forms (+ Cleanly Spaced All 4 Blankets Showcase):
//       1. Fallen Log Wrap (Default): Thick emerald blanket wrapping a gnarled fallen log with exposed bark underside, hanging flank fringes, bracket fungi & fallen leaves (9472, 9478.jpg).
//       2. Boulder Blanket: Lush chartreuse-to-emerald carpet draping over a broad wet stream boulder & flanking cobbles with overhanging moss curtains (9476, 9477, 9480.jpg).
//       3. Stream Cut-Bank: Terraced damp stream cut-bank overhang & exposed roots draped in thick billowing emerald moss curtains (9473, 9479.jpg).
//       4. Mossy Root Arch: Dramatic gnarled moss-wrapped log/root arch spanning a rocky gully with bare wood strips & shaggy hanging curtains (9474, 9478, 9480.jpg).

export type SheetMossView = 'all' | 'log' | 'boulder' | 'bank' | 'arch';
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

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = substrate: dark weathered log bark/roots (variant < 0.35), wet stream stone
//                              (0.35..0.68), damp cut-bank earth/humus (>= 0.68)
//                          1 = solid deep forest-emerald felt under-mat clinging to substrate
//                          2 = interwoven creeping & cascading feathery carpet shoots (variant: 0=base -> 1=luminous tip!)
//                          3 = micro-accents: yellow-olive shelf bracket fungi (variant < 0.5) & fallen woodland leaves (>= 0.5)
//                          4 = glistening mist/dew droplets on sunlit carpet crests
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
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
  const rng = createRng(seed ^ 0x51a7c3d9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let blanketCount = 0;

  // Plush quilted emerald carpet solo (~70k-96k pts), buttery 60 FPS in All 4 Blankets (~88k pts)
  const dens = view === 'all' ? 0.28 : 1.0;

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
  // HELPER: EMIT A SINGLE CREEPING / CASCADING PLEUROCARPOUS CARPET SHOOT (3-pt curved frondlet)
  //         Follows tangent/downslope of logs, boulders & cut-banks — NOT straight pincushion spikes!
  // ===========================================================================
  const emitCreepingShoot = (
    sx: number, sy: number, sz: number,
    nx: number, ny: number, nz: number,
    tx: number, ty: number, tz: number,
    shootLen: number, limeWarmth: number, sunElev: number,
    billow: number, pSeed: number, isHangingCurtain: boolean
  ) => {
    const hue = rng();
    // Blend surface tangent + gravity droop for hanging curtains, or curved creeping crawl along the carpet top!
    const gravityPull = isHangingCurtain ? rRange(0.72, 1.18) : rRange(0.18, 0.42);
    const lift = isHangingCurtain ? rRange(0.08, 0.22) : rRange(0.30, 0.58);
    const [dx0, dy0, dz0] = normalize3(
      tx + nx * lift + (rng() - 0.5) * 0.42,
      ty + ny * lift - gravityPull + (rng() - 0.5) * 0.22,
      tz + nz * lift + (rng() - 0.5) * 0.42
    );

    // Quilted emerald color depth: deep forest-emerald creases -> plush jewel-emerald -> sunlit bright-lime crests!
    const quiltAO = mix(0.32, 1.22, Math.pow(clamp(sunElev, 0.0, 1.0), 0.58)) * mix(0.76, 1.18, billow);
    const curtainDim = isHangingCurtain ? 0.80 : 1.0;

    for (let k = 0; k < 3; k++) {
      const kt = k * 0.5;
      // Gently curl upward at the very tip of creeping frondlets (signature Hypnum/Thuidium look in 9475.jpg!)
      const curlY = isHangingCurtain ? (-kt * kt * shootLen * 0.35) : (kt * kt * shootLen * 0.22);
      const px = sx + dx0 * (kt * shootLen);
      const py = Math.max(0.005, sy + dy0 * (kt * shootLen) + curlY);
      const pz = sz + dz0 * (kt * shootLen);

      const shootAO = mix(0.28, 1.18, Math.pow(kt, 0.72)) * quiltAO * curtainDim;
      const tipGlow = kt * kt;
      const r = mix(0.016, mix(0.20, 0.40, limeWarmth), tipGlow * 0.76 + sunElev * 0.24) * (0.86 + hue * 0.24) * shootAO;
      const g = mix(0.17,  mix(0.58, 0.70, limeWarmth), kt * 0.72 + sunElev * 0.28) * (0.88 + hue * 0.20) * shootAO;
      const b = mix(0.010, 0.048, tipGlow * 0.60) * shootAO;

      const ptRad = mix(0.0115, 0.0068, kt) * (isHangingCurtain ? 1.08 : 1.0);
      // glyphId: 3 ('W') woven mat base, 14 ('v') / 15 ('^') feathery creeping tips
      const gId = k === 0 ? 3 : (isHangingCurtain ? 14 : 15);
      const flex = isHangingCurtain ? (kt * 0.32) : (kt * 0.14);
      pushPt(px, py, pz, nx, Math.max(0.16, ny), nz, r, g, b,
        2, gId, ptRad, flex, pSeed, clamp(kt * 0.74 + sunElev * 0.26, 0.0, 1.0));
    }
  };

  // ===========================================================================
  // HELPER: TINY YELLOW-OLIVE SHELF BRACKET FUNGI ON MOSSY LOG FLANK (exact 9472.jpg!)
  // ===========================================================================
  const emitBracketFungus = (
    fx: number, fy: number, fz: number,
    outX: number, outZ: number, rad: number, pSeed: number
  ) => {
    const sideX = -outZ, sideZ = outX;
    const nRings = 4;
    for (let r = 0; r < nRings; r++) {
      const rf = (r + 1) / nRings;
      const nArc = 5 + r * 2;
      for (let a = 0; a < nArc; a++) {
        const af = (a / Math.max(1, nArc - 1)) * Math.PI - Math.PI * 0.5;
        const dist = rf * rad;
        const px = fx + (outX * Math.cos(af) + sideX * Math.sin(af)) * dist;
        const py = fy + Math.sin(rf * Math.PI) * 0.004 - rf * 0.003;
        const pz = fz + (outZ * Math.cos(af) + sideZ * Math.sin(af)) * dist;
        // Concentric warm olive-ochre center -> pale cream-yellow rim (exact 9472.jpg!)
        const isRim = (r === nRings - 1);
        pushPt(px, py, pz, outX * 0.2, 0.96, outZ * 0.2,
          isRim ? 0.76 : mix(0.42, 0.64, rf),
          isRim ? 0.78 : mix(0.44, 0.62, rf),
          isRim ? 0.34 : mix(0.10, 0.18, rf),
          3, 3, mix(0.011, 0.008, rf), 0.0, pSeed, 0.25);
      }
    }
  };

  // ===========================================================================
  // HELPER: SCATTERED FALLEN WOODLAND LEAF RESTING ON EMERALD CARPET (exact 9472, 9475.jpg!)
  // ===========================================================================
  const emitFallenLeaf = (lx: number, ly: number, lz: number, nx: number, ny: number, nz: number, yaw: number, pSeed: number) => {
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const len = rRange(0.065, 0.110);
    const wid = len * rRange(0.36, 0.52);
    const hue = rng();
    for (let iu = 0; iu < 6; iu++) {
      const u = (iu / 5.0) * 2.0 - 1.0;
      const wEnv = Math.cos(u * Math.PI * 0.48);
      for (let iv = -1; iv <= 1; iv++) {
        const v = iv * wEnv * 0.75;
        const px = lx + (ca * (u * len * 0.5) - sa * (v * wid * 0.5));
        const py = ly + 0.014 + Math.abs(v) * 0.006;
        const pz = lz + (sa * (u * len * 0.5) + ca * (v * wid * 0.5));
        pushPt(px, py, pz, nx, Math.max(0.5, ny), nz,
          mix(0.34, 0.54, hue), mix(0.18, 0.30, hue), mix(0.055, 0.095, hue),
          3, 3, 0.011, 0.04, pSeed, 0.78);
      }
    }
  };

  // ===========================================================================
  // HELPER: ORGANICALLY FACETED WET STREAM BOULDER WITH OPTIONAL THICK EMERALD BLANKET
  //         (Matching 9476, 9477, 9480.jpg!)
  // ===========================================================================
  const emitMossyStreamBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, stoneBudget: number, mossBudget: number,
    mossThreshold: number, limeWarmth: number, withCurtains: boolean
  ) => {
    blanketCount++;
    const pSeed = rng();
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;

    // 3 natural rock cleavage planes for organic faceted stream boulder shape
    const planes: Array<[number, number, number, number]> = [];
    for (let p = 0; p < 3; p++) {
      const pa = rng() * Math.PI * 2;
      const [pnx, pny, pnz] = normalize3(Math.cos(pa) * 0.85, rRange(0.28, 0.82), Math.sin(pa) * 0.85);
      planes.push([pnx, pny, pnz, rRange(0.70, 0.88)]);
    }

    const evalBoulder = (phi: number, theta: number) => {
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);
      let rScale = 1.0;
      for (let p = 0; p < 3; p++) {
        const [pnx, pny, pnz, pDist] = planes[p];
        const dotP = sx * pnx + sy * pny + sz * pnz;
        if (dotP > pDist) rScale = Math.min(rScale, mix(1.0, pDist / Math.max(0.15, dotP), 0.70));
      }
      const nMacro = fbm3(cx * 1.8 + sx * 2.2, cy * 1.8 + sy * 2.2, cz * 1.8 + sz * 2.2);
      const nFine  = fbm3(cx * 4.5 + sx * 6.5 + 3.1, cy * 4.5 + sy * 6.5, cz * 4.5 + sz * 6.5 - 2.1);
      const warp = rScale * (0.84 + 0.28 * nMacro + 0.08 * (nFine - 0.5));
      const sySlab = sy > 0 ? Math.pow(sy, 0.62) : sy * 0.30;
      const lx = sx * rx * warp, ly = sySlab * ry * warp, lz = sz * rz * warp;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.08, rx)) * cyaw - (sz / Math.max(0.08, rz)) * syaw,
        Math.max(0.10, sySlab / Math.max(0.06, ry)),
        (sx / Math.max(0.08, rx)) * syaw + (sz / Math.max(0.08, rz)) * cyaw
      );
      return { wx, wy, wz, nx, ny, nz, nMacro, nFine };
    };

    // 1. Wet dark grey/slate stream boulder surface
    const nStone = Math.max(360, Math.round(stoneBudget * dens));
    for (let i = 0; i < nStone; i++) {
      const u = (i + rng()) / nStone;
      const phi = Math.acos(clamp(1.0 - u * 1.12, -0.12, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.28;
      const b = evalBoulder(phi, theta);
      if (b.wy < -0.02) continue;
      const st = mix(0.09, 0.26, b.nFine * 0.55 + b.nMacro * 0.45) * mix(0.62, 1.05, clamp(b.wy / Math.max(0.10, ry), 0, 1));
      pushPt(b.wx, b.wy, b.wz, b.nx, b.ny, b.nz,
        st * 0.92, st * 0.96, st * 1.00,
        0, 2, rRange(0.018, 0.028), 0.0, rng(), 0.50);
    }

    // 2. Thick Quilted Sheet / Carpet Moss Blanket wrapping boulder top & spilling over wet lips (9476, 9477.jpg!)
    if (mossBudget > 0) {
      const nMat = Math.max(220, Math.round(mossBudget * 0.28 * dens));
      for (let i = 0; i < nMat; i++) {
        const u = (i + rng()) / nMat;
        const phi = Math.acos(clamp(1.0 - u * 0.96, 0.04, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.28;
        const b = evalBoulder(phi, theta);
        const cov = b.ny + (b.nMacro - 0.50) * 0.45;
        if (cov < mossThreshold) continue;
        const thick = mix(0.016, 0.048, smoothstepJS(mossThreshold, mossThreshold + 0.35, cov)) * (0.75 + 0.45 * b.nFine);
        const sh = mix(0.24, 0.65, b.ny * 0.7 + b.nFine * 0.3);
        pushPt(b.wx + b.nx * thick, b.wy + b.ny * thick, b.wz + b.nz * thick,
          b.nx, b.ny, b.nz, 0.014 * sh, 0.145 * sh, 0.010 * sh,
          1, 0, rRange(0.019, 0.028), 0.0, pSeed, 0.12);
      }

      const nShoots = Math.max(480, Math.round(mossBudget * dens));
      for (let i = 0; i < nShoots; i++) {
        const u = (i + rng()) / nShoots;
        const phi = Math.acos(clamp(1.0 - u * 0.98, 0.02, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.32;
        const b = evalBoulder(phi, theta);
        const cov = b.ny + (b.nMacro - 0.50) * 0.45;
        if (cov < mossThreshold) continue;
        const thick = mix(0.018, 0.052, smoothstepJS(mossThreshold, mossThreshold + 0.35, cov)) * (0.75 + 0.45 * b.nFine);
        const isLip = withCurtains && (cov < mossThreshold + 0.24) && (b.ny < 0.62);
        // Downslope tangent vector so shoots creep outward & drape smoothly over the boulder lip!
        const [tx, ty, tz] = normalize3(b.nx, -0.65, b.nz);
        const sLen = isLip ? rRange(0.055, 0.105) : rRange(0.028, 0.054);
        emitCreepingShoot(
          b.wx + b.nx * thick, b.wy + b.ny * thick, b.wz + b.nz * thick,
          b.nx, b.ny, b.nz, tx, ty, tz,
          sLen, limeWarmth, clamp(b.ny * 0.85 + 0.15, 0, 1), b.nFine, pSeed, isLip
        );
      }

      // Scattered fallen leaves & mist dew on boulder blanket
      const nLeaves = Math.max(2, Math.round(5 * Math.sqrt(dens)));
      for (let l = 0; l < nLeaves; l++) {
        const b = evalBoulder(rRange(0.15, 0.65), rng() * Math.PI * 2);
        if (b.ny > 0.65) emitFallenLeaf(b.wx, b.wy + 0.045, b.wz, b.nx, b.ny, b.nz, rng() * Math.PI * 2, pSeed);
      }
    }
  };

  // ===========================================================================
  // HELPER: FALLEN MOSS-WRAPPED WOODLAND LOG (with bark scars, hanging fringes & bracket fungi! 9472, 9478.jpg!)
  // ===========================================================================
  const emitMossWrappedLog = (
    cx: number, cy: number, cz: number,
    length: number, radBase: number, radTip: number,
    yaw: number, archHeight: number,
    barkBudget: number, mossBudget: number,
    limeWarmth: number, withBracketFungi: boolean, exposeBarkPatches: boolean
  ) => {
    blanketCount++;
    const pSeed = rng();
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;

    const evalLogCenter = (u: number): [number, number, number] => {
      const lx = (u - 0.5) * length;
      const bowZ = Math.sin(u * Math.PI) * length * 0.08;
      const ly = cy + Math.sin(u * Math.PI) * archHeight + (1.0 - u) * 0.05;
      return [cx + lx * cyaw - bowZ * syaw, ly, cz + lx * syaw + bowZ * cyaw];
    };

    const evalLogSurface = (u: number, ang: number) => {
      const [ox, oy, oz] = evalLogCenter(u);
      const [ox2, oy2, oz2] = evalLogCenter(Math.min(1.0, u + 0.02));
      const [ax, ay, az] = normalize3(ox2 - ox, oy2 - oy, oz2 - oz);
      const [sideX, sideY, sideZ] = normalize3(-az, 0.0, ax);
      const [upX, upY, upZ] = normalize3(ay * sideZ - az * sideY, az * sideX - ax * sideZ, ax * sideY - ay * sideX);

      const rad = mix(radBase, radTip, u);
      const flute = 1.0 + 0.12 * Math.sin(ang * 5.0 + u * 4.5);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const nx = sideX * ca + upX * sa;
      const ny = sideY * ca + upY * sa;
      const nz = sideZ * ca + upZ * sa;
      const nBark = fbm3((ox + nx * rad) * 3.8, (oy + ny * rad) * 3.8, (oz + nz * rad) * 3.8);
      const nFine = fbm3((ox + nx * rad) * 8.5 + 4.1, (oy + ny * rad) * 8.5, (oz + nz * rad) * 8.5 - 2.3);
      const rEff = rad * flute * (0.92 + 0.16 * nBark);
      return {
        wx: ox + nx * rEff, wy: oy + ny * rEff, wz: oz + nz * rEff,
        nx, ny, nz, ax, ay, az, nBark, nFine, rEff,
      };
    };

    // 1. Solid furrowed dark weathered wood log cylinder (completely opaque + exposed underside bark!)
    const nBarkPts = Math.max(700, Math.round(barkBudget * dens));
    for (let i = 0; i < nBarkPts; i++) {
      const u = (i + rng()) / nBarkPts;
      const ang = i * golden + (rng() - 0.5) * 0.30;
      const s = evalLogSurface(u, ang);
      if (s.wy < -0.02) continue;
      // Furrowed dark wet woodland bark grain (9472, 9478.jpg!)
      const furrow = Math.sin(ang * 22.0 + s.nBark * 4.0) * 0.5 + 0.5;
      const bk = mix(0.08, 0.22, s.nFine * 0.55 + furrow * 0.45);
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
        bk * 1.16, bk * 0.88, bk * 0.58,
        0, 1, rRange(0.019, 0.028), 0.0, rng(), 0.20);
    }

    // 2. Thick Quilted Emerald Moss Blanket wrapping upper crown & draping down log flanks!
    const nMatPts = Math.max(450, Math.round(mossBudget * 0.30 * dens));
    for (let i = 0; i < nMatPts; i++) {
      const u = (i + rng()) / nMatPts;
      const ang = i * golden + (rng() - 0.5) * 0.28;
      const s = evalLogSurface(u, ang);
      if (s.wy < 0.01) continue;
      // Natural bark-scar windows along flank if exposeBarkPatches (9478.jpg!)
      const scarGap = exposeBarkPatches && (s.nBark < 0.34 && s.ny < 0.72);
      const cov = s.ny + (s.nBark - 0.48) * 0.48;
      if (cov < -0.14 || scarGap) continue;

      const thick = mix(0.015, 0.056, smoothstepJS(-0.14, 0.65, cov)) * (0.72 + 0.50 * s.nFine);
      const sh = mix(0.22, 0.64, clamp(s.ny * 0.65 + 0.35, 0, 1) * (0.7 + 0.3 * s.nFine));
      pushPt(s.wx + s.nx * thick, s.wy + s.ny * thick, s.wz + s.nz * thick,
        s.nx, s.ny, s.nz, 0.014 * sh, 0.142 * sh, 0.009 * sh,
        1, 0, rRange(0.020, 0.030), 0.0, pSeed, 0.12);
    }

    // 3. Thousands of Interwoven Creeping Frondlets + Shaggy Hanging Flank Moss Curtains (9472, 9474, 9475.jpg!)
    const nShoots = Math.max(950, Math.round(mossBudget * dens));
    for (let i = 0; i < nShoots; i++) {
      const u = (i + rng()) / nShoots;
      const ang = i * golden + (rng() - 0.5) * 0.32;
      const s = evalLogSurface(u, ang);
      if (s.wy < 0.015) continue;
      const scarGap = exposeBarkPatches && (s.nBark < 0.34 && s.ny < 0.72);
      const cov = s.ny + (s.nBark - 0.48) * 0.48;
      if (cov < -0.16 || scarGap) continue;

      const thick = mix(0.018, 0.058, smoothstepJS(-0.16, 0.65, cov)) * (0.72 + 0.50 * s.nFine);
      const isCurtain = (s.ny < 0.30 && s.ny > -0.28);
      // Tangent creeps along log axis on top, cascades downward along flanks!
      const [tx, ty, tz] = isCurtain
        ? normalize3(s.nx * 0.35, -0.92, s.nz * 0.35)
        : normalize3(s.ax * 0.65 + s.nx * 0.35, s.ay * 0.45 - 0.25, s.az * 0.65 + s.nz * 0.35);
      const sLen = isCurtain ? rRange(0.068, 0.135) : rRange(0.030, 0.058);
      emitCreepingShoot(
        s.wx + s.nx * thick, s.wy + s.ny * thick, s.wz + s.nz * thick,
        s.nx, s.ny, s.nz, tx, ty, tz,
        sLen, limeWarmth, clamp(s.ny * 0.75 + 0.25, 0, 1), s.nFine, pSeed, isCurtain
      );
    }

    // 4. Tiny Yellow-Olive Bracket Shelf Fungi peeking out along the lower mossy flank (exact 9472.jpg!)
    if (withBracketFungi) {
      const nFungi = Math.max(4, Math.round(9 * Math.sqrt(dens)));
      for (let f = 0; f < nFungi; f++) {
        const u = mix(0.18, 0.84, f / Math.max(1, nFungi - 1)) + rRange(-0.04, 0.04);
        const sideAng = (f % 2 === 0 ? 0.12 : Math.PI - 0.12) + rRange(-0.18, 0.18);
        const s = evalLogSurface(u, sideAng);
        const [ox, , oz] = normalize3(s.nx, 0.0, s.nz);
        emitBracketFungus(s.wx + s.nx * 0.025, s.wy, s.wz + s.nz * 0.025, ox, oz, rRange(0.032, 0.058), pSeed);
      }
    }

    // 5. Scattered Fallen Brown Woodland Leaves resting on top of the mossy log carpet (exact 9472, 9475.jpg!)
    const nLeaves = Math.max(3, Math.round(7 * Math.sqrt(dens)));
    for (let l = 0; l < nLeaves; l++) {
      const u = mix(0.14, 0.86, l / Math.max(1, nLeaves - 1)) + rRange(-0.05, 0.05);
      const topAng = Math.PI * 0.5 + rRange(-0.42, 0.42);
      const s = evalLogSurface(u, topAng);
      emitFallenLeaf(s.wx + s.nx * 0.050, s.wy + s.ny * 0.050, s.wz + s.nz * 0.050, s.nx, s.ny, s.nz, rng() * Math.PI * 2, pSeed);
    }

    // 6. Subtle Mist/Dew Beads along sunlit mossy ridge
    const nDew = Math.max(6, Math.round(18 * Math.sqrt(dens)));
    for (let w = 0; w < nDew; w++) {
      const s = evalLogSurface(rRange(0.12, 0.88), Math.PI * 0.5 + rRange(-0.55, 0.55));
      pushPt(s.wx + s.nx * 0.068, s.wy + s.ny * 0.068, s.wz + s.nz * 0.068,
        s.nx, s.ny, s.nz, 0.74, 0.94, 0.70, 4, 0, rRange(0.0045, 0.0075), 0.05, pSeed, rng());
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT SHEET / CARPET MOSS FORMS!
  // ===========================================================================
  const buildFallenLogWrapPatch = (cx: number, cz: number) => {
    // Hero moss-wrapped fallen log with exposed bark underside, hanging curtains, bracket fungi & flanking wet stream stones (9472, 9478.jpg!)
    emitMossWrappedLog(cx, 0.24, cz, 2.25, 0.28, 0.20, 0.34, 0.09, 4400, 14500, 0.58, true, false);
    // Flanking wet stream cobbles tucked beneath the mossy log
    emitMossyStreamBoulder(cx - 0.62, -0.02, cz + 0.42, 0.34, 0.16, 0.26,  0.50, 1400, 1800, 0.45, 0.46, true);
    emitMossyStreamBoulder(cx + 0.58, -0.02, cz - 0.40, 0.30, 0.14, 0.24, -0.40, 1200, 1400, 0.52, 0.52, false);
  };

  const buildBoulderBlanketPatch = (cx: number, cz: number) => {
    // Broad flat-topped wet stream boulder wrapped in thick chartreuse-emerald carpet moss + overhanging curtains (9476, 9477, 9480.jpg!)
    emitMossyStreamBoulder(cx - 0.06, -0.02, cz - 0.04, 0.84, 0.44, 0.66,  0.28, 3800, 13200, 0.26, 0.72, true);
    // Flanking mossy wet river cobbles forming a natural stream-edge cluster
    emitMossyStreamBoulder(cx + 0.78, -0.02, cz + 0.30, 0.42, 0.24, 0.34, -0.52, 1800,  3400, 0.34, 0.55, true);
    emitMossyStreamBoulder(cx - 0.76, -0.02, cz + 0.38, 0.36, 0.18, 0.28,  0.75, 1400,  2200, 0.44, 0.48, false);
    emitMossyStreamBoulder(cx + 0.44, -0.02, cz - 0.58, 0.38, 0.22, 0.30,  0.18, 1500,  2600, 0.38, 0.62, true);
  };

  const buildStreamCutBankPatch = (cx: number, cz: number) => {
    // Damp terraced stream cut-bank overhang draped in thick cascading emerald moss curtains (9473, 9479.jpg!)
    blanketCount++;
    const pSeed = rng();
    const golden = 2.39996323;

    // 1. Dark wet terraced cut-bank earth & root-laced overhang backing
    const bankPts = Math.max(600, Math.round(3600 * dens));
    for (let i = 0; i < bankPts; i++) {
      const u = (i + rng()) / bankPts; // along bank width X
      const v = rng();                 // from back terrace (0) over lip (0.5) down undercut face (1)
      const lx = (u - 0.5) * 2.10;
      const n1 = fbm3(cx + lx * 1.8, v * 2.2, cz);
      const n2 = fbm3(cx + lx * 4.5 + 3.0, v * 4.5, cz - 2.0);
      let ly: number, lz: number, ny: number, nz: number;
      if (v < 0.55) {
        // Sloping upper mossy bank terrace
        const t = v / 0.55;
        lz = mix(-0.68, 0.28, t) + (n1 - 0.5) * 0.22;
        ly = mix(0.68, 0.36, t) + (n1 - 0.5) * 0.14;
        ny = 0.88; nz = 0.45;
      } else {
        // Steep damp undercut stream face plunging toward water
        const t = (v - 0.55) / 0.45;
        lz = mix(0.28, 0.14, t) + (n1 - 0.5) * 0.16;
        ly = mix(0.36, 0.00, t);
        ny = 0.16; nz = 0.96;
      }
      const [nnx, nny, nnz] = normalize3((n2 - 0.5) * 0.3, ny, nz);
      const earth = mix(0.055, 0.145, n2);
      pushPt(cx + lx, Math.max(0.0, ly), cz + lz, nnx, nny, nnz,
        earth * 1.12, earth * 0.84, earth * 0.54,
        0, 1, rRange(0.022, 0.032), 0.0, rng(), 0.80);
    }

    // 2. Thick Quilted Emerald Blanket + Shaggy Hanging Curtains spilling over the cut-bank lip!
    const nMat = Math.max(400, Math.round(3800 * dens));
    for (let i = 0; i < nMat; i++) {
      const u = (i + rng()) / nMat;
      const v = Math.pow(rng(), 0.78);
      if (v > 0.84) continue;
      const lx = (u - 0.5) * 2.04;
      const n1 = fbm3(cx + lx * 1.8, v * 2.2, cz);
      const n2 = fbm3(cx + lx * 4.5 + 3.0, v * 4.5, cz - 2.0);
      const ly = v < 0.55 ? mix(0.68, 0.36, v / 0.55) + (n1 - 0.5) * 0.14 : mix(0.36, 0.06, (v - 0.55) / 0.45);
      const lz = v < 0.55 ? mix(-0.68, 0.28, v / 0.55) + (n1 - 0.5) * 0.22 : mix(0.28, 0.18, (v - 0.55) / 0.45);
      const ny = v < 0.55 ? 0.88 : 0.25;
      const nz = v < 0.55 ? 0.45 : 0.94;
      const sh = mix(0.24, 0.66, ny * 0.65 + n2 * 0.35);
      pushPt(cx + lx, ly + 0.030, cz + lz + 0.030, 0.0, ny, nz,
        0.014 * sh, 0.148 * sh, 0.010 * sh,
        1, 0, rRange(0.022, 0.032), 0.0, pSeed, 0.12);
    }

    const nShoots = Math.max(1000, Math.round(13500 * dens));
    for (let i = 0; i < nShoots; i++) {
      const u = (i + rng()) / nShoots;
      const v = Math.pow(rng(), 0.76);
      if (v > 0.86) continue;
      const lx = (u - 0.5) * 2.06;
      const n1 = fbm3(cx + lx * 1.8, v * 2.2, cz);
      const n2 = fbm3(cx + lx * 4.5 + 3.0, v * 4.5, cz - 2.0);
      const isFace = (v >= 0.50);
      const ly = !isFace ? mix(0.68, 0.36, v / 0.55) + (n1 - 0.5) * 0.14 : mix(0.38, 0.04, (v - 0.50) / 0.45);
      const lz = !isFace ? mix(-0.68, 0.28, v / 0.55) + (n1 - 0.5) * 0.22 : mix(0.29, 0.20, (v - 0.50) / 0.45);
      const [nx, ny, nz] = normalize3((n2 - 0.5) * 0.25, isFace ? 0.22 : 0.88, isFace ? 0.96 : 0.45);
      const [tx, ty, tz] = isFace ? [0.0, -0.96, 0.28] : [0.0, -0.42, 0.90];
      const sLen = isFace ? rRange(0.075, 0.155) : rRange(0.034, 0.062);
      emitCreepingShoot(
        cx + lx, ly + 0.036, cz + lz + 0.032,
        nx, ny, nz, tx, ty, tz,
        sLen, 0.64, clamp(ny * 0.78 + 0.22, 0, 1), n2, pSeed, isFace
      );
    }

    // Damp mossy stream rocks resting at the foot of the cut-bank
    emitMossyStreamBoulder(cx - 0.54, -0.02, cz + 0.56, 0.34, 0.16, 0.26,  0.35, 1300, 2200, 0.36, 0.58, true);
    emitMossyStreamBoulder(cx + 0.48, -0.02, cz + 0.52, 0.30, 0.15, 0.24, -0.45, 1100, 1800, 0.40, 0.62, true);
  };

  const buildMossyRootArchPatch = (cx: number, cz: number) => {
    // Dramatic gnarled moss-blanketed root/log arch bridging a rocky stream gully with bare bark strips & hanging curtains (9474, 9478, 9480.jpg!)
    emitMossWrappedLog(cx, 0.22, cz, 2.35, 0.30, 0.21, -0.26, 0.36, 4600, 13800, 0.54, true, true);
    // Secondary mossy root buttress branch diverging cleanly off the arch
    emitMossWrappedLog(cx - 0.38, 0.14, cz + 0.34, 1.10, 0.17, 0.10, 0.88, 0.12, 1600, 3600, 0.62, false, true);
    // Wet stream boulders nested beneath the arch
    emitMossyStreamBoulder(cx + 0.12, -0.02, cz + 0.26, 0.32, 0.14, 0.26, 0.42, 1300, 1700, 0.42, 0.50, false);
  };

  let centerX = 0, centerY = 0.34, centerZ = 0, radius = 1.48;
  let macroTarget: [number, number, number] = [0.06, 0.48, 0.08];

  if (view === 'log') {
    buildFallenLogWrapPatch(0, 0);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 1.46;
    macroTarget = [0.04, 0.48, 0.12];
  } else if (view === 'boulder') {
    buildBoulderBlanketPatch(0, 0);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 1.44;
    macroTarget = [0.00, 0.42, 0.18];
  } else if (view === 'bank') {
    buildStreamCutBankPatch(0, 0);
    centerX = 0; centerY = 0.36; centerZ = 0.06; radius = 1.48;
    macroTarget = [0.02, 0.42, 0.30];
  } else if (view === 'arch') {
    buildMossyRootArchPatch(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0.04; radius = 1.56;
    macroTarget = [0.04, 0.62, 0.10];
  } else {
    buildFallenLogWrapPatch(-1.95,  1.65);
    buildBoulderBlanketPatch(1.95,  1.65);
    buildStreamCutBankPatch(-1.95, -1.65);
    buildMossyRootArchPatch( 1.95, -1.65);
    centerX = 0; centerY = 0.36; centerZ = 0; radius = 3.55;
    macroTarget = [-1.90, 0.48, 1.76];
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
// Shaders — Pixel-ASCII Shaded Forest Ravine Sky, Damp Stream-Bed Floor & Pure 3D ASCII Sheet Moss!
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

  float n1 = noise2(vWorldPos.xz * 0.65);
  float n2 = noise2(vWorldPos.xz * 3.2);
  float grit = noise2(vWorldPos.xz * 26.0);

  // Damp dark stream-bank gravel, wet slate silt & shaded humus
  vec3 wetGravel = mix(vec3(0.042, 0.040, 0.036), vec3(0.095, 0.088, 0.074), n1 * 0.55 + grit * 0.45);
  vec3 dampLoam  = mix(vec3(0.032, 0.056, 0.022), vec3(0.068, 0.105, 0.030), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(wetGravel, dampLoam, smoothstep(0.38, 0.80, n2) * 0.44);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.11, 0.072, 0.028), vec3(0.18, 0.11, 0.040), n2), aut * 0.45);
  col = mix(col, vec3(0.06, 0.068, 0.062), win * 0.42);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(14.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Sheet / Carpet Moss Shader (Backlit Feathery Carpet Sheen + Evergreen Phenology!) ---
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

  // --- 1. TRUE EVERGREEN CARPET MOSS PHENOLOGY ---
  float springFlush = smoothstep(0.06, 0.24, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase    = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win         = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 3.5) {
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.84, 1.18, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5 && kind < 3.0) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      albedo = mix(albedo, albedo * vec3(1.14, 1.14, 0.86), springFlush * 0.55 * variant);
      vec3 autGold = mix(albedo * vec3(1.08, 0.94, 0.68), vec3(0.48, 0.36, 0.05), smoothstep(0.54, 1.0, variant) * 0.58);
      albedo = mix(albedo, autGold, autPhase * 0.74);
      vec3 winFrost = mix(albedo * vec3(0.66, 0.82, 0.76), vec3(0.60, 0.76, 0.68), smoothstep(0.66, 1.0, variant) * 0.55);
      albedo = mix(albedo, winFrost, win * 0.68);
    }
  }

  // --- 2. GENTLE HANGING-CURTAIN BREEZE ---
  if (flex > 0.001) {
    float wave = sin(pos.x * 3.8 + pos.z * 2.8 - uTime * (2.0 + uWind * 3.4));
    float sway = (0.003 + uWind * 0.030) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.45;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.86), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.36, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. PLUSH BACKLIT VELVET CARPET SHEEN & WET LOG/STONE GLEAM ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.56) / 1.56, 0.0, 1.0);

  float isShoot = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isWetSub = (kind < 0.5) ? 1.0 : 0.0;
  float isDew   = (kind > 3.5) ? 1.0 : 0.0;

  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.28 + 0.44 * variant) + backLight * 0.24 * variant) * max(L.y + 0.25, 0.0);

  float wetSpec = (isWetSub * (0.14 + uWet * 0.28) + isDew * 1.10) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.006, 0.022, 0.004), uSkyCol * 0.28 + vec3(0.032, 0.084, 0.015), N.y * 0.5 + 0.5) * 0.34;
  vec3 subHemi  = mix(vec3(0.030, 0.032, 0.030), uSkyCol * 0.34 + vec3(0.042, 0.046, 0.044), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(mossHemi, subHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.18);

  vec3 fuzzTint = mix(vec3(0.42, 0.86, 0.14), vec3(0.78, 0.92, 0.48), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.86, 0.96, 0.88) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isShoot > 0.5) ? 11.5 : ((kind < 1.5) ? 19.0 : ((kind > 3.5) ? 8.5 : 13.0));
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

  private orbitYaw = 0.42;
  private orbitPitch = 0.38;
  private orbitDist = 2.4;
  private orbitTarget: [number, number, number] = [0, 0.32, 0];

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
    weather: 'clear',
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
    const rng = createRng(99997);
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
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.38;
      this.orbitDist = r * 1.66;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.32;
      this.orbitPitch = 0.34;
      this.orbitDist = 0.72;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy + 0.04, cz];
      this.orbitYaw = 0.18;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.24;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.76;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.32, 14.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.32, 14.0);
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

    // 2. Damp Stream-Bed Gravel Floor Disc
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
