// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 4: Damp Sedges & Rushes (v2 Ultra-Hyper-Realistic)
// Tufted Hairgrass (Deschampsia cespitosa), Soft Rush (Juncus effusus) & Tussock Sedge (Carex stricta / C. paniculata)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Wetland Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stones/tussocks/skirts/stems/blades/clusters/panicles:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid wet dark-slate river stones tucked organically into the
//     bank waterline, unbroken 18-to-26 segment glossy dark blue-green Soft Rush needles & spiky
//     Tussock Sedge / Tufted Hairgrass fountains, and refined delicate wetland fruiting structures!
//   - Key v2 Ultra-Hyper-Realism Upgrades (audited against video_1.mp4 & photos 9288-9297.jpg):
//       1. Fixed Tufted Hairgrass White-Cauliflower & Floating-Dot Clouds: restored a commanding 75%
//          dark blue-green / olive-emerald spiky arching fountain base topped by gossamer, finely-threaded
//          8-segment golden-straw / olive-champagne branching panicles (maxPx <= 6.5 px, ZERO chalk-white
//          snow blobs and ZERO floating yellow macro snowballs!).
//       2. Fixed Soft Rush Overcrowded Beige Canopy: calibrated lateral side-mounted seed clusters to
//          ~26% of stems in crisp, discrete warm chestnut-russet / amber-brown nodules (maxPx <= 9.0 px)
//          so 100% of the stiff, smooth, dark pine/blue-green cylindrical needle tips shoot 15-25 cm boldly
//          PAST the side clusters (exact 9289, 9291, 9295.jpg silhouette!).
//       3. Upgraded Tussock Sedge Fibrous Tan Skirt to Unbroken 16-Segment Combed Strands: eliminated
//          sandy/beaded dots on the drooping dead-blade pedestal skirt, deepened weathered straw/umber
//          shadow crevices, darkened the waterline foot, and thickened the spiky dark-emerald crown!
//       4. Continuous 18-26 Segment Macro-Proof Stems & Blades: eliminated vertical dotted-line separation
//          at close-up macro distances (0.8 m camera distance stays razor-continuous!).
//       5. Refined Multi-Cluster Wet Bank Stones & Natural Translucent Tea-Olive Wetland Water Floor:
//          removed harsh white specular sparkles & jagged waterline gaps on river cobbles, tucked stone
//          clusters organically along the sedge roots, and replaced flat grey puddles with clear peaty
//          wetland water showing dark silt, soft mossy mud transitions & subtle sky Fresnel glints!

