// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — 2. Lady Fern & Male Fern
// Lady Fern (Athyrium filix-femina — luminous apple-emerald feathered fountain rosettes with lacy toothed pinnules)
// & Male Fern (Dryopteris filix-mas — sculptural deep-emerald shuttlecock vases with bold comb-like pinnae & golden stipe scales)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Woodland Fern Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on mossy roots, wet rocks, humus litter, crowns, stipes, rachises, pinnae, pinnules & croziers:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), unbroken 26-segment arching frond rachises, dense interlocking 2-row
//     feathered pinnule fans (zero macro polka-dot beads!), sculpted shaggy golden-scaled rhizome
//     crowns, mossy gnarled tree roots & wet drainage-rill boulders, and dual-species seasonal
//     phenology (deciduous golden-straw Lady Fern vs. semi-evergreen deep-emerald Male Fern!).
//   - Botanical Anatomy (matching reference photos 9426-9435.jpg):
//       * Male Fern (Dryopteris filix-mas — 9432, 9433.jpg): Steep sculptural shuttlecock vase
//         (0.55–1.05 m) rising from a shaggy chestnut-and-gold scaly crown; sturdy lanceolate fronds
//         tapering cleanly at BOTH base and tip, bearing 14–16 pairs of bold, slightly darker
//         forest-emerald comb-like pinnae with solid blunt-tipped pinnules & golden-amber ramenta
//         scales along the lower stipe/rachis. Semi-evergreen into winter!
//       * Lady Fern (Athyrium filix-femina — 9426, 9427, 9428, 9429, 9435.jpg): Graceful wide
//         feathered fountain rosette (0.42–0.88 m) with slender pale-green rachises and finely
//         subdivided, delicate lacy diamond-lance fronds arching outward into cascading tips;
//         luminous backlit apple-emerald in summer, turning warm golden-parchment in autumn!
//       * Shaded Micro-Habitat Anchors (9428, 9430, 9431, 9434, 9435.jpg): Gnarled mossy exposed
//         tree buttress roots, damp moss-cushioned stream-rill boulders, and dark moist woodland
//         humus twigs nestled directly beneath the feathered rosettes.
//   - 4 Distinct Shaded Micro-Habitat Forms (+ Cleanly Spaced All 4 Rosettes Showcase):
//       1. Root Hollow (Default): Feathered Lady & Male Fern rosettes tucked into gnarled mossy tree roots (9428, 9430, 9435.jpg).
//       2. Male Fern Crown: Sculptural upright deep-emerald Dryopteris shuttlecock vases with shaggy golden scales (9432, 9433.jpg).
//       3. Lady Fern Fountain: Lush luminous apple-emerald Athyrium feathered fountain rosettes (9426, 9427, 9429.jpg).
//       4. Damp Rock & Rill: Graceful cascading rosettes tucked into moss-blanketed wet boulders along a drainage rill (9431, 9434.jpg).

