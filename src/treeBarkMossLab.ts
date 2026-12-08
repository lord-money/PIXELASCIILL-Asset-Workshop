// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 3. Tree-Bark Moss (v2 Ultra-Hyper-Realistic)
// Tree-Bark Moss (Hypnum / Neckera / Orthotrichum — fine vertical green moss streaking the damp/shaded
// side of mature oak, willow, and alder trunks, plus closely draped shaggy bark curtains)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on furrowed trunks, asymmetric root buttresses, upper boughs, gnarled scars,
//     vertical moss streaks, layered bark curtains, sporophyte setae & lichen flecks:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), genuine 3D radial bark-furrow displacement, jagged irregular shaded-side
//     moisture transition (dry grey-brown sunlit bark grading organically into tapering vertical
//     emerald-lime moss tongues separated by deep dark bark fissures!), branching upper boughs
//     (ZERO flat sawed-off bullseye stump cuts!), elongated natural weathered willow bark scars
//     (ZERO circular polka-dot eyes!), closely draped downward-combed olive-emerald waterfall curtains,
//     delicate coppery-gold Spring setae bristles & evergreen bryophyte phenology!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9491-9500.jpg):
//       1. Natural Tapering Upper Boughs & Fractured Living Crown — ZERO Flat Sawed-Off Bullseye Stumps (00:04-00:08, 00:16, 00:28-00:34):
//          replaced flat horizontal concentric-ring stump caps with organically diverging weathered
//          upper boughs & jagged bark-tapering crowns so every trunk reads as a living mature woodland
//          tree rather than a chainsawed stump!
//       2. Jagged Organic Furrow-Following Vertical Moss Streaks — ZERO Straight Vertical Split Line (00:02-00:12, 00:24):
//          modulated the shaded-side moisture boundary with multi-octave vertical streak noise & bark
//          furrow depth so lush basal flare moss tapers irregularly upward into finger-like emerald
//          tongues & mossy ridge islands separated by deep black bark canyons (9491, 9493, 9495.jpg!).
//       3. Elongated Weathered Willow Bark Scars & Closely Draped Shaggy Curtains (00:14, 00:26):
//          replaced circular polka-dot knot eyes on Willow with vertically stretched fissured burl
//          ridges & pale weathered bark splits (9498.jpg), and tightened Shaggy Bark Curtains so
//          hanging olive-emerald waterfall braids drape closely down trunk ridges instead of sticking
//          out horizontally (9497, 9499.jpg!).
//       4. Finer Micro-Sculpted Bark Plates, Asymmetrical Mossy Root Buttresses & Clean Framing (00:02, 00:08, 00:12, 00:18):
//          refined bark plate density (20k pts solo, 0.015-0.022m) eliminating blocky pixel squares,
//          asymmetrically curved gnarled roots replacing symmetrical spokes & stray twigs, and tuned
//          Hero camera distance (2.28x) so full trunks + root flares frame cleanly on portrait mobile!

export type TreeBarkMossView = 'all' | 'oak' | 'willow' | 'alder' | 'curtains';
export type TreeBarkMossWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type TreeBarkMossTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type TreeBarkMossCamPreset = 'hero' | 'macro' | 'shaded' | 'split';
export type TreeBarkMossAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface TreeBarkMossLabState {
  seed: number;
  view: TreeBarkMossView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: TreeBarkMossWeather;
  timePreset: TreeBarkMossTimePreset;
  camPreset: TreeBarkMossCamPreset;
  asciiMode: TreeBarkMossAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  streakCount: number;
  fps: number;
}

export const TREE_BARK_MOSS_STRIDE = 15;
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

