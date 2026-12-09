// PIXELASCIILL Asset Workshop - 7. Fungi & Organic Ground Litter (The Finishing Layer) - 1. Woodland & Meadow Fungi
// Woodland & Meadow Fungi:
//   1. Bracket / Shelf Fungi:
//      - Artist's Bracket (Ganoderma applanatum) stepping in horizontal tiered shelves out of a thick moss-blanketed
//        fallen oak nurse log - cinnamon-umber concentric upper crust, crisp snow-white rolled margins & bright white
//        pore undersides (9650.jpg)
//      - Tinder / Hoof Fungus (Fomes fomentarius) stepping out of a fallen papery white-barked Birch trunk with dark
//        horizontal lenticels - terraced hoof-shaped conks with slate-grey, cream & ochre-brown growth bands (9648, 9649.jpg)
//   2. Meadow Waxcaps (Hygrocybe coccinea & H. pratensis):
//      - Glossy cherry-crimson Scarlet Waxcaps with luminous golden-orange stems & wide glowing orange-yellow gills (9651.jpg)
//      - Warm peach-apricot Meadow Waxcaps with thick wavy cream-apricot decurrent gills tucked into damp grass blades (9652.jpg)
//   3. Fairy-Ring Mushrooms (Marasmius oreades):
//      - Organic irregular meadow ring of clustered tan/caramel-buff mushrooms with characteristic umbonate (bossed)
//        centers, scalloped paler rims, radial cream gills & slender tough stems rising out of lush dewy grass (9653, 9654.jpg)
//   4. Puffballs (Lycoperdon perlatum & L. pyriforme):
//      - Young snow-white Gem-Studded Puffballs studded with crisp tiny conical spines emerging from moss & leaf litter (9657.jpg)
//      - Tight mature Pear-Shaped Puffball clusters with mottled tan-brown papery globes & dark recessed apical spore pores (9655, 9656.jpg)
//   5. Woodland & Meadow Glade (Hero Diorama uniting moss-draped bracket nurse log, glowing Scarlet & Apricot Waxcaps,
//      curving Fairy-Ring arc & nestled Gem-Studded + Mature Puffball hollow!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), solid heartwood-capped nurse logs, crisp 3D radial gills under every cap, glossy waxy
//     specular on Waxcaps, spore-puff motes in Autumn breeze, and authentic 4-season fungal phenology!

