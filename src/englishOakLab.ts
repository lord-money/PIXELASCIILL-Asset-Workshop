// PIXELASCIILL Asset Workshop — Living Botanical Engine #1: English Oak (Quercus robur)
// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (matching trees/hyperTree.ts architecture!):
//   - Zero polygon meshes on the tree: every buttress root, bark fissure, gnarled bough,
//     twisting branch, twig, billowing oak-leaf spray cluster, and hanging pedunculate acorn
//     is composed of tightly packed 3D ASCII characters rendered via a shared crisp glyph
//     atlas (`gl.POINTS` with `gl_PointCoord` glyph sampling + anti-shimmer distance LOD).
//   - Authentic Quercus robur (English Oak) Architecture:
//       * Flared buttress roots gripping the turf + furrowed grey-brown bark (|, #, M, @, &, +, ~, :)
//       * Few thick, gnarled, upward-twisting main boughs & crooked sympodial forks (sparse twigs at tips)
//       * Dense billowing multi-lobe oak foliage clouds with deep interior shadow + sunlit crown highlights
//       * Hanging pedunculate acorn clusters on slender stalks
//   - Living Botanical Brain: Unique DNA genome per seed (`New DNA`), 4 ages (`Sapling`/`Young`/`Mature`/`Ancient`),
//     continuous annual phenology (`Spring` catkins & budburst -> `Summer` rich emerald -> `Autumn` patchy
//     gold/russet & genuine gravity-falling ASCII leaves -> `Winter` sculptural bare skeleton), plus real-time
//     wind sway, rain wetness, snow accumulation, and 24h sky/lighting.

export type OakAgeStage = 'sapling' | 'young' | 'mature' | 'ancient';
export type OakWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type OakTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type OakCamPreset = 'hero' | 'under' | 'bark' | 'top';
export type OakAsciiMode = 'ultra' | 'pure' | 'macro';

export interface OakGenome {
  seed: number;
  age: OakAgeStage;
  ageYears: number;
  heightScale: number;
  spreadScale: number;
  trunkRadius: number;
  crownBreakY: number;
  trunkLeanX: number;
  trunkLeanZ: number;
  rootFlareCount: number;
  lowBoughCount: number;
  upperLeaderCount: number;
  gnarliness: number;
  foliageFullness: number;
  mossAmount: number;
  windBiasX: number;
  windBiasZ: number;
}

export interface OakLabState {
  seed: number;
  age: OakAgeStage;
  seasonPhase: number;
  autoCycle: boolean;
  weather: OakWeather;
  timePreset: OakTimePreset;
  camPreset: OakCamPreset;
  asciiMode: OakAsciiMode;
  bareSkeleton: boolean;
  pointCount: number;
  branchCount: number;
  fps: number;
}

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

