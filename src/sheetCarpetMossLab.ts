// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 2. Sheet / Carpet Moss
// Sheet / Carpet Moss (Hypnum cupressiforme / Thuidium tamariscinum / Hylocomium — thick emerald woven blankets
// wrapping fallen logs, boulder tops, gnarled root bridges & damp stream cut-banks)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on weathered logs, wet boulders, stream cobbles, earthen cut-banks, moss mats,
//     woven feathery shoots, hanging moss curtains, bracket fungi & fallen leaves:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), dual-layer woven carpet construction (solid deep-emerald clinging mat
//     underlay topped by thousands of overlapping prostrate feathery pleurocarpous micro-fronds &
//     shaggy overhanging gravity-draped fringe curtains!), luminous backlit lime-emerald crest sheen,
//     weathered furrowed damp timber, organically faceted stream boulders, tiny golden-tan log bracket
//     fungi, curled fallen woodland leaves & true evergreen bryophyte phenology!
//   - Botanical Anatomy (matching reference photos 9472-9480.jpg):
//       * Woven Prostrate Carpet Mat (Hypnum / Thuidium — 9475.jpg): Unlike radial pin-cushion domes,
//         sheet moss forms thick (2.5–6 cm), billowy, undulating blankets of intricately intertwined,
//         tangentially sweeping feathery shoots that drape over convex contours and hang in shaggy
//         emerald fringes below log flanks, boulder lips & cut-bank overhangs (9472, 9474, 9477, 9479.jpg).
//       * Dramatic Emerald-to-Lime Relief (9473, 9477, 9479.jpg): Deep shaded forest-emerald in valleys,
//         undersides, and hanging curtains contrasting against luminous chartreuse-emerald ridges where
//         dappled forest light hits the woven mat.
//       * Authentic Damp Substrates (9472, 9476, 9478, 9480.jpg): Exposed dark furrowed damp log bark
//         along shaded undersides & split bark fissures, tiny yellow-tan shelf bracket fungi peeking
//         out of mossy log edges, organically faceted dark wet river boulders & cobbles, and moist
//         dark earthen cut-bank pockets.
//   - 4 Distinct Sheet / Carpet Moss Forms (+ Cleanly Spaced All 4 Blankets Showcase):
//       1. Fallen Log (Default): Curved mossy woodland nurse log wrapped in a thick emerald blanket with shaggy underside fringe, exposed damp bark & tiny shelf bracket fungi (9472, 9474, 9480.jpg).
//       2. Boulder Top: Broad organically faceted dark stream boulder & flanking river cobbles capped in a plush bright-emerald moss blanket spilling over the lip in shaggy curtains (9476, 9477.jpg).
//       3. Stream Cut-Bank: Steep tiered damp woodland stream cut-bank blanketed in thick cascading billowy emerald-lime carpet moss with dark shaded clefts & overhanging lips (9473, 9479.jpg).
//       4. Root Bridge: Gnarled arched mossy root-and-log bridge over wet stream cobbles, thickly swathed in woven dark-to-bright emerald sheet moss with weathered timber streaks (9474, 9478.jpg).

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

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = damp weathered log bark (variant < 0.35), wet faceted stream boulders/cobbles
//                              (0.35..0.72), dark moist earthen cut-bank soil (>= 0.72)
//                          1 = solid deep forest-emerald clinging moss mat underlay (prevents see-through gaps!)
//                          2 = woven prostrate feathery carpet shoots & shaggy hanging overhang curtains
//                              (variant: 0=shaded crease/underside -> 1=sunlit luminous lime-emerald weave tip!)
//                          3 = tiny golden-tan log bracket fungi (variant < 0.45), curled russet fallen leaves
//                              resting on the moss mat (0.45..0.75) & tiny Spring coppery spore capsules (>= 0.75)
//                          4 = glistening stream-spray micro-droplets resting on mossy lips & ridges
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
  const rng = createRng(seed ^ 0x59e7c31b);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let blanketCount = 0;

  // Plush woven carpet solo (~72k-98k pts), silky 60 FPS in All 4 Blankets (~95k pts)
  const dens = view === 'all' ? 0.27 : 1.0;
  const sqrtDens = Math.sqrt(dens);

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
  // SHARED HELPER: WOVEN FEATHERY PLEUROCARPOUS CARPET SHOOT + HANGING CURTAIN TENDRIL
  //    (Captures the prostrate woven mat in 9475.jpg & hanging fringe curtains in 9472, 9474, 9477.jpg!)
  // ===========================================================================
  const emitWovenMossCluster = (
    px: number, py: number, pz: number,
    nx: number, ny: number, nz: number,
    thickness: number, billow: number,
    limeWarmth: number, pSeed: number,
    isCurtainEdge: boolean
  ) => {
    // 1. Clinging deep forest-emerald woven mat underlay point
    const matSh = mix(0.24, 0.78, clamp(ny * 0.75 + 0.25, 0, 1)) * mix(0.80, 1.15, billow);
    pushPt(
      px + nx * (thickness * 0.38),
      Math.max(0.004, py + ny * (thickness * 0.38)),
      pz + nz * (thickness * 0.38),
      nx, Math.max(0.10, ny), nz,
      0.015 * matSh, 0.165 * matSh, 0.010 * matSh,
      1, 0, rRange(0.015, 0.022), 0.0, pSeed, 0.12
    );

    // 2. Tangential downhill/sweeping direction for prostrate feathery pleurocarpous shoots (9475.jpg!)
    //    Project gravity (0, -1, 0) onto the surface tangent plane so woven fronds naturally comb downward over slopes!
    let tx = -nx * (-ny);
    let ty = -1.0 - ny * (-ny);
    let tz = -nz * (-ny);
    if (Math.hypot(tx, ty, tz) < 0.12) {
      const randA = rng() * Math.PI * 2;
      tx = Math.cos(randA); ty = 0.0; tz = Math.sin(randA);
    }
    const [downX, downY, downZ] = normalize3(tx, ty, tz);
    const [sideX, sideY, sideZ] = normalize3(ny * downZ - nz * downY, nz * downX - nx * downZ, nx * downY - ny * downX);

    // Subtle organic weave swirl so adjacent shoots criss-cross like real Hypnum / Thuidium (9475.jpg!)
    const swirl = (rng() - 0.5) * 1.45;
    const cs = Math.cos(swirl), ss = Math.sin(swirl);
    const [shX, shY, shZ] = normalize3(
      (downX * cs + sideX * ss) * 0.78 + nx * 0.62,
      (downY * cs + sideY * ss) * 0.78 + ny * 0.62 + 0.16,
      (downZ * cs + sideZ * ss) * 0.78 + nz * 0.62
    );

    const sLen = rRange(0.024, 0.044);
    const hue = rng();
    const sunElev = smoothstepJS(-0.10, 0.92, ny);
    const ridgeAO = mix(0.32, 1.24, Math.pow(sunElev, 0.62)) * mix(0.76, 1.20, billow);

    const bx = px + nx * (thickness * 0.68);
    const by = Math.max(0.005, py + ny * (thickness * 0.68));
    const bz = pz + nz * (thickness * 0.68);

    // 3-point curved feathery carpet shoot (shaded woven root -> rich emerald body -> bright lime feathery tip)
    for (let k = 0; k < 3; k++) {
      const kt = k / 2.0;
      const archLift = Math.sin(kt * Math.PI) * 0.008;
      const wx = bx + shX * (kt * sLen) + nx * archLift;
      const wy = Math.max(0.005, by + shY * (kt * sLen) + ny * archLift);
      const wz = bz + shZ * (kt * sLen) + nz * archLift;

      const shootAO = mix(0.34, 1.18, Math.pow(kt, 0.72)) * ridgeAO;
      const tipGlow = kt * kt;
      const r = mix(0.016, mix(0.18, 0.36, limeWarmth), tipGlow * 0.72 + sunElev * 0.28) * (0.86 + hue * 0.24) * shootAO;
      const g = mix(0.18,  mix(0.56, 0.68, limeWarmth), kt * 0.66 + sunElev * 0.34) * (0.88 + hue * 0.20) * shootAO;
      const b = mix(0.010, 0.052, tipGlow * 0.60) * shootAO;

      const ptRad = mix(0.0105, 0.0066, kt);
      const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
      pushPt(wx, wy, wz,
        nx * 0.55 + shX * 0.45, Math.max(0.15, ny * 0.55 + shY * 0.45), nz * 0.55 + shZ * 0.45,
        r, g, b, 2, gId, ptRad, kt * 0.14, pSeed, clamp(kt * 0.65 + sunElev * 0.35, 0.0, 1.0));
    }

    // 3. Shaggy Gravity-Draped Hanging Moss Curtain Fringe along overhangs & log/boulder lips (9472, 9474, 9477, 9479.jpg!)
    if (isCurtainEdge && rng() < 0.46) {
      const hangLen = rRange(0.06, 0.16);
      const hangSegs = 6;
      const outPush = rRange(0.008, 0.022);
      for (let h = 0; h < hangSegs; h++) {
        const ht = h / (hangSegs - 1);
        const hx = bx + nx * (outPush * (1.0 - ht * 0.55)) + (rng() - 0.5) * 0.008;
        const hy = Math.max(0.006, by - ht * hangLen);
        const hz = bz + nz * (outPush * (1.0 - ht * 0.55)) + (rng() - 0.5) * 0.008;
        const hAO = mix(0.62, 0.96, 1.0 - ht * 0.45) * mix(0.75, 1.12, billow);
        pushPt(hx, hy, hz, nx * 0.85, 0.22, nz * 0.85,
          mix(0.024, 0.14, ht) * hAO,
          mix(0.24,  0.46, ht) * hAO,
          0.016 * hAO,
          2, h === hangSegs - 1 ? 14 : 3, mix(0.010, 0.0065, ht),
          clamp(0.18 + ht * 0.52, 0.15, 0.72), pSeed, mix(0.25, 0.55, ht));
      }
    }
  };

  // Tiny golden-tan shelf bracket fungus peeking along damp mossy log flank (exact 9472.jpg!)
  const emitBracketFungus = (cx: number, cy: number, cz: number, outX: number, outZ: number, rad: number, pSeed: number) => {
    const [ox, , oz] = normalize3(outX, 0, outZ);
    const sx = -oz, sz = ox;
    const pts = Math.max(12, Math.round(28 * sqrtDens));
    for (let i = 0; i < pts; i++) {
      const u = Math.sqrt(rng());
      const a = (rng() - 0.5) * Math.PI * 0.92;
      const fwd = Math.cos(a) * u * rad;
      const lat = Math.sin(a) * u * rad * 1.18;
      const px = cx + ox * fwd + sx * lat;
      const py = cy + (1.0 - u) * 0.006 + Math.sin(u * Math.PI * 2) * 0.002;
      const pz = cz + oz * fwd + sz * lat;
      // Concentric ochre-tan center -> pale creamy-yellow scalloped rim (9472.jpg!)
      const rim = smoothstepJS(0.65, 1.0, u);
      pushPt(px, py, pz, ox * 0.25, 0.94, oz * 0.25,
        mix(0.42, 0.78, rim), mix(0.28, 0.68, rim), mix(0.06, 0.26, rim),
        3, 3, mix(0.0085, 0.0062, rim), 0.0, pSeed, 0.25);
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
        const py = cy + 0.006 + curl;
        const pz = cz + sa * ((u - 0.5) * len) + sz * lat;
        pushPt(px, py, pz, sx * iv * 0.25, 0.96, sz * iv * 0.25,
          mix(0.32, 0.56, hue), mix(0.15, 0.28, hue), mix(0.04, 0.08, hue),
          3, 3, 0.0095, 0.04, pSeed, 0.58);
      }
    }
  };

  // Tiny Spring coppery-gold moss sporophyte stalks emerging gently from lush sunlit carpet crests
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
  // SUBSTRATE 1: ORGANICALLY FACETED WET STREAM BOULDER + OPTIONAL SHEET MOSS BLANKET (9476, 9477, 9480.jpg!)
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

    // 3 natural rock cleavage planes for irregular river-worn granite/basalt boulder shape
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

    // 1. Dark wet stream boulder rock shell
    const nRock = Math.max(320, Math.round(rockBudget * dens));
    for (let i = 0; i < nRock; i++) {
      const u = (i + rng()) / nRock;
      const phi = Math.acos(clamp(1.0 - u * 1.15, -0.15, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.28;
      const s = evalStone(phi, theta);
      if (s.wy < -0.015) continue;

      const st = mix(0.08, 0.24, s.nFine * 0.55 + s.nMacro * 0.45) * mix(0.58, 1.06, clamp(s.wy / Math.max(0.08, ry), 0, 1));
      const grain = 0.88 + rng() * 0.22;
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
        st * 0.90 * grain, st * 0.96 * grain, st * 0.96 * grain,
        0, 2, rRange(0.018, 0.026), 0.0, pSeed, 0.52);
    }

    // 2. Thick billowy Sheet / Carpet Moss blanket draping over top & shoulders of the boulder! (9476, 9477.jpg!)
    const nMoss = Math.round(mossBudget * dens);
    if (nMoss > 0) {
      for (let i = 0; i < nMoss; i++) {
        const u = (i + rng()) / nMoss;
        const phi = Math.acos(clamp(1.0 - u * 0.92, 0.08, 1.0));
        const theta = i * golden + (rng() - 0.5) * 0.34;
        const s = evalStone(phi, theta);
        if (s.wy < 0.01) continue;

        const billow = fbm3(s.wx * 3.4 + 4.2, s.wy * 3.4, s.wz * 3.4 - 2.9);
        const edgeTest = s.ny + (billow - 0.48) * 0.55;
        if (edgeTest < mossThresholdNy) continue;

        const thickness = mix(0.018, 0.058, smoothstepJS(mossThresholdNy, mossThresholdNy + 0.35, edgeTest)) * (0.78 + 0.45 * billow);
        const isEdge = withCurtains && (edgeTest < mossThresholdNy + 0.18);
        emitWovenMossCluster(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, thickness, billow, limeWarmth, pSeed, isEdge);

        if (i % 95 === 0 && s.ny > 0.72) {
          emitSpringCarpetSpores(s.wx + s.nx * thickness, s.wy + s.ny * thickness, s.wz + s.nz * thickness, pSeed);
        }
        if (i % 140 === 0 && s.ny > 0.65) {
          pushPt(s.wx + s.nx * (thickness + 0.018), s.wy + s.ny * (thickness + 0.018), s.wz + s.nz * (thickness + 0.018),
            s.nx, s.ny, s.nz, 0.72, 0.94, 0.70, 4, 0, rRange(0.005, 0.008), 0.08, pSeed, rng());
        }
      }
      // Scatter 2-3 curled fallen woodland leaves resting naturally atop the emerald boulder blanket (9477.jpg!)
      for (let l = 0; l < 3; l++) {
        const s = evalStone(rRange(0.15, 0.58), rng() * Math.PI * 2);
        emitFallenLeafOnMat(s.wx + s.nx * 0.042, s.wy + s.ny * 0.042, s.wz + s.nz * 0.042, rng() * Math.PI * 2, rRange(0.065, 0.11), pSeed);
      }
    }
  };

  // ===========================================================================
  // SUBSTRATE 2: CURVED WEATHERED FALLEN WOODLAND LOG / ROOT BRIDGE WRAPPED IN SHEET MOSS!
  //    (Exact 9472, 9474, 9478, 9480.jpg!)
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
      const [upX, upY, upZ] = normalize3(ty * latZ - tz * latY, tz * latX - tx * latZ, tx * latY - ty * latX);

      // Furrowed bark ridges + natural wood flutes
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

    // 1. Damp Weathered Furrowed Timber Log Shell (exposed naturally on shaded underside, split bark streaks & cut ends!)
    const nBarkPts = Math.max(800, Math.round(barkBudget * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nBarkPts; i++) {
      const t = (i + rng()) / nBarkPts;
      const ang = i * golden * 1.7 + (rng() - 0.5) * 0.4;
      const s = evalLogSurface(t, ang);
      if (s.wy < -0.015) continue;

      const barkShade = mix(0.08, 0.24, s.nBark) * mix(0.45, 1.05, clamp(s.ny * 0.65 + 0.45, 0, 1));
      pushPt(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz,
        barkShade * 1.18, barkShade * 0.86, barkShade * 0.56,
        0, 1, rRange(0.018, 0.026), 0.0, pSeed, 0.20);
    }

    // Splintered hollow-dark wood ends so log never looks cleanly sawed-off!
    for (const endT of [0.0, 1.0]) {
      const sp = evalSpine(endT);
      const endPts = Math.max(45, Math.round(180 * dens));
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
          sh * 1.15, sh * 0.82, sh * 0.48, 0, 2, 0.016, 0.0, pSeed, 0.22);
      }
    }

    // Optional rising mossy side-stub / root fork (exact 9474, 9480.jpg!)
    if (withStubBranch) {
      const baseSp = evalSpine(0.68);
      const stubLen = 0.64;
      const stubPts = Math.max(300, Math.round(1400 * dens));
      for (let i = 0; i < stubPts; i++) {
        const u = (i + rng()) / stubPts;
        const ang = i * golden * 1.4;
        const r = mix(baseSp.rad * 0.62, baseSp.rad * 0.34, u);
        const sx = baseSp.x + cyaw * (u * 0.14) - syaw * (u * 0.18);
        const sy = baseSp.y + baseSp.rad * 0.45 + u * stubLen;
        const sz = baseSp.z + syaw * (u * 0.14) + cyaw * (u * 0.18);
        const ox = Math.cos(ang) * r, oz = Math.sin(ang) * r;
        const [nx, ny, nz] = normalize3(ox, 0.25, oz);
        const nM = fbm3((sx + ox) * 4.0, sy * 4.0, (sz + oz) * 4.0);
        if (nM > 0.36 && u < 0.88) {
          emitWovenMossCluster(sx + ox, sy, sz + oz, nx, ny, nz, 0.032, nM, limeWarmth, pSeed, false);
        } else {
          const bk = mix(0.09, 0.21, nM);
          pushPt(sx + ox, sy, sz + oz, nx, ny, nz, bk * 1.15, bk * 0.85, bk * 0.54,
            0, 1, 0.018, 0.0, pSeed, 0.20);
        }
      }
    }

    // 2. Thick Lush Sheet / Carpet Moss Blanket wrapping upper 230° of the fallen log + shaggy hanging curtains! (9472, 9474, 9478, 9480.jpg!)
    const nMoss = Math.max(1200, Math.round(mossBudget * dens));
    for (let i = 0; i < nMoss; i++) {
      const t = (i + rng()) / nMoss;
      // Cover upper crest & sweeping flanks (ang around +PI/2 = top of log, down to -0.18 rad on flanks!)
      const ang = rRange(-0.28, Math.PI + 0.28);
      const s = evalLogSurface(t, ang);
      if (s.wy < 0.012) continue;

      const billow = fbm3(s.wx * 3.1 + 1.9, s.wy * 3.1, s.wz * 3.1 + 5.3);
      // Leave a few natural exposed weathered timber streaks on lower flanks (exact 9478, 9480.jpg!)
      const cover = s.ny + (billow - 0.46) * 0.65;
      if (cover < -0.10) continue;

      const thickness = mix(0.022, 0.068, smoothstepJS(-0.08, 0.65, cover)) * (0.76 + 0.48 * billow);
      const isFlankEdge = (cover < 0.26);
      emitWovenMossCluster(s.wx, s.wy, s.wz, s.nx, s.ny, s.nz, thickness, billow, limeWarmth, pSeed, isFlankEdge);

      if (i % 120 === 0 && s.ny > 0.75) {
        emitSpringCarpetSpores(s.wx + s.nx * thickness, s.wy + s.ny * thickness, s.wz + s.nz * thickness, pSeed);
      }
      if (i % 180 === 0 && s.ny > 0.65) {
        pushPt(s.wx + s.nx * (thickness + 0.018), s.wy + s.ny * (thickness + 0.018), s.wz + s.nz * (thickness + 0.018),
          s.nx, s.ny, s.nz, 0.72, 0.94, 0.70, 4, 0, rRange(0.005, 0.008), 0.08, pSeed, rng());
      }
    }

    // 3. Signature Tiny Golden-Tan Shelf Bracket Fungi peeking along the mossy log flank (exact 9472.jpg!)
    if (withFungi) {
      const nFungi = 7;
      for (let f = 0; f < nFungi; f++) {
        const ft = mix(0.18, 0.84, f / (nFungi - 1)) + rRange(-0.04, 0.04);
        const sideAng = (f % 2 === 0 ? 0.10 : Math.PI - 0.10) + rRange(-0.18, 0.18);
        const s = evalLogSurface(ft, sideAng);
        emitBracketFungus(s.wx + s.nx * 0.024, s.wy, s.wz + s.nz * 0.024, s.nx, s.nz, rRange(0.032, 0.056), pSeed);
      }
    }

    // 4. Scattered curled russet fallen leaves resting atop the plush log moss carpet (exact 9472, 9475.jpg!)
    for (let l = 0; l < 5; l++) {
      const lt = mix(0.14, 0.86, l / 4.0) + rRange(-0.06, 0.06);
      const s = evalLogSurface(lt, Math.PI * 0.5 + rRange(-0.45, 0.45));
      emitFallenLeafOnMat(s.wx + s.nx * 0.048, s.wy + s.ny * 0.048, s.wz + s.nz * 0.048, rng() * Math.PI * 2, rRange(0.07, 0.12), pSeed);
    }
  };

  // ===========================================================================
  // SUBSTRATE 3: DAMP STREAM CUT-BANK TERRACE DRAPED IN CASCADING SHEET MOSS (exact 9473, 9479.jpg!)
  // ===========================================================================
  const emitMossDrapedCutBank = (cx: number, cz: number) => {
    blanketCount++;
    const pSeed = rng();
    const width = 2.25;
    const depth = 1.65;
    const maxH = 0.92;

    // Parametric steep stream cut-bank profile: back high mossy shelf -> terraced damp cliff overhang -> wet stream edge!
    const evalBank = (u: number, v: number) => {
      // u in [-1, 1] along stream bank width, v in [0, 1] from back crest (0) to stream foot (1)
      const wx = cx + u * (width * 0.5);
      const wz = cz + (v - 0.46) * depth;
      const nMacro = fbm3(wx * 1.45 + 2.3, v * 2.5, wz * 1.45 - 1.7);
      const nRipple = fbm3(wx * 3.8 - 4.1, v * 4.2, wz * 3.8 + 3.2);
      // Terraced waterfall/rill cut-bank cascade drop with organic protruding ledges
      const drop = smoothstepJS(0.14, 0.88, v);
      const ledgeStep = Math.sin(v * Math.PI * 3.0 + nMacro * 2.4) * 0.085 * (1.0 - v * 0.5);
      const edgeDrop = smoothstepJS(0.75, 1.0, Math.abs(u)) * 0.48;
      const wy = Math.max(0.0, (1.0 - drop) * maxH * (1.0 - edgeDrop) + ledgeStep + (nMacro - 0.5) * 0.24);
      // Finite-difference slope normal
      const eps = 0.04;
      const drop2 = smoothstepJS(0.14, 0.88, clamp(v + eps, 0, 1));
      const wy2 = Math.max(0.0, (1.0 - drop2) * maxH * (1.0 - edgeDrop) + ledgeStep + (nMacro - 0.5) * 0.24);
      const dydz = (wy2 - wy) / (eps * depth);
      const [nx, ny, nz] = normalize3((nRipple - 0.5) * 0.45, 1.0, -dydz);
      return { wx, wy, wz, nx, ny, nz, nMacro, nRipple };
    };

    // 1. Dark moist earthen cut-bank wall & wet rock pockets beneath the moss blanket
    const nSoil = Math.max(900, Math.round(4200 * dens));
    for (let i = 0; i < nSoil; i++) {
      const u = rng() * 2.0 - 1.0;
      const v = rng();
      const b = evalBank(u, v);
      if (b.wy < 0.01) continue;
      const sh = mix(0.05, 0.16, b.nRipple * 0.6 + b.nMacro * 0.4);
      pushPt(b.wx, b.wy, b.wz, b.nx, b.ny, b.nz,
        sh * 1.15, sh * 0.88, sh * 0.62,
        0, 2, rRange(0.020, 0.028), 0.0, pSeed, 0.85);
    }

    // 2. Thick Billowy Cascading Emerald-Lime Carpet Moss Blanketing the Cut-Bank & Overhanging Lips! (9473, 9479.jpg!)
    const nMoss = Math.max(2800, Math.round(12600 * dens));
    for (let i = 0; i < nMoss; i++) {
      const u = rng() * 2.0 - 1.0;
      const v = Math.pow(rng(), 0.92);
      const b = evalBank(u, v);
      if (b.wy < 0.03) continue;

      const billow = fbm3(b.wx * 3.0 + 7.1, b.wy * 3.0, b.wz * 3.0 - 3.3);
      // Leave a natural dark damp soil cleft cutting diagonally down the cut-bank (exact 9473.jpg!)
      const cleftDist = Math.abs((u - 0.12) + (v - 0.45) * 0.55 + (b.nMacro - 0.5) * 0.25);
      if (cleftDist < 0.075 && v > 0.25 && v < 0.82) continue;

      const thickness = mix(0.025, 0.075, billow) * clamp(b.wy / 0.25, 0.35, 1.0);
      const isLip = (b.ny < 0.68 && v > 0.30);
      emitWovenMossCluster(b.wx, b.wy, b.wz, b.nx, b.ny, b.nz, thickness, billow, 0.72, pSeed, isLip);

      if (i % 130 === 0 && b.ny > 0.70) {
        emitSpringCarpetSpores(b.wx + b.nx * thickness, b.wy + b.ny * thickness, b.wz + b.nz * thickness, pSeed);
      }
      if (i % 150 === 0) {
        pushPt(b.wx + b.nx * (thickness + 0.020), b.wy + b.ny * (thickness + 0.020), b.wz + b.nz * (thickness + 0.020),
          b.nx, b.ny, b.nz, 0.74, 0.96, 0.72, 4, 0, rRange(0.005, 0.0085), 0.08, pSeed, rng());
      }
    }

    // 3. Wet stream-bed boulders & mossy cobbles nestled at the foot of the cut-bank (9473, 9479.jpg!)
    emitMossWrappedBoulder(cx - 0.58, -0.02, cz + 0.62, 0.34, 0.17, 0.26,  0.35, 1100, 1200, 0.35, 0.68, true);
    emitMossWrappedBoulder(cx + 0.52, -0.02, cz + 0.68, 0.30, 0.15, 0.24, -0.45,  950, 1000, 0.38, 0.62, true);
    emitMossWrappedBoulder(cx + 0.04, -0.02, cz + 0.76, 0.22, 0.10, 0.18,  0.15,  700,  350, 0.52, 0.55, false);
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT SHEET / CARPET MOSS FORMS!
  // ===========================================================================
  const buildFallenLogPatch = (cx: number, cz: number) => {
    // Iconic mossy fallen woodland log with thick woven emerald blanket, overhanging fringe, bracket fungi & flanking wet stream stones (9472, 9474, 9480.jpg!)
    emitMossWrappedLog(cx, 0.20, cz, 2.55, 0.32, 0.22, 0.28, 0.14, 0.14, 6800, 15200, 0.62, true, false);
    // Flanking wet stream cobbles anchoring the log ends
    emitMossWrappedBoulder(cx - 0.85, -0.02, cz + 0.52, 0.36, 0.18, 0.28,  0.42, 1200, 1300, 0.32, 0.58, true);
    emitMossWrappedBoulder(cx + 0.72, -0.02, cz - 0.48, 0.32, 0.16, 0.26, -0.52, 1100, 1100, 0.36, 0.64, true);
    emitMossWrappedBoulder(cx + 0.18, -0.02, cz + 0.64, 0.24, 0.11, 0.20,  0.75,  800,  550, 0.44, 0.52, false);
  };

  const buildBoulderTopPatch = (cx: number, cz: number) => {
    // Broad flat-topped dark stream boulder swathed in a thick plush luminous emerald carpet spilling in curtains over its edge + flanking mossy cobbles (9476, 9477, 9480.jpg!)
    emitMossWrappedBoulder(cx,        -0.02, cz,        0.84, 0.44, 0.68,  0.34, 4600, 8800, 0.24, 0.74, true);
    emitMossWrappedBoulder(cx - 0.76, -0.02, cz + 0.36, 0.38, 0.20, 0.32, -0.42, 1400, 1600, 0.32, 0.62, true);
    emitMossWrappedBoulder(cx + 0.74, -0.02, cz - 0.28, 0.42, 0.22, 0.34,  0.55, 1500, 1800, 0.30, 0.66, true);
    emitMossWrappedBoulder(cx + 0.28, -0.02, cz + 0.68, 0.26, 0.12, 0.22, -0.18,  900,  650, 0.45, 0.54, false);
  };

  const buildStreamCutBankPatch = (cx: number, cz: number) => {
    // Steep damp terraced stream cut-bank blanketed in thick cascading emerald-lime carpet moss (9473, 9479.jpg!)
    emitMossDrapedCutBank(cx, cz);
  };

  const buildRootBridgePatch = (cx: number, cz: number) => {
    // Dramatic arched gnarled mossy root-and-log bridge with rising mossy stub fork spanning wet river cobbles (9474, 9478, 9480.jpg!)
    emitMossWrappedLog(cx, 0.14, cz, 2.65, 0.34, 0.23, -0.22, 0.38, 0.18, 6600, 14600, 0.58, false, true);
    // Stream cobbles nestled right underneath the mossy root-bridge arch!
    emitMossWrappedBoulder(cx - 0.18, -0.02, cz + 0.12, 0.32, 0.14, 0.26,  0.22, 1100,  900, 0.40, 0.54, false);
    emitMossWrappedBoulder(cx + 0.32, -0.02, cz - 0.14, 0.28, 0.13, 0.22, -0.60,  950,  800, 0.42, 0.60, false);
    emitMossWrappedBoulder(cx - 0.88, -0.02, cz - 0.38, 0.36, 0.18, 0.28,  0.48, 1150, 1250, 0.32, 0.64, true);
    emitMossWrappedBoulder(cx + 0.84, -0.02, cz + 0.42, 0.30, 0.15, 0.24, -0.30, 1000, 1050, 0.34, 0.62, true);
  };

  let centerX = 0, centerY = 0.34, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.06, 0.42, 0.08];

  if (view === 'log') {
    buildFallenLogPatch(0, 0);
    centerX = 0; centerY = 0.32; centerZ = 0; radius = 1.68;
    macroTarget = [0.08, 0.44, 0.06];
  } else if (view === 'boulder') {
    buildBoulderTopPatch(0, 0);
    centerX = 0; centerY = 0.28; centerZ = 0; radius = 1.48;
    macroTarget = [0.06, 0.38, 0.10];
  } else if (view === 'bank') {
    buildStreamCutBankPatch(0, 0);
    centerX = 0; centerY = 0.40; centerZ = 0.04; radius = 1.66;
    macroTarget = [-0.08, 0.48, 0.06];
  } else if (view === 'bridge') {
    buildRootBridgePatch(0, 0);
    centerX = 0; centerY = 0.44; centerZ = 0; radius = 1.76;
    macroTarget = [0.04, 0.56, 0.04];
  } else {
    buildFallenLogPatch(    -2.05,  1.65);
    buildBoulderTopPatch(    2.05,  1.65);
    buildStreamCutBankPatch(-2.05, -1.65);
    buildRootBridgePatch(    2.05, -1.65);
    centerX = 0; centerY = 0.36; centerZ = 0; radius = 3.78;
    macroTarget = [-1.98, 0.44, 1.70];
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
// Shaders — Pixel-ASCII Shaded Woodland Stream Sky, Damp Floor & Pure 3D ASCII Sheet / Carpet Moss!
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

  // Dark damp stream-bank gravel, wet river silt & shaded moss floor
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

// --- 100% Pure 3D ASCII Sheet / Carpet Moss Shader (Lush Woven Emerald Relief + Backlit Rim + Evergreen Phenology!) ---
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

  // --- 1. TRUE EVERGREEN SHEET MOSS PHENOLOGY ---
  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    // kind=3: bracket fungi (<0.45), fallen leaves (0.45..0.75), Spring coppery spore stalks (>=0.75)
    if (variant >= 0.75) {
      float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float fade   = 1.0 - smoothstep(0.42 + pSeed * 0.06, 0.56 + pSeed * 0.05, uSeason);
      sizeScale = emerge * fade;
      if (sizeScale < 0.08 || uBareMode > 0.5) vDiscard = 1.0;
    } else if (variant >= 0.45) {
      // Curled fallen woodland leaves turn deeper russet-amber in Autumn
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
      // Fresh spring chartreuse-lime weave flush -> warm golden-olive Autumn crests -> frosted deep-emerald Winter velvet!
      albedo = mix(albedo, albedo * vec3(1.14, 1.14, 0.86), springPop * 0.52 * variant);
      vec3 autGold = mix(albedo * vec3(1.10, 0.95, 0.70), vec3(0.40, 0.36, 0.05), smoothstep(0.55, 1.0, variant) * 0.55);
      albedo = mix(albedo, autGold, autPhase * 0.70);
      vec3 winVelvet = mix(albedo * vec3(0.66, 0.80, 0.76), vec3(0.60, 0.74, 0.68), smoothstep(0.68, 1.0, variant) * 0.52);
      albedo = mix(albedo, winVelvet, win * 0.70);
    }
  }

  // --- 2. GENTLE SHAGGY HANGING-CURTAIN BREEZE SWAY ---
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

  // --- 3. VELVETY WOVEN EMERALD BACKLIT SHEEN, WET STREAM BOULDERS & SPRAY DEW ---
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

  float wetSpec = (isWetRock * (0.18 + uWet * 0.30) + isDew * 1.15) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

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
  float maxPx = (isShoot > 0.5) ? 12.0 : ((kind < 1.5) ? 19.0 : ((kind > 3.5) ? 8.5 : 12.0));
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
  private orbitDist = 2.8;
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
      this.orbitDist = r * 1.62;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.40;
      this.orbitPitch = 0.38;
      this.orbitDist = 0.72;
    } else if (preset === 'low') {
      this.orbitTarget = [cx, cy * 0.84, cz];
      this.orbitYaw = 0.74;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.24;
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
