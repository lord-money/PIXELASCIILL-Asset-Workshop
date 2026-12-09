// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 4. Rock-Ledge Moss
// Rock-Ledge Moss (Ctenidium molluscum / Homalothecium sericeum / Neckera crispa — thin emerald fringes
// clinging strictly to horizontal upward-facing limestone shelves, stepped karst ledges & damp cliff lips)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stratified karst limestone, talus scree, shelf moss mats, delicate overhanging
//     lip fringes, coppery-gold Spring setae & glistening seepage droplets:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), fully enclosed 360-degree grounded 3D terraced sedimentary limestone outcrops
//     with sharp horizontal bedding planes, sheer bare vertical pale-grey limestone faces, recessed dark
//     undercut shadows beneath each shelf lip, thin (1.0–2.8 cm) emerald moss fringes clinging STRICTLY
//     to horizontal upward-facing shelves (ny > 0.72) with fine ragged lip drapes, tiny Spring sporophyte
//     setae & evergreen calcicole bryophyte phenology!
//   - 4 Distinct Rock-Ledge Moss Forms (+ Cleanly Spaced All 4 Shelves Showcase):
//       1. Limestone Steps (Default): Tiered pale-grey sedimentary karst outcrop with 4 crisp horizontal
//          upward-facing shelves lined with thin emerald moss fringes over bare vertical limestone faces.
//       2. Cliff Lip Overhang: Steep fractured limestone cliff wall with narrow recessed horizontal bedding
//          ledges & fine ragged emerald moss fringes spilling delicately over dark undercut lips.
//       3. Karst Pavement: Tabular weathered limestone pavement slabs (clints & grykes) with thin emerald
//          moss fringes bordering the horizontal rim ledges & stepped solution benches.
//       4. Seepage Terrace: Damp spring-seepage stepped limestone ledges with dark wet seepage streaks,
//          luminous chartreuse-emerald shelf fringes, coppery Spring setae & glistening lip droplets.

