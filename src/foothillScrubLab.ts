// PIXELASCIILL Asset Workshop — Shrubs, Thickets & Woody Understory #5:
// Low Foothill Scrub — Dwarf Juniper (Juniperus communis nana), Heather (Calluna vulgaris / Erica cinerea)
// & Common Gorse (Ulex europaeus)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on rocks/stems/needles/spines/heather/blossoms/berries:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells on fractured lichen-flecked pale grey
//     granite/schist outcrops, gnarled woody scrub stems, wind-bleached silver deadwood juniper tips
//     & waxy powder-blue juniper berries; crisp spiky needle/spine/floret ASCII cutouts (ZERO circular
//     '@' bubbles!) on wind-sculpted prostrate Juniper cushions, fiercely spiny emerald Gorse bushes,
//     blazing golden-yellow Gorse pea blooms, upright magenta/lilac Heather flower spires & golden
//     moorland tussock grass!
//   - Authentic Upland Foothill Scrub Ecology (matching photos 9178-9187.jpg):
//       * Prostrate Dwarf Juniper (Juniperus communis subsp. nana): Tiered, multi-lobed, wind-sheared
//         dark olive-emerald conifer needle cushions hugging fractured pale granite slabs, exposing
//         gnarled reddish-brown stems & bleached silver-grey deadwood twigs on the windward shoulder,
//         studded with waxy glaucous blue-indigo juniper berries (9178, 9181, 9186.jpg).
//       * Common Gorse (Ulex europaeus): Compact, fiercely thorny dark-green woody scrub bursting with
//         vivid golden-yellow pea-shaped blossoms in Spring & Late Summer/Autumn, rooting cleanly into
//         steep rocky foothill crevices (9179, 9182, 9184, 9185.jpg).
//       * Ling & Bell Heather (Calluna vulgaris & Erica cinerea): Low undulating fine-scaled evergreen
//         cushions sending up dense upright spires of magenta-crimson & soft lilac-purple bells in
//         Summer/Early Autumn before warming into rich russet-bronze in Autumn/Winter (9179, 9180, 9183, 9185, 9187.jpg).
//   - 4 Distinct Steep Foothill Forms (+ Cleanly Spaced All 4 Moor Showcase):
//       1. Foothill Tapestry (Default): Iconic mixed rocky shoulder pairing wind-sculpted Juniper,
//          blazing golden Gorse & magenta-lilac Heather around lichen-flecked granite boulders!
//       2. Juniper Cushion: Monumental wind-sheared prostrate dark-green Juniper draping over granite slabs.
//       3. Crag Gorse: Compact fiercely spiny golden-blossoming Gorse clinging to a fractured rocky crag.
//       4. Heather Moor: Billowing lilac-purple & magenta Heather cushions with golden moorland tussocks.