export function createOakGenome(seed: number, age: OakAgeStage): OakGenome {
  const rng = createRng(seed ^ 0x9e3779b9);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const windAng = rRange(0, Math.PI * 2);
  const windStr = rRange(0.02, 0.10);

  if (age === 'sapling') {
    return {
      seed, age,
      ageYears: Math.round(rRange(10, 18)),
      heightScale: rRange(0.45, 0.54),
      spreadScale: rRange(0.42, 0.52),
      trunkRadius: rRange(0.20, 0.26),
      crownBreakY: rRange(1.85, 2.35),
      trunkLeanX: rRange(-0.05, 0.05),
      trunkLeanZ: rRange(-0.05, 0.05),
      rootFlareCount: Math.floor(rRange(4, 6)),
      lowBoughCount: 3,
      upperLeaderCount: 2,
      gnarliness: rRange(0.35, 0.50),
      foliageFullness: rRange(0.92, 1.06),
      mossAmount: rRange(0.15, 0.30),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'young') {
    return {
      seed, age,
      ageYears: Math.round(rRange(42, 68)),
      heightScale: rRange(0.76, 0.86),
      spreadScale: rRange(0.74, 0.86),
      trunkRadius: rRange(0.44, 0.56),
      crownBreakY: rRange(2.85, 3.45),
      trunkLeanX: rRange(-0.06, 0.06),
      trunkLeanZ: rRange(-0.06, 0.06),
      rootFlareCount: Math.floor(rRange(5, 7)),
      lowBoughCount: 4,
      upperLeaderCount: 2,
      gnarliness: rRange(0.50, 0.68),
      foliageFullness: rRange(0.98, 1.12),
      mossAmount: rRange(0.25, 0.45),
      windBiasX: Math.cos(windAng) * windStr,
      windBiasZ: Math.sin(windAng) * windStr,
    };
  }
  if (age === 'ancient') {
    return {
      seed, age,
      ageYears: Math.round(rRange(320, 520)),
      heightScale: rRange(1.06, 1.16),
      spreadScale: rRange(1.12, 1.24),
      trunkRadius: rRange(1.02, 1.28),
      crownBreakY: rRange(3.15, 3.85),
      trunkLeanX: rRange(-0.09, 0.09),
      trunkLeanZ: rRange(-0.09, 0.09),
      rootFlareCount: Math.floor(rRange(7, 9)),
      lowBoughCount: 5,
      upperLeaderCount: 3,
      gnarliness: rRange(0.82, 1.04),
      foliageFullness: rRange(1.02, 1.16),
      mossAmount: rRange(0.45, 0.72),
      windBiasX: Math.cos(windAng) * windStr * 1.2,
      windBiasZ: Math.sin(windAng) * windStr * 1.2,
    };
  }
  return {
    seed, age,
    ageYears: Math.round(rRange(135, 210)),
    heightScale: rRange(0.96, 1.06),
    spreadScale: rRange(1.02, 1.14),
    trunkRadius: rRange(0.74, 0.90),
    crownBreakY: rRange(3.10, 3.75),
    trunkLeanX: rRange(-0.07, 0.07),
    trunkLeanZ: rRange(-0.07, 0.07),
    rootFlareCount: Math.floor(rRange(6, 8)),
    lowBoughCount: 5,
    upperLeaderCount: 3,
    gnarliness: rRange(0.64, 0.84),
    foliageFullness: rRange(1.00, 1.14),
    mossAmount: rRange(0.30, 0.52),
    windBiasX: Math.cos(windAng) * windStr,
    windBiasZ: Math.sin(windAng) * windStr,
  };
}

// 15 floats (60 bytes) per 3D ASCII point — 100% Pure 3D ASCII Point Cloud (Zero Polygons on Tree!):
//   loc0: aPos      (vec3) -> x, y, z                   (bytes  0..11)
//   loc1: aNormal   (vec3) -> nx, ny, nz                (bytes 12..23)
//   loc2: aColor    (vec3) -> r, g, b base color        (bytes 24..35)
//   loc3: aAttr     (vec4) -> x=kind, y=glyph, z=size, w=flex (bytes 36..51)
//   loc4: aLife     (vec2) -> x=phenoSeed, y=variant    (bytes 52..59)
export const OAK_ASCII_STRIDE = 15;

// 16 botanical ASCII glyphs matching trees/hyperTree.ts:
//   0:'@'  1:'#'  2:'W'  3:'M'  4:'%'  5:'&'  6:'H'  7:'|'
//   8:'*'  9:'+' 10:'~' 11:':' 12:'I' 13:'N' 14:'v' 15:'^'
export const PURE_ASCII_GLYPHS = '@#WM%&H|*+~:INv^';

interface ShootAnchor {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  flex: number;
}

export interface GeneratedPureAsciiOak {
  genome: OakGenome;
  data: Float32Array;
  pointCount: number;
  branchCount: number;
  crownCenterY: number;
  crownRadius: number;
  maxY: number;
}

export function generatePureAsciiEnglishOak(seed: number, age: OakAgeStage): GeneratedPureAsciiOak {
  const g = createOakGenome(seed, age);
  const rng = createRng(seed ^ 0x517cc1b7);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);

  const buf: number[] = [];
  const shoots: ShootAnchor[] = [];
  let branchCount = 0;
  let maxY = 2.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, gr: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variant: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, gr, b, kind, glyphId, size, flex, phenoSeed, variant);
    if (y > maxY) maxY = y;
  };

  interface SpineNode {
    x: number; y: number; z: number;
    r: number; flex: number; v: number; fluteAmt: number;
  }

  // --- Pack ultra-condensed SOLID 3D ASCII characters along a furrowed oak bark tube ---
  // Tighter longitudinal & circumferential packing ensures continuous gnarled limbs & zero see-through gaps even at macro zoom!
  const emitAsciiBarkSpine = (nodes: SpineNode[], order: number, fluteCount: number) => {
    if (nodes.length < 2) return;
    branchCount++;

    const stepL = order === 0 ? 0.068 : order === 1 ? 0.072 : order === 2 ? 0.078 : 0.082;
    const ptSize = order === 0 ? 0.215 : order === 1 ? 0.195 : order === 2 ? 0.165 : 0.135;
    const baseFlex = order === 0 ? 0.01 : order === 1 ? 0.14 : order === 2 ? 0.28 : 0.42;

    for (let s = 0; s < nodes.length - 1; s++) {
      const a = nodes[s];
      const b = nodes[s + 1];
      const segDx = b.x - a.x;
      const segDy = b.y - a.y;
      const segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDy, segDz);
      if (segLen < 0.02) continue;
      const [dx, dy, dz] = [segDx / segLen, segDy / segLen, segDz / segLen];
      const { u, v } = tangentFrame(dx, dy, dz);

      const subSteps = Math.max(1, Math.ceil(segLen / stepL));
      for (let k = 0; k < subSteps; k++) {
        const t = k / subSteps;
        const cx = a.x + segDx * t;
        const cy = a.y + segDy * t;
        const cz = a.z + segDz * t;
        const rad = mix(a.r, b.r, t);
        const flex = mix(a.flex, b.flex, t) + baseFlex;
        const vCoord = mix(a.v, b.v, t);
        const fluteAmt = mix(a.fluteAmt, b.fluteAmt, t);

        const circ = 2 * Math.PI * Math.max(rad, 0.03);
        const stepC = order === 0 ? 0.072 : order === 1 ? 0.078 : 0.088;
        const around = Math.max(order >= 3 ? 5 : 8, Math.min(54, Math.ceil(circ / stepC)));
        const stagger = ((s + k) & 1) * (Math.PI / around);

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + stagger + (rng() - 0.5) * 0.14;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);

          // Age-accurate Quercus robur bark:
          //   Sapling/Young -> smoother silvery-brown bark with shallow fissures
          //   Mature/Ancient -> deeply fissured vertical ridges, rugged plates & near-black crevices!
          const ageFissure = g.age === 'sapling' ? 0.28 : g.age === 'young' ? 0.55 : g.age === 'ancient' ? 1.15 : 0.95;
          const meander = Math.sin(vCoord * 0.85 + ang * 2.0) * 0.38;
          const ridgeA = 1.0 - Math.abs(Math.sin(ang * (order === 0 ? 7.5 : 5.5) + meander));
          const ridgeB = 1.0 - Math.abs(Math.sin(ang * (order === 0 ? 15.0 : 11.0) - vCoord * 0.9 + meander));
          const crossCrack = Math.sin(vCoord * 6.8 + ang * 3.2) > 0.84 ? (1.0 - 0.58 * ageFissure) : 1.0;
          const rawRelief = clamp((ridgeA * 0.66 + ridgeB * 0.34) * crossCrack, 0, 1);
          const relief = mix(0.62, rawRelief, clamp(ageFissure, 0.25, 1.0));

          let localR = rad * (1.0 + (relief - 0.5) * (order <= 1 ? 0.16 * ageFissure : 0.09));
          if (fluteCount > 0 && fluteAmt > 0.001) {
            const flute = Math.pow(Math.max(0, Math.cos(ang * fluteCount + (g.seed & 0xff) * 0.25)), 1.8);
            localR += flute * fluteAmt;
          }

          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const px = cx + nx * localR;
          const py = cy + ny * localR;
          const pz = cz + nz * localR;

          // Young silvery-brown -> Mature/Ancient rugged charcoal-brown fissures & ash-brown plates!
          const shade = mix(0.55, 0.14, clamp(ageFissure, 0, 1)) + mix(0.45, 0.86, clamp(ageFissure, 0, 1)) * Math.pow(relief, 1.2);
          const nVar = 0.90 + rng() * 0.20;
          const isYoung = g.age === 'sapling' || g.age === 'young';
          const br = (isYoung ? 0.265 : 0.220) * shade * nVar;
          const bg = (isYoung ? 0.242 : 0.192) * shade * nVar;
          const bb = (isYoung ? 0.218 : 0.160) * shade * nVar;

          // Choose crisp ASCII character matching bark fissure depth & limb angle
          let glyphId = 1; // '#'
          if (relief < 0.26) glyphId = 7;       // '|' deep vertical crack
          else if (relief < 0.48) glyphId = 1;  // '#'
          else if (relief < 0.72) glyphId = 3;  // 'M'
          else if (relief < 0.88) glyphId = 6;  // 'H'
          else glyphId = 0;                     // '@' sunlit ridge highlight

          if (order >= 2 && Math.abs(dy) < 0.45) {
            glyphId = relief < 0.5 ? 10 : 9;  // '~' / '+' on horizontal boughs
          }

          // Subtle damp velvet moss strictly at the lowest root-collar base (y < 0.85m)
          let mr = br, mg = bg, mb = bb;
          if (order === 0 && py < 0.85 && rng() < g.mossAmount * (1.0 - py / 0.85) * 0.55) {
            const mv = 0.78 + rng() * 0.34;
            mr = 0.08 * mv; mg = 0.22 * mv; mb = 0.05 * mv;
            glyphId = rng() < 0.5 ? 4 : 5; // '%' / '&'
          }
          pushPt(px, py, pz, nx, ny, nz, mr, mg, mb, 0, glyphId, ptSize, clamp(flex, 0, 1), rng(), rng());
        }
      }
    }
  };

  // --- 1. Flared Buttress Root ASCIIs Gripping Ground ---
  for (let r = 0; r < g.rootFlareCount; r++) {
    const baseAng = (r / g.rootFlareCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    const rootLen = g.trunkRadius * rRange(2.1, 3.1);
    const startY = g.trunkRadius * rRange(1.10, 1.65);
    const startR = g.trunkRadius * rRange(0.44, 0.58);
    const nodes: SpineNode[] = [];
    nodes.push({ x: 0, y: startY + 0.22, z: 0, r: startR * 0.92, flex: 0, v: 0, fluteAmt: 0 });

    let px = Math.cos(baseAng) * g.trunkRadius * 0.34;
    let pz = Math.sin(baseAng) * g.trunkRadius * 0.34;
    let ang = baseAng;
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      ang += rRange(-0.18, 0.18);
      px += Math.cos(ang) * (rootLen / steps);
      pz += Math.sin(ang) * (rootLen / steps);
      const py = startY * Math.pow(1.0 - t, 2.2) - 0.16 * t;
      nodes.push({ x: px, y: py, z: pz, r: Math.max(0.05, startR * (1.0 - t * 0.84)), flex: 0, v: t * 2.4, fluteAmt: 0 });
    }
    emitAsciiBarkSpine(nodes, 0, 0);
  }

  // --- 2. Sturdy Fluted Trunk ASCIIs ---
  const trunkNodes: SpineNode[] = [];
  const trunkSteps = 10;
  let tx = 0, ty = -0.18, tz = 0;
  let [tdx, tdy, tdz] = normalize3(g.trunkLeanX, 1.0, g.trunkLeanZ);
  const trunkStepLen = (g.crownBreakY + 0.35) / trunkSteps;

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const flare = 1.0 + 0.48 * Math.pow(1.0 - t, 2.4) + 0.14 * Math.pow(t, 3.8);
    const topCap = i === trunkSteps ? 0.54 : 1.0;
    trunkNodes.push({
      x: tx, y: ty, z: tz,
      r: g.trunkRadius * flare * mix(1.0, 0.86, t) * topCap,
      flex: t * 0.02,
      v: t * (g.crownBreakY * 0.95),
      fluteAmt: g.trunkRadius * 0.32 * Math.pow(1.0 - t, 1.5),
    });
    if (i < trunkSteps) {
      tdx += rRange(-0.035, 0.035) * g.gnarliness;
      tdz += rRange(-0.035, 0.035) * g.gnarliness;
      [tdx, tdy, tdz] = normalize3(tdx, Math.max(0.90, tdy), tdz);
      tx += tdx * trunkStepLen;
      ty += tdy * trunkStepLen;
      tz += tdz * trunkStepLen;
    }
  }
  emitAsciiBarkSpine(trunkNodes, 0, g.rootFlareCount);

  // --- 3. Sculptural Gnarled English Oak Skeleton (Few Thick Upward-Twisting Boughs + Sparse Twigs) ---
  const maxOrder = 3;

  const growLimb = (
    sx: number, sy: number, sz: number,
    dx: number, dy: number, dz: number,
    length: number, radius: number,
    order: number, flexStart: number,
    isDome: boolean, embedDist: number
  ) => {
    const segs = order === 1 ? 8 : order === 2 ? 5 : 4;
    const segLen = length / segs;
    const flexEnd = clamp(flexStart + (order === 1 ? 0.16 : order === 2 ? 0.26 : 0.34), 0, 1);

    const nodes: SpineNode[] = [];
    let cx = sx, cy = sy, cz = sz;
    let [cdx, cdy, cdz] = normalize3(dx, dy, dz);
    let vDist = 0;

    nodes.push({ x: cx - cdx * embedDist, y: cy - cdy * embedDist, z: cz - cdz * embedDist, r: radius * 1.16, flex: flexStart, v: -embedDist * 0.5, fluteAmt: 0 });
    nodes.push({ x: cx, y: cy, z: cz, r: radius, flex: flexStart, v: 0, fluteAmt: 0 });

    let zigSign = rng() < 0.5 ? -1 : 1;
    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      if (s % 2 === 0) zigSign = -zigSign;
      const [perpX, , perpZ] = normalize3(-cdz, 0, cdx);
      const zigAmt = (order === 1 ? 0.24 : order === 2 ? 0.28 : 0.32) * g.gnarliness * zigSign * rRange(0.55, 1.15);
      cdx += perpX * zigAmt + g.windBiasX * 0.04;
      cdz += perpZ * zigAmt + g.windBiasZ * 0.04;

      const yForce = order === 1
        ? (!isDome ? (t < 0.35 ? 0.02 : 0.16) : (t < 0.65 ? 0.12 : -0.06))
        : (order === 2 ? (!isDome ? 0.14 : 0.08) : 0.06);
      cdy += yForce + (rng() - 0.45) * 0.18 * g.gnarliness;
      [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, order === 1 ? 0.04 : -0.10, isDome ? 0.90 : 0.72), cdz);

      cx += cdx * segLen;
      cy = Math.max(g.crownBreakY * 0.85, cy + cdy * segLen);
      cz += cdz * segLen;
      vDist += segLen * 0.85;

      const rCur = Math.max(0.022, radius * Math.pow(1.0 - t * 0.52, 1.15));
      const fCur = mix(flexStart, flexEnd, t);
      nodes.push({ x: cx, y: cy, z: cz, r: rCur, flex: fCur, v: vDist, fluteAmt: 0 });

      if (order === 1 && (s === 4 || s === 6)) {
        const sideSign = s === 4 ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * sideSign, 0, cdx * sideSign);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.56 + latX * rRange(0.55, 0.82),
          cdy * 0.52 + rRange(0.24, 0.52),
          cdz * 0.56 + latZ * rRange(0.55, 0.82)
        );
        growLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.54, 0.70), Math.max(0.055, rCur * rRange(0.62, 0.76)), 2, fCur, isDome, rCur * 0.55);
      } else if (order === 2 && s === 3 && rng() < 0.68) {
        const sideSign = rng() < 0.5 ? 1 : -1;
        const [latX, , latZ] = normalize3(-cdz * sideSign, 0, cdx * sideSign);
        const [bdx, bdy, bdz] = normalize3(
          cdx * 0.62 + latX * rRange(0.45, 0.75),
          cdy * 0.55 + rRange(0.18, 0.45),
          cdz * 0.62 + latZ * rRange(0.45, 0.75)
        );
        growLimb(cx, cy, cz, bdx, bdy, bdz, length * rRange(0.48, 0.64), Math.max(0.022, rCur * rRange(0.56, 0.70)), 3, fCur, isDome, rCur * 0.45);
      }

      if ((order === maxOrder && s >= 1) || (order === maxOrder - 1 && s >= 3)) {
        shoots.push({ x: cx, y: cy, z: cz, dx: cdx, dy: cdy, dz: cdz, flex: fCur });
      }
    }

    emitAsciiBarkSpine(nodes, order, 0);

    if (order < maxOrder) {
      const forks = order === 1 ? 2 : (rng() < 0.65 ? 3 : 2);
      for (let f = 0; f < forks; f++) {
        const spreadAng = (f - (forks - 1) * 0.5) * rRange(0.75, 1.15) + rRange(-0.22, 0.22);
        const ca = Math.cos(spreadAng);
        const sa = Math.sin(spreadAng);
        const rotX = cdx * ca - cdz * sa;
        const rotZ = cdx * sa + cdz * ca;
        const upLift = order === 1 ? rRange(0.14, 0.42) : rRange(0.05, 0.34);
        const [fdx, fdy, fdz] = normalize3(rotX, clamp(cdy * 0.72 + upLift, 0.02, 0.84), rotZ);
        const childR = Math.max(0.020, radius * 0.52 * (0.95 / Math.sqrt(forks)) * rRange(0.90, 1.10));
        growLimb(cx, cy, cz, fdx, fdy, fdz, length * rRange(0.56, 0.72), childR, order + 1, flexEnd, isDome, radius * 0.40);
      }
    }
  };

  const crownTopR = g.trunkRadius * 0.88;
  const azBase = rRange(0, Math.PI * 2);
  const crownY = ty - 0.22;

  for (let i = 0; i < g.lowBoughCount; i++) {
    const az = azBase + (i / g.lowBoughCount) * Math.PI * 2 + rRange(-0.24, 0.24);
    // Alternating wide horizontal lower limbs (14°-28°) & mid-spreading shoulders (30°-44°) matching Quercus robur!
    const pitch = (i % 2 === 0) ? rRange(0.24, 0.48) : rRange(0.50, 0.76);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const bumpMult = (i % 2 === 0) ? rRange(1.04, 1.20) : rRange(0.86, 1.00);
    const len = rRange(5.0, 6.1) * g.spreadScale * bumpMult;
    const rad = crownTopR * rRange(0.56, 0.70);
    growLimb(tx + dx * crownTopR * 0.15, crownY - rRange(0.08, 0.38), tz + dz * crownTopR * 0.15, dx, dy, dz, len, rad, 1, 0.05, false, crownTopR * 0.55);
  }

  for (let i = 0; i < g.upperLeaderCount; i++) {
    const az = azBase + ((i + 0.5) / g.upperLeaderCount) * Math.PI * 2 + rRange(-0.34, 0.34);
    const pitch = rRange(1.00, 1.32);
    const dx = Math.cos(az) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.sin(az) * Math.cos(pitch);
    const bumpMult = i === 0 ? rRange(1.08, 1.22) : rRange(0.88, 1.04);
    const len = rRange(5.3, 6.4) * g.heightScale * bumpMult;
    const rad = crownTopR * rRange(0.54, 0.68);
    growLimb(tx + dx * crownTopR * 0.10, crownY + 0.10, tz + dz * crownTopR * 0.10, dx, dy, dz, len, rad, 1, 0.05, true, crownTopR * 0.50);
  }

  // --- 4. Crown Bounding Center for Volumetric Canopy Self-Shadowing ---
  let sumX = 0, sumY = 0, sumZ = 0;
  for (let i = 0; i < shoots.length; i++) {
    sumX += shoots[i].x; sumY += shoots[i].y; sumZ += shoots[i].z;
  }
  const sCount = Math.max(1, shoots.length);
  const crownCx = sumX / sCount;
  const crownCy = sumY / sCount;
  const crownCz = sumZ / sCount;
  let maxCrownDist = 1.0;
  for (let i = 0; i < shoots.length; i++) {
    const s = shoots[i];
    const d = Math.hypot(s.x - crownCx, (s.y - crownCy) * 1.05, s.z - crownCz);
    if (d > maxCrownDist) maxCrownDist = d;
  }

  // --- 5. Pack Ultra-Dense Quercus robur Lobed Leaf-Spray ASCII Clusters + Acorns + Catkins ---
  // Each shoot spawns 5-6 distinct multi-lobe oak-leaf rosette puffs (creating authentic cauliflower
  // English Oak cloud domes with deep forest shadow cavities, glaucous pale undersides & real sky gaps!)
  const targetLeaves = Math.round(
    (g.age === 'sapling' ? 74000 : g.age === 'young' ? 148000 : g.age === 'ancient' ? 225000 : 190000) *
    g.foliageFullness
  );
  const ptsPerShoot = Math.max(115, Math.min(390, Math.round(targetLeaves / sCount)));
  const denseGlyphs = [0, 1, 2, 3, 4, 5, 6]; // @ # W M % & H
  const tipGlyphs = [5, 8, 9, 10, 14, 15];    // & * + ~ v ^
  const goldenAng = 2.39996323;

  for (let i = 0; i < shoots.length; i++) {
    const sh = shoots[i];
    const frame = tangentFrame(sh.dx, sh.dy, sh.dz);
    const lobeRx = (g.age === 'sapling' ? 1.22 : 2.15) * rRange(0.80, 1.28);
    const lobeRy = lobeRx * 0.72;
    const lobeRz = lobeRx * 1.05;

    const lcx = sh.x + sh.dx * 0.40;
    const lcy = sh.y + sh.dy * 0.26 + lobeRy * 0.16;
    const lcz = sh.z + sh.dz * 0.40;
    if (lcy + lobeRy > maxY) maxY = lcy + lobeRy;

    // 5 sub-clusters (cauliflower billows) per shoot, each built out of mini radiating lobed oak-leaf sprays!
    const subClusters = 5;
    const spraysPerCluster = Math.max(4, Math.round(ptsPerShoot / (subClusters * 8)));

    for (let sc = 0; sc < subClusters; sc++) {
      const scAng = sc * goldenAng + rng() * 0.6;
      const scRad = lobeRx * (sc === 0 ? 0.18 : rRange(0.42, 0.88));
      const scElev = (rng() - 0.35) * lobeRy * 0.78;
      const ccx = lcx + (frame.u[0] * Math.cos(scAng) + frame.v[0] * Math.sin(scAng)) * scRad;
      const ccy = lcy + (frame.u[1] * Math.cos(scAng) + frame.v[1] * Math.sin(scAng)) * scRad * 0.65 + scElev;
      const ccz = lcz + (frame.u[2] * Math.cos(scAng) + frame.v[2] * Math.sin(scAng)) * scRad;

      for (let sp = 0; sp < spraysPerCluster; sp++) {
        // Spray center inside this cauliflower sub-pillow
        const sTheta = rng() * Math.PI * 2;
        const sCos = 2 * rng() - 1;
        const sSin = Math.sqrt(Math.max(0, 1 - sCos * sCos));
        const sDist = (g.age === 'sapling' ? 0.36 : 0.62) * Math.pow(rng(), 0.52);

        const spx = ccx + sSin * Math.cos(sTheta) * sDist * 1.18;
        const spy = ccy + sCos * sDist * 0.78;
        const spz = ccz + sSin * Math.sin(sTheta) * sDist * 1.18;

        // Outward leaf-blade axis (radiating away from cluster center toward sunlight!)
        const [ldx, ldy, ldz] = normalize3(
          spx - ccx + (rng() - 0.5) * 0.35,
          spy - ccy + 0.25 + (rng() - 0.5) * 0.25,
          spz - ccz + (rng() - 0.5) * 0.35
        );
        const lFrame = tangentFrame(ldx, ldy, ldz);
        const leafLen = (g.age === 'sapling' ? 0.26 : 0.38) * rRange(0.75, 1.28);

        // Crown & cluster volumetric self-shadowing
        const crownNorm = clamp(
          Math.hypot(spx - crownCx, (spy - crownCy) * 1.12, spz - crownCz) / (maxCrownDist + lobeRx * 0.55),
          0, 1
        );
        const heightShade = clamp((spy - g.crownBreakY) / (maxY - g.crownBreakY + 0.5), 0, 1);
        const outerBias = clamp(sDist / (g.age === 'sapling' ? 0.36 : 0.62), 0, 1);
        const lightMix = clamp(0.10 + 0.44 * crownNorm + 0.24 * outerBias + 0.24 * heightShade, 0.08, 1.0);

        const [nx, ny, nz] = normalize3(
          (spx - ccx) * 0.55 + (spx - crownCx) / maxCrownDist * 0.45,
          (spy - ccy) * 0.50 + (spy - crownCy) / maxCrownDist * 0.50 + 0.20,
          (spz - ccz) * 0.55 + (spz - crownCz) / maxCrownDist * 0.45
        );

        // 8 tightly-packed ASCII glyphs sculpted into an obovate lobed Quercus robur leaf silhouette!
        const isGlaucousUnder = ny < -0.22;
        const hueVar = rng();
        const phenoSeed = clamp(lightMix * 0.52 + rng() * 0.48, 0, 1);
        const variant = rng();

        for (let m = 0; m < 8; m++) {
          // t along oak leaf from narrow petiole (0.0) -> widest upper lobes (0.72) -> rounded apex (1.0)
          const tLeaf = (m + 0.5) / 8.0;
          const obovateW = Math.sin(Math.pow(tLeaf, 0.72) * Math.PI) * (0.45 + 0.55 * tLeaf);
          const sideSign = (m % 2 === 0 ? 1 : -1) * (m === 7 ? 0.0 : 1.0);
          const latDist = sideSign * obovateW * leafLen * 0.42;
          const archLift = Math.sin(tLeaf * Math.PI) * leafLen * 0.14;

          const px = spx + ldx * (tLeaf * leafLen) + lFrame.u[0] * latDist + lFrame.v[0] * archLift;
          const py = spy + ldy * (tLeaf * leafLen) + lFrame.u[1] * latDist + lFrame.v[1] * archLift;
          const pz = spz + ldz * (tLeaf * leafLen) + lFrame.u[2] * latDist + lFrame.v[2] * archLift;

          // Rich authentic English Oak 3-tone color palette (NO washed-out pastel mint!):
          //   - Deep dark forest-emerald shadows inside the crown
          //   - Classic rich dark-to-mid Quercus robur green body
          //   - Warm sunlit olive-emerald crown tips
          //   - Subtle pale blue-green glaucous underside when viewed from under the crown!
          let baseR: number, baseG: number, baseB: number;
          const tipBoost = lightMix * (0.86 + 0.24 * tLeaf);
          if (isGlaucousUnder) {
            baseR = mix(0.055, 0.16, tipBoost) * (0.90 + hueVar * 0.20);
            baseG = mix(0.145, 0.32, tipBoost) * (0.90 + hueVar * 0.20);
            baseB = mix(0.095, 0.21, tipBoost) * (0.90 + hueVar * 0.20);
          } else {
            baseR = mix(0.022, 0.22, tipBoost * tipBoost * 0.45 + tipBoost * 0.55) * (0.86 + hueVar * 0.28);
            baseG = mix(0.088, 0.42, tipBoost) * (0.88 + hueVar * 0.24);
            baseB = mix(0.018, 0.072, tipBoost) * (0.84 + hueVar * 0.28);
          }

          const isOuterTip = (m >= 6) && outerBias > 0.72;
          const glyphId = isOuterTip
            ? tipGlyphs[Math.floor(rng() * tipGlyphs.length)]
            : denseGlyphs[Math.floor(rng() * denseGlyphs.length)];

          const ptSize = (g.age === 'sapling' ? 0.165 : 0.215) * rRange(0.86, 1.22);
          const flex = clamp(sh.flex * (0.80 + 0.30 * outerBias), 0.25, 1.0);
          pushPt(px, py, pz, nx, ny, nz, baseR, baseG, baseB, 1, glyphId, ptSize, flex, phenoSeed, variant);
        }
      }
    }

    // A. CLUSTERED TERMINAL OAK BUDS (kind = 4 — iconic Quercus robur ovoid chestnut-brown bud clusters at twig tips!)
    const budFlex = clamp(sh.flex + 0.05, 0.15, 1.0);
    for (let b = 0; b < 3; b++) {
      const ba = b * 2.094 + rng() * 0.4;
      const bx = sh.x + sh.dx * 0.08 + (frame.u[0] * Math.cos(ba) + frame.v[0] * Math.sin(ba)) * 0.055;
      const by = sh.y + sh.dy * 0.08 + (frame.u[1] * Math.cos(ba) + frame.v[1] * Math.sin(ba)) * 0.055;
      const bz = sh.z + sh.dz * 0.08 + (frame.u[2] * Math.cos(ba) + frame.v[2] * Math.sin(ba)) * 0.055;
      pushPt(bx, by, bz, sh.dx, sh.dy, sh.dz, 0.36, 0.22, 0.13, 4, b === 0 ? 0 : 1, 0.105, budFlex, rng(), rng());
    }

    // B. PAIRED PEDUNCULATE ACORNS ON A LONG CURVED SLENDER STALK (kind = 2 — exact bottom-right of 8705.jpg!)
    if (rng() < 0.36) {
      const ax = lcx + rRange(-0.45, 0.45);
      const ay = lcy - lobeRy * rRange(0.38, 0.78);
      const az = lcz + rRange(-0.45, 0.45);
      const pSeed = rng();
      const aFlex = clamp(sh.flex + 0.15, 0.25, 1.0);
      const pairAng = rng() * Math.PI * 2;
      const pxOff = Math.cos(pairAng) * 0.095;
      const pzOff = Math.sin(pairAng) * 0.095;
      // 3-point long slender peduncle stalk (variant = 0.05 -> stalk color)
      pushPt(ax, ay + 0.24, az, 0, 1, 0, 0.32, 0.34, 0.14, 2, 7, 0.085, aFlex, pSeed, 0.05);
      pushPt(ax + pxOff * 0.18, ay + 0.14, az + pzOff * 0.18, 0, 1, 0, 0.32, 0.34, 0.14, 2, 7, 0.085, aFlex, pSeed, 0.05);
      pushPt(ax + pxOff * 0.30, ay + 0.06, az + pzOff * 0.30, 0, 1, 0, 0.32, 0.34, 0.14, 2, 11, 0.085, aFlex, pSeed, 0.05);
      // Paired hanging acorns (cupule variant = 0.45, smooth oval nut variant = 0.85)
      for (const side of [-1, 1]) {
        const nxA = ax + pxOff * side;
        const nzA = az + pzOff * side;
        const nyA = ay - (side === 1 ? 0.02 : 0.05);
        // Scaly grey-brown cupule cap
        pushPt(nxA, nyA + 0.04, nzA, 0, 1, 0, 0.34, 0.30, 0.22, 2, 15, 0.135, aFlex, pSeed, 0.45);
        // Smooth oval nut (ripens green -> glossy warm chestnut-brown in shader!)
        pushPt(nxA, nyA - 0.05, nzA, 0, -1, 0, 0.32, 0.44, 0.12, 2, 0, 0.145, aFlex, pSeed, 0.85);
      }
    }

    // C. DROOPING MULTI-BEAD SPRING MALE CATKIN TASSELS (kind = 3 — exact bottom-center of 8705.jpg!)
    if (rng() < 0.40) {
      const cFlex = clamp(sh.flex + 0.22, 0.32, 1.0);
      const pSeed = rng();
      for (let tIdx = 0; tIdx < 3; tIdx++) {
        const txA = lcx + rRange(-0.42, 0.42);
        const tyA = lcy - lobeRy * rRange(0.25, 0.65);
        const tzA = lcz + rRange(-0.42, 0.42);
        // 5-bead drooping yellow-green flower string
        for (let bead = 0; bead < 5; bead++) {
          const dropY = bead * 0.085;
          const curveX = Math.sin(bead * 0.65 + tIdx) * 0.028;
          const glyph = (bead % 2 === 0) ? 8 : 11; // '*' and ':' beaded tassel look!
          pushPt(txA + curveX, tyA - dropY, tzA, 0, -1, 0, 0.62, 0.66, 0.20, 3, glyph, 0.105, cFlex, pSeed, bead / 4.0);
        }
      }
    }
  }

  return {
    genome: g,
    data: new Float32Array(buf),
    pointCount: buf.length / OAK_ASCII_STRIDE,
    branchCount,
    crownCenterY: crownCy,
    crownRadius: maxCrownDist,
    maxY,
  };
}

