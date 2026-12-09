// PIXELASCIILL Asset Workshop — 6. Aquatic, Amphibious & Riparian Flora — 1. Emergent Stream Margins
// Emergent Stream Margins (roots underwater -0.38 m to damp bank +0.28 m, stems & plumes in air):
//   - Cattail / Bulrush (Typha latifolia): Tall glaucous blue-green spiraling strap-leaves, dense velvety
//     dark-chocolate cylindrical female cigar heads topped by slender tan male tips & bursting silky seed down.
//   - Common Reed (Phragmites australis): Tall jointed bamboo-like culms with nodal rings, wind-combed
//     lanceolate flag leaves & lush feathery plumose panicles shifting from dusky bronze-purple to backlit silver-gold.
//   - Yellow Flag Iris (Iris pseudacorus): Overlapping flattened equitant sword-leaf fans with raised midribs,
//     branching flower scapes bearing 3-fall golden-yellow veined iris blossoms & ribbed triangular Autumn pods.
//   - Mixed Point-Bar Bend: Natural riparian depth zonation from wading Cattails & swaying Common Reeds in the
//     shallows up to golden Yellow Flag Iris fans & wet river cobbles along the inner point-bar edge.
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - 15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'),
//     solid multi-column curved sword blades, plush velvet cattail cylinders, multi-branching feathery reed plumes,
//     true 3-fold golden iris blossoms with chestnut nectar veins, submerged root/rhizome collars, translucent
//     animated flowing stream water surface with Fresnel reflections & full 4-season riparian phenology!

export type EmergentMarginView = 'all' | 'cattail' | 'reed' | 'iris' | 'mixed';
export type EmergentMarginWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type EmergentMarginTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type EmergentMarginCamPreset = 'hero' | 'macro' | 'waterline' | 'top';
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
  clumpCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z  (y = 0.0 is the stream waterline! Roots/cobbles extend down to -0.38 m!)
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = submerged river cobbles/gravel (variant < 0.45), submerged rhizome crowns &
//                              wet dark lower culm bases (0.45..0.75), pale tan basal leaf sheaths (>= 0.75)
//                          1 = emergent sword-leaves, ribbon blades & jointed reed culms:
//                              variant < 0.35  -> Cattail glaucous blue-green strap-leaves
//                              0.35..0.68      -> Common Reed jointed culms & wind-combed flag leaves
//                              >= 0.68         -> Yellow Flag Iris crisp emerald equitant sword-leaves
//                          2 = Cattail / Bulrush heads:
//                              variant < 0.50  -> Plush velvety dark-chocolate cylindrical female cigar spike
//                              0.50..0.72      -> Slender withered tan male spike tip above cigar
//                              >= 0.72         -> Bursting fluffy silky cream-white Autumn/Winter cattail down
//                          3 = Common Reed (Phragmites) feathery plumose panicles (dusky purple-bronze in Summer ->
//                              luminous backlit silver-buff/straw-gold in Autumn & Winter!)
//                          4 = Yellow Flag Iris reproductive organs:
//                              variant < 0.50  -> Golden-yellow 3-fall Iris blossoms (0.35..0.50 = dark brown nectar veins!)
//                              >= 0.50         -> Plump triangular green-to-tan ribbed Autumn Iris seed capsules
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

// Gentle natural point-bar riverbed elevation profile:
// Shallow inner sand/gravel bar rising on the back-left (-Z / -X), sloping gently underwater to -0.34 m toward +Z!
export function evalPointBarHeight(x: number, z: number): number {
  const slope = -z * 0.14 - x * 0.035;
  const undul = (fbm3(x * 0.45 + 3.1, 0.2, z * 0.45 - 1.7) - 0.5) * 0.16;
  return clamp(slope + undul - 0.04, -0.38, 0.28);
}

