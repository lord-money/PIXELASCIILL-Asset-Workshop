// PIXELASCIILL Asset Workshop — Living Ecosystem Suite: Deadwood & Timber
// (Fallen Nurse Logs, Hollow Stumps & Exposed Cut-Bank Roots)
// 100% Pure 3D ASCII Botanical & Environmental Prop Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on deadwood/roots/moss/ferns/fungi: 15-float (60-byte) stride Pure 3D ASCII
//     point cloud, shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'), satin-aware solid opaque cells
//     on decaying bark, splintered heartwood, dark hollow cavities, carved bank earth, roots & bracket
//     fungi, and crisp ASCII cutouts on velvet sheet moss tufts, arching woodland fern fronds & nurse
//     sapling foliage.
//   - 3 Distinct Procedural Pure 3D ASCII Archetypes (viewable together or solo with New DNA):
//       1. Fallen Nurse Log: Sunken horizontal decaying trunk with true 3D rotted hollow end cavity
//          (concentric sapwood/heartwood walls + deep dark fibrous rot interior), splintered far break,
//          flaky dark bark draped in lush emerald/chartreuse sheet moss & pale lichen, hugging nurse
//          roots, tiered bracket polypore fungi, woodland ferns & tiny nurse saplings.
//       2. Hollow Mossy Stump: Flared old-growth buttressed stump with jagged splintered amber-orange
//          heartwood spires, arched side cleft opening into a deep dark cavernous hollow, moss-draped
//          fluted root buttresses, shelf fungi & framing ferns.
//       3. Exposed Cut-Bank Roots: Undercut eroded stream-bank earth overhang with embedded river stones,
//          mossy turf lip, and tangled curtains of sinuous, branching, intertwined woody roots cascading
//          over the shadowed hollow bank.