export type RockLedgeMossView = 'all' | 'steps' | 'cliff' | 'pavement' | 'seepage';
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
//                          0 = stratified pale-grey karst limestone (variant < 0.50), wet dark seepage
//                              limestone streaks (0.50..0.75) & subtle pale crustose lichen flecks (>= 0.75)
//                          1 = thin clinging dark forest-emerald shelf-moss basal mat (strictly horizontal!)
//                          2 = fine bright-to-deep emerald shelf micro-shoots & delicate ragged lip fringe drapes
//                              (variant: 0=shaded shelf crevice -> 1=sunlit luminous lime-emerald lip tip!)
//                          3 = hair-thin coppery-gold Spring sporophyte setae & tiny nodding capsules (0.06..0.60)
//                          4 = glistening spring-seepage micro water-beads clinging to mossy shelf lips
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
  const rng = createRng(seed ^ 0x47d2a891);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let shelfCount = 0;

  // Solid crisp limestone shelves & fine emerald fringes solo (~65k-88k pts), solid 60 FPS in All 4 Shelves (~118k pts)
  const isAll = (view === 'all');
  const dens = isAll ? 0.44 : 1.0;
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
  // 1. SHARED HELPER: THIN EMERALD SHELF-MOSS FRINGE + DELICATE OVERHANGING LIP TENDRIL
  //    Clings STRICTLY to horizontal upward-facing limestone shelves (ny > 0.72), staying thin
  //    (1.0–2.8 cm) so the crisp horizontal geological strata remain unmistakably legible!
  // ===========================================================================
  const emitShelfMossFringe = (
    px: number, py: number, pz: number,
    lipDirX: number, lipDirZ: number,
    isLipEdge: boolean, lipEdgeFactor: number,
    billow: number, limeWarmth: number,
    pSeed: number, withSeta: boolean, withSeepageDew: boolean
  ) => {
    // 1. Thin clinging dark forest-emerald basal shelf mat pressed tight against horizontal limestone
    const matH = mix(0.006, 0.014, billow);
    const matSh = mix(0.30, 0.84, billow) * mix(0.84, 1.12, lipEdgeFactor);
    pushPt(
      px, py + matH * 0.55, pz,
      lipDirX * 0.18, 0.98, lipDirZ * 0.18,
      0.012 * matSh, 0.185 * matSh, 0.012 * matSh,
      1, 0, rRange(0.012, 0.018), 0.0, pSeed, 0.14
    );

    // 2. Fine plush 3-point emerald micro-shoot (short 1.2–2.6 cm upright/forward-tilted fringe tuft!)
    const sLen = rRange(0.012, 0.025) * mix(0.75, 1.18, lipEdgeFactor);
    const jitterA = rng() * Math.PI * 2;
    const [shX, shY, shZ] = normalize3(
      lipDirX * (0.28 + lipEdgeFactor * 0.36) + Math.cos(jitterA) * 0.32,
      rRange(0.68, 0.96),
      lipDirZ * (0.28 + lipEdgeFactor * 0.36) + Math.sin(jitterA) * 0.32
    );
    const hue = rng();
    const crestAO = mix(0.42, 1.22, billow) * mix(0.86, 1.16, lipEdgeFactor);

    for (let k = 0; k < 3; k++) {
      const kt = k / 2.0;
      const wx = px + shX * (kt * sLen);
      const wy = py + matH + shY * (kt * sLen);
      const wz = pz + shZ * (kt * sLen);

      const shootAO = mix(0.36, 1.18, Math.pow(kt, 0.72)) * crestAO;
      const tipGlow = kt * kt;
      const r = mix(0.014, mix(0.14, 0.34, limeWarmth), tipGlow * 0.76 + lipEdgeFactor * 0.24) * (0.86 + hue * 0.22) * shootAO;
      const g = mix(0.20,  mix(0.60, 0.74, limeWarmth), kt * 0.70 + lipEdgeFactor * 0.22) * (0.90 + hue * 0.18) * shootAO;
      const b = mix(0.012, 0.056, tipGlow * 0.58) * shootAO;

      const ptRad = mix(0.0086, 0.0052, kt);
      const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
      pushPt(wx, wy, wz,
        shX * 0.45, Math.max(0.45, shY * 0.85), shZ * 0.45,
        r, g, b, 2, gId, ptRad, kt * 0.08, pSeed, clamp(kt * 0.70 + lipEdgeFactor * 0.30, 0.0, 1.0));
    }

    // 3. Signature Fine Ragged Overhanging Emerald Fringe Draping Just Over the Sharp Limestone Shelf Lip!
    //    Short delicate tendrils (3–8.5 cm) hanging cleanly over the dark undercut shadow without hiding the sheer cliff face!
    if (isLipEdge && rng() < 0.64) {
      const drapeLen = rRange(0.032, 0.088) * (0.72 + 0.55 * billow);
      const segs = 5;
      const outNudge = rRange(0.008, 0.020);
      for (let h = 0; h < segs; h++) {
        const ht = h / (segs - 1);
        const hx = px + lipDirX * (outNudge * (0.55 + 0.45 * (1.0 - ht * 0.4))) + (rng() - 0.5) * 0.005;
        const hy = Math.max(0.006, py + matH * 0.4 - ht * drapeLen);
        const hz = pz + lipDirZ * (outNudge * (0.55 + 0.45 * (1.0 - ht * 0.4))) + (rng() - 0.5) * 0.005;
        const hAO = mix(0.56, 1.12, 1.0 - ht * 0.35) * mix(0.80, 1.16, billow);
        pushPt(hx, hy, hz, lipDirX * 0.86, 0.28, lipDirZ * 0.86,
          mix(0.018, mix(0.14, 0.28, limeWarmth), ht) * hAO,
          mix(0.24,  mix(0.54, 0.66, limeWarmth), ht) * hAO,
          0.020 * hAO,
          2, h === segs - 1 ? 14 : 3, mix(0.0082, 0.0048, ht),
          clamp(0.14 + ht * 0.42, 0.10, 0.58), pSeed, mix(0.32, 0.72, ht));
      }

      if (withSeepageDew && rng() < 0.26) {
        pushPt(px + lipDirX * (outNudge * 0.9), Math.max(0.008, py - drapeLen * 0.95), pz + lipDirZ * (outNudge * 0.9),
          lipDirX * 0.6, 0.6, lipDirZ * 0.6, 0.78, 0.98, 0.84, 4, 0, rRange(0.0042, 0.0068), 0.16, pSeed, rng());
      }
    }

    // 4. Delicate Coppery-Gold Spring Sporophyte Seta & Tiny Capsule rising from shelf rim
    if (withSeta) {
      const setaLen = rRange(0.028, 0.052);
      const segs = 6;
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const isTip = (k === segs - 1);
        const sx = px + lipDirX * (kt * 0.012);
        const sy = py + matH + kt * setaLen;
        const sz = pz + lipDirZ * (kt * 0.012);
        pushPt(sx, sy, sz, lipDirX * 0.3, 0.94, lipDirZ * 0.3,
          isTip ? 0.84 : mix(0.48, 0.66, kt),
          isTip ? 0.54 : mix(0.24, 0.36, kt),
          isTip ? 0.10 : 0.06,
          3, isTip ? 3 : 7, isTip ? 0.0056 : 0.0028, kt * 0.34, pSeed, isTip ? 0.88 : 0.25);
      }
    }
  };

  // ===========================================================================
  // 2. SOLID STRATIFIED HORIZONTAL LIMESTONE LEDGE BLOCK + STRICTLY HORIZONTAL EMERALD SHELF FRINGE!
  //    Each sedimentary limestone stratum is a fully enclosed 3D rock slab with:
  //      * Irregular organically fractured horizontal contour (NO artificial box corners!)
  //      * Crisp sheer vertical pale silver-grey limestone walls (completely moss-free!)
  //      * Recessed dark undercut bedding groove along bottom edge of each slab
  //      * Flat-ish horizontal upward-facing limestone shelf top lined with thin emerald moss fringe!
  // ===========================================================================
  interface LimestoneShelfBlockSpec {
    cx: number;
    yBottom: number;
    yTop: number;
    cz: number;
    rx: number;
    rz: number;
    yaw: number;
    rockBudget: number;
    mossBudget: number;
    mossMode: 'full_rim' | 'front_lip' | 'patchy_shelf' | 'bare_base';
    mossFrontAz: number;   // Main front/exposure direction of shelf lip (for 'front_lip')
    limeWarmth: number;
    wetSeepage: boolean;
    withSetae: boolean;
    paleKarst: boolean;
  }

  const emitStratifiedLimestoneLedge = (sp: LimestoneShelfBlockSpec) => {
    if (sp.mossMode !== 'bare_base') shelfCount++;
    const pSeed = rng();
    const cyaw = Math.cos(sp.yaw), syaw = Math.sin(sp.yaw);
    const height = Math.max(0.06, sp.yTop - sp.yBottom);
    const phase1 = rng() * Math.PI * 2;
    const phase2 = rng() * Math.PI * 2;
    const phase3 = rng() * Math.PI * 2;

    // Organically fractured tabular limestone outline radius as a function of azimuth angle
    const evalOutlineR = (ang: number): number => {
      // Irregular angular sedimentary rock fracture polygon-feel without square box corners!
      const w2 = Math.sin(ang * 2.0 + phase1) * 0.14;
      const w3 = Math.cos(ang * 3.0 + phase2) * 0.11;
      const w5 = Math.sin(ang * 5.0 + phase3) * 0.055;
      return clamp(0.92 + w2 + w3 + w5, 0.64, 1.24);
    };

    const toWorld = (lx: number, ly: number, lz: number): [number, number, number] => [
      sp.cx + lx * cyaw - lz * syaw,
      ly,
      sp.cz + lx * syaw + lz * cyaw,
    ];

    const topArea = Math.PI * sp.rx * sp.rz;
    const sideArea = Math.PI * (sp.rx + sp.rz) * height * 1.15;
    const pTop = topArea / Math.max(0.01, topArea + sideArea);

    // 1. Solid 360-degree Stratified Limestone Slab (flat horizontal shelf top + sheer fractured vertical walls!)
    const nRock = Math.max(460, Math.round(sp.rockBudget * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nRock; i++) {
      const isTop = (rng() < pTop);
      const ang = i * golden + (rng() - 0.5) * 0.30;
      const outScale = evalOutlineR(ang);
      const ca = Math.cos(ang), sa = Math.sin(ang);

      let lx: number, ly: number, lz: number;
      let lnx: number, lny: number, lnz: number;
      let wallAO = 1.0;

      if (isTop) {
        // Horizontal upward-facing limestone shelf surface (gentle karst solution dimples, crisp bevel right at edge)
        const rr = Math.sqrt(rng());
        lx = ca * sp.rx * outScale * rr;
        lz = sa * sp.rz * outScale * rr;
        const nTop = fbm3((sp.cx + lx) * 3.4, sp.yTop * 3.4, (sp.cz + lz) * 3.4);
        const edgeBevel = smoothstepJS(0.88, 1.0, rr) * Math.min(0.032, height * 0.16);
        ly = sp.yTop + (nTop - 0.5) * 0.024 - edgeBevel;
        lnx = ca * smoothstepJS(0.86, 1.0, rr) * 0.28 + (nTop - 0.5) * 0.14;
        lny = 1.0;
        lnz = sa * smoothstepJS(0.86, 1.0, rr) * 0.28 + (nTop - 0.5) * 0.14;
      } else {
        // Sheer fractured vertical limestone cliff wall with subtle overhang at top lip & recessed bedding undercut at bottom!
        const hFrac = rng();
        const undercut = mix(0.90, 1.02, smoothstepJS(0.0, 0.32, hFrac))
                       + Math.sin(hFrac * Math.PI * 3.0) * 0.018;
        const nWall = fbm3((sp.cx + ca * sp.rx) * 3.2, (sp.yBottom + hFrac * height) * 4.5, (sp.cz + sa * sp.rz) * 3.2);
        const rWall = outScale * undercut * (0.94 + 0.12 * nWall);
        lx = ca * sp.rx * rWall;
        lz = sa * sp.rz * rWall;
        ly = sp.yBottom + hFrac * height;
        lnx = ca;
        lny = hFrac < 0.22 ? -0.18 : 0.06;
        lnz = sa;
        // Deep dark shadow in the bedding crevice right underneath the upper overhang lip!
        wallAO = mix(0.56, 1.04, smoothstepJS(0.0, 0.35, hFrac)) * mix(1.0, 0.68, smoothstepJS(0.84, 1.0, hFrac));
      }

      const [wx, wy, wz] = toWorld(lx, ly, lz);
      if (wy < -0.015) continue;
      const [nx, ny, nz] = normalize3(lnx * cyaw - lnz * syaw, lny, lnx * syaw + lnz * cyaw);

      const nMacro = fbm3(wx * 2.8 + 1.7, wy * 3.8, wz * 2.8 - 2.3);
      const nFine  = fbm3(wx * 8.0 - 3.1, wy * 8.0, wz * 8.0 + 1.9);
      const bedding = Math.sin(wy * 32.0 + nMacro * 2.4);
      const crackDark = smoothstepJS(-0.85, 0.35, bedding);

      // Vertical dark wet spring-seepage streaks running down sheer limestone walls in Seepage Terrace!
      const seepNoise = fbm3(wx * 4.8 + 5.1, wy * 0.85, wz * 4.8 - 4.2);
      const isWetStreak = sp.wetSeepage && !isTop && (seepNoise > 0.56);

      // Subtle pale creamy-sage crustose lichen specks on dry vertical pale karst faces
      const isLichenSpeck = !isTop && !isWetStreak && sp.paleKarst && (nFine > 0.78 && nMacro > 0.55);

      if (isLichenSpeck) {
        const lSh = mix(0.75, 1.05, nFine) * wallAO;
        pushPt(wx, wy, wz, nx, ny, nz,
          0.44 * lSh, 0.48 * lSh, 0.36 * lSh,
          0, 3, rRange(0.014, 0.020), 0.0, pSeed, 0.84);
      } else {
        const baseLight = sp.paleKarst
          ? mix(0.34, 0.66, nFine * 0.50 + nMacro * 0.50)
          : mix(0.22, 0.48, nFine * 0.50 + nMacro * 0.50);
        const wetMul = isWetStreak ? 0.52 : 1.0;
        const st = baseLight * mix(0.72, 1.06, crackDark) * wallAO * wetMul;
        const grain = 0.90 + rng() * 0.18;
        // Cool pale weathered silver-blue limestone hue with faint warm mineral buff!
        const warmBuff = (nMacro > 0.64 && !isWetStreak) ? 1.05 : 1.0;
        pushPt(wx, wy, wz, nx, ny, nz,
          st * 0.96 * grain * warmBuff,
          st * 0.98 * grain,
          st * 1.03 * grain / warmBuff,
          0, 2, rRange(0.018, 0.026), 0.0, pSeed, isWetStreak ? 0.62 : 0.28);
      }
    }

    // 2. THIN EMERALD MOSS FRINGES CLINGING STRICTLY TO THE HORIZONTAL UPWARD-FACING SHELF!
    if (sp.mossMode === 'bare_base' || sp.mossBudget <= 0) return;

    const nMoss = Math.max(260, Math.round(sp.mossBudget * dens));
    const frontX = Math.cos(sp.mossFrontAz), frontZ = Math.sin(sp.mossFrontAz);

    for (let i = 0; i < nMoss; i++) {
      const ang = i * golden + (rng() - 0.5) * 0.34;
      const outScale = evalOutlineR(ang);
      const ca = Math.cos(ang), sa = Math.sin(ang);

      // Concentrate moss along the horizontal shelf bench & crisp outer rim lip (leaves pale limestone exposed in inner pockets!)
      let rr: number;
      if (sp.mossMode === 'full_rim') {
        // Plush emerald ribbon hugging the outer 35% horizontal lip + creeping organically inward!
        rr = rng() < 0.72 ? mix(0.66, 1.00, Math.pow(rng(), 0.75)) : mix(0.20, 0.70, Math.sqrt(rng()));
      } else if (sp.mossMode === 'front_lip') {
        // Concentrated tightly along the damp forward-facing horizontal cliff shelf & lip!
        rr = mix(0.56, 1.00, Math.pow(rng(), 0.72));
      } else {
        // Patchy shelf fringe hugging damp rim borders of weathered karst pavement slabs
        rr = rng() < 0.78 ? mix(0.70, 1.00, Math.pow(rng(), 0.75)) : mix(0.32, 0.72, Math.sqrt(rng()));
      }

      const lx = ca * sp.rx * outScale * rr;
      const lz = sa * sp.rz * outScale * rr;
      const nTop = fbm3((sp.cx + lx) * 3.4, sp.yTop * 3.4, (sp.cz + lz) * 3.4);
      const edgeBevel = smoothstepJS(0.88, 1.0, rr) * Math.min(0.032, height * 0.16);
      const ly = sp.yTop + (nTop - 0.5) * 0.024 - edgeBevel;

      const [wx, wy, wz] = toWorld(lx, ly, lz);
      const [lipDirX, , lipDirZ] = normalize3(ca * cyaw - sa * syaw, 0.0, ca * syaw + sa * cyaw);

      const billow = fbm3(wx * 4.2 + 3.1, wy * 4.2, wz * 4.2 - 1.9);
      const patchN = fbm3(wx * 2.1 - 5.3, wy * 2.1, wz * 2.1 + 4.4);

      if (sp.mossMode === 'front_lip') {
        const align = lipDirX * frontX + lipDirZ * frontZ;
        if (align + (patchN - 0.48) * 0.65 < -0.08) continue;
      } else if (sp.mossMode === 'patchy_shelf') {
        // Leave clean pale pitted karst slab centers visible, fringing the horizontal edges & cracks!
        const rimBias = smoothstepJS(0.58, 0.96, rr);
        if (rimBias * 0.75 + (patchN - 0.44) * 0.85 < 0.42) continue;
      } else {
        // 'full_rim': organic scalloped inner boundary exposing patches of pale limestone terrace!
        const rimBias = smoothstepJS(0.45, 0.94, rr);
        if (rimBias * 0.80 + (patchN - 0.45) * 0.90 < 0.34) continue;
      }

      const lipEdgeFactor = smoothstepJS(0.76, 1.00, rr);
      const isLipEdge = (rr > 0.88);
      const doSeta = sp.withSetae && (i % 19 === 0) && (rr > 0.68);
      emitShelfMossFringe(wx, wy, wz, lipDirX, lipDirZ, isLipEdge, lipEdgeFactor, billow, sp.limeWarmth, pSeed, doSeta, sp.wetSeepage);
    }
  };

  // Small angular limestone talus scree rocks grounding the cliff base cleanly to y=0
  const emitLimestoneScree = (cx: number, cz: number, count: number, ringMin: number, ringMax: number) => {
    const golden = 2.39996323;
    for (let i = 0; i < count; i++) {
      const a = i * golden + rRange(-0.4, 0.4);
      const dist = rRange(ringMin, ringMax);
      const sx = cx + Math.cos(a) * dist;
      const sz = cz + Math.sin(a) * dist;
      const rx = rRange(0.11, 0.24);
      const ry = rRange(0.06, 0.13);
      const rz = rRange(0.09, 0.20);
      emitStratifiedLimestoneLedge({
        cx: sx, yBottom: -0.01, yTop: ry, cz: sz,
        rx, rz, yaw: rng() * Math.PI * 2,
        rockBudget: 320, mossBudget: i % 2 === 0 ? 110 : 0,
        mossMode: i % 2 === 0 ? 'patchy_shelf' : 'bare_base',
        mossFrontAz: a, limeWarmth: 0.56, wetSeepage: false, withSetae: false, paleKarst: true,
      });
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT ROCK-LEDGE MOSS MICRO-HABITAT FORMS!
  // ===========================================================================
  const buildLimestoneStepsPatch = (cx: number, cz: number) => {
    // Classic 4-tier stepped sedimentary karst limestone outcrop: crisp horizontal pale-grey shelves
    // each fringed strictly along its upward-facing horizontal terrace in vibrant emerald moss,
    // leaving the vertical fractured limestone faces bare & crisp!
    // Tier 1 (grounded wide base limestone bench)
    emitStratifiedLimestoneLedge({
      cx: cx + 0.04, yBottom: -0.02, yTop: 0.26, cz: cz + 0.14,
      rx: 1.08, rz: 0.84, yaw: 0.18,
      rockBudget: 4400, mossBudget: 2400,
      mossMode: 'full_rim', mossFrontAz: 1.4, limeWarmth: 0.62, wetSeepage: false, withSetae: true, paleKarst: true,
    });
    // Tier 2 (recessed mid-lower horizontal limestone step)
    emitStratifiedLimestoneLedge({
      cx: cx - 0.10, yBottom: 0.24, yTop: 0.54, cz: cz - 0.06,
      rx: 0.86, rz: 0.66, yaw: -0.14,
      rockBudget: 3800, mossBudget: 2100,
      mossMode: 'full_rim', mossFrontAz: 1.3, limeWarmth: 0.66, wetSeepage: false, withSetae: true, paleKarst: true,
    });
    // Tier 3 (upper horizontal karst ledge)
    emitStratifiedLimestoneLedge({
      cx: cx - 0.18, yBottom: 0.52, yTop: 0.80, cz: cz - 0.22,
      rx: 0.64, rz: 0.50, yaw: 0.26,
      rockBudget: 3000, mossBudget: 1650,
      mossMode: 'full_rim', mossFrontAz: 1.2, limeWarmth: 0.70, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    // Tier 4 (crown cap slab)
    emitStratifiedLimestoneLedge({
      cx: cx - 0.24, yBottom: 0.78, yTop: 1.02, cz: cz - 0.30,
      rx: 0.42, rz: 0.34, yaw: -0.22,
      rockBudget: 2000, mossBudget: 1050,
      mossMode: 'patchy_shelf', mossFrontAz: 1.2, limeWarmth: 0.72, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    // Flanking lower step shoulder on right side for natural asymmetry
    emitStratifiedLimestoneLedge({
      cx: cx + 0.66, yBottom: -0.02, yTop: 0.38, cz: cz - 0.20,
      rx: 0.44, rz: 0.38, yaw: 0.55,
      rockBudget: 1900, mossBudget: 950,
      mossMode: 'full_rim', mossFrontAz: 1.0, limeWarmth: 0.58, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    emitLimestoneScree(cx, cz, 4, 0.96, 1.28);
  };

  const buildCliffLipOverhangPatch = (cx: number, cz: number) => {
    // Dramatic steep weathered limestone cliff face with 3 narrow protruding horizontal bedding shelves
    // lined with razor-crisp emerald moss fringes hanging over dark shadowed undercuts!
    // Massive sheer base cliff block
    emitStratifiedLimestoneLedge({
      cx: cx, yBottom: -0.02, yTop: 0.34, cz: cz - 0.08,
      rx: 1.12, rz: 0.64, yaw: 0.08,
      rockBudget: 4200, mossBudget: 2000,
      mossMode: 'front_lip', mossFrontAz: 1.48, limeWarmth: 0.58, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    // Protruding mid overhang limestone stratum (bold front shelf lip!)
    emitStratifiedLimestoneLedge({
      cx: cx - 0.06, yBottom: 0.32, yTop: 0.68, cz: cz - 0.16,
      rx: 1.02, rz: 0.58, yaw: -0.06,
      rockBudget: 4000, mossBudget: 2200,
      mossMode: 'front_lip', mossFrontAz: 1.52, limeWarmth: 0.66, wetSeepage: false, withSetae: true, paleKarst: true,
    });
    // Upper cliff sheer ledge
    emitStratifiedLimestoneLedge({
      cx: cx - 0.04, yBottom: 0.66, yTop: 1.06, cz: cz - 0.28,
      rx: 0.90, rz: 0.52, yaw: 0.10,
      rockBudget: 3800, mossBudget: 1850,
      mossMode: 'front_lip', mossFrontAz: 1.50, limeWarmth: 0.72, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    // High weathered crown shelf
    emitStratifiedLimestoneLedge({
      cx: cx + 0.08, yBottom: 1.04, yTop: 1.32, cz: cz - 0.36,
      rx: 0.66, rz: 0.42, yaw: -0.14,
      rockBudget: 2600, mossBudget: 1200,
      mossMode: 'full_rim', mossFrontAz: 1.50, limeWarmth: 0.68, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    emitLimestoneScree(cx, cz + 0.25, 4, 0.72, 1.05);
  };

  const buildKarstPavementPatch = (cx: number, cz: number) => {
    // Tabular weathered pale-grey limestone pavement slabs (clints separated by narrow dark gryke crevices)
    // with thin emerald moss fringes outlining the horizontal rim edges & stepped solution ledges!
    emitStratifiedLimestoneLedge({
      cx: cx - 0.48, yBottom: -0.02, yTop: 0.30, cz: cz - 0.36,
      rx: 0.62, rz: 0.50, yaw: 0.32,
      rockBudget: 3200, mossBudget: 1750,
      mossMode: 'patchy_shelf', mossFrontAz: 0.9, limeWarmth: 0.68, wetSeepage: false, withSetae: true, paleKarst: true,
    });
    emitStratifiedLimestoneLedge({
      cx: cx + 0.48, yBottom: -0.02, yTop: 0.24, cz: cz - 0.28,
      rx: 0.58, rz: 0.46, yaw: -0.26,
      rockBudget: 2800, mossBudget: 1550,
      mossMode: 'patchy_shelf', mossFrontAz: 1.6, limeWarmth: 0.62, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    emitStratifiedLimestoneLedge({
      cx: cx - 0.34, yBottom: -0.02, yTop: 0.22, cz: cz + 0.42,
      rx: 0.54, rz: 0.44, yaw: -0.40,
      rockBudget: 2600, mossBudget: 1500,
      mossMode: 'patchy_shelf', mossFrontAz: 1.2, limeWarmth: 0.72, wetSeepage: false, withSetae: false, paleKarst: true,
    });
    emitStratifiedLimestoneLedge({
      cx: cx + 0.46, yBottom: -0.02, yTop: 0.36, cz: cz + 0.38,
      rx: 0.56, rz: 0.46, yaw: 0.48,
      rockBudget: 3000, mossBudget: 1650,
      mossMode: 'full_rim', mossFrontAz: 1.4, limeWarmth: 0.64, wetSeepage: false, withSetae: true, paleKarst: true,
    });
    // Raised upper karst cap slab perched on the back-left clint
    emitStratifiedLimestoneLedge({
      cx: cx - 0.52, yBottom: 0.28, yTop: 0.52, cz: cz - 0.40,
      rx: 0.38, rz: 0.32, yaw: 0.15,
      rockBudget: 1800, mossBudget: 950,
      mossMode: 'full_rim', mossFrontAz: 1.0, limeWarmth: 0.74, wetSeepage: false, withSetae: false, paleKarst: true,
    });
  };

  const buildSeepageTerracePatch = (cx: number, cz: number) => {
    // Wet spring-seepage stepped limestone cascade: dark water-streaked vertical faces contrasting against
    // luminous chartreuse-emerald horizontal shelf fringes, glistening lip droplets & coppery Spring setae!
    emitStratifiedLimestoneLedge({
      cx: cx + 0.02, yBottom: -0.02, yTop: 0.24, cz: cz + 0.20,
      rx: 1.04, rz: 0.76, yaw: -0.12,
      rockBudget: 4000, mossBudget: 2450,
      mossMode: 'full_rim', mossFrontAz: 1.5, limeWarmth: 0.78, wetSeepage: true, withSetae: true, paleKarst: false,
    });
    emitStratifiedLimestoneLedge({
      cx: cx - 0.06, yBottom: 0.22, yTop: 0.50, cz: cz - 0.04,
      rx: 0.88, rz: 0.64, yaw: 0.16,
      rockBudget: 3600, mossBudget: 2250,
      mossMode: 'full_rim', mossFrontAz: 1.5, limeWarmth: 0.82, wetSeepage: true, withSetae: true, paleKarst: false,
    });
    emitStratifiedLimestoneLedge({
      cx: cx - 0.14, yBottom: 0.48, yTop: 0.78, cz: cz - 0.24,
      rx: 0.68, rz: 0.50, yaw: -0.20,
      rockBudget: 3000, mossBudget: 1850,
      mossMode: 'full_rim', mossFrontAz: 1.5, limeWarmth: 0.84, wetSeepage: true, withSetae: true, paleKarst: false,
    });
    emitStratifiedLimestoneLedge({
      cx: cx + 0.44, yBottom: 0.46, yTop: 0.70, cz: cz - 0.26,
      rx: 0.42, rz: 0.36, yaw: 0.42,
      rockBudget: 1800, mossBudget: 1100,
      mossMode: 'full_rim', mossFrontAz: 1.4, limeWarmth: 0.76, wetSeepage: true, withSetae: false, paleKarst: false,
    });
    emitLimestoneScree(cx, cz + 0.15, 4, 0.90, 1.22);
  };

  let centerX = 0, centerY = 0.48, centerZ = 0, radius = 1.48;
  let macroTarget: [number, number, number] = [0.04, 0.52, 0.46];

  if (view === 'steps') {
    buildLimestoneStepsPatch(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 1.46;
    macroTarget = [0.02, 0.52, 0.42];
  } else if (view === 'cliff') {
    buildCliffLipOverhangPatch(0, 0);
    centerX = 0; centerY = 0.60; centerZ = -0.06; radius = 1.54;
    macroTarget = [-0.04, 0.66, 0.36];
  } else if (view === 'pavement') {
    buildKarstPavementPatch(0, 0);
    centerX = 0; centerY = 0.24; centerZ = 0; radius = 1.38;
    macroTarget = [0.06, 0.32, 0.24];
  } else if (view === 'seepage') {
    buildSeepageTerracePatch(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 1.44;
    macroTarget = [0.00, 0.48, 0.44];
  } else {
    buildLimestoneStepsPatch(  -1.82,  1.54);
    buildCliffLipOverhangPatch( 1.82,  1.54);
    buildKarstPavementPatch(   -1.82, -1.54);
    buildSeepageTerracePatch(   1.82, -1.54);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 3.45;
    macroTarget = [-1.78, 0.52, 1.94];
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
    sky = mix(uHorizonCol, vec3(0.05, 0.07, 0.06), clamp(-rd.y * 5.0, 0.0, 1.0));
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
  float n2 = noise2(vWorldPos.xz * 2.9);
  float grit = noise2(vWorldPos.xz * 24.0);

  // Cool damp limestone scree gravel & shaded gorge humus
  vec3 screeGrey = mix(vec3(0.078, 0.084, 0.088), vec3(0.155, 0.162, 0.168), n1 * 0.55 + grit * 0.45);
  vec3 dampEarth = mix(vec3(0.036, 0.032, 0.022), vec3(0.068, 0.058, 0.038), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(screeGrey, dampEarth, smoothstep(0.36, 0.78, n2) * 0.52);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.11, 0.09, 0.05), vec3(0.17, 0.14, 0.07), n2), aut * 0.34);
  col = mix(col, vec3(0.08, 0.09, 0.095), win * 0.34);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.70, uWet * 0.55);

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

// --- 100% Pure 3D ASCII Rock-Ledge Moss Shader (Crisp Limestone Contrast + Luminous Shelf Fringes!) ---
const PURE_ROCK_LEDGE_MOSS_VS = `#version 300 es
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

  // --- 1. EVERGREEN CALCICOLE ROCK-LEDGE BRYOPHYTE PHENOLOGY ---
  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    // kind=3: Hair-thin coppery-gold Spring sporophyte setae rising along shelf rims (0.06..0.60)
    float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
    float fade   = 1.0 - smoothstep(0.46 + pSeed * 0.06, 0.60 + pSeed * 0.05, uSeason);
    sizeScale = emerge * fade;
    if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
  } else if (kind > 3.5) {
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.82, 1.20, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      // Fresh chartreuse-emerald Spring flush -> warm golden-bronze Autumn lip tips -> frosted deep-emerald Winter!
      albedo = mix(albedo, albedo * vec3(1.14, 1.15, 0.86), springPop * 0.54 * variant);
      vec3 autBronze = mix(albedo * vec3(1.12, 0.94, 0.68), vec3(0.48, 0.38, 0.06), smoothstep(0.54, 1.0, variant) * 0.56);
      albedo = mix(albedo, autBronze, autPhase * 0.72);
      vec3 winFrost = mix(albedo * vec3(0.66, 0.80, 0.78), vec3(0.66, 0.80, 0.74), smoothstep(0.66, 1.0, variant) * 0.56);
      albedo = mix(albedo, winFrost, win * 0.70);
    }
  }

  // --- 2. GENTLE OVERHANGING LIP-FRINGE BREEZE TREMBLE ---
  if (flex > 0.001) {
    float wave = sin(pos.x * 3.6 + pos.z * 2.8 - uTime * (2.0 + uWind * 3.4));
    float sway = (0.0025 + uWind * 0.024) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.44;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.66 : 0.86), uWet * 0.55);
  vec3 N = normalize(aNormal);
  // Snow settles strictly on the horizontal upward-facing limestone shelves & moss fringes (leaving vertical faces crisp!)
  float snowCoat = uSnow * smoothstep(0.55, 0.88, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.88);

  // --- 3. GRAZING EMERALD FRINGE RIM LIGHT, WET SEEPAGE STREAKS & KARST RELIEF ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.50) / 1.50, 0.0, 1.0);

  float isShoot   = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isWetSeep = (kind < 0.5 && variant >= 0.50 && variant < 0.75) ? 1.0 : 0.0;
  float isDew     = (kind > 3.5) ? 1.0 : 0.0;

  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.1) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.30 + 0.46 * variant) + backLight * 0.26 * variant) * max(L.y + 0.25, 0.0);
  float wetSpec = (isWetSeep * (0.24 + uWet * 0.28) + isDew * 1.20 + (kind < 0.5 ? uWet * 0.22 : 0.0))
                * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.006, 0.024, 0.006), uSkyCol * 0.28 + vec3(0.032, 0.088, 0.016), N.y * 0.5 + 0.5) * 0.36;
  vec3 rockHemi = mix(vec3(0.036, 0.040, 0.044), uSkyCol * 0.38 + vec3(0.055, 0.060, 0.066), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mossHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.15);

  vec3 fuzzTint = mix(vec3(0.34, 0.88, 0.14), vec3(0.76, 0.94, 0.48), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.86, 0.96, 0.92) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isShoot > 0.5) ? 10.5 : ((kind < 1.5) ? 17.5 : ((kind > 3.5) ? 8.0 : 10.0));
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

const PURE_ROCK_LEDGE_MOSS_FS = `#version 300 es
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
      if (dot(c, c) > 0.34) discard;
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
      if (dot(c, c) > 0.36) discard;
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

  private orbitYaw = 0.42;
  private orbitPitch = 0.34;
  private orbitDist = 2.4;
  private orbitTarget: [number, number, number] = [0, 0.46, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: RockLedgeMossLabState = {
    seed: 20261224,
    view: 'steps',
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
    this.mossProg = compileProgram(gl, PURE_ROCK_LEDGE_MOSS_VS, PURE_ROCK_LEDGE_MOSS_FS);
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
    if (view === 'seepage') {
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
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.26;
      this.orbitPitch = 0.26;
      this.orbitDist = 0.68;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy * 0.92, cz];
      this.orbitYaw = 0.14;
      this.orbitPitch = 0.10;
      this.orbitDist = r * 1.32;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.32, 14.0);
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
    let sunDir: [number, number, number] = [0.56, 0.58, 0.58];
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