export interface GeneratedEmergentMarginCloud {
  data: Float32Array;
  pointCount: number;
  clumpCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateEmergentStreamMargins(seed: number, view: EmergentMarginView): GeneratedEmergentMarginCloud {
  const rng = createRng(seed ^ 0x4b7e91d3);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let clumpCount = 0;

  const isAll = (view === 'all');
  const dens = isAll ? 0.36 : 1.0;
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
  // SHARED HELPER 0: WET RIVERBED COBBLES & SUBMERGED POINT-BAR STONES
  // ===========================================================================
  const emitWetRiverCobble = (
    cx: number, cz: number, rx: number, ry: number, rz: number,
    yaw: number, budget: number, pSeed: number
  ) => {
    const cy = evalPointBarHeight(cx, cz) - ry * 0.18;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const golden = 2.39996323;
    const nPts = Math.max(90, Math.round(budget * dens));
    const hue = rng();
    for (let i = 0; i < nPts; i++) {
      const u = (i + rng()) / nPts;
      const phi = Math.acos(clamp(1.0 - u * 1.04, -0.04, 1.0));
      const th = i * golden + (rng() - 0.5) * 0.28;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      const n = fbm3(cx * 3.0 + sx * 3.2, sy * 3.2, cz * 3.0 + sz * 3.2);
      const syD = sy > 0 ? Math.pow(sy, 0.72) : sy * 0.3;
      const lx = sx * rx * (0.90 + 0.18 * n), ly = syD * ry * (0.90 + 0.18 * n), lz = sz * rz * (0.90 + 0.18 * n);
      const wx = cx + lx * cyaw - lz * syaw, wy = cy + ly, wz = cz + lx * syaw + lz * cyaw;
      const [nx, ny, nz] = normalize3((sx / rx) * cyaw - (sz / rz) * syaw, Math.max(0.18, syD / ry), (sx / rx) * syaw + (sz / rz) * cyaw);
      // Smooth river-worn warm grey/ochre/slate cobble darkened where wet below waterline!
      const wetDark = wy < 0.04 ? 0.62 : 1.0;
      const st = mix(0.14, 0.36, n) * mix(0.65, 1.08, clamp(sy, 0, 1)) * wetDark;
      pushPt(wx, wy, wz, nx, ny, nz,
        st * mix(0.92, 1.12, hue), st * mix(0.94, 1.02, hue), st * mix(0.86, 1.00, hue),
        0, 2, rRange(0.015, 0.022), 0.0, pSeed, 0.25);
    }
  };

  // Submerged dark muddy rhizome crown & fibrous aquatic root collar anchoring each clump into the riverbed
  const emitSubmergedRhizomeCollar = (cx: number, by: number, cz: number, rad: number, pSeed: number) => {
    const pts = Math.max(24, Math.round(70 * dens));
    const golden = 2.39996323;
    for (let i = 0; i < pts; i++) {
      const a = i * golden + rng() * 0.5;
      const r = Math.sqrt((i + rng()) / pts) * rad;
      const wx = cx + Math.cos(a) * r;
      const wz = cz + Math.sin(a) * r;
      const wy = by + (1.0 - r / Math.max(0.05, rad)) * 0.065 + (rng() - 0.5) * 0.018;
      pushPt(wx, wy, wz, Math.cos(a) * 0.4, 0.88, Math.sin(a) * 0.4,
        rRange(0.08, 0.15), rRange(0.09, 0.14), rRange(0.04, 0.07),
        0, 2, rRange(0.014, 0.022), 0.0, pSeed, 0.60);
    }
  };

  // ===========================================================================
  // SHARED HELPER 1: SOLID MULTI-COLUMN ARCHING SWORD-LEAF / STRAP-LEAF BLADE
  //    (Guarantees crisp, continuous, non-dotted flat sword blades with raised central midrib!)
  // ===========================================================================
  const emitSwordBlade = (
    bx: number, by: number, bz: number,
    az: number, height: number, maxHalfWidth: number,
    archOut: number, spiralTwist: number,
    baseCol: [number, number, number], tipCol: [number, number, number],
    kindVariant: number, pSeed: number,
    withTanSheathBase: boolean
  ) => {
    const segs = Math.max(18, Math.round(height * 18.0 * Math.pow(dens, 0.35)));
    const ca0 = Math.cos(az), sa0 = Math.sin(az);

    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      // Graceful botanical curve: stiff vertical emergence through water -> gentle outward arch near top!
      const curveOut = Math.pow(t, 2.25) * archOut;
      const dropY = Math.pow(Math.max(0, t - 0.55) / 0.45, 2.2) * (archOut * 0.42);
      const y = by + t * height - dropY;
      const cx = bx + ca0 * curveOut;
      const cz = bz + sa0 * curveOut;

      // Natural width profile: clasped at base -> broad linear sword middle -> razor-sharp pointed apex!
      const wEnv = (t < 0.12)
        ? mix(0.68, 1.0, t / 0.12)
        : Math.pow(Math.max(0.0, 1.0 - Math.pow((t - 0.12) / 0.88, 2.3)), 0.75);
      const hw = maxHalfWidth * wEnv;

      // Subtle helical Cattail leaf twist along height (exact Typha latifolia!)
      const twistAng = az + spiralTwist * t;
      const latX = -Math.sin(twistAng), latZ = Math.cos(twistAng);
      const faceX = Math.cos(twistAng), faceZ = Math.sin(twistAng);

      // Blade flex increases smoothly above the waterline (y > 0) while roots below water stay anchored!
      const aboveWater = clamp(y / Math.max(0.4, height), 0.0, 1.0);
      const flex = Math.pow(aboveWater, 1.75) * 0.72;

      // 3-column solid ribbon cross-section (left edge, raised central midrib ridge, right edge)
      const cols = hw > 0.006 ? 3 : 1;
      for (let c = 0; c < cols; c++) {
        const cf = (cols === 1) ? 0.0 : (c - 1); // -1, 0, +1
        const isMidrib = (cf === 0);
        const px = cx + latX * (cf * hw) + faceX * (isMidrib ? 0.004 : 0.0);
        const pz = cz + latZ * (cf * hw) + faceZ * (isMidrib ? 0.004 : 0.0);

        // Submerged lower stem darkens slightly underwater; basal sheath can be warm straw-tan!
        const submergedShade = (y < 0.02) ? mix(0.54, 0.92, clamp((y + 0.30) / 0.32, 0, 1)) : 1.0;
        const isSheath = withTanSheathBase && (t < 0.14);
        let r: number, g: number, b: number;
        if (isSheath) {
          r = 0.34 * submergedShade; g = 0.27 * submergedShade; b = 0.14 * submergedShade;
        } else {
          const midBright = isMidrib ? 1.12 : 0.94;
          const tipMix = smoothstepJS(0.18, 0.92, t);
          r = mix(baseCol[0], tipCol[0], tipMix) * midBright * submergedShade;
          g = mix(baseCol[1], tipCol[1], tipMix) * midBright * submergedShade;
          b = mix(baseCol[2], tipCol[2], tipMix) * midBright * submergedShade;
        }

        const ptRad = clamp(hw * 0.95 + 0.0045, 0.0055, 0.0155);
        const gId = (t > 0.88) ? 15 : (isMidrib ? 7 : 3);
        pushPt(px, y, pz,
          faceX * 0.84 + latX * cf * 0.28, clamp(0.28 + t * 0.32, 0.1, 0.85), faceZ * 0.84 + latZ * cf * 0.28,
          r, g, b, isSheath ? 0 : 1, gId, ptRad, flex, pSeed, isSheath ? 0.86 : kindVariant);
      }
    }
  };

  // ===========================================================================
  // SPECIES 1: CATTAIL / BULRUSH (Typha latifolia — tall spiraling blue-green straps + plush velvet cigars!)
  // ===========================================================================
  const emitCattailCulmAndHead = (
    cx: number, by: number, cz: number,
    stemH: number, leanAz: number, leanAmt: number,
    headLen: number, headRad: number,
    withBurstDown: boolean, pSeed: number
  ) => {
    const ca = Math.cos(leanAz), sa = Math.sin(leanAz);
    const segs = Math.max(24, Math.round(stemH * 22.0));
    const headBotT = clamp(1.0 - (headLen + 0.14) / Math.max(0.6, stemH), 0.55, 0.82);
    const headTopT = clamp(headBotT + headLen / Math.max(0.6, stemH), headBotT + 0.06, 0.94);

    const evalStem = (t: number) => {
      const out = Math.pow(t, 1.9) * leanAmt;
      return {
        x: cx + ca * out,
        y: by + t * stemH,
        z: cz + sa * out,
        flex: Math.pow(clamp((by + t * stemH) / Math.max(0.5, stemH), 0, 1), 1.75) * 0.68,
      };
    };

    // 1. Sturdy round olive-green flowering culm rising cleanly through the waterline up to the male spike tip
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const p = evalStem(t);
      const subSh = p.y < 0.02 ? 0.65 : 1.0;
      const inGap = (t > headTopT && t < headTopT + 0.025);
      const inMaleTip = (t >= headTopT + 0.025);
      const stemR = inMaleTip ? 0.0052 : mix(0.011, 0.0075, t);
      if (inMaleTip) {
        // Slender withered pale straw-tan male spike tip above the female cigar! (exact Typha latifolia!)
        const mFrac = (t - (headTopT + 0.025)) / Math.max(0.02, 1.0 - (headTopT + 0.025));
        for (let m = 0; m < 3; m++) {
          const ma = m * 2.094 + k;
          const mr = 0.0055 * (1.0 - mFrac * 0.65);
          pushPt(p.x + Math.cos(ma) * mr, p.y, p.z + Math.sin(ma) * mr,
            Math.cos(ma) * 0.8, 0.4, Math.sin(ma) * 0.8,
            0.52, 0.41, 0.24, 2, 14, 0.0062, p.flex, pSeed, 0.60);
        }
      } else {
        pushPt(p.x, p.y, p.z, ca * 0.5, 0.3, sa * 0.5,
          (inGap ? 0.24 : 0.13) * subSh, (inGap ? 0.34 : 0.34) * subSh, (inGap ? 0.12 : 0.14) * subSh,
          1, 7, stemR * 1.15, p.flex, pSeed, 0.18);
      }
    }

