// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 4. Rock-Ledge Moss
// Rock-Ledge Moss (Ctenidium molluscum / Tortella / Neckera — thin emerald fringes clinging strictly to
// horizontal upward-facing limestone shelves, stepped sedimentary strata & wet dripping cliff overhangs)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stratified limestone slabs, recessed dark undercut seams, scree pebbles,
//     clinging shelf moss mats, feathery fringe shoots, dripping overhang tassels, setae & lichen flecks:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), solid 360-degree grounded stacked sedimentary limestone strata slabs
//     (ZERO floating hollow walls or rounded blobby domes!), deep black undercut bedding shadows,
//     strict upward-facing shelf confinement (leaving pale fractured vertical rock faces crisp and
//     exposed!), delicate overhanging emerald lip fringes & wet drip-tassels, subtle pale crustose
//     limestone lichen patches, tiny Spring coppery setae & evergreen bryophyte phenology!
//   - Botanical & Geological Anatomy (matching reference photos 9522-9531.jpg):
//       * Stratified Sedimentary Limestone Shelves (9522, 9523, 9528, 9530.jpg): Stacked pale silver-grey
//         and warm cream-buff limestone strata slabs with flat chipped upper terraces, sheared vertical
//         fracture faces, and deep dark shadowed horizontal undercut seams between layers.
//       * Strict Horizontal Shelf Confinement (9522, 9524, 9526, 9528, 9530.jpg): Thin (1.5–4.5 cm)
//         velvety bright-emerald to olive-lime moss ribbons cling strictly to upward-facing horizontal
//         shelf tops, step corners & bedding crevices, draping just past the front lip while keeping
//         vertical fractured limestone faces bare for razor-sharp rock-vs-moss contrast.
//       * Dripping Karst Overhang Tassels (9529.jpg): On damp spring-seep terraced ledges, lush emerald
//         shelf mats spill over cantilevered rock rims into tapering icicle-like hanging moss drip-fringes
//         sparkling with micro water beads above pale wet scree pebbles.
//       * Tilted Bedding Seams (9525, 9531.jpg): Angled weathered buff-grey limestone ridges where crisp
//         emerald moss bands trace diagonal stepped bedding channels and pocket ledges.
//   - 4 Distinct Rock-Ledge Moss Forms (+ Cleanly Spaced All 4 Ledges Showcase):
//       1. Limestone Shelves (Default): Stepped 4-tier pale silver-grey limestone outcrop with crisp emerald moss fringes strictly lining every horizontal shelf, deep undercut crevices & fallen woodland leaves (9522, 9528, 9530.jpg).
//       2. Stratified Cliff Face: Closely stacked 6-layer dipping cream-grey sedimentary cliff strata with dark horizontal bedding cracks & delicate feathery moss fringes along every ledge lip (9523, 9524, 9526.jpg).
//       3. Dripping Overhangs: Wet terraced limestone seep ledges with cantilevered overhangs, lush shelf caps & tapering vertical moss drip-tassels over dark hollows & pale scree (9529.jpg).
//       4. Tilted Bedding Seams: Angled weathered buff-grey limestone outcrop ridges with emerald moss ribbons strictly tracing the diagonal stepped bedding ledges & crevices (9525, 9531.jpg).