export type DeadwoodAssetView = 'all' | 'log' | 'stump' | 'roots';
export type DeadwoodWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DeadwoodTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DeadwoodCamPreset = 'hero' | 'hollow' | 'moss' | 'top';
export type DeadwoodAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface DeadwoodLabState {
  seed: number;
  view: DeadwoodAssetView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: DeadwoodWeather;
  timePreset: DeadwoodTimePreset;
  camPreset: DeadwoodCamPreset;
  asciiMode: DeadwoodAsciiMode;
  pointCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind(0=bark/wood/roots/soil/rock, 1=sheet moss/lichen, 2=fern/sapling frond, 3=bracket fungi),
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const DEADWOOD_ASCII_STRIDE = 15;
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

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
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

export interface GeneratedDeadwoodCloud {
  data: Float32Array;
  pointCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
}

export function generateDeadwoodTimber(seed: number, view: DeadwoodAssetView): GeneratedDeadwoodCloud {
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];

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
  // Shared Organic Helpers: Sheet Moss, Bracket Fungi, Woodland Ferns, Sinuous Roots
  // ===========================================================================
  const emitMossCushion = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    thickness: number, lushness: number, isLichen = false
  ) => {
    const layers = thickness > 0.032 ? 2 : 1;
    const mossGlyphs = [0, 1, 2, 3, 4, 8, 9];
    for (let l = 0; l < layers; l++) {
      const lift = (l + 0.5) * thickness * 0.65;
      const jx = (rng() - 0.5) * 0.025;
      const jy = (rng() - 0.5) * 0.018;
      const jz = (rng() - 0.5) * 0.025;
      const shade = 0.78 + 0.30 * lushness + (rng() - 0.5) * 0.14;
      let r: number, g: number, b: number;
      if (isLichen) {
        // Pale silvery-sage forest lichen (9058.jpg!)
        r = 0.42 * shade; g = 0.52 * shade; b = 0.44 * shade;
      } else {
        // Vibrant damp emerald -> chartreuse velvet sheet moss (9054, 9058, 9060.jpg!)
        const brightTip = l === 1 ? 1.18 : 0.88;
        r = mix(0.08, 0.28, lushness) * shade * brightTip;
        g = mix(0.28, 0.56, lushness) * shade * brightTip;
        b = mix(0.03, 0.09, lushness) * shade * brightTip;
      }
      const [mnx, mny, mnz] = normalize3(nx + (rng() - 0.5) * 0.25, ny + 0.30, nz + (rng() - 0.5) * 0.25);
      pushPt(
        x + nx * lift + jx, y + ny * lift + jy, z + nz * lift + jz,
        mnx, mny, mnz, r, g, b,
        1, mossGlyphs[Math.floor(rng() * mossGlyphs.length)],
        0.068 + rng() * 0.026, 0.03, rng(), clamp(lushness, 0.2, 0.95)
      );
    }
  };

  // Tiered semicircular woody bracket polypore fungus jutting horizontally from damp bark!
  const emitBracketFungus = (
    ox: number, oy: number, oz: number,
    outX: number, outZ: number,
    maxRad: number
  ) => {
    const [fx, , fz] = normalize3(outX, 0, outZ);
    const rx = -fz, rz = fx;
    const nRings = 7;
    for (let ir = 1; ir <= nRings; ir++) {
      const rf = ir / nRings;
      const rr = rf * maxRad;
      const nArc = Math.max(5, Math.ceil(rf * 13));
      for (let ia = 0; ia <= nArc; ia++) {
        const af = ia / nArc;
        const ang = (af - 0.5) * Math.PI * 0.96;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const px = ox + (fx * ca + rx * sa) * rr;
        const pz = oz + (fz * ca + rz * sa) * rr;
        const domeY = oy + (1.0 - rf * rf) * 0.025 + Math.sin(rf * Math.PI * 3.0) * 0.008;
        // Concentric chestnut-tan rings with signature pale creamy-white growing rim!
        const isRim = rf > 0.84;
        const band = 0.5 + 0.5 * Math.sin(rf * 18.0);
        const r = isRim ? 0.86 : mix(0.32, 0.58, band);
        const g = isRim ? 0.82 : mix(0.18, 0.36, band);
        const b = isRim ? 0.72 : mix(0.10, 0.20, band);
        pushPt(px, domeY, pz, fx * 0.25, 0.95, fz * 0.25, r, g, b, 3, isRim ? 4 : 3, 0.032, 0.02, rng(), 0.84);
        // Pale cream pore underside
        if (ir % 2 === 0) {
          pushPt(px, domeY - 0.024, pz, fx * 0.2, -0.95, fz * 0.2, 0.72, 0.66, 0.54, 3, 4, 0.028, 0.02, rng(), 0.78);
        }
      }
    }
  };

  // Arching Woodland Sword Fern Rosette (matching 9060, 9061, 9062.jpg!)
  const emitWoodlandFern = (
    ox: number, oy: number, oz: number,
    scale: number, frondCount: number
  ) => {
    const baseAz = rng() * Math.PI * 2;
    for (let f = 0; f < frondCount; f++) {
      const az = baseAz + (f / frondCount) * Math.PI * 2 + rRange(-0.22, 0.22);
      const ca = Math.cos(az), sa = Math.sin(az);
      const rx = -sa, rz = ca;
      const frondLen = scale * rRange(0.75, 1.18);
      const archH = frondLen * rRange(0.46, 0.68);
      const pSeed = rng();
      const nSteps = 14;
      for (let s = 1; s <= nSteps; s++) {
        const t = s / nSteps;
        const dist = t * frondLen;
        const yArc = Math.sin(Math.pow(t, 0.78) * Math.PI) * archH - t * t * frondLen * 0.14;
        const cx = ox + ca * dist;
        const cy = oy + yArc;
        const cz = oz + sa * dist;
        // Central rachis stem
        pushPt(cx, cy, cz, ca * 0.2, 0.96, sa * 0.2, 0.14, 0.34, 0.07, 2, 7, 0.030, t * 0.45, pSeed, t);

        // Paired feathery pinnae leaflets tapering smoothly to the arched frond tip!
        const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * frondLen * 0.19;
        if (halfW > 0.02) {
          const pinSteps = halfW > 0.08 ? 2 : 1;
          for (const side of [-1, 1]) {
            for (let p = 1; p <= pinSteps; p++) {
              const pf = p / pinSteps;
              const px = cx + rx * (side * halfW * pf) + ca * (pf * 0.025);
              const py = cy - pf * 0.014;
              const pz = cz + rz * (side * halfW * pf) + sa * (pf * 0.025);
              const shade = 0.72 + 0.34 * t + (rng() - 0.5) * 0.10;
              pushPt(px, py, pz, rx * side * 0.22, 0.94, rz * side * 0.22,
                0.08 * shade, 0.34 * shade, 0.06 * shade, 2, p === pinSteps ? 14 : 3, 0.044, t * 0.55, pSeed, t);
            }
          }
        }
      }
    }
  };

  // Sinuous Gnarled Woody Root Tube (with bark furrows & optional moss ridge on top!)
  const emitGnarledRoot = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    mossiness: number,
    flexEnd = 0.0
  ) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.01) continue;
      const [fx, fy, fz] = [dx / len, dy / len, dz / len];
      const { u, v } = tangentFrame(fx, fy, fz);
      const stepL = Math.max(0.024, Math.min(0.045, mix(rStart, rEnd, s / pts.length) * 0.7));
      const steps = Math.max(3, Math.ceil(len / stepL));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = flexEnd * tAll * tAll;
        const around = Math.max(6, Math.min(22, Math.ceil((2 * Math.PI * rad) / 0.036)));
        const ringPhase = (s * 13 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.14;
          const axJ = (rng() - 0.5) * stepL * 0.85;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const px = cx + fx * axJ + nx * rad;
          const py = cy + fy * axJ + ny * rad;
          const pz = cz + fz * axJ + nz * rad;

          const ridge = 0.5 + 0.5 * Math.sin(ang * 5.0 + tAll * 12.0);
          const n = 0.86 + rng() * 0.22;
          // Earthy weathered grey-brown & warm cinnamon-umber gnarled root bark (9053, 9059, 9061.jpg!)
          const r = mix(0.14, 0.38, ridge) * n;
          const g = mix(0.10, 0.29, ridge) * n;
          const bCol = mix(0.07, 0.21, ridge) * n;
          const ptSize = Math.max(0.036, Math.min(0.088, rad * 1.15));
          pushPt(px, py, pz, nx, ny, nz, r, g, bCol, 0, ridge < 0.35 ? 7 : 3, ptSize, flex, rng(), mix(0.40, 0.72, ridge));

          if (mossiness > 0.05 && ny > 0.38 && rng() < mossiness * (ny - 0.30)) {
            emitMossCushion(px, py, pz, nx, ny, nz, 0.025, clamp(ny * 0.8 + rng() * 0.25, 0.3, 1.0), false);
          }
        }
      }
    }
  };

  // ===========================================================================
  // ARCHETYPE 1: FALLEN NURSE LOG (9053, 9054, 9056, 9058.jpg!)
  //   - Sunken horizontal decaying log with TRUE 3D Hollow End Cavity (concentric
  //     sapwood/heartwood walls + deep dark fibrous rot tunnel), splintered far break,
  //     emerald/chartreuse sheet moss & lichen blanket, straddling nurse roots,
  //     bracket fungi, ferns & tiny nurse saplings!
  // ===========================================================================
  const buildFallenNurseLog = (ox: number, oz: number, yaw: number) => {
    const cYaw = Math.cos(yaw), sYaw = Math.sin(yaw);
    const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
      ox + lx * cYaw - lz * sYaw,
      ly,
      oz + lx * sYaw + lz * cYaw,
    ];
    const dirW = (lx: number, ly: number, lz: number): [number, number, number] => [
      lx * cYaw - lz * sYaw,
      ly,
      lx * sYaw + lz * cYaw,
    ];

    const logLen = rRange(5.8, 6.8);
    const halfL = logLen * 0.5;
    const rFront = rRange(0.68, 0.78);
    const rBack = rFront * rRange(0.76, 0.86);
    const bendZ = rRange(-0.28, 0.28);

    // Log spine helper (sunken ~26% into damp forest soil so it sits heavily grounded!)
    const logCenterAt = (t: number): [number, number, number, number] => {
      const lx = mix(-halfL, halfL, t);
      const rad = mix(rFront, rBack, t);
      const ly = rad * 0.74 - Math.sin(t * Math.PI) * 0.05;
      const lz = Math.sin(t * Math.PI) * bendZ;
      return [lx, ly, lz, rad];
    };

    // 1A. Outer Decaying Bark Cylinder + Peeled Golden-Ochre Heartwood Patches + Moss & Lichen Blanket!
    const nAlong = 135;
    const around = 64;
    for (let ia = 0; ia <= nAlong; ia++) {
      const tBase = ia / nAlong;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + (rng() - 0.5) / nAlong, 0, 1);
        const [lx, cy, cz, baseRad] = logCenterAt(t);
        const ang = (j / around) * Math.PI * 2 + ia * 0.618 + (rng() - 0.5) * 0.04;
        const ca = Math.cos(ang), sa = Math.sin(ang); // ca = Z, sa = Y

        // Jagged splintered far break (t > 0.88): organic jagged cut-off lengths around circumference!
        const farCut = 0.90 + 0.095 * Math.sin(ang * 3.0 + 0.7) + 0.055 * Math.cos(ang * 7.0 - 1.2);
        if (t > farCut) continue;

        // Slight chipped edge on front hollow rim (t < 0.04)
        const frontCut = 0.022 * Math.sin(ang * 4.0 - 0.5) + 0.015 * Math.cos(ang * 9.0);
        if (t < frontCut) continue;

        const nyLocal = sa;
        const nzLocal = ca;
        // Don't emit buried bottom points deep below y = -0.05
        const rawY = cy + nyLocal * baseRad;
        if (rawY < -0.04) continue;

        // Deep longitudinal bark furrows + sloughed-off patches revealing golden-ochre rotting wood (9053.jpg!)
        const w = Math.sin(lx * 2.2 + ang * 2.0) * 0.6 + Math.cos(lx * 4.5 - ang * 3.0) * 0.35;
        const crack = Math.abs(Math.sin(ang * 8.0 + w)) * 0.72 + Math.abs(Math.cos(lx * 3.2 + ang * 2.0)) * 0.28;
        const ridge = clamp(crack / 0.36, 0, 1);

        const peelWave = Math.sin(lx * 0.95 + 1.4) * Math.cos(ang * 1.5 - 0.6) + 0.35 * Math.sin(lx * 2.4 - ang * 3.0);
        const isPeeledWood = peelWave > 0.62 && t > 0.14 && t < 0.82 && nyLocal < 0.55;
        const isSplinterTip = t > farCut - 0.06;

        const rad = baseRad * (isPeeledWood ? 0.945 : (0.955 + 0.068 * ridge));
        const pxL = lx;
        const pyL = cy + nyLocal * rad;
        const pzL = cz + nzLocal * rad;

        const [wx, wy, wz] = toW(pxL, pyL, pzL);
        const [wnx, wny, wnz] = dirW(0, nyLocal, nzLocal);
        const n = 0.88 + rng() * 0.20;

        let r: number, g: number, b: number, glyphId: number, satinFlag: number;
        if (isSplinterTip || isPeeledWood) {
          // Warm golden-ochre / weathered amber-rust exposed rotting timber (9053, 9054.jpg!)
          const grain = 0.82 + 0.26 * Math.sin(lx * 18.0 + ang * 16.0);
          r = mix(0.46, 0.68, grain - 0.7) * n;
          g = mix(0.28, 0.48, grain - 0.7) * n;
          b = mix(0.11, 0.21, grain - 0.7) * n;
          glyphId = 7;
          satinFlag = 0.68;
        } else {
          // Dark damp charcoal-brown / weathered greyish-umber decaying outer bark (9055, 9058.jpg!)
          r = mix(0.055, 0.26, ridge) * n;
          g = mix(0.045, 0.21, ridge) * n;
          b = mix(0.038, 0.16, ridge) * n;
          glyphId = ridge < 0.36 ? 7 : (ridge < 0.68 ? 1 : 3);
          satinFlag = mix(0.28, 0.62, ridge);
        }

        pushPt(wx, wy, wz, wnx, wny, wnz, r, g, b, 0, glyphId, 0.072, 0.0, rng(), satinFlag);

        // Lush vibrant emerald/chartreuse sheet moss & silvery-mint lichen blanketing the top & upper flanks (9054, 9058.jpg!)
        const mossPatch = 0.5 + 0.5 * Math.sin(lx * 1.4 + Math.cos(ang * 2.5) * 1.3) * Math.cos(lx * 0.7 - ang * 1.5);
        if (!isSplinterTip && nyLocal > 0.18 && mossPatch > 0.34 && rng() < (nyLocal - 0.10) * 0.82) {
          const isLichen = (nyLocal < 0.48 && rng() < 0.22);
          emitMossCushion(wx, wy, wz, wnx, wny, wnz, 0.036 * clamp(nyLocal, 0.3, 1.0), clamp(mossPatch * 0.6 + nyLocal * 0.45, 0.25, 1.0), isLichen);
        }
      }
    }

    // 1B. TRUE 3D HOLLOW FRONT END CROSS-SECTION + DEEP DARK ROTTED CAVERN INTERIOR (9056, 9058.jpg!)
    {
      const [lx0, cy0, cz0, r0] = logCenterAt(0.015);
      // Annular cut-wood ring wall (outer bark rim -> pale cream sapwood -> warm amber heartwood edge)
      const innerHoleR = (ang: number) => r0 * (0.60 + 0.09 * Math.sin(ang * 3.0 + 0.5) + 0.05 * Math.cos(ang * 5.0 - 0.8));
      for (let j = 0; j < 72; j++) {
        const ang = (j / 72) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rIn = innerHoleR(ang);
        const rOut = r0 * 0.99;
        for (let ir = 0; ir <= 6; ir++) {
          const rf = ir / 6;
          const rr = mix(rIn, rOut, rf);
          const py = cy0 + sa * rr;
          if (py < -0.02) continue;
          const [wx, wy, wz] = toW(lx0 + (rng() - 0.5) * 0.03, py, cz0 + ca * rr);
          const [wnx, wny, wnz] = dirW(-1.0, 0.05, 0.0);
          const ringBand = 0.5 + 0.5 * Math.sin(rr * 46.0);
          const isOuterBark = rf > 0.86;
          const isPaleSap = rf > 0.42 && rf <= 0.86;
          const n = 0.90 + rng() * 0.16;
          const r = (isOuterBark ? 0.16 : isPaleSap ? mix(0.68, 0.84, ringBand) : mix(0.44, 0.62, ringBand)) * n;
          const g = (isOuterBark ? 0.12 : isPaleSap ? mix(0.56, 0.72, ringBand) : mix(0.24, 0.36, ringBand)) * n;
          const b = (isOuterBark ? 0.09 : isPaleSap ? mix(0.36, 0.48, ringBand) : mix(0.11, 0.18, ringBand)) * n;
          pushPt(wx, wy, wz, wnx, wny, wnz, r, g, b, 0, isOuterBark ? 1 : 4, 0.056, 0.0, rng(), 0.74);
        }
      }

      // Deep recessed dark-umber hollow cavity tunnel (2.1m deep inside log + warm orange rot chunks on cavity floor!)
      const caveDepth = 2.15;
      for (let id = 0; id <= 34; id++) {
        const df = id / 34;
        const lx = lx0 + df * caveDepth;
        const taper = mix(1.0, 0.55, df * df);
        const aroundC = 44;
        for (let j = 0; j < aroundC; j++) {
          const ang = (j / aroundC) * Math.PI * 2 + id * 0.618;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const rr = innerHoleR(ang) * taper;
          const py = cy0 + sa * rr;
          if (py < 0.02) continue;
          const [wx, wy, wz] = toW(lx, py, cz0 + ca * rr);
          // Inward-facing normal so cavity naturally catches deep shadows!
          const [wnx, wny, wnz] = dirW(-0.25, -sa, -ca);
          const depthDark = mix(1.0, 0.14, Math.pow(df, 0.65));
          const isRotFloor = sa < -0.35;
          const n = 0.84 + rng() * 0.24;
          const r = (isRotFloor ? 0.42 : 0.24) * depthDark * n;
          const g = (isRotFloor ? 0.20 : 0.12) * depthDark * n;
          const b = (isRotFloor ? 0.08 : 0.06) * depthDark * n;
          pushPt(wx, wy, wz, wnx, wny, wnz, r, g, b, 0, 7, 0.072, 0.0, rng(), 0.44);
        }
      }
      // Solid dark back-wall cap sealing the deep end of the hollow tunnel (ZERO sky leaks through log!)
      const lxEnd = lx0 + caveDepth;
      for (let ir = 0; ir <= 5; ir++) {
        const rr = (ir / 5) * r0 * 0.42;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.05));
        for (let jp = 0; jp < nPts; jp++) {
          const a = (jp / nPts) * Math.PI * 2;
          const [wx, wy, wz] = toW(lxEnd, cy0 + Math.sin(a) * rr, cz0 + Math.cos(a) * rr);
          pushPt(wx, wy, wz, -1, 0, 0, 0.04, 0.025, 0.015, 0, 0, 0.085, 0.0, 0.5, 0.40);
        }
      }
      // Warm reddish-orange decaying core chunk resting inside the hollow mouth (signature detail from 9058.jpg!)
      for (let ic = 0; ic <= 12; ic++) {
        const cf = ic / 12;
        const lx = lx0 + 0.18 + cf * 0.85;
        for (let j = 0; j < 18; j++) {
          const a = (j / 18) * Math.PI * 2 + ic * 0.5;
          const rr = 0.22 * (1.0 - cf * 0.35) * (0.85 + 0.25 * Math.sin(a * 4.0));
          const [wx, wy, wz] = toW(lx, cy0 - r0 * 0.26 + Math.sin(a) * rr * 0.72, cz0 + Math.cos(a) * rr);
          const [wnx, wny, wnz] = dirW(-0.4, Math.sin(a), Math.cos(a));
          const shade = mix(0.95, 0.28, cf);
          pushPt(wx, wy, wz, wnx, wny, wnz, 0.48 * shade, 0.21 * shade, 0.08 * shade, 0, 7, 0.060, 0.0, rng(), 0.52);
        }
      }
    }

    // 1C. Splintered Jagged Far Break Cap + Protruding Amber Wood Shards (9054.jpg!)
    {
      const [lxB, cyB, czB, rB] = logCenterAt(0.88);
      // Solid interior plug sealing far end
      for (let ir = 0; ir <= 6; ir++) {
        const rr = (ir / 6) * rB * 0.94;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.045));
        for (let jp = 0; jp < nPts; jp++) {
          const a = (jp / nPts) * Math.PI * 2;
          const py = cyB + Math.sin(a) * rr;
          if (py < -0.02) continue;
          const [wx, wy, wz] = toW(lxB + (rng() - 0.5) * 0.10, py, czB + Math.cos(a) * rr);
          const [wnx, wny, wnz] = dirW(1.0, 0.1, 0.0);
          pushPt(wx, wy, wz, wnx, wny, wnz, 0.46, 0.28, 0.12, 0, 7, 0.070, 0.0, rng(), 0.60);
        }
      }
      // 7 Jagged Splintered Wood Shards jutting out from the shattered far break!
      for (let sp = 0; sp < 7; sp++) {
        const ang = (sp / 7) * Math.PI * 2 + rRange(-0.2, 0.2);
        if (Math.sin(ang) < -0.45) continue;
        const shardLen = rRange(0.45, 1.05);
        const sy = cyB + Math.sin(ang) * rB * 0.72;
        const sz = czB + Math.cos(ang) * rB * 0.72;
        const p0 = toW(lxB - 0.06, sy, sz);
        const p1 = toW(lxB + shardLen * 0.55, sy + rRange(-0.08, 0.16), sz + rRange(-0.08, 0.08));
        const p2 = toW(lxB + shardLen, sy + rRange(-0.12, 0.22), sz + rRange(-0.10, 0.10));
        emitGnarledRoot([p0, p1, p2], 0.11, 0.022, 0.10);
      }
    }

    // 1D. Straddling Gnarled Nurse Roots Hugging Over the Log (9053.jpg!)
    const hubT = rRange(0.32, 0.52);
    const [hubX, hubY, hubZ, hubR] = logCenterAt(hubT);
    // Small gnarled moss-collared nurse sapling trunk base perched atop the log
    const sapTop = toW(hubX + 0.08, hubY + hubR + 1.15, hubZ - 0.05);
    const sapMid = toW(hubX + 0.02, hubY + hubR + 0.45, hubZ);
    const sapBase = toW(hubX, hubY + hubR - 0.04, hubZ);
    emitGnarledRoot([sapBase, sapMid, sapTop], 0.14, 0.065, 0.52);
    // Tiny leafy nurse sapling twigs crowning the perched stem
    for (let lf = 0; lf < 5; lf++) {
      const a = lf * 2.39996;
      const lx = sapTop[0] + Math.cos(a) * 0.34;
      const ly = sapTop[1] + rRange(0.05, 0.42);
      const lz = sapTop[2] + Math.sin(a) * 0.34;
      emitGnarledRoot([sapTop, [lx, ly, lz]], 0.026, 0.010, 0.0, 0.18);
      for (let k = 0; k < 14; k++) {
        const pa = k * 2.39996;
        const pr = 0.08 + rng() * 0.24;
        pushPt(lx + Math.cos(pa) * pr, ly + rRange(-0.10, 0.18), lz + Math.sin(pa) * pr,
          Math.cos(pa) * 0.3, 0.9, Math.sin(pa) * 0.3,
          0.12 + rng() * 0.08, 0.38 + rng() * 0.12, 0.08,
          2, k % 3 === 0 ? 14 : 3, 0.082, 0.32, rng(), rng());
      }
    }
    // 5 Wrapping Sinuous Nurse Roots gripping tightly down both flanks of the fallen log into the soil!
    for (let r = 0; r < 5; r++) {
      const side = (r % 2 === 0) ? 1 : -1;
      const driftX = (r - 2) * 0.38 + rRange(-0.12, 0.12);
      const pts: [number, number, number][] = [];
      for (let st = 0; st <= 6; st++) {
        const sf = st / 6;
        const wrapAng = mix(Math.PI * 0.5, side > 0 ? -0.18 : Math.PI + 0.18, Math.pow(sf, 0.85));
        const rr = hubR + 0.045 + (sf > 0.72 ? (sf - 0.72) * 0.95 : 0);
        const rxL = hubX + driftX * sf + Math.sin(sf * 5.0 + r) * 0.08;
        const ryL = Math.max(-0.02, hubY + Math.sin(wrapAng) * rr);
        const rzL = hubZ + Math.cos(wrapAng) * rr * (sf > 0.72 ? 1.15 : 1.0);
        pts.push(toW(rxL, ryL, rzL));
      }
      emitGnarledRoot(pts, 0.085, 0.028, 0.36);
    }

    // 1E. Tiered Bracket Polypore Fungi + Arching Woodland Ferns along the Damp Flanks & Crest!
    for (let bf = 0; bf < 8; bf++) {
      const bt = rRange(0.14, 0.80);
      const [bx, by, bz, br] = logCenterAt(bt);
      const side = (bf % 2 === 0) ? 1 : -1;
      const elev = rRange(-0.10, 0.32);
      const [wx, wy, wz] = toW(bx, by + elev * br, bz + side * br * 0.96);
      const [dxW, , dzW] = dirW(0, 0, side);
      emitBracketFungus(wx, wy, wz, dxW, dzW, rRange(0.14, 0.26));
    }
    for (let fn = 0; fn < 6; fn++) {
      const ft = rRange(0.12, 0.84);
      const [fx, fy, fz, fr] = logCenterAt(ft);
      const onTop = fn < 3;
      const side = (fn % 2 === 0) ? 1 : -1;
      const [wx, wy, wz] = onTop
        ? toW(fx, fy + fr * 0.96, fz + rRange(-0.14, 0.14))
        : toW(fx, 0.04, fz + side * (fr + rRange(0.24, 0.56)));
      emitWoodlandFern(wx, wy, wz, onTop ? rRange(0.42, 0.62) : rRange(0.62, 0.92), onTop ? 6 : 8);
    }
  };

  // ===========================================================================
  // ARCHETYPE 2: HOLLOW MOSSY STUMP (9054, 9057, 9060, 9062.jpg!)
  //   - Massive flared old-growth buttressed stump with jagged splintered amber
  //     heartwood spires, arched side cleft opening into a deep dark cavernous
  //     hollow, moss-draped fluted root buttresses, shelf fungi & woodland ferns!
  // ===========================================================================
  const buildHollowStump = (ox: number, oz: number, yaw: number) => {
    const baseH = rRange(2.1, 2.7);
    const topR = rRange(0.66, 0.78);
    const buttressCount = 6;
    const archAng = yaw + 0.35; // Arched entrance facing viewer!

    const rimHeightAt = (ang: number): number => {
      return baseH
        + 0.48 * Math.sin(ang * 3.0 + yaw)
        + 0.34 * Math.cos(ang * 5.0 - 0.8)
        + 0.22 * Math.sin(ang * 8.0 + 1.4);
    };

    const stumpRadiusAt = (yFrac: number, ang: number): number => {
      const flare = 1.0 + 0.92 * Math.pow(1.0 - yFrac, 2.35);
      const flute = Math.pow(0.5 + 0.5 * Math.cos(ang * buttressCount + Math.sin(yFrac * 2.5) * 0.4), 1.65);
      return topR * flare * (0.82 + 0.36 * flute * Math.pow(1.0 - yFrac, 0.65));
    };

    // Is this point inside the carved-out arched cleft opening on the front flank (9057, 9062.jpg!)?
    const inArchOpening = (y: number, ang: number): boolean => {
      let da = Math.abs(ang - archAng);
      while (da > Math.PI) da = Math.abs(da - Math.PI * 2);
      const archH = baseH * 0.76;
      if (y > archH) return false;
      const yN = clamp(y / archH, 0, 1);
      const maxAng = 0.56 * Math.pow(Math.max(0, 1.0 - yN * yN), 0.62);
      return da < maxAng;
    };

    // 2A. Thick Sculpted Hollow Shell (Outer Furrowed Moss-Draped Bark + Inner Dark Cavernous Rot Wall + Splinter Rim!)
    const nY = 86;
    const around = 88;
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = (iy / nY) * (baseH + 1.05);
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + iy * 0.618 + (rng() - 0.5) * 0.03;
        const y = clamp(yBase + (rng() - 0.5) * 0.036, -0.05, baseH + 1.15);
        const rimH = rimHeightAt(ang);
        if (y > rimH) continue;
        if (inArchOpening(y, ang)) continue;

        const yFrac = clamp(y / (baseH + 0.8), 0, 1);
        const rOut = stumpRadiusAt(yFrac, ang);
        const wallThick = mix(0.26, 0.14, yFrac);
        const rIn = Math.max(0.28, rOut - wallThick);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        const w1 = Math.sin(y * 1.9 + ang * 3.0) * 0.65 + Math.cos(y * 3.6 - ang * 4.0) * 0.35;
        const crack = Math.abs(Math.sin(ang * 9.0 + w1)) * 0.72 + Math.abs(Math.cos(y * 2.8 + ang * 2.0)) * 0.28;
        const ridge = clamp(crack / 0.35, 0, 1);
        const isSplinterZone = y > rimH - 0.34;
        const n = 0.88 + rng() * 0.20;

        // Outer bark shell point
        const localROut = rOut * (0.955 + 0.072 * ridge);
        const wx = ox + ca * localROut;
        const wz = oz + sa * localROut;
        let r: number, g: number, b: number, glyphId: number, satinFlag: number;
        if (isSplinterZone && ridge > 0.42) {
          // Warm glowing amber-cinnamon splintered heartwood crown (9054, 9062.jpg!)
          r = mix(0.42, 0.68, ridge) * n;
          g = mix(0.22, 0.42, ridge) * n;
          b = mix(0.08, 0.17, ridge) * n;
          glyphId = 7;
          satinFlag = 0.66;
        } else {
          // Rugged dark grey-brown deeply furrowed stump bark
          r = mix(0.055, 0.28, ridge) * n;
          g = mix(0.045, 0.23, ridge) * n;
          b = mix(0.036, 0.18, ridge) * n;
          glyphId = ridge < 0.38 ? 7 : (ridge < 0.70 ? 1 : 3);
          satinFlag = mix(0.28, 0.62, ridge);
        }
        pushPt(wx, y, wz, ca, 0.18 * (1.0 - yFrac), sa, r, g, b, 0, glyphId, 0.074, 0.0, rng(), satinFlag);

        // Vibrant emerald & chartreuse sheet moss cascading down the shaded buttresses & broken rim (9054, 9060.jpg!)
        const mossWave = 0.5 + 0.5 * Math.sin(ang * 2.0 - 1.2 + Math.sin(y * 1.4) * 0.8);
        if (!isSplinterZone && mossWave > 0.40 && rng() < 0.26 * (1.15 - yFrac * 0.5)) {
          emitMossCushion(wx, y, wz, ca, 0.35, sa, 0.034, clamp(mossWave * 0.75 + (1.0 - yFrac) * 0.25, 0.3, 1.0), rng() < 0.12);
        }

        // Inner dark rotted hollow wall lining (deep dark umber inside, warm fibrous amber near rim!)
        if (j % 2 === 0) {
          const iwx = ox + ca * rIn;
          const iwz = oz + sa * rIn;
          const darkInside = mix(0.18, 0.72, smoothstep(0.15, 0.95, y / Math.max(0.5, rimH)));
          pushPt(iwx, y, iwz, -ca, 0.10, -sa,
            0.34 * darkInside * n, 0.17 * darkInside * n, 0.075 * darkInside * n,
            0, 7, 0.078, 0.0, rng(), 0.46);
        }

        // Jagged broken rim top lip connecting outer bark & inner hollow wall cleanly!
        if (y > rimH - 0.05) {
          for (let rk = 1; rk <= 3; rk++) {
            const rr = mix(rIn, localROut, rk / 4);
            pushPt(ox + ca * rr, y + 0.02, oz + sa * rr, ca * 0.2, 0.96, sa * 0.2,
              0.54 * n, 0.34 * n, 0.14 * n, 0, 7, 0.062, 0.0, rng(), 0.70);
          }
        }
      }
    }

    // 2B. Dark Crumbling Rot-Mulch Mound Floor Inside the Hollow Stump Cavity
    for (let ir = 0; ir <= 10; ir++) {
      const rf = ir / 10;
      const rr = rf * topR * 1.15;
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.06));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2 + ir * 0.4;
        const py = 0.03 + (1.0 - rf * rf) * 0.16 + (rng() - 0.5) * 0.03;
        pushPt(ox + Math.cos(a) * rr, py, oz + Math.sin(a) * rr, 0, 1, 0,
          0.16, 0.09, 0.045, 0, 3, 0.076, 0.0, rng(), 0.45);
      }
    }

    // 2C. Sculpted Buttress Root Legs + Tiered Bracket Fungi + Woodland Ferns around Collar!
    for (let b = 0; b < buttressCount; b++) {
      const bAng = (b / buttressCount) * Math.PI * 2 + rRange(-0.22, 0.22);
      let da = Math.abs(bAng - archAng);
      while (da > Math.PI) da = Math.abs(da - Math.PI * 2);
      if (da < 0.45) continue; // Keep arch opening clear!
      const ca = Math.cos(bAng), sa = Math.sin(bAng);
      const rLen = rRange(1.4, 2.2);
      const pts: [number, number, number][] = [
        [ox + ca * topR * 0.85, 0.72, oz + sa * topR * 0.85],
        [ox + ca * (topR + rLen * 0.42), 0.32, oz + sa * (topR + rLen * 0.42)],
        [ox + ca * (topR + rLen * 0.78), 0.08, oz + sa * (topR + rLen * 0.78)],
        [ox + ca * (topR + rLen), -0.04, oz + sa * (topR + rLen)],
      ];
      emitGnarledRoot(pts, 0.24, 0.045, 0.48);
    }
    for (let bf = 0; bf < 5; bf++) {
      const ang = archAng + Math.PI * 0.55 + bf * 0.85;
      const by = rRange(0.45, 1.35);
      const rr = stumpRadiusAt(by / (baseH + 0.8), ang);
      emitBracketFungus(ox + Math.cos(ang) * rr, by, oz + Math.sin(ang) * rr, Math.cos(ang), Math.sin(ang), rRange(0.15, 0.25));
    }
    for (let fn = 0; fn < 6; fn++) {
      const ang = (fn / 6) * Math.PI * 2 + 0.4;
      const dist = topR * 1.65 + rRange(0.15, 0.65);
      emitWoodlandFern(ox + Math.cos(ang) * dist, 0.04, oz + Math.sin(ang) * dist, rRange(0.58, 0.92), 8);
    }
  };

  // ===========================================================================
  // ARCHETYPE 3: EXPOSED CUT-BANK ROOTS (9059, 9061.jpg!)
  //   - Eroded outer stream-bend earth overhang with dark C-shaped undercut
  //     cavern, embedded river cobbles, lush mossy lip, and cascading tangled
  //     curtains of sinuous gnarled woody roots draping over the carved bank!
  // ===========================================================================
  const buildCutBankRoots = (ox: number, oz: number, yaw: number) => {
    const cYaw = Math.cos(yaw), sYaw = Math.sin(yaw);
    const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
      ox + lx * cYaw - lz * sYaw,
      ly,
      oz + lx * sYaw + lz * cYaw,
    ];
    const dirW = (lx: number, ly: number, lz: number): [number, number, number] => [
      lx * cYaw - lz * sYaw,
      ly,
      lx * sYaw + lz * cYaw,
    ];

    const bankW = 4.6;
    const bankH = 2.35;

    // 3A. Carved Undercut Earthen Stream Bank + Mossy Turf Overhang Lip!
    const nX = 76;
    const nY = 42;
    for (let ix = 0; ix <= nX; ix++) {
      const xf = ix / nX;
      const lx = (xf - 0.5) * bankW;
      const edgeTaper = Math.sin(xf * Math.PI);
      const localH = bankH * (0.48 + 0.58 * Math.pow(edgeTaper, 0.62)) + 0.14 * Math.sin(lx * 1.9);

      // Front carved undercut C-curve face (overhangs forward at top, recessed into dark hollow mid-bank!)
      for (let iy = 0; iy <= nY; iy++) {
        const yf = iy / nY;
        const ly = yf * localH;
        const undercut = -Math.sin(yf * Math.PI) * 0.72 * edgeTaper + Math.pow(yf, 2.2) * 0.42;
        const lz = 0.55 * edgeTaper + undercut + 0.12 * Math.sin(lx * 2.4 + ly * 3.1);

        const [wx, wy, wz] = toW(lx, ly, lz);
        const [wnx, wny, wnz] = dirW(0.08 * Math.cos(lx * 2.0), yf > 0.75 ? 0.45 : -0.25, 0.92);
        const n = 0.85 + rng() * 0.24;
        // Damp dark carved clay/loam soil getting deeper & darker inside the undercut shadow!
        const shadowPocket = clamp(1.0 - Math.sin(yf * Math.PI) * 0.58 * edgeTaper, 0.25, 1.0);
        const strata = 0.5 + 0.5 * Math.sin(ly * 9.0 + Math.sin(lx * 1.8) * 1.2);
        const r = mix(0.11, 0.25, strata) * shadowPocket * n;
        const g = mix(0.08, 0.18, strata) * shadowPocket * n;
        const b = mix(0.055, 0.12, strata) * shadowPocket * n;
        pushPt(wx, wy, wz, wnx, wny, wnz, r, g, b, 0, strata > 0.5 ? 3 : 1, 0.088, 0.0, rng(), 0.50);

        if (yf > 0.84 && rng() < 0.45) {
          emitMossCushion(wx, wy, wz, wnx, 0.85, wnz, 0.036, 0.55 + rng() * 0.40, false);
        }
      }

      // Rounded mossy forest-floor top & sloping back mound closing the earthen bank into a solid 3D landform!
      const nBack = 26;
      for (let ib = 1; ib <= nBack; ib++) {
        const bf = ib / nBack;
        const lz = mix(0.55 * edgeTaper + 0.42, -1.75, bf);
        const ly = localH * Math.pow(1.0 - bf * bf, 0.72);
        const [wx, wy, wz] = toW(lx, ly, lz);
        const [wnx, wny, wnz] = dirW(0.0, mix(0.95, 0.45, bf), mix(0.10, -0.88, bf));
        const n = 0.86 + rng() * 0.20;
        pushPt(wx, wy, wz, wnx, wny, wnz, 0.18 * n, 0.13 * n, 0.08 * n, 0, 3, 0.095, 0.0, rng(), 0.54);
        if (bf < 0.72 && rng() < 0.42) {
          emitMossCushion(wx, wy, wz, wnx, wny, wnz, 0.036, 0.45 + rng() * 0.50, false);
        }
      }
    }

    // 3B. Embedded Damp River Cobbles tucked into the Carved Earthen Bank & Floor (9059.jpg!)
    for (let st = 0; st < 7; st++) {
      const sx = rRange(-1.7, 1.7);
      const sy = st < 4 ? rRange(0.10, 0.35) : rRange(0.45, 1.25);
      const sz = st < 4 ? rRange(0.10, 0.75) : rRange(-0.12, 0.22);
      const sRad = rRange(0.16, 0.30);
      for (let k = 0; k < 28; k++) {
        const phi = Math.acos(1.0 - 2.0 * ((k + 0.5) / 28));
        const th = k * 2.39996;
        const rx = Math.sin(phi) * Math.cos(th);
        const ry = Math.cos(phi) * 0.70;
        const rz = Math.sin(phi) * Math.sin(th);
        const [wx, wy, wz] = toW(sx + rx * sRad, sy + ry * sRad, sz + rz * sRad);
        const [wnx, wny, wnz] = dirW(rx, ry, rz);
        const gVal = 0.22 + rng() * 0.14;
        pushPt(wx, wy, wz, wnx, wny, wnz, gVal * 0.96, gVal, gVal * 1.04, 0, 4, 0.068, 0.0, rng(), 0.76);
      }
    }

    // 3C. Weathered Trunk Base Stub Crowning the Overhang + Tangled Cascading Cut-Bank Root Curtain (9059, 9061.jpg!)
    const stubPts: [number, number, number][] = [
      toW(-0.18, bankH * 0.92, 0.05),
      toW(-0.22, bankH * 0.92 + 0.55, -0.04),
      toW(-0.14, bankH * 0.92 + 1.15, -0.10),
    ];
    emitGnarledRoot(stubPts, 0.34, 0.20, 0.58);

    // 26 Tangled, Arching, Branching Exposed Woody Roots Cascading Down Over the Carved Undercut Hollow!
    for (let r = 0; r < 26; r++) {
      const isHeavyArch = r < 7;
      const isTrailingCurtain = r >= 15;
      const startX = isHeavyArch
        ? mix(-1.45, 1.45, r / 6) + rRange(-0.14, 0.14)
        : rRange(-1.85, 1.85);
      const edgeT = Math.sin(clamp((startX / bankW) + 0.5, 0.05, 0.95) * Math.PI);
      const startY = bankH * (0.48 + 0.54 * Math.pow(edgeT, 0.62)) - (isHeavyArch ? 0.04 : rRange(0.06, 0.42));
      const startZ = 0.45 * edgeT + (isHeavyArch ? 0.30 : rRange(0.05, 0.36));

      const pts: [number, number, number][] = [];
      const nSegs = isHeavyArch ? 8 : 7;
      let cx = startX, cy = startY, cz = startZ;
      const swayX = rRange(-0.85, 0.85);
      const archOut = isHeavyArch ? rRange(0.52, 0.92) : rRange(0.22, 0.58);
      const endY = isTrailingCurtain ? rRange(0.28, 0.95) : -0.04;

      for (let st = 0; st <= nSegs; st++) {
        const sf = st / nSegs;
        cx = startX + swayX * Math.pow(sf, 1.15) + Math.sin(sf * 7.0 + r * 1.9) * (isHeavyArch ? 0.14 : 0.20);
        cy = mix(startY, endY, Math.pow(sf, isHeavyArch ? 1.15 : 0.95));
        cz = startZ + Math.sin(sf * Math.PI) * archOut + (isHeavyArch ? sf * 0.52 : sf * 0.12) + Math.cos(sf * 6.0 + r) * 0.08;
        pts.push(toW(cx, cy, cz));

        // Branching secondary rootlets forking sideways off the heavier arches!
        if (isHeavyArch && (st === 3 || st === 5)) {
          const side = (st === 3) ? 1 : -1;
          const subPts: [number, number, number][] = [
            toW(cx, cy, cz),
            toW(cx + side * rRange(0.32, 0.65), cy - rRange(0.18, 0.42), cz + rRange(-0.14, 0.24)),
            toW(cx + side * rRange(0.55, 1.05), Math.max(0.02, cy - rRange(0.45, 0.85)), cz + rRange(-0.20, 0.34)),
          ];
          emitGnarledRoot(subPts, 0.052, 0.016, 0.25, 0.10);
        }
      }

      emitGnarledRoot(
        pts,
        isHeavyArch ? rRange(0.12, 0.18) : rRange(0.036, 0.068),
        isHeavyArch ? 0.042 : 0.012,
        isHeavyArch ? 0.52 : 0.24,
        isTrailingCurtain ? 0.24 : 0.0
      );
    }

    // 3D. Woodland Fern Clusters Tucking into the Damp Cut-Bank Crevices & Lip (9061.jpg!)
    const fernSpots: [number, number, number, number][] = [
      [-1.35, 0.06, 0.95, 0.82],
      [ 1.25, 0.06, 0.92, 0.88],
      [-0.85, bankH * 0.88, 0.35, 0.64],
      [ 0.92, bankH * 0.84, 0.32, 0.68],
      [ 0.05, 0.05, 1.15, 0.72],
    ];
    for (const [fx, fy, fz, fs] of fernSpots) {
      const [wx, wy, wz] = toW(fx, fy, fz);
      emitWoodlandFern(wx, wy, wz, fs, 8);
    }
  };

  // ===========================================================================
  // Assemble Requested View (All 3 Diorama OR Individual Hero Archetype!)
  // ===========================================================================
  let centerX = 0, centerY = 1.2, centerZ = 0, radius = 4.5;
  if (view === 'log') {
    buildFallenNurseLog(0, 0, 0.18);
    centerX = 0; centerY = 0.85; centerZ = 0; radius = 3.8;
  } else if (view === 'stump') {
    buildHollowStump(0, 0, 0.0);
    centerX = 0; centerY = 1.35; centerZ = 0; radius = 2.6;
  } else if (view === 'roots') {
    buildCutBankRoots(0, 0, 0.0);
    centerX = 0; centerY = 1.25; centerZ = 0.25; radius = 3.0;
  } else {
    // Cohesive 3-piece Deadwood & Timber Forest Clearing Showcase!
    buildFallenNurseLog(-2.45, 0.95, 0.28);
    buildHollowStump(3.25, 0.55, -0.45);
    buildCutBankRoots(0.25, -3.15, 0.06);
    centerX = 0.2; centerY = 1.15; centerZ = -0.35; radius = 5.8;
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / DEADWOOD_ASCII_STRIDE,
    centerX,
    centerY,
    centerZ,
    radius,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Forest Clearing Sky, Damp Mossy Floor & 100% Pure 3D ASCII Deadwood!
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
    float cov = smoothstep(mix(0.56, 0.32, uStorm), 0.82, c) * smoothstep(0.03, 0.22, rd.y);
    vec3 cloudCol = mix(vec3(0.95, 0.96, 0.99), vec3(0.32, 0.36, 0.44), uStorm * 0.8) * (0.25 + 0.75 * max(uSunDir.y + 0.25, 0.15));
    sky = mix(sky, cloudCol, cov * 0.72);
  }

  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 22.0) * 0.32 + pow(sunDot, 280.0) * 1.4) * (1.0 - uStorm * 0.7);
  if (rd.y < 0.0) {
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.08, 0.05), clamp(-rd.y * 4.0, 0.0, 1.0));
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
  if (r > 30.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.42);
  float n2 = noise2(vWorldPos.xz * 2.2);
  float fibers = noise2(vWorldPos.xz * 18.0);

  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.78, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  // Damp woodland forest floor: rich humus duff & clover-moss patches (9053, 9056, 9060.jpg!)
  vec3 dampDuff = mix(vec3(0.11, 0.08, 0.045), vec3(0.22, 0.14, 0.075), n2 * 0.65 + fibers * 0.35);
  vec3 mossFloor = mix(vec3(0.07, 0.24, 0.05), vec3(0.18, 0.38, 0.08), n1 * 0.6 + fibers * 0.4);
  vec3 col = mix(dampDuff, mossFloor, smoothstep(0.38, 0.76, n1));

  vec3 autLeaves = mix(vec3(0.32, 0.18, 0.05), vec3(0.54, 0.30, 0.05), n2);
  col = mix(col, autLeaves, aut * 0.62);
  col = mix(col, vec3(0.16, 0.15, 0.11), win * 0.55);

  col = mix(col, vec3(0.84, 0.89, 0.96), uSnow * smoothstep(0.22, 0.80, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.70, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  float dapple = 0.72 + 0.28 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.65 + vec2(3.1, -2.4)));
  float contactAo = 1.0 - (1.0 - smoothstep(1.2, 6.5, r)) * 0.32;

  vec3 lit = col * (uSkyCol * 0.44 * contactAo + uSunCol * max(L.y, 0.0) * 0.92 * dapple);
  float edgeFade = smoothstep(16.0, 29.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Deadwood, Sheet Moss, Ferns & Bracket Fungi Shader ---
const PURE_DEADWOOD_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr;
layout(location = 4) in vec2 aLife;

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason;
uniform float uWind;
uniform float uWet;
uniform float uSnow;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vKind;
out float vSatin;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vec3 pos = aPos;
  vec3 albedo = aColor;
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.36, 0.84) : 0.52;

  // --- 1. SEASONAL WOODLAND RESPONSE ---
  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 1.5 && kind < 2.5) {
    // Woodland ferns & nurse sapling shoots: lush emerald Spring/Summer -> warm bronze-russet Autumn -> frosted Winter!
    vec3 bronze = mix(vec3(0.46, 0.30, 0.08), vec3(0.32, 0.18, 0.06), pSeed);
    albedo = mix(albedo, bronze, aut * 0.72);
    albedo = mix(albedo, vec3(0.24, 0.22, 0.12), win * 0.55);
  } else if (kind > 0.5 && kind < 1.5) {
    // Damp emerald sheet moss stays vibrant year-round, deepening slightly in Rain/Winter!
    albedo = mix(albedo, albedo * vec3(1.06, 1.12, 0.92), uWet * 0.45);
    albedo = mix(albedo, albedo * vec3(0.88, 0.90, 0.82), win * 0.32);
  }

  // --- 2. GENTLE BREEZE SWAY ON FERNS & DANGLING CUT-BANK ROOT TENDRILS ---
  if (flex > 0.001) {
    float ph = pos.x * 1.1 + pos.z * 0.9 + pos.y * 0.7;
    float gust = sin(uTime * (1.8 + uWind * 2.2) + ph) * 0.65
               + sin(uTime * (3.4 + uWind * 2.8) + ph * 1.7) * 0.35;
    float sway = gust * (0.025 + uWind * 0.14) * flex;
    pos.x += sway;
    pos.z += sway * 0.6;
  }

  // Rain darkens & saturates rotting bark & soil cleanly; Snow blankets upper log crests & stump rims!
  albedo *= mix(1.0, (kind < 0.5 ? 0.66 : 0.84), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.28, 0.76, N.y);
  albedo = mix(albedo, vec3(0.93, 0.96, 1.00), snowCoat * 0.90);

  // --- 3. SOFT FILTERED WOODLAND SUNLIGHT & DEEP HOLLOW CAVITY SHADOWS ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.48) / 1.48, 0.0, 1.0);
  float isFern = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float sss = isFern * pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * 0.28 * max(L.y + 0.22, 0.0);

  vec3 hemi = mix(vec3(0.05, 0.055, 0.045), uSkyCol * 0.46 + vec3(0.08, 0.09, 0.07), N.y * 0.5 + 0.5) * 0.52;
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.20);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.32, 0.52, 0.16) * sss * uSunCol;

  lit = lit / (lit + vec3(0.78));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5 || kind > 2.5) ? 54.0 : 34.0;
  float ptSize = clamp((baseSize * uProjScale) / dist, 2.0, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;
}
`;

const PURE_DEADWOOD_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vKind;
in float vSatin;

out vec4 outColor;

void main() {
  if (vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || vKind > 2.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      float bgMult = mix(0.46, 0.82, vSatin);
      float fgMult = mix(1.20, 1.10, vSatin);
      vec3 bgCell = vColor * bgMult;
      vec3 fgCell = min(vColor * fgMult + vec3(0.015), vec3(1.0));
      vec3 col = mix(bgCell, fgCell, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else if (vKind < 1.5) {
      // Soft plush sheet-moss cushions: solid mossy cell backing with tufted ASCII ink texture!
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
      vec3 bgCell = vColor * 0.68;
      vec3 fgCell = min(vColor * 1.18 + vec3(0.015), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Crisp ASCII cutout on fern pinnae & tiny nurse sapling leaves!
      if (ink < 0.35) discard;
      vec3 col = mix(vColor * 0.86, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.35, 0.75, ink));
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
    p.y = mix(12.0, 0.0, t);
    p.x += t * (1.2 + uWind * 3.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0;
    gl_PointSize = clamp((0.12 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(12.0, 0.0, t);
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

export class DeadwoodTimberLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: DeadwoodLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private propProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private propVao: WebGLVertexArrayObject;
  private propVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private cloud: GeneratedDeadwoodCloud;

  private orbitYaw = 0.28;
  private orbitPitch = 0.22;
  private orbitDist = 11.2;
  private orbitTarget: [number, number, number] = [0.2, 1.15, -0.35];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: DeadwoodLabState = {
    seed: 20261207,
    view: 'all',
    seasonPhase: 0.38,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    pointCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: DeadwoodLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Deadwood & Timber Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.propProg = compileProgram(gl, PURE_DEADWOOD_VS, PURE_DEADWOOD_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.propVao = mkVao();
    this.propVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.cloud = generateDeadwoodTimber(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 32.0;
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
    const rng = createRng(77123);
    const data = new Float32Array(this.partCount * 4);
    for (let i = 0; i < this.partCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * 11.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 11.0;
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
    const strideBytes = DEADWOOD_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.propVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.propVbo);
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
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: DeadwoodAssetView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateDeadwoodTimber(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: DeadwoodAssetView): void {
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

  public setWeather(w: DeadwoodWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: DeadwoodTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: DeadwoodAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: DeadwoodCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX;
    const cy = this.cloud.centerY;
    const cz = this.cloud.centerZ;
    const r = this.cloud.radius;

    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = this.state.view === 'log' ? -0.62 : (this.state.view === 'roots' ? 0.14 : 0.34);
      this.orbitPitch = 0.22;
      this.orbitDist = r * 1.95;
    } else if (preset === 'hollow') {
      if (this.state.view === 'log') {
        this.orbitTarget = [-2.4, 0.65, -0.45];
        this.orbitYaw = -1.25;
        this.orbitPitch = 0.08;
        this.orbitDist = 3.2;
      } else if (this.state.view === 'stump') {
        this.orbitTarget = [0.0, 0.95, 0.0];
        this.orbitYaw = 0.35;
        this.orbitPitch = 0.06;
        this.orbitDist = 3.4;
      } else if (this.state.view === 'roots') {
        this.orbitTarget = [0.0, 1.05, 0.35];
        this.orbitYaw = 0.04;
        this.orbitPitch = 0.02;
        this.orbitDist = 3.6;
      } else {
        this.orbitTarget = [-4.6, 0.65, 0.15];
        this.orbitYaw = -1.18;
        this.orbitPitch = 0.10;
        this.orbitDist = 3.6;
      }
    } else if (preset === 'moss') {
      this.orbitTarget = [cx, cy + 0.2, cz];
      this.orbitYaw = 0.68;
      this.orbitPitch = 0.36;
      this.orbitDist = Math.max(2.6, r * 0.92);
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.25;
      this.orbitPitch = 1.24;
      this.orbitDist = r * 2.15;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 1.4, 30.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.35, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 1.4, 30.0);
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
        this.state.seasonPhase = (this.state.seasonPhase + dt * 0.032) % 1.0;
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
      Math.max(0.38, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (46 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.12, 160.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    const projScale = (h * 0.5) / tanHalf;

    const light = this.getLighting();
    const wind =
      this.state.weather === 'clear' ? 0.10 :
      this.state.weather === 'breeze' ? 0.34 :
      this.state.weather === 'rain' ? 0.48 :
      this.state.weather === 'snow' ? 0.26 : 0.96;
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

    // 2. Damp Forest-Floor Ground Disc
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

    // 3. 100% Pure 3D ASCII Deadwood & Timber Cloud
    gl.disable(gl.BLEND);
    gl.useProgram(this.propProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.propProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.propProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uSnow'), snow);
    gl.uniform3fv(gl.getUniformLocation(this.propProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.propProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.propProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.propProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.propProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.propVao);
    gl.drawArrays(gl.POINTS, 0, this.cloud.pointCount);

    // 4. Atmospheric Rain / Snow Particles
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