// ==============================================================================
// 100% Pure 3D ASCII WebGL2 Shaders (matching trees/hyperTree.ts + Sky/Ground ASCII)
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
    sky = mix(uHorizonCol * 0.75, vec3(0.05, 0.09, 0.05), clamp(-rd.y * 4.0, 0.0, 1.0));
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
uniform float uCrownRadius;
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
  if (r > 38.0) discard;

  float n1 = noise2(vWorldPos.xz * 0.28);
  float n2 = noise2(vWorldPos.xz * 1.9);
  float fibers = noise2(vWorldPos.xz * 16.0);

  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.84, 0.96, uSeason));
  float win = clamp(smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.10, uSeason)), 0.0, 1.0);

  vec3 emeraldTurf = mix(vec3(0.045, 0.26, 0.068), vec3(0.18, 0.42, 0.10), n1 * 0.6 + fibers * 0.4);
  vec3 autumnTurf  = mix(vec3(0.16, 0.22, 0.07), vec3(0.36, 0.26, 0.09), n2 * 0.6 + fibers * 0.4);
  vec3 winterTurf  = mix(vec3(0.14, 0.16, 0.10), vec3(0.24, 0.23, 0.16), n1);

  vec3 col = mix(emeraldTurf, autumnTurf, aut * 0.74);
  col = mix(col, winterTurf, win * 0.72);

  float rootMulch = 1.0 - smoothstep(0.95, 3.0, r);
  col = mix(col, vec3(0.10, 0.075, 0.045) * (0.75 + 0.5 * fibers), rootMulch * 0.68);

  col = mix(col, vec3(0.82, 0.88, 0.95), uSnow * smoothstep(0.25, 0.85, n1 * 0.5 + 0.45) * 0.86);
  col *= mix(1.0, 0.76, uWet * 0.5);

  vec3 L = normalize(uSunDir);
  vec2 shCenter = -L.xz / max(L.y, 0.30) * (uCrownRadius * 0.42);
  vec2 shRel = vWorldPos.xz - shCenter;
  float shDist = length(shRel);
  float outlineWarp = (noise2(shRel * 0.26 + vec2(4.2, -1.9)) * 0.65 + noise2(shRel * 0.68 - vec2(2.1, 5.4)) * 0.35 - 0.5) * uCrownRadius * 0.40;
  float shadowFootprint = 1.0 - smoothstep(uCrownRadius * 0.32, uCrownRadius * 1.28 + outlineWarp, shDist);
  vec2 rotRel = vec2(shRel.x * 0.8 - shRel.y * 0.6, shRel.x * 0.6 + shRel.y * 0.8);
  float fleckNoise = noise2(shRel * 1.15 + vec2(7.1, 3.3)) * 0.55 + noise2(rotRel * 2.85 - vec2(3.4, 8.2)) * 0.45;
  float sunFlecks = smoothstep(0.56, 0.82, fleckNoise);
  float canopyDensity = mix(1.0, 0.26, win);
  float dappleShadow = 1.0 - shadowFootprint * (1.0 - sunFlecks * 0.44) * 0.70 * canopyDensity;
  float contactAo = 1.0 - (1.0 - smoothstep(0.6, uCrownRadius * 0.80, r)) * 0.44;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.96 * dappleShadow);
  float edgeFade = smoothstep(22.0, 37.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- Pure 3D ASCII Point-Cloud Tree Shader (matching hyperTree.ts + Annual Phenology & Gravity Fall!) ---
const PURE_OAK_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aAttr; // x=kind(0=bark,1=leaf,2=acorn,3=catkin), y=glyphId, z=size, w=flex
layout(location = 4) in vec2 aLife; // x=phenoSeed, y=variant

uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uProjScale;
uniform float uTime;
uniform float uSeason;   // 0..1 annual cycle
uniform float uWind;     // 0..1 wind intensity
uniform float uWet;      // 0..1 rain wetness
uniform float uSnow;     // 0..1 snow accumulation
uniform float uBareMode; // 1.0 hides leaves/acorns/catkins to inspect pure skeleton
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;

out vec3 vColor;
out float vGlyphId;
out float vPointSize;
out float vDiscard;
out float vKind;

void main() {
  float kind = aAttr.x;
  float glyphId = aAttr.y;
  float baseSize = aAttr.z;
  float flex = aAttr.w;
  float pSeed = aLife.x;
  float variant = aLife.y;

  vDiscard = 0.0;
  float sizeScale = 1.0;
  vec3 albedo = aColor;
  vec3 pos = aPos;

  // --- 1. LIVING PHENOLOGY FOR LEAVES, ACORNS & SPRING CATKINS ---
  if (kind > 0.5) {
    if (uBareMode > 0.5) {
      vDiscard = 1.0;
    }

    if (kind > 3.5) {
      // Clustered Ovoid Terminal Buds (visible on bare twigs in Winter & swelling in early Spring, then hidden by open leaves!)
      float winterVis = smoothstep(0.68, 0.80, uSeason) + (1.0 - smoothstep(0.10, 0.22, uSeason));
      sizeScale = clamp(winterVis, 0.0, 1.0) * (1.0 + 0.28 * (1.0 - smoothstep(0.04, 0.16, uSeason)));
      if (sizeScale < 0.08) vDiscard = 1.0;
      albedo = vec3(0.36, 0.22, 0.13);
    } else if (kind > 2.5) {
      // Drooping Multi-Bead Spring Male Catkins: grow in early Spring (0.03..0.12), sway, drop under gravity after 0.18
      float bud = smoothstep(0.02 + pSeed * 0.04, 0.11 + pSeed * 0.05, uSeason);
      float dropT = max(0.0, uSeason - (0.18 + pSeed * 0.05));
      float fade = 1.0 - smoothstep(0.25, 0.31, uSeason);
      sizeScale = bud * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y -= dropT * 26.0;
      albedo = mix(vec3(0.56, 0.62, 0.18), vec3(0.76, 0.74, 0.26), variant);
    } else if (kind > 1.5) {
      // Paired Pedunculate Acorns: stalk (variant<0.25), scaly grey-brown cupule (<0.65), nut (green -> warm chestnut-brown!)
      float bud = smoothstep(0.22 + pSeed * 0.08, 0.42 + pSeed * 0.08, uSeason);
      float ripe = smoothstep(0.50 + pSeed * 0.06, 0.64 + pSeed * 0.06, uSeason);
      float fallElapsed = max(0.0, uSeason - (0.63 + pSeed * 0.12));
      float fallDist = 0.5 * 920.0 * fallElapsed * fallElapsed + fallElapsed * 170.0;
      float actualDrop = min(fallDist, max(0.0, pos.y - 0.06));
      float fade = 1.0 - smoothstep(0.90, 0.98, uSeason);
      sizeScale = bud * fade;
      if (sizeScale < 0.05) vDiscard = 1.0;
      pos.y -= actualDrop;
      if (variant < 0.25) {
        albedo = mix(vec3(0.34, 0.38, 0.16), vec3(0.32, 0.26, 0.15), ripe);
      } else if (variant < 0.65) {
        albedo = vec3(0.36, 0.31, 0.23);
      } else {
        albedo = mix(vec3(0.30, 0.45, 0.12), vec3(0.46, 0.24, 0.09), ripe);
      }
    } else {
      // English Oak Leaves: gradual Spring budburst growth + patchy Autumn color + real gravity fall onto ground!
      float budStart = 0.03 + pSeed * 0.09;
      float grow = smoothstep(budStart, budStart + 0.16, uSeason);

      float marcescent = step(0.96, pSeed);
      float detachTime = 0.60 + (1.0 - pSeed) * 0.17;
      float fallElapsed = max(0.0, uSeason - detachTime) * (1.0 - marcescent);
      float fallDist = 0.5 * 520.0 * fallElapsed * fallElapsed + fallElapsed * 140.0;
      float targetGroundY = 0.05 + variant * 0.06;
      float dropAvail = max(0.0, pos.y - targetGroundY);
      float actualDrop = min(fallDist, dropAvail);
      float airFrac = clamp(actualDrop / max(dropAvail, 0.1), 0.0, 1.0);
      float isFalling = step(0.001, fallElapsed) * (1.0 - step(0.995, airFrac));
      float onGround = step(0.995, airFrac) * step(0.001, fallElapsed);
      float decompose = 1.0 - smoothstep(0.90, 0.99, uSeason) * onGround;

      sizeScale = grow * decompose;
      if (sizeScale < 0.04) vDiscard = 1.0;

      if (onGround > 0.5) {
        vec3 drift = vec3(
          sin(pSeed * 24.0) * 1.6 + (0.6 + uWind * 2.8) * dropAvail * 0.32,
          0.0,
          cos(pSeed * 19.0) * 1.6 + uWind * 1.1 * dropAvail * 0.22
        );
        pos = vec3(pos.x + drift.x, targetGroundY, pos.z + drift.z);
      } else {
        pos.y -= actualDrop;
        if (isFalling > 0.5) {
          float spiral = fallElapsed * 38.0 + pSeed * 24.0;
          pos.x += sin(spiral) * 0.65 * sin(airFrac * 3.14159) + (0.6 + uWind * 2.8) * actualDrop * 0.32;
          pos.z += cos(spiral) * 0.65 * sin(airFrac * 3.14159) + uWind * 1.1 * actualDrop * 0.22;
        }
      }

      // Spring tender lime-emerald flush -> Summer emerald -> Patchy Autumn gold/russet/brown
      float springTint = 1.0 - smoothstep(0.10, 0.28, uSeason);
      albedo = mix(albedo, vec3(0.28, 0.54, 0.10) * (0.78 + 0.36 * pSeed), springTint * 0.72);

      float clumpPatch = fract(sin(floor(pos.x * 0.45) * 127.1 + floor(pos.z * 0.45) * 311.7 + floor(pos.y * 0.45) * 74.7) * 43758.5453);
      float autStart = 0.45 + clumpPatch * 0.16 + (1.0 - pSeed) * 0.08;
      float autProg = smoothstep(autStart, autStart + 0.16, uSeason);
      vec3 oliveCol = vec3(0.24, 0.32, 0.08);
      vec3 goldCol = vec3(0.72, 0.48, 0.10);
      vec3 russetCol = vec3(0.50, 0.23, 0.07);
      vec3 dryCol = mix(vec3(0.36, 0.21, 0.09), vec3(0.54, 0.33, 0.12), variant);
      vec3 autCol = mix(oliveCol, goldCol, smoothstep(0.06, 0.48, autProg));
      autCol = mix(autCol, russetCol, smoothstep(0.44, 0.86, autProg + (1.0 - clumpPatch) * 0.24));
      autCol = mix(autCol, dryCol, clamp(smoothstep(0.72, 0.88, uSeason) + onGround * 0.55, 0.0, 1.0));
      albedo = mix(albedo, autCol * (0.75 + 0.45 * pSeed), clamp(autProg + onGround * 0.90, 0.0, 1.0) * 0.94);
    }
  }

  // --- 2. HIERARCHICAL WIND SWAY + RAIN WETNESS + SNOW ACCUMULATION ---
  if (flex > 0.001) {
    float phase = pos.x * 0.45 + pos.z * 0.38 + pos.y * 0.22;
    float gust = sin(uTime * (1.35 + uWind * 1.8) + phase) * 0.65
               + sin(uTime * (2.75 + uWind * 2.4) + phase * 1.9) * 0.35;
    float sway = gust * (0.04 + uWind * 0.34) * flex;
    pos.x += sway;
    pos.z += sway * 0.55;
    pos.y -= abs(sway) * 0.14;
  }

  albedo *= mix(1.0, 0.72, uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.32, 0.78, N.y);
  albedo = mix(albedo, vec3(0.90, 0.95, 1.00), snowCoat * 0.88);

  // --- 3. DIRECTIONAL LIGHTING + BACKLIT LEAF TRANSLUCENCY ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.30) / 1.30, 0.0, 1.0);
  float sss = (kind > 0.5 && kind < 2.5) ? pow(clamp(dot(-L, V), 0.0, 1.0), 3.0) * (0.22 + 0.35 * flex) * max(L.y + 0.2, 0.0) : 0.0;

  vec3 hemi = mix(vec3(0.05, 0.08, 0.04), uSkyCol, N.y * 0.5 + 0.5) * 0.50;
  vec3 direct = uSunCol * (ndl * 0.94 + wrapNdl * 0.22);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.45, 0.62, 0.14) * sss * uSunCol;

  lit = lit / (lit + vec3(0.76));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.45);
  // Allow solid bark ASCIIs to scale up cleanly when zoomed in macro-close so they NEVER separate into see-through gaps!
  float maxPx = (kind < 0.5) ? 68.0 : 38.0;
  float ptSize = clamp((baseSize * sizeScale * uProjScale) / dist, 2.2, maxPx);
  gl_PointSize = ptSize;
  vPointSize = ptSize;

  if (vDiscard > 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vPointSize = 0.0;
  }
}
`;

// 100% Pure 3D ASCII Fragment Shader — Solid Non-Transparent Bark ASCIIs + Crisp Cutout Foliage ASCIIs!
// - Solid wood (trunk, roots, boughs, twigs) & acorns render opaque dark-fissure cell backing + crisp bright ASCII strokes
//   so zooming right into BARK CLOSE NEVER lets the sky or grass bleed through the solid trunk!
// - Leaves keep crisp ASCII cutouts so genuine gaps between boughs & outer leaves still reveal the sky naturally!
const PURE_OAK_FS = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

in vec3 vColor;
in float vGlyphId;
in float vPointSize;
in float vDiscard;
in float vKind;

out vec4 outColor;

void main() {
  if (vDiscard > 0.5 || vPointSize < 1.0) discard;

  if (vPointSize >= 2.6) {
    float g = clamp(floor(vGlyphId + 0.5), 0.0, uGlyphCount - 1.0);
    float u = (g + clamp(gl_PointCoord.x, 0.02, 0.98)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.02, 0.98);
    float ink = texture(uAtlas, vec2(u, v)).r;

    if (vKind < 0.5 || (vKind > 1.5 && vKind < 2.5) || vKind > 3.5) {
      // SOLID BARK & ACORNS: 100% opaque condensed ASCII cell (zero see-through holes at any zoom!)
      // Subtle rounded corners keep the organic silhouette soft while keeping the trunk completely solid.
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.42) discard;
      vec3 creviceBg = vColor * 0.36;
      vec3 ridgeFg   = min(vColor * 1.24 + vec3(0.018), vec3(1.0));
      vec3 col = mix(creviceBg, ridgeFg, smoothstep(0.28, 0.72, ink));
      outColor = vec4(col, 1.0);
    } else {
      // LEAVES & CATKINS: Crisp ASCII glyph cutouts — genuine sky gaps stay visible!
      if (ink < 0.36) discard;
      vec3 col = mix(vColor * 0.86, min(vColor * 1.16 + vec3(0.016), vec3(1.0)), smoothstep(0.36, 0.76, ink));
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
uniform float uMode; // 0=none, 2=rain, 3=snow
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
    p.y = mix(22.0, 0.0, t);
    p.x += t * (1.8 + uWind * 4.5);
    vColor = vec3(0.70, 0.80, 0.92);
    vGlyphId = 7.0; // '|'
    gl_PointSize = clamp((0.14 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 9.0);
  } else {
    float t = fract(ph + uTime * 0.14);
    p.y = mix(20.0, 0.0, t);
    p.x += sin(uTime * 1.2 + ph * 18.0) * 1.4 + t * uWind * 3.0;
    p.z += cos(uTime * 1.0 + ph * 14.0) * 1.2;
    vColor = vec3(0.92, 0.96, 1.00);
    vGlyphId = 8.0; // '*'
    gl_PointSize = clamp((0.13 * uProjScale) / max((uViewProj * vec4(p, 1.0)).w, 1.0), 2.5, 8.0);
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

// Crisp 16-glyph Pure-ASCII atlas (matching hyperTree.ts glyphs)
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

export class EnglishOakLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: OakLabState) => void;

  private skyProg: WebGLProgram;
  private groundProg: WebGLProgram;
  private oakProg: WebGLProgram;
  private partProg: WebGLProgram;
  private atlas: WebGLTexture;

  private skyVao: WebGLVertexArrayObject;
  private groundVao: WebGLVertexArrayObject;
  private groundVbo: WebGLBuffer;
  private oakVao: WebGLVertexArrayObject;
  private oakVbo: WebGLBuffer;
  private partVao: WebGLVertexArrayObject;
  private partVbo: WebGLBuffer;
  private partCount = 900;

  private oak: GeneratedPureAsciiOak;

  private orbitYaw = 0.42;
  private orbitPitch = 0.10;
  private orbitDist = 24.0;
  private orbitTarget: [number, number, number] = [0, 6.2, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: OakLabState = {
    seed: 202612,
    age: 'mature',
    seasonPhase: 0.38,
    autoCycle: false,
    weather: 'breeze',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    bareSkeleton: false,
    pointCount: 0,
    branchCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: OakLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for English Oak Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.oakProg = compileProgram(gl, PURE_OAK_VS, PURE_OAK_FS);
    this.partProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.atlas = buildPureAsciiAtlas(gl);

    const mkVao = () => { const v = gl.createVertexArray(); if (!v) throw new Error('VAO'); return v; };
    const mkBuf = () => { const b = gl.createBuffer(); if (!b) throw new Error('BUF'); return b; };

    this.skyVao = mkVao();
    this.groundVao = mkVao();
    this.groundVbo = mkBuf();
    this.oakVao = mkVao();
    this.oakVbo = mkBuf();
    this.partVao = mkVao();
    this.partVbo = mkBuf();

    this.initGroundMesh();
    this.initParticles();
    this.oak = generatePureAsciiEnglishOak(this.state.seed, this.state.age);
    this.uploadOakCloud();
    this.setCamPreset('hero');
    this.bindControls();
  }

  private initGroundMesh(): void {
    const gl = this.gl;
    const s = 40.0;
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
      const rad = Math.sqrt(rng()) * 16.0;
      data[i * 4 + 0] = Math.cos(ang) * rad;
      data[i * 4 + 1] = rng() * 14.0;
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

  private uploadOakCloud(): void {
    const gl = this.gl;
    const strideBytes = OAK_ASCII_STRIDE * 4;
    gl.bindVertexArray(this.oakVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.oakVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.oak.data, gl.STATIC_DRAW);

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

    this.state.pointCount = this.oak.pointCount;
    this.state.branchCount = this.oak.branchCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newAge?: OakAgeStage): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newAge) this.state.age = newAge;
    this.oak = generatePureAsciiEnglishOak(this.state.seed, this.state.age);
    this.uploadOakCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.age);
  }

  public setAge(age: OakAgeStage): void {
    this.regenerate(this.state.seed, age);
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

  public setWeather(w: OakWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: OakTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: OakAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleBareSkeleton(): void {
    this.state.bareSkeleton = !this.state.bareSkeleton;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: OakCamPreset): void {
    this.state.camPreset = preset;
    const h = this.oak.maxY;
    const r = this.oak.crownRadius;
    if (preset === 'hero') {
      this.orbitTarget = [0, h * 0.45, 0];
      this.orbitYaw = 0.42;
      this.orbitPitch = 0.08;
      this.orbitDist = Math.max(13.0, Math.max(h * 1.48, r * 2.45));
    } else if (preset === 'under') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY + 2.2, 0];
      this.orbitYaw = 0.85;
      this.orbitPitch = -0.34;
      this.orbitDist = Math.max(5.8, r * 0.88);
    } else if (preset === 'bark') {
      this.orbitTarget = [0, this.oak.genome.crownBreakY * 0.56, 0];
      this.orbitYaw = 0.25;
      this.orbitPitch = 0.04;
      this.orbitDist = Math.max(3.6, this.oak.genome.trunkRadius * 5.8);
    } else {
      this.orbitTarget = [0, h * 0.50, 0];
      this.orbitYaw = 0.35;
      this.orbitPitch = 1.30;
      this.orbitDist = Math.max(14.0, r * 2.55);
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 2.4, 56.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.52, 1.42);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 2.4, 56.0);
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
    let sunDir: [number, number, number] = [0.58, 0.72, 0.38];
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
      Math.max(0.55, this.orbitTarget[1] + sp * this.orbitDist),
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (48 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const proj = perspectiveMat4(fovRad, aspect, 0.15, 220.0);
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

    // 2. Ground Meadow Disc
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
    gl.uniform1f(gl.getUniformLocation(this.groundProg, 'uCrownRadius'), this.oak.crownRadius);
    gl.bindVertexArray(this.groundVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 3. 100% Pure 3D ASCII English Oak Point Cloud (Zero Polygons on Tree!)
    gl.disable(gl.BLEND);
    gl.useProgram(this.oakProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.oakProg, 'uViewProj'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uCamPos'), eye);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uWind'), wind);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uWet'), wet);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uSnow'), snow);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uBareMode'), this.state.bareSkeleton ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSunDir'), light.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSunCol'), light.sunCol);
    gl.uniform3fv(gl.getUniformLocation(this.oakProg, 'uSkyCol'), light.skyCol);
    gl.uniform1i(gl.getUniformLocation(this.oakProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.oakProg, 'uGlyphCount'), PURE_ASCII_GLYPHS.length);
    gl.bindVertexArray(this.oakVao);
    gl.drawArrays(gl.POINTS, 0, this.oak.pointCount);

    // 4. Pure-ASCII Atmospheric Rain / Snow Particles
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
