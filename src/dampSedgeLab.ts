// PIXELASCIILL Asset Workshop — 3. Grasses, Sedges & Meadow Turf (4 Vertical Tiers) — Tier 4: Damp Sedges & Rushes
// Tufted Hairgrass (Deschampsia cespitosa), Soft Rush (Juncus effusus) & Tussock Sedge (Carex stricta / C. paniculata)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Wetland Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on stones/tussocks/skirts/stems/blades/clusters/panicles:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on wet mossy dark river cobbles,
//     unbroken 16-to-22 segment stiff glossy cylindrical Soft Rush culms, dense spiky arching
//     Tussock Sedge & Tufted Hairgrass fountains in authentic darker blue-green / olive-emerald tones,
//     and unmistakable species-accurate wetland fruiting structures!
//   - Authentic Tier 4 Height (0.40 – 0.90 m) & Wetland Micro-Ecology (matching photos 9288-9297.jpg):
//       * Tussock Sedge (Carex stricta / C. paniculata): Iconic mounded pedestal hummock wrapped in a
//         dense drooping skirt of pale-tan / buff dead fibrous blades (9288, 9294, 9296.jpg), crowned
//         by a thick spiky fountain of dark emerald / blue-green linear blades & short upright
//         olive-tan/bronze cylindrical sedge spikes (9288, 9290, 9293.jpg).
//       * Soft Rush (Juncus effusus): Dense, stiff, wiry, smooth cylindrical dark blue-green / deep-olive
//         unbranched stems (0.55–0.90 m) fanning outward like sharp needles with reddish-brown basal
//         sheaths and signature SIDE-MOUNTED (lateral) flower/seed clusters bursting 18–26% below the
//         sharp pointed green bract tip — fresh pale chartreuse-cream in Spring (9291.jpg) ripening to
//         warm chestnut-russet seed clusters in Summer & Autumn (9289, 9295.jpg)!
//       * Tufted Hairgrass (Deschampsia cespitosa): Thick spiky dark blue-green / olive-emerald arching
//         fountain tussock (0.40–0.58 m) erupting into a shimmering, gossamer, airy mist of ultra-fine
//         branching golden-silver-champagne panicles (0.65–0.92 m — 9292.jpg)!
//   - 4 Distinct Damp Hollow & Stream-Edge Forms (+ Cleanly Spaced All 4 Marsh Showcase):
//       1. Stream Edge (Default): Wet stream-bank & drainage-rill cluster uniting Tussock Sedge,
//          Soft Rush, Tufted Hairgrass & dark wet mossy river cobbles (9294, 9297.jpg).
//       2. Tussock Sedge: Classic fibrous tan-skirted sedge hummocks with spiky emerald fountains & spikes.
//       3. Soft Rush: Stiff cylindrical blue-green Juncus clumps with lateral chestnut/cream side clusters.
//       4. Tufted Hairgrass: Dense spiky dark-emerald tussocks crowned with airy golden-silver mist plumes.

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
//                          0 = wet mossy dark stream cobbles (variant >= 0.45) & damp peaty mud base (variant < 0.45)
//                          1 = Tussock Sedge (Carex): drooping fibrous tan/buff pedestal skirt (variant < 0.42)
//                              & spiky dark emerald / blue-green linear arching blades (variant >= 0.42)
//                          2 = Soft Rush (Juncus effusus): stiff glossy cylindrical dark blue-green / olive-emerald
//                              needle stems with reddish-brown basal sheaths (0.55-0.90 m)
//                          3 = Tufted Hairgrass (Deschampsia): thick wiry dark blue-green arching fountain blades & stems
//                          4 = Soft Rush lateral side-mounted flower/seed clusters (chartreuse-cream -> chestnut-russet!)
//                          5 = Tussock Sedge upright slender tan/bronze cylindrical flowering spikes
//                          6 = Tufted Hairgrass gossamer airy golden-silver-champagne branching panicle cloud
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

  // Plush spiky detail solo (~140k-175k pts), buttery mobile 60 FPS in All 4 Marsh (~185k pts)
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
  // 1. WET MOSSY DARK RIVER COBBLES (anchors stream-edge sedges like 9297.jpg!)
  // ===========================================================================
  const emitWetRiverCobble = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, yaw: number, budget: number
  ) => {
    const nPts = Math.round(budget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.12, -0.14, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.42;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const n1 = fbm3(cx + sx * 2.4, cy + sy * 2.8, cz + sz * 2.4);
      const n2 = fbm3(cx + sx * 5.8 + 4.1, cy + sy * 6.2, cz + sz * 5.8 - 2.3);
      const syFlat = sy > 0 ? Math.pow(sy, 0.74) : sy * 0.40;
      const facet = 0.84 + 0.28 * n1 + 0.10 * (n2 - 0.5);
      const lx = sx * rx * facet, ly = syFlat * ry * facet, lz = sz * rz * facet;
      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.02) continue;

      const [nx, ny, nz] = normalize3((sx / Math.max(0.15, rx)) * cyaw - (sz / Math.max(0.15, rz)) * syaw,
        Math.max(0.12, syFlat / Math.max(0.12, ry)),
        (sx / Math.max(0.15, rx)) * syaw + (sz / Math.max(0.15, rz)) * cyaw);

      const dampMoss = ny > 0.42 && n1 > 0.52 && wy > 0.05;
      const wetDark = clamp((0.08 - wy) / 0.08, 0, 1); // Dark glossy water-line rim!
      const grain = 0.86 + rng() * 0.24;
      let r: number, g: number, b: number;
      if (dampMoss) {
        r = 0.048 * grain; g = 0.145 * grain; b = 0.030 * grain;
      } else {
        const stone = mix(0.12, 0.34, n2 * 0.65 + n1 * 0.35) * mix(1.0, 0.52, wetDark);
        r = stone * 0.96 * grain;
        g = stone * 0.98 * grain;
        b = stone * 1.04 * grain;
      }
      pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, dampMoss ? 3 : 2, rRange(0.028, 0.040), 0.0, rng(), mix(0.62, 0.88, wetDark));
    }
  };

  // ===========================================================================
  // 2. SPECIES-ACCURATE TIER 4 DAMP SEDGE & RUSH BUILDERS (0.40 – 0.90 m!)
  // ===========================================================================

  // 2A. TUSSOCK SEDGE HUMMOCK (Carex stricta / C. paniculata — 9288, 9290, 9293, 9294, 9296.jpg!)
  //     Iconic mounded pedestal skirt of drooping fibrous tan/buff dead blades rising 14-26 cm above damp mud,
  //     erupting into a thick spiky fountain of dark blue-green / deep olive-emerald linear blades & upright sedge spikes!
  const emitTussockSedgeClump = (
    cx: number, cz: number,
    crownRad: number, pedestalH: number, fountainH: number,
    bladeBudget: number, spikeBudget: number
  ) => {
    const nSkirt = Math.round(bladeBudget * 0.46 * dens);
    const nGreen = Math.round(bladeBudget * 0.54 * dens);
    const nSpikes = Math.round(spikeBudget * dens);
    stemCount += nGreen + nSpikes;

    // 1. Dark peaty fibrous root core hidden inside the tussock pedestal (hides all interior gaps!)
    const nCore = Math.round(320 * dens);
    const golden = 2.39996323;
    for (let i = 0; i < nCore; i++) {
      const rf = Math.sqrt((i + rng()) / nCore);
      const a = i * golden + rng() * 0.3;
      const h = pedestalH * Math.pow(1.0 - rf * 0.72, 0.65);
      pushPt(cx + Math.cos(a) * crownRad * rf * 0.92, Math.max(0.005, h * rng()), cz + Math.sin(a) * crownRad * rf * 0.92,
        Math.cos(a) * 0.5, 0.85, Math.sin(a) * 0.5,
        0.065, 0.052, 0.032, 0, 3, 0.032, 0.0, rng(), 0.32);
    }

    // 2. Iconic Drooping Fibrous Tan / Pale-Straw Pedestal Skirt (9288, 9294, 9296.jpg!)
    //    Hundreds of dense dead tan/buff sedge blades cascading outward & downward from the tussock shoulder to the waterline!
    for (let s = 0; s < nSkirt; s++) {
      const az = (s / Math.max(1, nSkirt)) * Math.PI * 2 + rRange(-0.22, 0.22);
      const ca = Math.cos(az), sa = Math.sin(az);
      const startR = crownRad * rRange(0.45, 0.96);
      const startY = pedestalH * rRange(0.62, 1.05);
      const droopReach = rRange(0.16, 0.36) * (0.8 + crownRad);
      const hue = rng();
      const pSeed = rng();
      const segs = 10;

      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const px = cx + ca * (startR + droopReach * Math.pow(t, 0.90));
        // Arch slightly out from pedestal shoulder, then cascade steeply down to touch the dark wet mud/water!
        const py = Math.max(0.004, startY * (1.0 - Math.pow(t, 1.38)) + Math.sin(t * Math.PI) * 0.035);
        const pz = cz + sa * (startR + droopReach * Math.pow(t, 0.90));
        const [nx, ny, nz] = normalize3(ca * 0.78, mix(0.68, 0.28, t), sa * 0.78);
        // Wet darkened tips right where the dead straw skirt meets the water/mud (exact 9288.jpg!)
        const wetFoot = smoothstepJS(0.76, 1.0, t);
        const sh = mix(1.08, 0.28, wetFoot) * (0.84 + hue * 0.28);
        // Sun-bleached pale wheat-tan / warm oatmeal straw (9288, 9294, 9296.jpg!)
        const r = mix(0.56, 0.42, hue) * sh;
        const g = mix(0.45, 0.32, hue) * sh;
        const b = mix(0.28, 0.18, hue) * sh;
        // variant = 0.20 identifies dried fibrous sedge skirt so shader keeps it warm tan/buff year-round!
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          1, (k >= segs - 2 ? 14 : 7), mix(0.014, 0.008, t), t * 0.14, pSeed, 0.20);
      }
    }

    // 3. Thick Spiky Fountain of Darker Blue-Green / Olive-Emerald Linear Sedge Blades (9288, 9290, 9293, 9296.jpg!)
    for (let b = 0; b < nGreen; b++) {
      const rf = Math.sqrt(rng()); // Uniform across entire crown disk (ZERO hollow center!)
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const bx = cx + ca * (crownRad * 0.88 * rf);
      const bz = cz + sa * (crownRad * 0.88 * rf);
      const baseY = pedestalH * mix(0.95, 0.52, rf * rf);
      // Center blades shoot stiffly skyward; outer blades splay outward into a classic spiky fountain!
      const bH = mix(fountainH * rRange(0.84, 1.12), fountainH * rRange(0.54, 0.84), rf);
      const splay = bH * mix(rRange(0.22, 0.48), rRange(0.78, 1.38), Math.pow(rf, 0.85));
      const hue = rng();
      const pSeed = rng();
      const isBlueGreen = rng() < 0.48;
      const segs = 13;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.12) / segs;
        const px = bx + ca * (Math.pow(t, 1.35) * splay);
        const py = Math.max(0.01, baseY + Math.sin(t * Math.PI * 0.62) * bH);
        const pz = bz + sa * (Math.pow(t, 1.35) * splay);
        const [nx, ny, nz] = normalize3(ca * (0.25 + 0.45 * t * rf), mix(0.76, 0.96, t), sa * (0.25 + 0.45 * t * rf));
        // Deep shadowed tussock heart -> rich darker blue-green / deep olive-emerald spiky tips (9288, 9293.jpg!)
        const sh = clamp(mix(0.14, 1.16, Math.pow(t, 0.78)) * mix(0.72, 1.08, rf), 0.08, 1.22);
        const r = mix(0.008, isBlueGreen ? 0.088 : 0.135, t) * (0.86 + hue * 0.24) * sh;
        const g = mix(0.042, isBlueGreen ? 0.345 : 0.375, t) * (0.88 + hue * 0.22) * sh;
        const bl = mix(0.012, isBlueGreen ? 0.115 : 0.052, t) * (0.86 + hue * 0.24) * sh;

        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          1, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.0145, 0.0068, t), Math.pow(t, 1.35) * 0.68, pSeed, 0.55 + hue * 0.42);
      }
    }

    // 4. Upright Slender Sedge Flower Spikes Rising Through the Spiky Fountain (9288, 9290, 9293.jpg!)
    for (let sp = 0; sp < nSpikes; sp++) {
      const rf = Math.sqrt(rng()) * 0.80;
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (crownRad * rf);
      const sz = cz + sa * (crownRad * rf);
      const baseY = pedestalH * mix(0.95, 0.60, rf * rf);
      const stemH = fountainH * rRange(0.78, 1.10);
      const lean = stemH * mix(0.18, 0.62, rf);
      const pSeed = rng();
      const segs = 12;

      let hx = sx, hy = baseY, hz = sz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.15) / segs;
        hx = sx + ca * (Math.pow(t, 1.35) * lean);
        hy = baseY + t * stemH;
        hz = sz + sa * (Math.pow(t, 1.35) * lean);
        pushPt(hx, hy, hz, ca * 0.3, 0.94, sa * 0.3,
          0.08, 0.26, 0.05, 1, 7, 0.009, Math.pow(t, 1.35) * 0.72, pSeed, 0.70);
      }

      // 1-to-2 slender cylindrical tan-bronze/olive sedge spikes at tip (4-7 cm long — 9288.jpg!)
      const spikeLen = rRange(0.042, 0.072);
      const dx = ca * (lean / Math.max(0.25, stemH)), dz = sa * (lean / Math.max(0.25, stemH));
      const dl = Math.hypot(dx, 1.0, dz) || 1;
      const sdx = dx / dl, sdy = 1.0 / dl, sdz = dz / dl;
      for (let m = 0; m < 12; m++) {
        const tf = m / 11;
        const ma = m * 2.39996;
        const rad = 0.006 * Math.sin(Math.pow(tf, 0.8) * Math.PI);
        const isDarkScale = (m % 3 === 0);
        pushPt(hx + sdx * (tf * spikeLen) + Math.cos(ma) * rad,
          hy + sdy * (tf * spikeLen),
          hz + sdz * (tf * spikeLen) + Math.sin(ma) * rad,
          Math.cos(ma) * 0.5, 0.85, Math.sin(ma) * 0.5,
          isDarkScale ? 0.36 : 0.64,
          isDarkScale ? 0.26 : 0.48,
          isDarkScale ? 0.14 : 0.24,
          5, (m === 11 ? 15 : 8), mix(0.011, 0.008, tf), 0.78, pSeed, rng());
      }
    }
  };

  // 2B. SOFT RUSH CLUMP (Juncus effusus — 9289, 9291, 9295.jpg!)
  //     Stiff, glossy, smooth cylindrical dark blue-green / deep-olive unbranched needle stems (0.55–0.90 m)
  //     fanning straight outward from warm chestnut basal sheaths, with signature SIDE-MOUNTED lateral
  //     flower/seed clusters bursting 18-26% BELOW the sharp pointed green bract tip!
  const emitSoftRushClump = (
    cx: number, cz: number,
    clumpRad: number, maxH: number,
    stemBudget: number, windLeanX = 0.16, windLeanZ = 0.05
  ) => {
    const nStems = Math.round(stemBudget * dens);
    stemCount += nStems;

    // 1. Short tangled dry pale-straw basal rush litter tucked right at the water/mud entry (exact 9291.jpg!)
    const nStraw = Math.round(nStems * 0.22);
    for (let st = 0; st < nStraw; st++) {
      const a = rng() * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const r0 = clumpRad * rRange(0.45, 1.05);
      const len = rRange(0.14, 0.28);
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        pushPt(cx + ca * (r0 + t * len), 0.015 + Math.sin(t * Math.PI * 0.7) * 0.09, cz + sa * (r0 + t * len),
          ca * 0.4, 0.90, sa * 0.4, 0.54, 0.44, 0.24, 1, 7, 0.008, t * 0.18, rng(), 0.20);
      }
    }

    // 2. Stiff Glossy Cylindrical Dark Blue-Green / Deep-Olive Rush Culms + Lateral Side Clusters!
    for (let s = 0; s < nStems; s++) {
      const rf = Math.sqrt(rng()); // Dense core + fanning skirt
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (clumpRad * rf);
      const sz = cz + sa * (clumpRad * rf);

      const h = maxH * mix(rRange(0.82, 1.06), rRange(0.62, 0.94), rf);
      // Signature Juncus spiky fan: straight stiff stems angling outward radially + subtle wind sweep (9289.jpg!)
      const radialSplay = h * mix(rRange(0.06, 0.22), rRange(0.32, 0.72), Math.pow(rf, 0.95));
      const tipOffX = ca * radialSplay + windLeanX * h;
      const tipOffZ = sa * radialSplay + windLeanZ * h;
      const hue = rng();
      const pSeed = rng();
      const isBrownSheathStem = rng() < 0.28; // Subtle reddish-chestnut mature stem streaks like 9291.jpg!
      const segs = 20;

      // Lateral cluster attachment point: 72%..82% up the stem (classic Juncus effusus side-bursting bract!)
      const hasCluster = rng() < 0.46;
      const clusterNode = Math.floor(rRange(13, 16));
      let clX = sx, clY = 0, clZ = sz;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.14) / segs;
        // Very stiff gentle whip curve (straighter & wirier than soft grasses — 9289, 9295.jpg!)
        const bend = Math.pow(t, 1.18);
        const px = sx + tipOffX * bend;
        const py = 0.002 + t * h - Math.pow(t, 2.2) * (radialSplay * 0.18);
        const pz = sz + tipOffZ * bend;

        if (k === clusterNode) {
          clX = px; clY = py; clZ = pz;
        }

        const [nx, ny, nz] = normalize3(ca * 0.45, 0.86, sa * 0.45);
        // Warm glossy chestnut-brown sheath at the bottom 12% -> deep blue-green / dark forest-olive glossy stem -> sharp needle tip (9289, 9291, 9295.jpg!)
        const isSheath = (t < 0.13);
        const sh = clamp(mix(0.35, 1.15, Math.pow(t, 0.65)) * mix(0.76, 1.08, rf), 0.18, 1.20);
        let r: number, g: number, b: number;
        if (isSheath) {
          r = 0.30 * sh; g = 0.17 * sh; b = 0.08 * sh;
        } else if (isBrownSheathStem && t < 0.48 && rng() < 0.35) {
          r = 0.36 * sh; g = 0.22 * sh; b = 0.08 * sh;
        } else {
          // Authentic darker glossy blue-green / pine-olive Juncus effusus color!
          r = mix(0.014, 0.078, t) * (0.86 + hue * 0.24) * sh;
          g = mix(0.085, 0.285, t) * (0.88 + hue * 0.22) * sh;
          b = mix(0.032, 0.095, t) * (0.86 + hue * 0.24) * sh;
        }

        // Sharp tapering needle tip continues straight past the lateral flower cluster (9289, 9295.jpg!)
        pushPt(px, py, pz, nx, ny, nz, r, g, b,
          2, (k === segs - 1 ? 15 : 7),
          mix(0.0155, 0.0062, t), Math.pow(t, 1.45) * 0.46, pSeed, hue);
      }

      // Signature Soft Rush Lateral Side-Mounted Flower/Seed Cluster (bursting from the SIDE of the stem — 9289, 9291, 9295.jpg!)
      if (hasCluster) {
        const cAz = az + rRange(-0.9, 0.9);
        const cdx = Math.cos(cAz), cdz = Math.sin(cAz);
        const cRad = rRange(0.014, 0.024);
        const cFlex = Math.pow(clusterNode / segs, 1.45) * 0.48;
        const isCompactBall = rng() < 0.62; // Tight chestnut-tan pom-pom cluster (9289) vs slightly branched airy cluster (9291/9295)!
        const nCapsules = isCompactBall ? 9 : 11;
        for (let m = 0; m < nCapsules; m++) {
          const ma = m * 2.39996 + rng() * 0.4;
          const dist = (m === 0 ? 0.45 : rRange(0.45, 1.25)) * cRad;
          const ox = clX + cdx * (cRad * 0.75) + Math.cos(ma) * dist * 0.65;
          const oy = clY + ((m / nCapsules) - 0.42) * cRad * 1.45;
          const oz = clZ + cdz * (cRad * 0.75) + Math.sin(ma) * dist * 0.65;
          const [cnx, cny, cnz] = normalize3(cdx * 0.6, 0.78, cdz * 0.6);
          // Warm golden-russet / chestnut-tan seed capsules (shader shifts from chartreuse-cream in Spring -> chestnut in Summer/Autumn!)
          const warm = rng();
          pushPt(ox, oy, oz, cnx, cny, cnz,
            mix(0.68, 0.88, warm), mix(0.44, 0.60, warm), mix(0.20, 0.34, warm),
            4, (m % 2 === 0 ? 8 : 9), rRange(0.0085, 0.0125), cFlex, pSeed, warm);
        }
      }
    }
  };

  // 2C. TUFTED HAIRGRASS TUSSOCK (Deschampsia cespitosa — 9292, 9297.jpg!)
  //     Thick, wiry, spiky fountain of dark blue-green / olive-emerald arching blades (0.40–0.58 m)
  //     crowned by a shimmering, gossamer, misty cloud of ultra-fine golden-silver branching panicles (0.65–0.92 m)!
  const emitTuftedHairgrassClump = (
    cx: number, cz: number,
    clumpRad: number, bladeHMax: number, plumeHMax: number,
    bladeBudget: number, panicleBudget: number
  ) => {
    const nBlades = Math.round(bladeBudget * dens);
    const nPanicles = Math.round(panicleBudget * dens);
    stemCount += nBlades + nPanicles;

    // 1. Subtle golden-tan dry basal sheath crown tucked underneath the dense hairgrass fountain
    const nBase = Math.round(nBlades * 0.16);
    for (let i = 0; i < nBase; i++) {
      const a = rng() * Math.PI * 2;
      const r0 = Math.sqrt(rng()) * clumpRad * 0.95;
      pushPt(cx + Math.cos(a) * r0, 0.012 + rng() * 0.025, cz + Math.sin(a) * r0,
        0, 0.96, 0.1, 0.28, 0.24, 0.12, 0, 10, 0.012, 0.0, rng(), 0.38);
    }

    // 2. Dense Wiry Spiky Dark Blue-Green / Olive-Emerald Arching Fountain Blades (9292, 9297.jpg!)
    for (let b = 0; b < nBlades; b++) {
      const rf = Math.sqrt(rng());
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const bx = cx + ca * (clumpRad * rf);
      const bz = cz + sa * (clumpRad * rf);
      const bH = bladeHMax * mix(rRange(0.84, 1.08), rRange(0.56, 0.88), rf);
      const arch = bH * mix(rRange(0.35, 0.65), rRange(0.88, 1.48), Math.pow(rf, 0.85));
      const hue = rng();
      const pSeed = rng();
      const segs = 12;

      for (let k = 0; k < segs; k++) {
        const t = (k + 0.12) / segs;
        const px = bx + ca * (Math.pow(t, 1.42) * arch);
        const py = Math.max(0.008, 0.004 + Math.sin(t * Math.PI * 0.60) * bH);
        const pz = bz + sa * (Math.pow(t, 1.42) * arch);
        const [nx, ny, nz] = normalize3(ca * (0.28 + 0.42 * t * rf), mix(0.76, 0.96, t), sa * (0.28 + 0.42 * t * rf));
        const sh = clamp(mix(0.16, 1.16, Math.pow(t, 0.78)) * mix(0.72, 1.08, rf), 0.08, 1.24);
        // Dark blue-green / deep olive-emerald wiry blades with subtle warm golden-bronze tips in sunlit crest (9297.jpg!)
        const bronzeTip = (t > 0.74 && hue > 0.62) ? ((t - 0.74) / 0.26) : 0.0;
        const r = mix(mix(0.010, 0.115, t), 0.44, bronzeTip * 0.55) * (0.86 + hue * 0.24) * sh;
        const g = mix(mix(0.048, 0.355, t), 0.36, bronzeTip * 0.45) * (0.88 + hue * 0.22) * sh;
        const bl = mix(mix(0.014, 0.088, t), 0.07, bronzeTip * 0.55) * (0.86 + hue * 0.24) * sh;

        pushPt(px, py, pz, nx, ny, nz, r, g, bl,
          3, (k === segs - 1 ? 15 : (k <= 2 ? 7 : 12)),
          mix(0.013, 0.006, t), Math.pow(t, 1.38) * 0.72, pSeed, hue);
      }
    }

    // 3. Shimmering Gossamer Cloud of Branching Golden-Silver Tufted Hairgrass Panicles (exact 9292.jpg!)
    for (let p = 0; p < nPanicles; p++) {
      const rf = Math.sqrt(rng()) * 0.85;
      const az = rng() * Math.PI * 2;
      const ca = Math.cos(az), sa = Math.sin(az);
      const sx = cx + ca * (clumpRad * rf);
      const sz = cz + sa * (clumpRad * rf);

      const lx = ca * 0.52 + 0.48, lz = sa * 0.52 + 0.14;
      const ll = Math.hypot(lx, lz) || 1;
      const dirX = lx / ll, dirZ = lz / ll;

      const totalH = plumeHMax * rRange(0.76, 1.08);
      const bow = totalH * rRange(0.26, 0.52);
      const pSeed = rng();
      const hue = rng();
      const segs = 16;

      // Slender wiry upright culm rising cleanly through the spiky fountain
      let panBaseX = sx, panBaseY = 0, panBaseZ = sz;
      for (let k = 0; k < segs; k++) {
        const t = (k + 0.14) / segs;
        const frac = t * 0.66;
        const px = sx + dirX * (Math.pow(frac, 1.48) * bow);
        const py = 0.004 + frac * totalH;
        const pz = sz + dirZ * (Math.pow(frac, 1.48) * bow);
        const sh = mix(0.24, 1.12, t);
        pushPt(px, py, pz, dirX * 0.2, 0.96, dirZ * 0.2,
          mix(0.03, 0.26, t) * sh, mix(0.11, 0.40, t) * sh, mix(0.02, 0.09, t) * sh,
          3, 7, mix(0.010, 0.006, t), Math.pow(frac, 1.38) * 0.88, pSeed, hue);
        panBaseX = px; panBaseY = py; panBaseZ = pz;
      }

      // Gossamer Open Tiered Branching Hairgrass Panicle (5 delicate whorled tiers of shimmering golden-silver spikelets — 9292.jpg!)
      const panH = totalH * 0.36;
      for (let tier = 0; tier < 5; tier++) {
        const tf = tier / 4;
        const ax = panBaseX + dirX * (tf * bow * 0.45);
        const ay = panBaseY + tf * panH;
        const azPos = panBaseZ + dirZ * (tf * bow * 0.45);
        const tFlex = 0.86 + tf * 0.12;

        const nRays = tier < 3 ? 3 : 2;
        for (let ray = 0; ray < nRays; ray++) {
          const rAz = az + tier * 1.7 + ray * 2.1 + rng() * 0.5;
          const rLen = mix(0.125, 0.032, tf) * rRange(0.75, 1.25);
          const rdx = Math.cos(rAz) * 0.72 + dirX * 0.40;
          const rdz = Math.sin(rAz) * 0.72 + dirZ * 0.40;

          // Ultra-fine golden-silver feathery panicle ray (4 delicate gleaming spikelet motes along each graceful drooping spray!)
          for (let m = 1; m <= 4; m++) {
            const mt = m / 4;
            const px = ax + rdx * (mt * rLen);
            const py = ay + Math.sin(mt * Math.PI * 0.78) * (rLen * 0.36) - mt * mt * 0.018;
            const pz = azPos + rdz * (mt * rLen);
            const sheen = mix(0.80, 1.18, mt);
            // Luminous pale champagne-gold / silvery-wheat / subtle bronze-straw Deschampsia mist (exact 9292.jpg!)
            const r = mix(0.76, 0.96, hue) * sheen;
            const g = mix(0.68, 0.86, hue) * sheen;
            const b = mix(0.32, 0.56, hue) * sheen;
            pushPt(px, py, pz, rdx * 0.3, 0.92, rdz * 0.3, r, g, b,
              6, (m === 4 ? 15 : 10), mix(0.0095, 0.0068, mt), tFlex, pSeed, hue);
          }
        }
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT DAMP HOLLOW & STREAM-EDGE FORMS (+ ALL 4 MARSH!)
  // ===========================================================================
  const buildStreamEdgeCluster = (cx: number, cz: number) => {
    // Iconic wet stream-bank & drainage-rill cluster uniting all 3 Tier 4 species + dark mossy cobbles (9294, 9297.jpg!)
    emitWetRiverCobble(cx - 0.15, 0.01, cz + 0.82, 0.42, 0.16, 0.34, 0.42, 4200);
    emitWetRiverCobble(cx + 0.68, 0.01, cz + 0.65, 0.30, 0.13, 0.24, -0.55, 2800);
    // Left-front: Classic fibrous tan-skirted Tussock Sedge mound
    emitTussockSedgeClump(cx - 0.78, cz + 0.24, 0.38, 0.22, 0.58, 2600, 72);
    // Center-back: Tall stiff dark blue-green Soft Rush clump with lateral chestnut seed clusters
    emitSoftRushClump(cx + 0.08, cz - 0.52, 0.42, 0.88, 1750, 0.14, 0.06);
    // Right: Dense spiky Tufted Hairgrass tussock erupting into a shimmering golden-silver panicle cloud
    emitTuftedHairgrassClump(cx + 0.82, cz + 0.05, 0.40, 0.52, 0.88, 2250, 145);
    // Secondary small sedge satellite hugging the rocky stream edge
    emitTussockSedgeClump(cx - 0.22, cz - 0.18, 0.26, 0.15, 0.46, 1350, 36);
  };

  const buildTussockSedgeColony = (cx: number, cz: number) => {
    // Hero wet-hollow Tussock Sedge hummocks with unmistakable pale-tan drooping fibrous skirts (9288, 9294, 9296.jpg!)
    emitWetRiverCobble(cx + 0.88, 0.01, cz + 0.66, 0.34, 0.14, 0.28, 0.30, 3400);
    emitTussockSedgeClump(cx - 0.10, cz + 0.06, 0.44, 0.25, 0.62, 4100, 110);
    emitTussockSedgeClump(cx + 0.76, cz - 0.24, 0.34, 0.20, 0.54, 2600, 68);
    emitTussockSedgeClump(cx - 0.84, cz - 0.32, 0.36, 0.22, 0.56, 2750, 72);
    emitTussockSedgeClump(cx + 0.14, cz + 0.78, 0.28, 0.16, 0.44, 1800, 42);
  };

  const buildSoftRushStand = (cx: number, cz: number) => {
    // Stiff glossy dark blue-green Soft Rush (Juncus effusus) stand with side-mounted chestnut/cream clusters (9289, 9291, 9295.jpg!)
    emitWetRiverCobble(cx - 0.82, 0.01, cz + 0.56, 0.36, 0.14, 0.28, -0.40, 3400);
    emitSoftRushClump(cx - 0.06, cz + 0.04, 0.48, 0.90, 2450, 0.16, 0.05);
    emitSoftRushClump(cx + 0.74, cz - 0.28, 0.36, 0.82, 1450, 0.18, 0.06);
    emitSoftRushClump(cx - 0.72, cz - 0.22, 0.34, 0.78, 1350, 0.14, 0.04);
    emitSoftRushClump(cx + 0.22, cz + 0.68, 0.26, 0.68, 860, 0.15, 0.05);
  };

  const buildTuftedHairgrassStand = (cx: number, cz: number) => {
    // Dense spiky dark blue-green Tufted Hairgrass tussocks with shimmering gossamer golden-silver panicle clouds (9292.jpg!)
    emitWetRiverCobble(cx - 0.78, 0.01, cz + 0.68, 0.34, 0.14, 0.26, 0.28, 3400);
    emitTuftedHairgrassClump(cx - 0.05, cz + 0.04, 0.46, 0.54, 0.92, 3200, 235);
    emitTuftedHairgrassClump(cx + 0.78, cz - 0.22, 0.36, 0.48, 0.84, 1950, 145);
    emitTuftedHairgrassClump(cx - 0.76, cz - 0.26, 0.38, 0.50, 0.86, 2050, 150);
    emitTuftedHairgrassClump(cx + 0.18, cz + 0.74, 0.28, 0.42, 0.74, 1300, 92);
  };

  let centerX = 0, centerY = 0.42, centerZ = 0, radius = 1.85;
  let macroTarget: [number, number, number] = [0.12, 0.52, -0.15];

  if (view === 'stream') {
    buildStreamEdgeCluster(0, 0);
    centerX = 0; centerY = 0.42; centerZ = 0.05; radius = 1.82;
    macroTarget = [0.12, 0.54, -0.35];
  } else if (view === 'sedge') {
    buildTussockSedgeColony(0, 0);
    centerX = 0; centerY = 0.38; centerZ = 0.05; radius = 1.72;
    macroTarget = [-0.08, 0.34, 0.28];
  } else if (view === 'rush') {
    buildSoftRushStand(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0.04; radius = 1.75;
    macroTarget = [0.05, 0.64, 0.18];
  } else if (view === 'hairgrass') {
    buildTuftedHairgrassStand(0, 0);
    centerX = 0; centerY = 0.46; centerZ = 0.04; radius = 1.78;
    macroTarget = [0.10, 0.66, 0.14];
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

function smoothstepJS(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ==============================================================================
// Shaders — Pixel-ASCII Wetland Sky, Shallow Reflective Stream-Hollow Ground & Pure 3D ASCII Tier 4!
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
    sky = mix(uHorizonCol, vec3(0.06, 0.10, 0.07), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  // Damp drainage-rill & shallow reflective wetland water hollow winding under the sedge clumps (9288, 9289, 9294.jpg!)
  float rill = smoothstep(0.32, 0.72, noise2(vWorldPos.xz * 0.38 + vec2(1.6, -0.9)) * 0.65 + (1.0 - smoothstep(1.6, 5.2, r)) * 0.45);
  vec3 dampMossBank = mix(vec3(0.042, 0.145, 0.036), vec3(0.115, 0.215, 0.048), n1 * 0.6 + grit * 0.4);
  vec3 peatySilt    = mix(vec3(0.052, 0.048, 0.030), vec3(0.125, 0.105, 0.062), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(dampMossBank, peatySilt, smoothstep(0.28, 0.68, rill) * 0.75);

  float aut = smoothstep(0.60, 0.82, uSeason) * (1.0 - smoothstep(0.90, 0.98, uSeason));
  float win = clamp(smoothstep(0.84, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, vec3(0.14, 0.12, 0.05), aut * (1.0 - rill * 0.5) * 0.55);
  col = mix(col, vec3(0.10, 0.11, 0.08), win * (1.0 - rill * 0.5) * 0.45);

  // Shallow clear stream-water Fresnel sky reflection & gentle ripple shimmer in the wet hollow!
  float waterMask = smoothstep(0.46, 0.70, rill) * (1.0 - uSnow * 0.65);
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  float rip = (noise2(vWorldPos.xz * 5.2 + vec2(uTime * 0.45, -uTime * 0.28)) - 0.5) * 0.12;
  vec3 wn = normalize(vec3(rip, 1.0, rip * 0.8));
  float fresnel = pow(1.0 - max(dot(wn, V), 0.0), 3.2);
  vec3 waterTint = mix(vec3(0.055, 0.072, 0.048), uSkyCol * 0.68 + uHorizonCol * 0.35, clamp(0.22 + fresnel * 0.78, 0.0, 1.0));
  vec3 H = normalize(L + V);
  float waterSpec = pow(max(dot(wn, H), 0.0), 48.0) * 0.85 * waterMask;

  col = mix(col, vec3(0.84, 0.90, 0.97), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * (1.0 - waterMask * 0.7) * 0.85);
  col *= mix(1.0, 0.76, uWet * 0.50);

  vec3 litLand = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.92);
  vec3 lit = mix(litLand, waterTint * (0.55 + 0.45 * max(L.y + 0.25, 0.15)) + uSunCol * waterSpec, waterMask * 0.78);
  float edgeFade = smoothstep(15.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.76, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Tier 4: Damp Sedges & Rushes Shader (Stiff Springy Fountain Whip + Wetland Phenology!) ---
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
  vSatin = (kind < 0.5) ? clamp(variant, 0.48, 0.90) : 0.54;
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

    // Unified gentle seasonal growth (stiff wetland rushes & sedges stay mostly evergreen & never detach!)
    float springGrow = mix(0.82, 1.0, smoothstep(0.04, 0.22, uSeason));
    float winterDrop = 1.0 - win * 0.10;
    if (isDrySkirt < 0.5) {
      pos.y *= springGrow * winterDrop;
    }

    if (kind > 5.5) {
      // kind=6: Tufted Hairgrass gossamer golden-silver branching panicle mist (emerges Late Spring -> Autumn!)
      float emerge = smoothstep(0.24 + pSeed * 0.05, 0.34 + pSeed * 0.05, uSeason);
      float winFade = 1.0 - smoothstep(0.84 + pSeed * 0.05, 0.96, uSeason) * 0.65;
      sizeScale = emerge * winFade;
      albedo = mix(vec3(0.54, 0.62, 0.30), albedo, smoothstep(0.30, 0.48, uSeason));
      albedo = mix(albedo, vec3(0.88, 0.72, 0.34), aut * 0.72);
      albedo = mix(albedo, vec3(0.56, 0.48, 0.32), win * 0.70);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Tussock Sedge upright cylindrical flower spikes (Spring -> Late Summer)
      float emerge = smoothstep(0.14 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason);
      float winFade = 1.0 - smoothstep(0.80 + pSeed * 0.06, 0.92, uSeason) * 0.72;
      sizeScale = emerge * winFade;
      albedo = mix(albedo, vec3(0.52, 0.38, 0.18), aut * 0.65);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Soft Rush (Juncus) side-mounted lateral flower/seed clusters!
      //         Fresh chartreuse-cream in Spring (9291.jpg) -> rich chestnut-russet seed capsules Summer/Winter (9289, 9295.jpg!)
      float emerge = smoothstep(0.18 + pSeed * 0.05, 0.28 + pSeed * 0.05, uSeason);
      float holdWin = 1.0 - smoothstep(0.90 + pSeed * 0.04, 0.98, uSeason) * 0.35;
      sizeScale = emerge * holdWin;
      vec3 youngChartreuse = vec3(0.66, 0.74, 0.36);
      float ripenChestnut = smoothstep(0.34 + pSeed * 0.06, 0.48 + pSeed * 0.06, uSeason);
      albedo = mix(youngChartreuse, aColor, ripenChestnut);
      albedo = mix(albedo, vec3(0.38, 0.22, 0.11), win * 0.55);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (isDrySkirt < 0.5) {
      // Living green wetland foliage (kind=1 sedge, kind=2 Soft Rush, kind=3 Tufted Hairgrass):
      // Soft Rush stays deep evergreen blue-green year-round with warm ochre tips; Sedges & Hairgrass shift warm bronze-gold in Autumn (9297.jpg!)
      float isRush = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
      albedo = mix(albedo, vec3(0.10, 0.36, 0.06), spr * 0.18);
      vec3 autBronze = mix(vec3(0.42, 0.30, 0.06), vec3(0.22, 0.26, 0.07), isRush);
      albedo = mix(albedo, autBronze, aut * mix(0.62, 0.24, isRush) * (0.35 + 0.65 * flex));
      vec3 winOlive = mix(vec3(0.28, 0.23, 0.10), vec3(0.06, 0.17, 0.06), isRush);
      albedo = mix(albedo, winOlive, win * mix(0.64, 0.30, isRush));
    }
  }

  // --- 2. SPRINGY RESILIENT WETLAND FOUNTAIN WHIP (stiffer than meadow grasses!) ---
  if (flex > 0.001) {
    float waveCoord = pos.x * 1.65 + pos.z * 0.75;
    float gust = sin(waveCoord - uTime * (2.0 + uWind * 3.4)) * 0.66
               + sin(waveCoord * 1.9 - uTime * (3.4 + uWind * 4.2) + pos.z * 1.4) * 0.34;
    float gustEnv = 0.22 + 0.78 * (0.5 + 0.5 * gust);
    float bend = (0.014 + uWind * 0.145) * flex * gustEnv;
    pos.x += bend;
    pos.z += bend * 0.36;
    pos.y -= min(pos.y * 0.20, bend * bend * 0.65);
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.66 : 0.84), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.84);

  // --- 3. CRISP WETLAND SUNLIGHT + GLOSSY RUSH SPECULAR + SHIMMERING HAIRGRASS MIST ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
  float isGreen = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isRush  = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isSeed  = (kind > 3.5) ? 1.0 : 0.0;

  // Glossy tubular Soft Rush culms & wet cobbles catch crisp sunlight specular highlights (9289, 9291, 9295.jpg!)
  float glossySpec = (isRush * 0.45 + (kind < 0.5 && variant >= 0.45 ? 0.55 : 0.0)) * pow(max(dot(N, H), 0.0), 18.0) * (1.0 - snowCoat);
  float backLight  = pow(clamp(dot(-L, V), 0.0, 1.0), 2.3);
  float sss = (isGreen * 0.85 + isSeed * 1.15) * (backLight * (0.22 + 0.34 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.25, 0.0);

  vec3 foliHemi = mix(vec3(0.008, 0.024, 0.010), uSkyCol * 0.36 + vec3(0.03, 0.07, 0.03), N.y * 0.5 + 0.5) * 0.40;
  vec3 seedHemi = mix(vec3(0.16, 0.14, 0.09), uSkyCol * 0.48 + vec3(0.22, 0.20, 0.12), N.y * 0.5 + 0.5) * 0.60;
  vec3 rockHemi = mix(vec3(0.04, 0.045, 0.045), uSkyCol * 0.38 + vec3(0.06, 0.07, 0.07), N.y * 0.5 + 0.5) * 0.48;
  vec3 hemi = mix(mix(foliHemi, seedHemi, isSeed), rockHemi, (kind < 0.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.90 + wrapNdl * 0.16, ndl * 0.78 + wrapNdl * 0.26, isGreen + isSeed);
  vec3 sssTint = mix(vec3(0.28, 0.62, 0.14), vec3(0.92, 0.80, 0.44), isSeed);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.88, 0.96, 0.88) * glossySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.18);
  float isCobble = (kind < 0.5 && variant >= 0.45) ? 1.0 : 0.0;
  float maxPx = (isCobble > 0.5) ? 17.0 : ((kind < 0.5) ? 7.0 : ((kind > 3.5) ? 12.5 : 12.0));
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
      // Solid opaque satin-aware wet mossy stream cobbles & damp mud crown
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.56, 0.88, vSatin);
      float fgMult = mix(1.18, 1.10, vSatin);
      outColor = vec4(mix(vColor * bgMult, min(vColor * fgMult + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind < 3.5) {
      // Razor-slender wiry sedge blades & crisp cylindrical Soft Rush needles (ZERO boxy bricks!)
      vec2 c = gl_PointCoord - 0.5;
      float widthLim = (vKind > 1.5 && vKind < 2.5) ? 0.11 : 0.088;
      if (abs(c.x) > widthLim && ink < 0.34) discard;
      vec3 col = mix(vColor * 0.80, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.30, 0.74, ink));
      outColor = vec4(col, 1.0);
    } else {
      // Soft Rush lateral seed clusters, Tussock Sedge spikes & gossamer Hairgrass panicle mist
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.22 && ink < 0.32) discard;
      vec3 bgSd = vColor * 0.82;
      vec3 fgSd = min(vColor * 1.16 + vec3(0.02), vec3(1.0));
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
    seasonPhase: 0.48, // High Summer Marsh: lush blue-green fountains, chestnut Soft Rush clusters, Sedge spikes & Hairgrass mist!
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
      // Close-up on Soft Rush lateral clusters, Tussock Sedge skirt & Hairgrass mist!
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.16;
      this.orbitDist = 1.05;
    } else if (preset === 'bank') {
      // Low stream-water level view showcasing reflective water & overhanging spiky fountains!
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

    // 2. Damp Stream-Hollow & Reflective Water Ground Disc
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