export interface GeneratedTreeBarkMossCloud {
  data: Float32Array;
  pointCount: number;
  streakCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateTreeBarkMoss(seed: number, view: TreeBarkMossView): GeneratedTreeBarkMossCloud {
  const rng = createRng(seed ^ 0x3f8a72c5);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let streakCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.38 : 1.0;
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
  // SHARED HELPER: VERTICAL BARK-MOSS TUFT / CLOSELY DRAPED WATERFALL CURTAIN + COPPERY SETAE
  // ===========================================================================
  const emitBarkMossTuft = (
    px: number, py: number, pz: number,
    nx: number, ny: number, nz: number,
    thickness: number, billow: number,
    limeWarmth: number, oliveShift: number,
    pSeed: number,
    curtainMode: boolean,
    withSeta: boolean
  ) => {
    // 1. Clinging deep forest-emerald basal moss mat hugging the bark groove
    const matSh = mix(0.24, 0.80, billow);
    pushPt(
      px + nx * (thickness * 0.36),
      Math.max(0.008, py + ny * (thickness * 0.36)),
      pz + nz * (thickness * 0.36),
      nx, ny, nz,
      mix(0.014, 0.034, oliveShift) * matSh,
      mix(0.175, 0.145, oliveShift) * matSh,
      0.009 * matSh,
      1, 0, rRange(0.014, 0.020), 0.0, pSeed, 0.12
    );

    const bx = px + nx * (thickness * 0.68);
    const by = Math.max(0.010, py + ny * (thickness * 0.68));
    const bz = pz + nz * (thickness * 0.68);
    const hue = rng();

    if (curtainMode) {
      // Closely draped vertical downward-combed hanging moss waterfall braid (hugs the bark! ZERO horizontal spiky bulge! 9497, 9499.jpg!)
      const strandLen = rRange(0.09, 0.24);
      const segs = 8;
      const outPush = rRange(0.005, 0.016); // Tightly draped along the trunk contour!
      const swayLat = (rng() - 0.5) * 0.010;
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const bulge = Math.sin(kt * Math.PI * 0.80) * outPush;
        const wx = bx + nx * bulge + (-nz) * (swayLat * kt);
        const wy = Math.max(0.008, by - kt * strandLen);
        const wz = bz + nz * bulge + (nx) * (swayLat * kt);

        const ao = mix(0.38, 1.18, Math.sin(kt * Math.PI * 0.72 + 0.25)) * mix(0.74, 1.22, billow);
        const tip = smoothstepJS(0.22, 1.0, kt);
        const r = mix(0.024, mix(0.19, 0.35, limeWarmth), tip * 0.70 + oliveShift * 0.30) * (0.86 + hue * 0.24) * ao;
        const g = mix(0.18,  mix(0.49, 0.61, limeWarmth), tip * 0.64 + 0.20) * (0.88 + hue * 0.20) * ao;
        const b = mix(0.011, 0.042, tip * 0.55) * ao;

        const ptRad = mix(0.0105, 0.0064, kt);
        const gId = k === segs - 1 ? 14 : (k % 2 === 0 ? 3 : 15);
        pushPt(wx, wy, wz, nx * 0.90, mix(0.22, -0.10, kt), nz * 0.90,
          r, g, b, 2, gId, ptRad, clamp(0.06 + kt * 0.26, 0.04, 0.34), pSeed, clamp(tip * 0.70 + billow * 0.30, 0.0, 1.0));
      }
    } else {
      // Fine velvety downward-combed vertical bark-moss micro-shoot (9491, 9492, 9496, 9500.jpg!)
      const sLen = rRange(0.016, 0.032);
      const jitterSide = (rng() - 0.5) * 0.48;
      const [shX, shY, shZ] = normalize3(
        nx * 0.72 + (-nz) * jitterSide,
        rRange(-0.62, 0.18),
        nz * 0.72 + (nx) * jitterSide
      );
      const ridgeAO = mix(0.32, 1.24, billow);
      for (let k = 0; k < 3; k++) {
        const kt = k / 2.0;
        const wx = bx + shX * (kt * sLen);
        const wy = Math.max(0.008, by + shY * (kt * sLen));
        const wz = bz + shZ * (kt * sLen);

        const shootAO = mix(0.32, 1.20, Math.pow(kt, 0.74)) * ridgeAO;
        const tipGlow = kt * kt;
        const r = mix(0.016, mix(0.20, 0.40, limeWarmth), tipGlow * 0.78 + oliveShift * 0.18) * (0.86 + hue * 0.24) * shootAO;
        const g = mix(0.18,  mix(0.58, 0.72, limeWarmth), kt * 0.72 + 0.16) * (0.88 + hue * 0.20) * shootAO;
        const b = mix(0.009, 0.050, tipGlow * 0.62) * shootAO;

        const ptRad = mix(0.0092, 0.0058, kt);
        const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
        pushPt(wx, wy, wz,
          nx * 0.68 + shX * 0.32, clamp(ny * 0.55 + shY * 0.45 + 0.18, -0.2, 0.95), nz * 0.68 + shZ * 0.32,
          r, g, b, 2, gId, ptRad, kt * 0.09, pSeed, clamp(kt * 0.72 + billow * 0.28, 0.0, 1.0));
      }
    }

    // Horizontal/upward-curving coppery-gold Spring sporophyte setae bristles (exact 9492.jpg!)
    if (withSeta) {
      const setaLen = rRange(0.032, 0.060);
      const segs = 7;
      const upCurve = rRange(0.20, 0.50);
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const isTip = (k === segs - 1);
        const sx = bx + nx * (kt * setaLen);
        const sy = by + (kt * kt) * (setaLen * upCurve) + 0.004;
        const sz = bz + nz * (kt * setaLen);
        pushPt(sx, sy, sz, nx * 0.7, 0.7, nz * 0.7,
          isTip ? 0.84 : mix(0.50, 0.68, kt),
          isTip ? 0.54 : mix(0.26, 0.38, kt),
          isTip ? 0.10 : 0.06,
          3, isTip ? 3 : 7, isTip ? 0.0064 : 0.0032, kt * 0.36, pSeed, isTip ? 0.88 : 0.25);
      }
    }
  };

  // Compact fallen-leaf & dark humus collar hugging the root forks (ZERO stray floating stick artifacts!)
  const emitRootCollarMulch = (cx: number, cz: number, innerR: number, outerR: number, pSeed: number) => {
    const nItems = Math.max(36, Math.round(96 * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nItems; i++) {
      const a = i * golden + rRange(-0.4, 0.4);
      const r = mix(innerR, outerR, Math.pow(rng(), 0.78));
      const wx = cx + Math.cos(a) * r;
      const wz = cz + Math.sin(a) * r;
      const hue = rng();
      const isMossyPocket = (i % 4 === 0);
      for (let p = 0; p < 4; p++) {
        const pa = p * 1.55 + hue * 6.0;
        const pr = p === 0 ? 0.0 : rRange(0.008, 0.020);
        pushPt(wx + Math.cos(pa) * pr, 0.005 + (isMossyPocket ? 0.004 : 0.0), wz + Math.sin(pa) * pr,
          0.08, 0.99, 0.08,
          isMossyPocket ? 0.036 : mix(0.14, 0.26, hue),
          isMossyPocket ? 0.185 : mix(0.08, 0.14, hue),
          isMossyPocket ? 0.022 : mix(0.03, 0.056, hue),
          0, 3, rRange(0.011, 0.017), 0.0, pSeed, 0.80);
      }
    }
  };

  // Wet stream cobble nestled near Alder trunk base
  const emitWetCobble = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, yaw: number, budget: number, pSeed: number) => {
    const nPts = Math.max(220, Math.round(budget * dens));
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.12, -0.12, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.28;
      const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
      const n = fbm3(cx * 2.5 + sx * 3.0, cy * 2.5 + sy * 3.0, cz * 2.5 + sz * 3.0);
      const syD = sy > 0 ? Math.pow(sy, 0.64) : sy * 0.28;
      const lx = sx * rx * (0.86 + 0.24 * n), ly = syD * ry * (0.86 + 0.24 * n), lz = sz * rz * (0.86 + 0.24 * n);
      const wx = cx + lx * cyaw - lz * syaw, wy = cy + ly, wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.012) continue;
      const [nx, ny, nz] = normalize3((sx / rx) * cyaw - (sz / rz) * syaw, Math.max(0.15, syD / ry), (sx / rx) * syaw + (sz / rz) * cyaw);
      const st = mix(0.09, 0.25, n) * mix(0.60, 1.06, clamp(wy / ry, 0, 1));
      pushPt(wx, wy, wz, nx, ny, nz, st * 0.92, st * 0.96, st * 1.00, 0, 2, rRange(0.016, 0.023), 0.0, pSeed, 0.55);
    }
  };

  // Natural tapering upper bough (replaces flat sawed-off tree stump cut with living branching crown limbs!)
  const emitTaperingUpperBough = (
    bx: number, by: number, bz: number,
    az: number, elevRad: number, length: number,
    rad0: number, rad1: number,
    barkBase: [number, number, number], barkDry: [number, number, number],
    shadedAz: number, limeWarmth: number, oliveShift: number,
    curtainMode: boolean, budget: number, pSeed: number
  ) => {
    const golden = 2.39996323;
    const dirX = Math.cos(az) * Math.cos(elevRad);
    const dirY = Math.sin(elevRad);
    const dirZ = Math.sin(az) * Math.cos(elevRad);
    const [tx, ty, tz] = normalize3(dirX, dirY, dirZ);
    const [latX, latY, latZ] = normalize3(-tz, 0, tx);
    let [upX, upY, upZ] = normalize3(latY * tz - latZ * ty, latZ * tx - latX * tz, latX * ty - latY * tx);
    if (upY < 0) { upX = -upX; upY = -upY; upZ = -upZ; }
    const shadeDirX = Math.cos(shadedAz), shadeDirZ = Math.sin(shadedAz);

    const nPts = Math.max(480, Math.round(budget * dens));
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const ang = i * golden * 1.9 + (rng() - 0.5) * 0.35;
      // Smooth curved taper all the way to a narrow organic point/twig-stub (ZERO flat sawed-off end!)
      const bow = Math.sin(u * Math.PI) * 0.08;
      const r = mix(rad0, rad1, Math.pow(u, 0.82)) * (1.0 - smoothstepJS(0.84, 1.0, u) * 0.72);
      const cx0 = bx + tx * (u * length) + upX * bow;
      const cy0 = by + ty * (u * length) + upY * bow;
      const cz0 = bz + tz * (u * length) + upZ * bow;

      const ca = Math.cos(ang), sa = Math.sin(ang);
      const nF = fbm3((cx0 + ca * r) * 3.6, cy0 * 2.2, (cz0 + sa * r) * 3.6);
      const groove = Math.sin(ang * 11.0 + nF * 3.2);
      const ridge = Math.pow(0.5 + 0.5 * groove, 0.65);
      const rr = r + (ridge - 0.45) * (rad0 * 0.14);

      const ox = (latX * ca + upX * sa) * rr;
      const oy = (latY * ca + upY * sa) * rr;
      const oz = (latZ * ca + upZ * sa) * rr;
      const [nx, ny, nz] = normalize3(ox, oy, oz);

      const ao = mix(0.24, 1.06, ridge);
      const shadeDot = nx * shadeDirX + nz * shadeDirZ;
      const dryMix = clamp(1.0 - smoothstepJS(-0.1, 0.6, shadeDot), 0, 1);
      pushPt(cx0 + ox, cy0 + oy, cz0 + oz, nx, ny, nz,
        mix(barkBase[0], barkDry[0], dryMix) * ao,
        mix(barkBase[1], barkDry[1], dryMix) * ao,
        mix(barkBase[2], barkDry[2], dryMix) * ao,
        0, 1, mix(0.017, 0.011, u), 0.0, pSeed, 0.22);

      // Moss trails naturally up the shaded/upper bough spine and fades cleanly toward the upper bark!
      const mossHere = (shadeDot * 0.55 + ny * 0.45 + (nF - 0.45) * 0.75) * (1.0 - u * 0.55);
      if (mossHere > 0.46 && (i % 3 === 0)) {
        emitBarkMossTuft(cx0 + ox, cy0 + oy, cz0 + oz, nx, ny, nz,
          mix(0.026, 0.012, u), nF, limeWarmth, oliveShift, pSeed, curtainMode && u < 0.40, false);
      }
    }
  };

  // ===========================================================================
  // CORE GENERATOR: SCULPTED 3D FURROWED LIVING TRUNK + ASYMMETRIC ROOTS + UPPER BOUGHS + JAGGED MOSS STREAKS!
  // ===========================================================================
  interface TrunkSpec {
    cx: number;
    cz: number;
    height: number;
    radBase: number;
    radTop: number;
    leanX: number;
    leanZ: number;
    furrowFreq: number;
    furrowDepth: number;
    twistRate: number;
    barkBaseCol: [number, number, number];
    barkDryCol: [number, number, number];
    shadedAz: number;
    mossArcWidth: number;
    basalSleeveH: number;
    limeWarmth: number;
    oliveShift: number;
    curtainMode: boolean;
    withSetae: boolean;
    withBurlsAndKnots: boolean;
    withLichenFlecks: boolean;
    withYFork: boolean;
  }

  const emitMossStreakedTrunk = (sp: TrunkSpec) => {
    streakCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const rootPhase = rng() * Math.PI * 2;
    const shadeDirX = Math.cos(sp.shadedAz), shadeDirZ = Math.sin(sp.shadedAz);

    // Vertically elongated natural bark scars & gnarled burls for Willow (ZERO round polka-dot eyes! 9498.jpg!)
    const burls: Array<{ yFrac: number; ang: number; radY: number; radA: number; scarWood: boolean }> = [];
    if (sp.withBurlsAndKnots) {
      burls.push(
        { yFrac: 0.36, ang: sp.shadedAz + 0.45, radY: 0.24, radA: 0.075, scarWood: true },
        { yFrac: 0.62, ang: sp.shadedAz - 0.58, radY: 0.22, radA: 0.095, scarWood: false },
        { yFrac: 0.48, ang: sp.shadedAz + 2.25, radY: 0.20, radA: 0.090, scarWood: false }
      );
    }

    const evalTrunkSurface = (yFrac: number, ang: number) => {
      const y = yFrac * sp.height;
      const bend = Math.sin(yFrac * Math.PI * 0.9) * 0.065;
      const sx0 = sp.cx + sp.leanX * yFrac + Math.cos(sp.shadedAz + 1.2) * bend;
      const sz0 = sp.cz + sp.leanZ * yFrac + Math.sin(sp.shadedAz + 1.2) * bend;

      const flareEnv = Math.pow(Math.max(0.0, 1.0 - yFrac / 0.32), 2.0);
      // Asymmetrical 5-lobe root buttress flare
      const buttress = 1.0 + flareEnv * (0.46 + 0.32 * Math.sin(ang * 5.0 + rootPhase) + 0.16 * Math.cos(ang * 3.0 - rootPhase));
      const baseR = mix(sp.radBase, sp.radTop, Math.pow(yFrac, 0.72)) * buttress;

      const twistedAng = ang + y * sp.twistRate;
      const fNoise = fbm3(Math.cos(twistedAng) * 2.4 + sp.cx, y * 1.05, Math.sin(twistedAng) * 2.4 + sp.cz);
      const fineN  = fbm3(Math.cos(twistedAng) * 6.8 + 3.1, y * 3.8, Math.sin(twistedAng) * 6.8 - 2.3);
      const grooveWave = Math.sin(twistedAng * sp.furrowFreq + fNoise * 3.6);
      const ridgeProfile = Math.pow(0.5 + 0.5 * grooveWave, 0.60);
      const crossCrack = smoothstepJS(0.10, 0.26, Math.abs(Math.sin(y * 9.8 + fNoise * 4.5)));

      let burlBulge = 0.0;
      let isKnotWood = false;
      for (let b = 0; b < burls.length; b++) {
        const bl = burls[b];
        const dy = ((yFrac - bl.yFrac) * sp.height) / bl.radY;
        const dAng = (Math.atan2(Math.sin(ang - bl.ang), Math.cos(ang - bl.ang)) * baseR) / bl.radA;
        const ellipDist = Math.hypot(dy, dAng);
        if (ellipDist < 1.0) {
          const bFactor = Math.cos(ellipDist * Math.PI * 0.5);
          burlBulge += bFactor * bFactor * 0.055;
          // Elongated vertical weathered bark split (with bark-grain striations, never a flat circle!)
          if (bl.scarWood && ellipDist < 0.62 && ridgeProfile > 0.38) isKnotWood = true;
        }
      }

      const furrowDisp = (ridgeProfile * crossCrack - 0.45) * sp.furrowDepth;
      const r = baseR + furrowDisp + burlBulge + (fineN - 0.5) * 0.012;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const wx = sx0 + ca * r;
      const wz = sz0 + sa * r;

      const grooveSlope = Math.cos(twistedAng * sp.furrowFreq + fNoise * 3.6) * 0.38;
      const [nx, ny, nz] = normalize3(
        ca - sa * grooveSlope,
        flareEnv * 0.45 + (fineN - 0.5) * 0.14,
        sa + ca * grooveSlope
      );

      // JAGGED multi-octave shaded-side transition (breaks any straight vertical line between dry bark & moss! 9493, 9495.jpg!)
      const edgeJagged = (fbm3(ca * 2.8 + sp.cx, y * 0.62, sa * 2.8 + sp.cz) - 0.5) * 0.92
                       + (ridgeProfile - 0.5) * 0.42;
      const shadeDot = ca * shadeDirX + sa * shadeDirZ + edgeJagged * 0.55;
      const shadeMask = smoothstepJS(Math.cos(sp.mossArcWidth), Math.cos(sp.mossArcWidth * 0.25), shadeDot);

      return { wx, wy: y, wz, nx, ny, nz, ridgeProfile, crossCrack, fNoise, fineN, shadeMask, isKnotWood, flareEnv, burlBulge };
    };

    // 1. High-Craft 3D Deeply Furrowed Bark Shell (20,500 pts solo, finer plates eliminate blocky squares!)
    const nBark = Math.max(5200, Math.round(20500 * dens));
    for (let i = 0; i < nBark; i++) {
      const yFrac = (i + rng()) / nBark;
      const ang = i * golden * 2.1 + (rng() - 0.5) * 0.35;
      const s = evalTrunkSurface(yFrac, ang);

      const fissureAO = mix(0.18, 1.08, s.ridgeProfile * (0.42 + 0.58 * s.crossCrack));
      const baseAO = mix(0.68, 1.04, smoothstepJS(0.0, 0.25, yFrac));
      const dampDark = mix(1.0, 0.66, s.shadeMask * 0.72);

      if (s.isKnotWood) {
        const kSh = mix(0.65, 1.05, s.fineN) * mix(0.6, 1.0, s.ridgeProfile);
        pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
          0.36 * kSh, 0.25 * kSh, 0.14 * kSh,
          0, 1, rRange(0.015, 0.021), 0.0, pSeed, 0.56);
      } else if (sp.withLichenFlecks && s.ridgeProfile > 0.74 && s.shadeMask > 0.18 && s.shadeMask < 0.72 && s.fineN > 0.68) {
        const lSh = mix(0.76, 1.12, s.fineN);
        pushPt(s.wx + s.nx * 0.004, s.wy, s.wz + s.nz * 0.004, s.nx, s.ny, s.nz,
          0.34 * lSh, 0.44 * lSh, 0.33 * lSh,
          0, 3, rRange(0.012, 0.018), 0.0, pSeed, 0.76);
      } else {
        const dryMix = (1.0 - s.shadeMask * 0.85) * smoothstepJS(0.32, 0.90, s.ridgeProfile);
        const r = mix(sp.barkBaseCol[0], sp.barkDryCol[0], dryMix) * fissureAO * baseAO * dampDark * (0.90 + s.fineN * 0.20);
        const g = mix(sp.barkBaseCol[1], sp.barkDryCol[1], dryMix) * fissureAO * baseAO * dampDark * (0.90 + s.fineN * 0.20);
        const b = mix(sp.barkBaseCol[2], sp.barkDryCol[2], dryMix) * fissureAO * baseAO * dampDark * (0.90 + s.fineN * 0.20);
        pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
          r, g, b, 0, s.ridgeProfile > 0.5 ? 1 : 2, rRange(0.015, 0.022), 0.0, pSeed, 0.22);
      }
    }

    // 2. Natural Branching Upper Boughs Replacing Flat Sawed-Off Stump Tops (ZERO concentric bullseye rings!)
    const topBend = Math.sin(0.9 * Math.PI) * 0.065;
    const topCx = sp.cx + sp.leanX + Math.cos(sp.shadedAz + 1.2) * topBend;
    const topCz = sp.cz + sp.leanZ + Math.sin(sp.shadedAz + 1.2) * topBend;

    if (sp.withYFork) {
      // Bold Alder Y-shaped rain-runoff upper boughs tapering naturally skyward!
      const forkY = sp.height * 0.86;
      emitTaperingUpperBough(topCx, forkY, topCz, sp.shadedAz + 1.48, 0.96, 1.05, sp.radTop * 0.84, 0.05,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth + 0.12, sp.oliveShift, false, 3200, pSeed);
      emitTaperingUpperBough(topCx, forkY, topCz, sp.shadedAz - 1.52, 0.92, 0.98, sp.radTop * 0.80, 0.05,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth + 0.12, sp.oliveShift, false, 3000, pSeed);
      emitTaperingUpperBough(topCx, forkY + 0.08, topCz, sp.shadedAz + 3.0, 1.05, 0.72, sp.radTop * 0.52, 0.04,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth, sp.oliveShift, false, 1600, pSeed);
    } else {
      // Mature Oak / Willow / Ravine living upper crown boughs (one sturdy main continuation + 2 diverging side limbs!)
      const boughY = sp.height * 0.90;
      emitTaperingUpperBough(topCx, boughY, topCz, sp.shadedAz + 0.35, 1.28, 0.88, sp.radTop * 0.88, 0.06,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth, sp.oliveShift, sp.curtainMode, 2800, pSeed);
      emitTaperingUpperBough(topCx, boughY - 0.06, topCz, sp.shadedAz - 1.65, 0.84, 0.82, sp.radTop * 0.62, 0.045,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth, sp.oliveShift, false, 2000, pSeed);
      emitTaperingUpperBough(topCx, boughY - 0.12, topCz, sp.shadedAz + 2.15, 0.78, 0.72, sp.radTop * 0.54, 0.04,
        sp.barkBaseCol, sp.barkDryCol, sp.shadedAz, sp.limeWarmth, sp.oliveShift, false, 1600, pSeed);
    }

    // 3. Asymmetrical Gnarled Moss-Draped Buttress Surface Roots anchoring cleanly into woodland floor
    const nRoots = 6;
    for (let rIdx = 0; rIdx < nRoots; rIdx++) {
      const ra = rootPhase + (rIdx / nRoots) * Math.PI * 2 + rRange(-0.28, 0.28);
      const rLen = rRange(0.38, 0.82);
      const rRad0 = sp.radBase * rRange(0.28, 0.40);
      const curveSign = (rIdx % 2 === 0 ? 1 : -1) * rRange(0.14, 0.32);
      const isMossyRoot = (Math.cos(ra - sp.shadedAz) > -0.35);
      const segs = Math.max(14, Math.round(28 * sqrtDens));
      const ringPts = Math.max(6, Math.round(9 * sqrtDens));
      for (let k = 0; k < segs; k++) {
        const t = k / Math.max(1, segs - 1);
        const curA = ra + Math.sin(t * Math.PI * 1.2) * curveSign;
        const dist = sp.radBase * 0.68 + t * rLen;
        const rcx = sp.cx + Math.cos(curA) * dist;
        const rcz = sp.cz + Math.sin(curA) * dist;
        const rcy = Math.max(-0.008, 0.13 * (1.0 - t) + Math.sin(t * Math.PI * 1.8) * 0.028);
        const rad = rRad0 * Math.pow(1.0 - t * 0.78, 0.80);
        for (let m = 0; m < ringPts; m++) {
          const ma = (m / Math.max(1, ringPts - 1)) * Math.PI * 1.35 - Math.PI * 0.175;
          const ox = -Math.sin(curA) * Math.cos(ma) * rad;
          const oy = Math.sin(ma) * rad * 0.85;
          const oz = Math.cos(curA) * Math.cos(ma) * rad;
          const py = rcy + oy;
          if (py < -0.01) continue;
          const [nx, ny, nz] = normalize3(ox, Math.max(0.18, oy + 0.02), oz);
          const nTex = fbm3((rcx + ox) * 4.5, py * 4.5, (rcz + oz) * 4.5);
          if (isMossyRoot && ny > 0.42 && nTex > 0.34) {
            emitBarkMossTuft(rcx + ox, py, rcz + oz, nx, ny, nz, 0.026, nTex, sp.limeWarmth, sp.oliveShift, pSeed, false, false);
          } else {
            const bk = mix(0.08, 0.22, nTex);
            pushPt(rcx + ox, py, rcz + oz, nx, ny, nz, bk * 1.12, bk * 0.88, bk * 0.62, 0, 2, 0.017, 0.0, pSeed, 0.22);
          }
        }
      }
    }

    // 4. Organic Furrow-Following Vertical Green Bark-Moss Streaks, Basal Flare Sleeve & Closely Draped Curtains!
    const nMossSamples = Math.max(3800, Math.round((sp.curtainMode ? 8800 : 14200) * dens));
    for (let i = 0; i < nMossSamples; i++) {
      // Natural basal-to-upper-trunk vertical taper (thick plush moss collar at roots -> jagged vertical tongues above! 9495.jpg!)
      const yFrac = Math.pow((i + rng()) / nMossSamples, 0.90);
      const ang = sp.shadedAz + rRange(-sp.mossArcWidth * 1.25, sp.mossArcWidth * 1.25);
      const s = evalTrunkSurface(yFrac, ang);
      if (s.isKnotWood) continue;

      // Strong vertically stretched streak noise + bark ridge alignment -> unmistakable vertical green moss ribbons with dark bark canyons between! (9491, 9493, 9495, 9497.jpg!)
      const streakNoise = fbm3(Math.cos(ang) * 5.2 + sp.cx, s.wy * 0.58, Math.sin(ang) * 5.2 + sp.cz);
      const patchBreak  = fbm3(Math.cos(ang) * 2.4 - 4.1, s.wy * 1.45, Math.sin(ang) * 2.4 + 3.7);
      const billow      = fbm3(s.wx * 4.5 + 2.7, s.wy * 3.2, s.wz * 4.5 - 1.9);

      const basalBoost  = smoothstepJS(sp.basalSleeveH + 0.28, 0.0, yFrac) * 0.50;
      const upperTaper  = smoothstepJS(0.35, 1.0, yFrac) * 0.26;
      // Keep deep dark bark fissure canyons (ridgeProfile < 0.28) peeking cleanly through the vertical streaks!
      const ridgePrefer = smoothstepJS(0.24, 0.88, s.ridgeProfile);
      const mossScore   = s.shadeMask * 0.66 + basalBoost - upperTaper
                        + (streakNoise - 0.46) * 0.92 + (patchBreak - 0.48) * 0.46
                        + ridgePrefer * 0.36 + s.burlBulge * 2.5;

      const threshold = sp.curtainMode ? 0.74 : 0.82;
      if (mossScore < threshold) continue;

      const thickness = mix(0.012, sp.curtainMode ? 0.036 : 0.032, smoothstepJS(threshold, threshold + 0.42, mossScore))
                      * (0.72 + 0.50 * billow);
      const doSeta = sp.withSetae && (i % 15 === 0) && (mossScore > threshold + 0.14);
      emitBarkMossTuft(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, thickness, billow, sp.limeWarmth, sp.oliveShift, pSeed, sp.curtainMode, doSeta);

      if (i % 170 === 0) {
        pushPt(s.wx + s.nx * (thickness + 0.012), s.wy, s.wz + s.nz * (thickness + 0.012),
          s.nx, s.ny, s.nz, 0.72, 0.96, 0.70, 4, 0, rRange(0.0045, 0.0072), 0.06, pSeed, rng());
      }
    }

    emitRootCollarMulch(sp.cx, sp.cz, sp.radBase * 0.88, sp.radBase * 1.85, pSeed);
  };

  // ===========================================================================
  // 4 DISTINCT TREE-BARK MOSS MICRO-HABITAT FORMS (v2 Living Branching Trunks!)
  // ===========================================================================
  const buildOakShadedSide = (cx: number, cz: number) => {
    emitMossStreakedTrunk({
      cx, cz,
      height: 2.15,
      radBase: 0.42,
      radTop: 0.28,
      leanX: 0.06,
      leanZ: -0.04,
      furrowFreq: 17.0,
      furrowDepth: 0.058,
      twistRate: 0.12,
      barkBaseCol: [0.13, 0.11, 0.09],
      barkDryCol:  [0.36, 0.31, 0.25],
      shadedAz: 0.18,
      mossArcWidth: 1.52,
      basalSleeveH: 0.34,
      limeWarmth: 0.62,
      oliveShift: 0.12,
      curtainMode: false,
      withSetae: false,
      withBurlsAndKnots: false,
      withLichenFlecks: true,
      withYFork: false,
    });
  };

  const buildWillowKnottedFurrows = (cx: number, cz: number) => {
    emitMossStreakedTrunk({
      cx, cz,
      height: 2.10,
      radBase: 0.40,
      radTop: 0.27,
      leanX: -0.14,
      leanZ: 0.08,
      furrowFreq: 14.0,
      furrowDepth: 0.064,
      twistRate: 0.44,
      barkBaseCol: [0.15, 0.12, 0.09],
      barkDryCol:  [0.34, 0.28, 0.21],
      shadedAz: 0.24,
      mossArcWidth: 1.64,
      basalSleeveH: 0.38,
      limeWarmth: 0.74,
      oliveShift: 0.18,
      curtainMode: false,
      withSetae: true,
      withBurlsAndKnots: true,
      withLichenFlecks: true,
      withYFork: false,
    });
  };

  const buildAlderStreamTrunk = (cx: number, cz: number) => {
    const pSeed = rng();
    emitMossStreakedTrunk({
      cx, cz,
      height: 1.88,
      radBase: 0.36,
      radTop: 0.25,
      leanX: 0.08,
      leanZ: 0.05,
      furrowFreq: 19.0,
      furrowDepth: 0.046,
      twistRate: 0.08,
      barkBaseCol: [0.10, 0.095, 0.095],
      barkDryCol:  [0.26, 0.24, 0.22],
      shadedAz: 0.32,
      mossArcWidth: 1.68,
      basalSleeveH: 0.44,
      limeWarmth: 0.80,
      oliveShift: 0.22,
      curtainMode: false,
      withSetae: false,
      withBurlsAndKnots: false,
      withLichenFlecks: false,
      withYFork: true,
    });
    emitWetCobble(cx + 0.56, -0.01, cz + 0.36, 0.28, 0.14, 0.22,  0.4, 950, pSeed);
    emitWetCobble(cx - 0.54, -0.01, cz + 0.42, 0.24, 0.12, 0.20, -0.5, 800, pSeed);
  };

  const buildShaggyBarkCurtains = (cx: number, cz: number) => {
    emitMossStreakedTrunk({
      cx, cz,
      height: 2.18,
      radBase: 0.44,
      radTop: 0.30,
      leanX: -0.05,
      leanZ: -0.04,
      furrowFreq: 15.0,
      furrowDepth: 0.060,
      twistRate: 0.06,
      barkBaseCol: [0.10, 0.09, 0.08],
      barkDryCol:  [0.28, 0.25, 0.22],
      shadedAz: 0.28,
      mossArcWidth: 1.80,
      basalSleeveH: 0.48,
      limeWarmth: 0.64,
      oliveShift: 0.46,
      curtainMode: true,
      withSetae: false,
      withBurlsAndKnots: false,
      withLichenFlecks: false,
      withYFork: false,
    });
  };

  let centerX = 0, centerY = 1.24, centerZ = 0, radius = 1.72;
  let macroTarget: [number, number, number] = [0.34, 1.05, 0.14];

  if (view === 'oak') {
    buildOakShadedSide(0, 0);
    centerX = 0; centerY = 1.24; centerZ = 0; radius = 1.72;
    macroTarget = [0.34, 1.02, 0.12];
  } else if (view === 'willow') {
    buildWillowKnottedFurrows(0, 0);
    centerX = -0.05; centerY = 1.22; centerZ = 0.02; radius = 1.72;
    macroTarget = [0.28, 1.04, 0.16];
  } else if (view === 'alder') {
    buildAlderStreamTrunk(0, 0);
    centerX = 0.02; centerY = 1.26; centerZ = 0.02; radius = 1.76;
    macroTarget = [0.26, 1.26, 0.16];
  } else if (view === 'curtains') {
    buildShaggyBarkCurtains(0, 0);
    centerX = -0.02; centerY = 1.26; centerZ = -0.02; radius = 1.74;
    macroTarget = [0.36, 1.08, 0.18];
  } else {
    buildOakShadedSide(       -1.75,  1.52);
    buildWillowKnottedFurrows( 1.75,  1.52);
    buildAlderStreamTrunk(    -1.75, -1.52);
    buildShaggyBarkCurtains(   1.75, -1.52);
    centerX = 0; centerY = 1.24; centerZ = 0; radius = 3.55;
    macroTarget = [-1.42, 1.04, 1.62];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / TREE_BARK_MOSS_STRIDE,
    streakCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Woodland Canopy Sky, Damp Floor & Pure 3D ASCII Tree-Bark Moss v2!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.06, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.55);
  float n2 = noise2(vWorldPos.xz * 2.8);
  float grit = noise2(vWorldPos.xz * 24.0);

  vec3 forestLoam = mix(vec3(0.036, 0.026, 0.016), vec3(0.088, 0.062, 0.034), n1 * 0.55 + grit * 0.45);
  vec3 dampMoss   = mix(vec3(0.026, 0.085, 0.020), vec3(0.056, 0.140, 0.028), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(forestLoam, dampMoss, smoothstep(0.38, 0.80, n2) * 0.42);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.12, 0.075, 0.028), vec3(0.20, 0.12, 0.042), n2), aut * 0.46);
  col = mix(col, vec3(0.06, 0.066, 0.062), win * 0.42);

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

