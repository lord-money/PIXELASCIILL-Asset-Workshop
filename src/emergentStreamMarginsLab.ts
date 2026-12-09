// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora (Liquid-Based) — 1. Emergent Stream Margins
// Emergent Stream Margins (roots underwater, stems in air — shallow inner point-bars & quiet bends, -0.4 m to +0.3 m):
//   1. Common Reed (Phragmites australis — tall jointed hollow culms, broad alternating lance leaves &
//      dramatic silky backlit feathery plumes swaying in river breezes — 9555, 9556, 9557, 9558.jpg)
//   2. Cattail / Bulrush (Typha latifolia — tall rigid sword-ribbon leaves, stout flower stalks, dense
//      velvety dark chocolate-brown cylindrical female spikes & pale tan male pollen spires — 9559, 9560, 9561.jpg)
//   3. Yellow Flag Iris (Iris pseudacorus — crisp vertical fanning sword-leaf rosettes rising from shallow
//      water & wet point-bar gravel, topped by golden-yellow 3-fall blossoms with amber-brown nectar guides — 9562, 9563, 9564.jpg)
//   4. Mixed Point-Bar Margin (Natural riparian zonation combining wet gravelly point-bar shoal, submerged
//      roots, blooming Yellow Flag Iris at the water's edge, mid-zone Cattails & tall plumed Reeds behind!)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes: 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), animated Pixel-ASCII shallow rippling stream water floor with Fresnel sky reflection,
//     sun glint, meniscus rings & underwater stem/root darkening below y = 0.0, true 3D multi-row solid ribbon
//     leaves, velvety cylindrical cattail heads, feathery downwind-swept reed plumes, 3-fall golden Iris blossoms
//     & full 4-season wetland phenology (including bursting Winter cattail fluff & backlit Autumn golden plumes!).