export type WoodlandFungiView = 'all' | 'glade' | 'brackets' | 'waxcaps' | 'fairy_ring' | 'puffballs';
export type WoodlandFungiWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type WoodlandFungiTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type WoodlandFungiCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type WoodlandFungiAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface WoodlandFungiLabState {
  seed: number;
  view: WoodlandFungiView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: WoodlandFungiWeather;
  timePreset: WoodlandFungiTimePreset;
  camPreset: WoodlandFungiCamPreset;
  asciiMode: WoodlandFungiAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  fungiCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point:
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = substrate: mossy oak nurse log (variant < 0.30), white birch trunk bark (0.30..0.55),
//                              dark humus / fallen oak-beech leaf litter (0.55..0.80), velvety moss cushions & damp grass tufts (>= 0.80)
//                          1 = perennial woody Bracket / Shelf Fungi (Artist's Bracket & Birch Hoof Fungus - persists year-round!)
//                          2 = Meadow Waxcaps (Scarlet & Apricot Hygrocybe: variant < 0.55 = ultra-glossy waxy cap, >= 0.55 = glowing gills & stem)
//                          3 = Fairy-Ring Mushrooms (Marasmius oreades: umbonate tan-buff caps, scalloped edges, radial cream gills & stems)
//                          4 = Puffballs (Lycoperdon: variant < 0.45 = young white gem-studded puffball, 0.45..0.82 = mature tan papery globe + dark ostiole pore, >= 0.82 = drifting spore-puff motes)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const WOODLAND_FUNGI_STRIDE = 15;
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

export interface GeneratedWoodlandFungiCloud {
  data: Float32Array;
  pointCount: number;
  fungiCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateWoodlandMeadowFungi(seed: number, view: WoodlandFungiView): GeneratedWoodlandFungiCloud {
  const rng = createRng(seed ^ 0x7a3e519b);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let fungiCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.38 : 1.0;
  const radComp = isAll ? 1.24 : 1.0;
  const sqrtDens = Math.sqrt(dens);
  const golden = 2.39996323;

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
  // HELPER 0: ORGANIC MOSS CUSHIONS, FALLEN LEAF LITTER & DAMP MEADOW GRASS TUFTS
  // ===========================================================================
  const emitGrassHollow = (
    cx: number, cz: number,
    rx: number, rz: number,
    bladeCount: number, heightScale: number,
    ringInnerFrac: number, pSeed: number
  ) => {
    const nBlades = Math.max(40, Math.round(bladeCount * dens));
    for (let i = 0; i < nBlades; i++) {
      const a = i * golden + rRange(-0.35, 0.35);
      const rf = mix(ringInnerFrac, 1.0, Math.sqrt((i + rng()) / nBlades));
      const bx = cx + Math.cos(a) * rx * rf;
      const bz = cz + Math.sin(a) * rz * rf;
      const h = rRange(0.055, 0.125) * heightScale;
      const leanAz = rng() * Math.PI * 2;
      const leanAmt = h * rRange(0.28, 0.72);
      const hue = rng();
      const segs = 5;
      for (let k = 0; k < segs; k++) {
        const t = k / (segs - 1);
        const wx = bx + Math.cos(leanAz) * leanAmt * t * t;
        const wy = t * h * (1.0 - t * 0.14);
        const wz = bz + Math.sin(leanAz) * leanAmt * t * t;
        const sh = mix(0.55, 1.18, t * 0.65 + hue * 0.35);
        pushPt(wx, wy, wz, Math.cos(leanAz) * 0.3, 0.92, Math.sin(leanAz) * 0.3,
          mix(0.05, 0.15, hue) * sh, mix(0.26, 0.50, hue) * sh, mix(0.04, 0.08, hue) * sh,
          0, k === segs - 1 ? 15 : 14, mix(0.0065, 0.0038, t), t * 0.68, pSeed, 0.90);
      }
    }
  };

  const emitWoodlandLeafLitterAndMoss = (
    cx: number, cz: number,
    rx: number, rz: number,
    leafCount: number, mossPadCount: number, pSeed: number
  ) => {
    // Rich dark damp humus soil pocket under puffballs & nurse log
    const soilPts = Math.max(90, Math.round(220 * dens));
    for (let i = 0; i < soilPts; i++) {
      const rf = Math.sqrt((i + rng()) / soilPts) * 0.92;
      const a = i * golden;
      const wx = cx + Math.cos(a) * rx * rf;
      const wz = cz + Math.sin(a) * rz * rf;
      const n = fbm3(wx * 5.0, 0.2, wz * 5.0);
      const tone = mix(0.06, 0.15, n);
      pushPt(wx, 0.005 + (n - 0.5) * 0.014, wz, 0.0, 1.0, 0.0,
        tone * 1.15, tone * 0.85, tone * 0.62, 0, 2, rRange(0.018, 0.030), 0.0, pSeed, 0.62);
    }

    // Curled russet-brown & bronze fallen oak/beech leaves (9657.jpg!)
    const nLeaves = Math.max(12, Math.round(leafCount * dens));
    for (let l = 0; l < nLeaves; l++) {
      const a = l * golden + rRange(-0.4, 0.4);
      const rf = Math.sqrt((l + 0.5) / nLeaves) * 0.94;
      const lx = cx + Math.cos(a) * rx * rf;
      const lz = cz + Math.sin(a) * rz * rf;
      const yaw = rng() * Math.PI * 2;
      const ca = Math.cos(yaw), sa = Math.sin(yaw);
      const sx = -sa, sz = ca;
      const len = rRange(0.055, 0.095);
      const wid = len * rRange(0.45, 0.62);
      const shade = rng();
      const lr = mix(0.24, 0.48, shade), lg = mix(0.13, 0.26, shade), lb = mix(0.05, 0.10, shade);
      for (let k = 0; k < 5; k++) {
        const kt = k / 4.0;
        const hw = wid * 0.5 * Math.sin(kt * Math.PI);
        const curlY = 0.008 + Math.abs(kt - 0.5) * 0.014;
        for (let c = -1; c <= 1; c++) {
          if ((k === 0 || k === 4) && c !== 0) continue;
          const wx = lx + ca * (kt - 0.5) * len + sx * (c * hw * 0.72);
          const wz = lz + sa * (kt - 0.5) * len + sz * (c * hw * 0.72);
          pushPt(wx, curlY + Math.abs(c) * 0.005, wz, 0.1, 0.98, 0.1,
            lr, lg, lb, 0, 3, 0.011, 0.0, pSeed, 0.70);
        }
      }
    }

    // Velvety emerald moss pillows beside the puffballs (9657.jpg!)
    const nPads = Math.max(2, Math.round(mossPadCount * sqrtDens));
    for (let m = 0; m < nPads; m++) {
      const ma = m * golden + 0.8;
      const px = cx + Math.cos(ma) * rx * rRange(0.32, 0.74);
      const pz = cz + Math.sin(ma) * rz * rRange(0.32, 0.74);
      const mrx = rRange(0.08, 0.15), mry = rRange(0.032, 0.056), mrz = mrx * rRange(0.75, 1.15);
      const mPts = Math.max(38, Math.round(90 * dens));
      for (let k = 0; k < mPts; k++) {
        const u = (k + rng() * 0.8) / mPts;
        const sy = mix(1.0, 0.05, u);
        const rr = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
        const th = k * golden + rRange(-0.3, 0.3);
        const sh = mix(0.62, 1.24, sy);
        pushPt(px + Math.cos(th) * rr * mrx, sy * mry, pz + Math.sin(th) * rr * mrz,
          Math.cos(th) * 0.35, Math.max(0.45, sy), Math.sin(th) * 0.35,
          0.11 * sh, 0.38 * sh, 0.045 * sh, 0, 15, 0.011, 0.0, pSeed, 0.86);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: BRACKET / SHELF FUNGI ON MOSSY OAK NURSE LOG & BIRCH TRUNK (9648, 9649, 9650.jpg!)
  // ===========================================================================
  const emitBracketShelf = (
    ax: number, ay: number, az: number,
    outDirX: number, outDirZ: number,
    shelfWidth: number, shelfDepth: number, shelfThick: number,
    isHoofBirch: boolean, pSeed: number
  ) => {
    fungiCount++;
    const [fx, , fz] = normalize3(outDirX, 0.0, outDirZ);
    const sx = -fz, sz = fx; // Lateral tangent along log
    const nRad = Math.max(12, Math.round((isHoofBirch ? 18 : 16) * sqrtDens));
    const nAng = Math.max(16, Math.round(28 * sqrtDens));

    for (let r = 1; r <= nRad; r++) {
      const rt = r / nRad; // 0 = attached to bark, 1 = outer rolled white margin
      for (let j = 0; j < nAng; j++) {
        const at = (j / (nAng - 1)) * 2.0 - 1.0; // -1..+1 across semicircular shelf fan
        const ang = at * (Math.PI * 0.52);
        const fanOut = Math.cos(ang);
        const fanLat = Math.sin(ang);

        // Natural scalloped organic shelf margin
        const scallop = 1.0 + Math.sin(at * 9.0 + pSeed * 15.0) * 0.06 * rt;
        const distOut = rt * shelfDepth * fanOut * scallop;
        const distLat = rt * (shelfWidth * 0.5) * fanLat * scallop;

        // Concentric growth-ring ridges on upper crust! (exact 9648, 9649, 9650.jpg!)
        const ringWave = Math.sin(rt * (isHoofBirch ? 28.0 : 22.0) + Math.sin(at * 5.0) * 1.2) * 0.5 + 0.5;
        const domeH = isHoofBirch
          ? shelfThick * Math.pow(1.0 - rt * 0.86, 0.72) * (0.86 + ringWave * 0.24) // Steep terraced horse-hoof! (9648, 9649.jpg)
          : shelfThick * (0.38 + 0.62 * Math.pow(1.0 - rt, 0.55)) * (0.88 + ringWave * 0.20); // Flat wide Artist's Bracket shelf! (9650.jpg)

        const wx = ax + fx * distOut + sx * distLat;
        const wz = az + fz * distOut + sz * distLat;

        // --- A. Upper Concentric-Banded Woody Crust ---
        let cr: number, cg: number, cb: number;
        const isMargin = (rt > 0.88);
        if (isMargin) {
          // Crisp snow-white / warm-cream actively growing rolled rim (signature of Artist's Bracket 9650.jpg & Fomes 9649.jpg!)
          cr = isHoofBirch ? 0.84 : 0.96;
          cg = isHoofBirch ? 0.74 : 0.96;
          cb = isHoofBirch ? 0.54 : 0.95;
        } else if (isHoofBirch) {
          // Fomes fomentarius: dark charcoal-slate apex -> pale ash-grey bands -> warm ochre-cinnamon outer ring! (exact 9648, 9649.jpg!)
          if (rt < 0.34) {
            const k = mix(0.22, 0.38, ringWave);
            cr = k * 0.96; cg = k * 0.92; cb = k * 0.88;
          } else if (rt < 0.72) {
            const k = mix(0.56, 0.82, ringWave);
            cr = k * 1.00; cg = k * 0.95; cb = k * 0.88;
          } else {
            const k = mix(0.68, 1.05, ringWave);
            cr = 0.62 * k; cg = 0.42 * k; cb = 0.20 * k;
          }
        } else {
          // Ganoderma applanatum (Artist's Bracket): velvety cocoa-cinnamon & dark umber concentric zones! (exact 9650.jpg!)
          const band = mix(0.68, 1.18, ringWave);
          cr = mix(0.32, 0.56, rt) * band;
          cg = mix(0.22, 0.38, rt) * band;
          cb = mix(0.14, 0.24, rt) * band;
        }

        const [unx, uny, unz] = normalize3(fx * (isMargin ? 0.80 : 0.26) + sx * fanLat * 0.22, isMargin ? 0.45 : 0.94, fz * (isMargin ? 0.80 : 0.26) + sz * fanLat * 0.22);
        const ptSz = clamp((shelfWidth / nAng) * 1.75, 0.0085, 0.0195);
        pushPt(wx, ay + domeH, wz, unx, uny, unz, cr, cg, cb, 1, 2, ptSz, 0.0, pSeed, isMargin ? 0.85 : 0.35);

        // --- B. Thick Rolled Margin Edge + Bright Snow-White / Cream Pore Underside! (exact 9650.jpg!) ---
        if (r % 2 === 0 || isMargin) {
          const underY = ay - shelfThick * 0.22 * (1.0 - rt * 0.88);
          const pShade = mix(0.76, 0.98, rt);
          pushPt(wx, underY, wz, fx * 0.15, -0.96, fz * 0.15,
            0.94 * pShade, 0.94 * pShade, 0.91 * pShade, 1, 2, ptSz * 1.04, 0.0, pSeed, 0.92);
        }
      }
    }
  };

  const emitSolidNurseLog = (
    cx: number, cz: number,
    yaw: number, len: number, rad: number,
    isBirch: boolean, mossCoverage: number, pSeed: number
  ) => {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const lCos = -sY, lSin = cY; // Outward perpendicular
    const rings = Math.max(42, Math.round(len * 48.0 * sqrtDens));
    const perRing = Math.max(24, Math.round(42 * sqrtDens));

    const evalCenter = (t: number): [number, number, number, number] => {
      const axis = (t - 0.5) * len;
      const rr = rad * mix(1.06, 0.88, t);
      return [cx + cY * axis, rr * 0.84, cz + sY * axis, rr];
    };

    // 1. Solid bark cylinder with deep oak fissures OR crisp white Birch bark + dark horizontal lenticels (9649, 9650.jpg!)
    for (let r = 0; r < rings; r++) {
      const t = r / (rings - 1);
      const [lx, ly, lz, rr0] = evalCenter(t);
      for (let j = 0; j < perRing; j++) {
        const a = (j / perRing) * Math.PI * 2 + (rng() - 0.5) * 0.12;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nB = fbm3(t * 7.0 + pSeed * 5.0, ca * 3.0, sa * 3.0);
        const ridge = isBirch ? 0.0 : (Math.sin(a * 12.0 + nB * 3.5) * 0.055);
        const rr = rr0 * (0.94 + nB * 0.10 + ridge);
        const wx = lx + lCos * (ca * rr);
        const wy = Math.max(0.008, ly + sa * rr);
        const wz = lz + lSin * (ca * rr);
        const [nx, ny, nz] = normalize3(lCos * ca, sa, lSin * ca);

        const mossM = mossCoverage * smoothstepJS(0.18, 0.76, ny) * smoothstepJS(0.32, 0.64, nB + 0.16);
        if (mossM > 0.42) {
          // Thick velvety emerald moss blanket draping the fallen oak nurse log! (exact 9650.jpg!)
          const sh = mix(0.66, 1.24, nB);
          pushPt(wx + nx * 0.010, wy + ny * 0.010, wz + nz * 0.010, nx, ny, nz,
            0.12 * sh, 0.38 * sh, 0.048 * sh, 0, 3, 0.024, 0.0, pSeed, 0.86);
          if (rng() < 0.35) {
            pushPt(wx + nx * 0.020, wy + ny * 0.020, wz + nz * 0.020, nx, ny, nz,
              0.17 * sh, 0.46 * sh, 0.062 * sh, 0, 15, 0.014, 0.0, pSeed, 0.88);
          }
        } else if (isBirch) {
          // Chalky white papery Birch bark with dark horizontal lenticel dashes & subtle green algae near base! (exact 9648, 9649.jpg!)
          const lenticel = fbm3(t * 3.2, a * 14.0, 1.7);
          const isLent = (lenticel > 0.67) || (nB < 0.28);
          const baseAlgae = smoothstepJS(0.14, -0.35, ny);
          let br = isLent ? 0.14 : mix(0.76, 0.94, nB);
          let bg = isLent ? 0.13 : mix(0.75, 0.92, nB);
          let bb = isLent ? 0.12 : mix(0.70, 0.87, nB);
          br = mix(br, 0.16, baseAlgae * 0.55);
          bg = mix(bg, 0.26, baseAlgae * 0.55);
          bb = mix(bb, 0.10, baseAlgae * 0.55);
          pushPt(wx, wy, wz, nx, ny, nz, br, bg, bb, 0, 2, 0.023, 0.0, pSeed, 0.42);
        } else {
          const sh = mix(0.46, 1.05, ny * 0.5 + 0.5);
          pushPt(wx, wy, wz, nx, ny, nz, 0.24 * sh, 0.17 * sh, 0.11 * sh, 0, 2, 0.024, 0.0, pSeed, 0.18);
        }
      }
    }

    // 2. Solid concentric heartwood end-caps (ZERO hollow pipe!)
    for (const endT of [0.0, 1.0]) {
      const [ecX, ecY, ecZ, eRad] = evalCenter(endT);
      const endSign = endT < 0.5 ? -1.0 : 1.0;
      const capPts = Math.max(85, Math.round(150 * sqrtDens));
      for (let i = 0; i < capPts; i++) {
        const rf = Math.sqrt((i + 0.4) / capPts) * 0.96;
        const a = i * golden;
        const ca = Math.cos(a), sa = Math.sin(a);
        const wx = ecX + lCos * (ca * eRad * rf);
        const wy = Math.max(0.008, ecY + sa * eRad * rf);
        const wz = ecZ + lSin * (ca * eRad * rf);
        const ringT = mix(0.18, 0.34, 0.5 + 0.5 * Math.sin(rf * 20.0));
        pushPt(wx, wy, wz, cY * endSign, 0.25, sY * endSign,
          ringT * 1.14, ringT * 0.86, ringT * 0.58, 0, 2, 0.022, 0.0, pSeed, 0.22);
      }
    }

    return { evalCenter, lCos, lSin };
  };

  const buildBracketLogsScene = (cx: number, cz: number, includeBirch: boolean) => {
    const pSeed = rng();
    emitWoodlandLeafLitterAndMoss(cx, cz, 1.25, 0.95, 55, 6, pSeed);

    // 1. Thick moss-blanketed Oak Nurse Log stepped with dramatic Artist's Bracket shelves! (exact 9650.jpg!)
    const oak = emitSolidNurseLog(cx, cz - (includeBirch ? 0.34 : 0.0), 0.18, 1.65, 0.24, false, 0.96, pSeed);
    const oakShelves: Array<[number, number, number, number, number]> = [
      [0.18,  0.14, 0.28, 0.19, 0.052],
      [0.24,  0.04, 0.32, 0.22, 0.058], // Twin stepped pair like 9650.jpg foreground!
      [0.42,  0.18, 0.20, 0.14, 0.040],
      [0.58,  0.08, 0.30, 0.20, 0.055],
      [0.64,  0.22, 0.24, 0.16, 0.045],
      [0.82,  0.14, 0.18, 0.13, 0.036],
    ];
    for (const [t, angOff, w, d, th] of oakShelves) {
      const [lx, ly, lz, rr] = oak.evalCenter(t);
      const side = (t > 0.75) ? -1.0 : 1.0;
      const sx = lx + oak.lCos * (rr * 0.92 * side);
      const sy = ly + rr * Math.sin(angOff);
      const sz = lz + oak.lSin * (rr * 0.92 * side);
      emitBracketShelf(sx, sy, sz, oak.lCos * side, oak.lSin * side, w, d, th, false, rng());
    }

    // 2. Fallen White Birch Trunk stepped with banded Fomes fomentarius Hoof Conks! (exact 9648, 9649.jpg!)
    if (includeBirch) {
      const birch = emitSolidNurseLog(cx + 0.08, cz + 0.44, -0.14, 1.48, 0.20, true, 0.18, rng());
      const birchConks: Array<[number, number, number, number, number]> = [
        [0.18,  0.12, 0.15, 0.12, 0.075],
        [0.24, -0.08, 0.13, 0.10, 0.068],
        [0.44,  0.22, 0.18, 0.14, 0.092],
        [0.54, -0.05, 0.16, 0.13, 0.084],
        [0.72,  0.18, 0.17, 0.13, 0.095],
        [0.80, -0.06, 0.14, 0.11, 0.078],
      ];
      for (const [t, angOff, w, d, th] of birchConks) {
        const [lx, ly, lz, rr] = birch.evalCenter(t);
        const sx = lx + birch.lCos * (rr * 0.92);
        const sy = ly + rr * Math.sin(angOff);
        const sz = lz + birch.lSin * (rr * 0.92);
        emitBracketShelf(sx, sy, sz, birch.lCos, birch.lSin, w, d, th, true, rng());
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: MEADOW WAXCAPS (HYGROCYBE COCCINEA & H. PRATENSIS — 9651, 9652.jpg!)
  //    Glossy waxy cherry-crimson & warm apricot caps, luminous curved stems & thick widely-spaced 3D radial gills!
  // ===========================================================================
  const emitWaxcap = (
    bx: number, bz: number,
    stemH: number, capR: number, capH: number,
    tiltX: number, tiltZ: number,
    isScarlet: boolean, upturned: boolean, pSeed: number
  ) => {
    fungiCount++;
    const flex = 0.24;

    // 1. Curved luminous waxy stipe (stem)
    const stSegs = Math.max(12, Math.round(stemH * 150 * sqrtDens));
    const stRing = 10;
    const baseR = capR * rRange(0.20, 0.28);
    let topX = bx, topY = stemH, topZ = bz;

    for (let k = 0; k < stSegs; k++) {
      const t = k / (stSegs - 1);
      const cx = bx + tiltX * Math.sin(t * Math.PI * 0.65) * stemH;
      const cy = t * stemH;
      const cz = bz + tiltZ * Math.sin(t * Math.PI * 0.65) * stemH;
      if (k === stSegs - 1) { topX = cx; topY = cy; topZ = cz; }
      const rr = baseR * mix(1.08, 0.88, t);
      for (let j = 0; j < stRing; j++) {
        const a = (j / stRing) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Scarlet Waxcap: fiery orange-red lower stem blending to luminous butter-yellow top! (exact 9651.jpg!)
        // Apricot Waxcap: warm creamy-buff fibrous stem! (exact 9652.jpg!)
        const cr = isScarlet ? mix(0.92, 0.98, t) : mix(0.84, 0.94, t);
        const cg = isScarlet ? mix(0.32, 0.78, t) : mix(0.72, 0.80, t);
        const cb = isScarlet ? mix(0.04, 0.10, t) : mix(0.50, 0.58, t);
        pushPt(cx + ca * rr, cy, cz + sa * rr, ca, 0.2, sa,
          cr, cg, cb, 2, 7, clamp(rr * 0.72, 0.0048, 0.011), flex * t, pSeed, 0.75);
      }
    }

    // 2. Glossy waxy cap dome (convex or mature upturned saucer showing gills! 9651, 9652.jpg!)
    const capPts = Math.max(140, Math.round(320 * dens));
    const capSlopeX = tiltX * 0.42;
    const capSlopeZ = tiltZ * 0.42;
    const evalCapY = (rf: number, ang: number) => {
      const wave = Math.sin(ang * 5.0 + pSeed * 12.0) * 0.005 * rf * rf;
      if (upturned) {
        // Mature wavy flared Waxcap exposing thick glowing gills! (exact 9651 & 9652 left mushroom!)
        return capH * (0.28 + 0.55 * Math.pow(rf, 1.45) - 0.16 * Math.sin(rf * Math.PI)) + wave;
      }
      // Classic plump conical/bell Waxcap dome!
      return capH * Math.pow(Math.max(0.0, 1.0 - rf * rf), 0.56) + wave;
    };

    for (let i = 0; i < capPts; i++) {
      const rf = Math.sqrt((i + 0.5) / capPts);
      const a = i * golden;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * capR * rf;
      const lz = sa * capR * rf;
      const ly = evalCapY(rf, a) + lx * capSlopeX + lz * capSlopeZ;
      const [nx, ny, nz] = normalize3(ca * rf * 0.65 + capSlopeX, 0.82, sa * rf * 0.65 + capSlopeZ);

      let cr: number, cg: number, cb: number;
      if (isScarlet) {
        // Vibrant glossy cherry-crimson / vermilion cap with warm sunlit orange rim! (exact 9651.jpg!)
        cr = mix(0.84, 0.98, rf * 0.6);
        cg = mix(0.06, 0.26, Math.pow(rf, 1.6));
        cb = mix(0.08, 0.14, 1.0 - rf);
      } else {
        // Warm peach-apricot dome fading to translucent creamy-buff scalloped rim! (exact 9652.jpg!)
        cr = mix(0.94, 0.98, rf);
        cg = mix(0.48, 0.78, Math.pow(rf, 1.2));
        cb = mix(0.22, 0.56, Math.pow(rf, 1.4));
      }
      pushPt(topX + lx, topY + ly, topZ + lz, nx, ny, nz,
        cr, cg, cb, 2, 3, clamp((capR / Math.sqrt(capPts)) * 3.1, 0.0055, 0.0135), flex, pSeed, 0.28);
    }

    // 3. Thick, Widely-Spaced Luminous 3D Radial Waxy Gills under the cap! (signature of Hygrocybe 9651, 9652.jpg!)
    const nGills = isScarlet ? 22 : 26;
    const gSteps = 7;
    for (let g = 0; g < nGills; g++) {
      const a = (g / nGills) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 1; k <= gSteps; k++) {
        const rf = mix(0.18, 0.98, k / gSteps);
        const lx = ca * capR * rf;
        const lz = sa * capR * rf;
        const capTop = evalCapY(rf, a);
        const gillDrop = capH * (upturned ? 0.36 : 0.22) * Math.sin(rf * Math.PI * 0.88);
        const ly = capTop - gillDrop + lx * capSlopeX + lz * capSlopeZ;
        const cr = isScarlet ? 0.98 : 0.98;
        const cg = isScarlet ? mix(0.38, 0.72, rf) : mix(0.72, 0.88, rf);
        const cb = isScarlet ? 0.08 : mix(0.46, 0.68, rf);
        pushPt(topX + lx, topY + ly, topZ + lz, ca * 0.3, -0.92, sa * 0.3,
          cr, cg, cb, 2, 14, clamp(capR * 0.11, 0.0046, 0.0095), flex, pSeed, 0.78);
      }
    }
  };

  const buildWaxcapsCluster = (cx: number, cz: number) => {
    const pSeed = rng();
    emitGrassHollow(cx, cz, 0.62, 0.56, 360, 1.15, 0.0, pSeed);

    // Pair of iconic Scarlet Waxcaps (one large upturned exposing glowing orange gills, one plump crimson bell — exact 9651.jpg!)
    emitWaxcap(cx - 0.14, cz + 0.06, 0.135, 0.072, 0.042, -0.18,  0.14, true,  true,  rng());
    emitWaxcap(cx - 0.02, cz + 0.14, 0.095, 0.056, 0.044,  0.22,  0.10, true,  false, rng());
    emitWaxcap(cx - 0.24, cz - 0.06, 0.078, 0.040, 0.034, -0.14, -0.12, true,  false, rng());

    // Trio of warm Apricot Meadow Waxcaps (one dramatically flared showing thick cream-peach gills — exact 9652.jpg!)
    emitWaxcap(cx + 0.18, cz - 0.06, 0.120, 0.068, 0.040,  0.24, -0.14, false, true,  rng());
    emitWaxcap(cx + 0.28, cz + 0.04, 0.092, 0.054, 0.036,  0.16,  0.16, false, false, rng());
    emitWaxcap(cx + 0.10, cz - 0.18, 0.074, 0.042, 0.032, -0.12, -0.18, false, false, rng());
    emitWaxcap(cx + 0.04, cz + 0.22, 0.068, 0.036, 0.030,  0.08,  0.14, true,  false, rng());
  };

  // ===========================================================================
  // SPECIES 3: FAIRY-RING MUSHROOMS (MARASMIUS OREADES — 9653, 9654.jpg!)
  //    Organic irregular ring of clustered tan/caramel-buff mushrooms with bossed/umbonate centers,
  //    scalloped paler rims, radial cream gills & slender stems in lush dewy meadow turf!
  // ===========================================================================
  const emitFairyRingMushroom = (
    bx: number, bz: number,
    stemH: number, capR: number,
    tiltX: number, tiltZ: number,
    isMatureFlat: boolean, pSeed: number
  ) => {
    fungiCount++;
    const flex = 0.28;
    const stSegs = 9;
    const baseR = capR * 0.14;
    let topX = bx, topY = stemH, topZ = bz;

    // 1. Slender tough cream-buff stem (9654.jpg!)
    for (let k = 0; k < stSegs; k++) {
      const t = k / (stSegs - 1);
      const cx = bx + tiltX * t * t * stemH;
      const cy = t * stemH;
      const cz = bz + tiltZ * t * t * stemH;
      if (k === stSegs - 1) { topX = cx; topY = cy; topZ = cz; }
      for (let j = 0; j < 6; j++) {
        const a = (j / 6.0) * Math.PI * 2;
        pushPt(cx + Math.cos(a) * baseR, cy, cz + Math.sin(a) * baseR,
          Math.cos(a), 0.15, Math.sin(a),
          0.86, 0.80, 0.66, 3, 7, clamp(baseR * 1.15, 0.0038, 0.0068), flex * t, pSeed, 0.72);
      }
    }

    // 2. Characteristic Umbonate (nippled/bossed center) Tan-Buff Cap with Scalloped Paler Edge! (exact 9654.jpg!)
    const capPts = Math.max(64, Math.round(135 * dens));
    const evalUmboY = (rf: number, ang: number) => {
      // Raised central umbo boss + gentle upturned wavy margin on mature caps!
      const umbo = Math.exp(-rf * rf * 7.5) * (capR * 0.34);
      const skirt = isMatureFlat
        ? (capR * 0.14 * Math.pow(rf, 2.2) * Math.sin(ang * 4.0 + pSeed * 9.0))
        : (capR * 0.36 * (1.0 - rf * rf));
      return umbo + skirt;
    };

    for (let i = 0; i < capPts; i++) {
      const rf = Math.sqrt((i + 0.5) / capPts);
      const a = i * golden;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * capR * rf;
      const lz = sa * capR * rf;
      const ly = evalUmboY(rf, a);
      const [nx, ny, nz] = normalize3(ca * rf * 0.5, 0.88, sa * rf * 0.5);

      // Warm caramel-tan umbo center fading to creamy-tan scalloped margin (9653, 9654.jpg!)
      const cr = mix(0.68, 0.88, rf);
      const cg = mix(0.46, 0.74, rf);
      const cb = mix(0.32, 0.58, rf);
      pushPt(topX + lx, topY + ly, topZ + lz, nx, ny, nz,
        cr, cg, cb, 3, 3, clamp((capR / Math.sqrt(capPts)) * 3.0, 0.0046, 0.0098), flex, pSeed, 0.28);
    }

    // 3. Radial pale-cream gills underneath (visible on mature upturned rims in 9654.jpg!)
    const nGills = 14;
    for (let g = 0; g < nGills; g++) {
      const a = (g / nGills) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 1; k <= 4; k++) {
        const rf = mix(0.24, 0.94, k / 4.0);
        pushPt(topX + ca * capR * rf, topY + evalUmboY(rf, a) - capR * 0.14, topZ + sa * capR * rf,
          ca * 0.2, -0.95, sa * 0.2, 0.90, 0.84, 0.70, 3, 14, 0.0048, flex, pSeed, 0.80);
      }
    }
  };

  const buildFairyRingScene = (cx: number, cz: number, ringRadius: number, fullCircle: boolean) => {
    const pSeed = rng();
    // Lush darker-emerald fairy-ring meadow turf! (exact 9653.jpg!)
    emitGrassHollow(cx, cz, ringRadius * 1.24, ringRadius * 1.18, fullCircle ? 650 : 340, 0.85, 0.0, pSeed);

    const nClusters = fullCircle ? 18 : 9;
    const startA = fullCircle ? 0.0 : -0.65;
    const spanA = fullCircle ? Math.PI * 2 : 2.35;
    for (let c = 0; c < nClusters; c++) {
      const ang = startA + (c / nClusters) * spanA + rRange(-0.10, 0.10);
      // Organic slightly wobbling fairy ring radius (NOT a rigid geometric circle — exact 9653.jpg!)
      const wobble = 1.0 + Math.sin(ang * 3.0 + pSeed * 7.0) * 0.10 + Math.cos(ang * 5.0) * 0.06;
      const rx = cx + Math.cos(ang) * ringRadius * wobble;
      const rz = cz + Math.sin(ang) * ringRadius * 0.92 * wobble;

      const inClust = Math.max(2, Math.round(rRange(2.5, 4.8) * sqrtDens));
      for (let m = 0; m < inClust; m++) {
        const ma = m * golden + rng();
        const mr = (m === 0) ? 0.0 : rRange(0.035, 0.095);
        const h = rRange(0.055, 0.105);
        const capR = rRange(0.022, 0.044);
        emitFairyRingMushroom(rx + Math.cos(ma) * mr, rz + Math.sin(ma) * mr,
          h, capR, rRange(-0.18, 0.18), rRange(-0.18, 0.18), rng() < 0.62, rng());
      }
    }
  };

  // ===========================================================================
  // SPECIES 4: PUFFBALLS (LYCOPERDON PERLATUM & L. PYRIFORME — 9655, 9656, 9657.jpg!)
  //    Young snow-white Gem-Studded Puffballs with tiny conical spines + Mature clustered tan-brown
  //    Pear-Shaped Puffballs with dark recessed apical ostiole spore pores & drifting spore motes!
  // ===========================================================================
  const emitPuffball = (
    bx: number, bz: number,
    rad: number, height: number,
    isYoungGemStudded: boolean, pSeed: number
  ) => {
    fungiCount++;
    const nPts = Math.max(150, Math.round((isYoungGemStudded ? 340 : 300) * dens));

    // Pear-shaped / globose fruiting body (narrower stalk base swelling into plump upper globe — 9655, 9656, 9657.jpg!)
    for (let i = 0; i < nPts; i++) {
      const u = clamp((i + rng() * 0.85) / nPts, 0.005, 0.995);
      const yt = 1.0 - u; // 1 = top apex, 0 = soil base
      const th = i * golden + rRange(-0.25, 0.25);
      const ca = Math.cos(th), sa = Math.sin(th);

      // Pear profile: plump globe in upper 68%, pinched cylindrical stalk in lower 32%! (exact 9657.jpg!)
      let rProf: number;
      if (yt > 0.32) {
        const gt = (yt - 0.32) / 0.68; // 0..1 along upper bulb
        rProf = rad * Math.sqrt(Math.max(0.0, 1.0 - Math.pow(gt * 2.0 - 0.85, 2.0) * 0.88));
      } else {
        const st = yt / 0.32;
        rProf = rad * mix(0.46, 0.56, st);
      }

      // Mature Puffballs have a dark recessed apical ostiole (spore-vent hole) right at the apex! (exact 9655, 9656.jpg!)
      const isPore = (!isYoungGemStudded && yt > 0.945);
      const isPoreRim = (!isYoungGemStudded && yt > 0.90 && yt <= 0.945);
      const wx = bx + ca * rProf;
      const wy = isPore ? (height * 0.91) : (yt * height);
      const wz = bz + sa * rProf;
      const [nx, ny, nz] = normalize3(ca * 0.72, (yt - 0.45) * 1.15, sa * 0.72);

      const nM = fbm3(wx * 22.0 + pSeed * 7.0, wy * 22.0, wz * 22.0);
      const ptSz = clamp((rad / Math.sqrt(nPts)) * 4.2, 0.0052, 0.0125);

      if (isPore) {
        // Dark hollow spore chamber inside the apical vent (exact 9655, 9656.jpg!)
        pushPt(wx, wy, wz, 0.0, 1.0, 0.0, 0.04, 0.035, 0.028, 4, 0, ptSz * 1.15, 0.0, pSeed, 0.62);
      } else if (isYoungGemStudded) {
        // Luminous creamy-white Gem-Studded Puffball body (9657.jpg!)
        const sh = mix(0.84, 1.02, yt * 0.6 + nM * 0.4);
        pushPt(wx, wy, wz, nx, ny, nz, 0.94 * sh, 0.93 * sh, 0.86 * sh,
          4, 2, ptSz, 0.0, pSeed, 0.22);
        // Signature crisp tiny white conical gem-stud spines peppering the upper dome! (exact 9657.jpg!)
        if (yt > 0.44 && (i % 3 === 0)) {
          const spLen = rad * rRange(0.08, 0.14);
          pushPt(wx + nx * spLen, wy + ny * spLen, wz + nz * spLen, nx, ny, nz,
            0.99, 0.98, 0.94, 4, 15, ptSz * 0.56, 0.0, pSeed, 0.18);
        }
      } else {
        // Mature Pear-Shaped Puffball: dusty mottled cream-to-umber-brown papery skin, darker grainy base & tattered rim! (exact 9655, 9656.jpg!)
        const baseDark = smoothstepJS(0.55, 0.08, yt);
        const mottle = mix(0.68, 1.16, nM);
        let cr = mix(0.76, 0.34, baseDark) * mottle;
        let cg = mix(0.68, 0.26, baseDark) * mottle;
        let cb = mix(0.56, 0.18, baseDark) * mottle;
        if (isPoreRim) { cr *= 0.68; cg *= 0.60; cb *= 0.52; }
        pushPt(wx, wy, wz, nx, ny, nz, cr, cg, cb, 4, 2, ptSz, 0.0, pSeed, 0.62);
      }
    }

    // Subtle rising olive-gold spore-puff motes hovering right above mature puffball ostioles!
    if (!isYoungGemStudded) {
      for (let s = 0; s < 10; s++) {
        const st = (s + rng()) / 10.0;
        const sa = s * golden;
        const sr = rad * (0.14 + st * 0.55);
        pushPt(bx + Math.cos(sa) * sr, height * (1.04 + st * 0.95), bz + Math.sin(sa) * sr,
          0.0, 1.0, 0.0, 0.56, 0.48, 0.24, 4, 8, 0.0046, 0.85, pSeed, 0.90);
      }
    }
  };

  const buildPuffballsHollow = (cx: number, cz: number) => {
    const pSeed = rng();
    emitWoodlandLeafLitterAndMoss(cx, cz, 0.68, 0.62, 42, 4, pSeed);

    // Tight mature cluster of 7 mottled Pear-Shaped Puffballs with dark apical spore pores! (exact 9655, 9656.jpg!)
    const matureCluster: Array<[number, number, number, number]> = [
      [ 0.04,  0.02, 0.056, 0.095],
      [ 0.13,  0.07, 0.052, 0.088],
      [-0.05,  0.08, 0.050, 0.084],
      [ 0.09, -0.07, 0.054, 0.092],
      [-0.04, -0.06, 0.048, 0.082],
      [ 0.19, -0.02, 0.046, 0.078],
      [ 0.02,  0.14, 0.044, 0.074],
    ];
    for (const [ox, oz, rad, h] of matureCluster) {
      emitPuffball(cx + ox, cz + oz, rad, h, false, rng());
    }

    // Pair of fresh snow-white Gem-Studded Puffballs nestled into the bright emerald moss edge! (exact 9657.jpg!)
    emitPuffball(cx - 0.24, cz + 0.12, 0.050, 0.105, true, rng());
    emitPuffball(cx - 0.17, cz + 0.22, 0.036, 0.078, true, rng());
  };

  // ===========================================================================
  // VIEW 5: MIXED WOODLAND & MEADOW GLADE (HERO DIORAMA UNITING ALL 4 FUNGAL GROUPS!)
  // ===========================================================================
  const buildWoodlandMeadowGlade = (cx: number, cz: number) => {
    // Back-left: Moss-draped Oak Nurse Log with stepped Artist's Bracket shelves
    buildBracketLogsScene(cx - 0.18, cz - 0.42, false);
    // Front-left damp humus & moss hollow: Gem-Studded & Mature Pear-Shaped Puffball cluster
    buildPuffballsHollow(cx - 0.48, cz + 0.34);
    // Front-right damp grass hollow: Glowing Scarlet & Apricot Meadow Waxcaps
    buildWaxcapsCluster(cx + 0.44, cz + 0.30);
    // Sweeping meadow arc around front/right perimeter: Fairy-Ring Mushrooms
    buildFairyRingScene(cx + 0.08, cz + 0.12, 0.88, false);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 GROUPS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.16, centerZ = 0, radius = 1.28;
  let macroTarget: [number, number, number] = [0.36, 0.08, 0.28];

  if (view === 'glade') {
    buildWoodlandMeadowGlade(0, 0);
    centerX = 0.0; centerY = 0.16; centerZ = 0.02; radius = 1.32;
    macroTarget = [0.42, 0.09, 0.30];
  } else if (view === 'brackets') {
    buildBracketLogsScene(0, 0, true);
    centerX = 0.0; centerY = 0.24; centerZ = 0.04; radius = 1.12;
    macroTarget = [-0.26, 0.26, -0.14];
  } else if (view === 'waxcaps') {
    buildWaxcapsCluster(0, 0);
    centerX = 0.04; centerY = 0.08; centerZ = 0.02; radius = 0.56;
    macroTarget = [0.02, 0.09, 0.04];
  } else if (view === 'fairy_ring') {
    buildFairyRingScene(0, 0, 0.78, true);
    centerX = 0.0; centerY = 0.06; centerZ = 0.0; radius = 1.04;
    macroTarget = [0.68, 0.07, 0.26];
  } else if (view === 'puffballs') {
    buildPuffballsHollow(0, 0);
    centerX = -0.02; centerY = 0.06; centerZ = 0.04; radius = 0.56;
    macroTarget = [0.04, 0.07, 0.04];
  } else {
    buildBracketLogsScene(-1.18,  0.96, true);
    buildWaxcapsCluster(   1.02,  0.96);
    buildFairyRingScene(  -1.08, -0.96, 0.64, true);
    buildPuffballsHollow(  1.02, -0.96);
    centerX = 0; centerY = 0.14; centerZ = 0; radius = 2.45;
    macroTarget = [1.02, 0.09, 0.96];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / WOODLAND_FUNGI_STRIDE,
    fungiCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders (100% Pure ASCII, ZERO GLSL ES 3.00 reserved keywords!)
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
    sky = mix(uHorizonCol, vec3(0.025, 0.038, 0.022), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Damp Woodland-Edge Moss & Meadow Turf Floor (y = 0.0)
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

  float n1 = noise2(vWorldPos.xz * 1.4);
  float n2 = noise2(vWorldPos.xz * 4.8 + vec2(3.1, -2.7));
  float n3 = noise2(vWorldPos.xz * 13.5 - vec2(1.4, 5.2));
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  float aut = smoothstep(0.54, 0.74, uSeason) * (1.0 - win * 0.85);

  vec3 turfCol = mix(vec3(0.045, 0.135, 0.032), vec3(0.095, 0.215, 0.048), n2);
  vec3 humusCol = mix(vec3(0.068, 0.046, 0.028), vec3(0.145, 0.092, 0.048), n3);
  vec3 albedo = mix(humusCol, turfCol, smoothstep(0.32, 0.70, n1));
  albedo = mix(albedo, vec3(0.20, 0.13, 0.045), aut * smoothstep(0.45, 0.78, n2) * 0.55);
  albedo *= mix(1.0, 0.68, uWet);

  float snowMask = clamp(uSnow * smoothstep(0.30, 0.72, n1 * 0.6 + n2 * 0.4), 0.0, 0.90);
  albedo = mix(albedo, vec3(0.88, 0.93, 0.98), snowMask);

  // Soft contact AO right under central woodland glade
  float ao = mix(0.68, 1.0, smoothstep(0.4, 2.2, r));
  vec3 L = normalize(uSunDir);
  vec3 lit = albedo * ao * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.88);
  float edgeFade = smoothstep(12.0, 28.0, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.48, 0.20 + n3 * 0.24, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// --- 100% Pure 3D ASCII Woodland & Meadow Fungi Shader (Waxy Specular + Spore-Puff Drift + 4-Season Phenology!) ---
const PURE_FUNGI_VS = `#version 300 es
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

  float spr = smoothstep(0.06, 0.24, uSeason) * (1.0 - smoothstep(0.36, 0.48, uSeason));
  float win = clamp(smoothstep(0.85, 0.95, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  float aut = smoothstep(0.52 - pSeed * 0.06, 0.72 - pSeed * 0.04, uSeason) * (1.0 - win * 0.85);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // 1. 4-Season Fungal & Woodland Floor Phenology
  if (kind < 0.5) {
    // Substrate: nurse log, birch bark, leaf litter, moss cushions & damp grass tufts
    if (variant >= 0.80) {
      albedo = mix(albedo, albedo * vec3(1.12, 1.20, 0.84), spr * 0.45);
      albedo = mix(albedo, vec3(0.28, 0.24, 0.08), aut * 0.42);
      albedo = mix(albedo, vec3(0.14, 0.22, 0.12), win * 0.60);
    }
  } else if (kind < 1.5) {
    // Perennial woody Bracket / Shelf Fungi: persist all 4 seasons! Slightly deeper weathered crust in Winter.
    albedo = mix(albedo, albedo * vec3(0.88, 0.86, 0.84), win * 0.45);
  } else if (kind < 2.5) {
    // Meadow Waxcaps (Hygrocybe): peak in damp late Summer & Autumn Flush (0.42..0.82), shrink in Spring, recede in Winter!
    float flush = smoothstep(0.16 + pSeed * 0.06, 0.48, uSeason) * (1.0 - smoothstep(0.80 + pSeed * 0.05, 0.90, uSeason));
    sizeScale = mix(0.42, 1.06, flush);
    if (win > 0.45) vDiscard = 1.0;
    albedo = mix(albedo, albedo * vec3(1.08, 1.04, 0.96), aut * 0.35);
  } else if (kind < 3.5) {
    // Fairy-Ring Mushrooms (Marasmius oreades): fruit from late Spring through Autumn, recede in hard Winter frost!
    float ringFlush = smoothstep(0.12 + pSeed * 0.05, 0.30, uSeason) * (1.0 - smoothstep(0.82 + pSeed * 0.05, 0.91, uSeason));
    sizeScale = mix(0.55, 1.04, ringFlush);
    if (win > 0.48) vDiscard = 1.0;
  } else {
    // Puffballs (Lycoperdon):
    if (variant >= 0.82) {
      // Drifting spore-puff motes: active during Autumn Flush & breezy weather!
      float puffOn = smoothstep(0.48, 0.68, uSeason) * (1.0 - win * 0.90);
      if (puffOn < 0.15) vDiscard = 1.0;
      float drift = fract(uTime * (0.28 + uWind * 0.35) + pSeed);
      pos.y += drift * 0.22;
      pos.x += sin(uTime * 1.8 + pSeed * 20.0) * 0.04 + drift * uWind * 0.16;
      pos.z += cos(uTime * 1.5 + pSeed * 17.0) * 0.04;
      sizeScale = puffOn * (1.0 - drift * 0.65);
    } else if (variant < 0.45) {
      // Young white Gem-Studded Puffballs: crisp & bright in Spring/Summer/Autumn, weather to tan-brown in Winter!
      albedo = mix(albedo, vec3(0.42, 0.34, 0.24), win * 0.85);
      sizeScale = mix(1.0, 0.80, win);
    } else {
      // Mature papery Pear-Shaped Puffball husks persist into Winter as dark dried spore sacs!
      albedo = mix(albedo, albedo * vec3(0.70, 0.64, 0.58), win * 0.68);
    }
  }

  // 2. Gentle Meadow Breeze Sway on Grass & Tall Mushroom Stipes
  if (flex > 0.001 && !(kind > 3.5 && variant >= 0.82)) {
    float gust = sin(uTime * (1.6 + uWind * 2.6) + pos.x * 4.5 + pos.z * 3.8);
    float sway = (0.004 + uWind * 0.022) * flex;
    pos.x += gust * sway;
    pos.z += cos(uTime * (1.3 + uWind * 2.1) + pos.z * 5.0) * sway * 0.65;
  }

  // 3. Frost & Snow Rime on Upper Ledges of Nurse Log & Bracket Shelves
  vec3 L = normalize(uSunDir);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.52, 0.88, N.y) * smoothstep(0.02, 0.12, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.78);

  // 4. Glossy Waxy Specular on Meadow Waxcaps + Subsurface Translucent Gill Glow!
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.58) / 1.58, 0.0, 1.0);

  float isWaxyCap = (kind > 1.5 && kind < 2.5 && variant < 0.55) ? 1.0 : 0.0;
  float isGills   = ((kind > 1.5 && kind < 3.5) && variant >= 0.55) ? 1.0 : 0.0;
  float rim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Signature glossy slimy-waxy sheen on Scarlet & Apricot Waxcaps (9651, 9652.jpg!)
  float waxSpec = (isWaxyCap * (0.62 + uWet * 0.35) + uWet * 0.22) * pow(max(dot(N, H), 0.0), 48.0) * (1.0 - snowCoat);
  // Warm translucent subsurface glow through mushroom caps & gills!
  float sssGlow = (isWaxyCap * 0.35 + isGills * 0.55) * (rim * 0.30 + backLight * 0.52) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.020, 0.026, 0.018), uSkyCol * 0.38 + vec3(0.052, 0.064, 0.044), N.y * 0.5 + 0.5) * 0.52;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.22);

  vec3 lit = albedo * (hemi + direct)
           + vec3(1.00, 0.96, 0.90) * waxSpec * uSunCol
           + albedo * sssGlow * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.08);
  float maxPx = (kind < 0.5) ? 20.0 : 16.5;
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

const PURE_FUNGI_FS = `#version 300 es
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

    vec2 c = gl_PointCoord - 0.5;
    float maxR2 = (vKind < 0.5) ? 0.46 : 0.42;
    if (dot(c, c) > maxR2) discard;
    outColor = vec4(mix(vColor * 0.85, min(vColor * 1.13 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
  } else {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.34) discard;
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
    p.x += t * (1.0 + uWind * 2.4);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.065 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 0.5), 2.5, 8.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(6.5, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 0.8 + t * uWind * 1.8;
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

export class WoodlandMeadowFungiLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: WoodlandFungiLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private fungiProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private fungiVao: WebGLVertexArrayObject;
  private fungiVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedWoodlandFungiCloud;

  private orbitYaw = 0.44;
  private orbitPitch = 0.48;
  private orbitDist = 2.6;
  private orbitTarget: [number, number, number] = [0.0, 0.16, 0.02];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: WoodlandFungiLabState = {
    seed: 20261231,
    view: 'glade',
    seasonPhase: 0.72, // Autumn Flush: peak Waxcaps, Fairy-Ring, Puffball spores & Bracket shelves!
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'golden',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    fungiCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: WoodlandFungiLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Woodland & Meadow Fungi Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.fungiProg = compileProgram(gl, PURE_FUNGI_VS, PURE_FUNGI_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.fungiVao = mkVao();
    this.fungiVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateWoodlandMeadowFungi(this.state.seed, this.state.view);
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
    const rng = createRng(99977);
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
    const strideBytes = WOODLAND_FUNGI_STRIDE * 4;
    gl.bindVertexArray(this.fungiVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fungiVbo);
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
    this.state.fungiCount = this.cloud.fungiCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: WoodlandFungiView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateWoodlandMeadowFungi(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: WoodlandFungiView): void {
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

  public setWeather(w: WoodlandFungiWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: WoodlandFungiTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: WoodlandFungiAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: WoodlandFungiCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.44;
      this.orbitPitch = 0.48;
      this.orbitDist = r * 1.96;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.32;
      this.orbitPitch = 0.28;
      this.orbitDist = 0.44;
    } else if (preset === 'low') {
      // Forest-floor beetle-eye view looking slightly up under gills & bracket pore undersides!
      this.orbitTarget = [cx, Math.max(0.08, cy), cz];
      this.orbitYaw = 0.58;
      this.orbitPitch = 0.08;
      this.orbitDist = Math.min(1.25, r * 1.18);
    } else {
      this.orbitTarget = [cx, cy * 0.5, cz];
      this.orbitYaw = 0.14;
      this.orbitPitch = 1.42;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.20, 12.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.04, 1.52);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.20, 12.0);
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
    let sunDir: [number, number, number] = [0.42, 0.72, 0.55];
    let sunCol: [number, number, number] = [1.62, 1.56, 1.40];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.84, 0.28, 0.46];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.56, 0.34, 0.76];
      sunCol = [1.84, 1.42, 0.88];
      skyCol = [0.46, 0.62, 0.94];
      zenithCol = [0.16, 0.36, 0.76];
      horizonCol = [0.92, 0.74, 0.50];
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
    const eyeY = Math.max(0.05, this.orbitTarget[1] + sp * this.orbitDist);
    const eye: [number, number, number] = [
      this.orbitTarget[0] + sy * cp * this.orbitDist,
      eyeY,
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (45 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.02, 140.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.14 :
      this.state.weather === 'breeze' ? 0.46 :
      this.state.weather === 'rain' ? 0.64 :
      this.state.weather === 'snow' ? 0.26 : 1.00;
    const wet = this.state.weather === 'rain' ? 0.95 : this.state.weather === 'storm' ? 0.72 : 0.20;
    const snow = this.state.weather === 'snow' ? 0.92 : 0.0;
    const storm = this.state.weather === 'storm' ? 0.88 : this.state.weather === 'rain' ? 0.58 : this.state.weather === 'snow' ? 0.42 : 0.0;

    const cellW = this.state.asciiMode === 'ultra' ? 2.2 : this.state.asciiMode === 'pixel' ? 2.8 : 4.8;
    const cellH = this.state.asciiMode === 'ultra' ? 3.0 : this.state.asciiMode === 'pixel' ? 3.8 : 6.4;
    const asciiDepth = this.state.asciiMode === 'ultra' ? 0.36 : this.state.asciiMode === 'pixel' ? 0.44 : 0.56;

    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0.02, 0.03, 0.02, 1.0);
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

    // 2. Damp Woodland & Meadow Ground Plane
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

    // 3. 100% Pure 3D ASCII Woodland & Meadow Fungi
    gl.useProgram(this.fungiProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.fungiProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.fungiProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.fungiProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.fungiProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.fungiProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.fungiProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.fungiProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.fungiVao);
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