    // 2. ICONIC PLUSH VELVETY DARK-CHOCOLATE CYLINDRICAL CATTAIL CIGAR HEAD!
    //    (Dense multi-ring solid core + velvety micro-fuzz points so it reads 100% solid, plush & rounded at both ends!)
    const cigarRings = Math.max(16, Math.round(headLen * 115.0 * Math.pow(dens, 0.35)));
    const ringPts = Math.max(10, Math.round(16 * sqrtDens));
    for (let r = 0; r < cigarRings; r++) {
      const rf = r / (cigarRings - 1);
      const t = mix(headBotT, headTopT, rf);
      const p = evalStem(t);
      // Authentic rounded sausage/cigar end caps (smoothly rounded bottom & top, straight cylindrical barrel!)
      const endCap = Math.min(smoothstepJS(0.0, 0.12, rf), smoothstepJS(1.0, 0.88, rf));
      const rad = headRad * (0.42 + 0.58 * Math.pow(endCap, 0.55));
      for (let m = 0; m < ringPts; m++) {
        const ang = (m / ringPts) * Math.PI * 2 + (r * 0.37);
        const caM = Math.cos(ang), saM = Math.sin(ang);
        const jitter = 0.94 + rng() * 0.12;
        const wx = p.x + caM * (rad * jitter);
        const wy = p.y + (rng() - 0.5) * 0.004;
        const wz = p.z + saM * (rad * jitter);
        // Deep rich velvety espresso-mahogany / warm cinnamon-chocolate tone with subtle top highlight!
        const sh = mix(0.76, 1.14, rng()) * mix(0.72, 1.06, clamp(0.5 + 0.5 * endCap, 0, 1));
        pushPt(wx, wy, wz, caM * 0.92, (rf - 0.5) * 0.35, saM * 0.92,
          0.22 * sh, 0.105 * sh, 0.048 * sh,
          2, 0, rRange(0.0072, 0.0096), p.flex, pSeed, 0.25);
      }

      // Optional bursting silky cream-white Autumn/Winter cattail seed down erupting from mature split heads! (kind=2, variant=0.88!)
      if (withBurstDown && rf > 0.38 && rf < 0.76 && (r % 2 === 0)) {
        for (let b = 0; b < 5; b++) {
          const ba = rng() * Math.PI * 2;
          const bDist = headRad * rRange(1.05, 2.35);
          pushPt(p.x + Math.cos(ba) * bDist, p.y + rRange(-0.025, 0.032), p.z + Math.sin(ba) * bDist,
            Math.cos(ba) * 0.7, 0.45, Math.sin(ba) * 0.7,
            0.90, 0.88, 0.80,
            2, 15, rRange(0.009, 0.015), clamp(p.flex * 1.25, 0.15, 0.96), pSeed, 0.88);
        }
      }
    }
  };

  const buildCattailStand = (cx: number, cz: number, scale: number, shootCount: number) => {
    clumpCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const baseCol: [number, number, number] = [0.10, 0.28, 0.15]; // Glaucous blue-green Cattail strap base
    const tipCol:  [number, number, number] = [0.22, 0.44, 0.19];

    for (let s = 0; s < shootCount; s++) {
      const f = (s + rng() * 0.6) / shootCount;
      const r = Math.sqrt(f) * (0.72 * scale);
      const a = s * golden + rRange(-0.35, 0.35);
      const sx = cx + Math.cos(a) * r;
      const sz = cz + Math.sin(a) * r;
      const by = evalPointBarHeight(sx, sz) - 0.06;

      if (s % 3 === 0) emitSubmergedRhizomeCollar(sx, by, sz, 0.14 * scale, pSeed);

      // 4-6 tall, flat, gently spiraling blue-green Cattail sword-leaves fanning out from each submerged shoot!
      const nBlades = Math.round(rRange(4, 6));
      for (let b = 0; b < nBlades; b++) {
        const ba = a + (b / nBlades) * Math.PI * 2 + rRange(-0.25, 0.25);
        const bh = rRange(1.25, 2.05) * scale;
        emitSwordBlade(sx, by, sz, ba, bh, rRange(0.013, 0.019) * scale,
          rRange(0.16, 0.44) * scale, rRange(-0.85, 0.85), baseCol, tipCol, 0.20, pSeed, true);
      }

      // ~62% of shoots bear iconic velvety brown Cattail cigar heads!
      if (s % 5 !== 1 && s % 5 !== 4) {
        const stemH = rRange(1.42, 2.08) * scale;
        emitCattailCulmAndHead(sx, by, sz, stemH, a + rRange(-0.6, 0.6), rRange(0.08, 0.24) * scale,
          rRange(0.16, 0.23) * scale, rRange(0.015, 0.019) * scale, (s % 3 === 0), pSeed);
      }
    }

    // Wet smooth river cobbles resting around the shallow submerged cattail roots
    emitWetRiverCobble(cx - 0.56 * scale, cz + 0.42 * scale, 0.22 * scale, 0.10 * scale, 0.18 * scale, 0.4, 240, pSeed);
    emitWetRiverCobble(cx + 0.54 * scale, cz + 0.36 * scale, 0.18 * scale, 0.08 * scale, 0.15 * scale, -0.5, 200, pSeed);
  };

  // ===========================================================================
  // SPECIES 2: COMMON REED (Phragmites australis — jointed bamboo culms, wind-swept flag leaves & feathery plumes!)
  // ===========================================================================
  const emitCommonReedCulm = (
    cx: number, by: number, cz: number,
    culmH: number, windDirX: number, windDirZ: number,
    plumeLen: number, withPlume: boolean, pSeed: number
  ) => {
    const segs = Math.max(24, Math.round(culmH * 18.0));
    const leanExtra = rRange(0.18, 0.44);
    const sideLean = rRange(-0.14, 0.14);
    const sideX = -windDirZ, sideZ = windDirX;

    const evalCulm = (t: number) => {
      const bend = Math.pow(t, 2.15) * leanExtra;
      return {
        x: cx + windDirX * bend + sideX * (t * sideLean),
        y: by + t * culmH - Math.pow(t, 3.0) * (leanExtra * 0.22),
        z: cz + windDirZ * bend + sideZ * (t * sideLean),
        flex: Math.pow(clamp((by + t * culmH) / Math.max(0.5, culmH), 0, 1), 1.75) * 0.82,
      };
    };

    const nNodes = 7;
    // 1. Tall Jointed Bamboo-Like Hollow Culm with Dark Nodal Rings!
    for (let k = 0; k < segs; k++) {
      const t = k / (segs - 1);
      const p = evalCulm(t);
      const subSh = p.y < 0.02 ? 0.65 : 1.0;
      // Distinct darker bamboo-like nodal ring every ~1/7 height!
      const nodeDist = Math.abs(Math.sin(t * Math.PI * nNodes));
      const isNode = (nodeDist < 0.08 && t > 0.08 && t < 0.90);
      const colR = (isNode ? 0.10 : mix(0.24, 0.18, t)) * subSh;
      const colG = (isNode ? 0.16 : mix(0.32, 0.36, t)) * subSh;
      const colB = (isNode ? 0.08 : mix(0.14, 0.14, t)) * subSh;
      pushPt(p.x, p.y, p.z, windDirX * 0.5, 0.3, windDirZ * 0.5,
        colR, colG, colB, 1, 7, mix(0.0095, 0.0052, t) * (isNode ? 1.25 : 1.0), p.flex, pSeed, 0.48);
    }

    // 2. Alternate Lanceolate Gray-Green Flag Leaves Sweeping Downwind Along the Culm! (iconic Phragmites silhouette!)
    const windAz = Math.atan2(windDirZ, windDirX);
    for (let n = 1; n <= nNodes; n++) {
      const nt = mix(0.18, 0.86, (n - 1) / (nNodes - 1));
      const np = evalCulm(nt);
      if (np.y < 0.04) continue;
      // Leaves emerge alternately left/right but gracefully comb downwind in the river breeze!
      const leafAz = windAz + (n % 2 === 0 ? 1 : -1) * rRange(0.25, 0.82);
      const leafLen = rRange(0.26, 0.46) * (1.0 - (n / nNodes) * 0.30);
      const ca = Math.cos(leafAz), sa = Math.sin(leafAz);
      const latX = -sa, latZ = ca;
      const lSegs = 11;
      for (let j = 0; j < lSegs; j++) {
        const jf = j / (lSegs - 1);
        const out = jf * leafLen;
        const archY = Math.sin(jf * Math.PI * 0.82) * (leafLen * 0.24) - jf * jf * (leafLen * 0.32);
        const hw = Math.sin(Math.pow(jf, 0.65) * Math.PI) * 0.015;
        const cols = hw > 0.005 ? 3 : 1;
        for (let c = 0; c < cols; c++) {
          const cf = cols === 1 ? 0 : (c - 1);
          const lx = np.x + ca * out + latX * (cf * hw);
          const ly = np.y + archY;
          const lz = np.z + sa * out + latZ * (cf * hw);
          pushPt(lx, ly, lz, ca * 0.35, 0.88, sa * 0.35,
            mix(0.15, 0.24, jf), mix(0.32, 0.44, jf), mix(0.14, 0.18, jf),
            1, jf > 0.82 ? 15 : 3, clamp(hw * 0.95 + 0.004, 0.0048, 0.0115),
            clamp(np.flex + jf * 0.24, 0.08, 0.96), pSeed, 0.56);
        }
      }
    }

    // 3. LUSH FEATHERY PLUMOSE TERMINAL REED PANICLE (Phragmites australis — arching multi-branching silky plume!)
    if (withPlume) {
      const tip = evalCulm(1.0);
      const plumeBranches = Math.max(12, Math.round(24 * sqrtDens));
      for (let b = 0; b < plumeBranches; b++) {
        const bf = b / (plumeBranches - 1);
        const py0 = tip.y + bf * plumeLen * 0.82;
        const px0 = tip.x + windDirX * (bf * plumeLen * 0.32);
        const pz0 = tip.z + windDirZ * (bf * plumeLen * 0.32);
        // Classic nodding one-sided feathery plume swept gently downwind!
        const bAz = windAz + (rng() - 0.5) * 1.45;
        const bLen = plumeLen * mix(0.62, 0.18, Math.pow(bf, 0.85)) * rRange(0.75, 1.20);
        const bSegs = 7;
        const ca = Math.cos(bAz), sa = Math.sin(bAz);
        const hue = rng();

        for (let s = 0; s < bSegs; s++) {
          const sf = s / (bSegs - 1);
          const bx = px0 + ca * (sf * bLen);
          const byP = py0 + sf * (bLen * 0.45) - sf * sf * (bLen * 0.72); // Graceful feathery droop!
          const bz = pz0 + sa * (sf * bLen);

          // Dusky purplish-bronze & silvery-buff Summer reed plume (turns luminous sunlit silver-cream in Autumn/Winter!)
          const lum = mix(0.66, 1.18, sf * 0.65 + hue * 0.35);
          const r = mix(0.32, 0.56, sf * 0.7 + hue * 0.3) * lum;
          const g = mix(0.24, 0.48, sf * 0.7 + hue * 0.3) * lum;
          const bCol = mix(0.26, 0.42, sf * 0.7 + hue * 0.3) * lum;

          pushPt(bx, byP, bz, ca * 0.6, 0.62, sa * 0.6,
            r, g, bCol, 3, (s % 2 === 0) ? 14 : 15, mix(0.0095, 0.0055, sf),
            clamp(tip.flex + sf * 0.16, 0.25, 0.98), pSeed, clamp(0.18 + sf * 0.82, 0, 1));
        }
      }
    }
  };

  const buildCommonReedStand = (cx: number, cz: number, scale: number, culmCount: number) => {
    clumpCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const [wdX, , wdZ] = normalize3(0.84, 0, 0.54); // Coherent prevailing river breeze!

    for (let i = 0; i < culmCount; i++) {
      const f = (i + rng() * 0.5) / culmCount;
      const r = Math.sqrt(f) * (0.85 * scale);
      const a = i * golden + rRange(-0.32, 0.32);
      const sx = cx + Math.cos(a) * r;
      const sz = cz + Math.sin(a) * r;
      const by = evalPointBarHeight(sx, sz) - 0.06;

      if (i % 4 === 0) emitSubmergedRhizomeCollar(sx, by, sz, 0.14 * scale, pSeed);
      const h = rRange(1.55, 2.45) * scale;
      emitCommonReedCulm(sx, by, sz, h, wdX, wdZ, rRange(0.24, 0.38) * scale, (i % 4 !== 3), pSeed);
    }
    emitWetRiverCobble(cx - 0.62 * scale, cz + 0.44 * scale, 0.20 * scale, 0.09 * scale, 0.16 * scale, -0.3, 210, pSeed);
    emitWetRiverCobble(cx + 0.58 * scale, cz + 0.32 * scale, 0.24 * scale, 0.10 * scale, 0.19 * scale,  0.5, 230, pSeed);
  };

  // ===========================================================================
  // SPECIES 3: YELLOW FLAG IRIS (Iris pseudacorus — flattened equitant emerald sword fans + 3-fall golden blossoms!)
  // ===========================================================================
  const emitYellowFlagIrisBlossom = (
    fx: number, fy: number, fz: number,
    yaw: number, scale: number, flex: number, pSeed: number
  ) => {
    // Green floral spathe bract clasping the flower ovary base
    for (let k = 0; k < 4; k++) {
      const t = k / 3.0;
      pushPt(fx, fy - 0.045 + t * 0.048, fz, 0.2, 0.9, 0.2, 0.12, 0.36, 0.08, 1, 3, 0.011 * scale, flex, pSeed, 0.80);
    }

    // Authentic 3-Fold Rotational Symmetry (120 deg apart):
    //   - 3 Broad Drooping Outer Falls (golden-yellow with crisp dark chestnut-brown nectar signal veins!)
    //   - 3 Smaller Upright Inner Standards + 3 Arching Central Petaloid Style Arms!
    for (let p = 0; p < 3; p++) {
      const a = yaw + (p / 3.0) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const latX = -sa, latZ = ca;

      // 1. Broad Recurved Outer Fall Petal (multi-row solid curved golden blade!)
      const fLen = 0.072 * scale;
      for (let iu = 1; iu <= 6; iu++) {
        const u = iu / 6.0;
        const reach = u * fLen;
        // Rises gently from throat then arches gracefully downward!
        const dy = Math.sin(u * Math.PI * 0.72) * (0.022 * scale) - Math.pow(u, 2.3) * (0.044 * scale);
        const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * (0.024 * scale);
        for (let iv = -1; iv <= 1; iv++) {
          const px = fx + ca * reach + latX * (iv * hw);
          const py = fy + dy;
          const pz = fz + sa * reach + latZ * (iv * hw);
          // Signature dark chestnut-brown signal veins & golden-orange blotch at petal throat (u=0.28..0.55)!
          const isVein = (iu === 2 || iu === 3) && (iv === 0);
          const isBlotch = (iu === 2 || iu === 3) && (iv !== 0);
          const r = isVein ? 0.34 : (isBlotch ? 0.98 : 0.98);
          const g = isVein ? 0.14 : (isBlotch ? 0.66 : 0.82);
          const b = isVein ? 0.03 : (isBlotch ? 0.02 : 0.05);
          pushPt(px, py, pz, ca * 0.35, 0.92, sa * 0.35,
            r, g, b, 4, 3, mix(0.011, 0.0085, u) * scale, flex, pSeed, isVein ? 0.42 : 0.18);
        }
      }

      // 2. Upright Narrow Inner Standard Petal (offset 60 deg between the falls!)
      const sA = a + Math.PI / 3.0;
      const sca = Math.cos(sA), ssa = Math.sin(sA);
      for (let k = 1; k <= 4; k++) {
        const u = k / 4.0;
        pushPt(fx + sca * (u * 0.022 * scale), fy + u * 0.046 * scale, fz + ssa * (u * 0.022 * scale),
          sca * 0.5, 0.85, ssa * 0.5, 0.98, 0.84, 0.07, 4, 3, 0.009 * scale, flex, pSeed, 0.22);
      }

      // 3. Arching Central Petaloid Style Crest hovering directly above the fall throat!
      for (let k = 1; k <= 3; k++) {
        const u = k / 3.0;
        pushPt(fx + ca * (u * 0.028 * scale), fy + 0.022 * scale + Math.sin(u * Math.PI) * 0.008, fz + sa * (u * 0.028 * scale),
          ca * 0.3, 0.95, sa * 0.3, 0.96, 0.78, 0.06, 4, 3, 0.0085 * scale, flex, pSeed, 0.24);
      }
    }

    // 4. Plump Triangular Ribbed Autumn Seed Capsule (emerges in Autumn/Winter after blossom fades! kind=4, variant=0.78!)
    for (let k = 0; k < 6; k++) {
      const kt = k / 5.0;
      const rad = Math.sin(kt * Math.PI) * (0.018 * scale) + 0.004;
      for (let c = 0; c < 3; c++) {
        const ca = yaw + (c / 3.0) * Math.PI * 2;
        pushPt(fx + Math.cos(ca) * rad, fy - 0.010 + kt * (0.062 * scale), fz + Math.sin(ca) * rad,
          Math.cos(ca) * 0.85, 0.35, Math.sin(ca) * 0.85,
          0.30, 0.42, 0.14, 4, 2, 0.0095 * scale, flex * 0.8, pSeed, 0.78);
      }
    }
  };

  const buildYellowFlagIrisClump = (cx: number, cz: number, scale: number, fanCount: number) => {
    clumpCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const baseCol: [number, number, number] = [0.06, 0.32, 0.08]; // Vibrant emerald-lime Iris ensiform sword blades!
    const tipCol:  [number, number, number] = [0.18, 0.52, 0.11];

    for (let fIdx = 0; fIdx < fanCount; fIdx++) {
      const f = (fIdx + rng() * 0.5) / fanCount;
      const r = Math.sqrt(f) * (0.58 * scale);
      const a = fIdx * golden + rRange(-0.3, 0.3);
      const fx = cx + Math.cos(a) * r;
      const fz = cz + Math.sin(a) * r;
      const by = evalPointBarHeight(fx, fz) - 0.05;
      emitSubmergedRhizomeCollar(fx, by, fz, 0.12 * scale, pSeed);

      // Authentic OVERLAPPING EQUITANT FAN: 5-7 flat sword blades arranged in one planar fan orientation!
      const fanPlaneAz = a + rRange(-0.5, 0.5);
      const nBlades = Math.round(rRange(5, 7));
      for (let b = 0; b < nBlades; b++) {
        const bf = (b / (nBlades - 1)) * 2.0 - 1.0; // -1..+1 across the flattened fan
        const bladeAz = fanPlaneAz + (bf < 0 ? Math.PI : 0.0) + rRange(-0.14, 0.14);
        const h = rRange(0.85, 1.38) * scale * (1.0 - Math.abs(bf) * 0.24);
        const arch = (0.14 + Math.abs(bf) * 0.34) * scale;
        emitSwordBlade(fx, by, fz, bladeAz, h, rRange(0.015, 0.022) * scale,
          arch, 0.0, baseCol, tipCol, 0.84, pSeed, false);
      }

      // Stout branching Iris flower scape rising right from the center of ~72% of fans, bearing 2-3 golden flowers!
      if (fIdx % 4 !== 3) {
        const scapeH = rRange(0.96, 1.36) * scale;
        const scapeLean = rRange(0.06, 0.18) * scale;
        const scCa = Math.cos(a), scSa = Math.sin(a);
        const scSegs = 20;
        for (let k = 0; k < scSegs; k++) {
          const t = k / (scSegs - 1);
          const sx = fx + scCa * (t * t * scapeLean);
          const sy = by + t * scapeH;
          const sz = fz + scSa * (t * t * scapeLean);
          const fl = Math.pow(clamp(sy / Math.max(0.5, scapeH), 0, 1), 1.65) * 0.52;
          pushPt(sx, sy, sz, scCa * 0.5, 0.3, scSa * 0.5, 0.08, 0.34, 0.08, 1, 7, 0.0088 * scale, fl, pSeed, 0.80);
        }
        // Terminal blossom + 1-2 side-branched buds/blossoms!
        const topX = fx + scCa * scapeLean, topY = by + scapeH, topZ = fz + scSa * scapeLean;
        emitYellowFlagIrisBlossom(topX, topY, topZ, rng() * Math.PI * 2, 1.12 * scale, 0.48, pSeed);

        const nSide = (fIdx % 2 === 0) ? 2 : 1;
        for (let sb = 0; sb < nSide; sb++) {
          const sba = a + (sb === 0 ? 1.4 : -1.4);
          const bY = by + scapeH * rRange(0.76, 0.88);
          const pedLen = rRange(0.10, 0.16) * scale;
          const endX = topX + Math.cos(sba) * pedLen;
          const endY = bY + 0.08 * scale;
          const endZ = topZ + Math.sin(sba) * pedLen;
          for (let j = 0; j < 6; j++) {
            const jf = j / 5.0;
            pushPt(mix(topX * 0.85 + fx * 0.15, endX, jf), mix(bY, endY, jf), mix(topZ * 0.85 + fz * 0.15, endZ, jf),
              0.3, 0.9, 0.3, 0.09, 0.36, 0.09, 1, 7, 0.0068 * scale, 0.44, pSeed, 0.80);
          }
          emitYellowFlagIrisBlossom(endX, endY, endZ, rng() * Math.PI * 2, 0.96 * scale, 0.46, pSeed);
        }
      }
    }

    emitWetRiverCobble(cx - 0.52 * scale, cz + 0.40 * scale, 0.22 * scale, 0.10 * scale, 0.17 * scale, 0.35, 220, pSeed);
    emitWetRiverCobble(cx + 0.48 * scale, cz + 0.46 * scale, 0.18 * scale, 0.08 * scale, 0.14 * scale, -0.6, 180, pSeed);
  };

  // ===========================================================================
  // VIEW 4: MIXED POINT-BAR BEND (Natural Depth Zonation: Cattails in deeper edge, Reeds mid-margin, Iris on shallow inner bank!)
  // ===========================================================================
  const buildMixedPointBarBend = (cx: number, cz: number) => {
    const pSeed = rng();
    // Deeper water front-right (+Z): wading Cattail / Bulrush stand!
    buildCattailStand(cx + 0.58, cz + 0.54, 0.94, 11);
    // Mid-margin sweeping back-left: tall plumed Common Reed (Phragmites) backdrop swaying in river breeze!
    buildCommonReedStand(cx - 0.56, cz - 0.38, 0.96, 16);
    // Shallow water's edge front-left: glowing golden Yellow Flag Iris fans lighting up the margin!
    buildYellowFlagIrisClump(cx - 0.62, cz + 0.56, 0.95, 8);
    // Scattered smooth wet river cobbles along the submerged point-bar gravel edge
    emitWetRiverCobble(cx + 0.04, cz + 0.88, 0.28, 0.11, 0.22,  0.22, 260, pSeed);
    emitWetRiverCobble(cx - 0.24, cz + 0.96, 0.18, 0.08, 0.15, -0.45, 180, pSeed);
    emitWetRiverCobble(cx + 0.96, cz + 0.16, 0.24, 0.10, 0.18,  0.65, 210, pSeed);
  };

  // ===========================================================================
  // ASSEMBLE SELECTED VIEW (+ CLEANLY SPACED ALL 4 MARGINS SHOWCASE!)
  // ===========================================================================
  let centerX = 0, centerY = 0.86, centerZ = 0, radius = 1.65;
  let macroTarget: [number, number, number] = [0.04, 1.38, 0.08];

  if (view === 'cattail') {
    buildCattailStand(0, 0, 1.0, 18);
    centerX = 0; centerY = 0.88; centerZ = 0; radius = 1.56;
    macroTarget = [0.06, 1.48, 0.12];
  } else if (view === 'reed') {
    buildCommonReedStand(0, 0, 1.0, 24);
    centerX = 0.16; centerY = 1.05; centerZ = 0.06; radius = 1.76;
    macroTarget = [0.34, 1.88, 0.18];
  } else if (view === 'iris') {
    buildYellowFlagIrisClump(0, 0, 1.0, 14);
    centerX = 0; centerY = 0.56; centerZ = 0; radius = 1.38;
    macroTarget = [0.04, 0.96, 0.10];
  } else if (view === 'mixed') {
    buildMixedPointBarBend(0, 0);
    centerX = 0; centerY = 0.86; centerZ = 0.12; radius = 2.08;
    macroTarget = [-0.52, 0.94, 0.58];
  } else {
    buildCattailStand(       -2.25,  1.85, 0.92, 13);
    buildCommonReedStand(     2.25,  1.85, 0.92, 17);
    buildYellowFlagIrisClump(-2.25, -1.85, 0.95, 10);
    buildMixedPointBarBend(   2.25, -1.85);
    centerX = 0; centerY = 0.88; centerZ = 0; radius = 4.25;
    macroTarget = [-2.20, 1.42, 1.92];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / EMERGENT_MARGIN_STRIDE,
    clumpCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Riparian Sky, Sloping Gravel Point-Bar Bed, Translucent Flowing Stream & Pure 3D ASCII Emergent Flora!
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
    sky = mix(uHorizonCol, vec3(0.03, 0.06, 0.06), clamp(-rd.y * 5.0, 0.0, 1.0));
  }

  sky = sky / (sky + vec3(0.85));
  vec3 srgb = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.52, 0.18, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0);
}
`;

// Sloping Sandy-Gravel Stream Bed & Point-Bar Bank Mesh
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

  float n1 = noise2(vWorldPos.xz * 0.65);
  float n2 = noise2(vWorldPos.xz * 3.2);
  float pebble = noise2(vWorldPos.xz * 18.0);

  // Submerged riverbed silt/pebbles (< 0.0) transitioning into wet sandy point-bar (0.0..0.09) & mossy bank (> 0.09)
  vec3 riverSilt = mix(vec3(0.042, 0.044, 0.032), vec3(0.095, 0.088, 0.062), n2 * 0.55 + pebble * 0.45);
  vec3 wetSand   = mix(vec3(0.095, 0.082, 0.056), vec3(0.165, 0.140, 0.096), n1 * 0.5 + pebble * 0.5);
  vec3 dampBank  = mix(vec3(0.038, 0.072, 0.026), vec3(0.075, 0.115, 0.038), n2 * 0.6 + pebble * 0.4);

  vec3 col = mix(riverSilt, wetSand, smoothstep(-0.10, 0.04, vWorldPos.y));
  col = mix(col, dampBank, smoothstep(0.05, 0.18, vWorldPos.y));

  // Wet shoreline darkening right near the waterline!
  float wetBand = 1.0 - smoothstep(0.0, 0.12, abs(vWorldPos.y));
  col *= mix(1.0, 0.64, wetBand * 0.72);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.13, 0.09, 0.038), vec3(0.19, 0.13, 0.052), n2), aut * smoothstep(0.02, 0.16, vWorldPos.y) * 0.55);
  col = mix(col, vec3(0.08, 0.088, 0.088), win * smoothstep(0.02, 0.14, vWorldPos.y) * 0.45);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.04, 0.14, vWorldPos.y) * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.74, uWet * 0.50);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(14.5, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.74, 0.22 + pebble * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// Translucent Flowing Riparian Stream Water Plane at y = 0.0 (Fresnel Sky Reflection + Current Ripples + Sun Glint!)
const WATER_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
uniform float uTime;
out vec3 vWorldPos;
void main() {
  vec3 p = aPos;
  p.y += sin(p.x * 2.2 + uTime * 1.8) * 0.004 + cos(p.z * 2.8 - uTime * 1.4) * 0.003;
  vWorldPos = p;
  gl_Position = uViewProj * vec4(p, 1.0);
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
uniform vec3 uHorizonCol;
uniform float uTime;
uniform float uWind;
out vec4 outColor;

${PIXEL_ASCII_GLSL}

void main() {
  float r = length(vWorldPos.xz);
  if (r > 28.5) discard;

  // Flowing river current ripple normal
  vec2 flow = vWorldPos.xz + vec2(-uTime * (0.28 + uWind * 0.32), uTime * 0.06);
  float w1 = sin(flow.x * 6.5 + flow.y * 2.4 + uTime * 2.1);
  float w2 = cos(flow.x * 11.2 - flow.y * 7.8 - uTime * 2.8);
  vec3 N = normalize(vec3((w1 * 0.055 + w2 * 0.032) * (0.7 + uWind), 1.0, (w2 * 0.048 - w1 * 0.030) * (0.7 + uWind)));

  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L + V);

  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
  vec3 shallowTint = vec3(0.045, 0.145, 0.130);
  vec3 reflCol = mix(uHorizonCol * 0.72, uSkyCol * 0.95, 0.55);
  float sunSpec = pow(max(dot(N, H), 0.0), 48.0) * 1.6;

  vec3 col = mix(shallowTint, reflCol, clamp(0.18 + fresnel * 0.78, 0.0, 0.92)) + uSunCol * sunSpec;
  float edgeFade = smoothstep(14.5, 28.0, r);
  col = mix(col, uHorizonCol, edgeFade);

  col = col / (col + vec3(0.85));
  vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.55, 0.18, uAtlas, uGlyphCount);

  float alpha = clamp(mix(0.42, 0.86, fresnel + sunSpec * 0.35), 0.38, 0.90) * (1.0 - edgeFade);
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

  // --- 1. 4-SEASON RIPARIAN PHENOLOGY ---
  //   Spring (0.20): Fresh vivid green shoots + early golden Yellow Flag Iris blossoms!
  //   Summer (0.44): Full lush sword-leaves, dark chocolate Cattails, dusky bronze Reed plumes & peak Iris!
  //   Autumn (0.74): Golden-tan senescing reeds/cattails, glowing backlit silver-buff Reed plumes,
  //                  bursting white Cattail down & green-brown Iris seed pods!
  //   Winter (0.92): Persistent golden-straw winter reedbeds & dried cattail stalks with bursting seed down!
  float spr = smoothstep(0.04, 0.22, uSeason) * (1.0 - smoothstep(0.36, 0.54, uSeason));
  float aut = smoothstep(0.58 - pSeed * 0.06, 0.78 - pSeed * 0.04, uSeason);
  float win = clamp(smoothstep(0.84, 0.94, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 0.5 && uBareMode > 0.5) {
    vDiscard = 1.0;
  }

  if (kind > 0.5 && kind < 1.5) {
    // Sword-leaves & reed culms: fresh spring bright-green -> warm golden-straw Autumn -> buff dry winter reedbeds!
    albedo = mix(albedo, albedo * vec3(1.12, 1.18, 0.84), spr * 0.45);
    vec3 autStraw = (variant >= 0.68)
      ? vec3(0.42, 0.34, 0.10)  // Iris blades warm olive-ochre
      : vec3(0.54, 0.44, 0.16); // Cattails & Common Reeds turn golden-buff!
    vec3 winStraw = vec3(0.46, 0.39, 0.23);
    albedo = mix(albedo, autStraw, aut * 0.78);
    albedo = mix(albedo, winStraw, win * 0.85);
    // Yellow Flag Iris leaves die back partly in deep Winter while Cattail/Reed stalks remain standing!
    if (variant >= 0.68 && win > 0.4) {
      pos.y = mix(pos.y, max(pos.y * 0.45, -0.02), win * 0.75);
    }
  } else if (kind > 1.5 && kind < 2.5) {
    // kind=2: Cattail cigars (<0.50), male spike tips (0.50..0.72), bursting white seed down (>=0.72)
    if (variant >= 0.72) {
      // Silky white cattail down bursts open in late Autumn & Winter!
      float burst = clamp(smoothstep(0.66 - pSeed * 0.05, 0.78 - pSeed * 0.04, uSeason)
                        + (1.0 - smoothstep(0.04, 0.14, uSeason)), 0.0, 1.0);
      sizeScale = burst;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else if (variant < 0.50) {
      // Young Cattail heads start olive-green in Spring, ripen to rich velvety dark-chocolate by Summer!
      float greenSpring = smoothstep(0.08, 0.22, uSeason) * (1.0 - smoothstep(0.28, 0.40, uSeason));
      albedo = mix(albedo, vec3(0.18, 0.34, 0.10), greenSpring * 0.85);
    }
  } else if (kind > 2.5 && kind < 3.5) {
    // kind=3: Common Reed feathery panicles (emerge Summer dusky purple-bronze -> glowing silver-buff Autumn/Winter!)
    float emerge = clamp(smoothstep(0.24, 0.38, uSeason) + (1.0 - smoothstep(0.04, 0.14, uSeason)), 0.0, 1.0);
    sizeScale = emerge;
    if (sizeScale < 0.08) vDiscard = 1.0;
    vec3 silverBuff = vec3(0.74, 0.68, 0.54);
    albedo = mix(albedo, silverBuff, clamp(aut * 0.85 + win * 0.95, 0.0, 1.0));
  } else if (kind > 3.5) {
    // kind=4: Yellow Flag Iris golden blossoms (<0.50: Spring-Summer 0.14..0.58) & Autumn seed pods (>=0.50: 0.56..0.94)!
    if (variant < 0.50) {
      float bloom = smoothstep(0.14 + pSeed * 0.05, 0.24 + pSeed * 0.05, uSeason)
                  * (1.0 - smoothstep(0.50 + pSeed * 0.05, 0.60 + pSeed * 0.04, uSeason));
      sizeScale = bloom;
      if (sizeScale < 0.08) vDiscard = 1.0;
    } else {
      float pod = smoothstep(0.54, 0.64, uSeason) * (1.0 - smoothstep(0.88, 0.96, uSeason));
      sizeScale = pod;
      if (sizeScale < 0.08) vDiscard = 1.0;
      albedo = mix(albedo, vec3(0.36, 0.24, 0.10), smoothstep(0.68, 0.86, uSeason) * 0.85);
    }
  }

  // --- 2. COHERENT RIVER-BREEZE SWAY (Tall reed plumes & sword-leaves ripple together across the stream!) ---
  if (flex > 0.001) {
    float wave1 = sin(pos.x * 1.45 + pos.z * 1.10 - uTime * (1.55 + uWind * 2.8));
    float wave2 = cos(pos.x * 2.85 - pos.z * 2.15 - uTime * (2.25 + uWind * 3.4));
    float gust = (0.015 + uWind * 0.145) * flex * (0.45 + 0.55 * (wave1 * 0.74 + wave2 * 0.26));
    pos.x += gust * 0.86;
    pos.z += gust * 0.51;
    pos.y -= abs(gust) * 0.16 * flex;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.68 : 0.88), uWet * 0.50);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.45, 0.85, N.y) * smoothstep(0.04, 0.25, pos.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.82);

  // --- 3. BACKLIT FEATHERY REED PLUMES, GOLDEN IRIS TRANSLUCENCY & VELVET CATTAIL RIM ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.52) / 1.52, 0.0, 1.0);

  float isBlade  = (kind > 0.5 && kind < 1.5) ? 1.0 : 0.0;
  float isCattail = (kind > 1.5 && kind < 2.5 && variant < 0.50) ? 1.0 : 0.0;
  float isDown   = (kind > 1.5 && kind < 2.5 && variant >= 0.72) ? 1.0 : 0.0;
  float isPlume  = (kind > 2.5 && kind < 3.5) ? 1.0 : 0.0;
  float isIris   = (kind > 3.5 && variant < 0.50) ? 1.0 : 0.0;

  float rim = pow(1.0 - abs(dot(N, V)), 2.0) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 1.9);

  float plumeGlow = (isPlume + isDown) * (rim * 0.58 + backLight * 0.68) * max(L.y + 0.28, 0.0);
  float irisGlow  = isIris * (rim * 0.36 + backLight * 0.45) * max(L.y + 0.28, 0.0);
  float bladeSss  = isBlade * (rim * 0.16 + backLight * 0.28) * max(L.y + 0.25, 0.0);
  float velvetRim = isCattail * rim * 0.24 * max(L.y + 0.25, 0.0);
  float wetSpec   = (isBlade * (0.14 + uWet * 0.28) + (kind < 0.5 ? (0.12 + uWet * 0.28) : 0.0))
                  * pow(max(dot(N, H), 0.0), 18.0) * (1.0 - snowCoat);

  vec3 hemi = mix(vec3(0.020, 0.032, 0.026), uSkyCol * 0.34 + vec3(0.040, 0.062, 0.044), N.y * 0.5 + 0.5) * 0.44;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.16);

  vec3 lit = albedo * (hemi + direct)
           + vec3(0.86, 0.80, 0.66) * plumeGlow * uSunCol
           + vec3(0.98, 0.82, 0.12) * irisGlow * uSunCol
           + vec3(0.28, 0.56, 0.16) * bladeSss * uSunCol
           + vec3(0.46, 0.28, 0.14) * velvetRim * uSunCol
           + vec3(0.86, 0.94, 0.88) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  float maxPx = (isPlume > 0.5) ? 10.0 : ((kind < 0.5) ? 16.0 : ((isCattail > 0.5) ? 11.5 : 13.5));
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
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.32) discard;
      outColor = vec4(mix(vColor * 0.86, min(vColor * 1.14 + vec3(0.015), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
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
  private groundProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private mainProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private groundVertCount = 0;
  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private waterVertCount = 0;
  private mainVao: WebGLVertexArrayObject;
  private mainVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 650;

  private cloud: GeneratedEmergentMarginCloud;

  private orbitYaw = 0.42;
  private orbitPitch = 0.24;
  private orbitDist = 3.6;
  private orbitTarget: [number, number, number] = [0, 0.88, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: EmergentMarginLabState = {
    seed: 20261226,
    view: 'cattail',
    seasonPhase: 0.44,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    clumpCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: EmergentMarginLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Emergent Stream Margins Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.mainProg = compileProgram(gl, PURE_EMERGENT_VS, PURE_EMERGENT_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.waterVao = mkVao();
    this.waterVbo = mkBuf();
    this.mainVao = mkVao();
    this.mainVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initPointBarBedAndWater();
    this.initParticles();
    this.cloud = generateEmergentStreamMargins(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initPointBarBedAndWater(): void {
    const gl = this.gl;
    // Subdivided sloping riverbed & point-bar grid (-28..28 m)
    const N = 40;
    const half = 28.0;
    const bedVerts: number[] = [];
    const waterVerts: number[] = [];
    for (let iz = 0; iz < N; iz++) {
      const z0 = mix(-half, half, iz / N);
      const z1 = mix(-half, half, (iz + 1) / N);
      for (let ix = 0; ix < N; ix++) {
        const x0 = mix(-half, half, ix / N);
        const x1 = mix(-half, half, (ix + 1) / N);
        const y00 = evalPointBarHeight(x0, z0);
        const y10 = evalPointBarHeight(x1, z0);
        const y11 = evalPointBarHeight(x1, z1);
        const y01 = evalPointBarHeight(x0, z1);
        bedVerts.push(x0, y00, z0, x1, y10, z0, x1, y11, z1, x0, y00, z0, x1, y11, z1, x0, y01, z1);
        waterVerts.push(x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z0, x1, 0, z1, x0, 0, z1);
      }
    }
    this.groundVertCount = bedVerts.length / 3;
    gl.bindVertexArray(this.groundVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.groundVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bedVerts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);

    this.waterVertCount = waterVerts.length / 3;
    gl.bindVertexArray(this.waterVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(waterVerts), gl.STATIC_DRAW);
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
    gl.bindVertexArray(this.mainVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mainVbo);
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
    this.state.clumpCount = this.cloud.clumpCount;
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
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.24;
      this.orbitDist = r * 2.34;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.30;
      this.orbitPitch = 0.16;
      this.orbitDist = 0.88;
    } else if (preset === 'waterline') {
      // Skimming right over the shimmering stream surface revealing submerged bases & tall reflections!
      this.orbitTarget = [cx, cy * 0.55, cz];
      this.orbitYaw = 0.20;
      this.orbitPitch = 0.08;
      this.orbitDist = r * 1.92;
    } else {
      this.orbitTarget = [cx, cy * 0.65, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.32;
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
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.02, 1.48);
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
    let sunDir: [number, number, number] = [0.54, 0.56, 0.62];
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

    // 2. Submerged Riverbed & Sloping Point-Bar Bank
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
    gl.drawArrays(gl.TRIANGLES, 0, this.groundVertCount);

    // 3. 100% Pure 3D ASCII Emergent Stream Margin Flora Cloud (roots underwater -> stems/plumes in air!)
    gl.disable(gl.BLEND);
    gl.useProgram(this.mainProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.mainProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uBareMode'), this.state.foliageOnly ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.mainProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.mainProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.mainProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.mainVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Translucent Flowing Stream Surface at y = 0.0 (rendered after flora so underwater roots show subtly through the water!)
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
    gl.uniform3fv(gl.getUniformLocation(this.waterProg, 'uHorizonCol'), light.horizonCol);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uWind'), wind);
    gl.bindVertexArray(this.waterVao);
    gl.drawArrays(gl.TRIANGLES, 0, this.waterVertCount);
    gl.depthMask(true);

    // 5. Rain / Snow Particles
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