export type EmergentMarginView = 'all' | 'reed' | 'cattail' | 'iris' | 'pointbar';
export type EmergentMarginWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type EmergentMarginTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type EmergentMarginCamPreset = 'hero' | 'macro' | 'water' | 'top';
export type EmergentMarginAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface EmergentMarginLabState {
  seed: number;
  view: EmergentMarginView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: EmergentMarginWeather;
  timePreset: EmergentMarginTimePreset;
  camPreset: EmergentMarginCamPreset;
  asciiMode: EmergentMarginAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  stemCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y < 0.0 = underwater stems, rhizomes & submerged point-bar gravel!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = wet point-bar gravel/silt shoal & submerged rhizome roots (variant < 0.45),
//                              jointed hollow reed culms, stout cattail stalks & iris scapes (>= 0.45)
//                          1 = vertical sword-leaves, arching ribbon blades & sheathing reed leaves:
//                              variant < 0.34   -> Yellow Flag Iris crisp blue-green sword fans
//                              0.34..0.66       -> Cattail tall ribbon blades (some weathered straw tips)
//                              >= 0.66          -> Common Reed broad alternating lance leaves
//                          2 = Cattail / Bulrush heads:
//                              variant < 0.58   -> Dense velvety dark chocolate-brown female cigar spike
//                              >= 0.58          -> Slender pale golden-tan male pollen spire above cigar
//                          3 = Common Reed (Phragmites) feathery silky plumes (variant: 0=base -> 1=backlit tip!)
//                          4 = Yellow Flag Iris blossoms & buds:
//                              variant < 0.45   -> Vibrant golden-yellow drooping petal falls
//                              0.45..0.68       -> Warm amber-brown throat nectar-guide markings
//                              0.68..0.86       -> Upright yellow central standards
//                              >= 0.86          -> Clasping green-and-gold pointed floral buds
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const EMERGENT_MARGIN_STRIDE = 15;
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

export interface GeneratedEmergentMarginCloud {
  data: Float32Array;
  pointCount: number;
  stemCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateEmergentStreamMargins(seed: number, view: EmergentMarginView): GeneratedEmergentMarginCloud {
  const rng = createRng(seed ^ 0x41a8e72d);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let stemCount = 0;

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
  // SHARED HELPER 0: WET POINT-BAR SILT & RIVER GRAVEL SHOAL (-0.28 m underwater to +0.10 m damp edge!)
  //    (Gives authentic grounded muddy/gravelly stream margin like 9563.jpg!)
  // ===========================================================================
  const emitPointBarShoal = (
    cx: number, cz: number,
    rx: number, rz: number,
    crestY: number, subBaseY: number,
    budget: number, pSeed: number
  ) => {
    const golden = 2.39996323;
    const nPts = Math.max(450, Math.round(budget * dens));
    const phase = rng() * Math.PI * 2;
    for (let i = 0; i < nPts; i++) {
      const f = (i + rng()) / nPts;
      const rf = Math.sqrt(f);
      const ang = i * golden + (rng() - 0.5) * 0.35;
      const wobble = 1.0 + 0.16 * Math.sin(ang * 2.0 + phase) + 0.10 * Math.cos(ang * 3.0 - phase);
      const wx = cx + Math.cos(ang) * rx * wobble * rf;
      const wz = cz + Math.sin(ang) * rz * wobble * rf;
      const nM = fbm3(wx * 2.4 + 3.1, 0.2, wz * 2.4 - 1.9);
      const nF = fbm3(wx * 9.5 - 2.3, 0.5, wz * 9.5 + 4.2);
      // Gently sloping point-bar mound rising slightly above water at back/center, dipping below y = 0 at water margin!
      const bankSlope = smoothstepJS(1.0, 0.0, rf);
      const wy = mix(subBaseY, crestY, Math.pow(bankSlope, 0.78)) + (nM - 0.5) * 0.075 + (nF - 0.5) * 0.025;
      const isWetMud = (wy < 0.05);
      const st = mix(0.08, 0.24, nF * 0.55 + nM * 0.45) * (isWetMud ? 0.65 : 1.0);
      pushPt(wx, wy, wz, (nF - 0.5) * 0.28, 0.96, (nM - 0.5) * 0.28,
        st * 1.15, st * 0.92, st * 0.68,
        0, 2, rRange(0.017, 0.025), 0.0, pSeed, wy < 0.0 ? 0.14 : 0.30);
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: SOLID FLAT MULTI-ROW SWORD / RIBBON LEAF BLADE (ZERO THIN DOTTED STICKS!)
  // ===========================================================================
  const emitSwordBlade = (
    bx: number, by: number, bz: number,
    az: number, length: number, maxWidth: number,
    leanOut: number, archDrop: number,
    colBase: [number, number, number], colTip: [number, number, number],
    leafVariant: number, pSeed: number,
    isWeatheredStraw: boolean
  ) => {
    const ca = Math.cos(az), sa = Math.sin(az);
    const sx = -sa, sz = ca;
    const segs = Math.max(26, Math.round(length * 50.0 * sqrtDens));
    const twistDir = (rng() < 0.5 ? 1 : -1) * rRange(0.08, 0.28);

    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      // Graceful botanical curve: vertical sturdy rise -> outward lean -> natural tip arch (9561, 9562, 9564.jpg!)
      const outD = Math.pow(t, 1.35) * leanOut + Math.pow(t, 2.8) * archDrop * 0.48;
      const liftY = t * length * (1.0 - Math.pow(t, 2.4) * archDrop * 0.32);
      const px = bx + ca * outD;
      const py = by + liftY;
      const pz = bz + sa * outD;

      // Tapered sword profile: steady width through lower 65%, razor-sharp pointed tip at top!
      const wEnv = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.96) * (1.0 - smoothstepJS(0.68, 1.0, t) * 0.88);
      const halfW = maxWidth * 0.5 * clamp(wEnv, 0.14, 1.0);
      const flex = clamp(Math.pow(Math.max(0.0, (py + 0.05) / Math.max(0.4, length)), 1.65), 0.0, 0.96);

      // Tangent slope for outward blade normal
      const nx0 = ca * 0.65 + sx * (t * twistDir);
      const ny0 = 0.48 + t * 0.25;
      const nz0 = sa * 0.65 + sz * (t * twistDir);
      const [nx, ny, nz] = normalize3(nx0, ny0, nz0);

      // 3 points across width in wide mid-blade, 1 point at razor tip -> completely solid continuous green sword leaf!
      const cols = (halfW > 0.0085 && t < 0.84) ? 3 : 1;
      for (let c = 0; c < cols; c++) {
        const lat = (cols === 1) ? 0.0 : ((c - 1) * halfW * 0.82);
        const isKeel = (cols === 3 && c === 1);
        const keelBoost = isKeel ? 1.12 : 0.94;
        const tipFade = smoothstepJS(0.55, 1.0, t);
        let r: number, g: number, b: number;
        if (isWeatheredStraw) {
          r = mix(0.32, 0.68, t) * keelBoost;
          g = mix(0.28, 0.56, t) * keelBoost;
          b = mix(0.12, 0.26, t) * keelBoost;
        } else {
          r = mix(colBase[0], colTip[0], tipFade) * keelBoost;
          g = mix(colBase[1], colTip[1], tipFade) * keelBoost;
          b = mix(colBase[2], colTip[2], tipFade) * keelBoost;
        }
        const ptSz = clamp(halfW * (cols === 1 ? 1.35 : 0.96), 0.0046, 0.0155);
        pushPt(px + sx * lat, py, pz + sz * lat, nx, ny, nz,
          r, g, b, 1, t > 0.85 ? 15 : 3, ptSz, flex, pSeed, leafVariant);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: COMMON REED (PHRAGMITES AUSTRALIS — 9555, 9556, 9557, 9558.jpg!)
  // ===========================================================================
  const emitCommonReedStand = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    culmCount: number, windAz: number,
    withShoal: boolean
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;
    if (withShoal) {
      emitPointBarShoal(cx, cz, spreadX * 1.15, spreadZ * 1.15, 0.06, -0.26, 3600, pSeed);
    }

    const nCulms = Math.max(10, Math.round(culmCount * dens));
    const wCos = Math.cos(windAz), wSin = Math.sin(windAz);

    for (let i = 0; i < nCulms; i++) {
      stemCount++;
      const f = (i + rng()) / nCulms;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.5;
      const bx = cx + Math.cos(a) * spreadX * rf;
      const bz = cz + Math.sin(a) * spreadZ * rf;
      const by = rRange(-0.22, 0.02); // Roots & lower culm base genuinely underwater!

      const culmH = rRange(1.52, 2.48);
      const leanAmt = rRange(0.16, 0.44); // Signature river-breeze lean of reed stands (9556.jpg!)
      const leanA = windAz + rRange(-0.42, 0.42);
      const lCos = Math.cos(leanA), lSin = Math.sin(leanA);
      const hasPlume = (i % 5 !== 0);
      const culmSegs = Math.max(40, Math.round(culmH * 36.0));
      const cSeed = rng();

      const evalCulm = (t: number) => {
        const bend = Math.pow(t, 1.85) * leanAmt;
        return {
          x: bx + lCos * bend,
          y: by + t * culmH,
          z: bz + lSin * bend,
          flex: clamp(Math.pow(Math.max(0.0, (by + t * culmH) / culmH), 1.65), 0.0, 0.94),
        };
      };

      // 1. Hollow Jointed Bamboo-Like Reed Culm (green-to-straw-tan nodes — exact 9558.jpg!)
      for (let k = 0; k < culmSegs; k++) {
        const t = k / (culmSegs - 1);
        const p = evalCulm(t);
        const isNode = (k > 2 && k % 5 === 0);
        const r = isNode ? 0.34 : mix(0.14, 0.30, t);
        const g = isNode ? 0.36 : mix(0.32, 0.46, t);
        const b = isNode ? 0.14 : mix(0.07, 0.12, t);
        pushPt(p.x, p.y, p.z, lCos * 0.4, 0.85, lSin * 0.4,
          r, g, b, 0, 7, isNode ? 0.0115 : mix(0.010, 0.0052, t), p.flex, cSeed, 0.72);
      }

      // 2. Broad Alternating Lance-Shaped Reed Leaves sheathing the culm nodes (exact 9558.jpg!)
      const nLeaves = Math.floor(rRange(5, 8));
      const leafBaseAz = rng() * Math.PI * 2;
      for (let l = 0; l < nLeaves; l++) {
        const lt = mix(0.16, 0.78, l / Math.max(1, nLeaves - 1));
        const p = evalCulm(lt);
        if (p.y < 0.04) continue;
        // Alternate roughly 150-210 deg around culm, biased gently downwind (9555, 9558.jpg!)
        const la = mix(leafBaseAz + l * 2.85, windAz, 0.35) + rRange(-0.25, 0.25);
        const lLen = rRange(0.28, 0.48) * (1.0 - Math.abs(lt - 0.45) * 0.35);
        const lW = rRange(0.024, 0.036);
        const ca = Math.cos(la), sa = Math.sin(la);
        const sx = -sa, sz = ca;
        const lSegs = 16;
        for (let m = 0; m < lSegs; m++) {
          const mt = m / (lSegs - 1);
          const archX = ca * (mt * lLen);
          const archY = Math.sin(mt * Math.PI * 0.78) * (lLen * 0.28) - Math.pow(mt, 2.2) * (lLen * 0.36);
          const archZ = sa * (mt * lLen);
          const wEnv = Math.sin(Math.pow(mt, 0.65) * Math.PI * 0.96);
          const halfW = lW * 0.5 * clamp(wEnv, 0.16, 1.0);
          const flex = clamp(p.flex + mt * 0.18, 0.05, 0.96);
          const [nx, ny, nz] = normalize3(ca * 0.3, 0.92, sa * 0.3);
          const cols = (halfW > 0.0075 && mt < 0.80) ? 3 : 1;
          for (let c = 0; c < cols; c++) {
            const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.85);
            const shade = (cols === 3 && c === 1) ? 1.12 : 0.94;
            pushPt(p.x + archX + sx * lat, p.y + archY, p.z + archZ + sz * lat, nx, ny, nz,
              mix(0.12, 0.30, mt) * shade, mix(0.38, 0.56, mt) * shade, mix(0.05, 0.10, mt) * shade,
              1, mt > 0.82 ? 15 : 3, clamp(halfW * (cols === 1 ? 1.3 : 0.95), 0.0048, 0.014), flex, cSeed, 0.82);
          }
        }
      }

      // 3. Dramatic Silky Feathery Plumed Panicle Crown (exact 9555, 9556, 9557.jpg!)
      if (hasPlume) {
        const baseP = evalCulm(0.84);
        const plumeLen = rRange(0.28, 0.44);
        const nBranchlets = Math.max(22, Math.round(rRange(34, 46) * sqrtDens));
        const plumeHue = rng(); // Range from warm bronze-purplish tan to luminous champagne-gold! (9555, 9556, 9557.jpg!)

        for (let b = 0; b < nBranchlets; b++) {
          const bt = b / (nBranchlets - 1);
          const spineX = baseP.x + wCos * (bt * plumeLen * 0.48) + lCos * (bt * plumeLen * 0.18);
          const spineY = baseP.y + bt * plumeLen * 0.94;
          const spineZ = baseP.z + wSin * (bt * plumeLen * 0.48) + lSin * (bt * plumeLen * 0.18);

          // Classic teardrop / swept feathery plume envelope: widest at bt=0.28, tapering to a silky tip! (9557.jpg!)
          const env = Math.sin(Math.pow(bt, 0.68) * Math.PI * 0.95);
          const brLen = rRange(0.065, 0.145) * (0.25 + 0.85 * env);
          // Sweep raceme branches predominantly downwind with 3D conical volume!
          const spreadA = (b * golden) % (Math.PI * 2);
          const dirX = wCos * 0.72 + Math.cos(spreadA) * 0.58;
          const dirY = mix(0.55, 0.88, bt) + rRange(-0.18, 0.18);
          const dirZ = wSin * 0.72 + Math.sin(spreadA) * 0.58;
          const [dx, dy, dz] = normalize3(dirX, dirY, dirZ);

          const bSegs = 9;
          for (let k = 0; k < bSegs; k++) {
            const kt = k / (bSegs - 1);
            // Gentle gravity droop near tips of fluffy panicle branchlets
            const wx = spineX + dx * (kt * brLen);
            const wy = spineY + dy * (kt * brLen) - kt * kt * (brLen * 0.24);
            const wz = spineZ + dz * (kt * brLen);
            const lum = mix(0.56, 1.18, kt * 0.70 + bt * 0.30);
            // Deep warm chestnut-purple base -> silky sunlit golden-cream/silvery-beige feathery tips! (9555, 9556, 9557.jpg!)
            const r = mix(mix(0.32, 0.46, plumeHue), mix(0.76, 0.88, plumeHue), kt * 0.72 + bt * 0.28) * lum;
            const g = mix(mix(0.24, 0.36, plumeHue), mix(0.64, 0.76, plumeHue), kt * 0.72 + bt * 0.28) * lum;
            const bb = mix(mix(0.18, 0.26, plumeHue), mix(0.46, 0.62, plumeHue), kt * 0.72 + bt * 0.28) * lum;
            const flex = clamp(baseP.flex + bt * 0.14 + kt * 0.08, 0.35, 1.0);
            pushPt(wx, wy, wz, dx * 0.6, 0.75, dz * 0.6,
              r, g, bb, 3, k === bSegs - 1 ? 15 : (k % 2 === 0 ? 14 : 8),
              mix(0.0115, 0.0072, kt), flex, cSeed, clamp(kt * 0.65 + bt * 0.35, 0.0, 1.0));
          }
        }
      }
    }
  };

  // ===========================================================================
  // SPECIES 2: CATTAIL / BULRUSH (TYPHA LATIFOLIA — 9559, 9560, 9561.jpg!)
  // ===========================================================================
  const emitCattailStand = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    stalkCount: number, bladeCount: number,
    withShoal: boolean
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;
    if (withShoal) {
      emitPointBarShoal(cx, cz, spreadX * 1.18, spreadZ * 1.18, 0.05, -0.26, 3600, pSeed);
    }

    // 1. Tall Rigid Vertical Sword-Ribbon Cattail Leaves (9559, 9560, 9561.jpg!)
    const nBlades = Math.max(18, Math.round(bladeCount * dens));
    for (let i = 0; i < nBlades; i++) {
      const f = (i + rng()) / nBlades;
      const rf = Math.sqrt(f);
      const a = i * golden + (rng() - 0.5) * 0.45;
      const bx = cx + Math.cos(a) * spreadX * rf;
      const bz = cz + Math.sin(a) * spreadZ * rf;
      const by = rRange(-0.24, 0.01);
      const isStraw = (i % 7 === 0); // Occasional sun-dried tan arched blades like 9559, 9561.jpg!
      const len = rRange(1.15, 2.15);
      const w = rRange(0.022, 0.032);
      const leanOut = rRange(0.10, 0.42) * (isStraw ? 1.55 : 1.0);
      const archDrop = isStraw ? rRange(0.55, 0.92) : rRange(0.08, 0.42);
      emitSwordBlade(bx, by, bz, a + rRange(-0.8, 0.8), len, w, leanOut, archDrop,
        [0.09, 0.28, 0.07], [0.22, 0.46, 0.10], 0.50, rng(), isStraw);
    }

    // 2. Stout Upright Flower Stalks + Velvety Chocolate-Brown Cattail Heads + Pale Tan Male Pollen Spires! (9559, 9560, 9561.jpg!)
    const nStalks = Math.max(6, Math.round(stalkCount * dens));
    for (let i = 0; i < nStalks; i++) {
      stemCount++;
      const f = (i + 0.5) / nStalks;
      const rf = Math.sqrt(f) * 0.86;
      const a = i * golden * 1.3 + (rng() - 0.5) * 0.4;
      const bx = cx + Math.cos(a) * spreadX * rf;
      const bz = cz + Math.sin(a) * spreadZ * rf;
      const by = rRange(-0.22, 0.01);

      const headBotY = rRange(1.06, 1.58);
      const headH = rRange(0.17, 0.25);
      const headRad = rRange(0.022, 0.029);
      const maleNeck = rRange(0.014, 0.028); // Authentic narrow green neck between female cigar & male spire (9560.jpg!)
      const maleH = rRange(0.13, 0.22);
      const leanX = rRange(-0.14, 0.14);
      const leanZ = rRange(-0.14, 0.14);
      const sSeed = rng();

      const evalStalk = (y: number) => {
        const t = clamp((y - by) / Math.max(0.5, headBotY + headH + maleH - by), 0, 1);
        const bend = Math.pow(t, 1.7);
        return {
          x: bx + leanX * bend,
          y,
          z: bz + leanZ * bend,
          flex: clamp(Math.pow(Math.max(0.0, y / (headBotY + headH)), 1.65) * 0.68, 0.0, 0.72),
        };
      };

      // A. Stout Smooth Green Cylindrical Stalk (underwater base -> cattail head + slender green neck!)
      const stalkTop = headBotY + headH + maleNeck;
      const sSegs = 54;
      for (let k = 0; k < sSegs; k++) {
        const kt = k / (sSegs - 1);
        const y = mix(by, stalkTop, kt);
        const p = evalStalk(y);
        pushPt(p.x, p.y, p.z, 0.25, 0.90, 0.25,
          mix(0.10, 0.20, kt), mix(0.32, 0.48, kt), mix(0.06, 0.09, kt),
          0, 7, mix(0.0115, 0.0068, kt), p.flex, sSeed, 0.76);
      }

      // B. Dense Velvety Dark Chocolate-Cinnamon Cylindrical Female Spike ("Cattail Cigar" — exact 9559, 9560, 9561.jpg!)
      const nVelvet = Math.max(240, Math.round(460 * sqrtDens));
      const headTone = rng(); // Range from rich cinnamon-mahogany (9559) to deep velvety dark chocolate (9560)!
      for (let k = 0; k < nVelvet; k++) {
        const ht = (k + rng()) / nVelvet;
        const ang = k * golden * 2.3 + (rng() - 0.5) * 0.35;
        const y = headBotY + ht * headH;
        const p = evalStalk(y);
        // Smoothly rounded cigar shoulders at top & bottom caps (exact 9559, 9560.jpg!)
        const capEnv = Math.sin(clamp(ht, 0.01, 0.99) * Math.PI);
        const radProfile = Math.pow(capEnv, 0.24);
        const fuzz = 0.92 + 0.16 * rng();
        const r = headRad * radProfile * fuzz;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const wx = p.x + ca * r;
        const wz = p.z + sa * r;
        const ny = (ht < 0.12) ? -0.55 : (ht > 0.88 ? 0.55 : 0.12);
        const [nx, nyN, nz] = normalize3(ca, ny, sa);

        const tex = 0.84 + 0.30 * rng();
        const cr = mix(0.34, 0.48, headTone) * tex;
        const cg = mix(0.15, 0.22, headTone) * tex;
        const cb = mix(0.045, 0.072, headTone) * tex;
        pushPt(wx, y, wz, nx, nyN, nz,
          cr, cg, cb, 2, (k % 3 === 0) ? 0 : 2, rRange(0.0078, 0.0112), p.flex, sSeed, 0.28);
      }

      // C. Slender Pale Golden-Tan Fuzzy Male Pollen Spire sitting directly above the cigar! (exact 9559, 9560.jpg!)
      const maleStartY = headBotY + headH + maleNeck;
      const nMale = Math.max(58, Math.round(110 * sqrtDens));
      for (let k = 0; k < nMale; k++) {
        const mt = k / (nMale - 1);
        const ang = k * golden * 2.1;
        const y = maleStartY + mt * maleH;
        const p = evalStalk(y);
        const mr = mix(0.0095, 0.0022, Math.pow(mt, 0.72)) * (0.8 + 0.4 * rng());
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const sh = 0.82 + 0.32 * rng();
        pushPt(p.x + ca * mr, y, p.z + sa * mr, ca * 0.85, 0.45, sa * 0.85,
          0.66 * sh, 0.54 * sh, 0.28 * sh,
          2, mt > 0.75 ? 15 : 3, mix(0.0068, 0.0040, mt), clamp(p.flex + mt * 0.14, 0.1, 0.88), sSeed, 0.78);
      }
    }
  };

  // ===========================================================================
  // SPECIES 3: YELLOW FLAG IRIS (IRIS PSEUDACORUS — 9562, 9563, 9564.jpg!)
  // ===========================================================================
  const emitYellowFlagIrisBlossom = (
    fx: number, fy: number, fz: number,
    yaw: number, scale: number, flex: number, pSeed: number
  ) => {
    // 1. Clasping green floral spathe calyx right below the golden iris bloom
    for (let k = 0; k < 5; k++) {
      const t = k / 4.0;
      pushPt(fx, fy - 0.036 * scale + t * 0.038 * scale, fz,
        0.2, 0.9, 0.2, 0.14, 0.38, 0.07, 4, 3, 0.0095 * scale, flex * 0.9, pSeed, 0.92);
    }

    // 2. 3 Large Iconic Drooping Reflexed Golden-Yellow Petal Falls with Warm Amber-Brown Throat Markings! (9562, 9563, 9564.jpg!)
    for (let p = 0; p < 3; p++) {
      const pa = yaw + (p / 3.0) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const sx = -sa, sz = ca;
      const fallLen = 0.068 * scale;
      const fallMaxW = 0.036 * scale;
      const steps = 9;

      for (let k = 0; k < steps; k++) {
        const kt = k / (steps - 1);
        // Arch outward from throat, then reflex gracefully downward into a broad rounded golden paddle!
        const outR = (0.008 + Math.sin(kt * Math.PI * 0.72) * fallLen);
        const dropY = Math.sin(kt * Math.PI * 0.55) * (0.012 * scale) - Math.pow(kt, 1.85) * (0.048 * scale);
        const wEnv = Math.sin(Math.pow(kt, 0.78) * Math.PI * 0.96);
        const halfW = fallMaxW * 0.5 * clamp(wEnv, 0.22, 1.0);
        const [nx, ny, nz] = normalize3(ca * (0.3 + kt * 0.65), 0.90 - kt * 0.55, sa * (0.3 + kt * 0.65));

        const cols = (k >= 1 && k <= 7) ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const lat = cols === 1 ? 0.0 : ((c - 1) * halfW * 0.78);
          // Signature dark amber-orange / warm brown nectar-guide signal blotch right at the fall throat (k=1..2, center)!
          const isSignal = (k >= 1 && k <= 2 && (cols === 1 || c === 1));
          const r = isSignal ? 0.74 : mix(0.92, 0.98, kt);
          const g = isSignal ? 0.42 : mix(0.76, 0.88, kt);
          const b = isSignal ? 0.04 : mix(0.04, 0.10, kt);
          pushPt(fx + ca * outR + sx * lat, fy + dropY, fz + sa * outR + sz * lat,
            nx, ny, nz, r, g, b, 4, 3, clamp(halfW * 0.95, 0.0075, 0.0145) * scale, flex, pSeed,
            isSignal ? 0.55 : 0.22);
        }
      }
    }

    // 3. 3 Smaller Upright Golden Inner Standards & Style-Arm Crown (9562, 9563.jpg!)
    for (let s = 0; s < 3; s++) {
      const sa = yaw + (s / 3.0) * Math.PI * 2 + Math.PI / 3.0;
      const ca = Math.cos(sa), ss = Math.sin(sa);
      for (let k = 0; k < 4; k++) {
        const kt = k / 3.0;
        const rOut = (0.007 + kt * 0.018) * scale;
        const upY = (0.006 + Math.sin(kt * Math.PI * 0.85) * 0.032) * scale;
        pushPt(fx + ca * rOut, fy + upY, fz + ss * rOut, ca * 0.4, 0.92, ss * 0.4,
          0.98, 0.86, 0.12, 4, 3, mix(0.0085, 0.0110, kt) * scale, flex, pSeed, 0.76);
      }
    }
  };

  const emitYellowFlagIrisStand = (
    cx: number, cz: number,
    spreadX: number, spreadZ: number,
    rosetteCount: number, scapeCount: number,
    withShoal: boolean
  ) => {
    const pSeed = rng();
    const golden = 2.39996323;
    if (withShoal) {
      emitPointBarShoal(cx, cz, spreadX * 1.18, spreadZ * 1.18, 0.07, -0.24, 3800, pSeed);
    }

    // 1. Dense Fanning Rosettes of Crisp Flat Vertical Sword-Leaves (exact 9562, 9563, 9564.jpg!)
    const nRosettes = Math.max(4, Math.round(rosetteCount * sqrtDens));
    for (let r = 0; r < nRosettes; r++) {
      const rf = Math.sqrt((r + 0.4) / nRosettes);
      const ra = r * golden + (rng() - 0.5) * 0.45;
      const rx = cx + Math.cos(ra) * spreadX * rf;
      const rz = cz + Math.sin(ra) * spreadZ * rf;
      const ry = rRange(-0.18, 0.04);
      const fanYaw = rng() * Math.PI * 2;
      const bladesInFan = Math.max(5, Math.round(rRange(7, 10) * sqrtDens));

      for (let b = 0; b < bladesInFan; b++) {
        // Classic Iris flat-plane equitant fan arrangement: inner swords shoot straight up, outer blades splay & arch over water! (9562, 9563.jpg!)
        const bf = (b / Math.max(1, bladesInFan - 1)) * 2.0 - 1.0; // -1..+1
        const fanSide = Math.abs(bf);
        const bladeAz = fanYaw + (bf >= 0 ? 0.0 : Math.PI) + rRange(-0.24, 0.24);
        const len = rRange(0.76, 1.38) * (1.0 - fanSide * 0.24);
        const w = rRange(0.024, 0.036);
        const leanOut = mix(0.06, 0.44, fanSide * fanSide);
        const archDrop = mix(0.04, 0.62, fanSide * fanSide);
        emitSwordBlade(rx, ry, rz, bladeAz, len, w, leanOut, archDrop,
          [0.06, 0.26, 0.08], [0.18, 0.48, 0.12], 0.18, rng(), false);
      }
    }

    // 2. Tall Branching Iris Flower Scapes crowned with Vibrant Golden-Yellow 3-Fall Blossoms & Buds! (9562, 9563, 9564.jpg!)
    const nScapes = Math.max(5, Math.round(scapeCount * dens));
    for (let s = 0; s < nScapes; s++) {
      stemCount++;
      const rf = Math.sqrt((s + 0.35) / nScapes) * 0.85;
      const a = s * golden * 1.4 + (rng() - 0.5) * 0.4;
      const sx0 = cx + Math.cos(a) * spreadX * rf;
      const sz0 = cz + Math.sin(a) * spreadZ * rf;
      const sy0 = rRange(-0.16, 0.04);
      const scapeH = rRange(0.86, 1.36);
      const leanX = Math.cos(a) * rRange(0.06, 0.22);
      const leanZ = Math.sin(a) * rRange(0.06, 0.22);
      const sSeed = rng();

      const segs = 36;
      for (let k = 0; k < segs; k++) {
        const kt = k / (segs - 1);
        const px = sx0 + leanX * Math.pow(kt, 1.5);
        const py = sy0 + kt * scapeH;
        const pz = sz0 + leanZ * Math.pow(kt, 1.5);
        const flex = clamp(Math.pow(Math.max(0.0, py / scapeH), 1.6) * 0.55, 0.0, 0.65);
        pushPt(px, py, pz, 0.2, 0.92, 0.2,
          mix(0.08, 0.18, kt), mix(0.32, 0.48, kt), mix(0.07, 0.10, kt),
          0, 7, mix(0.010, 0.0065, kt), flex, sSeed, 0.74);
      }

      // Main terminal golden-yellow Iris blossom at scape apex!
      const topX = sx0 + leanX, topY = sy0 + scapeH, topZ = sz0 + leanZ;
      emitYellowFlagIrisBlossom(topX, topY, topZ, rng() * Math.PI * 2, rRange(0.95, 1.24), 0.58, sSeed);

      // 1-2 lower lateral blooming forks & unopened yellow-tipped floral buds (exact 9563.jpg!)
      const nSide = (s % 3 === 0) ? 2 : 1;
      for (let m = 0; m < nSide; m++) {
        const mt = (m === 0) ? 0.74 : 0.58;
        const ba = a + (m === 0 ? 1.1 : -1.1) + rRange(-0.3, 0.3);
        const bx0 = sx0 + leanX * Math.pow(mt, 1.5);
        const by0 = sy0 + mt * scapeH;
        const bz0 = sz0 + leanZ * Math.pow(mt, 1.5);
        const pedLen = rRange(0.09, 0.16);
        const bx1 = bx0 + Math.cos(ba) * pedLen * 0.62;
        const by1 = by0 + pedLen * 0.88;
        const bz1 = bz0 + Math.sin(ba) * pedLen * 0.62;
        for (let j = 0; j < 6; j++) {
          const jt = j / 5.0;
          pushPt(mix(bx0, bx1, jt), mix(by0, by1, jt), mix(bz0, bz1, jt),
            0.2, 0.92, 0.2, 0.12, 0.42, 0.08, 0, 7, 0.0062, 0.48, sSeed, 0.74);
        }
        if (m === 0) {
          emitYellowFlagIrisBlossom(bx1, by1, bz1, ba, rRange(0.82, 1.05), 0.52, sSeed);
        } else {
          // Pointed yellow-tipped unopened Iris bud (9562.jpg!)
          for (let j = 0; j < 5; j++) {
            const jt = j / 4.0;
            pushPt(bx1, by1 + jt * 0.055, bz1, 0.2, 0.95, 0.2,
              mix(0.16, 0.94, jt), mix(0.44, 0.82, jt), mix(0.08, 0.08, jt),
              4, 15, mix(0.0085, 0.0055, jt), 0.50, sSeed, 0.92);
          }
        }
      }
    }
  };

  // ===========================================================================
  // VIEW 4: MIXED POINT-BAR MARGIN (AUTHENTIC ECOLOGICAL STREAM-BEND ZONATION!)
  // ===========================================================================
  const buildMixedPointBarMargin = (cx: number, cz: number) => {
    const pSeed = rng();
    // Curved shallow gravel-and-silt inner point-bar shoal sloping down into the stream
    emitPointBarShoal(cx, cz - 0.12, 1.48, 1.12, 0.12, -0.28, 4600, pSeed);
    // Back upper bank: tall golden-plumed Common Reeds leaning gracefully in the river breeze
    emitCommonReedStand(cx - 0.22, cz - 0.42, 0.96, 0.46, 22, 0.42, false);
    // Mid-water quiet bend: velvety dark-brown Cattails / Bulrushes standing straight in shallow water
    emitCattailStand(cx + 0.48, cz + 0.08, 0.64, 0.46, 9, 28, false);
    // Front water's edge: vibrant blooming Yellow Flag Iris fans & golden blossoms dipping toward the stream!
    emitYellowFlagIrisStand(cx - 0.34, cz + 0.46, 0.76, 0.42, 8, 9, false);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 MARGINS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.82, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.06, 1.32, 0.08];

  if (view === 'reed') {
    emitCommonReedStand(0, 0, 0.92, 0.72, 34, 0.45, true);
    centerX = 0.12; centerY = 1.16; centerZ = 0.06; radius = 1.78;
    macroTarget = [0.22, 1.92, 0.12]; // Close-up on backlit feathery reed plumes!
  } else if (view === 'cattail') {
    emitCattailStand(0, 0, 0.86, 0.68, 15, 48, true);
    centerX = 0; centerY = 0.96; centerZ = 0; radius = 1.66;
    macroTarget = [0.06, 1.38, 0.08]; // Close-up on velvety chocolate cattail cigars & pale male spires!
  } else if (view === 'iris') {
    emitYellowFlagIrisStand(0, 0, 0.88, 0.68, 14, 17, true);
    centerX = 0; centerY = 0.64; centerZ = 0; radius = 1.48;
    macroTarget = [0.08, 1.02, 0.14]; // Close-up on vibrant golden 3-fall Yellow Flag Iris blossoms!
  } else if (view === 'pointbar') {
    buildMixedPointBarMargin(0, 0);
    centerX = 0; centerY = 0.96; centerZ = 0; radius = 1.98;
    macroTarget = [-0.26, 0.96, 0.42];
  } else {
    emitCommonReedStand(    -2.20,  1.80, 0.82, 0.62, 26, 0.45, true);
    emitCattailStand(        2.20,  1.80, 0.78, 0.60, 12, 36, true);
    emitYellowFlagIrisStand(-2.20, -1.80, 0.78, 0.60,  9, 10, true);
    buildMixedPointBarMargin(2.20, -1.80);
    centerX = 0; centerY = 0.96; centerZ = 0; radius = 4.18;
    macroTarget = [-2.12, 1.88, 1.86];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / EMERGENT_MARGIN_STRIDE,
    stemCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Animated Shallow Rippling Stream Water & Emergent Flora!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.08, 0.10), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Animated Shallow Rippling Stream Water Surface (y = 0.0) with Fresnel Sky Reflection, Sun Sparkles & Translucent Shallow Bed!
const WATER_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vWorldPos;
void main() {
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const WATER_FS = `#version 300 es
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
uniform vec3 uZenithCol;
uniform vec3 uHorizonCol;
uniform float uTime;
uniform float uWind;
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

  // Flowing gentle stream current ripples + concentric emergent-zone meniscus wavelets!
  vec2 flowUv = vWorldPos.xz * 2.4 + vec2(uTime * 0.32, uTime * 0.18);
  vec2 flowUv2 = vWorldPos.xz * 5.2 - vec2(uTime * 0.24, -uTime * 0.36);
  float w1 = noise2(flowUv);
  float w2 = noise2(flowUv2);
  float meniscus = sin(r * 14.0 - uTime * 2.2) * exp(-r * 0.65) * 0.16;

  float nx = (w1 - 0.5) * (0.20 + uWind * 0.18) + (w2 - 0.5) * 0.12 + meniscus * (vWorldPos.x / max(r, 0.2));
  float nz = (w2 - 0.5) * (0.20 + uWind * 0.18) - (w1 - 0.5) * 0.12 + meniscus * (vWorldPos.z / max(r, 0.2));
  vec3 N = normalize(vec3(nx, 1.0, nz));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 R = reflect(-V, N);
  float fresnel = clamp(0.14 + 0.86 * pow(1.0 - max(dot(N, V), 0.0), 4.0), 0.0, 0.94);

  // Shallow translucent river bed (olive-amber river silt + mossy pebble shimmer near center, deeper teal-slate further out)
  float bedN = noise2(vWorldPos.xz * 4.5);
  vec3 shallowBed = mix(vec3(0.055, 0.070, 0.048), vec3(0.105, 0.115, 0.072), bedN);
  vec3 deepWater  = vec3(0.025, 0.068, 0.088);
  vec3 waterBody  = mix(shallowBed, deepWater, smoothstep(1.2, 6.5, r)) * (uSkyCol * 0.45 + uSunCol * max(L.y, 0.0) * 0.72);

  // Sky reflection + crisp solar sparkle ripples on stream water (exact 9563, 9564.jpg!)
  vec3 skyRefl = mix(uHorizonCol, uZenithCol, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0)) * 0.92;
  float sunGlint = pow(max(dot(R, L), 0.0), 72.0) * 1.45 + pow(max(dot(R, L), 0.0), 14.0) * 0.16;
  vec3 lit = mix(waterBody, skyRefl, fresnel * 0.82) + uSunCol * sunGlint;

  // Frosty thin ice glaze near edges when Snow weather is active
  if (uSnow > 0.2) {
    float iceMask = uSnow * smoothstep(0.32, 0.78, w1 * 0.55 + w2 * 0.45);
    lit = mix(lit, vec3(0.76, 0.86, 0.95) * (uSkyCol * 0.5 + uSunCol * max(L.y, 0.1) * 0.6), iceMask * 0.45);
  }

  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);
  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.62, 0.28 + w2 * 0.30, uAtlas, uGlyphCount);

  // Semi-translucent near the shallow emergent roots (alpha 0.64 near center -> 0.96 further out) so submerged stems/gravel peek cleanly through!
  float alpha = mix(0.66, 0.96, clamp(smoothstep(0.8, 4.8, r) + fresnel * 0.42, 0.0, 1.0)) * (1.0 - edgeFade);
  outColor = vec4(srgb, alpha);
}
`;

// --- 100% Pure 3D ASCII Emergent Stream Margins Shader ---
const PURE_EMERGENT_VS = `#version 300 es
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

  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.38, 0.56, uSeason));
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  // --- 1. 4-SEASON WETLAND EMERGENT PHENOLOGY ---
  if (kind > 0.5 && kind < 1.5) {
    // kind=1: Tall sword-leaves, cattail ribbons & reed blades
    // Spring = fresh vivid emerald-lime shoots; Summer = deep lush wetland green; Autumn = golden-straw amber; Winter = pale dry straw reeds (Iris dies back low!)
    albedo = mix(albedo, albedo * vec3(1.14, 1.18, 0.85), spr * 0.45);
    vec3 strawGold = vec3(0.56, 0.45, 0.18);
    albedo = mix(albedo, strawGold, aut * 0.82);
    vec3 winStraw = vec3(0.46, 0.40, 0.24);
    albedo = mix(albedo, winStraw, win * 0.90);
    if (variant < 0.34 && win > 0.25) {
      // Yellow Flag Iris blades die back low in deep Winter!
      pos.y = mix(pos.y, min(pos.y, 0.22), win * 0.85);
      sizeScale = mix(1.0, 0.75, win);
    }
  } else if (kind > 1.5 && kind < 2.5) {
    // kind=2: Velvety Cattail heads (< 0.58) & slender pale male pollen spires (>= 0.58)
    if (variant < 0.58) {
      // Spring = young olive-tan cigar -> Summer = rich velvety dark chocolate -> Autumn = deep mahogany -> Winter = bursting fluffy silver-white seed-down!
      albedo = mix(albedo, vec3(0.28, 0.34, 0.10), spr * 0.72);
      albedo = mix(albedo, vec3(0.26, 0.11, 0.03), aut * 0.45);
      // Winter bursting cattail fluff puffs out slightly larger & silver-cream!
      float puff = win * smoothstep(0.35, 0.95, pSeed + 0.35);
      albedo = mix(albedo, vec3(0.84, 0.82, 0.76), puff * 0.88);
      sizeScale = 1.0 + puff * 0.42;
      pos.x += (pSeed - 0.5) * 0.025 * puff;
    } else {
      // Male pollen spike peaks in Spring/early Summer, dries into pale thin spire by Autumn/Winter
      albedo = mix(albedo, vec3(0.76, 0.68, 0.24), spr * 0.65);
      albedo = mix(albedo, vec3(0.44, 0.38, 0.24), clamp(aut + win, 0.0, 1.0) * 0.80);
      sizeScale = mix(1.0, 0.58, win);
    }
  } else if (kind > 2.5 && kind < 3.5) {
    // kind=3: Feathery Common Reed (Phragmites) Plumes!
    // Emerge purple-bronze in late Spring/Summer -> luminous backlit golden-champagne in Autumn -> silvery-beige plumes persisting all Winter! (9555, 9556, 9557.jpg!)
    float emerge = smoothstep(0.14 + pSeed * 0.05, 0.30 + pSeed * 0.05, uSeason);
    float persist = clamp(emerge + win, 0.0, 1.0);
    sizeScale = mix(0.25, 1.08, persist);
    albedo = mix(albedo, albedo * vec3(0.90, 0.78, 0.86), spr * 0.55);
    albedo = mix(albedo, vec3(0.84, 0.70, 0.44) * mix(0.75, 1.15, variant), aut * 0.82);
    albedo = mix(albedo, vec3(0.78, 0.74, 0.66) * mix(0.78, 1.12, variant), win * 0.88);
  } else if (kind > 3.5) {
    // kind=4: Vibrant Golden-Yellow Flag Iris Blossoms & Buds (peak late Spring through mid Summer: 0.16..0.60!)
    float bloomIn  = smoothstep(0.12 + pSeed * 0.05, 0.22 + pSeed * 0.05, uSeason);
    float bloomOut = 1.0 - smoothstep(0.54 + pSeed * 0.06, 0.66 + pSeed * 0.05, uSeason);
    sizeScale = bloomIn * bloomOut;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else {
    // kind=0: Culms & stalks dry to warm golden straw in Autumn/Winter
    if (variant >= 0.45) {
      albedo = mix(albedo, vec3(0.46, 0.36, 0.16), clamp(aut + win, 0.0, 1.0) * 0.85);
    }
  }

  // --- 2. RIVER-BREEZE SWAY (FLUID WAVE RIPPLING THROUGH REEDS, CATTAILS & IRIS!) ---
  if (flex > 0.001) {
    float wave1 = sin(pos.x * 1.8 + pos.z * 1.4 - uTime * (1.7 + uWind * 3.1));
    float wave2 = cos(pos.x * 3.1 - pos.z * 2.2 - uTime * (2.5 + uWind * 3.6));
    float gust = (0.014 + uWind * 0.145) * flex * (wave1 * 0.74 + wave2 * 0.26);
    pos.x += gust;
    pos.z += gust * 0.46;
    pos.y -= abs(gust) * 0.16 * flex; // Natural arc shortening as tall reed bends in the wind!
  }

  // --- 3. UNDERWATER ROOT/STEM ATTENUATION (y < 0.0) & RAIN/SNOW ---
  float subDepth = clamp(-pos.y * 3.2, 0.0, 1.0);
  albedo = mix(albedo, albedo * vec3(0.42, 0.56, 0.50), subDepth * 0.72);
  albedo *= mix(1.0, (kind < 0.5 ? 0.72 : 0.90), uWet * 0.48);

  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.42, 0.85, N.y) * smoothstep(0.02, 0.18, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.78);

  // --- 4. BACKLIT SILKY REED PLUMES, VELVETY CATTAIL RIM & LUMINOUS IRIS PETALS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isLeaf   = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isCigar  = (kind > 1.5 && kind < 2.5 && variant < 0.58) ? 1.0 : 0.0;
  float isPlume  = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isIris   = (kind > 3.5) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);

  // Iconic luminous backlit golden halo on silky Phragmites reed plumes! (9555, 9557.jpg!)
  float plumeHalo = isPlume * (rim * 0.62 + backLight * 0.75) * max(L.y + 0.28, 0.0);
  // Subtle warm velvety fuzz sheen on dark chocolate cattail cigars (9559, 9560.jpg!)
  float cigarVelvet = isCigar * rim * 0.24 * max(L.y + 0.25, 0.0);
  // Bright translucent glow through golden Yellow Flag Iris petals & sunlit sword blades (9562, 9564.jpg!)
  float leafSss = isLeaf * (rim * 0.16 + backLight * 0.34) * max(L.y + 0.25, 0.0);
  float irisGlow = isIris * (rim * 0.24 + backLight * 0.50) * max(L.y + 0.25, 0.0);

  vec3 hemi = mix(vec3(0.020, 0.032, 0.024), uSkyCol * 0.34 + vec3(0.044, 0.062, 0.044), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.94, 0.84, 0.58) * plumeHalo * uSunCol
           + vec3(0.56, 0.30, 0.10) * cigarVelvet * uSunCol
           + vec3(0.28, 0.64, 0.12) * leafSss * uSunCol
           + vec3(1.00, 0.88, 0.14) * irisGlow * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isPlume > 0.5) ? 10.5 : ((kind < 0.5) ? 16.0 : ((isCigar > 0.5) ? 11.5 : 13.5));
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 1.7, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

const PURE_EMERGENT_FS = `#version 300 es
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

    if (vKind > 2.5 && vKind < 3.5) {
      // Feathery silky reed plume spikelets
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.34) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.15 + vec3(0.015), vec3(1.0)), smoothstep(0.24, 0.70, ink)), 1.0);
    } else if (vKind < 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.80, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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

export class EmergentStreamMarginsLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: EmergentMarginLabState) => void;

  private skyProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private floraProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private floraVao: WebGLVertexArrayObject;
  private floraVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedEmergentMarginCloud;

  private orbitYaw = 0.44;
  private orbitPitch = 0.22;
  private orbitDist = 4.2;
  private orbitTarget: [number, number, number] = [0, 0.96, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: EmergentMarginLabState = {
    seed: 20261226,
    view: 'pointbar',
    seasonPhase: 0.42,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    stemCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: EmergentMarginLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Emergent Stream Margins Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.floraProg = compileProgram(gl, PURE_EMERGENT_VS, PURE_EMERGENT_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.floraVao = mkVao();
    this.floraVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initWaterMesh();
    this.initParticles();
    this.cloud = generateEmergentStreamMargins(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initWaterMesh(): void {
    const gl = this.gl;
    const s = 30.0;
    const verts = new Float32Array([
      -s, 0, -s,   s, 0, -s,   s, 0,  s,
      -s, 0, -s,   s, 0,  s,  -s, 0,  s,
    ]);
    gl.bindVertexArray(this.waterVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    gl.bindVertexArray(null);
  }

  private initParticles(): void {
    const gl = this.gl;
    const rng = createRng(99989);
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
    const strideBytes = EMERGENT_MARGIN_STRIDE * 4;
    gl.bindVertexArray(this.floraVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.floraVbo);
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

  public regenerate(newSeed?: number, newView?: EmergentMarginView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateEmergentStreamMargins(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: EmergentMarginView): void {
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

  public setWeather(w: EmergentMarginWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: EmergentMarginTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: EmergentMarginAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: EmergentMarginCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.44;
      this.orbitPitch = 0.22;
      this.orbitDist = r * 2.34;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.14;
      this.orbitDist = 0.92;
    } else if (preset === 'water') {
      // Low stream-skimming angle showing roots piercing translucent rippling water & tall stems against the sky!
      this.orbitTarget = [cx, cy * 0.62, cz];
      this.orbitYaw = 0.62;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.88;
    } else {
      this.orbitTarget = [cx, cy * 0.5, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.32;
      this.orbitDist = r * 2.28;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.36, 16.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.03, 1.48);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.36, 16.0);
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
    let sunDir: [number, number, number] = [0.54, 0.52, -0.66];
    let sunCol: [number, number, number] = [1.58, 1.52, 1.38];
    let skyCol: [number, number, number] = [0.44, 0.70, 1.06];
    let zenithCol: [number, number, number] = [0.15, 0.44, 0.90];
    let horizonCol: [number, number, number] = [0.66, 0.82, 0.96];

    if (this.state.timePreset === 'dawn') {
      sunDir = [0.84, 0.24, -0.48];
      sunCol = [1.65, 1.04, 0.68];
      skyCol = [0.48, 0.54, 0.86];
      zenithCol = [0.16, 0.26, 0.58];
      horizonCol = [0.86, 0.64, 0.52];
    } else if (this.state.timePreset === 'golden') {
      sunDir = [-0.62, 0.22, -0.75];
      sunCol = [1.88, 1.36, 0.74];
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
      Math.max(0.12, this.orbitTarget[1] + sp * this.orbitDist),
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
      this.state.weather === 'breeze' ? 0.48 :
      this.state.weather === 'rain' ? 0.60 :
      this.state.weather === 'snow' ? 0.34 : 1.00;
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

    // 2. 100% Pure 3D ASCII Emergent Flora + Submerged Roots & Point-Bar Shoal (drawn BEFORE translucent water so roots are visible underwater!)
    gl.disable(gl.BLEND);
    gl.useProgram(this.floraProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.floraProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.floraProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.floraProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.floraProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.floraVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 3. Translucent Animated Shallow Rippling Stream Water Surface (y = 0.0, blends cleanly over submerged roots/shoal while depth-tested behind emergent stems!)
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.waterProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.waterProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.waterProg, 'uRes'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.waterProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.waterProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uCamPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uSkyCol'), light.skyCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uZenithCol'), light.zenithCol);
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uSnow'), snow);
    gl.bindVertexArray(this.waterVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);

    // 4. Rain / Snow Particles
    let pMode = 0.0;
    if (this.state.weather === 'rain' || this.state.weather === 'storm') pMode = 2.0;
    else if (this.state.weather === 'snow') pMode = 3.0;

    if (pMode > 1.5) {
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
    }
    gl.disable(gl.BLEND);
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