export type LadyMaleFernView = 'all' | 'root' | 'male' | 'lady' | 'rock';
export type LadyMaleFernWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type LadyMaleFernTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type LadyMaleFernCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type LadyMaleFernAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface LadyMaleFernLabState {
  seed: number;
  view: LadyMaleFernView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: LadyMaleFernWeather;
  timePreset: LadyMaleFernTimePreset;
  camPreset: LadyMaleFernCamPreset;
  asciiMode: LadyMaleFernAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  frondCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = gnarled tree roots (variant < 0.35), wet damp rocks (0.35..0.68),
//                              velvety emerald moss cushions (>= 0.68) & fallen humus twigs
//                          1 = unbroken 24-28 seg stipes, shaggy golden-brown scales & central rachises
//                          2 = Male Fern (Dryopteris filix-mas) sturdy deep-emerald shuttlecock pinnules (semi-evergreen!)
//                          3 = Lady Fern (Athyrium filix-femina) luminous apple-emerald lacy fountain pinnules (golden-autumn deciduous!)
//                          4 = Spring coiled crown fiddleheads (croziers) emerging from shuttlecock center (0.04..0.34)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const LADY_MALE_FERN_STRIDE = 15;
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

export interface GeneratedLadyMaleFernCloud {
  data: Float32Array;
  pointCount: number;
  frondCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateLadyMaleFern(seed: number, view: LadyMaleFernView): GeneratedLadyMaleFernCloud {
  const rng = createRng(seed ^ 0x71e3a4b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let frondCount = 0;

  // Plush feathered rosettes solo (~95k-125k pts), silky 60 FPS in All 4 Rosettes (~110k pts)
  const dens = view === 'all' ? 0.30 : 1.0;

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
  // 1. MICRO-HABITAT ANCHORS: MOSSY GNARLED TREE ROOTS, WET RILL BOULDERS & HUMUS LITTER
  // ===========================================================================

  // Sculpted mossy damp woodland boulder (exact 9431, 9434.jpg!)
  const emitMossyDampBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / Math.max(1, nPts);
      const phi = Math.acos(clamp(1.0 - u * 1.16, -0.18, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.32;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.2, cy + sy * 2.5, cz + sz * 2.2);
      const n2 = fbm3(cx + sx * 5.0 + 3.7, cy + sy * 5.4, cz + sz * 5.0 - 1.9);
      const syFlat = sy > 0 ? Math.pow(sy, 0.72) : sy * 0.34;
      const facet = 0.84 + 0.26 * n1 + 0.09 * (n2 - 0.5);
      const lx = sx * rx * facet, ly = syFlat * ry * facet, lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.02) continue;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.10, rx)) * cyaw - (sz / Math.max(0.10, rz)) * syaw,
        Math.max(0.14, syFlat / Math.max(0.08, ry)),
        (sx / Math.max(0.10, rx)) * syaw + (sz / Math.max(0.10, rz)) * cyaw
      );

      // Thick velvety moss blanket covering top & damp flanks of shaded rill boulders (9434.jpg!)
      const mossMask = smoothstepJS(0.32, 0.72, ny + (n1 - 0.45) * 0.45);
      const isMoss = mossMask > 0.48;
      if (isMoss) {
        const mSh = mix(0.55, 1.15, n2);
        pushPt(wx, wy + 0.008 * mossMask, wz, nx, ny, nz,
          0.045 * mSh, 0.275 * mSh, 0.032 * mSh,
          0, 3, rRange(0.017, 0.025), 0.0, rng(), 0.85);
      } else {
        // Dark wet slate/granite woodland rock
        const st = mix(0.10, 0.23, n2 * 0.6 + n1 * 0.4);
        const grain = 0.88 + rng() * 0.22;
        pushPt(wx, wy, wz, nx, ny, nz, st * 0.92 * grain, st * 0.96 * grain, st * 0.94 * grain,
          0, 2, rRange(0.016, 0.023), 0.0, rng(), 0.50);
      }
    }
  };

  function smoothstepJS(e0: number, e1: number, x: number): number {
    const t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  // Sculpted gnarled mossy tree buttress stump & snaking exposed surface roots (exact 9428, 9430, 9435.jpg!)
  const emitMossyTreeRoots = (bx: number, bz: number, baseAz: number, scale: number) => {
    const golden = 2.39996323;
    // 1. Low furrowed mossy tree base buttress (0.45 m tall stump anchor so ferns tuck snugly into its shadow!)
    const stumpPts = Math.round(2400 * dens);
    for (let i = 0; i < stumpPts; i++) {
      const h = Math.pow(rng(), 1.15) * 0.54 * scale;
      const a = i * golden + (rng() - 0.5) * 0.35;
      const flute = 1.0 + 0.22 * Math.sin(a * 5.0 + baseAz) * (1.0 - h / (0.56 * scale));
      const rad = mix(0.32, 0.21, clamp(h / (0.54 * scale), 0, 1)) * scale * flute;
      const wx = bx + Math.cos(a) * rad;
      const wz = bz + Math.sin(a) * rad;
      const nBark = fbm3(wx * 4.5, h * 3.8, wz * 4.5);
      const isMossPatch = (nBark > 0.56 && h < 0.42 * scale);
      const [nx, ny, nz] = normalize3(Math.cos(a), 0.28 + (isMossPatch ? 0.3 : 0.0), Math.sin(a));
      if (isMossPatch) {
        const sh = mix(0.58, 1.12, nBark);
        pushPt(wx, h, wz, nx, ny, nz, 0.042 * sh, 0.26 * sh, 0.030 * sh,
          0, 3, rRange(0.017, 0.025) * scale, 0.0, rng(), 0.82);
      } else {
        const bark = mix(0.11, 0.24, nBark);
        pushPt(wx, h, wz, nx, ny, nz, bark * 1.06, bark * 0.92, bark * 0.72,
          0, 1, rRange(0.018, 0.026) * scale, 0.0, rng(), 0.20);
      }
    }

    // 2. 5 Snaking Gnarled Moss-Draped Surface Roots radiating into the fern hollow (exact 9435.jpg!)
    const nRoots = 5;
    for (let rIdx = 0; rIdx < nRoots; rIdx++) {
      const ra = baseAz + mix(-1.45, 1.45, rIdx / (nRoots - 1)) + rRange(-0.18, 0.18);
      const rLen = rRange(0.85, 1.45) * scale;
      const rRad0 = rRange(0.068, 0.105) * scale;
      const curveSign = (rIdx % 2 === 0 ? 1 : -1) * rRange(0.15, 0.34);
      const nSegs = Math.round(34 * Math.sqrt(dens));
      for (let s = 0; s < nSegs; s++) {
        const t = s / Math.max(1, nSegs - 1);
        const ang = ra + Math.sin(t * Math.PI * 1.4) * curveSign;
        const dist = 0.22 * scale + t * rLen;
        const cx = bx + Math.cos(ang) * dist;
        const cz = bz + Math.sin(ang) * dist;
        // Root humps organically over damp ground before diving into soil!
        const cy = Math.max(-0.01, (0.14 * (1.0 - t) + Math.sin(t * Math.PI * 2.1) * 0.042) * scale);
        const rad = rRad0 * Math.pow(1.0 - t * 0.78, 0.85);
        const ringPts = Math.max(4, Math.round(8 * Math.sqrt(dens)));
        for (let k = 0; k < ringPts; k++) {
          const ka = (k / ringPts) * Math.PI * 1.5 - Math.PI * 0.25; // Upper/flank arc above soil
          const sideX = -Math.sin(ang), sideZ = Math.cos(ang);
          const ox = sideX * Math.cos(ka) * rad;
          const oy = Math.sin(ka) * rad * 0.85;
          const oz = sideZ * Math.cos(ka) * rad;
          const py = cy + oy;
          if (py < -0.01) continue;
          const [nx, ny, nz] = normalize3(ox, Math.max(0.12, oy + 0.02), oz);
          const nTex = fbm3((cx + ox) * 5.0, py * 5.0, (cz + oz) * 5.0);
          const isMossTop = (ny > 0.58 && nTex > 0.44);
          if (isMossTop) {
            pushPt(cx + ox, py + 0.005, cz + oz, nx, ny, nz,
              0.045 * (0.7 + nTex * 0.5), 0.28 * (0.7 + nTex * 0.5), 0.032 * (0.7 + nTex * 0.5),
              0, 3, rRange(0.014, 0.020) * scale, 0.0, rng(), 0.84);
          } else {
            const bk = mix(0.11, 0.23, nTex);
            pushPt(cx + ox, py, cz + oz, nx, ny, nz, bk * 1.08, bk * 0.90, bk * 0.66,
              0, 2, rRange(0.015, 0.022) * scale, 0.0, rng(), 0.22);
          }
        }
      }
    }
  };

  // Dark damp woodland humus twigs & fallen leaf litter anchoring the rosette bases
  const emitWoodlandHumusLitter = (cx: number, cz: number, rad: number, twigBudget: number) => {
    const nTwigs = Math.round(twigBudget * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nTwigs; i++) {
      const rf = Math.sqrt((i + rng()) / Math.max(1, nTwigs));
      const a = i * golden + (rng() - 0.5) * 0.7;
      const wx = cx + Math.cos(a) * rad * rf * 1.15;
      const wz = cz + Math.sin(a) * rad * rf * 1.15;
      const dir = rng() * Math.PI * 2;
      const ca = Math.cos(dir), sa = Math.sin(dir);
      const len = rRange(0.12, 0.34);
      const hue = rng();
      const segs = 7;
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        pushPt(wx + ca * (t * len), 0.004 + Math.sin(t * Math.PI) * 0.016, wz + sa * (t * len),
          ca * 0.12, 0.98, sa * 0.12,
          mix(0.11, 0.22, hue), mix(0.065, 0.13, hue), mix(0.028, 0.055, hue),
          0, 7, rRange(0.009, 0.014), 0.0, rng(), 0.18);
      }
    }
  };

  // ===========================================================================
  // 2. SINGLE SCULPTED SHUTTLECOCK FROND (Male Fern vs. Lady Fern Distinct Anatomy!)
  // ===========================================================================
  const emitRosetteFrond = (
    cx: number, cy: number, cz: number,
    az: number, elevDeg: number, frondLen: number,
    isLadyFern: boolean, detailHigh: boolean,
    pSeed: number, sunMix: number
  ) => {
    frondCount++;
    const hue = rng();
    const fwdX = Math.cos(az), fwdZ = Math.sin(az);
    const sideX = -fwdZ, sideZ = fwdX;

    // Elev angle from horizontal: Male Fern stands steeper (vase), Lady Fern arches softer & wider (fountain)!
    const elevRad = (elevDeg * Math.PI) / 180.0;
    const cosE = Math.cos(elevRad), sinE = Math.sin(elevRad);

    // Parametric arching frond spine: rises at elevDeg, arches smoothly outward & gracefully droops at apex!
    const archDroop = frondLen * (isLadyFern ? rRange(0.32, 0.48) : rRange(0.18, 0.30));
    const sideTwist = (rng() - 0.5) * frondLen * 0.10;
    const evalSpine = (u: number): [number, number, number] => {
      const s = u * frondLen;
      const horiz = s * cosE + Math.pow(u, 1.85) * (archDroop * 0.45);
      const vert = s * sinE - Math.pow(u, 2.05) * archDroop;
      const twist = Math.sin(u * Math.PI) * sideTwist;
      return [
        cx + fwdX * horiz + sideX * twist,
        Math.max(0.012, cy + vert),
        cz + fwdZ * horiz + sideZ * twist,
      ];
    };

    // 1. Unbroken 26-Segment Stipe + Central Rachis (Male Fern = shaggy golden-brown scales; Lady Fern = slender pale-chartreuse!)
    const spineSegs = 26;
    for (let k = 0; k < spineSegs; k++) {
      const u = k / (spineSegs - 1);
      const [rx, ry, rz] = evalSpine(u);
      const sh = mix(0.35, 1.12, Math.pow(u, 0.65)) * sunMix;
      const flex = clamp(Math.pow(u, 1.32) * (isLadyFern ? 0.88 : 0.68), 0.05, 0.94);

      let r: number, g: number, b: number;
      if (!isLadyFern && u < 0.48) {
        // Signature Male Fern shaggy golden-rust ramenta scales along stipe & lower rachis (9432, 9433.jpg!)
        const isScale = (k % 2 === 0);
        r = (isScale ? 0.54 : 0.24) * sh;
        g = (isScale ? 0.32 : 0.36) * sh;
        b = (isScale ? 0.09 : 0.07) * sh;
      } else if (isLadyFern) {
        // Slender luminous pale yellow-green / pinkish-straw Lady Fern rachis (9429.jpg!)
        r = mix(0.24, 0.28, u) * sh;
        g = mix(0.38, 0.54, u) * sh;
        b = mix(0.10, 0.11, u) * sh;
      } else {
        r = 0.14 * sh; g = 0.36 * sh; b = 0.055 * sh;
      }

      const stipeW = isLadyFern ? mix(0.0105, 0.0048, u) : mix(0.0155, 0.0058, u);
      pushPt(rx, ry, rz, fwdX * 0.18, 0.96, fwdZ * 0.18, r, g, b,
        1, 7, stipeW, flex, pSeed, isLadyFern ? 0.75 : 0.25);
    }

    // 2. Opposite-to-Subopposite Tapering Pinnae along u = 0.14 .. 0.98
    //    BOTH Male Fern & Lady Fern have classic lanceolate-elliptic silhouette tapering cleanly at BOTH base & tip!
    const nPairs = detailHigh ? (isLadyFern ? 17 : 15) : (isLadyFern ? 14 : 13);
    const maxHalfW = frondLen * (isLadyFern ? rRange(0.21, 0.26) : rRange(0.17, 0.21));
    const frondKind = isLadyFern ? 3 : 2;

    for (let p = 0; p < nPairs; p++) {
      const pf = p / (nPairs - 1); // 0 = short lowest basal pinna, 0.38 = widest belly, 1 = fine pointed apex
      const uSpine = mix(0.14, 0.97, pf);
      const [rx, ry, rz] = evalSpine(uSpine);
      const [rxNext, ryNext, rzNext] = evalSpine(Math.min(1.0, uSpine + 0.03));
      const [tx, ty, tz] = normalize3(rxNext - rx, ryNext - ry, rzNext - rz);
      // Local up vector perpendicular to frond spine
      const [upX, upY, upZ] = normalize3(-tx * ty, tx * tx + tz * tz, -tz * ty);
      const [latX, latY, latZ] = normalize3(ty * upZ - tz * upY, tz * upX - tx * upZ, tx * upY - ty * upX);

      // Authentic lanceolate double-taper envelope (short basal pinnae -> widest lower-middle -> sharp tip! 9429, 9432, 9433.jpg!)
      const env = Math.sin(Math.pow(pf, 0.72) * Math.PI);
      const pinnaLen = maxHalfW * Math.max(0.14, env) * rRange(0.94, 1.06);
      const pinnaFlexBase = clamp(Math.pow(uSpine, 1.32) * (isLadyFern ? 0.88 : 0.68), 0.08, 0.94);

      for (const side of [-1, 1]) {
        // Slight sub-opposite offset on Lady Fern, crisp forward sweep toward frond apex
        const fwdBias = isLadyFern ? mix(0.18, 0.56, pf) : mix(0.12, 0.44, pf);
        const cupLift = isLadyFern ? 0.14 : 0.20; // Subtle shallow V-cupping along frond blade!
        const [pDirX, pDirY, pDirZ] = normalize3(
          latX * side + tx * fwdBias + upX * cupLift,
          latY * side + ty * fwdBias + upY * cupLift,
          latZ * side + tz * fwdBias + upZ * cupLift
        );

        // Secondary pinna midrib (costa) for crisp feathered bone structure
        const nCostae = Math.max(3, Math.round(mix(detailHigh ? 8 : 6, 3, Math.abs(pf - 0.38) * 1.4)));
        for (let c = 1; c < nCostae; c++) {
          const cf = c / nCostae;
          const d = cf * pinnaLen;
          const droop = cf * cf * pinnaLen * (isLadyFern ? 0.18 : 0.10);
          pushPt(rx + pDirX * d, Math.max(0.010, ry + pDirY * d - droop), rz + pDirZ * d,
            upX, Math.max(0.45, upY), upZ,
            (isLadyFern ? 0.22 : 0.12) * sunMix, (isLadyFern ? 0.48 : 0.34) * sunMix, 0.06 * sunMix,
            1, 7, mix(0.0068, 0.0042, cf), clamp(pinnaFlexBase + cf * 0.08, 0.10, 0.96), pSeed, isLadyFern ? 0.75 : 0.25);
        }

        // Dense Interlocking 2-Row Feathered Pinnule Lobes (ZERO macro polka-dot beads! 9429, 9432, 9433.jpg!)
        const nPinnules = Math.max(3, Math.round(mix(detailHigh ? 11 : 8, 3, Math.abs(pf - 0.38) * 1.3)));
        for (let l = 0; l < nPinnules; l++) {
          const lf = (l + 0.35) / nPinnules;
          const d = lf * pinnaLen;
          const droop = lf * lf * pinnaLen * (isLadyFern ? 0.18 : 0.10);
          const lx0 = rx + pDirX * d;
          const ly0 = Math.max(0.010, ry + pDirY * d - droop);
          const lz0 = rz + pDirZ * d;

          const lobeEnv = Math.sin(Math.pow(lf, 0.62) * Math.PI * 0.92 + 0.14);
          // Male Fern: robust compact solid comb-like lobes; Lady Fern: longer delicate feathery toothed lobes!
          const lobeLen = pinnaLen * (isLadyFern ? 0.24 : 0.18) * lobeEnv;
          const lFlex = clamp(pinnaFlexBase + lf * 0.10, 0.10, 0.98);

          for (const lSide of [-1, 1]) {
            const [ux, uy, uz] = normalize3(
              tx * lSide * 0.85 + pDirX * 0.48,
              ty * lSide * 0.85 + pDirY * 0.48,
              tz * lSide * 0.85 + pDirZ * 0.48
            );
            const ptsAlong = (detailHigh && env > 0.55) ? 3 : 2;
            for (let m = 0; m < ptsAlong; m++) {
              const mf = (m + 0.28) / ptsAlong;
              const jx = (rng() - 0.5) * 0.0045;
              const jz = (rng() - 0.5) * 0.0045;
              const px = lx0 + ux * (mf * lobeLen) + jx;
              const py = Math.max(0.010, ly0 + uy * (mf * lobeLen) + 0.003 * (1.0 - mf));
              const pz = lz0 + uz * (mf * lobeLen) + jz;

              const [nx, ny, nz] = normalize3(upX * 0.72 + pDirX * 0.22 + ux * 0.18, Math.max(0.55, upY * 0.86), upZ * 0.72 + pDirZ * 0.22 + uz * 0.18);

              // Deep shaded shuttlecock crown AO (0.34 at heart -> 1.18 at sunlit arching tips! Exact 9426, 9433.jpg!)
              const crownAO = mix(0.36, 1.16, Math.pow(uSpine, 0.58)) * mix(0.84, 1.10, lf * 0.6 + mf * 0.4) * sunMix;
              let r: number, g: number, b: number;
              if (isLadyFern) {
                // Luminous translucent apple-emerald / fresh chartreuse Lady Fern (9427, 9429, 9435.jpg!)
                r = mix(0.065, 0.24, uSpine * 0.65 + lf * 0.35) * (0.86 + hue * 0.22) * crownAO;
                g = mix(0.30, 0.58, uSpine * 0.60 + lf * 0.40) * (0.88 + hue * 0.20) * crownAO;
                b = mix(0.024, 0.068, uSpine) * crownAO;
              } else {
                // Rich deeper satin forest-emerald Male Fern (9432, 9433.jpg!)
                r = mix(0.022, 0.115, uSpine * 0.65 + lf * 0.35) * (0.86 + hue * 0.22) * crownAO;
                g = mix(0.22, 0.44, uSpine * 0.60 + lf * 0.40) * (0.88 + hue * 0.20) * crownAO;
                b = mix(0.020, 0.056, uSpine) * crownAO;
              }

              const ptRad = (isLadyFern ? mix(0.0145, 0.0095, pf * 0.5 + mf * 0.4) : mix(0.0170, 0.0112, pf * 0.5 + mf * 0.4));
              const edgeVar = clamp(mf * 0.55 + lf * 0.30 + pf * 0.15, 0.0, 1.0);
              pushPt(px, py, pz, nx, ny, nz, r, g, b,
                frondKind, (m === ptsAlong - 1 ? 14 : 3), ptRad, lFlex, pSeed, edgeVar);
            }
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. COMPLETE SHUTTLECOCK / FOUNTAIN ROSETTE + SPRING CROWN FIDDLEHEADS
  // ===========================================================================
  const emitFernRosette = (
    cx: number, cy: number, cz: number,
    isLadyFern: boolean, scale: number,
    arcCenterAz: number, arcSpanRad: number,
    frondTarget: number, detailHigh: boolean, sunMix: number
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;

    // 1. Shaggy Dark-Chestnut & Golden-Brown Basal Rhizome Crown Nest (holds shuttlecock center!)
    const crownPts = Math.round((isLadyFern ? 32 : 48) * Math.sqrt(dens));
    for (let k = 0; k < crownPts; k++) {
      const a = k * golden;
      const r = Math.sqrt((k + 0.5) / Math.max(1, crownPts)) * (isLadyFern ? 0.075 : 0.095) * scale;
      const isGoldScale = (!isLadyFern && k % 2 === 0);
      pushPt(cx + Math.cos(a) * r, cy + 0.018 + (1.0 - r / (0.10 * scale)) * 0.032, cz + Math.sin(a) * r,
        Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3,
        isGoldScale ? 0.46 : 0.16, isGoldScale ? 0.26 : 0.10, isGoldScale ? 0.07 : 0.04,
        1, 3, 0.016 * scale, 0.04, pSeed, isLadyFern ? 0.72 : 0.22);
    }

    // 2. Ring of Coiled Spring Shuttlecock Fiddleheads (croziers) tucked inside the central vase!
    const nCroziers = Math.max(4, Math.round((isLadyFern ? 7 : 8) * Math.sqrt(dens)));
    for (let c = 0; c < nCroziers; c++) {
      const ca = arcCenterAz - arcSpanRad * 0.45 + (c / Math.max(1, nCroziers - 1)) * (arcSpanRad * 0.90) + rRange(-0.14, 0.14);
      const cpx = Math.cos(ca), cpz = Math.sin(ca);
      const cH = rRange(0.14, 0.28) * scale;
      const coilRad = rRange(0.026, 0.038) * scale;
      for (let m = 0; m < 18; m++) {
        const mt = m / 17;
        let px: number, py: number, pz: number;
        if (mt < 0.45) {
          const u = mt / 0.45;
          px = cx + cpx * (0.035 * scale + u * 0.045 * scale);
          py = cy + 0.015 + u * cH;
          pz = cz + cpz * (0.035 * scale + u * 0.045 * scale);
        } else {
          const u = (mt - 0.45) / 0.55;
          const theta = u * Math.PI * 2.2;
          const cr = coilRad * (1.0 - u * 0.62);
          const x0 = cx + cpx * (0.08 * scale - coilRad * 0.35);
          const y0 = cy + 0.015 + cH;
          const z0 = cz + cpz * (0.08 * scale - coilRad * 0.35);
          px = x0 + cpx * (Math.cos(theta) * cr);
          py = y0 + Math.sin(theta) * cr;
          pz = z0 + cpz * (Math.cos(theta) * cr);
        }
        const isShaggy = (!isLadyFern && m % 2 === 0);
        pushPt(px, py, pz, cpx * 0.35, 0.90, cpz * 0.35,
          isShaggy ? 0.56 : 0.22, isShaggy ? 0.32 : 0.48, isShaggy ? 0.08 : 0.08,
          4, 3, mix(0.013, 0.009, mt) * scale, 0.35, pSeed, isLadyFern ? 0.80 : 0.25);
      }
    }

    // 3. Layered Shuttlecock / Fountain Tiers:
    //    - Inner steep upright crown fronds (35%)
    //    - Mid gracefully arching vase/fountain fronds (40%)
    //    - Outer cascading lower fringe fronds draping over roots & rocks (25%)
    const nFronds = Math.max(7, Math.round(frondTarget * Math.sqrt(dens)));
    for (let f = 0; f < nFronds; f++) {
      const frac = f / Math.max(1, nFronds - 1);
      // Distribute azimuth cleanly across full 360° circle OR asymmetrical fan hugging a tree trunk/rock!
      const az = (arcSpanRad >= Math.PI * 1.95)
        ? (f * golden + rRange(-0.18, 0.18))
        : (arcCenterAz - arcSpanRad * 0.5 + frac * arcSpanRad + rRange(-0.16, 0.16));

      const tierMod = f % 3;
      let elevDeg: number;
      let len: number;
      if (tierMod === 0) {
        // Steep inner shuttlecock spire fronds
        elevDeg = isLadyFern ? rRange(48, 66) : rRange(56, 74);
        len = (isLadyFern ? rRange(0.56, 0.84) : rRange(0.68, 1.02)) * scale;
      } else if (tierMod === 1) {
        // Mid wide arching main display fronds
        elevDeg = isLadyFern ? rRange(30, 48) : rRange(38, 56);
        len = (isLadyFern ? rRange(0.52, 0.82) : rRange(0.60, 0.92)) * scale;
      } else {
        // Outer cascading fronds gracefully draping over roots & boulders
        elevDeg = isLadyFern ? rRange(14, 30) : rRange(22, 38);
        len = (isLadyFern ? rRange(0.42, 0.68) : rRange(0.46, 0.72)) * scale;
      }

      emitRosetteFrond(cx, cy, cz, az, elevDeg, len, isLadyFern, detailHigh, pSeed, sunMix);
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT SHADED MICRO-HABITAT FORMS!
  // ===========================================================================
  const buildRootHollowPatch = (cx: number, cz: number) => {
    // Feathered Lady & Male Fern rosettes tucked snugly into gnarled mossy tree buttress roots (9428, 9430, 9435.jpg!)
    emitWoodlandHumusLitter(cx, cz, 1.68, 520);
    emitMossyTreeRoots(cx - 0.58, cz - 0.55, 0.62, 1.15);
    emitMossyDampBoulder(cx + 0.62, -0.01, cz - 0.42, 0.28, 0.15, 0.24, 0.4, 700);

    // Hero Lady Fern fountain nestled right inside the root fork (fanning gracefully outward!)
    emitFernRosette(cx - 0.12, 0.02, cz - 0.06, true,  1.12, 0.70, Math.PI * 1.45, 22, true,  1.0);
    // Companion architectural Male Fern shuttlecock tucked against the right flank of the trunk
    emitFernRosette(cx + 0.34, 0.01, cz - 0.32, false, 1.04, 0.95, Math.PI * 1.55, 18, true,  0.94);
    // Cascading bright Lady Fern tucked between the foreground surface roots
    emitFernRosette(cx - 0.38, 0.01, cz + 0.46, true,  0.88, 1.35, Math.PI * 1.65, 16, false, 0.96);
    emitFernRosette(cx + 0.44, 0.01, cz + 0.42, true,  0.82, 0.55, Math.PI * 2.0,  14, false, 0.92);
  };

  const buildMaleFernCrownPatch = (cx: number, cz: number) => {
    // Sculptural deep-emerald Male Fern (Dryopteris filix-mas) shuttlecock vases (exact 9432, 9433.jpg!)
    emitWoodlandHumusLitter(cx, cz, 1.60, 480);
    emitMossyDampBoulder(cx - 0.68, -0.01, cz - 0.48, 0.30, 0.14, 0.22, -0.35, 650);

    // Center hero tall sculptural Male Fern shuttlecock vase
    emitFernRosette(cx,        0.02, cz,        false, 1.16, 0.0, Math.PI * 2.0, 22, true,  1.0);
    // Flanking mature Male Fern vases forming a rich shaded woodland fern drift
    emitFernRosette(cx - 0.62, 0.01, cz + 0.34, false, 0.92, 0.0, Math.PI * 2.0, 17, false, 0.94);
    emitFernRosette(cx + 0.60, 0.01, cz - 0.24, false, 0.96, 0.0, Math.PI * 2.0, 17, false, 0.96);
    emitFernRosette(cx + 0.22, 0.01, cz + 0.62, false, 0.80, 0.0, Math.PI * 2.0, 14, false, 0.92);
  };

  const buildLadyFernFountainPatch = (cx: number, cz: number) => {
    // Wide lush luminous apple-emerald Lady Fern (Athyrium filix-femina) feathered fountain rosettes (exact 9426, 9427, 9429.jpg!)
    emitWoodlandHumusLitter(cx, cz, 1.64, 480);

    // Center massive lush feathered Lady Fern fountain rosette
    emitFernRosette(cx,        0.02, cz,        true,  1.18, 0.0, Math.PI * 2.0, 26, true,  1.0);
    // Flanking cascading Lady Fern clusters creating a continuous airy woodland skirt
    emitFernRosette(cx - 0.66, 0.01, cz - 0.22, true,  0.90, 0.0, Math.PI * 2.0, 16, false, 0.95);
    emitFernRosette(cx + 0.64, 0.01, cz + 0.26, true,  0.92, 0.0, Math.PI * 2.0, 16, false, 0.96);
    emitFernRosette(cx - 0.14, 0.01, cz + 0.68, true,  0.80, 0.0, Math.PI * 2.0, 14, false, 0.92);
  };

  const buildDampRockRillPatch = (cx: number, cz: number) => {
    // Shaded fern rosettes tucked into moss-cushioned damp boulders beside a drainage rill (exact 9431, 9434.jpg!)
    emitWoodlandHumusLitter(cx, cz, 1.66, 440);
    // Clustered mossy wet stream-side boulders framing the rosettes
    emitMossyDampBoulder(cx - 0.46, -0.01, cz - 0.36, 0.56, 0.34, 0.44,  0.42, 2200);
    emitMossyDampBoulder(cx + 0.42, -0.01, cz - 0.46, 0.42, 0.24, 0.34, -0.55, 1400);
    emitMossyDampBoulder(cx + 0.58, -0.01, cz + 0.24, 0.32, 0.16, 0.28,  0.80,  950);
    emitMossyDampBoulder(cx - 0.56, -0.01, cz + 0.44, 0.26, 0.12, 0.22, -0.25,  700);

    // Graceful Lady Fern cascading directly out of the damp rock crevice
    emitFernRosette(cx - 0.04, 0.10, cz - 0.08, true,  1.08, 1.15, Math.PI * 1.55, 22, true,  1.0);
    // Bold Male Fern anchored behind the wet rock shoulder
    emitFernRosette(cx + 0.12, 0.05, cz - 0.42, false, 1.00, 0.65, Math.PI * 1.45, 17, false, 0.94);
    // Low luminous Lady Fern tuft perched at the lower mossy rill bank
    emitFernRosette(cx - 0.28, 0.01, cz + 0.48, true,  0.86, 1.55, Math.PI * 1.75, 15, false, 0.96);
  };

  let centerX = 0, centerY = 0.44, centerZ = 0, radius = 1.78;
  let macroTarget: [number, number, number] = [0.12, 0.48, 0.16];

  if (view === 'root') {
    buildRootHollowPatch(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 1.82;
    macroTarget = [0.06, 0.48, 0.14];
  } else if (view === 'male') {
    buildMaleFernCrownPatch(0, 0);
    centerX = 0; centerY = 0.52; centerZ = 0; radius = 1.76;
    macroTarget = [0.10, 0.56, 0.14];
  } else if (view === 'lady') {
    buildLadyFernFountainPatch(0, 0);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.78;
    macroTarget = [0.12, 0.48, 0.16];
  } else if (view === 'rock') {
    buildDampRockRillPatch(0, 0);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.80;
    macroTarget = [0.04, 0.48, 0.14];
  } else {
    buildRootHollowPatch(      -2.20,  1.88);
    buildMaleFernCrownPatch(    2.20,  1.88);
    buildLadyFernFountainPatch(-2.20, -1.88);
    buildDampRockRillPatch(     2.20, -1.88);
    centerX = 0; centerY = 0.46; centerZ = 0; radius = 4.05;
    macroTarget = [-2.04, 0.48, 2.02];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / LADY_MALE_FERN_STRIDE,
    frondCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Shaded Woodland Sky, Damp Mossy Floor & Pure 3D ASCII Lady & Male Ferns!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.08, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.52);
  float n2 = noise2(vWorldPos.xz * 2.8);
  float grit = noise2(vWorldPos.xz * 22.0);

  // Shaded damp woodland humus, dark wet drainage-rill silt & emerald moss patches (makes feathered fronds pop!)
  vec3 dampMoss  = mix(vec3(0.028, 0.125, 0.022), vec3(0.085, 0.215, 0.032), n1 * 0.6 + grit * 0.4);
  vec3 darkHumus = mix(vec3(0.042, 0.030, 0.016), vec3(0.095, 0.068, 0.034), n2 * 0.55 + grit * 0.45);
  vec3 col = mix(dampMoss, darkHumus, smoothstep(0.30, 0.76, n2) * 0.62);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.14, 0.095, 0.035), vec3(0.24, 0.15, 0.048), n2), aut * 0.60);
  col = mix(col, vec3(0.09, 0.085, 0.052), win * 0.52);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(15.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Lady Fern & Male Fern Shader (Dual-Species Phenology + Backlit Translucent Lace!) ---
const PURE_LADY_MALE_VS = `#version 300 es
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

  // --- 1. DUAL-SPECIES WOODLAND FERN PHENOLOGY ---
  //   * Lady Fern (kind=3): Deciduous -> unfurls luminous spring apple-green, turns golden-amber in Autumn, collapses into warm straw in Winter!
  //   * Male Fern (kind=2): Semi-evergreen -> stays bold deep forest-emerald through Autumn with subtle bronze margins, lowers gently in Winter!
  float autPhase = smoothstep(0.60 - pSeed * 0.08, 0.78 - pSeed * 0.04, uSeason);
  float win      = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 3.5) {
    // kind=4: Spring coiled shuttlecock crown fiddleheads (peak Spring 0.04..0.34, unfurl cleanly into fronds!)
    float emerge = smoothstep(0.03 + pSeed * 0.04, 0.12 + pSeed * 0.04, uSeason);
    float unfurl = 1.0 - smoothstep(0.24 + pSeed * 0.06, 0.36 + pSeed * 0.05, uSeason);
    sizeScale = emerge * unfurl;
    pos.y *= mix(0.42, 1.0, emerge);
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }

    float isLady = (kind > 2.5 || (kind < 1.5 && variant > 0.5)) ? 1.0 : 0.0;
    float springUnfurl = mix(isLady > 0.5 ? 0.32 : 0.58, 1.0, smoothstep(0.10 + pSeed * 0.05, 0.30 + pSeed * 0.05, uSeason));
    float winterCollapse = 1.0 - win * (isLady > 0.5 ? 0.54 : 0.24);
    pos.y *= springUnfurl * winterCollapse;

    if (kind > 2.5) {
      // Lady Fern: luminous golden-straw & warm parchment Autumn -> russet thatch in Winter
      float edgeGold = clamp(autPhase * (0.78 + 0.42 * variant), 0.0, 1.0);
      vec3 ladyGold = mix(vec3(0.76, 0.56, 0.12), vec3(0.56, 0.34, 0.08), variant * 0.65 + pSeed * 0.35);
      albedo = mix(albedo, ladyGold, edgeGold * 0.92);
      albedo = mix(albedo, vec3(0.32, 0.20, 0.07), win * 0.88);
    } else if (kind > 1.5) {
      // Male Fern: semi-evergreen deep olive-emerald with subtle bronze-amber autumn margin tips!
      vec3 maleBronze = mix(vec3(0.08, 0.28, 0.04), vec3(0.42, 0.26, 0.06), smoothstep(0.55, 1.0, variant));
      albedo = mix(albedo, maleBronze, autPhase * 0.62);
      albedo = mix(albedo, vec3(0.06, 0.18, 0.035), win * 0.55);
    } else if (isLady > 0.5) {
      albedo = mix(albedo, vec3(0.46, 0.32, 0.10), autPhase * 0.80);
    }
  }

  // --- 2. GRACEFUL FEATHERED WOODLAND BREEZE ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.60 + pos.z * 0.85;
    float wave = sin(waveCoord - uTime * (1.65 + uWind * 3.0)) * 0.68
               + sin(waveCoord * 1.9 - uTime * (2.8 + uWind * 4.0) + pos.z * 1.4) * 0.32;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * wave);
    float bend = (0.012 + uWind * 0.14) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.18, bend * bend * 0.62);
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.70 : 0.82), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.85);

  // --- 3. TRANSLUCENT BACKLIT SHADE-FERN LACE & WET ROCK/ROOT MICRO-SHADING ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isFrond = (kind > 1.5 && kind < 3.5) ? 1.0 : 0.0;
  float isLadyFrond = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isWetRock = (kind < 0.5 && variant >= 0.35 && variant < 0.68) ? 1.0 : 0.0;

  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.1);
  float rimGlow   = pow(1.0 - abs(dot(N, V)), 2.0) * max(L.y + 0.25, 0.0);
  float sssBoost  = isLadyFrond * 1.35 + (isFrond - isLadyFrond) * 0.88;
  float sss = sssBoost * (backLight * (0.24 + 0.30 * flex) + rimGlow * 0.14) * max(L.y + 0.26, 0.0);
  // Subtle damp specular gleam on wet shaded rocks & rain-kissed Male Fern pinnae
  float dampSpec = (isWetRock * (0.18 + uWet * 0.28) + (isFrond - isLadyFrond) * (0.08 + uWet * 0.14)) * pow(max(dot(N, H), 0.0), 14.0) * (1.0 - snowCoat);

  vec3 foliHemi = mix(vec3(0.008, 0.022, 0.006), uSkyCol * 0.30 + vec3(0.026, 0.064, 0.016), N.y * 0.5 + 0.5) * 0.36;
  vec3 rockHemi = mix(vec3(0.032, 0.036, 0.030), uSkyCol * 0.34 + vec3(0.04, 0.05, 0.04), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(foliHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.15);
  vec3 sssTint = mix(vec3(0.28, 0.72, 0.08), vec3(0.95, 0.68, 0.12), autPhase * isLadyFrond);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.76, 0.86, 0.78) * dampSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.16);
  float maxPx = (isFrond > 0.5) ? 17.5 : ((kind < 0.5) ? 16.0 : ((kind > 3.5) ? 14.0 : 12.0));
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

const PURE_LADY_MALE_FS = `#version 300 es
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

    if (vKind > 1.5 && vKind < 3.5) {
      // Interlocking feathered pinnule discs (zero macro polka-dot beads!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.12 + vec3(0.010), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 0.5) {
      // Solid tactile mossy roots & wet woodland boulders
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.44) discard;
      outColor = vec4(mix(vColor * 0.76, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Continuous unbroken arching stipes & rachises
      vec2 c = gl_PointCoord - 0.5;
      if (abs(c.x) > 0.16 && ink < 0.34) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.30, 0.74, ink)), 1.0);
    } else {
      // Coiled Spring crown fiddleheads
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.14 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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

export class LadyMaleFernLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: LadyMaleFernLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private fernProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private fernVao: WebGLVertexArrayObject;
  private fernVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedLadyMaleFernCloud;

  private orbitYaw = 0.56;
  private orbitPitch = 0.34;
  private orbitDist = 3.1;
  private orbitTarget: [number, number, number] = [0, 0.46, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: LadyMaleFernLabState = {
    seed: 20261219,
    view: 'root',
    seasonPhase: 0.42, // Shaded Woodland Emerald Summer (switch to 0.16 for Spring Croziers or 0.74 for Golden Lady + Evergreen Male!)
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    frondCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: LadyMaleFernLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Lady & Male Fern Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.fernProg = compileProgram(gl, PURE_LADY_MALE_VS, PURE_LADY_MALE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.fernVao = mkVao();
    this.fernVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateLadyMaleFern(this.state.seed, this.state.view);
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
    const rng = createRng(99961);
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
    const strideBytes = LADY_MALE_FERN_STRIDE * 4;
    gl.bindVertexArray(this.fernVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fernVbo);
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
    this.state.frondCount = this.cloud.frondCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: LadyMaleFernView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateLadyMaleFern(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: LadyMaleFernView): void {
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

  public setWeather(w: LadyMaleFernWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: LadyMaleFernTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: LadyMaleFernAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: LadyMaleFernCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.56;
      this.orbitPitch = 0.34;
      this.orbitDist = r * 1.66;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.36;
      this.orbitDist = 0.92;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy * 0.78, cz];
      this.orbitYaw = 0.96;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.30;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.38;
      this.orbitDist = r * 1.78;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.42, 16.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.42, 16.0);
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
    let sunCol: [number, number, number] = [1.58, 1.52, 1.34];
    let skyCol: [number, number, number] = [0.42, 0.68, 1.04];
    let zenithCol: [number, number, number] = [0.14, 0.42, 0.88];
    let horizonCol: [number, number, number] = [0.64, 0.80, 0.94];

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
      Math.max(0.14, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.05, 140.0);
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

    // 2. Damp Woodland Humus Ground Disc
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

    // 3. 100% Pure 3D ASCII Lady Fern & Male Fern Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.fernProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.fernProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.fernProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.fernProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.fernProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.fernVao);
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