export type DampSedgeView = 'all' | 'stream' | 'sedge' | 'rush' | 'hairgrass';
export type DampSedgeWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DampSedgeTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DampSedgeCamPreset = 'hero' | 'macro' | 'bank' | 'top';
export type DampSedgeAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface DampSedgeLabState {
  seed: number;
  view: DampSedgeView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: DampSedgeWeather;
  timePreset: DampSedgeTimePreset;
  camPreset: DampSedgeCamPreset;
  asciiMode: DampSedgeAsciiMode;
  bareSkirts: boolean;
  pointCount: number;
  stemCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = wet mossy dark stream stones (variant >= 0.45) & peaty tussock core (variant < 0.45)
//                          1 = Tussock Sedge (Carex): combed 16-seg fibrous tan pedestal skirt (variant < 0.42)
//                              & spiky dark blue-green / olive-emerald arching blades (variant >= 0.42)
//                          2 = Soft Rush (Juncus effusus): stiff glossy 26-seg cylindrical dark blue-green / pine-olive
//                              needle stems with warm chestnut basal sheaths (0.55-0.90 m)
//                          3 = Tufted Hairgrass (Deschampsia): thick wiry dark blue-green / olive-emerald arching blades & stems
//                          4 = Soft Rush discrete lateral side-mounted seed clusters (chartreuse-cream -> chestnut-russet)
//                          5 = Tussock Sedge upright slender bronze-tan cylindrical flowering spikes
//                          6 = Tufted Hairgrass gossamer fine-threaded golden-straw / olive-champagne panicles (maxPx <= 6.5)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const DAMP_SEDGE_STRIDE = 15;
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

function smoothstepJS(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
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

export interface GeneratedDampSedgeCloud {
  data: Float32Array;
  pointCount: number;
  stemCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateTier4DampSedges(seed: number, view: DampSedgeView): GeneratedDampSedgeCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let stemCount = 0;

  // Plush dense detail solo (~150k-180k pts), buttery mobile 60 FPS in All 4 Marsh (~175k pts)
  const dens = view === 'all' ? 0.27 : 1.0;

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
  // 1. MULTI-CLUSTER WET MOSSY RIVER STONES (tightly packed, smooth waterline, ZERO sparkles!)
  // ===========================================================================
  const emitWetRiverStone = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      // Cover full upper dome slightly below y=0 so waterline rim stays 100% solid & gap-free!
      const phi = Math.acos(clamp(1.0 - u * 1.18, -0.22, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.36;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.4, cy + sy * 2.8, cz + sz * 2.4);
      const n2 = fbm3(cx + sx * 5.4 + 4.1, cy + sy * 5.8, cz + sz * 5.4 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.72) : sy * 0.36;
      const facet = 0.85 + 0.26 * n1 + 0.08 * (n2 - 0.5);
      const lx = sx * rx * facet, ly = syFlat * ry * facet, lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.025) continue;

      const [nx, ny, nz] = normalize3(
        (sx / Math.max(0.12, rx)) * cyaw - (sz / Math.max(0.12, rz)) * syaw,
        Math.max(0.14, syFlat / Math.max(0.10, ry)),
        (sx / Math.max(0.12, rx)) * syaw + (sz / Math.max(0.12, rz)) * cyaw
      );

      const dampMoss = ny > 0.48 && n1 > 0.50 && wy > 0.04;
      const wetDark = clamp((0.065 - wy) / 0.065, 0, 1);
      const grain = 0.88 + rng() * 0.20;
      let r: number, g: number, b: number;
      if (dampMoss) {
        r = 0.038 * grain; g = 0.125 * grain; b = 0.024 * grain;
      } else {
        // Weathered dark slate-olive stream cobble (natural matte wet mineral, NEVER sparkling white!)
        const stone = mix(0.085, 0.24, n2 * 0.62 + n1 * 0.38) * mix(1.0, 0.48, wetDark);
        r = stone * 0.94 * grain;
        g = stone * 0.98 * grain;
        b = stone * 1.00 * grain;
      }
      pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, dampMoss ? 3 : 2, rRange(0.017, 0.024), 0.0, rng(), mix(0.68, 0.88, wetDark));
    }
  };

  // ===========================================================================
  // 2. SPECIES-ACCURATE TIER 4 DAMP SEDGE & RUSH BUILDERS (0.40 – 0.90 m!)
  // ===========================================================================

  // 2A. TUSSOCK SEDGE HUMMOCK (Carex stricta / C. paniculata — 9288, 9290, 9293, 9294, 9296.jpg!)
  //     Solid peaty mound draped in UNBROKEN 16-segment combed fibrous tan/umber dead blades darkened at
  //     the waterline, crowned by a thick spiky fountain of darker blue-green / deep forest-emerald blades!
  const emitTussockSedgeClump = (
    cx: number, cz: number,
    crownRad: number, pedestalH: number, fountainH: number,
    bladeBudget: number, spikeBudget: number
  ) => {
    const nSkirt = Math.round(bladeBudget * 0.42 * dens);
    const nGreen = Math.round(bladeBudget * 0.58 * dens);
    const nSpikes = Math.round(spikeBudget * dens);
    stemCount += nGreen + nSpikes;

    // 1. Dense dark peaty fibrous core inside the pedestal mound (solid silhouette from every angle)
    const nCore = Math.round(520 * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nCore; i++) {
      const rf = Math.sqrt((i + rng()) / nCore);
      const a = i * golden + rng() * 0.3;
      const h = pedestalH * Math.pow(1.0 - rf * 0.65, 0.62);
      pushPt(cx + Math.cos(a) * crownRad * rf * 0.90, Math.max(0.004, h * rng()), cz + Math.sin(a) * crownRad * rf * 0.90,
        Math.cos(a) * 0.5, 0.85, Math.sin(a) * 0.5,
        0.048, 0.040, 0.024, 0, 3, 0.026, 0.0, rng(), 0.34);
    }

    // 2. UNBROKEN 16-Segment Combed Drooping Fibrous Tan/Umber Pedestal Skirt (9288, 9294, 9296.jpg!)
    //    Tightly spaced vertical/cascading straw fibers (ZERO sandy dots!) darkening cleanly into wet peat at y=0!
    for (let s = 0; s < nSkirt; s++) {
      const az = (s / Math.max(1, nSkirt)) * Math.PI * 2 + rRange(-0.18, 0.18);
      const ca = Math.cos(az), sa = Math.sin(az);
      const startR = crownRad * rRange(0.46, 0.95);
      const startY = pedestalH * rRange(0.65, 1.04);
      const droopReach = rRange(0.14, 0.32) * (0.78 + crownRad);
      const hue = rng();
      const pSeed = rng();
      const depthShade = rRange(0.58, 1.08); // Natural dark crevices between combed straw tufts (9288, 9296.jpg!)
      const segs = 16;

      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const px = cx + ca * (startR + droopReach * Math.pow(t, 0.88));
        const py = Math.max(0.002, startY * (1.0 - Math.pow(t, 1.35)) + Math.sin(t * Math.PI) * 0.032);
        const pz = cz + sa * (startR + droopReach * Math.pow(t, 0.88));
        const [nx, ny, nz] = normalize3(ca * 0.78, mix(0.68, 0.25, t), sa * 0.78);

        const wetFoot = smoothstepJS(0.72, 1.0, t);
        const sh = mix(1.02, 0.20, wetFoot) * depthShade;
        // Authentic weathered tan-umber / aged straw pedestal skirt (richer & warmer than washed-out beige!)
        const r = mix(0.46, 0.31, hue) * sh;
        const g = mix(0.36, 0.23, hue) * sh;
        const b = mix(0.20, 0.12, hue) * sh;
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          1, (k >= segs - 2 ? 14 : 7), mix(0.013, 0.0075, t), t * 0.12, pSeed, 0.20);
      }
    }

    // 3. Thick Spiky Fountain of Darker Blue-Green / Deep Olive-Emerald Sedge Blades (17 unbroken segments — 9288, 9290, 9293.jpg!)
    for (let b = 0; b < nGreen; b++) {
      const rf = Math.sqrt(rng());
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const bx = cx + ca * (crownRad * 0.88 * rf);
      const bz = cz + sa * (crownRad * 0.88 * rf);
      const baseY = pedestalH * mix(0.96, 0.50, rf * rf);
      const bH = mix(fountainH * rRange(0.84, 1.12), fountainH * rRange(0.54, 0.84), rf);
      const splay = bH * mix(rRange(0.20, 0.46), rRange(0.76, 1.38), Math.pow(rf, 0.85));
      const hue = rng();
      const pSeed = rng();
      const isBlueGreen = rng() < 0.52;
      const segs = 17;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const px = bx + ca * (Math.pow(t, 1.35) * splay);
        const py = Math.max(0.008, baseY + Math.sin(t * Math.PI * 0.62) * bH);
        const pz = bz + sa * (Math.pow(t, 1.35) * splay);
        const [nx, ny, nz] = normalize3(ca * (0.25 + 0.45 * t * rf), mix(0.76, 0.96, t), sa * (0.25 + 0.45 * t * rf));
        // Deep shadowed tussock heart -> rich darker blue-green / deep forest-olive spiky needles!
        const sh = clamp(mix(0.14, 1.12, Math.pow(t, 0.78)) * mix(0.68, 1.06, rf), 0.08, 1.18);
        const r = mix(0.006, isBlueGreen ? 0.068 : 0.115, t) * (0.86 + hue * 0.24) * sh;
        const g = mix(0.036, isBlueGreen ? 0.295 : 0.335, t) * (0.88 + hue * 0.22) * sh;
        const bl = mix(0.012, isBlueGreen ? 0.105 : 0.044, t) * (0.86 + hue * 0.24) * sh;

        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.014, 0.0062, t), Math.pow(t, 1.35) * 0.64, pSeed, 0.55 + hue * 0.42);
      }
    }

    // 4. Subtle Slender Upright Tan-Bronze Sedge Spikes Tucked Inside the Fountain (9288, 9290.jpg!)
    for (let sp = 0; sp < nSpikes; sp++) {
      const rf = Math.sqrt(rng()) * 0.78;
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (crownRad * rf);
      const sz = cz + sa * (crownRad * rf);
      const baseY = pedestalH * mix(0.95, 0.60, rf * rf);
      const stemH = fountainH * rRange(0.76, 1.06);
      const lean = stemH * mix(0.16, 0.56, rf);
      const pSeed = rng();
      const segs = 16;

      let hx = sx, hy = baseY, hz = sz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.12) / segs;
        hx = sx + ca * (Math.pow(t, 1.35) * lean);
        hy = baseY + t * stemH;
        hz = sz + sa * (Math.pow(t, 1.35) * lean);
        pushPt(hx, hy, hz, ca * 0.3, 0.94, sa * 0.3,
          0.06, 0.22, 0.04, 1, 7, 0.0085, Math.pow(t, 1.35) * 0.68, pSeed, 0.70);
      }

      const spikeLen = rRange(0.036, 0.058);
      const dx = ca * (lean / Math.max(0.25, stemH)), dz = sa * (lean / Math.max(0.25, stemH));
      const dl = Math.hypot(dx, 1.0, dz) || 1;
      const sdx = dx / dl, sdy = 1.0 / dl, sdz = dz / dl;
      for (let m = 0; m < 12; m++) {
        const tf = m / 11;
        const ma = m * 2.39996;
        const rad = 0.0048 * Math.sin(Math.pow(tf, 0.8) * Math.PI);
        const isDarkScale = (m % 2 === 0);
        pushPt(hx + sdx * (tf * spikeLen) + Math.cos(ma) * rad,
          hy + sdy * (tf * spikeLen),
          hz + sdz * (tf * spikeLen) + Math.sin(ma) * rad,
          Math.cos(ma) * 0.5, 0.85, Math.sin(ma) * 0.5,
          isDarkScale ? 0.30 : 0.52,
          isDarkScale ? 0.22 : 0.38,
          isDarkScale ? 0.10 : 0.17,
          5, (m === 11 ? 15 : 8), mix(0.0095, 0.0068, tf), 0.74, pSeed, rng());
      }
    }
  };

  // 2B. SOFT RUSH CLUMP (Juncus effusus — 9289, 9291, 9295.jpg!)
  //     Unbroken 26-segment stiff, smooth cylindrical DARK BLUE-GREEN / DEEP PINE-OLIVE needle stems (0.55–0.90 m)
  //     with crisp warm chestnut-russet lateral seed nodules on ~26% of stems so sharp dark-green needle tips
  //     dominate boldly ABOVE the side clusters (ZERO overcrowded beige/white confetti blanket!)
  const emitSoftRushClump = (
    cx: number, cz: number,
    clumpRad: number, maxH: number,
    stemBudget: number, windLeanX = 0.16, windLeanZ = 0.05
  ) => {
    const nStems = Math.round(stemBudget * dens);
    stemCount += nStems;

    // 1. Short tangled dry pale-straw basal rush litter tucked right at waterline (9291.jpg!)
    const nStraw = Math.round(nStems * 0.18);
    for (let st = 0; st < nStraw; st++) {
      const a = rng() * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const r0 = clumpRad * rRange(0.45, 1.02);
      const len = rRange(0.12, 0.24);
      for (let k = 0; k < 8; k++) {
        const t = k / 7;
        pushPt(cx + ca * (r0 + t * len), 0.012 + Math.sin(t * Math.PI * 0.7) * 0.075, cz + sa * (r0 + t * len),
          ca * 0.4, 0.90, sa * 0.4, 0.44, 0.35, 0.18, 1, 7, 0.0075, t * 0.16, rng(), 0.20);
      }
    }

    // 2. Unbroken 26-Segment Stiff Cylindrical Dark Blue-Green / Deep Forest-Olive Rush Needles!
    for (let s = 0; s < nStems; s++) {
      const rf = Math.sqrt(rng());
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (clumpRad * rf);
      const sz = cz + sa * (clumpRad * rf);

      const h = maxH * mix(rRange(0.84, 1.08), rRange(0.62, 0.94), rf);
      const radialSplay = h * mix(rRange(0.05, 0.20), rRange(0.32, 0.74), Math.pow(rf, 0.95));
      const tipOffX = ca * radialSplay + windLeanX * h;
      const tipOffZ = sa * radialSplay + windLeanZ * h;
      const hue = rng();
      const pSeed = rng();
      const isBrownSheathStem = rng() < 0.20;
      const segs = 26; // Continuous unbroken glossy cylindrical tubes even in 0.8 m macro close-up!

      // Discrete lateral seed cluster on ~26% of stems, attached 68%..78% up so needle tips shoot 22-32% past!
      const hasCluster = rng() < 0.26;
      const clusterNode = Math.floor(rRange(17, 20));
      let clX = sx, clY = 0, clZ = sz;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const bend = Math.pow(t, 1.18);
        const px = sx + tipOffX * bend;
        const py = 0.002 + t * h - Math.pow(t, 2.2) * (radialSplay * 0.18);
        const pz = sz + tipOffZ * bend;

        if (k === clusterNode) {
          clX = px; clY = py; clZ = pz;
        }

        const [nx, ny, nz] = normalize3(ca * 0.42, 0.88, sa * 0.42);
        const isSheath = (t < 0.12);
        const sh = clamp(mix(0.32, 1.08, Math.pow(t, 0.65)) * mix(0.72, 1.06, rf), 0.16, 1.14);
        let r: number, g: number, b: number;
        if (isSheath) {
          // Warm glossy chestnut-brown basal sheath (9289, 9291.jpg!)
          r = 0.26 * sh; g = 0.14 * sh; b = 0.06 * sh;
        } else if (isBrownSheathStem && t < 0.44 && rng() < 0.30) {
          r = 0.30 * sh; g = 0.18 * sh; b = 0.06 * sh;
        } else {
          // Authentic darker glossy blue-green / deep pine-olive Juncus effusus color (9289, 9295.jpg!)
          r = mix(0.009, 0.052, t) * (0.86 + hue * 0.24) * sh;
          g = mix(0.064, 0.235, t) * (0.88 + hue * 0.22) * sh;
          b = mix(0.024, 0.088, t) * (0.86 + hue * 0.24) * sh;
        }

        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          2, (k === segs - 1 ? 15 : 7),
          mix(0.0145, 0.0058, t), Math.pow(t, 1.45) * 0.44, pSeed, hue);
      }

      // Crisp Discrete Lateral Chestnut-Russet Seed Nodule (small compact knot — NEVER beige snow blanket! 9289, 9295.jpg!)
      if (hasCluster) {
        const cAz = az + rRange(-0.85, 0.85);
        const cdx = Math.cos(cAz), cdz = Math.sin(cAz);
        const cRad = rRange(0.010, 0.016);
        const cFlex = Math.pow(clusterNode / segs, 1.45) * 0.46;
        const nCapsules = 7;
        for (let m = 0; m < nCapsules; m++) {
          const ma = m * 2.39996 + rng() * 0.35;
          const dist = (m === 0 ? 0.40 : rRange(0.42, 1.15)) * cRad;
          const ox = clX + cdx * (cRad * 0.68) + Math.cos(ma) * dist * 0.60;
          const oy = clY + ((m / nCapsules) - 0.42) * cRad * 1.35;
          const oz = clZ + cdz * (cRad * 0.68) + Math.sin(ma) * dist * 0.60;
          const [cnx, cny, cnz] = normalize3(cdx * 0.55, 0.80, cdz * 0.55);
          // Rich toasted chestnut-russet / warm amber-mahogany capsules (authentic 9289, 9295.jpg!)
          const warm = rng();
          pushPt(ox, oy, oz, cnx, cny, cnz,
            mix(0.48, 0.68, warm), mix(0.28, 0.42, warm), mix(0.11, 0.19, warm),
            4, (m % 2 === 0 ? 8 : 9), rRange(0.0068, 0.0095), cFlex, pSeed, warm);
        }
      }
    }
  };

  // 2C. TUFTED HAIRGRASS TUSSOCK (Deschampsia cespitosa — 9292, 9297.jpg!)
  //     Commanding 75% thick spiky DARK BLUE-GREEN / OLIVE-EMERALD arching fountain base (16 segments/blade),
  //     crowned by delicate gossamer 8-segment fine-threaded golden-straw / olive-wheat branching panicles!
  const emitTuftedHairgrassClump = (
    cx: number, cz: number,
    clumpRad: number, bladeHMax: number, plumeHMax: number,
    bladeBudget: number, panicleBudget: number
  ) => {
    const nBlades = Math.round(bladeBudget * dens);
    const nPanicles = Math.round(panicleBudget * dens);
    stemCount += nBlades + nPanicles;

    // 1. Dark olive-straw root crown tucked underneath the dense hairgrass fountain
    const nBase = Math.round(nBlades * 0.14);
    for (let i = 0; i < nBase; i++) {
      const a = rng() * Math.PI * 2;
      const r0 = Math.sqrt(rng()) * clumpRad * 0.92;
      pushPt(cx + Math.cos(a) * r0, 0.010 + rng() * 0.020, cz + Math.sin(a) * r0,
        0, 0.96, 0.1, 0.22, 0.19, 0.09, 0, 10, 0.011, 0.0, rng(), 0.36);
    }

    // 2. Thick Spiky Dark Blue-Green / Olive-Emerald Arching Fountain Blades (16 unbroken segments — 9292, 9297.jpg!)
    for (let b = 0; b < nBlades; b++) {
      const rf = Math.sqrt(rng());
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const bx = cx + ca * (clumpRad * rf);
      const bz = cz + sa * (clumpRad * rf);
      const bH = bladeHMax * mix(rRange(0.84, 1.10), rRange(0.56, 0.88), rf);
      const arch = bH * mix(rRange(0.32, 0.62), rRange(0.86, 1.48), Math.pow(rf, 0.85));
      const hue = rng();
      const pSeed = rng();
      const segs = 16;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.10) / segs;
        const px = bx + ca * (Math.pow(t, 1.42) * arch);
        const py = Math.max(0.006, 0.004 + Math.sin(t * Math.PI * 0.60) * bH);
        const pz = bz + sa * (Math.pow(t, 1.42) * arch);
        const [nx, ny, nz] = normalize3(ca * (0.28 + 0.42 * t * rf), mix(0.76, 0.96, t), sa * (0.28 + 0.42 * t * rf));
        const sh = clamp(mix(0.14, 1.12, Math.pow(t, 0.78)) * mix(0.70, 1.06, rf), 0.08, 1.18);
        const bronzeTip = (t > 0.74 && hue > 0.64) ? ((t - 0.74) / 0.26) : 0.0;
        const r = mix(mix(0.008, 0.095, t), 0.40, bronzeTip * 0.52) * (0.86 + hue * 0.24) * sh;
        const g = mix(mix(0.042, 0.315, t), 0.32, bronzeTip * 0.45) * (0.88 + hue * 0.22) * sh;
        const bl = mix(mix(0.014, 0.088, t), 0.06, bronzeTip * 0.52) * (0.86 + hue * 0.24) * sh;

        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          3, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.0128, 0.0056, t), Math.pow(t, 1.38) * 0.68, pSeed, hue);
      }
    }

    // 3. Gossamer Fine-Threaded Golden-Straw / Olive-Wheat Hairgrass Panicles (continuous 8-seg rays — ZERO white blobs or floating dots!)
    for (let p = 0; p < nPanicles; p++) {
      const rf = Math.sqrt(rng()) * 0.84;
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (clumpRad * rf);
      const sz = cz + sa * (clumpRad * rf);

      const lx = ca * 0.55 + 0.45, lz = sa * 0.55 + 0.14;
      const ll = Math.hypot(lx, lz) || 1;
      const dirX = lx / ll, dirZ = lz / ll;

      const totalH = plumeHMax * rRange(0.76, 1.08);
      const bow = totalH * rRange(0.28, 0.54);
      const pSeed = rng();
      const hue = rng();
      const segs = 22;

      // Continuous unbroken slender golden-olive panicle stem
      let panBaseX = sx, panBaseY = 0, panBaseZ = sz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.12) / segs;
        const frac = t * 0.66;
        const px = sx + dirX * (Math.pow(frac, 1.48) * bow);
        const py = 0.004 + frac * totalH;
        const pz = sz + dirZ * (Math.pow(frac, 1.48) * bow);
        const sh = mix(0.24, 1.08, t);
        pushPt(px, py, pz, dirX * 0.2, 0.96, dirZ * 0.2,
          mix(0.025, 0.26, t) * sh, mix(0.095, 0.36, t) * sh, mix(0.015, 0.07, t) * sh,
          3, 7, mix(0.0095, 0.0055, t), Math.pow(frac, 1.38) * 0.84, pSeed, hue);
        panBaseX = px; panBaseY = py; panBaseZ = pz;
      }

      // Delicate continuous 4-tier branching golden-straw & olive-champagne panicle sprays (9292.jpg!)
      const panH = totalH * 0.36;
      for (let tier = 0; tier < 4; tier++) {
        const tf = tier / 3;
        const ax = panBaseX + dirX * (tf * bow * 0.45);
        const ay = panBaseY + tf * panH;
        const azPos = panBaseZ + dirZ * (tf * bow * 0.45);
        const tFlex = 0.84 + tf * 0.12;

        // Main panicle axis segment
        pushPt(ax, ay, azPos, 0.1, 0.96, 0.1, 0.34, 0.36, 0.12, 6, 7, 0.0048, tFlex, pSeed, 0.35);

        const nRays = tier < 2 ? 3 : 2;
        for (let ray = 0; ray < nRays; ray++) {
          const rAz = az + tier * 1.7 + ray * 2.1 + rng() * 0.5;
          const rLen = mix(0.115, 0.032, tf) * rRange(0.75, 1.25);
          const rdx = Math.cos(rAz) * 0.72 + dirX * 0.40;
          const rdz = Math.sin(rAz) * 0.72 + dirZ * 0.40;

          // Continuous 8-point gossamer ray (no floating disconnected dots in macro close-up!)
          for (let m = 1; m <= 8; m++) {
            const mt = m / 8;
            const px = ax + rdx * (mt * rLen);
            const py = ay + Math.sin(mt * Math.PI * 0.76) * (rLen * 0.34) - mt * mt * 0.018;
            const pz = azPos + rdz * (mt * rLen);
            const isSpikeTip = (m >= 6);
            // Authentic golden-wheat / warm olive-straw Deschampsia mist (NEVER chalk-white!)
            const r = isSpikeTip ? mix(0.62, 0.82, hue) : mix(0.36, 0.52, hue);
            const g = isSpikeTip ? mix(0.54, 0.70, hue) : mix(0.40, 0.50, hue);
            const b = isSpikeTip ? mix(0.18, 0.30, hue) : mix(0.11, 0.18, hue);
            pushPt(px, py, pz, rdx * 0.3, 0.92, rdz * 0.3, r, g, b,
              6, isSpikeTip ? 15 : 10,
              isSpikeTip ? 0.0062 : 0.0042, tFlex, pSeed, hue);
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT DAMP HOLLOW & STREAM-EDGE FORMS (+ ALL 4 MARSH!)
  // ===========================================================================
  const buildStreamEdgeCluster = (cx: number, cz: number) => {
    // Organic bank-edge wet stone cluster tucked right beside the sedge & rush roots (9297.jpg!)
    emitWetRiverStone(cx - 0.18, -0.005, cz + 0.66, 0.30, 0.12, 0.24, 0.42, 3200);
    emitWetRiverStone(cx + 0.18, -0.005, cz + 0.74, 0.18, 0.08, 0.15, -0.30, 1400);
    emitWetRiverStone(cx + 0.56, -0.005, cz + 0.56, 0.24, 0.10, 0.19, -0.55, 2200);
    // Left-front: Classic fibrous combed tan-skirted Tussock Sedge mound
    emitTussockSedgeClump(cx - 0.74, cz + 0.20, 0.38, 0.22, 0.58, 2200, 52);
    // Center-back: Stiff dark blue-green Soft Rush clump with discrete chestnut lateral clusters
    emitSoftRushClump(cx + 0.06, cz - 0.48, 0.42, 0.88, 1650, 0.14, 0.06);
    // Right: Dense spiky dark-emerald Tufted Hairgrass tussock with delicate golden-straw mist (62 panicles — airy!)
    emitTuftedHairgrassClump(cx + 0.78, cz + 0.06, 0.40, 0.52, 0.88, 2150, 62);
    // Secondary small sedge satellite hugging the rocky stream edge
    emitTussockSedgeClump(cx - 0.20, cz - 0.12, 0.26, 0.15, 0.46, 1150, 24);
  };

  const buildTussockSedgeColony = (cx: number, cz: number) => {
    emitWetRiverStone(cx + 0.72, -0.005, cz + 0.54, 0.26, 0.11, 0.21, 0.30, 2600);
    emitWetRiverStone(cx + 0.48, -0.005, cz + 0.66, 0.16, 0.07, 0.14, -0.45, 1300);
    emitTussockSedgeClump(cx - 0.08, cz + 0.05, 0.44, 0.25, 0.62, 3300, 76);
    emitTussockSedgeClump(cx + 0.74, cz - 0.22, 0.34, 0.20, 0.54, 2100, 48);
    emitTussockSedgeClump(cx - 0.80, cz - 0.28, 0.36, 0.22, 0.56, 2250, 50);
    emitTussockSedgeClump(cx + 0.12, cz + 0.74, 0.28, 0.16, 0.44, 1500, 30);
  };

  const buildSoftRushStand = (cx: number, cz: number) => {
    emitWetRiverStone(cx - 0.68, -0.005, cz + 0.48, 0.28, 0.11, 0.22, -0.40, 2600);
    emitWetRiverStone(cx - 0.42, -0.005, cz + 0.60, 0.17, 0.07, 0.14, 0.25, 1300);
    emitSoftRushClump(cx - 0.06, cz + 0.04, 0.48, 0.90, 2250, 0.16, 0.05);
    emitSoftRushClump(cx + 0.72, cz - 0.26, 0.36, 0.82, 1350, 0.18, 0.06);
    emitSoftRushClump(cx - 0.70, cz - 0.20, 0.34, 0.78, 1250, 0.14, 0.04);
    emitSoftRushClump(cx + 0.20, cz + 0.66, 0.26, 0.68, 780, 0.15, 0.05);
  };

  const buildTuftedHairgrassStand = (cx: number, cz: number) => {
    emitWetRiverStone(cx - 0.68, -0.005, cz + 0.56, 0.26, 0.11, 0.21, 0.28, 2600);
    emitWetRiverStone(cx - 0.44, -0.005, cz + 0.68, 0.16, 0.07, 0.13, -0.35, 1300);
    // Dense dark blue-green spiky fountains with refined airy gossamer golden-straw panicle mist (9292.jpg!)
    emitTuftedHairgrassClump(cx - 0.05, cz + 0.04, 0.46, 0.54, 0.92, 3250, 96);
    emitTuftedHairgrassClump(cx + 0.76, cz - 0.22, 0.36, 0.48, 0.84, 2000, 58);
    emitTuftedHairgrassClump(cx - 0.74, cz - 0.26, 0.38, 0.50, 0.86, 2100, 62);
    emitTuftedHairgrassClump(cx + 0.18, cz + 0.72, 0.28, 0.42, 0.74, 1350, 38);
  };

  let centerX = 0, centerY = 0.42, centerZ = 0, radius = 1.85;
  let macroTarget: [number, number, number] = [0.12, 0.52, -0.15];

  if (view === 'stream') {
    buildStreamEdgeCluster(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0.05; radius = 1.82;
    macroTarget = [0.12, 0.54, -0.32];
  } else if (view === 'sedge') {
    buildTussockSedgeColony(0, 0);
    centerX = 0; centerY = 0.38; centerZ = 0.05; radius = 1.72;
    macroTarget = [-0.08, 0.34, 0.26];
  } else if (view === 'rush') {
    buildSoftRushStand(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0.04; radius = 1.75;
    macroTarget = [0.05, 0.62, 0.16];
  } else if (view === 'hairgrass') {
    buildTuftedHairgrassStand(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0.04; radius = 1.78;
    macroTarget = [0.08, 0.60, 0.14];
  } else {
    buildStreamEdgeCluster(-2.15,  1.80);
    buildTussockSedgeColony(2.15,  1.80);
    buildSoftRushStand(    -2.15, -1.80);
    buildTuftedHairgrassStand(2.15, -1.80);
    centerX = 0; centerY = 0.42; centerZ = 0; radius = 4.05;
    macroTarget = [-2.00, 0.54, 1.55];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / DAMP_SEDGE_STRIDE,
    stemCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Wetland Sky, Translucent Peaty Stream Water & Pure 3D ASCII Tier 4 v2!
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
    sky = mix(uHorizonCol, vec3(0.06, 0.10, 0.05), clamp(-rd.y * 5.0, 0.0, 1.0));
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
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uHorizonCol;
uniform float uSeason;
uniform float uWet;
uniform float uSnow;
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
  float r = length(vWorldPos.xz);
  if (r > 29.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.45);
  float n2 = noise2(vWorldPos.xz * 2.2);
  float grit = noise2(vWorldPos.xz * 18.0);
  float pebble = noise2(vWorldPos.xz * 7.5);

  // Soft organic drainage-rill & damp hollow water channel with dark peaty mud margin (9288, 9289, 9294.jpg!)
  float rillRaw = noise2(vWorldPos.xz * 0.36 + vec2(1.6, -0.9)) * 0.62
                + noise2(vWorldPos.xz * 1.15 - vec2(2.3, 1.1)) * 0.18
                + (1.0 - smoothstep(1.8, 6.0, r)) * 0.38;
  float mudMargin = smoothstep(0.32, 0.56, rillRaw);
  float waterMask = smoothstep(0.50, 0.68, rillRaw) * (1.0 - uSnow * 0.65);

  vec3 dampMossBank = mix(vec3(0.042, 0.145, 0.032), vec3(0.112, 0.215, 0.045), n1 * 0.6 + grit * 0.4);
  vec3 darkPeatMud  = mix(vec3(0.045, 0.040, 0.024), vec3(0.095, 0.078, 0.042), pebble * 0.6 + grit * 0.4);
  vec3 col = mix(dampMossBank, darkPeatMud, mudMargin * 0.88);

  float aut = smoothstep(0.60, 0.82, uSeason) * (1.0 - smoothstep(0.90, 0.98, uSeason));
  float win = clamp(smoothstep(0.84, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, vec3(0.13, 0.11, 0.045), aut * (1.0 - waterMask) * 0.55);
  col = mix(col, vec3(0.10, 0.11, 0.075), win * (1.0 - waterMask) * 0.45);

  // Clear tea-olive shallow stream water showing dark organic silt bed underneath + subtle ripple sky glints!
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  float rip1 = noise2(vWorldPos.xz * 4.8 + vec2(uTime * 0.42, -uTime * 0.25));
  float rip2 = noise2(vWorldPos.xz * 9.6 - vec2(uTime * 0.30, uTime * 0.52));
  float rip = (rip1 * 0.6 + rip2 * 0.4 - 0.5) * 0.16;
  vec3 wn = normalize(vec3(rip, 1.0, rip * 0.85));
  float fresnel = pow(1.0 - max(dot(wn, V), 0.0), 3.4);

  vec3 bedCol = mix(vec3(0.032, 0.038, 0.022), vec3(0.095, 0.085, 0.046), pebble * 0.65 + n2 * 0.35);
  vec3 skyRefl = mix(uSkyCol * 0.52, uHorizonCol * 0.72, 0.45);
  vec3 waterCol = mix(bedCol * (uSkyCol * 0.35 + uSunCol * max(L.y, 0.0) * 0.82), skyRefl, clamp(0.16 + fresnel * 0.68, 0.0, 0.82));
  vec3 H = normalize(L + V);
  float waterSpec = pow(max(dot(wn, H), 0.0), 56.0) * 0.72 * waterMask;

  col = mix(col, vec3(0.84, 0.90, 0.97), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * (1.0 - waterMask * 0.75) * 0.85);
  col *= mix(1.0, 0.76, uWet * 0.50);

  vec3 litLand = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.92);
  vec3 lit = mix(litLand, waterCol + uSunCol * waterSpec, waterMask * 0.92);
  float edgeFade = smoothstep(15.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.76, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 4: Damp Sedges & Rushes Shader v2 (Crisp Dark Needles + Gossamer Hairgrass Mist!) ---
const PURE_DAMP_SEDGE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0..6), y=glyphId, z=size, w=flex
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
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  vSatin = (kind < 0.5) ? clamp(variant, 0.50, 0.88) : 0.54;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC SEMI-EVERGREEN WETLAND SEDGE & RUSH LIFECYCLE ---
  if (kind > 0.5) {
    float isDrySkirt = (kind > 0.5 && kind < 1.5 && variant < 0.42) ? 1.0 : 0.0;
    if (uBareMode > 0.5 && isDrySkirt < 0.5) {
      vDiscard = 1.0;
    }

    float spr = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.32, 0.46, uSeason));
    float aut = smoothstep(0.60 + pSeed * 0.06, 0.80 + pSeed * 0.06, uSeason);
    float win = clamp(smoothstep(0.84, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

    float springGrow = mix(0.84, 1.0, smoothstep(0.04, 0.22, uSeason));
    float winterDrop = 1.0 - win * 0.10;
    if (isDrySkirt < 0.5) {
      pos.y *= springGrow * winterDrop;
    }

    if (kind > 5.5) {
      // kind=6: Tufted Hairgrass gossamer golden-straw panicle threads
      float emerge = smoothstep(0.24 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason);
      float winFade = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.96, uSeason) * 0.65;
      sizeScale = emerge * winFade;
      albedo = mix(vec3(0.42, 0.54, 0.20), albedo, smoothstep(0.30, 0.48, uSeason));
      albedo = mix(albedo, vec3(0.76, 0.60, 0.24), aut * 0.72);
      albedo = mix(albedo, vec3(0.46, 0.39, 0.24), win * 0.70);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Tussock Sedge slender bronze-tan cylindrical flower spikes
      float emerge = smoothstep(0.14 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason);
      float winFade = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.92, uSeason) * 0.72;
      sizeScale = emerge * winFade;
      albedo = mix(albedo, vec3(0.46, 0.32, 0.14), aut * 0.65);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Soft Rush (Juncus) discrete side-mounted lateral flower/seed clusters!
      float emerge = smoothstep(0.18 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
      float holdWin = 1.0 - smoothstep(0.90 + pSeed * 0.04, 0.98, uSeason) * 0.35;
      sizeScale = emerge * holdWin;
      vec3 youngChartreuse = vec3(0.56, 0.66, 0.26);
      float ripenChestnut = smoothstep(0.34 + pSeed * 0.06, 0.48 + pSeed * 0.06, uSeason);
      albedo = mix(youngChartreuse, aColor, ripenChestnut);
      albedo = mix(albedo, vec3(0.34, 0.19, 0.09), win * 0.55);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (isDrySkirt < 0.5) {
      // Darker blue-green / deep olive-emerald wetland foliage
      float isRush = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
      albedo = mix(albedo, vec3(0.08, 0.32, 0.05), spr * 0.18);
      vec3 autBronze = mix(vec3(0.38, 0.27, 0.05), vec3(0.18, 0.24, 0.06), isRush);
      albedo = mix(albedo, autBronze, aut * mix(0.62, 0.22, isRush) * (0.35 + 0.65 * flex));
      vec3 winOlive = mix(vec3(0.24, 0.20, 0.08), vec3(0.05, 0.15, 0.05), isRush);
      albedo = mix(albedo, winOlive, win * mix(0.64, 0.28, isRush));
    }
  }

  // --- 2. SPRINGY RESILIENT WETLAND FOUNTAIN WHIP ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.65 + pos.z * 0.75;
    float gust = sin(waveCoord - uTime * (2.0 + uWind * 3.4)) * 0.66
               + sin(waveCoord * 1.9 - uTime * (3.4 + uWind * 4.2) + pos.z * 1.4) * 0.34;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * gust);
    float bend = (0.013 + uWind * 0.140) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.20, bend * bend * 0.65);
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.84), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. CRISP WETLAND LIGHTING (subtle sheen, ZERO blown-out white specular pop!) ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isGreen = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isRush  = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isSeed  = (kind > 3.5) ? 1.0 : 0.0;

  // Soft controlled sheen on cylindrical Rush stems & wet stone (NO bright white pixel sparkles!)
  float glossySpec = (isRush * 0.24 + (kind < 0.5 && variant >= 0.45 ? 0.18 : 0.0)) * pow(max(dot(N, H), 0.0), 14.0) * (1.0 - snowCoat);
  float backLight  = pow(clamp(dot(-L, V), 0.0, 1.0), 2.4);
  float sss = (isGreen * 0.78 + isSeed * 0.85) * (backLight * (0.20 + 0.30 * flex) + (1.0 - ndl) * 0.10) * max(L.y + 0.25, 0.0);

  vec3 foliHemi = mix(vec3(0.008, 0.022, 0.010), uSkyCol * 0.34 + vec3(0.025, 0.065, 0.025), N.y * 0.5 + 0.5) * 0.38;
  vec3 seedHemi = mix(vec3(0.12, 0.10, 0.06), uSkyCol * 0.40 + vec3(0.16, 0.14, 0.08), N.y * 0.5 + 0.5) * 0.52;
  vec3 rockHemi = mix(vec3(0.03, 0.035, 0.032), uSkyCol * 0.34 + vec3(0.05, 0.055, 0.05), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(mix(foliHemi, seedHemi, isSeed), rockHemi, (kind < 0.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.15, ndl * 0.78 + wrapNdl * 0.24, isGreen + isSeed);
  vec3 sssTint = mix(vec3(0.24, 0.56, 0.12), vec3(0.84, 0.72, 0.34), isSeed);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.75, 0.84, 0.76) * glossySpec * uSunCol;

  lit = lit / (lit + vec3(0.82));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.18);
  float isCobble = (kind < 0.5 && variant >= 0.45) ? 1.0 : 0.0;
  float isHairMist = (kind > 5.5) ? 1.0 : 0.0;
  float isRushKnot = (kind > 3.5 && kind < 4.5) ? 1.0 : 0.0;
  // Tight crisp sprite caps keep Hairgrass panicles gossamer (<= 6.5 px), Rush knots discrete (<= 9 px) & stones smooth (<= 11.5 px)!
  float maxPx = (isCobble > 0.5) ? 11.5 : ((kind < 0.5) ? 7.0 : ((isHairMist > 0.5) ? 6.5 : ((isRushKnot > 0.5) ? 9.0 : 11.0)));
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

const PURE_DAMP_SEDGE_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;
in float vSatin;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5) {
      // Smooth satin-aware solid wet mossy river stones
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.64, 0.90, vSatin);
      float fgMult = mix(1.12, 1.07, vSatin);
      outColor = vec4(mix(vColor * bgMult, min(vColor * fgMult + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 3.5) {
      // Razor-slender continuous sedge blades & stiff glossy cylindrical Soft Rush needles
      vec2 c = gl_PointCoord - 0.5;
      float widthLim = (vKind > 1.5 && vKind < 2.5) ? 0.105 : 0.088;
      if (abs(c.x) > widthLim && ink < 0.34) discard;
      vec3 col = mix(vColor * 0.80, min(vColor * 1.16 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink));
      outColor = vec4(col, 1.0);
    } else if (vKind > 5.5) {
      // Ultra-delicate Hairgrass panicle filament & tiny golden glumes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.16 && ink < 0.36) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      // Soft Rush discrete lateral chestnut clusters & Tussock Sedge spikes
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.22 && ink < 0.32) discard;
      vec3 bgSd = vColor * 0.82;
      vec3 fgSd = min(vColor * 1.14 + vec3(0.018), vec3(1.0));
      outColor = vec4(mix(bgSd, fgSd, smoothstep(0.26, 0.72, ink)), 1.0);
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
    p.y = mix(7.0, 0.0, t);
    p.x += t * (1.0 + uWind * 2.8);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.07 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(7.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.9 + t * uWind * 2.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 0.8;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 7.0);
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
  if (texture(uAtlas, vec2(u, v)).r < 0.45) discard;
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

export class DampSedgeLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: DampSedgeLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private sedgeProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private sedgeVao: WebGLVertexArrayObject;
  private sedgeVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedDampSedgeCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.28;
  private orbitDist = 3.3;
  private orbitTarget: [number, number, number] = [0, 0.42, 0.05];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: DampSedgeLabState = {
    seed: 20261213,
    view: 'stream',
    seasonPhase: 0.48,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkirts: false,
    pointCount: 0,
    stemCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: DampSedgeLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Tier 4 Damp Sedges & Rushes Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.sedgeProg = compileProgram(gl, PURE_DAMP_SEDGE_VS, PURE_DAMP_SEDGE_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.sedgeVao = mkVao();
    this.sedgeVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateTier4DampSedges(this.state.seed, this.state.view);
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
    const rng = createRng(99521);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 7.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 6.0;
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
    const strideBytes = DAMP_SEDGE_STRIDE * 4;
    gl.bindVertexArray(this.sedgeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sedgeVbo);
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
    this.state.stemCount = this.cloud.stemCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: DampSedgeView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateTier4DampSedges(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: DampSedgeView): void {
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

  public setWeather(w: DampSedgeWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: DampSedgeTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: DampSedgeAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkirts(): void {
    this.state.bareSkirts = !this.state.bareSkirts;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: DampSedgeCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.40;
      this.orbitPitch = 0.28;
      this.orbitDist = r * 1.82;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 1.05;
    } else if (preset === 'bank') {
      this.orbitTarget = [cx, cy - 0.04, cz];
      this.orbitYaw = 0.88;
      this.orbitPitch = 0.12;
      this.orbitDist = r * 1.48;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.22;
      this.orbitPitch = 1.36;
      this.orbitDist = r * 1.92;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.50, 18.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.50, 18.0);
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
    let sunCol: [number, number, number] = [1.60, 1.54, 1.36];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.08];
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
      sunCol = [1.84, 1.36, 0.76];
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
      Math.max(0.18, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.06, 150.0);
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

    // 2. Damp Stream-Hollow & Clear Peaty Water Ground Disc
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.groundProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.groundProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.groundProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.groundProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uCamPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.groundProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uTime'), elapsed);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII Tier 4 Damp Sedges & Rushes Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.sedgeProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.sedgeProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.sedgeProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uBareMode'), this.state.bareSkirts ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.sedgeProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.sedgeProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.sedgeProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.sedgeProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.sedgeProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.sedgeVao);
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