export type FoothillScrubView = 'all' | 'tapestry' | 'juniper' | 'gorse' | 'heather';
export type FoothillScrubWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type FoothillScrubTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type FoothillScrubCamPreset = 'hero' | 'blooms' | 'juniper' | 'top';
export type FoothillScrubAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface FoothillScrubLabState {
  seed: number;
  view: FoothillScrubView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: FoothillScrubWeather;
  timePreset: FoothillScrubTimePreset;
  camPreset: FoothillScrubCamPreset;
  asciiMode: FoothillScrubAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  stemCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = fractured lichen-flecked granite rock / gnarled woody scrub stems / silver deadwood
//                          1 = Dwarf Juniper spiky evergreen conifer needle tufts (olive-emerald -> winter bronze tip)
//                          2 = Common Gorse fiercely spiny emerald shoots (variant < 0.75) & moorland tussock grass (variant >= 0.75)
//                          3 = Heather fine-scaled evergreen woody cushion foliage (deep pine -> russet-copper winter)
//                          4 = Common Gorse vibrant golden-yellow pea blossoms (Spring peak + Autumn secondary bloom)
//                          5 = Heather upright magenta-crimson & lilac-purple flower spires (Summer/Autumn -> russet dry winter)
//                          6 = Waxy glaucous powder-blue / indigo Juniper berries (Late Summer -> Winter)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const FOOTHILL_SCRUB_STRIDE = 15;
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

function cross3(
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number
): [number, number, number] {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

function tangentFrame(dx: number, dy: number, dz: number): {
  u: [number, number, number];
  v: [number, number, number];
} {
  const ref: [number, number, number] = Math.abs(dy) < 0.92 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize3(...cross3(ref[0], ref[1], ref[2], dx, dy, dz));
  const v = normalize3(...cross3(dx, dy, dz, u[0], u[1], u[2]));
  return { u, v };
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

export interface GeneratedFoothillScrubCloud {
  data: Float32Array;
  pointCount: number;
  stemCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  bloomTarget: [number, number, number];
  juniperTarget: [number, number, number];
}

export function generateLowFoothillScrub(seed: number, view: FoothillScrubView): GeneratedFoothillScrubCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let stemCount = 0;

  // Crisp dense detail solo (~165k-230k pts), buttery mobile 60 FPS in All 4 Moor (~460k pts)
  const dens = view === 'all' ? 0.42 : (view === 'tapestry' ? 0.85 : 1.0);

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variant);
  };

  interface WoodNode {
    x: number; y: number; z: number;
    r: number; flex: number;
  }

  // ===========================================================================
  // 1. WEATHERED LICHEN-FLECKED GRANITE / SCHIST FOOTHILL ROCK SLABS (9178, 9181, 9183.jpg!)
  //    Angular fractured upland granite with pale-grey mineral facets, dark crevices & chartreuse crustose lichen!
  // ===========================================================================
  const emitGraniteSlab = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    yaw: number, tiltZ: number, ptBudget: number
  ) => {
    const nPts = Math.round(ptBudget * dens);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ctilt = Math.cos(tiltZ), stilt = Math.sin(tiltZ);
    const golden = 2.39996323;

    for (let i = 0; i < nPts; i++) {
      // Fibonacci hemisphere + side skirt distribution -> completely solid rock face with ZERO pinholes!
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.18, -0.22, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.08;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      // Angular stratified rock cleavage planes (fractured granite/schist facets like 9178, 9181.jpg!)
      const n1 = fbm3(cx + sx * 1.9, cy + sy * 2.4, cz + sz * 1.9);
      const n2 = fbm3(cx + sx * 4.5 + 7.1, cy + sy * 5.2, cz + sz * 4.5 - 3.3);
      const strata = Math.sin(sy * 8.5 + n1 * 3.8) * 0.07;
      const facet = 0.80 + 0.34 * n1 + 0.14 * (n2 - 0.5) + strata;
      // Flatten top slightly like weathered mountain slab
      const syFlat = sy > 0 ? Math.pow(sy, 0.78) : sy * 0.45;

      let lx = sx * rx * facet;
      let ly = syFlat * ry * facet;
      let lz = sz * rz * facet;

      // Apply slope tilt then yaw
      const lxT = lx * ctilt - ly * stilt;
      const lyT = lx * stilt + ly * ctilt;
      const wx = cx + lxT * cyaw - lz * syaw;
      const wy = cy + lyT;
      const wz = cz + lxT * syaw + lz * cyaw;
      if (wy < -0.06) continue;

      let [nx, ny, nz] = normalize3(sx / Math.max(0.25, rx), Math.max(0.10, syFlat / Math.max(0.2, ry)), sz / Math.max(0.25, rz));
      const nxT = nx * ctilt - ny * stilt;
      const nyT = nx * stilt + ny * ctilt;
      [nx, ny, nz] = normalize3(nxT * cyaw - nz * syaw, nyT, nxT * syaw + nz * cyaw);

      const crack = clamp(Math.abs(Math.sin(sy * 12.0 + n1 * 6.0 + n2 * 3.0)) / 0.30, 0, 1);
      const lichen = fbm3(wx * 2.4 - 4.1, wy * 2.4 + 2.2, wz * 2.4 + 6.3);
      const isChartreuseLichen = ny > 0.36 && lichen > 0.56 && crack > 0.35;
      const grain = 0.86 + rng() * 0.24;

      let r: number, g: number, b: number, glyphId: number;
      if (isChartreuseLichen) {
        // Signature yellow-green map lichen (Rhizocarpon geographicum) on highland granite (9181.jpg!)
        const lMix = clamp((lichen - 0.56) * 2.6, 0.25, 0.85);
        r = mix(0.36, 0.46, lMix) * grain;
        g = mix(0.38, 0.52, lMix) * grain;
        b = mix(0.32, 0.16, lMix) * grain;
        glyphId = 3;
      } else {
        // Cool weathered pale mountain granite / slate with deep dark joint crevices
        const rockShade = mix(0.14, 0.52, crack * 0.65 + n2 * 0.35);
        const warmIron = clamp((n1 - 0.52) * 1.4, 0, 0.25);
        r = (rockShade + warmIron * 0.16) * grain;
        g = (rockShade + warmIron * 0.08) * grain;
        b = (rockShade * 1.04 - warmIron * 0.06) * grain;
        glyphId = crack < 0.34 ? 7 : (n2 > 0.55 ? 2 : 3);
      }

      pushPt(wx, wy, wz, nx, ny, nz, r, g, b, 0, glyphId, rRange(0.048, 0.062), 0, rng(), mix(0.45, 0.72, crack));
    }
  };

  // ===========================================================================
  // 2. GNARLED WOODY FOOTHILL SCRUB STEMS & WIND-BLEACHED SILVER DEADWOOD (9178.jpg!)
  // ===========================================================================
  const emitWoodStem = (nodes: WoodNode[], style: 'juniper' | 'silverDead' | 'gorseWood' | 'heatherWood') => {
    if (nodes.length < 2) return;
    stemCount++;

    const invDens = 1.0 / Math.sqrt(Math.max(0.45, dens));
    const stepL = (style === 'heatherWood' ? 0.022 : 0.020) * invDens;
    const ptSize = style === 'heatherWood' ? 0.022 : (style === 'silverDead' ? 0.028 : 0.030);
    const stepC = 0.024 * invDens;

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s], b = nodes[s + 1];
      const segDx = b.x - a.x, segDy = b.y - a.y, segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.006) continue;
      const [dx, dy, dz] = [segDx / segLen, segDy / segLen, segDz / segLen];
      const { u, v } = tangentFrame(dx, dy, dz);

      const subSteps = Math.max(1, Math.ceil(segLen / stepL));
      for (let k = 0; k < subSteps; k++) {
        const t = k / subSteps;
        const cx = a.x + segDx * t;
        const cy = a.y + segDy * t;
        const cz = a.z + segDz * t;
        const rad = mix(a.r, b.r, t);
        const flex = mix(a.flex, b.flex, t);

        const circ = 2 * Math.PI * Math.max(rad, 0.005);
        const around = Math.max(4, Math.min(10, Math.ceil(circ / stepC)));
        const ringPhase = (s * 11 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.16;
          const axJ = (rng() - 0.5) * stepL * 0.85;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const px = cx + dx * axJ + nx * rad;
          const py = cy + dy * axJ + ny * rad;
          const pz = cz + dz * axJ + nz * rad;
          if (py < -0.04) continue;

          const n = 0.86 + rng() * 0.24;
          let r: number, g: number, bCol: number, glyphId = 3, satin = 0.56;
          if (style === 'silverDead') {
            // Iconic wind-bleached silvery-grey twisted dead juniper branches on exposed windward edge (9178.jpg!)
            r = 0.52 * n; g = 0.50 * n; bCol = 0.46 * n;
            glyphId = 7; satin = 0.72;
          } else if (style === 'juniper') {
            // Shreddy reddish-brown / cinnamon-grey juniper bark
            const ridge = clamp(Math.abs(Math.sin(ang * 5.0 + s * 1.3)) / 0.45, 0, 1);
            r = mix(0.14, 0.34, ridge) * n;
            g = mix(0.09, 0.22, ridge) * n;
            bCol = mix(0.06, 0.14, ridge) * n;
            glyphId = ridge < 0.36 ? 7 : 3; satin = 0.52;
          } else if (style === 'gorseWood') {
            // Fibrous grey-brown woody base transitioning to dark furrowed green spine-shoots
            const greenUp = clamp((cy - 0.25) * 1.4, 0, 1);
            r = mix(0.24, 0.08, greenUp) * n;
            g = mix(0.20, 0.26, greenUp) * n;
            bCol = mix(0.13, 0.06, greenUp) * n;
            satin = 0.62;
          } else {
            // Dark gnarled peaty brown Heather twigs
            r = 0.16 * n; g = 0.11 * n; bCol = 0.08 * n;
            satin = 0.48;
          }

          pushPt(px, py, pz, nx, ny, nz, r, g, bCol, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), satin);
        }
      }
    }
  };

  // ===========================================================================
  // 3. SPECIES-SPECIFIC BUILDERS (ZERO CIRCULAR '@' BUBBLES ON FOLIAGE!)
  // ===========================================================================

  // 3A. WIND-SCULPTED PROSTRATE DWARF JUNIPER CUSHION (Juniperus communis subsp. nana — 9178, 9181, 9186.jpg!)
  //     Tiered, ruffled dark olive-emerald conifer needle pads flowing asymmetrically over granite slabs!
  const buildJuniperCushion = (
    ox: number, oy: number, oz: number,
    rx: number, ry: number, rz: number,
    windDx: number, windDz: number,
    slopeTiltX = 0.0,
    withSilverDeadwood = true
  ) => {
    const [wdx, , wdz] = normalize3(windDx, 0, windDz);

    // 1. Gnarled prostrate woody skeleton + exposed wind-bleached silver deadwood tips on windward shoulder (9178.jpg!)
    const nBranches = Math.round(14 * Math.sqrt(dens));
    const padCenters: Array<{ x: number; y: number; z: number; nx: number; ny: number; nz: number; light: number; flex: number }> = [];

    for (let b = 0; b < nBranches; b++) {
      const a = (b / nBranches) * Math.PI * 2 + rRange(-0.28, 0.28);
      const ca = Math.cos(a), sa = Math.sin(a);
      // Wind-sheared asymmetry: shorter & lower on windward side, longer cascading apron downwind!
      const downwind = ca * wdx + sa * wdz;
      const reach = mix(0.76, 1.24, downwind * 0.5 + 0.5) * rRange(0.84, 1.12);
      const lenX = rx * reach, lenZ = rz * reach;

      const nodes: WoodNode[] = [];
      for (let s = 0; s <= 5; s++) {
        const t = s / 5;
        const bx = ox + ca * (lenX * t) + Math.sin(t * Math.PI) * sa * 0.16;
        const bz = oz + sa * (lenZ * t) - Math.sin(t * Math.PI) * ca * 0.16;
        const arch = Math.sin(Math.pow(t, 0.72) * Math.PI) * ry * mix(0.70, 1.08, downwind * 0.5 + 0.5);
        const slopeDrop = (bx - ox) * slopeTiltX;
        const by = Math.max(0.03, oy + arch + slopeDrop - t * 0.08);
        nodes.push({ x: bx, y: by, z: bz, r: mix(0.034, 0.008, t), flex: t * 0.22 });
        if (s >= 2) {
          const [cnx, cny, cnz] = normalize3(ca * t, 0.78, sa * t);
          padCenters.push({ x: bx, y: by, z: bz, nx: cnx, ny: cny, nz: cnz, light: clamp(0.32 + 0.58 * (by - oy) / Math.max(0.3, ry), 0.15, 0.96), flex: t * 0.22 });
        }
      }
      emitWoodStem(nodes, 'juniper');

      // Wind-bleached twisted silver deadwood twigs poking naturally from the windward rim (9178.jpg!)
      if (withSilverDeadwood && downwind < -0.25 && b % 2 === 0) {
        const dn: WoodNode[] = [];
        const dBaseX = ox + ca * rx * 0.55;
        const dBaseZ = oz + sa * rz * 0.55;
        const dBaseY = oy + ry * 0.62 + (dBaseX - ox) * slopeTiltX;
        for (let k = 0; k <= 4; k++) {
          const t = k / 4;
          dn.push({
            x: dBaseX + ca * (0.48 * t) + Math.sin(t * 4.5 + b) * 0.08,
            y: dBaseY + 0.18 * t - t * t * 0.12,
            z: dBaseZ + sa * (0.48 * t) + Math.cos(t * 4.2 + b) * 0.08,
            r: mix(0.018, 0.005, t), flex: t * 0.12
          });
        }
        emitWoodStem(dn, 'silverDead');
      }
    }

    // 2. Sculpted Multi-Lobed Tiered Conifer Needle Cushion (9178, 9181, 9186.jpg!)
    //    Built from dense overlapping sub-pillows with deep dark shaded pine crevices & crisp spiky needle tips!
    const nTufts = Math.round(3100 * dens * clamp((rx * rz) / 2.2, 0.45, 1.5));
    const needleGlyphs = [2, 3, 4, 8, 9, 14, 15]; // W M % * + v ^ (spiky scale-needles, ZERO '@' bubbles!)
    const golden = 2.39996323;

    for (let i = 0; i < nTufts; i++) {
      const rf = Math.sqrt((i + rng()) / nTufts);
      const ang = i * golden + (rng() - 0.5) * 0.12;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const downwind = ca * wdx + sa * wdz;

      // Irregular multi-lobed ruffled pillow footprint (matching 9178, 9181.jpg!)
      const lobe = 1.0 + 0.18 * Math.sin(ang * 3.0 + ox) + 0.12 * Math.cos(ang * 5.0 - oz);
      const windStretch = mix(0.80, 1.22, downwind * 0.5 + 0.5);
      const wx = ox + ca * rx * rf * lobe * windStretch;
      const wz = oz + sa * rz * rf * lobe * windStretch;

      // Multi-tiered bumpy conifer sub-cushions (deep crevices between overlapping juniper boughs!)
      const boughWave = fbm3(wx * 2.1 + 1.4, 0.5, wz * 2.1 - 2.3);
      const microTuft = fbm3(wx * 5.2 - 3.1, 1.2, wz * 5.2 + 4.7);
      const dome = Math.pow(Math.max(0, Math.cos(rf * Math.PI * 0.5)), 0.72);
      const windCrest = mix(0.84, 1.12, clamp(0.5 - downwind * 0.45, 0.15, 0.95));
      const slopeDrop = (wx - ox) * slopeTiltX;
      const wy = Math.max(0.03, oy + dome * ry * windCrest * (0.66 + 0.52 * boughWave) + (microTuft - 0.5) * 0.10 + slopeDrop);

      const [nx, ny, nz] = normalize3(ca * rf * 0.65 + (microTuft - 0.5) * 0.4, mix(0.95, 0.35, rf), sa * rf * 0.65 + (boughWave - 0.5) * 0.4);
      // Strong 3D bough-crevice ambient occlusion so juniper reads as deeply textured layered conifer pads (9181.jpg!)
      const creviceAO = clamp(0.10 + 0.52 * boughWave + 0.38 * dome * microTuft, 0.06, 0.99);
      const hueVar = rng();
      const flex = clamp(0.06 + 0.22 * rf, 0.04, 0.30);
      const pSeed = rng();

      // Emit a crisp 6-point spiky juniper needle rosette per tuft:
      // 1 deep dark pine shadow core + 5 spiky upturned olive-emerald conifer needle tips!
      const coreT = clamp(Math.pow(creviceAO, 2.25) * 0.42, 0, 1);
      pushPt(wx, wy - 0.03, wz, nx, ny, nz,
        mix(0.008, 0.055, coreT), mix(0.022, 0.105, coreT), mix(0.005, 0.026, coreT),
        1, 3, rRange(0.072, 0.094), flex, pSeed, 0.18);

      for (let k = 0; k < 5; k++) {
        const ka = k * 1.2566 + rng() * 0.45;
        const kr = rRange(0.032, 0.078);
        const kx = wx + Math.cos(ka) * kr + wdx * 0.022;
        const ky = wy + rRange(-0.015, 0.045);
        const kz = wz + Math.sin(ka) * kr + wdz * 0.022;

        // Authentic dwarf juniper palette: deep olive-pine shadow -> warm sunlit olive-green needle tips + subtle glaucous silver needle underside (9181, 9186.jpg!)
        const shadeT = clamp(Math.pow(creviceAO, 1.78) * (0.62 + 0.38 * (k / 4)), 0, 1);
        const isSilveryGlaucous = (k === 4 && rng() < 0.28);
        const lr = (isSilveryGlaucous ? mix(0.06, 0.18, shadeT) : mix(0.018, 0.155, shadeT)) * (0.88 + hueVar * 0.22);
        const lg = (isSilveryGlaucous ? mix(0.10, 0.24, shadeT) : mix(0.038, 0.235, shadeT)) * (0.88 + hueVar * 0.22);
        const lb = (isSilveryGlaucous ? mix(0.07, 0.17, shadeT) : mix(0.008, 0.052, shadeT)) * (0.88 + hueVar * 0.22);

        pushPt(kx, ky, kz, nx, ny, nz, lr, lg, lb,
          1, needleGlyphs[(i + k) % needleGlyphs.length],
          rRange(0.048, 0.068), flex, pSeed, rng());
      }

      // Waxy dusty powder-blue / deep indigo Juniper berries nestled in sunlit outer needle pads!
      if (boughWave > 0.48 && rf < 0.86 && rng() < 0.065) {
        const nBerries = rng() < 0.5 ? 2 : 1;
        for (let jb = 0; jb < nBerries; jb++) {
          const ba = rng() * Math.PI * 2;
          pushPt(wx + Math.cos(ba) * 0.035, wy + 0.025, wz + Math.sin(ba) * 0.035,
            nx * 0.4, 0.90, nz * 0.4,
            0.14, 0.22, 0.36, 6, 0, rRange(0.028, 0.036), flex, pSeed, 0.88);
        }
      }
    }
    void padCenters;
  };

  // 3B. FIERCELY SPINY GOLDEN-FLOWERING COMMON GORSE SHRUB (Ulex europaeus — 9179, 9182, 9184, 9185.jpg!)
  //     Dense bristling dark emerald-green spiny shoots packed with glowing egg-yolk/golden-yellow pea blossoms!
  const buildGorseScrub = (
    ox: number, oy: number, oz: number,
    rad: number, height: number,
    windDx: number, windDz: number,
    shootCount: number
  ) => {
    const [wdx, , wdz] = normalize3(windDx, 0, windDz);
    const spineGlyphs = [7, 8, 9, 14, 15, 2, 3]; // | * + v ^ W M (spiky gorse needles!)
    const bloomGlyphs = [4, 8, 9, 14, 15];

    const nShoots = Math.round(shootCount * Math.sqrt(dens));
    for (let s = 0; s < nShoots; s++) {
      const a = (s / nShoots) * Math.PI * 2 + rRange(-0.34, 0.34);
      const ca = Math.cos(a), sa = Math.sin(a);
      const isCrown = (s % 3 === 0);
      const pitch = isCrown ? rRange(0.86, 1.32) : rRange(0.36, 0.82);
      const len = (isCrown ? height * rRange(0.76, 1.12) : rad * rRange(0.72, 1.06));
      const rootR = rRange(0.03, rad * 0.28);
      const sx = ox + ca * rootR, sz = oz + sa * rootR;

      const nodes: WoodNode[] = [];
      const segs = 5;
      let cx = sx, cy = oy - 0.02, cz = sz;
      let [dx, dy, dz] = normalize3(ca * Math.cos(pitch) + wdx * 0.24, Math.sin(pitch), sa * Math.cos(pitch) + wdz * 0.24);
      const segLen = len / segs;

      for (let k = 0; k <= segs; k++) {
        const t = k / segs;
        if (k > 0) {
          dx += (rng() - 0.5) * 0.26 + wdx * 0.06;
          dz += (rng() - 0.5) * 0.26 + wdz * 0.06;
          dy += (isCrown ? -0.05 : -0.10) + (rng() - 0.5) * 0.18;
          [dx, dy, dz] = normalize3(dx, clamp(dy, -0.25, 0.92), dz);
          cx += dx * segLen;
          cy = Math.max(oy + 0.04, cy + dy * segLen);
          cz += dz * segLen;
        }
        const flex = t * 0.36;
        nodes.push({ x: cx, y: cy, z: cz, r: mix(0.024, 0.006, t), flex });

        // Dense bristling emerald-green spiny gorse branchlets + golden pea blossoms along outer half (9182.jpg!)
        if (k >= 2) {
          const lightMix = clamp(0.18 + 0.45 * t + 0.37 * clamp((cy - oy) / Math.max(0.4, height), 0, 1), 0.12, 0.98);
          const pSeed = rng();
          const nSpines = Math.round((k >= 4 ? 10 : 7) * Math.sqrt(dens));
          const [cnx, cny, cnz] = normalize3(cx - ox, Math.max(0.35, cy - oy + 0.2), cz - oz);

          // Dark shadowed gorse interior core
          const coreT = clamp(Math.pow(lightMix, 2.10) * 0.42, 0, 1);
          pushPt(cx, cy, cz, cnx, cny, cnz,
            mix(0.006, 0.045, coreT), mix(0.020, 0.115, coreT), mix(0.004, 0.022, coreT),
            2, 3, 0.072, flex, pSeed, 0.15);

          for (let sp = 0; sp < nSpines; sp++) {
            const sa2 = sp * 2.39996 + rng() * 0.4;
            const el = rRange(-0.25, 0.95);
            const spLen = rRange(0.08, 0.20);
            const sdx = Math.cos(sa2) * Math.cos(el);
            const sdy = Math.sin(el);
            const sdz = Math.sin(sa2) * Math.cos(el);
            const hue = rng();

            // 2 points along each stiff green gorse spine (dark pine base -> bright spiny olive tip!)
            for (let m = 0; m < 2; m++) {
              const tm = (m + 0.5) / 2;
              const px = cx + sdx * (tm * spLen);
              const py = Math.max(oy + 0.03, cy + sdy * (tm * spLen));
              const pz = cz + sdz * (tm * spLen);
              const sh = clamp(Math.pow(lightMix, 1.65) * (0.58 + 0.42 * tm), 0, 1);
              pushPt(px, py, pz, cnx, cny, cnz,
                mix(0.010, 0.105, sh) * (0.86 + hue * 0.24),
                mix(0.032, 0.245, sh) * (0.88 + hue * 0.22),
                mix(0.006, 0.040, sh) * (0.86 + hue * 0.24),
                2, spineGlyphs[(sp + m) % spineGlyphs.length],
                m === 0 ? 0.056 : 0.042, flex, pSeed, 0.45);
            }

            // Blazing golden-yellow pea-shaped Gorse blossoms clustered tightly along the spiny green shoots (9182, 9185.jpg!)
            if (k >= 3 && rng() < 0.62) {
              const bDist = spLen * rRange(0.65, 1.15);
              const bx = cx + sdx * bDist;
              const by = Math.max(oy + 0.05, cy + sdy * bDist + 0.015);
              const bz = cz + sdz * bDist;
              const warmGold = rng();
              // Rich egg-yolk / warm saffron-golden gorse yellow (survives tonemapping vividly!)
              for (let fl = 0; fl < 3; fl++) {
                const fa = fl * 2.1 + rng() * 0.5;
                const fr = fl === 0 ? 0.0 : 0.026;
                pushPt(bx + Math.cos(fa) * fr, by + (fl === 0 ? 0.012 : 0.0), bz + Math.sin(fa) * fr,
                  cnx * 0.5, 0.88, cnz * 0.5,
                  mix(0.98, 1.00, warmGold),
                  mix(0.62, 0.80, warmGold),
                  mix(0.015, 0.05, warmGold),
                  4, bloomGlyphs[(sp + fl) % bloomGlyphs.length],
                  fl === 0 ? 0.048 : 0.038, flex, pSeed, warmGold);
              }
            }
          }
        }
      }
      emitWoodStem(nodes, 'gorseWood');
    }
  };

  // 3C. BILLOWING PURPLE-MAGENTA & LILAC HEATHER CUSHIONS (Calluna vulgaris & Erica cinerea — 9179, 9180, 9183, 9185, 9187.jpg!)
  //     Low fine-scaled woody evergreen pillows bristling with dense upright violet-pink & magenta-crimson flower spires!
  const buildHeatherCushion = (
    ox: number, oy: number, oz: number,
    rx: number, ry: number, rz: number,
    slopeTiltX = 0.0,
    isBellHeatherCrimson = false
  ) => {
    const nSpires = Math.round(920 * dens * clamp((rx * rz) / 1.4, 0.45, 1.6));
    const golden = 2.39996323;
    const leafGlyphs = [2, 3, 4, 8, 9, 14];
    const spireGlyphs = [4, 7, 8, 9, 14, 15];

    // Gnarled hidden peaty heather rootstock twigs beneath cushion rim
    for (let w = 0; w < 8; w++) {
      const a = (w / 8) * Math.PI * 2 + rng() * 0.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      emitWoodStem([
        { x: ox + ca * 0.05, y: oy - 0.02, z: oz + sa * 0.05, r: 0.018, flex: 0.0 },
        { x: ox + ca * rx * 0.55, y: oy + ry * 0.22 + (ca * rx * 0.55) * slopeTiltX, z: oz + sa * rz * 0.55, r: 0.011, flex: 0.08 },
        { x: ox + ca * rx * 0.92, y: Math.max(0.03, oy + ry * 0.14 + (ca * rx * 0.92) * slopeTiltX), z: oz + sa * rz * 0.92, r: 0.006, flex: 0.18 },
      ], 'heatherWood');
    }

    for (let i = 0; i < nSpires; i++) {
      const rf = Math.sqrt((i + rng()) / nSpires);
      const ang = i * golden + (rng() - 0.5) * 0.14;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const lobe = 1.0 + 0.22 * Math.sin(ang * 3.0 + ox * 1.7) + 0.14 * Math.cos(ang * 5.0 - oz * 1.3);
      const wx = ox + ca * rx * rf * lobe;
      const wz = oz + sa * rz * rf * lobe;

      const clumping = fbm3(wx * 2.6 + 2.3, 0.5, wz * 2.6 - 1.9);
      const dome = Math.pow(Math.max(0, Math.cos(rf * Math.PI * 0.5)), 0.78);
      const slopeDrop = (wx - ox) * slopeTiltX;
      const baseH = Math.max(0.02, oy + dome * ry * (0.58 + 0.52 * clumping) + slopeDrop);

      const [nx, ny, nz] = normalize3(ca * rf * 0.45, mix(0.96, 0.45, rf), sa * rf * 0.45);
      const ao = clamp(0.14 + 0.46 * clumping + 0.40 * dome, 0.10, 0.98);
      const flex = clamp(0.10 + 0.34 * dome, 0.08, 0.46);
      const pSeed = rng();
      const colorMix = rng();

      // 1. Fine-scaled deep evergreen-bronze Heather foliage cushion beneath the flower spires (3 pts)
      for (let f = 0; f < 3; f++) {
        const fa = f * 2.1 + rng() * 0.5;
        const fd = f === 0 ? 0.0 : 0.042;
        const sh = clamp(Math.pow(ao, 1.90) * (f === 0 ? 0.52 : 0.92), 0, 1);
        pushPt(wx + Math.cos(fa) * fd, baseH - (f === 0 ? 0.03 : 0.0), wz + Math.sin(fa) * fd,
          nx, ny, nz,
          mix(0.015, 0.105, sh), mix(0.025, 0.165, sh), mix(0.010, 0.048, sh),
          3, leafGlyphs[(i + f) % leafGlyphs.length],
          f === 0 ? 0.068 : 0.052, flex * 0.7, pSeed, colorMix);
      }

      // 2. Upright Heather Flower Spire (4 vertical bell-florets rising 14-26cm straight out of the cushion — 9180, 9183, 9185.jpg!)
      if (clumping > 0.30 || rng() < 0.72) {
        const spireH = rRange(0.13, 0.26) * (0.72 + 0.40 * dome);
        const leanX = ca * rf * 0.06 + (rng() - 0.5) * 0.05;
        const leanZ = sa * rf * 0.06 + (rng() - 0.5) * 0.05;

        // Authentic heather bloom palette:
        //   Bell Heather (Erica cinerea): rich vibrant magenta-crimson / deep heather pink (9179, 9185.jpg!)
        //   Ling Heather (Calluna vulgaris): soft luminous lilac-pink / misty violet-purple (9180, 9183.jpg!)
        const isCrimson = isBellHeatherCrimson ? (colorMix > 0.25) : (colorMix > 0.68);
        const baseR = isCrimson ? mix(0.74, 0.94, colorMix) : mix(0.62, 0.84, colorMix);
        const baseG = isCrimson ? mix(0.08, 0.24, colorMix) : mix(0.24, 0.42, colorMix);
        const baseB = isCrimson ? mix(0.46, 0.66, colorMix) : mix(0.62, 0.82, colorMix);

        for (let k = 0; k < 4; k++) {
          const tf = (k + 0.35) / 4.0;
          const sx = wx + leanX * tf;
          const sy = baseH + 0.015 + tf * spireH;
          const sz = wz + leanZ * tf;
          const tipBright = mix(0.76, 1.06, tf);
          pushPt(sx, sy, sz, nx * 0.5, 0.88, nz * 0.5,
            baseR * tipBright, baseG * tipBright, baseB * tipBright,
            5, spireGlyphs[(i + k) % spireGlyphs.length],
            mix(0.044, 0.030, tf), clamp(flex + tf * 0.16, 0.12, 0.62), pSeed, colorMix);
        }
      }
    }
  };

  // 3D. GOLDEN MOORLAND TUSSOCK GRASS (Molinia / upland fescue tufts like 9183, 9186.jpg!)
  const emitMoorlandTussock = (cx: number, cy: number, cz: number, rad: number, height: number, blades: number) => {
    const nBlades = Math.round(blades * dens);
    for (let i = 0; i < nBlades; i++) {
      const a = rng() * Math.PI * 2;
      const rf = Math.sqrt(rng()) * rad;
      const bx = cx + Math.cos(a) * rf;
      const bz = cz + Math.sin(a) * rf;
      const h = height * rRange(0.55, 1.15);
      const arch = rRange(0.14, 0.36);
      const hue = rng();
      const pSeed = rng();
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const px = bx + Math.cos(a) * (t * t * arch);
        const py = Math.max(0.02, cy + Math.sin(t * Math.PI * 0.65) * h);
        const pz = bz + Math.sin(a) * (t * t * arch);
        const sh = mix(0.48, 1.10, t);
        // variant >= 0.80 identifies moorland tussock grass so shader shifts it golden-buff in Autumn/Winter!
        pushPt(px, py, pz, Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3,
          mix(0.14, 0.30, hue) * sh, mix(0.24, 0.34, hue) * sh, mix(0.04, 0.08, hue) * sh,
          2, k === 5 ? 14 : 7, 0.024, t * 0.62, pSeed, 0.88);
      }
    }
  };

  // ===========================================================================
  // 4. ASSEMBLE THE 4 DISTINCT FOOTHILL SCRUB FORMS (+ ALL 4 MOOR SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.68, centerZ = 0, radius = 3.2;
  let bloomTarget: [number, number, number] = [0.65, 0.72, 0.55];
  let juniperTarget: [number, number, number] = [-0.85, 0.58, 0.35];

  const buildFoothillTapestry = (cx: number, cz: number) => {
    // Iconic steep rocky foothill shoulder pairing wind-sculpted Juniper, blazing golden Gorse & purple Heather (9179, 9185, 9187.jpg!)
    emitGraniteSlab(cx - 0.85, 0.14, cz - 0.45, 1.25, 0.72, 0.95, 0.25, -0.22, 2600);
    emitGraniteSlab(cx + 0.95, 0.06, cz + 0.55, 0.85, 0.48, 0.72, -0.40, -0.18, 1500);
    // Wind-sculpted Juniper cushion draping over the left granite slab
    buildJuniperCushion(cx - 1.05, 0.20, cz - 0.10, 1.38, 0.68, 1.18, 0.85, 0.35, -0.14, true);
    // Compact blazing golden Common Gorse anchoring the upper center-right rock fissure
    buildGorseScrub(cx + 0.42, 0.10, cz - 0.35, 1.25, 1.32, 0.78, 0.42, 34);
    // Billowing Bell Heather (magenta-crimson) & Ling Heather (lilac-purple) pillows spilling down the foreground shoulder!
    buildHeatherCushion(cx + 0.95, 0.06, cz + 0.45, 1.15, 0.54, 0.95, -0.12, true);
    buildHeatherCushion(cx - 0.18, 0.04, cz + 0.92, 1.12, 0.48, 0.88, -0.10, false);
    // Golden moorland tussock grass anchoring the rocky crevices
    emitMoorlandTussock(cx + 0.25, 0.02, cz + 1.25, 0.32, 0.48, 28);
    emitMoorlandTussock(cx - 1.65, 0.02, cz + 0.72, 0.28, 0.44, 24);
  };

  const buildJuniperOutcrop = (cx: number, cz: number) => {
    // Monumental prostrate wind-sculpted Juniper cushions clinging to layered pale granite slabs (9178, 9181, 9186.jpg!)
    emitGraniteSlab(cx - 0.65, 0.18, cz - 0.28, 1.55, 0.82, 1.15, 0.18, -0.26, 3200);
    emitGraniteSlab(cx + 1.10, 0.08, cz + 0.42, 0.98, 0.50, 0.78, -0.35, -0.20, 1800);
    emitGraniteSlab(cx - 0.15, 0.04, cz + 1.15, 0.62, 0.32, 0.48, 0.65, -0.12, 950);
    buildJuniperCushion(cx - 0.22, 0.24, cz - 0.08, 1.75, 0.82, 1.48, 0.92, 0.28, -0.18, true);
    buildJuniperCushion(cx + 1.32, 0.08, cz + 0.22, 1.05, 0.56, 0.92, 0.92, 0.28, -0.16, false);
    // Subtle tuck of dwarf golden gorse & wiry tussock grass emerging from the rocky edge (exact 9178.jpg detail!)
    buildGorseScrub(cx - 1.42, 0.10, cz + 0.48, 0.55, 0.64, 0.85, 0.30, 12);
    emitMoorlandTussock(cx + 0.45, 0.02, cz + 1.18, 0.36, 0.46, 30);
    emitMoorlandTussock(cx - 1.55, 0.02, cz - 0.65, 0.30, 0.42, 22);
  };

  const buildCragGorse = (cx: number, cz: number) => {
    // Compact fiercely spiny golden-yellow Gorse bushes clinging to a steep fractured crag (9182, 9184.jpg!)
    emitGraniteSlab(cx - 0.35, 0.26, cz - 0.55, 1.65, 1.05, 1.08, 0.12, -0.32, 3400);
    emitGraniteSlab(cx + 0.95, 0.10, cz + 0.35, 0.88, 0.52, 0.72, -0.45, -0.22, 1600);
    buildGorseScrub(cx - 0.15, 0.34, cz - 0.22, 1.35, 1.52, 0.82, 0.45, 42);
    buildGorseScrub(cx + 0.92, 0.12, cz + 0.38, 1.05, 1.12, 0.80, 0.48, 28);
    buildGorseScrub(cx - 1.15, 0.10, cz + 0.48, 0.92, 0.96, 0.76, 0.50, 22);
    // Small splash of magenta Bell Heather clinging in the foreground rock pocket (9179.jpg!)
    buildHeatherCushion(cx - 0.42, 0.06, cz + 0.98, 0.85, 0.42, 0.72, -0.14, true);
    emitMoorlandTussock(cx + 1.35, 0.02, cz - 0.38, 0.30, 0.46, 24);
  };

  const buildHeatherMoor = (cx: number, cz: number) => {
    // Sweeping upland moorland shoulder of purple-lilac & magenta Heather pillows + pale boulders + golden tussocks (9180, 9183.jpg!)
    emitGraniteSlab(cx - 0.95, 0.22, cz - 0.38, 1.32, 0.84, 0.96, 0.28, -0.24, 2800);
    emitGraniteSlab(cx + 0.88, 0.08, cz + 0.75, 0.78, 0.44, 0.62, -0.52, -0.16, 1400);
    buildHeatherCushion(cx + 0.22, 0.14, cz - 0.32, 1.55, 0.68, 1.28, -0.16, false);
    buildHeatherCushion(cx - 0.85, 0.08, cz + 0.68, 1.28, 0.56, 1.08, -0.14, true);
    buildHeatherCushion(cx + 1.18, 0.06, cz + 0.35, 1.08, 0.50, 0.95, -0.14, false);
    // Small dark-green juniper apron tucked behind the granite boulder
    buildJuniperCushion(cx - 1.38, 0.16, cz - 0.68, 0.92, 0.48, 0.78, 0.85, 0.30, -0.16, false);
    // Golden highland moorland grass tussocks (9183.jpg!)
    emitMoorlandTussock(cx + 0.15, 0.02, cz + 0.95, 0.38, 0.56, 36);
    emitMoorlandTussock(cx + 1.48, 0.02, cz - 0.55, 0.34, 0.52, 30);
    emitMoorlandTussock(cx - 0.25, 0.02, cz - 1.25, 0.30, 0.48, 26);
  };

  if (view === 'tapestry') {
    buildFoothillTapestry(0, 0);
    centerX = 0.0; centerY = 0.62; centerZ = 0.15; radius = 2.95;
    bloomTarget = [0.55, 0.72, 0.35];
    juniperTarget = [-0.95, 0.58, 0.15];
  } else if (view === 'juniper') {
    buildJuniperOutcrop(0, 0);
    centerX = 0.08; centerY = 0.58; centerZ = 0.08; radius = 3.05;
    bloomTarget = [-1.25, 0.42, 0.52];
    juniperTarget = [-0.15, 0.62, 0.35];
  } else if (view === 'gorse') {
    buildCragGorse(0, 0);
    centerX = 0.0; centerY = 0.85; centerZ = 0.08; radius = 3.10;
    bloomTarget = [0.15, 1.05, 0.45];
    juniperTarget = [-0.35, 0.48, 0.88];
  } else if (view === 'heather') {
    buildHeatherMoor(0, 0);
    centerX = 0.08; centerY = 0.54; centerZ = 0.08; radius = 3.15;
    bloomTarget = [0.18, 0.64, 0.42];
    juniperTarget = [-0.95, 0.52, 0.15];
  } else {
    buildFoothillTapestry(-4.15, 2.35);
    buildJuniperOutcrop(4.15, 2.35);
    buildCragGorse(-4.15, -2.95);
    buildHeatherMoor(4.15, -2.95);
    centerX = 0.0; centerY = 0.68; centerZ = -0.25; radius = 7.6;
    bloomTarget = [-3.65, 0.72, 2.65];
    juniperTarget = [4.05, 0.62, 2.55];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / FOOTHILL_SCRUB_STRIDE,
    stemCount,
    centerX,
    centerY,
    centerZ,
    radius,
    bloomTarget,
    juniperTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Upland Moorland Sky, Stony Foothill Ground & Pure 3D ASCII Scrub!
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
  vec3 sky = mix(uHorizonCol, uZenithCol, pow(up, 0.55));

  if (rd.y > 0.03) {
    vec2 cp = rd.xz / (rd.y + 0.18) * 0.85 + vec2(uTime * 0.012, uTime * 0.004);
    float c = noise2(cp) * 0.62 + noise2(cp * 2.3 + vec2(4.1, 7.3)) * 0.38;
    float cov = smoothstep(mix(0.54, 0.30, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.95, 0.96, 0.99), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 22.0) * 0.32 + pow(sunDot, 280.0) * 1.4) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.08, 0.09, 0.06), clamp(-rd.y * 4.0, 0.0, 1.0));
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
  if (r > 32.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.42);
  float n2 = noise2(vWorldPos.xz * 2.4);
  float scree = noise2(vWorldPos.xz * 14.0);

  float aut = smoothstep(0.56, 0.78, uSeason) * (1.0 - smoothstep(0.88, 0.96, uSeason));
  float win = clamp(smoothstep(0.82, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  // Rocky upland scree & peaty moorland turf (matching 9178, 9183, 9186.jpg!)
  vec3 peatyGrass  = mix(vec3(0.09, 0.19, 0.055), vec3(0.24, 0.28, 0.08), n1 * 0.6 + scree * 0.4);
  vec3 graniteGrit = mix(vec3(0.22, 0.21, 0.19), vec3(0.42, 0.40, 0.37), n2 * 0.55 + scree * 0.45);
  vec3 col = mix(peatyGrass, graniteGrit, smoothstep(0.38, 0.78, n2) * 0.56);

  vec3 autumnMoor = mix(vec3(0.26, 0.18, 0.08), vec3(0.42, 0.28, 0.10), n2);
  col = mix(col, autumnMoor, aut * 0.58);
  col = mix(col, vec3(0.18, 0.16, 0.13), win * 0.52);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.74, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  float dapple = 0.74 + 0.26 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.55 + vec2(3.1, -2.4)));
  float contactAo = 1.0 - (1.0 - smoothstep(1.0, 6.2, r)) * 0.36;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.94 * dapple);
  float edgeFade = smoothstep(18.0, 31.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + scree * 0.32, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Low Foothill Scrub (Juniper, Gorse & Heather) Shader ---
const PURE_FOOTHILL_SCRUB_VS = `#version 300 es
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
  vSatin = (kind < 0.5 || kind > 5.5) ? clamp(variant, 0.44, 0.90) : 0.54;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. AUTHENTIC UPLAND FOOTHILL SCRUB EVERGREEN + DUAL-BLOOM PHENOLOGY ---
  if (kind > 0.5) {
    if (uBareMode > 0.5 && kind < 5.5) {
      vDiscard = 1.0;
    }

    if (kind > 5.5) {
      // kind=6: Waxy Powder-Blue / Indigo Juniper Berries (Late Summer -> Winter 0.44..0.12)
      float grow = smoothstep(0.42 + pSeed * 0.05, 0.52 + pSeed * 0.05, uSeason);
      float hold = 1.0 - smoothstep(0.08 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
      float lateYear = step(0.40, uSeason);
      sizeScale = mix(hold, grow, lateYear);
      float ripen = (lateYear < 0.5) ? 1.0 : smoothstep(0.46, 0.62, uSeason);
      albedo = mix(vec3(0.24, 0.36, 0.16), aColor, ripen);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 4.5) {
      // kind=5: Heather Upright Magenta & Lilac Flower Spires!
      //         Peak vibrant purple-pink bloom in High Summer / Early Autumn (0.42..0.82),
      //         persisting as warm russet-mahogany dry flower spikes through Winter (9180.jpg!)
      float springQuiet = 1.0 - smoothstep(0.08 + pSeed * 0.04, 0.18 + pSeed * 0.04, uSeason);
      float summerBloom = smoothstep(0.38 + pSeed * 0.06, 0.50 + pSeed * 0.06, uSeason);
      sizeScale = clamp(summerBloom + springQuiet * 0.58, 0.0, 1.0);
      float winterDry = clamp(smoothstep(0.76 + pSeed * 0.05, 0.88 + pSeed * 0.05, uSeason) + springQuiet, 0.0, 1.0);
      vec3 russetSpire = mix(vec3(0.28, 0.13, 0.09), vec3(0.40, 0.21, 0.12), variant);
      albedo = mix(aColor, russetSpire, winterDry * 0.88);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 3.5) {
      // kind=4: Common Gorse Golden-Yellow Pea Blossoms!
      //         Blazing peak in Spring/Early Summer (0.06..0.58) + secondary golden glow in Autumn (0.68..0.96)!
      float springPeak = smoothstep(0.05 + pSeed * 0.04, 0.14 + pSeed * 0.04, uSeason)
                       * (1.0 - smoothstep(0.52 + pSeed * 0.06, 0.64 + pSeed * 0.06, uSeason));
      float autPeak    = smoothstep(0.68 + pSeed * 0.06, 0.78 + pSeed * 0.06, uSeason)
                       * (1.0 - smoothstep(0.90 + pSeed * 0.04, 0.98, uSeason)) * 0.82;
      sizeScale = clamp(max(springPeak, autPeak), 0.0, 1.0);
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (kind > 2.5) {
      // kind=3: Heather Fine-Scaled Evergreen Cushions (deep pine-green -> rich copper-russet Autumn/Winter!)
      float russet = clamp(smoothstep(0.68, 0.88, uSeason) + (1.0 - smoothstep(0.0, 0.14, uSeason)), 0.0, 1.0);
      albedo = mix(aColor, vec3(0.22, 0.11, 0.06) * (0.75 + variant * 0.5), russet * 0.62);
    } else if (kind > 1.5) {
      // kind=2: Evergreen Spiny Gorse Shoots (variant < 0.75) OR Moorland Tussock Grass (variant >= 0.75)!
      if (variant >= 0.75) {
        float straw = clamp(smoothstep(0.54, 0.76, uSeason) + (1.0 - smoothstep(0.0, 0.14, uSeason)), 0.0, 1.0);
        albedo = mix(aColor, vec3(0.52, 0.42, 0.14), straw * 0.78);
      } else {
        float winDark = clamp(smoothstep(0.78, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);
        albedo *= mix(1.0, 0.78, winDark);
      }
    } else {
      // kind=1: Dwarf Juniper Evergreen Spiky Needle Cushions (fresh olive Spring -> warm windburn bronze Winter!)
      float springTips = smoothstep(0.10, 0.24, uSeason) * (1.0 - smoothstep(0.32, 0.46, uSeason));
      float winterBronze = clamp(smoothstep(0.76, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.12, uSeason)), 0.0, 1.0);
      albedo = mix(albedo, vec3(0.14, 0.28, 0.05), springTips * 0.26 * variant);
      albedo = mix(albedo, vec3(0.18, 0.16, 0.06), winterBronze * 0.36 * variant);
    }
  }

  // --- 2. STIFF WIND-SCULPTED UPLAND SCRUB TREMBLE + RAIN WETNESS + SNOW DRIFTS ---
  if (flex > 0.001) {
    float phase = pos.x * 1.35 + pos.z * 1.15 + pos.y * 0.95;
    float gust = sin(uTime * (2.1 + uWind * 3.0) + phase) * 0.65
               + sin(uTime * (4.0 + uWind * 3.6) + phase * 1.9) * 0.35;
    float sway = gust * (0.012 + uWind * 0.11) * flex;
    pos.x += sway;
    pos.z += sway * 0.52;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.82), uWet * 0.52);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.28, 0.76, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.90);

  // --- 3. CRISP HIGHLAND SUNLIGHT + LUMINOUS GOLDEN GORSE & MAGENTA HEATHER GLOW ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);
  float isFoliage = (kind > 0.5 && kind < 3.5) ? 1.0 : 0.0;
  float isFlower  = (kind > 3.5 && kind < 5.5) ? 1.0 : 0.0;
  float isBerry   = (kind > 5.5) ? 1.0 : 0.0;

  float sss = (isFoliage + isFlower) * (pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * (0.16 + 0.22 * flex) + (1.0 - ndl) * 0.12) * max(L.y + 0.22, 0.0);
  float berrySpec = isBerry * pow(max(dot(N, H), 0.0), 18.0) * 0.85 * (1.0 - snowCoat);

  vec3 foliHemi   = mix(vec3(0.010, 0.022, 0.008), uSkyCol * 0.34 + vec3(0.03, 0.05, 0.02), N.y * 0.5 + 0.5) * 0.38;
  vec3 flowerHemi = mix(vec3(0.24, 0.18, 0.20), uSkyCol * 0.50 + vec3(0.26, 0.22, 0.22), N.y * 0.5 + 0.5) * 0.72;
  vec3 rockHemi   = mix(vec3(0.07, 0.07, 0.07), uSkyCol * 0.44 + vec3(0.10, 0.10, 0.10), N.y * 0.5 + 0.5) * 0.52;
  vec3 hemi = mix(mix(foliHemi, flowerHemi, isFlower), rockHemi, (kind < 0.5 || kind > 5.5) ? 0.85 : 0.0);
  vec3 direct = uSunCol * mix(ndl * 0.92 + wrapNdl * 0.16, ndl * 0.80 + wrapNdl * 0.24, isFoliage + isFlower);
  vec3 sssTint = mix(vec3(0.26, 0.44, 0.10), vec3(0.75, 0.55, 0.45), isFlower);
  vec3 lit = albedo * (hemi + direct) + albedo * sssTint * sss * uSunCol + vec3(0.86, 0.94, 1.0) * berrySpec * uSunCol;

  lit = lit / (lit + vec3(0.80));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.28);
  float maxPx = (kind < 0.5 || kind > 5.5) ? 22.0 : 18.0;
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 2.0, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_FOOTHILL_SCRUB_FS = `#version 300 es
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

    if (vKind < 0.5 || vKind > 5.5) {
      // Solid satin-aware opaque cells on fractured granite rocks, gnarled wood, silver deadwood & waxy blue juniper berries!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.48, 0.84, vSatin);
      float fgMult = mix(1.22, 1.12, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      // Golden Gorse pea blossoms & upright purple-magenta Heather bells: glowing floret core + crisp ASCII silhouette!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.24 && ink < 0.30) discard;
      vec3 bgFl = vColor * 0.82;
      vec3 fgFl = min(vColor * 1.15 + vec3(0.02), vec3(1.0));
      outColor = vec4(mix(bgFl, fgFl, smoothstep(0.24, 0.70, ink)), 1.0);
    } else {
      // Crisp spiky Juniper conifer needles, thorny Gorse spines & fine Heather scales (tight r2 <= 0.12 prevents circular bubbles!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.12 && ink < 0.34) discard;
      vec3 col = mix(vColor * 0.74, min(vColor * 1.18 + vec3(0.015), vec3(1.0)), smoothstep(0.28, 0.74, ink));
      outColor = vec4(col, 1.0);
    }
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.32) discard;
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
    p.y = mix(10.0, 0.0, t);
    p.x += t * (1.2 + uWind * 3.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.12 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(10.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.2 + t * uWind * 2.5;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.0;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0;
    gl_PointSize = clamp((0.11 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 8.0);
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
  outColor = vec4(vColor, 0.92);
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

export class FoothillScrubLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: FoothillScrubLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private scrubProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private scrubVao: WebGLVertexArrayObject;
  private scrubVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 750;

  private cloud: GeneratedFoothillScrubCloud;

  private orbitYaw = 0.34;
  private orbitPitch = 0.28;
  private orbitDist = 5.6;
  private orbitTarget: [number, number, number] = [0, 0.62, 0.15];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: FoothillScrubLabState = {
    seed: 20261209,
    view: 'tapestry', // Default shows Juniper + golden Gorse + purple Heather clinging to granite boulders together!
    seasonPhase: 0.52, // High Summer Tapestry: blazing golden Gorse + vivid purple-magenta Heather + Juniper berries!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    stemCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: FoothillScrubLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Low Foothill Scrub Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.scrubProg = compileProgram(gl, PURE_FOOTHILL_SCRUB_VS, PURE_FOOTHILL_SCRUB_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.scrubVao = mkVao();
    this.scrubVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateLowFoothillScrub(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 34.0;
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
    const rng = createRng(97123);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 10.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 9.0;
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
    const strideBytes = FOOTHILL_SCRUB_STRIDE * 4;
    gl.bindVertexArray(this.scrubVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.scrubVbo);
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

  public regenerate(newSeed?: number, newView?: FoothillScrubView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateLowFoothillScrub(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: FoothillScrubView): void {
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

  public setWeather(w: FoothillScrubWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: FoothillScrubTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: FoothillScrubAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: FoothillScrubCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.28;
      this.orbitDist = r * 1.85;
    } else if (preset === 'blooms') {
      this.orbitTarget = [...this.cloud.bloomTarget];
      this.orbitYaw = 0.28;
      this.orbitPitch = 0.26;
      this.orbitDist = 2.05;
    } else if (preset === 'juniper') {
      this.orbitTarget = [...this.cloud.juniperTarget];
      this.orbitYaw = -0.32;
      this.orbitPitch = 0.30;
      this.orbitDist = 2.15;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 1.24;
      this.orbitDist = r * 2.05;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.0, 28.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.25, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.0, 28.0);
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
    let sunDir: [number, number, number] = [0.56, 0.72, 0.40];
    let sunCol: [number, number, number] = [1.55, 1.48, 1.32];
    let skyCol: [number, number, number] = [0.42, 0.68, 1.05];
    let zenithCol: [number, number, number] = [0.16, 0.44, 0.88];
    let horizonCol: [number, number, number] = [0.68, 0.82, 0.94];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.85, 0.24, -0.46];
      sunCol = [1.65, 0.98, 0.64];
      skyCol = [0.48, 0.52, 0.84];
      zenithCol = [0.16, 0.24, 0.54];
      horizonCol = [0.84, 0.60, 0.50];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.82, 0.28, 0.50];
      sunCol = [1.72, 1.16, 0.62];
      skyCol = [0.42, 0.58, 0.92];
      zenithCol = [0.18, 0.34, 0.68];
      horizonCol = [0.86, 0.68, 0.48];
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
      Math.max(0.26, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (46 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.10, 160.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.12 :
      this.state.weather === 'breeze' ? 0.38 :
      this.state.weather === 'rain' ? 0.52 :
      this.state.weather === 'snow' ? 0.30 : 0.98;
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

    // 2. Stony Foothill Moorland Ground Disc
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

    // 3. 100% Pure 3D ASCII Low Foothill Scrub Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.scrubProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.scrubProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.scrubProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.scrubProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.scrubProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.scrubProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.scrubProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.scrubProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.scrubVao);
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