// --- 100% Pure 3D ASCII Tree-Bark Moss Shader v2 ---
const PURE_BARK_MOSS_VS = `#version 300 es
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
    float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
    float fade   = 1.0 - smoothstep(0.46 + pSeed * 0.06, 0.62 + pSeed * 0.05, uSeason);
    sizeScale = emerge * fade;
    if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
  } else if (kind > 3.5) {
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.82, 1.18, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      albedo = mix(albedo, albedo * vec3(1.14, 1.15, 0.86), springPop * 0.55 * variant);
      vec3 autOlive = mix(albedo * vec3(1.10, 0.94, 0.70), vec3(0.42, 0.38, 0.06), smoothstep(0.55, 1.0, variant) * 0.54);
      albedo = mix(albedo, autOlive, autPhase * 0.72);
      vec3 winFrost = mix(albedo * vec3(0.66, 0.80, 0.76), vec3(0.62, 0.76, 0.68), smoothstep(0.68, 1.0, variant) * 0.55);
      albedo = mix(albedo, winFrost, win * 0.70);
    }
  }

  if (flex > 0.001) {
    float wave = sin(pos.y * 3.5 + pos.x * 2.4 - uTime * (2.0 + uWind * 3.4));
    float sway = (0.003 + uWind * 0.026) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.45;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.88), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.28, 0.74, N.y + (kind > 1.5 ? 0.12 : 0.0));
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isShoot = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isDew   = (kind > 3.5) ? 1.0 : 0.0;
  float isWetBark = (kind < 0.5 && variant < 0.65) ? 1.0 : 0.0;

  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.1) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.30 + 0.46 * variant) + backLight * 0.24 * variant) * max(L.y + 0.25, 0.0);
  float wetSpec = (isWetBark * (0.06 + uWet * 0.22) + isDew * 1.15) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 12.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.006, 0.022, 0.005), uSkyCol * 0.28 + vec3(0.032, 0.086, 0.015), N.y * 0.5 + 0.5) * 0.36;
  vec3 barkHemi = mix(vec3(0.028, 0.026, 0.024), uSkyCol * 0.34 + vec3(0.044, 0.040, 0.036), N.y * 0.5 + 0.5) * 0.46;
  vec3 hemi = mix(mossHemi, barkHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.16);

  vec3 fuzzTint = mix(vec3(0.42, 0.86, 0.14), vec3(0.80, 0.94, 0.50), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.84, 0.96, 0.88) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isShoot > 0.5) ? 11.5 : ((kind < 1.5) ? 16.5 : ((kind > 3.5) ? 8.5 : 10.5));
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

const PURE_BARK_MOSS_FS = `#version 300 es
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
      if (dot(c, c) > 0.35) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.24) discard;
      outColor = vec4(min(vColor * 1.18 + vec3(0.06), vec3(1.0)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.38) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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

export class TreeBarkMossLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: TreeBarkMossLabState) => void;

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

  private cloud: GeneratedTreeBarkMossCloud;

  private orbitYaw = 0.88;
  private orbitPitch = 0.16;
  private orbitDist = 3.9;
  private orbitTarget: [number, number, number] = [0, 1.24, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: TreeBarkMossLabState = {
    seed: 20261223,
    view: 'oak',
    seasonPhase: 0.44,
    autoCycle: false,
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    streakCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: TreeBarkMossLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tree-Bark Moss Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.mossProg = compileProgram(gl, PURE_BARK_MOSS_VS, PURE_BARK_MOSS_FS);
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
    this.cloud = generateTreeBarkMoss(this.state.seed, this.state.view);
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
    const strideBytes = TREE_BARK_MOSS_STRIDE * 4;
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
    this.state.streakCount = this.cloud.streakCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: TreeBarkMossView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTreeBarkMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: TreeBarkMossView): void {
    this.regenerate(this.state.seed, view);
    if (view === 'willow') {
      this.state.seasonPhase = 0.22;
      this.state.autoCycle = false;
      this.onUpdate?.(this.state);
    }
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

  public setWeather(w: TreeBarkMossWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: TreeBarkMossTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: TreeBarkMossAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: TreeBarkMossCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.88;
      this.orbitPitch = 0.16;
      this.orbitDist = r * 2.28;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 1.24;
      this.orbitPitch = 0.06;
      this.orbitDist = 0.88;
    } else if (preset === 'shaded') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 1.38;
      this.orbitPitch = 0.10;
      this.orbitDist = r * 1.98;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 2.12;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.42, 14.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.15, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.42, 14.0);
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
    let sunDir: [number, number, number] = [0.64, 0.52, 0.56];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, 0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [0.42, 0.24, -0.87];
      sunCol = [1.86, 1.36, 0.76];
      skyCol = [0.44, 0.60, 0.96];
      zenithCol = [0.16, 0.36, 0.76];
      horizonCol = [0.94, 0.74, 0.48];
    } else if (this.state.timePreset === 'night') {
      sunDir = [0.42, 0.62, 0.66];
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
      Math.max(0.14, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Damp Woodland Floor Disc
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

    // 3. 100% Pure 3D ASCII Tree-Bark Moss Cloud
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