export type RockLedgeMossView = 'all' | 'shelves' | 'cliff' | 'overhang' | 'seams';
export type RockLedgeMossWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type RockLedgeMossTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type RockLedgeMossCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type RockLedgeMossAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface RockLedgeMossLabState {
  seed: number;
  view: RockLedgeMossView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: RockLedgeMossWeather;
  timePreset: RockLedgeMossTimePreset;
  camPreset: RockLedgeMossCamPreset;
  asciiMode: RockLedgeMossAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  shelfCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = stratified limestone strata (variant < 0.45), dark undercut crevice soil
//                              (0.45..0.70), pale whitish-grey crustose lichen patches (0.70..0.88),
//                              limestone scree pebbles & fallen oak leaves (>= 0.88)
//                          1 = solid deep forest-emerald clinging shelf-moss mat underlay
//                          2 = velvety emerald-to-lime horizontal shelf fringe shoots & hanging lip tassels
//                              (variant: 0=shaded seam emerald -> 1=sunlit bright-lime fringe tip!)
//                          3 = delicate coppery-amber Spring sporophyte setae (variant >= 0.5) & tiny
//                              crevice woodland herb sprouts (< 0.5)
//                          4 = glistening limestone-seep water droplets hanging on drip-tassels & shelf lips
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const ROCK_LEDGE_MOSS_STRIDE = 15;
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

export interface GeneratedRockLedgeMossCloud {
  data: Float32Array;
  pointCount: number;
  shelfCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateRockLedgeMoss(seed: number, view: RockLedgeMossView): GeneratedRockLedgeMossCloud {
  const rng = createRng(seed ^ 0x84c1e927);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let shelfCount = 0;

  // Crisp solid limestone strata & velvety shelf fringes solo (~62k-84k pts) AND solid in All 4 Ledges (~118k pts)!
  const isAll = (view === 'all');
  const dens = isAll ? 0.42 : 1.0;
  const radComp = isAll ? 1.18 : 1.0;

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
  // SHARED HELPER 1: FINE SHELF-MOSS FRINGE CLUSTER + OVERHANGING LIP / DRIP TASSEL
  // ===========================================================================
  const emitShelfMossCluster = (
    px: number, py: number, pz: number,
    nx: number, ny: number, nz: number,
    lipDirX: number, lipDirZ: number,
    thickness: number, billow: number,
    limeWarmth: number, amberFleck: number,
    pSeed: number,
    atFrontLip: boolean,
    dripMode: boolean
  ) => {
    // 1. Solid dark forest-emerald basal moss cushion gripping the horizontal limestone shelf
    const matSh = mix(0.26, 0.82, billow);
    pushPt(
      px + nx * (thickness * 0.38),
      Math.max(0.008, py + ny * (thickness * 0.38)),
      pz + nz * (thickness * 0.38),
      nx, Math.max(0.35, ny), nz,
      0.016 * matSh, 0.165 * matSh, 0.010 * matSh,
      1, 0, rRange(0.014, 0.020), 0.0, pSeed, 0.12
    );

    const bx = px + nx * (thickness * 0.72);
    const by = Math.max(0.010, py + ny * (thickness * 0.72));
    const bz = pz + nz * (thickness * 0.72);
    const hue = rng();

    // 2. Plush velvety upward-and-lipward micro-shoots (3-point feathery shoots!)
    const sLen = rRange(0.018, 0.036);
    const jx = (rng() - 0.5) * 0.55 + (atFrontLip ? lipDirX * 0.48 : 0.0);
    const jz = (rng() - 0.5) * 0.55 + (atFrontLip ? lipDirZ * 0.48 : 0.0);
    const [shX, shY, shZ] = normalize3(nx * 0.45 + jx, ny * 0.78 + (atFrontLip ? 0.06 : 0.38), nz * 0.45 + jz);
    const ridgeAO = mix(0.34, 1.24, billow);
    // Occasional tiny warm copper-bronze weathered moss patches like 9523.jpg!
    const isBronzePatch = (amberFleck > 0.01) && (hue < amberFleck);

    for (let k = 0; k < 3; k++) {
      const kt = k / 2.0;
      const wx = bx + shX * (kt * sLen);
      const wy = Math.max(0.008, by + shY * (kt * sLen));
      const wz = bz + shZ * (kt * sLen);

      const shootAO = mix(0.32, 1.20, Math.pow(kt, 0.72)) * ridgeAO;
      const tipGlow = kt * kt;
      let r: number, g: number, b: number;
      if (isBronzePatch) {
        r = mix(0.18, 0.52, kt) * shootAO;
        g = mix(0.16, 0.34, kt) * shootAO;
        b = 0.028 * shootAO;
      } else {
        r = mix(0.018, mix(0.18, 0.38, limeWarmth), tipGlow * 0.78 + 0.14) * (0.86 + hue * 0.24) * shootAO;
        g = mix(0.19,  mix(0.56, 0.70, limeWarmth), kt * 0.70 + 0.18) * (0.88 + hue * 0.20) * shootAO;
        b = mix(0.010, 0.048, tipGlow * 0.62) * shootAO;
      }

      const ptRad = mix(0.0094, 0.0058, kt);
      const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
      pushPt(wx, wy, wz,
        nx * 0.52 + shX * 0.48, Math.max(0.22, ny * 0.52 + shY * 0.48), nz * 0.52 + shZ * 0.48,
        r, g, b, 2, gId, ptRad, kt * 0.10, pSeed, clamp(kt * 0.72 + billow * 0.28, 0.0, 1.0));
    }

    // 3. Overhanging Shelf-Lip Fringe OR Tapering Wet Karst Drip-Tassels ("Moss Icicles" — exact 9524, 9526, 9529.jpg!)
    if (atFrontLip) {
      const doTassel = dripMode ? (rng() < 0.68) : (rng() < 0.42);
      if (doTassel) {
        // Tapered icicle-like hanging drip fringe on wet overhangs (0.09-0.23m), or short crisp fringe on dry shelves (0.04-0.11m)!
        const hangLen = dripMode ? rRange(0.09, 0.23) : rRange(0.04, 0.11);
        const segs = dripMode ? 8 : 5;
        const outPush = rRange(0.010, 0.024);
        for (let h = 0; h < segs; h++) {
          const ht = h / (segs - 1);
          const hx = bx + lipDirX * (outPush * (1.0 - ht * 0.45)) + (rng() - 0.5) * 0.006;
          const hy = Math.max(0.008, by - ht * hangLen);
          const hz = bz + lipDirZ * (outPush * (1.0 - ht * 0.45)) + (rng() - 0.5) * 0.006;
          const hAO = mix(0.72, 0.42, ht) * mix(0.78, 1.18, billow);
          pushPt(hx, hy, hz, lipDirX * 0.85, 0.24, lipDirZ * 0.85,
            mix(0.024, 0.18, 1.0 - ht * 0.4) * hAO,
            mix(0.24,  0.50, 1.0 - ht * 0.35) * hAO,
            0.018 * hAO,
            2, h === segs - 1 ? 14 : 3, mix(0.0096, 0.0052, ht),
            clamp(0.14 + ht * 0.48, 0.12, 0.66), pSeed, mix(0.32, 0.62, 1.0 - ht * 0.5));
        }
        // Glistening karst seep droplet perched right at the tip of the drip-tassel! (9529.jpg!)
        if (dripMode && rng() < 0.38) {
          pushPt(bx + lipDirX * (outPush * 0.55), Math.max(0.008, by - hangLen - 0.006), bz + lipDirZ * (outPush * 0.55),
            lipDirX * 0.6, 0.5, lipDirZ * 0.6,
            0.78, 0.96, 0.84, 4, 0, rRange(0.0045, 0.0075), 0.55, pSeed, rng());
        }
      }
    }
  };

  // Delicate coppery-amber Spring sporophyte seta rising from a mossy limestone shelf
  const emitShelfSporeSeta = (px: number, py: number, pz: number, pSeed: number) => {
    const h = rRange(0.028, 0.052);
    const a = rng() * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < 6; k++) {
      const t = k / 5.0;
      const isTip = (k === 5);
      pushPt(px + ca * (t * 0.010), py + t * h, pz + sa * (t * 0.010),
        ca * 0.25, 0.95, sa * 0.25,
        isTip ? 0.78 : 0.52, isTip ? 0.46 : 0.24, isTip ? 0.08 : 0.05,
        3, isTip ? 3 : 7, isTip ? 0.0060 : 0.0028, t * 0.36, pSeed, isTip ? 0.88 : 0.62);
    }
  };

  // Tiny 3-leaf limestone-crevice woodland herb sprout tucked into a mossy bedding crack (exact 9524, 9526.jpg!)
  const emitTinyCreviceSprout = (px: number, py: number, pz: number, outX: number, outZ: number, pSeed: number) => {
    const [ox, , oz] = normalize3(outX, 0, outZ);
    for (let k = 0; k < 5; k++) {
      const t = k / 4.0;
      pushPt(px + ox * (t * 0.045), py + t * 0.065, pz + oz * (t * 0.045),
        ox * 0.3, 0.95, oz * 0.3, 0.14, 0.36, 0.06, 3, 7, 0.0042, t * 0.25, pSeed, 0.15);
    }
    const tx = px + ox * 0.045, ty = py + 0.065, tz = pz + oz * 0.045;
    for (let l = 0; l < 3; l++) {
      const la = Math.atan2(oz, ox) + (l - 1) * 0.95;
      const ca = Math.cos(la), sa = Math.sin(la);
      for (let m = 1; m <= 3; m++) {
        const mf = m / 3.0;
        pushPt(tx + ca * (mf * 0.036), ty + 0.008 - mf * 0.006, tz + sa * (mf * 0.036),
          ca * 0.2, 0.96, sa * 0.2, 0.12, 0.48, 0.07, 3, 3, mix(0.011, 0.008, mf), 0.30, pSeed, 0.25);
      }
    }
  };

  // Curled fallen woodland oak leaf caught on a limestone step shelf (exact 9522.jpg!)
  const emitFallenLeafOnLedge = (cx: number, cy: number, cz: number, yaw: number, len: number, pSeed: number) => {
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const sx = -sa, sz = ca;
    const hue = rng();
    for (let iu = 0; iu < 5; iu++) {
      const u = iu / 4.0;
      const wEnv = Math.sin(u * Math.PI) * (len * 0.30);
      for (let iv = -1; iv <= 1; iv++) {
        const lat = iv * wEnv * 0.65;
        const curl = Math.abs(iv) * 0.006 + Math.sin(u * Math.PI) * 0.005;
        pushPt(cx + ca * ((u - 0.5) * len) + sx * lat, cy + 0.007 + curl, cz + sa * ((u - 0.5) * len) + sz * lat,
          sx * iv * 0.25, 0.96, sz * iv * 0.25,
          mix(0.32, 0.52, hue), mix(0.16, 0.27, hue), mix(0.05, 0.09, hue),
          0, 3, 0.0092, 0.0, pSeed, 0.94);
      }
    }
  };

  // Pale limestone scree chips & small fallen pebbles along the outcrop foot (exact 9525, 9529, 9530.jpg!)
  const emitLimestoneScreeFoot = (cx: number, cz: number, rx: number, rz: number, count: number, warmBuff: boolean, pSeed: number) => {
    const nRocks = Math.max(12, Math.round(count * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nRocks; i++) {
      const a = i * golden + rRange(-0.4, 0.4);
      const rf = mix(0.82, 1.24, rng());
      const px = cx + Math.cos(a) * rx * rf;
      const pz = cz + Math.sin(a) * rz * rf;
      const pr = rRange(0.032, 0.095);
      const ph = pr * rRange(0.32, 0.58);
      const colVal = mix(0.28, 0.62, rng());
      const pts = Math.max(8, Math.round(20 * Math.sqrt(dens)));
      for (let k = 0; k < pts; k++) {
        const u = (k + rng()) / pts;
        const phi = Math.acos(clamp(1.0 - u, 0, 1));
        const th = k * golden;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        pushPt(px + sx * pr, Math.max(0.004, sy * ph), pz + sz * pr * 0.82,
          sx * 0.5, Math.max(0.4, sy), sz * 0.5,
          colVal * (warmBuff ? 1.06 : 0.95), colVal * (warmBuff ? 1.01 : 0.97), colVal * (warmBuff ? 0.90 : 1.01),
          0, 2, rRange(0.012, 0.018), 0.0, pSeed, 0.90);
      }
    }
  };

  // ===========================================================================
  // CORE GEOLOGICAL PRIMITIVE: SOLID 3D FRACTURED HORIZONTAL LIMESTONE STRATUM SLAB
  //    + STRICT UPWARD-FACING SHELF MOSS FRINGE!
  //    (Solid top shelf + chipped vertical fractured cliff rim + recessed dark undercut bottom!)
  // ===========================================================================
  interface LimestoneSlabSpec {
    cx: number;
    yBot: number;
    cz: number;
    rx: number;        // half-width X
    rz: number;        // half-depth Z
    thickness: number; // stratum thickness Y
    yaw: number;
    dipX: number;      // gentle geological dip slope along X (for dipping strata / tilted seams!)
    dipZ: number;      // gentle geological dip slope along Z
    warmBuff: number;  // 0 = cool silver-grey karst (9522), 1 = warm cream-buff limestone (9530, 9531)
    undercutAmt: number; // recessed shadow undercut along lower slab edge (0.04..0.16)
    rockBudget: number;
    mossBudget: number;
    mossEdgeBias: number; // 0 = broad shelf coverage, 1 = concentrated right near front step lip & crevices!
    limeWarmth: number;
    amberFleck: number;
    dripMode: boolean;
    frontOnlyMoss: boolean; // keep moss concentrated along the exposed front terrace step when another slab sits behind it
    shelfDepthCutZ: number; // local Z > shelfDepthCutZ is the exposed front terrace step!
  }

  const emitLimestoneStratumSlab = (sp: LimestoneSlabSpec) => {
    shelfCount++;
    const pSeed = rng();
    const cyaw = Math.cos(sp.yaw), syaw = Math.sin(sp.yaw);
    const golden = 2.39996323;
    const shapePhase = rng() * Math.PI * 2;

    // Organic fractured polygon-like limestone outline (jagged natural rock profile, ZERO square box or smooth circle!)
    const evalOutlineR = (ang: number): number => {
      const n1 = Math.sin(ang * 2.0 + shapePhase) * 0.12
               + Math.cos(ang * 3.0 - shapePhase * 0.7) * 0.10
               + Math.sin(ang * 5.0 + shapePhase * 1.4) * 0.06;
      const chip = (fbm3(Math.cos(ang) * 2.8 + sp.cx, sp.yBot * 2.2, Math.sin(ang) * 2.8 + sp.cz) - 0.5) * 0.24;
      return clamp(0.96 + n1 + chip, 0.68, 1.24);
    };

    const toWorld = (lx: number, lyLocal: number, lz: number): [number, number, number] => {
      const dipY = lx * sp.dipX + lz * sp.dipZ;
      const wx = sp.cx + lx * cyaw - lz * syaw;
      const wy = sp.yBot + lyLocal + dipY;
      const wz = sp.cz + lx * syaw + lz * cyaw;
      return [wx, wy, wz];
    };

    const rotNormal = (lnx: number, lny: number, lnz: number): [number, number, number] => {
      return normalize3(lnx * cyaw - lnz * syaw, lny, lnx * syaw + lnz * cyaw);
    };

    const emitStoneColor = (
      wx: number, wy: number, wz: number,
      nx: number, ny: number, nz: number,
      nMacro: number, nFine: number,
      isUndercut: boolean, isTopShelf: boolean
    ) => {
      // Deep charcoal shadow inside horizontal undercut seams (gives dramatic stacked strata readability! 9523, 9524, 9528, 9530.jpg!)
      const undercutAO = isUndercut ? 0.24 : 1.0;
      // Subtle horizontal sedimentary laminations inside each slab face
      const strataBand = 0.86 + 0.14 * Math.sin(wy * 46.0 + nMacro * 3.5);
      // Pale weathered silver-grey OR warm cream-buff limestone palette
      const baseTone = mix(0.28, 0.68, nFine * 0.48 + nMacro * 0.52) * strataBand * undercutAO;
      const sideShade = isTopShelf ? 1.05 : mix(0.76, 1.02, clamp(ny * 0.5 + 0.5, 0, 1));
      const st = baseTone * sideShade;

      // Occasional pale whitish-grey crustose rock lichen flecks on exposed vertical rock faces (exact 9523, 9524, 9530.jpg!)
      if (!isUndercut && !isTopShelf && nFine > 0.72 && nMacro > 0.56) {
        const lSh = mix(0.72, 1.05, nFine);
        pushPt(wx + nx * 0.003, wy, wz + nz * 0.003, nx, ny, nz,
          0.66 * lSh, 0.70 * lSh, 0.66 * lSh, 0, 3, rRange(0.013, 0.019), 0.0, pSeed, 0.78);
      } else {
        const r = st * mix(0.95, 1.08, sp.warmBuff);
        const g = st * mix(0.97, 1.02, sp.warmBuff);
        const b = st * mix(1.02, 0.88, sp.warmBuff);
        pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, 2, rRange(0.017, 0.025), 0.0, pSeed, isUndercut ? 0.55 : 0.28);
      }
    };

    // 1. SOLID 3D LIMESTONE SLAB (Top Shelf Surface + Sheared Fractured Vertical Rim + Recessed Dark Undercut Base!)
    const nRock = Math.max(900, Math.round(sp.rockBudget * 1.65 * dens));
    const topFrac = 0.48;
    const rimFrac = 0.40;

    for (let i = 0; i < nRock; i++) {
      const sel = rng();
      if (sel < topFrac) {
        // Horizontal upward-facing chipped limestone shelf top
        const rf = Math.sqrt(rng());
        const ang = i * golden + (rng() - 0.5) * 0.35;
        const outR = evalOutlineR(ang);
        const lx = Math.cos(ang) * sp.rx * outR * rf;
        const lz = Math.sin(ang) * sp.rz * outR * rf;
        const nMacro = fbm3((sp.cx + lx) * 2.4, sp.yBot * 3.0, (sp.cz + lz) * 2.4);
        const nFine  = fbm3((sp.cx + lx) * 7.2 + 2.1, sp.yBot * 6.0, (sp.cz + lz) * 7.2 - 1.7);
        // Subtle chipped bevel right at the outer shelf rim
        const edgeBevel = smoothstepJS(0.86, 1.0, rf) * (sp.thickness * 0.14);
        const ly = sp.thickness + (nMacro - 0.5) * 0.028 + (nFine - 0.5) * 0.010 - edgeBevel;
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        if (wy < -0.012) continue;
        const [nx, ny, nz] = rotNormal(-sp.dipX + (nFine - 0.5) * 0.16, 1.0, -sp.dipZ + (nFine - 0.5) * 0.16);
        emitStoneColor(wx, wy, wz, nx, ny, nz, nMacro, nFine, false, true);
      } else if (sel < topFrac + rimFrac) {
        // Sheared fractured vertical limestone edge face (with realistic overhang taper into lower undercut!)
        const ang = (i * golden * 1.6) + (rng() - 0.5) * 0.35;
        const outR = evalOutlineR(ang);
        const hFrac = rng(); // 0 = bottom undercut lip, 1 = top chipped shelf rim
        const undercutPull = (1.0 - smoothstepJS(0.0, 0.45, hFrac)) * sp.undercutAmt;
        const stepJag = Math.sin(hFrac * Math.PI * 3.0 + ang * 4.0) * 0.025;
        const rMul = Math.max(0.55, outR - undercutPull + stepJag);
        const lx = Math.cos(ang) * sp.rx * rMul;
        const lz = Math.sin(ang) * sp.rz * rMul;
        const ly = hFrac * sp.thickness;
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        if (wy < -0.012) continue;
        const nMacro = fbm3(wx * 2.6, wy * 4.0, wz * 2.6);
        const nFine  = fbm3(wx * 7.8 + 1.3, wy * 8.0, wz * 7.8 - 2.9);
        const [nx, ny, nz] = rotNormal(Math.cos(ang) / Math.max(0.2, sp.rx), (hFrac < 0.25 ? -0.35 : 0.08), Math.sin(ang) / Math.max(0.2, sp.rz));
        const isDarkSeam = (hFrac < 0.22);
        emitStoneColor(wx, wy, wz, nx, ny, nz, nMacro, nFine, isDarkSeam, false);
      } else {
        // Recessed dark shadowed underside / bedding-seam floor closing the overhang cleanly!
        const rf = mix(0.60, 0.96, rng());
        const ang = i * golden;
        const outR = evalOutlineR(ang);
        const lx = Math.cos(ang) * sp.rx * (outR - sp.undercutAmt * 0.7) * rf;
        const lz = Math.sin(ang) * sp.rz * (outR - sp.undercutAmt * 0.7) * rf;
        const [wx, wy, wz] = toWorld(lx, 0.008, lz);
        if (wy < 0.004) continue;
        const nFine = fbm3(wx * 6.0, wy * 6.0, wz * 6.0);
        emitStoneColor(wx, wy, wz, 0.0, -0.85, 0.25, nFine, nFine, true, false);
      }
    }

    // 2. STRICT UPWARD-FACING ROCK-LEDGE MOSS FRINGES CLINGING TO HORIZONTAL SHELF TOPS & LIPS!
    const nMoss = Math.max(320, Math.round(sp.mossBudget * 1.30 * dens));
    for (let i = 0; i < nMoss; i++) {
      // Bias radial placement toward the shelf lip & step joints so moss forms crisp linear shelf fringes! (9522, 9524, 9528, 9530.jpg!)
      const rawR = rng();
      const rf = mix(Math.sqrt(rawR), Math.pow(rawR, 0.28), sp.mossEdgeBias);
      const ang = i * golden * 1.3 + (rng() - 0.5) * 0.38;
      const outR = evalOutlineR(ang);
      const lx = Math.cos(ang) * sp.rx * outR * clamp(rf, 0.02, 0.99);
      const lz = Math.sin(ang) * sp.rz * outR * clamp(rf, 0.02, 0.99);

      // If another stratum slab sits behind this shelf, confine moss cleanly to the exposed front step terrace!
      if (sp.frontOnlyMoss && lz < sp.shelfDepthCutZ) continue;

      const nMacro = fbm3((sp.cx + lx) * 2.4, sp.yBot * 3.0, (sp.cz + lz) * 2.4);
      const nFine  = fbm3((sp.cx + lx) * 7.2 + 2.1, sp.yBot * 6.0, (sp.cz + lz) * 7.2 - 1.7);
      const edgeBevel = smoothstepJS(0.86, 1.0, rf) * (sp.thickness * 0.14);
      const ly = sp.thickness + (nMacro - 0.5) * 0.028 + (nFine - 0.5) * 0.010 - edgeBevel;
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      if (wy < 0.012) continue;

      // Patchy organic shelf-ribbon mask (leaves patches of clean pale grey limestone shelf visible like 9522, 9530, 9531.jpg!)
      const patchN = fbm3(wx * 2.9 + 5.1, wy * 2.5, wz * 2.9 - 3.7);
      const lipBoost = smoothstepJS(0.72, 0.98, rf) * 0.34;
      const seamBoost = sp.frontOnlyMoss ? smoothstepJS(sp.shelfDepthCutZ + 0.34, sp.shelfDepthCutZ, lz) * 0.38 : 0.0;
      const mossMask = patchN + lipBoost + seamBoost;
      if (mossMask < (sp.dripMode ? 0.54 : 0.64)) continue;

      const [nx, ny, nz] = rotNormal(-sp.dipX, 1.0, -sp.dipZ);
      // Strictly horizontal/upward-facing limestone shelf check!
      if (ny < 0.68) continue;

      const [lipX, , lipZ] = rotNormal(Math.cos(ang), 0.0, Math.sin(ang));
      const atFrontLip = (rf > 0.87);
      const thickness = mix(0.014, sp.dripMode ? 0.046 : 0.036, smoothstepJS(0.60, 1.05, mossMask)) * (0.76 + 0.44 * nFine);
      emitShelfMossCluster(wx, wy, wz, nx, ny, nz, lipX, lipZ, thickness, patchN, sp.limeWarmth, sp.amberFleck, pSeed, atFrontLip, sp.dripMode);

      if (i % 90 === 0 && !atFrontLip) {
        emitShelfSporeSeta(wx + nx * thickness, wy + ny * thickness, wz + nz * thickness, pSeed);
      }
      if (i % 150 === 0 && atFrontLip && !sp.dripMode) {
        pushPt(wx + lipX * 0.014, wy + 0.016, wz + lipZ * 0.014,
          nx, ny, nz, 0.74, 0.96, 0.74, 4, 0, rRange(0.0045, 0.0072), 0.06, pSeed, rng());
      }
    }
  };

  // ===========================================================================
  // 4 DISTINCT ROCK-LEDGE MOSS FORMS (Grounded 360° Stratified Limestone Outcrops!)
  // ===========================================================================

  // 1. LIMESTONE SHELVES (Default): Classic 4-step pale silver-grey limestone outcrop with plush emerald shelf fringes & fallen leaves (9522, 9528, 9530.jpg!)
  const buildLimestoneShelves = (cx: number, cz: number) => {
    const pSeed = rng();
    // Base wide foundation slab grounded cleanly at y = 0
    emitLimestoneStratumSlab({
      cx: cx + 0.02, yBot: 0.00, cz: cz + 0.16,
      rx: 1.18, rz: 0.88, thickness: 0.24, yaw: 0.14, dipX: -0.04, dipZ: -0.02,
      warmBuff: 0.22, undercutAmt: 0.08, rockBudget: 3800, mossBudget: 2800,
      mossEdgeBias: 0.52, limeWarmth: 0.62, amberFleck: 0.0, dripMode: false,
      frontOnlyMoss: true, shelfDepthCutZ: 0.24,
    });
    // 2nd stepped shelf recessed slightly backward (creating a wide clean horizontal moss-fringed terrace!)
    emitLimestoneStratumSlab({
      cx: cx - 0.04, yBot: 0.24, cz: cz - 0.04,
      rx: 1.06, rz: 0.72, thickness: 0.22, yaw: 0.10, dipX: -0.04, dipZ: -0.02,
      warmBuff: 0.18, undercutAmt: 0.10, rockBudget: 3400, mossBudget: 2700,
      mossEdgeBias: 0.58, limeWarmth: 0.68, amberFleck: 0.0, dripMode: false,
      frontOnlyMoss: true, shelfDepthCutZ: 0.16,
    });
    // 3rd stepped shelf
    emitLimestoneStratumSlab({
      cx: cx + 0.04, yBot: 0.46, cz: cz - 0.20,
      rx: 0.94, rz: 0.58, thickness: 0.21, yaw: 0.18, dipX: -0.03, dipZ: -0.02,
      warmBuff: 0.14, undercutAmt: 0.10, rockBudget: 3000, mossBudget: 2400,
      mossEdgeBias: 0.55, limeWarmth: 0.65, amberFleck: 0.0, dripMode: false,
      frontOnlyMoss: true, shelfDepthCutZ: 0.08,
    });
    // Top cap slab with clean weathered pale grey limestone top & emerald crevice ribbons (exact 9522.jpg!)
    emitLimestoneStratumSlab({
      cx: cx - 0.02, yBot: 0.67, cz: cz - 0.34,
      rx: 0.78, rz: 0.44, thickness: 0.19, yaw: 0.12, dipX: -0.03, dipZ: -0.01,
      warmBuff: 0.12, undercutAmt: 0.08, rockBudget: 2600, mossBudget: 2000,
      mossEdgeBias: 0.65, limeWarmth: 0.60, amberFleck: 0.0, dripMode: false,
      frontOnlyMoss: false, shelfDepthCutZ: -1.0,
    });
    // Curled fallen woodland leaves tucked neatly onto the lower limestone steps (exact 9522.jpg!)
    emitFallenLeafOnLedge(cx - 0.34, 0.26, cz + 0.64, 0.8, 0.095, pSeed);
    emitFallenLeafOnLedge(cx + 0.28, 0.48, cz + 0.32, 2.1, 0.085, pSeed);
    emitFallenLeafOnLedge(cx - 0.12, 0.69, cz + 0.06, 1.4, 0.080, pSeed);
    emitLimestoneScreeFoot(cx, cz + 0.08, 1.24, 0.96, 26, false, pSeed);
  };

  // 2. STRATIFIED CLIFF FACE: 6 closely stacked dipping cream-grey sedimentary strata with deep horizontal bedding seams & feathery ledge moss (9523, 9524, 9526.jpg!)
  const buildStratifiedCliffFace = (cx: number, cz: number) => {
    const pSeed = rng();
    const layers = 6;
    let curY = 0.0;
    for (let l = 0; l < layers; l++) {
      const f = l / (layers - 1);
      const thick = rRange(0.14, 0.20);
      const rx = mix(1.24, 0.92, f * 0.72) + rRange(-0.06, 0.06);
      const rz = mix(0.76, 0.50, f * 0.75);
      const zOff = mix(0.14, -0.26, f) + rRange(-0.04, 0.04);
      const xOff = (l % 2 === 0 ? 0.05 : -0.05);
      emitLimestoneStratumSlab({
        cx: cx + xOff, yBot: curY, cz: cz + zOff,
        rx, rz, thickness: thick, yaw: 0.06, dipX: -0.08, dipZ: 0.0, // Gentle sedimentary dip! (9524, 9526.jpg!)
        warmBuff: mix(0.55, 0.40, f), undercutAmt: 0.13,
        rockBudget: 2400, mossBudget: 2100,
        mossEdgeBias: 0.78, limeWarmth: 0.58, amberFleck: 0.08, // Subtle warm rust-gold flecks like 9523.jpg!
        dripMode: false, frontOnlyMoss: (l < layers - 1), shelfDepthCutZ: rz * 0.24,
      });
      // Tiny green woodland herb sprout peeking from a mid-cliff mossy bedding seam (exact 9524, 9526.jpg!)
      if (l === 2) {
        emitTinyCreviceSprout(cx + 0.18, curY + thick, cz + zOff + rz * 0.80, 0.1, 1.0, pSeed);
      }
      if (l === 4) {
        emitTinyCreviceSprout(cx - 0.34, curY + thick, cz + zOff + rz * 0.74, -0.15, 1.0, pSeed);
      }
      curY += thick;
    }
    emitLimestoneScreeFoot(cx, cz + 0.05, 1.30, 0.86, 24, true, pSeed);
  };

  // 3. DRIPPING OVERHANGS: Wet cantilevered karst spring-seep ledges with lush emerald caps & tapering vertical drip-tassels (exact 9529.jpg!)
  const buildDrippingOverhangs = (cx: number, cz: number) => {
    const pSeed = rng();
    // Wet lower ledge tier
    emitLimestoneStratumSlab({
      cx: cx - 0.04, yBot: 0.00, cz: cz + 0.12,
      rx: 1.22, rz: 0.82, thickness: 0.28, yaw: -0.08, dipX: 0.02, dipZ: -0.02,
      warmBuff: 0.34, undercutAmt: 0.16, rockBudget: 3600, mossBudget: 3000,
      mossEdgeBias: 0.62, limeWarmth: 0.74, amberFleck: 0.0, dripMode: true,
      frontOnlyMoss: true, shelfDepthCutZ: 0.18,
    });
    // Mid wet seepage tier with deep dark undercut shadow
    emitLimestoneStratumSlab({
      cx: cx + 0.06, yBot: 0.28, cz: cz - 0.06,
      rx: 1.12, rz: 0.72, thickness: 0.30, yaw: -0.04, dipX: 0.02, dipZ: -0.01,
      warmBuff: 0.30, undercutAmt: 0.18, rockBudget: 3600, mossBudget: 3400,
      mossEdgeBias: 0.64, limeWarmth: 0.78, amberFleck: 0.0, dripMode: true,
      frontOnlyMoss: true, shelfDepthCutZ: 0.10,
    });
    // Bold cantilevered upper dripping karst overhang roof (exact 9529.jpg!)
    emitLimestoneStratumSlab({
      cx: cx - 0.02, yBot: 0.58, cz: cz - 0.16,
      rx: 1.18, rz: 0.74, thickness: 0.32, yaw: -0.06, dipX: 0.01, dipZ: -0.02,
      warmBuff: 0.28, undercutAmt: 0.20, rockBudget: 4000, mossBudget: 4000,
      mossEdgeBias: 0.56, limeWarmth: 0.72, amberFleck: 0.0, dripMode: true,
      frontOnlyMoss: false, shelfDepthCutZ: -1.0,
    });
    // Pale wet limestone pebbles resting in the seep pool below the dripping overhangs (9529.jpg!)
    emitLimestoneScreeFoot(cx, cz + 0.18, 1.32, 0.94, 34, true, pSeed);
  };

  // 4. TILTED BEDDING SEAMS: Angled weathered buff-grey limestone outcrop ridges with emerald moss bands tracing diagonal stepped shelves (9525, 9531.jpg!)
  const buildTiltedBeddingSeams = (cx: number, cz: number) => {
    const pSeed = rng();
    // 4 stepped warm buff-grey tilted sedimentary rock strata rising obliquely
    for (let s = 0; s < 4; s++) {
      const f = s / 3.0;
      const ox = mix(-0.42, 0.44, f);
      const oz = mix(0.28, -0.26, f);
      const yB = f * 0.22;
      emitLimestoneStratumSlab({
        cx: cx + ox, yBot: yB, cz: cz + oz,
        rx: mix(0.84, 0.66, f * 0.5), rz: mix(0.68, 0.52, f * 0.5),
        thickness: mix(0.32, 0.44, f),
        yaw: 0.36 + f * 0.06, dipX: 0.18, dipZ: -0.08, // Angled weathered limestone ridges! (9531.jpg!)
        warmBuff: 0.72, undercutAmt: 0.10,
        rockBudget: 3100, mossBudget: 2300,
        mossEdgeBias: 0.68, limeWarmth: 0.68, amberFleck: 0.04,
        dripMode: false, frontOnlyMoss: false, shelfDepthCutZ: -1.0,
      });
    }
    emitLimestoneScreeFoot(cx, cz + 0.06, 1.36, 0.98, 30, true, pSeed);
  };

  let centerX = 0, centerY = 0.44, centerZ = 0, radius = 1.62;
  let macroTarget: [number, number, number] = [0.06, 0.44, 0.44];

  if (view === 'shelves') {
    buildLimestoneShelves(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.56;
    macroTarget = [0.04, 0.46, 0.48];
  } else if (view === 'cliff') {
    buildStratifiedCliffFace(0, 0);
    centerX = 0; centerY = 0.52; centerZ = 0; radius = 1.62;
    macroTarget = [0.08, 0.52, 0.42];
  } else if (view === 'overhang') {
    buildDrippingOverhangs(0, 0);
    centerX = 0; centerY = 0.48; centerZ = 0; radius = 1.64;
    macroTarget = [0.02, 0.56, 0.52];
  } else if (view === 'seams') {
    buildTiltedBeddingSeams(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.64;
    macroTarget = [0.08, 0.46, 0.36];
  } else {
    buildLimestoneShelves(  -1.95,  1.58);
    buildStratifiedCliffFace(1.95,  1.58);
    buildDrippingOverhangs( -1.95, -1.58);
    buildTiltedBeddingSeams( 1.95, -1.58);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 3.68;
    macroTarget = [-1.90, 0.46, 2.02];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / ROCK_LEDGE_MOSS_STRIDE,
    shelfCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Karst Gorge Sky, Limestone Scree Floor & Pure 3D ASCII Rock-Ledge Moss!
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
    sky = mix(uHorizonCol, vec3(0.05, 0.06, 0.05), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.56);
  float n2 = noise2(vWorldPos.xz * 3.0);
  float grit = noise2(vWorldPos.xz * 26.0);

  // Damp limestone gravel scree & dark shaded woodland soil
  vec3 screeLoam = mix(vec3(0.055, 0.052, 0.046), vec3(0.125, 0.118, 0.106), n1 * 0.55 + grit * 0.45);
  vec3 dampEarth = mix(vec3(0.036, 0.030, 0.022), vec3(0.072, 0.062, 0.044), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(screeLoam, dampEarth, smoothstep(0.38, 0.80, n2) * 0.55);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.12, 0.085, 0.040), vec3(0.20, 0.14, 0.06), n2), aut * 0.40);
  col = mix(col, vec3(0.08, 0.086, 0.088), win * 0.38);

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

// --- 100% Pure 3D ASCII Rock-Ledge Moss Shader (Crisp Limestone Strata Contrast + Velvet Shelf Fringes + Drip Sparkle!) ---
const PURE_ROCK_LEDGE_VS = `#version 300 es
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

  // --- 1. EVERGREEN LIMESTONE-SHELF BRYOPHYTE PHENOLOGY ---
  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    if (variant >= 0.5) {
      // Delicate coppery-amber Spring sporophyte setae (0.06..0.58)
      float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float fade   = 1.0 - smoothstep(0.44 + pSeed * 0.06, 0.58 + pSeed * 0.05, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
    } else {
      // Tiny crevice woodland herb sprouts (dormant in Winter)
      float grow = smoothstep(0.08, 0.24, uSeason) * (1.0 - smoothstep(0.76, 0.90, uSeason));
      sizeScale = grow;
      if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
    }
  } else if (kind > 3.5) {
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.84, 1.22, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      // Fresh electric spring seepage flush -> warm olive-bronze Autumn tips -> frosted evergreen Winter shelves!
      albedo = mix(albedo, albedo * vec3(1.14, 1.16, 0.86), springPop * 0.52 * variant);
      vec3 autBronze = mix(albedo * vec3(1.12, 0.94, 0.68), vec3(0.44, 0.34, 0.05), smoothstep(0.54, 1.0, variant) * 0.56);
      albedo = mix(albedo, autBronze, autPhase * 0.72);
      vec3 winFrost = mix(albedo * vec3(0.68, 0.82, 0.78), vec3(0.66, 0.78, 0.72), smoothstep(0.66, 1.0, variant) * 0.56);
      albedo = mix(albedo, winFrost, win * 0.70);
    }
  }

  // --- 2. GENTLE HANGING DRIP-TASSEL & FRINGE BREEZE TREMBLE ---
  if (flex > 0.001) {
    float wave = sin(pos.x * 3.4 + pos.z * 2.6 - uTime * (1.9 + uWind * 3.2));
    float sway = (0.003 + uWind * 0.032) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.42;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.88), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.42, 0.82, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. VELVET SHELF FRINGE BACKLIGHT, WET LIMESTONE SHEEN & DRIP SPARKLE ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);

  float isShoot = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isRock  = (kind < 0.5 && variant < 0.45) ? 1.0 : 0.0;
  float isDew   = (kind > 3.5) ? 1.0 : 0.0;

  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.1) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.30 + 0.45 * variant) + backLight * 0.24 * variant) * max(L.y + 0.25, 0.0);
  float wetSpec = (isRock * (0.10 + uWet * 0.26) + isDew * 1.25) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.006, 0.022, 0.005), uSkyCol * 0.28 + vec3(0.032, 0.086, 0.015), N.y * 0.5 + 0.5) * 0.36;
  vec3 rockHemi = mix(vec3(0.034, 0.034, 0.036), uSkyCol * 0.36 + vec3(0.050, 0.050, 0.052), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mossHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.16);

  vec3 fuzzTint = mix(vec3(0.40, 0.86, 0.14), vec3(0.78, 0.94, 0.48), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.88, 0.96, 0.92) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isShoot > 0.5) ? 11.5 : ((kind < 1.5) ? 18.5 : ((kind > 3.5) ? 8.5 : 10.5));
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

const PURE_ROCK_LEDGE_FS = `#version 300 es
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
      if (dot(c, c) > 0.46) discard;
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

export class RockLedgeMossLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: RockLedgeMossLabState) => void;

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

  private cloud: GeneratedRockLedgeMossCloud;

  private orbitYaw = 0.44;
  private orbitPitch = 0.34;
  private orbitDist = 2.6;
  private orbitTarget: [number, number, number] = [0, 0.42, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: RockLedgeMossLabState = {
    seed: 20261224,
    view: 'shelves',
    seasonPhase: 0.44,
    autoCycle: false,
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    shelfCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: RockLedgeMossLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Rock-Ledge Moss Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.mossProg = compileProgram(gl, PURE_ROCK_LEDGE_VS, PURE_ROCK_LEDGE_FS);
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
    this.cloud = generateRockLedgeMoss(this.state.seed, this.state.view);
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
    const rng = createRng(99999);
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
    const strideBytes = ROCK_LEDGE_MOSS_STRIDE * 4;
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
    this.state.shelfCount = this.cloud.shelfCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: RockLedgeMossView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateRockLedgeMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: RockLedgeMossView): void {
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

  public setWeather(w: RockLedgeMossWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: RockLedgeMossTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: RockLedgeMossAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: RockLedgeMossCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.34;
      this.orbitDist = r * 1.62;
    } else if (preset === 'macro') {
      // Crisp close-up along the horizontal limestone shelves, dark undercuts & emerald fringes (exact 9522, 9528.jpg!)
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.22;
      this.orbitDist = 0.84;
    } else if (preset === 'low') {
      // Eye-level cliff gaze revealing dark undercut seams & hanging overhang drip-tassels (exact 9524, 9529.jpg!)
      this.orbitTarget = [cx, cy + 0.04, cz];
      this.orbitYaw = 0.12;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.38;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.72;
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
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.04, 1.48);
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
    let sunDir: [number, number, number] = [0.48, 0.58, 0.66];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.38];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.84, 0.24, 0.48];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.66, 0.24, 0.71];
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

    // 2. Damp Limestone Scree Ground Disc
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

    // 3. 100% Pure 3D ASCII Rock-Ledge Moss Cloud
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
