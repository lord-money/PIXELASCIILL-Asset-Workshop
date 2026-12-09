// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 4. Rock-Ledge Moss (v2 Ultra-Hyper-Realistic)
// Rock-Ledge Moss (Ctenidium molluscum / Tortella / Neckera — plush emerald fringes & velvet cushions clinging
// strictly to horizontal upward-facing angular limestone shelves, stepped cliff seams & dripping overhangs)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on angular fractured limestone strata, dark undercut seams, talus blocks,
//     velvety shelf cushions, overhanging drip-tassels, lichen patches & fallen leaves:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), chiseled angular-jointed sedimentary limestone blocks (ZERO rounded oval
//     pancakes or uniform green-frosted rims!), razor-sharp deep black horizontal undercut seams,
//     dense localized velvety emerald shelf cushions & pocket fringes (leaving crisp bare weathered
//     limestone rock planes exposed!), bundled icicle-like wet moss drip-tassels over deep overhangs,
//     solid tucked limestone talus chunks (ZERO scattered floating grey dust-bunny dots!) & true
//     evergreen bryophyte phenology!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9522-9531.jpg):
//       1. Chiseled Angular Fractured Limestone Strata — ZERO Stacked Oval Pancakes (00:13-00:18, 00:25):
//          replaced polar oval disc generator with angular fractured polygonal/rectangular sedimentary
//          block slabs featuring straight cleavage joints, stepped corner notches, chipped bevels &
//          deep black recessed horizontal bedding seams (matching 9522, 9524, 9528, 9530, 9531.jpg!).
//       2. Dense Localized Velvety Shelf Cushions & Pocket Ribbons — ZERO Uniform Rim Frosting (00:08-00:11, 00:21, 00:25):
//          replaced sparse uniform perimeter rim peppering with high-density, multi-layer velvety
//          emerald moss pockets, step-corner cushions & irregular shelf fringes so lush solid green
//          moss contrasts dramatically against clean bare pale-grey limestone faces (9522, 9530.jpg!).
//       3. True Geological Forms — Bundled Karst Drip-Tassels & Diagonal Tilted Fin Seams (00:23, 00:25):
//          rebuilt Dripping Overhangs with dramatic cantilevered roofs over deep black hollows draped
//          in distinct tapering bundled "moss icicle" drip-tassels (9529.jpg), and rebuilt Tilted
//          Bedding Seams as an angled weathered buff-grey ridged limestone fin massif with emerald
//          moss tracing diagonal stepped crevices & pockets (9531.jpg!).
//       4. Solid Grounded Talus Chunks & Clean Portrait Hero Framing (00:08-00:18, 00:23, 00:25):
//          removed all scattered detached grey dust-bunny pebbles, replaced with a few solid tucked
//          angular talus blocks snugly against the rock foot, and pulled default Hero camera back
//          (2.32x) so every full limestone formation frames cleanly on mobile without manual zoom-out!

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

  const isAll = (view === 'all');
  const dens = isAll ? 0.36 : 1.0;
  const radComp = isAll ? 1.20 : 1.0;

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
  // SHARED HELPER 1: DENSE VELVETY SHELF-MOSS CUSHION / RIBBON CLUSTER (ZERO SPARSE PEPPERING!)
  // ===========================================================================
  const emitVelvetLedgeMossPillow = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, budget: number,
    limeWarmth: number, amberFleck: number,
    pSeed: number,
    withSpores: boolean
  ) => {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    const lobeP = rng() * Math.PI * 2;

    // 1. Solid deep forest-emerald core cushion preventing ANY grey rock bleed-through inside the pillow!
    const coreN = Math.max(48, Math.round(budget * 0.32 * dens));
    for (let i = 0; i < coreN; i++) {
      const u = (i + rng()) / coreN;
      const phi = Math.acos(clamp(1.0 - u * 0.96, 0.04, 1.0));
      const th = i * golden + (rng() - 0.5) * 0.3;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      const lobe = 1.0 + 0.16 * Math.sin(th * 2.0 + lobeP) * Math.sin(phi);
      const lx = sx * rx * lobe * 0.88, ly = Math.pow(Math.max(0, sy), 0.70) * ry * 0.85, lz = sz * rz * lobe * 0.88;
      const wx = cx + lx * cyaw - lz * syaw, wy = Math.max(0.008, cy + ly), wz = cz + lx * syaw + lz * cyaw;
      const sh = mix(0.24, 0.68, sy);
      pushPt(wx, wy, wz, sx * 0.5, Math.max(0.45, sy), sz * 0.5,
        0.012 * sh, 0.155 * sh, 0.008 * sh, 1, 0, rRange(0.014, 0.020), 0.0, pSeed, 0.10);
    }

    // 2. Plush velvety bright-emerald micro-shoots (3-pt radiating shoots for unmistakable plush moss! 9522, 9528, 9530.jpg!)
    const shootN = Math.max(120, Math.round(budget * dens));
    const sLenBase = clamp(Math.min(rx, rz) * 0.20, 0.016, 0.032);
    for (let i = 0; i < shootN; i++) {
      const u = (i + rng()) / shootN;
      const phi = Math.acos(clamp(1.0 - u * 0.98, 0.02, 1.0));
      const th = i * golden + (rng() - 0.5) * 0.34;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      const lobe = 1.0 + 0.16 * Math.sin(th * 2.0 + lobeP) * Math.sin(phi);
      const hummock = fbm3(cx * 2.5 + sx * 3.5, cy * 2.5 + sy * 3.5, cz * 2.5 + sz * 3.5);
      const rSc = lobe * (0.88 + 0.24 * hummock);
      const syD = Math.pow(Math.max(0, sy), 0.70);
      const lx = sx * rx * rSc, ly = syD * ry * (0.86 + 0.28 * hummock), lz = sz * rz * rSc;
      const wx = cx + lx * cyaw - lz * syaw, wy = Math.max(0.008, cy + ly), wz = cz + lx * syaw + lz * cyaw;
      const [nx, ny, nz] = normalize3((sx / Math.max(0.05, rx)) * cyaw - (sz / Math.max(0.05, rz)) * syaw, Math.max(0.24, syD / Math.max(0.03, ry)), (sx / Math.max(0.05, rx)) * syaw + (sz / Math.max(0.05, rz)) * cyaw);
      const hue = rng();
      const isBronze = (amberFleck > 0.01) && (hummock > 0.68 && hue < amberFleck * 2.4);
      const elev = clamp(ly / Math.max(0.02, ry), 0, 1);
      const skirtAO = mix(0.26, 1.22, Math.pow(elev, 0.62)) * mix(0.78, 1.18, hummock);
      const sLen = sLenBase * rRange(0.76, 1.26);

      for (let k = 0; k < 3; k++) {
        const kt = k / 2.0;
        const px = wx + nx * (kt * sLen), py = wy + ny * (kt * sLen), pz = wz + nz * (kt * sLen);
        const ao = mix(0.26, 1.18, Math.pow(kt, 0.74)) * skirtAO;
        const tip = kt * kt;
        let r: number, g: number, b: number;
        if (isBronze) {
          r = mix(0.20, 0.56, kt) * ao;
          g = mix(0.16, 0.34, kt) * ao;
          b = 0.026 * ao;
        } else {
          r = mix(0.014, mix(0.16, 0.36, limeWarmth), tip * 0.78 + elev * 0.22) * (0.88 + hue * 0.22) * ao;
          g = mix(0.18,  mix(0.56, 0.70, limeWarmth), kt * 0.72 + elev * 0.28) * (0.90 + hue * 0.18) * ao;
          b = mix(0.009, 0.046, tip * 0.62) * ao;
        }
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          2, k === 0 ? 3 : (k === 1 ? 14 : 15), mix(0.0088, 0.0054, kt), kt * 0.09, pSeed, clamp(kt * 0.75 + elev * 0.25, 0, 1));
      }

      if (withSpores && i % 68 === 0 && elev > 0.55) {
        const h = rRange(0.030, 0.056);
        for (let k = 0; k < 6; k++) {
          const t = k / 5.0;
          const isTip = (k === 5);
          pushPt(wx + nx * (t * 0.012), wy + t * h, wz + nz * (t * 0.012), nx * 0.3, 0.95, nz * 0.3,
            isTip ? 0.78 : 0.52, isTip ? 0.46 : 0.24, isTip ? 0.08 : 0.05,
            3, isTip ? 3 : 7, isTip ? 0.0058 : 0.0028, t * 0.36, pSeed, isTip ? 0.88 : 0.62);
        }
      }
    }
  };

  // ===========================================================================
  // SHARED HELPER 2: BUNDLED POINTED KARST "MOSS ICICLE" DRIP-TASSEL (EXACT 9529.jpg!)
  // ===========================================================================
  const emitBundledMossDripTassel = (
    px: number, py: number, pz: number,
    outX: number, outZ: number,
    hangLen: number, topRad: number,
    limeWarmth: number, pSeed: number,
    withWaterBead: boolean
  ) => {
    const [ox, , oz] = normalize3(outX, 0, outZ);
    const sx = -oz, sz = ox;
    const strands = 4; // Multi-strand conical bundle so each stalactite tassel reads SOLID & pointed!
    const segs = 10;
    const hue = rng();
    for (let st = 0; st < strands; st++) {
      const a = (st / strands) * Math.PI * 2 + hue * 6.0;
      const offL = Math.cos(a) * topRad;
      const offO = Math.sin(a) * topRad * 0.65;
      const sLen = hangLen * (st === 0 ? 1.0 : rRange(0.68, 0.94));
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const taper = Math.pow(1.0 - kt, 0.72); // Tapered icicle point at bottom!
        const wx = px + ox * (0.012 + offO * taper) + sx * (offL * taper);
        const wy = Math.max(0.012, py - kt * sLen);
        const wz = pz + oz * (0.012 + offO * taper) + sz * (offL * taper);
        const ao = mix(0.84, 0.46, kt) * (0.86 + hue * 0.24);
        pushPt(wx, wy, wz, ox * 0.86, 0.22, oz * 0.86,
          mix(0.022, mix(0.18, 0.34, limeWarmth), (1.0 - kt * 0.5) * 0.85) * ao,
          mix(0.22,  mix(0.54, 0.66, limeWarmth), (1.0 - kt * 0.4) * 0.88) * ao,
          0.016 * ao,
          2, k === segs - 1 ? 14 : (k % 2 === 0 ? 3 : 15),
          mix(0.0096, 0.0048, kt),
          clamp(0.12 + kt * 0.46, 0.10, 0.62), pSeed, mix(0.68, 0.28, kt));
      }
    }
    if (withWaterBead) {
      pushPt(px + ox * 0.012, Math.max(0.010, py - hangLen - 0.006), pz + oz * 0.012,
        ox * 0.6, 0.5, oz * 0.6, 0.82, 0.98, 0.90, 4, 0, rRange(0.0048, 0.0078), 0.58, pSeed, rng());
    }
  };

  // Tiny 3-leaf limestone-crevice woodland herb sprout tucked into a mossy bedding crack (9524, 9526.jpg!)
  const emitTinyCreviceSprout = (px: number, py: number, pz: number, outX: number, outZ: number, pSeed: number) => {
    const [ox, , oz] = normalize3(outX, 0, outZ);
    for (let k = 0; k < 5; k++) {
      const t = k / 4.0;
      pushPt(px + ox * (t * 0.045), py + t * 0.068, pz + oz * (t * 0.045),
        ox * 0.3, 0.95, oz * 0.3, 0.14, 0.36, 0.06, 3, 7, 0.0042, t * 0.25, pSeed, 0.15);
    }
    const tx = px + ox * 0.045, ty = py + 0.068, tz = pz + oz * 0.045;
    for (let l = 0; l < 3; l++) {
      const la = Math.atan2(oz, ox) + (l - 1) * 0.95;
      const ca = Math.cos(la), sa = Math.sin(la);
      for (let m = 1; m <= 3; m++) {
        const mf = m / 3.0;
        pushPt(tx + ca * (mf * 0.038), ty + 0.008 - mf * 0.006, tz + sa * (mf * 0.038),
          ca * 0.2, 0.96, sa * 0.2, 0.12, 0.52, 0.07, 3, 3, mix(0.011, 0.008, mf), 0.30, pSeed, 0.25);
      }
    }
  };

  // Curled fallen oak leaf caught on a limestone step shelf (9522.jpg!)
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

  // ===========================================================================
  // CORE GEOLOGICAL PRIMITIVE: CHISELED ANGULAR FRACTURED LIMESTONE BLOCK SLAB
  //    (Straight cleavage planes, stepped fractured corners, chipped horizontal top shelf,
  //     sheared vertical rock faces & deep black horizontal undercut seam — ZERO oval pancakes!)
  // ===========================================================================
  interface AngularBlockSpec {
    cx: number;
    yBot: number;
    cz: number;
    halfW: number;     // half-width X
    halfD: number;     // half-depth Z
    height: number;    // slab thickness Y
    yaw: number;
    dipX: number;      // geological dip slope along local X
    dipZ: number;      // geological dip slope along local Z
    warmBuff: number;  // 0 = cool silver-grey karst (9522), 1 = warm cream-buff limestone (9530, 9531)
    undercut: number;  // recessed horizontal undercut notch depth at lower face
    rockBudget: number;
    hasBackWall?: boolean;
    notchFront?: number; // angular corner fracture step along front edge
  }

  const emitAngularLimestoneBlock = (sp: AngularBlockSpec) => {
    shelfCount++;
    const pSeed = rng();
    const cyaw = Math.cos(sp.yaw), syaw = Math.sin(sp.yaw);
    const notch = sp.notchFront ?? 0.0;

    // Evaluate jagged fractured front/side edge displacement (linear piecewise rock cleavage!)
    const frontEdgeZ = (uX: number): number => {
      // uX in [-1, 1]
      const jag = (fbm3((sp.cx + uX * sp.halfW) * 2.2, sp.yBot * 4.0, sp.cz * 2.2) - 0.5) * 0.16;
      const stepCut = (uX > 0.18) ? -notch : 0.0;
      return sp.halfD * (1.0 + jag + stepCut);
    };
    const backEdgeZ = (uX: number): number => {
      const jag = (fbm3((sp.cx + uX * sp.halfW) * 2.0 + 7.1, sp.yBot * 4.0, sp.cz * 2.0 - 3.3) - 0.5) * 0.14;
      return -sp.halfD * (1.0 + jag);
    };

    const toWorld = (lx: number, lyLocal: number, lz: number): [number, number, number] => {
      const dipY = lx * sp.dipX + lz * sp.dipZ;
      return [
        sp.cx + lx * cyaw - lz * syaw,
        sp.yBot + lyLocal + dipY,
        sp.cz + lx * syaw + lz * cyaw,
      ];
    };

    const rotNorm = (lnx: number, lny: number, lnz: number): [number, number, number] => {
      return normalize3(lnx * cyaw - lnz * syaw, lny, lnx * syaw + lnz * cyaw);
    };

    const emitRockPt = (
      wx: number, wy: number, wz: number,
      nx: number, ny: number, nz: number,
      nM: number, nF: number,
      isUndercut: boolean, isTop: boolean
    ) => {
      if (wy < -0.012) return;
      // Razor-sharp deep charcoal shadow in horizontal undercut bedding cracks! (9523, 9524, 9528, 9530.jpg!)
      const seamAO = isUndercut ? 0.16 : 1.0;
      const strataBand = 0.84 + 0.16 * Math.sin(wy * 52.0 + nM * 4.0);
      // Crisp pale silver-grey or warm cream-buff limestone
      const baseTone = mix(0.26, 0.72, nF * 0.45 + nM * 0.55) * strataBand * seamAO;
      const faceShade = isTop ? 1.06 : mix(0.72, 0.98, clamp(ny * 0.5 + 0.5, 0, 1));
      const st = baseTone * faceShade;

      // Subtle pale whitish-grey crustose lichen flecks on bare vertical rock faces (9523, 9524, 9530.jpg!)
      if (!isUndercut && !isTop && nF > 0.74 && nM > 0.58) {
        const lSh = mix(0.74, 1.08, nF);
        pushPt(wx + nx * 0.003, wy, wz + nz * 0.003, nx, ny, nz,
          0.68 * lSh, 0.72 * lSh, 0.67 * lSh, 0, 3, rRange(0.012, 0.018), 0.0, pSeed, 0.78);
      } else {
        pushPt(wx, wy, wz, nx, ny, nz,
          st * mix(0.95, 1.08, sp.warmBuff),
          st * mix(0.97, 1.02, sp.warmBuff),
          st * mix(1.03, 0.87, sp.warmBuff),
          0, 2, rRange(0.016, 0.023), 0.0, pSeed, isUndercut ? 0.55 : 0.28);
      }
    };

    const nRock = Math.max(1000, Math.round(sp.rockBudget * dens));
    const nTop   = Math.round(nRock * 0.40);
    const nFront = Math.round(nRock * 0.28);
    const nSides = Math.round(nRock * 0.22);
    const nUnder = nRock - nTop - nFront - nSides;

    // 1. Flat Chipped Horizontal Top Shelf Surface
    for (let i = 0; i < nTop; i++) {
      const uX = rng() * 2.0 - 1.0;
      const zMin = backEdgeZ(uX), zMax = frontEdgeZ(uX);
      const uZ = rng();
      const lx = uX * sp.halfW;
      const lz = mix(zMin, zMax, uZ);
      const nM = fbm3((sp.cx + lx) * 2.5, sp.yBot * 3.0, (sp.cz + lz) * 2.5);
      const nF = fbm3((sp.cx + lx) * 7.8 + 1.9, sp.yBot * 6.0, (sp.cz + lz) * 7.8 - 2.3);
      // Slight angular fracture bevel right at the outer shelf edges
      const edgeProx = Math.max(smoothstepJS(0.88, 1.0, Math.abs(uX)), smoothstepJS(0.88, 1.0, uZ));
      const ly = sp.height + (nM - 0.5) * 0.024 + (nF - 0.5) * 0.008 - edgeProx * (sp.height * 0.12);
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      const [nx, ny, nz] = rotNorm(-sp.dipX + (nF - 0.5) * 0.16, 1.0, -sp.dipZ + (nF - 0.5) * 0.16);
      emitRockPt(wx, wy, wz, nx, ny, nz, nM, nF, false, true);
    }

    // 2. Sheared Fractured Vertical Front Cliff Face + Deep Dark Undercut Notch at Base!
    for (let i = 0; i < nFront; i++) {
      const uX = rng() * 2.0 - 1.0;
      const hFrac = rng(); // 0 = bottom dark undercut seam, 1 = top chipped shelf rim
      const lx = uX * sp.halfW;
      const underPull = (1.0 - smoothstepJS(0.0, 0.36, hFrac)) * sp.undercut;
      const fractureFacet = Math.sin(uX * 7.5 + hFrac * 4.0) * 0.020;
      const lz = frontEdgeZ(uX) - underPull + fractureFacet;
      const ly = hFrac * sp.height;
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      const nM = fbm3(wx * 2.8, wy * 4.5, wz * 2.8);
      const nF = fbm3(wx * 8.2 + 2.1, wy * 8.5, wz * 8.2 - 1.4);
      const [nx, ny, nz] = rotNorm((nF - 0.5) * 0.28, hFrac < 0.24 ? -0.45 : 0.06, 1.0);
      emitRockPt(wx, wy, wz, nx, ny, nz, nM, nF, hFrac < 0.22, false);
    }

    // 3. Fractured Left, Right & Back Vertical Faces (solid 360° grounded rock mass — ZERO hollow back!)
    for (let i = 0; i < nSides; i++) {
      const sideSel = i % 3;
      const hFrac = rng();
      const underPull = (1.0 - smoothstepJS(0.0, 0.34, hFrac)) * (sp.undercut * 0.6);
      let lx = 0, lz = 0, lnx = 0, lnz = 0;
      if (sideSel === 0 || sideSel === 1) {
        const sgn = sideSel === 0 ? -1.0 : 1.0;
        const uZ = rng();
        const zMin = backEdgeZ(sgn * 0.95), zMax = frontEdgeZ(sgn * 0.95);
        lz = mix(zMin, zMax, uZ);
        const jag = (fbm3(sp.cx + sgn, sp.yBot * 3.0 + hFrac, (sp.cz + lz) * 2.5) - 0.5) * 0.12;
        lx = sgn * (sp.halfW * (1.0 + jag) - underPull);
        lnx = sgn; lnz = 0.0;
      } else {
        const uX = rng() * 2.0 - 1.0;
        lx = uX * sp.halfW;
        lz = backEdgeZ(uX) + underPull * 0.5;
        lnx = 0.0; lnz = -1.0;
      }
      const ly = hFrac * sp.height;
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      const nM = fbm3(wx * 2.8, wy * 4.2, wz * 2.8);
      const nF = fbm3(wx * 7.8 - 1.3, wy * 8.0, wz * 7.8 + 2.4);
      const [nx, ny, nz] = rotNorm(lnx + (nF - 0.5) * 0.22, hFrac < 0.20 ? -0.35 : 0.08, lnz + (nF - 0.5) * 0.22);
      emitRockPt(wx, wy, wz, nx, ny, nz, nM, nF, hFrac < 0.18, false);
    }

    // 4. Pitch-Black Recessed Undercut Ceiling / Bedding Seam Shadow
    for (let i = 0; i < nUnder; i++) {
      const uX = rng() * 2.0 - 1.0;
      const lx = uX * sp.halfW * 0.98;
      const lz = frontEdgeZ(uX) - rng() * (sp.undercut + 0.14);
      const [wx, wy, wz] = toWorld(lx, 0.008, lz);
      const nF = fbm3(wx * 6.0, wy * 6.0, wz * 6.0);
      emitRockPt(wx, wy, wz, 0.0, -0.92, 0.25, nF, nF, true, false);
    }

    return { toWorld, rotNorm, frontEdgeZ };
  };

  // Solid, grounded angular fractured limestone talus rock tucked snugly against outcrop base (ZERO floating dust-bunnies!)
  const emitGroundedTalusBlock = (cx: number, cz: number, hw: number, hd: number, h: number, yaw: number, warmBuff: number) => {
    emitAngularLimestoneBlock({
      cx, yBot: -0.01, cz, halfW: hw, halfD: hd, height: h, yaw,
      dipX: rRange(-0.10, 0.10), dipZ: rRange(-0.08, 0.08),
      warmBuff, undercut: 0.02, rockBudget: 520,
    });
  };

  // ===========================================================================
  // 4 DISTINCT ULTRA-HYPER-REALISTIC ROCK-LEDGE MOSS FORMS!
  // ===========================================================================

  // 1. LIMESTONE SHELVES (Default — exact 9522, 9528, 9530.jpg!):
  //    Chiseled 4-tier stepped angular silver-grey limestone outcrop with crisp bare flat shelves
  //    contrasting against lush, dense velvety emerald moss cushions & corner ribbons nestled along step joints!
  const buildLimestoneShelves = (cx: number, cz: number) => {
    const pSeed = rng();
    // 4 stepped chiseled angular limestone strata receding smoothly upward
    const b0 = emitAngularLimestoneBlock({
      cx: cx + 0.04, yBot: 0.00, cz: cz + 0.22,
      halfW: 1.15, halfD: 0.72, height: 0.23, yaw: 0.12, dipX: -0.03, dipZ: -0.02,
      warmBuff: 0.18, undercut: 0.06, rockBudget: 4400, notchFront: 0.16,
    });
    const b1 = emitAngularLimestoneBlock({
      cx: cx - 0.04, yBot: 0.23, cz: cz - 0.02,
      halfW: 1.02, halfD: 0.62, height: 0.22, yaw: 0.09, dipX: -0.03, dipZ: -0.02,
      warmBuff: 0.15, undercut: 0.08, rockBudget: 4000, notchFront: 0.18,
    });
    const b2 = emitAngularLimestoneBlock({
      cx: cx + 0.02, yBot: 0.45, cz: cz - 0.22,
      halfW: 0.88, halfD: 0.50, height: 0.21, yaw: 0.14, dipX: -0.02, dipZ: -0.01,
      warmBuff: 0.12, undercut: 0.08, rockBudget: 3500, notchFront: 0.14,
    });
    const b3 = emitAngularLimestoneBlock({
      cx: cx - 0.05, yBot: 0.66, cz: cz - 0.36,
      halfW: 0.72, halfD: 0.36, height: 0.18, yaw: 0.10, dipX: -0.02, dipZ: -0.01,
      warmBuff: 0.10, undercut: 0.07, rockBudget: 2900, notchFront: 0.10,
    });

    // Asymmetric plush velvety emerald cushions & shelf-step ribbons strictly on upward-facing steps (leaving wide bare pale grey rock exposed! 9522.jpg!)
    const shelfPillows: Array<[ReturnType<typeof emitAngularLimestoneBlock>, number, number, number, number, number, number, number, number, boolean]> = [
      // [block, lx, ly, lz, rx, ry, rz, yaw, budget, spores]
      [b0, -0.78, 0.23,  0.54, 0.24, 0.065, 0.16,  0.18, 950, false],
      [b0, -0.34, 0.23,  0.58, 0.28, 0.072, 0.15, -0.10, 1100, true],
      [b0,  0.18, 0.23,  0.48, 0.20, 0.058, 0.13,  0.30, 750, false],
      [b0,  0.66, 0.23,  0.42, 0.22, 0.060, 0.14, -0.22, 820, false],
      [b1, -0.68, 0.22,  0.42, 0.26, 0.070, 0.15,  0.14, 1050, true],
      [b1, -0.12, 0.22,  0.46, 0.24, 0.068, 0.16, -0.15, 980, false],
      [b1,  0.46, 0.22,  0.36, 0.20, 0.056, 0.13,  0.22, 760, false],
      [b2, -0.54, 0.21,  0.34, 0.25, 0.068, 0.15,  0.08, 980, true],
      [b2,  0.04, 0.21,  0.30, 0.22, 0.062, 0.14, -0.20, 860, false],
      [b2,  0.48, 0.21,  0.24, 0.18, 0.052, 0.12,  0.16, 660, false],
      // Top shelf: asymmetric crevice moss ribbons leaving the pale grey right-hand limestone top crisp & bare (exact 9522.jpg!)
      [b3, -0.44, 0.18,  0.16, 0.22, 0.060, 0.14,  0.25, 820, false],
      [b3, -0.10, 0.18,  0.22, 0.24, 0.058, 0.11, -0.12, 820, true],
      [b3,  0.24, 0.18,  0.18, 0.18, 0.048, 0.10,  0.10, 620, false],
    ];
    for (const [blk, lx, ly, lz, rx, ry, rz, yw, bdg, sp] of shelfPillows) {
      const [wx, wy, wz] = blk.toWorld(lx, ly, lz);
      emitVelvetLedgeMossPillow(wx, wy, wz, rx, ry, rz, yw, bdg, 0.64, 0.0, pSeed, sp);
    }

    // Short crisp overhanging emerald lip fringes at 3 mossy step corners (9522.jpg left drape!)
    for (let k = 0; k < 6; k++) {
      const lx = mix(-0.88, -0.42, k / 5.0);
      const [wx, wy, wz] = b1.toWorld(lx, 0.22, b1.frontEdgeZ(lx / 1.02));
      emitBundledMossDripTassel(wx, wy, wz, 0.1, 1.0, rRange(0.06, 0.13), 0.024, 0.62, pSeed, false);
    }

    // Curled fallen woodland leaves tucked neatly onto the steps (9522.jpg!)
    const [l1x, l1y, l1z] = b0.toWorld(-0.52, 0.23, 0.56);
    const [l2x, l2y, l2z] = b1.toWorld(0.18, 0.22, 0.44);
    emitFallenLeafOnLedge(l1x, l1y, l1z, 0.7, 0.095, pSeed);
    emitFallenLeafOnLedge(l2x, l2y, l2z, 2.2, 0.088, pSeed);

    // 3 solid grounded angular talus blocks tucked snugly against the front-left rock foot (NO detached dust dots!)
    emitGroundedTalusBlock(cx - 0.96, cz + 0.88, 0.22, 0.15, 0.11,  0.42, 0.16);
    emitGroundedTalusBlock(cx + 0.82, cz + 0.78, 0.18, 0.13, 0.09, -0.35, 0.18);
    emitGroundedTalusBlock(cx - 0.16, cz + 0.96, 0.15, 0.11, 0.07,  0.18, 0.14);
  };

  // 2. STRATIFIED CLIFF FACE (exact 9523, 9524, 9526.jpg!):
  //    7 crisp stacked dipping cream-grey limestone courses separated by razor-sharp black horizontal seams,
  //    with thin ragged emerald-and-rust moss ribbons tucked strictly into the horizontal bedding ledges!
  const buildStratifiedCliffFace = (cx: number, cz: number) => {
    const pSeed = rng();
    const layers = 7;
    let curY = 0.0;
    for (let l = 0; l < layers; l++) {
      const f = l / (layers - 1);
      const h = rRange(0.14, 0.19);
      const hw = mix(1.22, 1.04, f * 0.55) + (l % 2 === 0 ? 0.06 : -0.05);
      const hd = mix(0.64, 0.44, f * 0.72);
      const zOff = mix(0.14, -0.22, f) + (l % 2 === 0 ? 0.03 : -0.03);
      const blk = emitAngularLimestoneBlock({
        cx: cx + (l % 2 === 0 ? 0.04 : -0.04), yBot: curY, cz: cz + zOff,
        halfW: hw, halfD: hd, height: h, yaw: 0.04, dipX: -0.075, dipZ: 0.0,
        warmBuff: mix(0.56, 0.42, f), undercut: 0.11, rockBudget: 2400,
        notchFront: (l % 2 === 1 ? 0.10 : 0.04),
      });

      // Thin horizontal emerald-and-rust ledge fringes tucked strictly along the exposed front bedding seam! (9523, 9524, 9526.jpg!)
      const nSeamPatches = (l === layers - 1) ? 5 : 4;
      for (let p = 0; p < nSeamPatches; p++) {
        const uX = mix(-0.78, 0.78, (p + 0.5) / nSeamPatches) + rRange(-0.10, 0.10);
        const lx = uX * hw;
        const lz = blk.frontEdgeZ(uX) - 0.08;
        const [wx, wy, wz] = blk.toWorld(lx, h, lz);
        emitVelvetLedgeMossPillow(wx, wy, wz, rRange(0.16, 0.28), rRange(0.036, 0.056), rRange(0.08, 0.12),
          rRange(-0.15, 0.15), 520, 0.56, 0.10, pSeed, (l % 2 === 1 && p === 1));
        if (p % 2 === 0) {
          emitBundledMossDripTassel(wx, wy, wz + 0.06, 0.0, 1.0, rRange(0.05, 0.11), 0.022, 0.56, pSeed, false);
        }
      }

      if (l === 2) {
        const [sx, sy, sz] = blk.toWorld(0.22, h, blk.frontEdgeZ(0.20) - 0.04);
        emitTinyCreviceSprout(sx, sy, sz, 0.1, 1.0, pSeed);
      }
      if (l === 4) {
        const [sx, sy, sz] = blk.toWorld(-0.42, h, blk.frontEdgeZ(-0.38) - 0.04);
        emitTinyCreviceSprout(sx, sy, sz, -0.1, 1.0, pSeed);
      }
      curY += h;
    }
    emitGroundedTalusBlock(cx - 0.84, cz + 0.80, 0.20, 0.13, 0.09,  0.30, 0.48);
    emitGroundedTalusBlock(cx + 0.76, cz + 0.74, 0.22, 0.14, 0.10, -0.40, 0.52);
  };

  // 3. DRIPPING OVERHANGS (exact 9529.jpg!):
  //    Wide cantilevered wet karst spring-seep ledges with deep pitch-black hollow undercuts, plush emerald
  //    upper caps & distinct bundled tapering "moss icicle" drip-tassels glistening with seep droplets!
  const buildDrippingOverhangs = (cx: number, cz: number) => {
    const pSeed = rng();
    // Recessed dark lower base ledge
    const b0 = emitAngularLimestoneBlock({
      cx: cx, yBot: 0.00, cz: cz + 0.04,
      halfW: 1.18, halfD: 0.62, height: 0.26, yaw: -0.05, dipX: 0.02, dipZ: -0.02,
      warmBuff: 0.34, undercut: 0.14, rockBudget: 3800, notchFront: 0.08,
    });
    // Mid cantilevered wet ledge protruding forward over the lower step!
    const b1 = emitAngularLimestoneBlock({
      cx: cx + 0.04, yBot: 0.26, cz: cz + 0.06,
      halfW: 1.16, halfD: 0.64, height: 0.28, yaw: -0.03, dipX: 0.01, dipZ: -0.02,
      warmBuff: 0.30, undercut: 0.24, rockBudget: 4000, notchFront: 0.10,
    });
    // Bold cantilevered upper wet karst overhang roof jutting forward over a pitch-black hollow (9529.jpg!)
    const b2 = emitAngularLimestoneBlock({
      cx: cx - 0.02, yBot: 0.54, cz: cz + 0.08,
      halfW: 1.22, halfD: 0.66, height: 0.30, yaw: -0.04, dipX: 0.01, dipZ: -0.02,
      warmBuff: 0.26, undercut: 0.30, rockBudget: 4400, notchFront: 0.06,
    });

    // Lush wet emerald shelf cushions blanketing the top & rim of the cantilevered overhangs
    const caps: Array<[ReturnType<typeof emitAngularLimestoneBlock>, number, number, number, number, number]> = [
      [b0, -0.70, 0.26, 0.46, 0.28, 700],
      [b0,  0.48, 0.26, 0.44, 0.28, 700],
      [b1, -0.78, 0.28, 0.48, 0.30, 880],
      [b1, -0.18, 0.28, 0.50, 0.34, 980],
      [b1,  0.54, 0.28, 0.46, 0.32, 900],
      [b2, -0.82, 0.30, 0.44, 0.36, 1100],
      [b2, -0.26, 0.30, 0.46, 0.40, 1250],
      [b2,  0.34, 0.30, 0.44, 0.38, 1180],
      [b2,  0.86, 0.30, 0.40, 0.30, 920],
    ];
    for (const [blk, lx, ly, lz, rx, bdg] of caps) {
      const [wx, wy, wz] = blk.toWorld(lx, ly, lz);
      emitVelvetLedgeMossPillow(wx, wy, wz, rx, 0.072, 0.20, rRange(-0.12, 0.12), bdg, 0.74, 0.0, pSeed, false);
    }

    // Iconic curtain of distinct, pointed tapering "moss icicle" drip-tassels hanging off BOTH cantilevered rims! (exact 9529.jpg!)
    const nTopIcicles = Math.max(12, Math.round(24 * dens));
    for (let i = 0; i < nTopIcicles; i++) {
      const uX = mix(-0.92, 0.92, (i + 0.5) / nTopIcicles) + rRange(-0.02, 0.02);
      const lx = uX * 1.22;
      const lz = b2.frontEdgeZ(uX);
      const [wx, wy, wz] = b2.toWorld(lx, 0.28, lz);
      emitBundledMossDripTassel(wx, wy, wz, 0.0, 1.0, rRange(0.16, 0.34), rRange(0.022, 0.036), 0.72, pSeed, true);
    }
    const nMidIcicles = Math.max(9, Math.round(18 * dens));
    for (let i = 0; i < nMidIcicles; i++) {
      const uX = mix(-0.88, 0.88, (i + 0.5) / nMidIcicles) + rRange(-0.02, 0.02);
      const lx = uX * 1.16;
      const lz = b1.frontEdgeZ(uX);
      const [wx, wy, wz] = b1.toWorld(lx, 0.26, lz);
      emitBundledMossDripTassel(wx, wy, wz, 0.0, 1.0, rRange(0.11, 0.24), rRange(0.020, 0.032), 0.74, pSeed, true);
    }

    // Moss-capped wet limestone boulder sitting right in the seep bed below the overhang (exact 9529.jpg bottom-left!)
    const footRock = emitAngularLimestoneBlock({
      cx: cx - 0.76, yBot: 0.00, cz: cz + 0.88,
      halfW: 0.28, halfD: 0.22, height: 0.24, yaw: 0.26, dipX: -0.05, dipZ: 0.04,
      warmBuff: 0.28, undercut: 0.03, rockBudget: 950,
    });
    const [fx, fy, fz] = footRock.toWorld(-0.04, 0.24, 0.04);
    emitVelvetLedgeMossPillow(fx, fy, fz, 0.22, 0.048, 0.14, 0.22, 480, 0.70, 0.0, pSeed, false);
    emitGroundedTalusBlock(cx + 0.56, cz + 0.86, 0.22, 0.16, 0.11, -0.35, 0.36);
  };

  // 4. TILTED BEDDING SEAMS (exact 9525, 9531.jpg!):
  //    Rugged obliquely tilted weathered buff-grey limestone fin ridges (angled at ~26 deg)
  //    with vivid emerald moss ribbons nestled strictly inside the diagonal stepped seams & pockets!
  const buildTiltedBeddingSeams = (cx: number, cz: number) => {
    const pSeed = rng();
    // 4 steep angled parallel sedimentary limestone rock fins jutting diagonally upward (ZERO flat oval pancakes!)
    const fins: Array<{ blk: ReturnType<typeof emitAngularLimestoneBlock>; lx0: number; h: number }> = [];
    for (let f = 0; f < 4; f++) {
      const frac = f / 3.0;
      const ox = mix(-0.46, 0.48, frac);
      const oz = mix(0.28, -0.28, frac);
      const h = mix(0.32, 0.48, frac);
      const blk = emitAngularLimestoneBlock({
        cx: cx + ox, yBot: 0.00, cz: cz + oz,
        halfW: mix(0.68, 0.54, frac * 0.45),
        halfD: mix(0.24, 0.20, frac * 0.35),
        height: h,
        yaw: 0.36,
        dipX: 0.36, // Bold diagonal ~20 deg geological strata dip! (exact 9531.jpg!)
        dipZ: -0.08,
        warmBuff: 0.74, // Warm weathered buff-tan limestone! (9531.jpg!)
        undercut: 0.05,
        rockBudget: 3600,
        notchFront: 0.08,
      });
      fins.push({ blk, lx0: ox, h });

      // Crisp emerald moss cushions & diagonal crevice ribbons strictly filling the stepped seam in front of each rock fin!
      const nPockets = 4;
      for (let p = 0; p < nPockets; p++) {
        const uX = mix(-0.72, 0.68, p / (nPockets - 1)) + rRange(-0.08, 0.08);
        const lx = uX * mix(0.66, 0.52, frac * 0.45);
        // Place moss along the lower diagonal pocket shelf & bedding crevice, leaving the bright buff limestone fin crests exposed! (9531.jpg!)
        const lz = 0.22;
        const [wx, wy, wz] = blk.toWorld(lx, h * 0.72, lz);
        if (wy > 0.05) {
          emitVelvetLedgeMossPillow(wx, wy, wz, rRange(0.14, 0.22), rRange(0.044, 0.068), rRange(0.08, 0.12),
            0.36, 620, 0.68, 0.04, pSeed, (f === 1 && p === 2));
        }
      }
    }
    // Additional tucked moss cushions nestled right in the basal stepped pockets (9525.jpg!)
    const [p1x, p1y, p1z] = fins[0].blk.toWorld(-0.28, fins[0].h, 0.04);
    const [p2x, p2y, p2z] = fins[1].blk.toWorld(0.12, fins[1].h, 0.02);
    emitVelvetLedgeMossPillow(p1x, p1y, p1z, 0.20, 0.062, 0.11, 0.36, 720, 0.72, 0.0, pSeed, true);
    emitVelvetLedgeMossPillow(p2x, p2y, p2z, 0.18, 0.058, 0.10, 0.36, 660, 0.66, 0.0, pSeed, false);

    emitGroundedTalusBlock(cx - 0.88, cz + 0.56, 0.22, 0.14, 0.10,  0.48, 0.72);
    emitGroundedTalusBlock(cx + 0.68, cz + 0.52, 0.20, 0.14, 0.09, -0.22, 0.70);
  };

  let centerX = 0, centerY = 0.44, centerZ = 0, radius = 1.66;
  let macroTarget: [number, number, number] = [-0.14, 0.46, 0.46];

  if (view === 'shelves') {
    buildLimestoneShelves(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0.04; radius = 1.62;
    macroTarget = [-0.14, 0.46, 0.46];
  } else if (view === 'cliff') {
    buildStratifiedCliffFace(0, 0);
    centerX = 0; centerY = 0.56; centerZ = 0.02; radius = 1.68;
    macroTarget = [0.06, 0.56, 0.48];
  } else if (view === 'overhang') {
    buildDrippingOverhangs(0, 0);
    centerX = 0; centerY = 0.48; centerZ = 0.10; radius = 1.72;
    macroTarget = [-0.04, 0.58, 0.62];
  } else if (view === 'seams') {
    buildTiltedBeddingSeams(0, 0);
    centerX = 0; centerY = 0.44; centerZ = 0.04; radius = 1.66;
    macroTarget = [0.04, 0.46, 0.26];
  } else {
    buildLimestoneShelves(  -2.05,  1.65);
    buildStratifiedCliffFace(2.05,  1.65);
    buildDrippingOverhangs( -2.05, -1.65);
    buildTiltedBeddingSeams( 2.05, -1.65);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 3.82;
    macroTarget = [-2.18, 0.46, 2.10];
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
// Shaders — Pixel-ASCII Karst Gorge Sky, Limestone Scree Floor & Pure 3D ASCII Rock-Ledge Moss v2!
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

// --- 100% Pure 3D ASCII Rock-Ledge Moss Shader v2 ---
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

  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    if (variant >= 0.5) {
      float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float fade   = 1.0 - smoothstep(0.44 + pSeed * 0.06, 0.58 + pSeed * 0.05, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
    } else {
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
      albedo = mix(albedo, albedo * vec3(1.14, 1.16, 0.86), springPop * 0.52 * variant);
      vec3 autBronze = mix(albedo * vec3(1.12, 0.94, 0.68), vec3(0.44, 0.34, 0.05), smoothstep(0.54, 1.0, variant) * 0.56);
      albedo = mix(albedo, autBronze, autPhase * 0.72);
      vec3 winFrost = mix(albedo * vec3(0.68, 0.82, 0.78), vec3(0.66, 0.78, 0.72), smoothstep(0.66, 1.0, variant) * 0.56);
      albedo = mix(albedo, winFrost, win * 0.70);
    }
  }

  if (flex > 0.001) {
    float wave = sin(pos.x * 3.4 + pos.z * 2.6 - uTime * (1.9 + uWind * 3.2));
    float sway = (0.003 + uWind * 0.030) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.42;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.88), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.42, 0.82, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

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
  float maxPx = (isShoot > 0.5) ? 11.0 : ((kind < 1.5) ? 16.5 : ((kind > 3.5) ? 8.5 : 10.5));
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

  private orbitYaw = 0.56;
  private orbitPitch = 0.36;
  private orbitDist = 3.7;
  private orbitTarget: [number, number, number] = [0, 0.42, 0.04];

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
      // Pulled back cleanly (2.32x) so every full limestone formation frames cleanly on portrait mobile!
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = 0.36;
      this.orbitDist = r * 2.32;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.32;
      this.orbitPitch = 0.24;
      this.orbitDist = 0.96;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy + 0.04, cz];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.10;
      this.orbitDist = r * 1.92;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 2.24;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.34, 16.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.34, 16.0);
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
