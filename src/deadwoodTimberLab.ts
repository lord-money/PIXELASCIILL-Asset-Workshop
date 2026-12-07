// PIXELASCIILL Asset Workshop — Living Ecosystem Suite: Deadwood & Timber (v2 Ultra-Hyper-Realistic)
// 100% Pure 3D ASCII Botanical & Environmental Prop Engine (strictly following PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on deadwood/roots/boulders/soil/moss/ferns/fungi:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas ('@#WM%&H|*+~:INv^'),
//     zero Cartesian grid alignment (100% jittered organic surface & multi-octave 3D fBm sculpting),
//     plush continuous multi-layered velvet sheet moss blankets, dense botanical sword ferns,
//     hierarchical multi-order gnarled roots, and true fibrous splintered heartwood.
//   - 12 Radically Distinct Ecological & Morphological Variants (3 Archetypes x 4 Structural Styles):
//       * FALLEN NURSE LOGS:
//           Style 1: Hollow Shell Log (deep 3D heart-rot cavern, concentric sapwood/heartwood rim, bracket fungi)
//           Style 2: Stilt-Root Nurse Log (peeling golden-ochre log straddled by real miniature conifer sapling & gripping stilt-roots)
//           Style 3: Shattered Windthrow Log (split longitudinal cleft/under-arch & jagged fibrous splintered break)
//           Style 4: Moss-Buried Humus Log (ancient Decay Class IV-V sunken two-part mossy quilt mound & fern crest)
//       * HOLLOW STUMPS:
//           Style 1: Cathedral Arched Stump (towering old-growth fluted buttress portals & dark hollow heart-rot interior)
//           Style 2: Lightning-Shattered Spire Stump (asymmetric ripped-open amber-orange heartwood spires & fallen slabs)
//           Style 3: Crater Bowl Moss Stump (broad squat ancient stump with sunken mossy humus basin & sprouting shoots)
//           Style 4: Walk-Through Root Arch Stump (sculptural fused root-tunnel arch left after nurse log decayed away)
//       * EXPOSED CUT-BANK ROOTS:
//           Style 1: Undercut Stream-Bend Curtain (solid organic 3D eroded bluff, dark C-cavern, hierarchical draping root curtains)
//           Style 2: Uprooted Windthrow Root Plate (dramatic vertical upturned root-wad wall packed with soil clods & boulders)
//           Style 3: Boulder-Gripping Bank Roots (mossy granite river boulders strangled by thick muscular conforming roots)
//           Style 4: Twin-Cleft Ravine Root Bridge (two mossy eroded ravine banks flanking a dark V-gully bridged by aerial roots)

export type DeadwoodAssetView = 'all' | 'log' | 'stump' | 'roots';
export type DeadwoodVariantIdx = 0 | 1 | 2 | 3;
export type DeadwoodWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type DeadwoodTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type DeadwoodCamPreset = 'hero' | 'hollow' | 'moss' | 'top';
export type DeadwoodAsciiMode = 'ultra' | 'pixel' | 'cinema';

export const VARIANT_LABELS: Record<DeadwoodAssetView, [string, string, string, string]> = {
  all:   ['Set I · Classic', 'Set II · Veteran', 'Set III · Storm', 'Set IV · Ancient'],
  log:   ['Hollow Shell', 'Stilt-Root Nurse', 'Shattered Cleft', 'Humus Mound'],
  stump: ['Cathedral Arch', 'Lightning Spire', 'Crater Bowl', 'Root Tunnel'],
  roots: ['Stream Cut-Bank', 'Windthrow Wad', 'Boulder Grip', 'Ravine Bridge'],
};

export interface DeadwoodLabState {
  seed: number;
  view: DeadwoodAssetView;
  variant: DeadwoodVariantIdx;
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
//   loc3: aAttr  (vec4) -> kind(0=bark/wood/roots/soil/rock, 1=velvet moss/lichen, 2=fern/sapling foliage, 3=bracket fungi),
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

// Fast deterministic 3D smooth fBm for natural organic moss blankets, bark plates, soil erosion & rock surfaces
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

export interface GeneratedDeadwoodCloud {
  data: Float32Array;
  pointCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  hollowTarget: [number, number, number];
  hollowYaw: number;
}

export function generateDeadwoodTimber(
  seed: number,
  view: DeadwoodAssetView,
  variant: DeadwoodVariantIdx
): GeneratedDeadwoodCloud {
  const rng = createRng((seed ^ 0x517cc1b7) + variant * 104729);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];

  // Slightly scale density when all 3 are combined so mobile GPU stays buttery 60 FPS while solo views are ultra-HD!
  const dens = view === 'all' ? 0.72 : 1.0;

  const pushPt = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    kind: number, glyphId: number, size: number, flex: number,
    phenoSeed: number, variantAttr: number
  ) => {
    buf.push(x, y, z, nx, ny, nz, r, g, b, kind, glyphId, size, flex, phenoSeed, variantAttr);
  };

  // ===========================================================================
  // SHARED HYPER-REALISTIC BOTANICAL & GEOLOGICAL MICRO-GENERATORS
  // ===========================================================================

  // 1. Plush Continuous Velvet Sheet-Moss Blanket Micro-Tuft (multi-depth emerald -> chartreuse velvet!)
  const emitVelvetMossTuft = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    depth: number, lushness: number, isLichen = false
  ) => {
    const mossGlyphs = [0, 1, 2, 3, 4, 5, 8];
    const tuftPts = isLichen ? 2 : (depth > 0.036 ? 4 : 3);
    for (let k = 0; k < tuftPts; k++) {
      const kf = k / Math.max(1, tuftPts - 1);
      const lift = (0.25 + kf * 0.85) * depth;
      const spread = 0.022 * (1.0 - kf * 0.3);
      const px = x + nx * lift + (rng() - 0.5) * spread;
      const py = y + ny * lift + (rng() - 0.5) * spread * 0.6;
      const pz = z + nz * lift + (rng() - 0.5) * spread;
      const [mnx, mny, mnz] = normalize3(nx + (rng() - 0.5) * 0.35, Math.max(0.20, ny + 0.35), nz + (rng() - 0.5) * 0.35);

      let r: number, g: number, b: number;
      if (isLichen) {
        // Crustose/foliose pale silvery-mint old-growth forest lichen (9058.jpg!)
        const sh = 0.78 + rng() * 0.28;
        r = 0.38 * sh; g = 0.50 * sh; b = 0.42 * sh;
      } else {
        // Deep shaded forest-emerald moss base -> glowing damp chartreuse-moss tips (9054, 9058, 9060.jpg!)
        const tipGlow = mix(0.62, 1.24, kf);
        const hue = clamp(lushness + (rng() - 0.5) * 0.22, 0, 1);
        r = mix(0.045, 0.24, hue) * tipGlow;
        g = mix(0.18, 0.50, hue) * tipGlow;
        b = mix(0.015, 0.055, hue) * tipGlow;
      }
      pushPt(px, py, pz, mnx, mny, mnz, r, g, b,
        1, mossGlyphs[Math.floor(rng() * mossGlyphs.length)],
        mix(0.048, 0.036, kf) * rRange(0.88, 1.16), 0.02, rng(), clamp(0.42 + kf * 0.44, 0, 1));
    }
  };

  // 2. Sculpted Multi-Ring Tiered Bracket Polypore Fungus (Ganoderma / Artist's Conk)
  const emitBracketFungusCluster = (
    ox: number, oy: number, oz: number,
    outX: number, outZ: number,
    baseRad: number, tiers: number
  ) => {
    const [fx, , fz] = normalize3(outX, 0, outZ);
    const rx = -fz, rz = fx;
    for (let tr = 0; tr < tiers; tr++) {
      const trRad = baseRad * (1.0 - tr * 0.20) * rRange(0.85, 1.15);
      const trY = oy + (tr - tiers * 0.4) * 0.068;
      const trSide = (tr % 2 === 0 ? 1 : -1) * tr * 0.055;
      const cx0 = ox + rx * trSide;
      const cz0 = oz + rz * trSide;
      const nRings = 9;
      for (let ir = 1; ir <= nRings; ir++) {
        const rf = ir / nRings;
        const rr = rf * trRad;
        const nArc = Math.max(6, Math.ceil(rf * 18));
        for (let ia = 0; ia <= nArc; ia++) {
          const af = ia / nArc;
          const ang = (af - 0.5) * Math.PI * 0.94;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const wave = 1.0 + 0.08 * Math.sin(ang * 5.0 + tr);
          const px = cx0 + (fx * ca + rx * sa) * rr * wave;
          const pz = cz0 + (fz * ca + rz * sa) * rr * wave;
          const domeY = trY + (1.0 - rf * rf) * 0.028 + Math.sin(rf * Math.PI * 4.0) * 0.006;
          const isRim = rf > 0.84;
          const band = 0.5 + 0.5 * Math.sin(rf * 22.0);
          const n = 0.92 + rng() * 0.14;
          const r = (isRim ? 0.88 : mix(0.24, 0.54, band)) * n;
          const g = (isRim ? 0.84 : mix(0.13, 0.32, band)) * n;
          const b = (isRim ? 0.72 : mix(0.07, 0.17, band)) * n;
          pushPt(px, domeY, pz, fx * 0.22, 0.96, fz * 0.22, r, g, b, 3, isRim ? 4 : 3, 0.026, 0.01, rng(), 0.84);
          if (ir >= 2 && (ir + ia) % 2 === 0) {
            pushPt(px, domeY - 0.020, pz, fx * 0.18, -0.96, fz * 0.18, 0.74, 0.68, 0.56, 3, 4, 0.024, 0.01, rng(), 0.78);
          }
        }
      }
    }
  };

  // 3. Dense Botanical Woodland Sword Fern Rosette (Polystichum munitum — lush continuous pinnae, ZERO spiderwebs!)
  const emitSwordFern = (
    ox: number, oy: number, oz: number,
    scale: number, frondCount: number
  ) => {
    const baseAz = rng() * Math.PI * 2;
    for (let f = 0; f < frondCount; f++) {
      const az = baseAz + (f / frondCount) * Math.PI * 2 + rRange(-0.22, 0.22);
      const ca = Math.cos(az), sa = Math.sin(az);
      const rx = -sa, rz = ca;
      const frondLen = scale * rRange(0.76, 1.18);
      const archH = frondLen * rRange(0.42, 0.66);
      const pSeed = rng();
      const nSteps = Math.max(18, Math.round(24 * dens));

      for (let s = 1; s <= nSteps; s++) {
        const t = s / nSteps;
        const dist = t * frondLen;
        const yArc = Math.sin(Math.pow(t, 0.76) * Math.PI) * archH - t * t * frondLen * 0.16;
        const cx = ox + ca * dist;
        const cy = oy + yArc;
        const cz = oz + sa * dist;
        // Midrib rachis
        pushPt(cx, cy, cz, ca * 0.2, 0.96, sa * 0.2, 0.10, 0.28, 0.05, 2, 7, 0.026, t * 0.42, pSeed, t);

        // Dense overlapping sword-fern pinnae blades (3-5 closely packed points per leaflet!)
        const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * frondLen * 0.185;
        if (halfW > 0.014) {
          const pinSteps = Math.max(2, Math.min(5, Math.ceil(halfW / 0.032)));
          for (const side of [-1, 1]) {
            for (let p = 1; p <= pinSteps; p++) {
              const pf = p / pinSteps;
              const px = cx + rx * (side * halfW * pf) + ca * (pf * 0.030);
              const py = cy + Math.sin(pf * Math.PI) * 0.012 - pf * 0.014;
              const pz = cz + rz * (side * halfW * pf) + sa * (pf * 0.030);
              const shade = mix(0.60, 1.12, t * 0.65 + pf * 0.35) * (0.90 + rng() * 0.18);
              pushPt(px, py, pz, rx * side * 0.24, 0.94, rz * side * 0.24,
                0.055 * shade, 0.30 * shade, 0.045 * shade,
                2, p === pinSteps ? 14 : (p === 1 ? 1 : 3),
                mix(0.036, 0.028, pf), t * 0.52, pSeed, t);
            }
          }
        }
      }
    }
  };

  // 4. Sculpted Organic Mossy River Boulder (multi-octave fBm rock, zero smooth spheres!)
  const emitMossyBoulder = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    mossAmount: number
  ) => {
    const nPts = Math.round(420 * dens * Math.max(0.5, (rx + ry + rz) / 1.1));
    const golden = 2.39996323;
    for (let i = 0; i < nPts; i++) {
      const yf = 1.0 - 2.0 * ((i + 0.5) / nPts);
      const rRing = Math.sqrt(Math.max(0, 1.0 - yf * yf));
      const th = i * golden;
      const sx = Math.cos(th) * rRing;
      const sy = yf;
      const sz = Math.sin(th) * rRing;

      // Craggy angular rock planes via 3D fBm
      const nRock = fbm3(cx + sx * 1.9, cy + sy * 1.9, cz + sz * 1.9);
      const disp = 0.78 + 0.44 * nRock;
      const px = cx + sx * rx * disp;
      const py = cy + sy * ry * disp;
      const pz = cz + sz * rz * disp;
      if (py < -0.04) continue;

      const [nx, ny, nz] = normalize3(sx / rx, sy / ry, sz / rz);
      const shade = 0.72 + 0.42 * nRock + (rng() - 0.5) * 0.10;
      // Damp dark river granite / slate cobble
      const r = 0.22 * shade, g = 0.23 * shade, b = 0.22 * shade;
      pushPt(px, py, pz, nx, ny, nz, r, g, b, 0, nRock < 0.42 ? 1 : 4, 0.052, 0.0, rng(), 0.72);

      if (mossAmount > 0.05 && ny > 0.35 && fbm3(px * 2.2, py * 2.2, pz * 2.2) > (0.58 - mossAmount * 0.32)) {
        emitVelvetMossTuft(px, py, pz, nx, ny, nz, 0.032, clamp(ny * 0.7 + nRock * 0.3, 0.25, 1.0), false);
      }
    }
  };

  // 5. High-Resolution Gnarled Woody Root Spine (with fine bark furrows, jitter, moss cap & tapered tip!)
  const emitGnarledRoot = (
    pts: [number, number, number][],
    rStart: number, rEnd: number,
    mossiness: number,
    flexEnd = 0.0,
    woodTone: 'bark' | 'amber' | 'silver' = 'bark'
  ) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.008) continue;
      const [fx, fy, fz] = [dx / len, dy / len, dz / len];
      const { u, v } = tangentFrame(fx, fy, fz);
      const rMid = mix(rStart, rEnd, (s + 0.5) / (pts.length - 1));
      const stepL = Math.max(0.016, Math.min(0.030, rMid * 0.55)) / Math.sqrt(dens);
      const steps = Math.max(3, Math.ceil(len / stepL));

      for (let k = 0; k <= steps; k++) {
        const tSeg = k / steps;
        const tAll = (s + tSeg) / (pts.length - 1);
        const cx = a[0] + dx * tSeg;
        const cy = a[1] + dy * tSeg;
        const cz = a[2] + dz * tSeg;
        const rad = mix(rStart, rEnd, tAll);
        const flex = flexEnd * tAll * tAll;
        const circ = 2 * Math.PI * Math.max(rad, 0.010);
        const around = Math.max(5, Math.min(28, Math.ceil((circ / 0.026) * Math.sqrt(dens))));
        const ringPhase = (s * 17 + k) * 0.6180339887 * Math.PI * 2;

        for (let j = 0; j < around; j++) {
          const ang = (j / around) * Math.PI * 2 + ringPhase + (rng() - 0.5) * 0.16;
          const axJ = (rng() - 0.5) * stepL * 0.92;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = u[0] * ca + v[0] * sa;
          const ny = u[1] * ca + v[1] * sa;
          const nz = u[2] * ca + v[2] * sa;

          const fNoise = fbm3((cx + nx * rad) * 3.8, (cy + ny * rad) * 3.8, (cz + nz * rad) * 3.8);
          const ridge = clamp(Math.abs(Math.sin(ang * 5.0 + tAll * 10.0 + fNoise * 3.0)) * 0.8 + fNoise * 0.3, 0, 1);
          const localR = rad * (0.90 + 0.20 * ridge);
          const px = cx + fx * axJ + nx * localR;
          const py = cy + fy * axJ + ny * localR;
          const pz = cz + fz * axJ + nz * localR;

          const n = 0.86 + rng() * 0.22;
          let r: number, g: number, bCol: number;
          if (woodTone === 'amber') {
            // Raw fibrous golden-amber splintered heartwood!
            r = mix(0.38, 0.72, ridge) * n;
            g = mix(0.20, 0.44, ridge) * n;
            bCol = mix(0.07, 0.17, ridge) * n;
          } else if (woodTone === 'silver') {
            // Bleached weathered silvery-tan root wood (9061.jpg!)
            r = mix(0.22, 0.48, ridge) * n;
            g = mix(0.19, 0.42, ridge) * n;
            bCol = mix(0.15, 0.33, ridge) * n;
          } else {
            // Damp earthy cinnamon-umber & dark furrowed bark
            r = mix(0.09, 0.34, ridge) * n;
            g = mix(0.065, 0.25, ridge) * n;
            bCol = mix(0.045, 0.17, ridge) * n;
          }
          const ptSize = Math.max(0.024, Math.min(0.056, rad * 1.05));
          pushPt(px, py, pz, nx, ny, nz, r, g, bCol, 0, ridge < 0.34 ? 7 : 3, ptSize, flex, rng(), mix(0.36, 0.70, ridge));

          if (mossiness > 0.05 && ny > 0.32 && fbm3(px * 2.0, py * 2.0, pz * 2.0) > (0.58 - mossiness * 0.34)) {
            emitVelvetMossTuft(px, py, pz, nx, ny, nz, 0.028, clamp(ny * 0.7 + fNoise * 0.35, 0.25, 1.0), false);
          }
        }
      }
    }
  };

  // 6. Real Miniature Botanical Conifer Nurse Sapling (for Stilt-Root Nurse Log, 9053.jpg!)
  const emitMiniatureConiferSapling = (
    bx: number, by: number, bz: number,
    height: number
  ) => {
    // Tapered woody trunk with slight organic lean
    const leanX = rRange(-0.18, 0.18), leanZ = rRange(-0.18, 0.18);
    const trunkPts: [number, number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      trunkPts.push([bx + leanX * t + Math.sin(t * 4.0) * 0.04, by + height * t, bz + leanZ * t]);
    }
    emitGnarledRoot(trunkPts, 0.135, 0.018, 0.45, 0.06, 'bark');

    // 14 Spiral Evergreen Whorl Branches with dense lush hemlock/cedar needle sprays!
    const az0 = rng() * Math.PI * 2;
    const needleGlyphs = [0, 1, 2, 3, 4, 7, 12];
    for (let b = 0; b < 14; b++) {
      const bf = b / 13;
      const hFrac = mix(0.28, 0.96, bf);
      const sx = bx + leanX * hFrac;
      const sy = by + height * hFrac;
      const sz = bz + leanZ * hFrac;
      const az = az0 + b * 2.39996 + rRange(-0.22, 0.22);
      const bLen = mix(0.92, 0.20, Math.pow(bf, 0.85)) * rRange(0.85, 1.15);
      const pitch = mix(-0.12, 0.42, bf);
      const ex = sx + Math.cos(az) * Math.cos(pitch) * bLen;
      const ey = sy + Math.sin(pitch) * bLen - 0.12 * bLen;
      const ez = sz + Math.sin(az) * Math.cos(pitch) * bLen;
      emitGnarledRoot([[sx, sy, sz], [mix(sx, ex, 0.55), mix(sy, ey, 0.45), mix(sz, ez, 0.55)], [ex, ey, ez]],
        mix(0.028, 0.012, bf), 0.007, 0.12, 0.22, 'bark');

      // Lush needle tufts clothing every branchlet
      const nTufts = Math.max(8, Math.round(22 * (1.1 - bf * 0.65) * dens));
      for (let tf = 0; tf < nTufts; tf++) {
        const tfT = 0.25 + 0.78 * (tf / nTufts);
        const px = mix(sx, ex, tfT) + (rng() - 0.5) * 0.22;
        const py = mix(sy, ey, tfT) + rRange(-0.08, 0.12);
        const pz = mix(sz, ez, tfT) + (rng() - 0.5) * 0.22;
        const shade = mix(0.55, 1.18, clamp(bf * 0.4 + tfT * 0.45 + rng() * 0.2, 0, 1));
        pushPt(px, py, pz, Math.cos(az) * 0.3, 0.92, Math.sin(az) * 0.3,
          0.06 * shade, 0.31 * shade, 0.07 * shade,
          2, needleGlyphs[Math.floor(rng() * needleGlyphs.length)],
          0.044 + rng() * 0.018, 0.24 + bf * 0.18, rng(), tfT);
      }
    }
  };

  // ===========================================================================
  // ARCHETYPE 1: FALLEN NURSE LOGS — 4 RADICALLY DISTINCT ECOLOGICAL FORMS
  // ===========================================================================
  const buildFallenNurseLog = (ox: number, oz: number, yaw: number, style: DeadwoodVariantIdx) => {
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

    const logLen = style === 3 ? rRange(6.2, 7.0) : rRange(5.6, 6.6);
    const halfL = logLen * 0.5;
    const rFront = style === 3 ? rRange(0.76, 0.86) : rRange(0.64, 0.76);
    const rBack = rFront * (style === 1 ? 0.88 : rRange(0.74, 0.84));
    const bendZ = rRange(-0.34, 0.34);

    // Organic crooked trunk spine (never a sterile straight pipe!)
    const logCenterAt = (t: number): [number, number, number, number] => {
      const lx = mix(-halfL, halfL, t);
      const rad = mix(rFront, rBack, t) * (1.0 + 0.08 * Math.sin(t * 7.5 + 0.6));
      let ly = rad * (style === 3 ? 0.44 : 0.70);
      // Style 2 (Shattered Windthrow): rests slightly elevated over a mossy hummock creating a dark under-arch!
      if (style === 2) {
        ly += Math.sin(t * Math.PI) * 0.36 + (1.0 - t) * 0.12;
      } else if (style === 3) {
        // Style 3 (Humus Mound): melting sunken profile
        ly -= Math.sin(t * Math.PI) * 0.08;
      }
      const lz = Math.sin(t * Math.PI) * bendZ + Math.sin(t * Math.PI * 2.2) * 0.10;
      return [lx, ly, lz, rad];
    };

    // High-density jittered outer bark shell (ZERO Cartesian grid!)
    const nAlong = Math.round(210 * dens);
    const around = Math.round(92 * dens);
    for (let ia = 0; ia <= nAlong; ia++) {
      const tBase = ia / nAlong;
      for (let j = 0; j < around; j++) {
        const t = clamp(tBase + (rng() - 0.5) / nAlong, 0, 1);
        const ang = (j / around) * Math.PI * 2 + ia * 0.6180339887 + (rng() - 0.5) * 0.06;
        const [lx, cy, cz, baseRad] = logCenterAt(t);
        const ca = Math.cos(ang), sa = Math.sin(ang); // ca = Z, sa = Y

        // Style 3 (Humus Mound): ancient log fractured into two sunken mossy sections with a narrow mossy gap!
        if (style === 3) {
          const gapEdge = 0.58 + 0.04 * Math.sin(ang * 3.0);
          if (t > gapEdge && t < gapEdge + 0.07) continue;
        }

        // Organic jagged ends (no laser-cut flat cylinders!)
        const farCut = (style === 2 ? 0.84 : 0.90) + 0.09 * Math.sin(ang * 3.0 + 0.7) + 0.06 * Math.cos(ang * 7.0 - 1.2);
        if (t > farCut) continue;
        const frontCut = (style === 0 ? 0.02 : 0.04) + 0.025 * Math.sin(ang * 4.0) + 0.02 * Math.cos(ang * 7.0);
        if (t < frontCut) continue;

        // Style 2 (Shattered Windthrow): dramatic split longitudinal cleft carved along the front lower flank (9055.jpg!)
        if (style === 2 && t > 0.24 && t < 0.68 && sa < 0.15 && sa > -0.65 && ca > 0.35) {
          const cleftW = Math.sin(((t - 0.24) / 0.44) * Math.PI);
          if (Math.abs(sa + 0.25) < 0.26 * cleftW) continue;
        }

        // Cross-section deformation: flattened oval for sunken Humus Mound, knobbly knots & burls for others
        const f3 = fbm3(lx * 1.4, sa * 2.2, ca * 2.2);
        const yScale = style === 3 ? 0.76 : (0.94 + 0.14 * f3);
        const zScale = style === 3 ? 1.18 : (0.94 + 0.14 * f3);
        const rawY = cy + sa * baseRad * yScale;
        if (rawY < -0.05) continue;

        // Longitudinal deep bark fissures + coherent large sloughed-off golden heartwood patches (9053.jpg!)
        const w = Math.sin(lx * 2.4 + ang * 2.0) * 0.6 + f3 * 2.4;
        const crack = Math.abs(Math.sin(ang * 9.0 + w)) * 0.70 + Math.abs(Math.cos(lx * 3.6 + ang * 2.0)) * 0.30;
        const ridge = clamp(crack / 0.38, 0, 1);

        const peelField = fbm3(lx * 0.72 + 4.1, sa * 1.1, ca * 1.1);
        const isPeeledWood = (style === 1 && peelField > 0.40 && sa < 0.55)
          || (style === 2 && peelField > 0.52)
          || (style === 0 && peelField > 0.62 && t > 0.18 && t < 0.80);
        const isSplinterEnd = t > farCut - 0.065;

        const radMod = isPeeledWood ? 0.935 : (0.945 + 0.082 * ridge);
        const pyL = cy + sa * baseRad * yScale * radMod;
        const pzL = cz + ca * baseRad * zScale * radMod;

        const [wx, wy, wz] = toW(lx, pyL, pzL);
        const [wnx, wny, wnz] = dirW(0, sa / yScale, ca / zScale);
        const [unx, uny, unz] = normalize3(wnx, wny, wnz);
        const n = 0.86 + rng() * 0.22;

        let r: number, g: number, b: number, glyphId: number, satinFlag: number;
        if (isSplinterEnd || isPeeledWood) {
          // Fibrous golden-ochre / warm amber-rust exposed rotting timber (9053.jpg!)
          const grain = 0.76 + 0.32 * Math.sin(lx * 22.0 + ang * 18.0 + f3 * 4.0);
          r = mix(0.42, 0.72, clamp(grain - 0.55, 0, 1)) * n;
          g = mix(0.25, 0.50, clamp(grain - 0.55, 0, 1)) * n;
          b = mix(0.09, 0.19, clamp(grain - 0.55, 0, 1)) * n;
          glyphId = 7;
          satinFlag = 0.68;
        } else {
          // Deep dark damp weathered bark (charcoal-umber fissures -> smoky dark brown ridges)
          r = mix(0.042, 0.24, ridge) * n;
          g = mix(0.034, 0.19, ridge) * n;
          b = mix(0.028, 0.15, ridge) * n;
          glyphId = ridge < 0.38 ? 7 : (ridge < 0.70 ? 1 : 3);
          satinFlag = mix(0.26, 0.58, ridge);
        }

        pushPt(wx, wy, wz, unx, uny, unz, r, g, b, 0, glyphId, 0.048, 0.0, rng(), satinFlag);

        // Continuous coherent velvety sheet moss blankets (governed by smooth 3D fBm, NOT random speckle noise!)
        const mossField = fbm3(lx * 0.85 - 2.3, sa * 1.4 + 1.1, ca * 1.4);
        const mossThresh = style === 3 ? 0.24 : (style === 0 ? 0.36 : 0.44);
        const slopeNeed = style === 3 ? -0.10 : 0.16;
        if (!isSplinterEnd && sa > slopeNeed && mossField > mossThresh) {
          const lush = clamp((mossField - mossThresh) / (1.0 - mossThresh) * 0.75 + sa * 0.40, 0.2, 1.0);
          const isLichen = (style === 0 && sa < 0.46 && fbm3(lx * 2.2, sa * 2.2, ca * 2.2) > 0.64);
          if (rng() < (style === 3 ? 0.78 : 0.58)) {
            emitVelvetMossTuft(wx, wy, wz, unx, uny, unz, style === 3 ? 0.048 : 0.036, lush, isLichen);
          }
        }
      }
    }

    // --- Front End Geometry: Deep 3D Hollow Tunnel (Styles 0 & 2) OR Weathered Cut/Rotted Face (Styles 1 & 3) ---
    const [lx0, cy0, cz0, r0] = logCenterAt(0.03);
    if (style === 0 || style === 2) {
      const innerHoleR = (ang: number) => r0 * (0.58 + 0.11 * Math.sin(ang * 3.0 + 0.5) + 0.06 * Math.cos(ang * 5.0 - 0.8));
      // Thick jagged annular wood wall cross-section (high-res, jittered, zero grid lines!)
      const nRimAng = Math.round(110 * dens);
      for (let j = 0; j < nRimAng; j++) {
        const ang = (j / nRimAng) * Math.PI * 2 + (rng() - 0.5) * 0.04;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rIn = innerHoleR(ang);
        const rOut = r0 * 0.99;
        for (let ir = 0; ir <= 8; ir++) {
          const rf = (ir + (rng() - 0.5) * 0.6) / 8;
          const rr = mix(rIn, rOut, clamp(rf, 0, 1));
          const py = cy0 + sa * rr;
          if (py < -0.02) continue;
          const [wx, wy, wz] = toW(lx0 + (rng() - 0.5) * 0.04, py, cz0 + ca * rr);
          const [wnx, wny, wnz] = dirW(-1.0, 0.05, 0.0);
          const ringBand = 0.5 + 0.5 * Math.sin(rr * 54.0 + Math.sin(ang * 4.0) * 0.6);
          const isOuterBark = rf > 0.86;
          const isPaleSap = rf > 0.44 && rf <= 0.86;
          const n = 0.88 + rng() * 0.18;
          const r = (isOuterBark ? 0.13 : isPaleSap ? mix(0.66, 0.84, ringBand) : mix(0.42, 0.60, ringBand)) * n;
          const g = (isOuterBark ? 0.10 : isPaleSap ? mix(0.54, 0.72, ringBand) : mix(0.22, 0.34, ringBand)) * n;
          const b = (isOuterBark ? 0.07 : isPaleSap ? mix(0.34, 0.46, ringBand) : mix(0.10, 0.16, ringBand)) * n;
          pushPt(wx, wy, wz, wnx, wny, wnz, r, g, b, 0, isOuterBark ? 1 : 4, 0.040, 0.0, rng(), 0.72);
        }
      }
      // Deep dark rotted fibrous cavern tunnel (strongly jittered so NO rings appear at Hollow Close!)
      const caveDepth = 2.35;
      const nD = Math.round(52 * dens);
      const nA = Math.round(64 * dens);
      for (let id = 0; id <= nD; id++) {
        for (let j = 0; j < nA; j++) {
          const df = clamp((id + (rng() - 0.5) * 0.9) / nD, 0, 1);
          const ang = (j / nA) * Math.PI * 2 + id * 0.618 + (rng() - 0.5) * 0.08;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const lx = lx0 + df * caveDepth;
          const rr = innerHoleR(ang) * mix(1.0, 0.48, df * df) * (0.92 + 0.16 * fbm3(lx * 3.0, sa * 3.0, ca * 3.0));
          const py = cy0 + sa * rr;
          if (py < 0.02) continue;
          const [wx, wy, wz] = toW(lx, py, cz0 + ca * rr);
          const [wnx, wny, wnz] = dirW(-0.22, -sa, -ca);
          const depthDark = mix(0.95, 0.10, Math.pow(df, 0.60));
          const isRotFloor = sa < -0.35;
          const n = 0.82 + rng() * 0.26;
          pushPt(wx, wy, wz, wnx, wny, wnz,
            (isRotFloor ? 0.40 : 0.22) * depthDark * n,
            (isRotFloor ? 0.18 : 0.10) * depthDark * n,
            (isRotFloor ? 0.07 : 0.05) * depthDark * n,
            0, 7, 0.054, 0.0, rng(), 0.42);
        }
      }
      // Solid dark back-wall seal
      for (let ir = 0; ir <= 6; ir++) {
        const rr = (ir / 6) * r0 * 0.36;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.036));
        for (let jp = 0; jp < nPts; jp++) {
          const a = (jp / nPts) * Math.PI * 2;
          const [wx, wy, wz] = toW(lx0 + caveDepth, cy0 + Math.sin(a) * rr, cz0 + Math.cos(a) * rr);
          pushPt(wx, wy, wz, -1, 0, 0, 0.03, 0.02, 0.012, 0, 0, 0.068, 0.0, 0.5, 0.38);
        }
      }
      // Fibrous amber-orange decaying heartwood log chunk resting inside the hollow mouth (9058.jpg!)
      if (style === 0) {
        const chunkPts: [number, number, number][] = [
          toW(lx0 + 0.14, cy0 - r0 * 0.24, cz0 - 0.04),
          toW(lx0 + 0.55, cy0 - r0 * 0.28, cz0 + 0.02),
          toW(lx0 + 1.05, cy0 - r0 * 0.26, cz0 - 0.03),
        ];
        emitGnarledRoot(chunkPts, 0.22, 0.14, 0.0, 0.0, 'amber');
      }
    } else {
      // Closed weathered/decaying front wood cap
      for (let ir = 0; ir <= 12; ir++) {
        const rr = (ir / 12) * r0 * 0.96;
        const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.036));
        for (let jp = 0; jp < nPts; jp++) {
          const a = (jp / nPts) * Math.PI * 2 + ir * 0.4;
          const py = cy0 + Math.sin(a) * rr * (style === 3 ? 0.76 : 0.95);
          if (py < -0.02) continue;
          const [wx, wy, wz] = toW(lx0 + (rng() - 0.5) * 0.06, py, cz0 + Math.cos(a) * rr);
          const [wnx, wny, wnz] = dirW(-1, 0.08, 0);
          const ring = 0.5 + 0.5 * Math.sin(rr * 46.0);
          pushPt(wx, wy, wz, wnx, wny, wnz,
            mix(0.36, 0.62, ring), mix(0.24, 0.42, ring), mix(0.11, 0.20, ring),
            0, 4, 0.048, 0.0, rng(), 0.68);
        }
      }
    }

    // --- Far End: Fibrous Tapered Heartwood Break (solid core + organic wood-fiber splinters, zero floating sausages!) ---
    const [lxB, cyB, czB, rB] = logCenterAt(style === 2 ? 0.80 : 0.88);
    for (let ir = 0; ir <= 10; ir++) {
      const rr = (ir / 10) * rB * 0.94;
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.038));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2 + ir * 0.5;
        const py = cyB + Math.sin(a) * rr * (style === 3 ? 0.76 : 0.95);
        if (py < -0.02) continue;
        const [wx, wy, wz] = toW(lxB + (rng() - 0.5) * 0.14, py, czB + Math.cos(a) * rr);
        const [wnx, wny, wnz] = dirW(1, 0.1, 0);
        pushPt(wx, wy, wz, wnx, wny, wnz, 0.38, 0.22, 0.09, 0, 7, 0.054, 0.0, rng(), 0.58);
      }
    }
    if (style === 2 || style === 0) {
      // Attached overlapping amber wood-fiber ribs tapering cleanly from the broken circumference!
      const nRibs = style === 2 ? 11 : 6;
      for (let rb = 0; rb < nRibs; rb++) {
        const ang = (rb / nRibs) * Math.PI * 2 + rRange(-0.18, 0.18);
        if (Math.sin(ang) < -0.45) continue;
        const ribLen = style === 2 ? rRange(0.55, 1.35) : rRange(0.32, 0.72);
        const sy = cyB + Math.sin(ang) * rB * 0.76;
        const sz = czB + Math.cos(ang) * rB * 0.76;
        emitGnarledRoot([
          toW(lxB - 0.18, sy, sz),
          toW(lxB + ribLen * 0.48, sy + rRange(-0.08, 0.10), sz + rRange(-0.08, 0.08)),
          toW(lxB + ribLen, sy + rRange(-0.12, 0.18), sz + rRange(-0.10, 0.10)),
        ], 0.095, 0.014, 0.08, 0.0, 'amber');
      }
    }

    // --- Style-Specific Living Ecological Features! ---
    if (style === 1) {
      // STYLE 2: Stilt-Root Nurse Log (9053.jpg!) — Real miniature conifer sapling straddling the log with gripping muscular roots!
      const hubT = rRange(0.30, 0.48);
      const [hx, hy, hz, hr] = logCenterAt(hubT);
      const [sapX, sapY, sapZ] = toW(hx, hy + hr - 0.05, hz);
      emitMiniatureConiferSapling(sapX, sapY, sapZ, rRange(2.2, 2.8));

      // 8 Muscular branching stilt-roots gripping tightly down both sides and snaking horizontally along the log!
      for (let r = 0; r < 8; r++) {
        const side = (r % 2 === 0) ? 1 : -1;
        const isRunner = r >= 6; // 2 long lateral runner roots hugging horizontally along the log flank (9053.jpg!)
        const pts: [number, number, number][] = [];
        if (isRunner) {
          for (let st = 0; st <= 8; st++) {
            const sf = st / 8;
            const rt = clamp(hubT + sf * 0.48, 0.05, 0.90);
            const [rx, ry, rz, rr] = logCenterAt(rt);
            const ang = mix(Math.PI * 0.45, side > 0 ? -0.10 : Math.PI + 0.10, Math.pow(sf, 0.65));
            const ly = Math.max(-0.02, ry + Math.sin(ang) * (rr + 0.03) + Math.sin(sf * 8.0 + r) * 0.14);
            const lz = rz + Math.cos(ang) * (rr + 0.045);
            pts.push(toW(rx, ly, lz));
          }
          emitGnarledRoot(pts, 0.085, 0.024, 0.35);
        } else {
          const driftX = (r - 2.5) * 0.30 + rRange(-0.10, 0.10);
          for (let st = 0; st <= 6; st++) {
            const sf = st / 6;
            const wrapAng = mix(Math.PI * 0.5, side > 0 ? -0.16 : Math.PI + 0.16, Math.pow(sf, 0.82));
            const rr = hr + 0.035 + (sf > 0.72 ? (sf - 0.72) * 0.95 : 0);
            const rxL = hx + driftX * sf + Math.sin(sf * 5.0 + r) * 0.07;
            const ryL = Math.max(-0.03, hy + Math.sin(wrapAng) * rr);
            const rzL = hz + Math.cos(wrapAng) * rr * (sf > 0.72 ? 1.18 : 1.0);
            pts.push(toW(rxL, ryL, rzL));
          }
          emitGnarledRoot(pts, 0.095, 0.028, 0.42);
        }
      }
    }

    if (style === 2) {
      // STYLE 3: Shattered Windthrow Log — Broken weathered stub arm jutting up like 9055.jpg!
      const [sx, sy, sz, sr] = logCenterAt(0.18);
      emitGnarledRoot([
        toW(sx, sy + sr * 0.4, sz + sr * 0.5),
        toW(sx - 0.18, sy + sr + 0.45, sz + sr * 0.7),
        toW(sx - 0.42, sy + sr + 1.08, sz + sr * 0.55),
      ], 0.19, 0.055, 0.35, 0.0, 'silver');
    }

    // Tiered Bracket Polypore Fungi along shaded flanks
    const fungiCount = style === 0 ? 5 : (style === 3 ? 6 : 3);
    for (let bf = 0; bf < fungiCount; bf++) {
      const bt = rRange(0.14, 0.80);
      const [bx, by, bz, br] = logCenterAt(bt);
      const side = (bf % 2 === 0) ? 1 : -1;
      const [wx, wy, wz] = toW(bx, by + rRange(-0.05, 0.25) * br, bz + side * br * 0.94);
      const [dxW, , dzW] = dirW(0, 0, side);
      emitBracketFungusCluster(wx, wy, wz, dxW, dzW, rRange(0.16, 0.26), 3);
    }

    // Dense Lush Woodland Sword Ferns framing the damp flanks (and sprouting straight off the crest on Humus Mound!)
    const fernCount = style === 3 ? 9 : 6;
    for (let fn = 0; fn < fernCount; fn++) {
      const ft = rRange(0.10, 0.86);
      const [fx, fy, fz, fr] = logCenterAt(ft);
      const onTop = (style === 3 && fn < 5) || (style !== 1 && fn < 2);
      const side = (fn % 2 === 0) ? 1 : -1;
      const [wx, wy, wz] = onTop
        ? toW(fx, fy + fr * (style === 3 ? 0.72 : 0.94), fz + rRange(-0.14, 0.14))
        : toW(fx, 0.04, fz + side * (fr + rRange(0.28, 0.65)));
      emitSwordFern(wx, wy, wz, onTop ? rRange(0.46, 0.72) : rRange(0.68, 1.02), onTop ? 7 : 9);
    }
  };

  // ===========================================================================
  // ARCHETYPE 2: HOLLOW STUMPS — 4 RADICALLY DISTINCT ECOLOGICAL FORMS
  // ===========================================================================
  const buildHollowStump = (ox: number, oz: number, yaw: number, style: DeadwoodVariantIdx) => {
    // STYLE 4: Walk-Through Root Arch Stump (9061.jpg!) — Sculptural fused tunnel of giant roots over empty forest floor!
    if (style === 3) {
      const archH = rRange(1.75, 2.15);
      const archSpan = rRange(2.4, 2.9);
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
        ox + lx * cY - lz * sY, ly, oz + lx * sY + lz * cY
      ];

      // Heavy gnarled fused crown bridge arching overhead
      for (let b = 0; b < 5; b++) {
        const zOff = (b - 2) * 0.28 + rRange(-0.08, 0.08);
        const hOff = rRange(-0.14, 0.22);
        const pts: [number, number, number][] = [];
        for (let st = 0; st <= 8; st++) {
          const sf = st / 8;
          const lx = mix(-archSpan * 0.56, archSpan * 0.56, sf);
          const ly = Math.sin(sf * Math.PI) * (archH + hOff) - 0.06;
          const lz = zOff + Math.sin(sf * Math.PI * 2.0 + b) * 0.18;
          pts.push(toW(lx, ly, lz));
        }
        emitGnarledRoot(pts, 0.24, 0.22, 0.62, 0.0, b % 2 === 0 ? 'silver' : 'bark');
      }

      // 14 Buttressing gnarled leg roots gripping down into both earthen shoulders + jagged broken crown stubs!
      for (let leg = 0; leg < 14; leg++) {
        const side = (leg % 2 === 0) ? 1 : -1;
        const startX = side * rRange(0.25, archSpan * 0.42);
        const startY = archH * rRange(0.55, 0.98);
        const startZ = rRange(-0.65, 0.65);
        const endX = side * rRange(archSpan * 0.42, archSpan * 0.92);
        const endZ = startZ + rRange(-0.85, 0.85);
        emitGnarledRoot([
          toW(startX, startY, startZ),
          toW(mix(startX, endX, 0.45), startY * 0.60, mix(startZ, endZ, 0.45) + rRange(-0.18, 0.18)),
          toW(mix(startX, endX, 0.78), startY * 0.22, mix(startZ, endZ, 0.78)),
          toW(endX, -0.05, endZ),
        ], rRange(0.14, 0.26), rRange(0.04, 0.08), 0.55, 0.0, leg % 3 === 0 ? 'silver' : 'bark');
      }

      // Broken weathered trunk crown stub perched atop the root arch
      emitGnarledRoot([
        toW(-0.18, archH * 0.86, 0.0),
        toW(-0.08, archH + 0.55, -0.06),
        toW(0.05, archH + 1.05, -0.10),
      ], 0.44, 0.22, 0.68, 0.0, 'bark');

      // Framing woodland ferns around the tunnel portal (9061.jpg!)
      const fernPts: [number, number, number][] = [
        toW(-1.1, 0.04, 1.05), toW(1.15, 0.04, 0.95),
        toW(-1.35, 0.04, -0.95), toW(1.30, 0.04, -0.90),
        toW(-0.15, archH + 0.22, 0.20),
      ];
      for (const [fx, fy, fz] of fernPts) emitSwordFern(fx, fy, fz, rRange(0.62, 0.95), 8);
      return;
    }

    // STYLES 0 (Cathedral Arch), 1 (Lightning-Shattered Spire), 2 (Crater Bowl Moss Stump)
    const baseH = style === 2 ? rRange(1.25, 1.55) : (style === 1 ? rRange(2.4, 2.9) : rRange(2.3, 2.8));
    const topR = style === 2 ? rRange(0.92, 1.08) : rRange(0.68, 0.82);
    const buttressCount = style === 2 ? 7 : 6;
    const archAng = yaw + 0.35;

    // Asymmetric jagged rim profile — dramatically torn low on one side for Lightning Spire, flat weathered rim for Crater Bowl!
    const rimHeightAt = (ang: number): number => {
      const n1 = Math.sin(ang * 2.0 + yaw);
      const n2 = Math.cos(ang * 5.0 - 0.7);
      const n3 = Math.sin(ang * 9.0 + 1.5);
      if (style === 1) {
        // Lightning-Shattered Spire: one side sheared down to 0.7m, opposite side towering 3.5m in jagged splinters (9054.jpg!)
        const tear = 0.5 + 0.5 * Math.cos(ang - (archAng + Math.PI));
        return 0.65 + Math.pow(tear, 0.75) * (baseH * 1.15) + 0.36 * n2 + 0.22 * n3;
      }
      if (style === 2) {
        // Crater Bowl: squat irregular weathered rim
        return baseH + 0.22 * n1 + 0.14 * n2 + 0.09 * n3;
      }
      // Cathedral Arch: tall irregular ragged old-growth break (9062.jpg!)
      return baseH + 0.45 * n1 + 0.32 * n2 + 0.18 * n3;
    };

    const stumpRadiusAt = (yFrac: number, ang: number): number => {
      const asym = 1.0 + 0.14 * Math.sin(ang * 2.0 + 0.9) + 0.09 * Math.cos(ang * 3.0 - 0.4);
      const flare = 1.0 + (style === 2 ? 0.78 : 1.05) * Math.pow(1.0 - yFrac, 2.2);
      const flute = Math.pow(0.5 + 0.5 * Math.cos(ang * buttressCount + Math.sin(yFrac * 2.4) * 0.45), 1.65);
      return topR * asym * flare * (0.80 + 0.38 * flute * Math.pow(1.0 - yFrac, 0.62));
    };

    // Cathedral Arch has 2 opposing see-through buttress portals (9057.jpg!); Lightning Spire has a broad torn front opening!
    const inPortalOpening = (y: number, ang: number): boolean => {
      if (style === 2) return false; // Crater Bowl is closed around its rim!
      const checkArch = (centerAng: number, maxH: number, widthRad: number): boolean => {
        let da = Math.abs(ang - centerAng);
        while (da > Math.PI) da = Math.abs(da - Math.PI * 2);
        if (y > maxH) return false;
        const yN = clamp(y / maxH, 0, 1);
        return da < widthRad * Math.pow(Math.max(0, 1.0 - yN * yN), 0.58);
      };
      if (style === 0) {
        return checkArch(archAng, baseH * 0.72, 0.48) || checkArch(archAng + 2.35, baseH * 0.56, 0.38);
      }
      return checkArch(archAng, baseH * 0.64, 0.62);
    };

    // High-density jittered hollow stump shell (outer furrowed bark + thick broken fibrous rim + dark inner hollow!)
    const maxHScan = style === 1 ? baseH * 1.45 : baseH + 0.95;
    const nY = Math.round(135 * dens);
    const around = Math.round(124 * dens);
    for (let iy = 0; iy <= nY; iy++) {
      const yBase = (iy / nY) * maxHScan;
      for (let j = 0; j < around; j++) {
        const ang = (j / around) * Math.PI * 2 + iy * 0.6180339887 + (rng() - 0.5) * 0.04;
        const y = clamp(yBase + (rng() - 0.5) * (maxHScan / nY) * 0.95, -0.05, maxHScan);
        const rimH = rimHeightAt(ang);
        if (y > rimH) continue;
        if (inPortalOpening(y, ang)) continue;

        const yFrac = clamp(y / maxHScan, 0, 1);
        const rOut = stumpRadiusAt(yFrac, ang);
        const wallThick = mix(0.32, 0.15, yFrac);
        const rIn = Math.max(0.28, rOut - wallThick);
        const ca = Math.cos(ang), sa = Math.sin(ang);

        const f3 = fbm3(ca * 2.2, y * 1.6, sa * 2.2);
        const crack = Math.abs(Math.sin(ang * 10.0 + f3 * 3.2)) * 0.72 + Math.abs(Math.cos(y * 3.0 + ang * 2.0)) * 0.28;
        const ridge = clamp(crack / 0.36, 0, 1);
        const isSplinterZone = (style === 1 && y > rimH - 0.85) || (y > rimH - 0.36);
        const n = 0.86 + rng() * 0.22;

        // Outer shell point
        const localROut = rOut * (0.945 + 0.085 * ridge);
        const wx = ox + ca * localROut;
        const wz = oz + sa * localROut;
        let r: number, g: number, b: number, glyphId: number, satinFlag: number;
        if (isSplinterZone && (style === 1 || ridge > 0.35)) {
          // Fibrous glowing amber-cinnamon & honey-ochre shattered heartwood (9054, 9062.jpg!)
          const fiber = 0.78 + 0.32 * Math.sin(ang * 24.0 + f3 * 3.0);
          r = mix(0.42, 0.74, clamp(fiber - 0.6, 0, 1)) * n;
          g = mix(0.21, 0.44, clamp(fiber - 0.6, 0, 1)) * n;
          b = mix(0.07, 0.16, clamp(fiber - 0.6, 0, 1)) * n;
          glyphId = 7;
          satinFlag = 0.66;
        } else {
          // Rugged dark charcoal-umber & weathered grey-brown furrowed bark
          r = mix(0.045, 0.25, ridge) * n;
          g = mix(0.036, 0.20, ridge) * n;
          b = mix(0.028, 0.16, ridge) * n;
          glyphId = ridge < 0.38 ? 7 : (ridge < 0.70 ? 1 : 3);
          satinFlag = mix(0.26, 0.60, ridge);
        }
        pushPt(wx, y, wz, ca, 0.18 * (1.0 - yFrac), sa, r, g, b, 0, glyphId, 0.052, 0.0, rng(), satinFlag);

        // Coherent continuous velvet sheet-moss cascades draping down shaded flutes (9054, 9060.jpg!)
        const mossField = fbm3(wx * 0.95, y * 0.85, wz * 0.95);
        const mossThresh = style === 2 ? 0.30 : 0.42;
        if (!isSplinterZone && mossField > mossThresh && rng() < (style === 2 ? 0.58 : 0.38)) {
          emitVelvetMossTuft(wx, y, wz, ca, 0.32, sa, 0.038, clamp((mossField - mossThresh) * 1.4 + (1.0 - yFrac) * 0.35, 0.25, 1.0), rng() < 0.10);
        }

        // Inner dark fibrous rotted hollow cavity wall
        if (j % 2 === 0) {
          const iwx = ox + ca * rIn;
          const iwz = oz + sa * rIn;
          const darkInside = mix(0.14, 0.76, smoothstep(0.12, 0.94, y / Math.max(0.5, rimH)));
          pushPt(iwx, y, iwz, -ca, 0.10, -sa,
            0.34 * darkInside * n, 0.17 * darkInside * n, 0.07 * darkInside * n,
            0, 7, 0.056, 0.0, rng(), 0.44);
        }

        // Jagged fibrous broken rim top connecting outer bark to inner hollow!
        if (y > rimH - 0.055) {
          for (let rk = 1; rk <= 4; rk++) {
            const rr = mix(rIn, localROut, rk / 5);
            const rwx = ox + ca * rr, rwz = oz + sa * rr;
            pushPt(rwx, y + 0.02, rwz, ca * 0.2, 0.96, sa * 0.2,
              0.52 * n, 0.32 * n, 0.13 * n, 0, 7, 0.048, 0.0, rng(), 0.68);
            if (style === 2 && rng() < 0.45) {
              emitVelvetMossTuft(rwx, y + 0.03, rwz, 0, 1, 0, 0.036, 0.75, false);
            }
          }
        }
      }
    }

    // Hollow floor / Crater Bowl mossy humus basin
    const floorY = style === 2 ? baseH * 0.52 : 0.04;
    for (let ir = 0; ir <= 14; ir++) {
      const rf = ir / 14;
      const rr = rf * topR * (style === 2 ? 0.92 : 1.15);
      const nPts = Math.max(1, Math.ceil((2 * Math.PI * rr) / 0.042));
      for (let jp = 0; jp < nPts; jp++) {
        const a = (jp / nPts) * Math.PI * 2 + ir * 0.5;
        const py = floorY + (style === 2 ? rf * rf * 0.34 : (1.0 - rf * rf) * 0.16) + (rng() - 0.5) * 0.03;
        const fx = ox + Math.cos(a) * rr, fz = oz + Math.sin(a) * rr;
        pushPt(fx, py, fz, 0, 1, 0, 0.14, 0.08, 0.04, 0, 3, 0.058, 0.0, rng(), 0.44);
        if (style === 2 && rng() < 0.55) {
          emitVelvetMossTuft(fx, py, fz, 0, 1, 0, 0.036, 0.55 + rng() * 0.4, false);
        }
      }
    }

    // Tall jagged amber heartwood splinter spires on Lightning Spire & Cathedral Stump (9054.jpg!)
    if (style === 1 || style === 0) {
      const nSpires = style === 1 ? 7 : 4;
      for (let sp = 0; sp < nSpires; sp++) {
        const ang = (style === 1 ? (archAng + Math.PI + (sp - 3) * 0.38) : (sp * 1.57 + yaw + 0.5));
        const rh = rimHeightAt(ang);
        const rr = stumpRadiusAt(clamp(rh / maxHScan, 0, 1), ang) - 0.08;
        const spireH = style === 1 ? rRange(0.55, 1.25) : rRange(0.30, 0.65);
        emitGnarledRoot([
          [ox + Math.cos(ang) * rr, rh - 0.18, oz + Math.sin(ang) * rr],
          [ox + Math.cos(ang) * (rr - 0.04), rh + spireH * 0.52, oz + Math.sin(ang) * (rr - 0.04)],
          [ox + Math.cos(ang) * (rr - 0.08), rh + spireH, oz + Math.sin(ang) * (rr - 0.08)],
        ], 0.12, 0.018, 0.06, 0.0, 'amber');
      }
    }

    // Fallen splintered wood slab beside Lightning Spire (9054.jpg!)
    if (style === 1) {
      const slabAng = archAng - 0.55;
      emitGnarledRoot([
        [ox + Math.cos(slabAng) * 1.15, 0.18, oz + Math.sin(slabAng) * 1.15],
        [ox + Math.cos(slabAng) * 1.95, 0.12, oz + Math.sin(slabAng) * 1.95],
        [ox + Math.cos(slabAng) * 2.65, 0.05, oz + Math.sin(slabAng) * 2.65],
      ], 0.22, 0.06, 0.32, 0.0, 'amber');
    }

    // Sprawling gnarled fluted buttress root legs + bracket fungi + lush woodland ferns!
    for (let b = 0; b < buttressCount; b++) {
      const bAng = (b / buttressCount) * Math.PI * 2 + rRange(-0.22, 0.22);
      if (inPortalOpening(0.3, bAng)) continue;
      const ca = Math.cos(bAng), sa = Math.sin(bAng);
      const rLen = rRange(1.4, 2.3);
      emitGnarledRoot([
        [ox + ca * topR * 0.85, 0.82, oz + sa * topR * 0.85],
        [ox + ca * (topR + rLen * 0.42), 0.36, oz + sa * (topR + rLen * 0.42)],
        [ox + ca * (topR + rLen * 0.78), 0.09, oz + sa * (topR + rLen * 0.78)],
        [ox + ca * (topR + rLen), -0.05, oz + sa * (topR + rLen)],
      ], 0.24, 0.042, 0.58);
    }
    for (let bf = 0; bf < 4; bf++) {
      const ang = archAng + Math.PI * 0.55 + bf * 0.92;
      const by = rRange(0.45, Math.min(1.35, baseH * 0.75));
      const rr = stumpRadiusAt(by / maxHScan, ang);
      emitBracketFungusCluster(ox + Math.cos(ang) * rr, by, oz + Math.sin(ang) * rr, Math.cos(ang), Math.sin(ang), rRange(0.15, 0.24), 3);
    }
    const nFerns = style === 2 ? 9 : 6;
    for (let fn = 0; fn < nFerns; fn++) {
      if (style === 2 && fn < 4) {
        // Ferns sprouting straight out of the Crater Bowl mossy basin (9060.jpg!)
        const a = fn * 1.57 + 0.3;
        emitSwordFern(ox + Math.cos(a) * 0.36, floorY + 0.14, oz + Math.sin(a) * 0.36, rRange(0.55, 0.82), 7);
      } else {
        const ang = (fn / nFerns) * Math.PI * 2 + 0.4;
        const dist = topR * 1.65 + rRange(0.18, 0.65);
        emitSwordFern(ox + Math.cos(ang) * dist, 0.04, oz + Math.sin(ang) * dist, rRange(0.66, 0.98), 9);
      }
    }
  };

  // ===========================================================================
  // ARCHETYPE 3: EXPOSED CUT-BANK ROOTS — 4 RADICALLY DISTINCT GEOMORPHOLOGICAL FORMS
  // ===========================================================================
  const buildCutBankRoots = (ox: number, oz: number, yaw: number, style: DeadwoodVariantIdx) => {
    const cYaw = Math.cos(yaw), sYaw = Math.sin(yaw);
    const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
      ox + lx * cYaw - lz * sYaw, ly, oz + lx * sYaw + lz * cYaw
    ];
    const dirW = (lx: number, ly: number, lz: number): [number, number, number] => [
      lx * cYaw - lz * sYaw, ly, lx * sYaw + lz * cYaw
    ];

    // Helper: Emit an organically contoured, ZERO-GRID 3D earthen bank dome/bluff that melts smoothly to y=0 on ALL sides!
    const emitEarthenBluff = (
      cxL: number, czL: number,
      radX: number, radZ: number, height: number,
      undercutFront: number
    ) => {
      const nPts = Math.round(6200 * dens * Math.max(0.55, (radX * radZ) / 4.5));
      const golden = 2.39996323;
      for (let i = 0; i < nPts; i++) {
        // Fibonacci disc + hemisphere mapping -> ZERO Cartesian rows or straight rectangular edges!
        const rf = Math.sqrt((i + 0.5) / nPts);
        const th = i * golden;
        const dx = Math.cos(th) * rf; // -1..1
        const dz = Math.sin(th) * rf; // -1..1

        const lx = cxL + dx * radX;
        const lzRaw = czL + dz * radZ;
        const nE = fbm3(lx * 0.95, 0.5, lzRaw * 0.95);
        // Smooth dome profile tapering naturally to ground at rf = 1.0!
        const dome = Math.pow(Math.max(0, 1.0 - rf * rf), 0.52);
        let ly = dome * height * (0.82 + 0.36 * nE);
        let lz = lzRaw;

        // Carve natural C-shaped undercut stream erosion into the front face (dz > 0.25)!
        let isUndercut = false;
        if (undercutFront > 0.01 && dz > 0.20) {
          const frontMask = smoothstep(0.20, 0.85, dz) * Math.max(0, 1.0 - dx * dx * 1.1);
          const yN = clamp(ly / Math.max(0.3, height), 0, 1);
          // Overhang forward near top (yN ~ 0.82), deeply recessed dark soil pocket mid-lower face (yN ~ 0.35)!
          const carve = -Math.sin(yN * Math.PI) * undercutFront * frontMask + Math.pow(yN, 2.2) * (undercutFront * 0.52) * frontMask;
          lz += carve;
          isUndercut = carve < -0.18;
        }
        if (ly < -0.04) continue;

        const [wx, wy, wz] = toW(lx, ly, lz);
        const [wnx, wny, wnz] = dirW(dx * 0.55, isUndercut ? -0.15 : mix(0.92, 0.28, rf), dz * 0.65);
        const [unx, uny, unz] = normalize3(wnx, wny, wnz);
        const strata = 0.5 + 0.5 * Math.sin(ly * 11.0 + nE * 4.5);
        const darkPocket = isUndercut ? 0.42 : 1.0;
        const n = 0.85 + rng() * 0.22;
        const r = mix(0.09, 0.24, strata) * darkPocket * n;
        const g = mix(0.065, 0.17, strata) * darkPocket * n;
        const b = mix(0.042, 0.11, strata) * darkPocket * n;
        pushPt(wx, wy, wz, unx, uny, unz, r, g, b, 0, strata > 0.5 ? 3 : 1, 0.062, 0.0, rng(), 0.48);

        // Thick mossy woodland turf blanket across upper shoulders & overhanging lip!
        if (!isUndercut && uny > 0.48 && fbm3(wx * 1.1, wy * 1.1, wz * 1.1) > 0.34 && rng() < 0.52) {
          emitVelvetMossTuft(wx, wy, wz, unx, uny, unz, 0.040, clamp(uny * 0.65 + nE * 0.45, 0.28, 1.0), false);
        }
      }
    };

    // Helper: Recursive Organic Branching Root Cascade (thick primary -> twisting secondary -> fine dangling tendrils!)
    const emitBranchingRootTree = (
      sx: number, sy: number, sz: number,
      dirX: number, dirY: number, dirZ: number,
      length: number, radStart: number,
      order: number, moss: number, flexAmt: number
    ) => {
      const segs = order === 0 ? 7 : (order === 1 ? 5 : 4);
      const segLen = length / segs;
      const pts: [number, number, number][] = [];
      let cx = sx, cy = sy, cz = sz;
      let [cdx, cdy, cdz] = normalize3(dirX, dirY, dirZ);
      pts.push(toW(cx, cy, cz));

      for (let s = 1; s <= segs; s++) {
        const t = s / segs;
        // Organic crooked root wandering + gravity pull downward!
        cdx += (rng() - 0.5) * 0.48;
        cdy += (order === 0 ? -0.22 : -0.30) + (rng() - 0.5) * 0.26;
        cdz += (rng() - 0.5) * 0.42;
        [cdx, cdy, cdz] = normalize3(cdx, clamp(cdy, -0.96, 0.35), cdz);
        cx += cdx * segLen;
        cy = Math.max(-0.04, cy + cdy * segLen);
        cz += cdz * segLen;
        pts.push(toW(cx, cy, cz));

        // Organic secondary & tertiary root forks!
        if (order < 2 && s >= 2 && s <= segs - 1 && rng() < (order === 0 ? 0.72 : 0.48)) {
          const forkSide = rng() < 0.5 ? 1 : -1;
          emitBranchingRootTree(
            cx, cy, cz,
            cdx * 0.5 + forkSide * rRange(0.45, 0.85),
            cdy * 0.6 - rRange(0.15, 0.45),
            cdz * 0.5 + rRange(-0.45, 0.45),
            length * rRange(0.42, 0.64),
            Math.max(0.016, mix(radStart, radStart * 0.32, t) * 0.68),
            order + 1, moss * 0.6, flexAmt + 0.10
          );
        }
      }
      emitGnarledRoot(pts, radStart, Math.max(0.010, radStart * 0.24), moss, order === 2 ? flexAmt : 0.0);
    };

    if (style === 1) {
      // STYLE 2: UPROOTED WINDTHROW ROOT PLATE (dramatic vertical upturned root-wad disc wall, 9054 & 9059.jpg!)
      const wadR = rRange(1.55, 1.85);
      const wadCY = wadR * 0.88;
      // Solid vertical upturned earthen root-wad wall (Fibonacci disc -> ZERO grid lines!)
      const nWad = Math.round(5200 * dens);
      for (let i = 0; i < nWad; i++) {
        const rf = Math.sqrt((i + 0.5) / nWad);
        const th = i * 2.39996323;
        const dx = Math.cos(th) * rf;
        const dy = Math.sin(th) * rf;
        const nE = fbm3(dx * 2.2, dy * 2.2, 1.3);
        const radMod = 0.82 + 0.32 * nE;
        const lx = dx * wadR * 1.15 * radMod;
        const ly = wadCY + dy * wadR * radMod;
        if (ly < -0.04) continue;
        // Thick bumpy soil & clod disc (~0.65m thick)
        const thick = (1.0 - rf * rf * 0.75) * 0.55;
        const sideSign = (i % 2 === 0) ? 1 : -1;
        const lz = sideSign * thick * (0.65 + 0.55 * nE);
        const [wx, wy, wz] = toW(lx, ly, lz);
        const [wnx, wny, wnz] = dirW(dx * 0.25, dy * 0.25, sideSign * 0.92);
        const n = 0.84 + rng() * 0.22;
        pushPt(wx, wy, wz, wnx, wny, wnz,
          mix(0.10, 0.26, nE) * n, mix(0.075, 0.19, nE) * n, mix(0.048, 0.12, nE) * n,
          0, nE > 0.5 ? 3 : 1, 0.056, 0.0, rng(), 0.48);
        if (sideSign < 0 && rng() < 0.38) {
          emitVelvetMossTuft(wx, wy, wz, wnx, wny, wnz, 0.036, 0.45 + nE * 0.45, false);
        }
      }
      // Snapped trunk stub falling backward out of the rear of the upturned root plate!
      emitGnarledRoot([
        toW(0, wadCY * 0.65, 0.05),
        toW(0.15, wadCY * 0.52, -0.95),
        toW(0.28, wadCY * 0.35, -1.95),
      ], 0.44, 0.34, 0.45, 0.0, 'bark');

      // Embedded clinging stones inside the vertical root-wad soil wall
      for (let st = 0; st < 5; st++) {
        const a = st * 1.25 + 0.4;
        const [bx, by, bz] = toW(Math.cos(a) * wadR * 0.55, wadCY + Math.sin(a) * wadR * 0.45, 0.24);
        emitMossyBoulder(bx, Math.max(0.16, by), bz, rRange(0.16, 0.28), rRange(0.14, 0.24), rRange(0.14, 0.22), 0.25);
      }

      // 15 Explosive sunburst gnarled torn roots radiating outward from the vertical root-wad face!
      for (let r = 0; r < 15; r++) {
        const a = (r / 15) * Math.PI * 2 + rRange(-0.18, 0.18);
        const sx = Math.cos(a) * 0.28;
        const sy = wadCY + Math.sin(a) * 0.28;
        emitBranchingRootTree(sx, sy, 0.26, Math.cos(a) * 0.82, Math.sin(a) * 0.72, rRange(0.25, 0.75),
          rRange(1.4, 2.2), rRange(0.10, 0.16), 0, 0.24, 0.10);
      }
      emitSwordFern(...toW(-1.35, 0.04, 0.85), 0.85, 8);
      emitSwordFern(...toW(1.40, 0.04, 0.78), 0.88, 9);
      return;
    }

    if (style === 2) {
      // STYLE 3: BOULDER-GRIPPING BANK ROOTS — Massive mossy granite river boulders strangled by muscular roots!
      emitEarthenBluff(0, -0.55, 2.6, 1.85, 1.85, 0.35);
      const b1 = toW(-0.65, 0.55, 0.62);
      const b2 = toW( 0.82, 0.48, 0.55);
      const b3 = toW( 0.08, 0.26, 1.12);
      emitMossyBoulder(b1[0], b1[1], b1[2], 0.82, 0.64, 0.74, 0.68);
      emitMossyBoulder(b2[0], b2[1], b2[2], 0.74, 0.58, 0.68, 0.62);
      emitMossyBoulder(b3[0], b3[1], b3[2], 0.52, 0.36, 0.46, 0.55);

      // Solid closed weathered moss-capped tree base perched above the boulders
      emitGnarledRoot([toW(-0.08, 1.48, -0.10), toW(-0.12, 2.05, -0.18), toW(-0.05, 2.48, -0.22)], 0.36, 0.26, 0.62, 0.0, 'bark');

      // 11 Thick muscular roots wrapping tightly over the boulder contours and plunging into damp crevices!
      for (let r = 0; r < 11; r++) {
        const ang = mix(-1.25, 1.25, r / 10) + rRange(-0.10, 0.10);
        const pts: [number, number, number][] = [];
        for (let st = 0; st <= 7; st++) {
          const sf = st / 7;
          const dist = sf * 2.15;
          const lx = -0.08 + Math.sin(ang) * dist + Math.sin(sf * 6.0 + r) * 0.10;
          const lz = -0.08 + Math.cos(ang) * dist;
          // Ride right over the boulder domes!
          const d1 = Math.hypot((lx + 0.65) / 0.88, (lz - 0.62) / 0.80);
          const d2 = Math.hypot((lx - 0.82) / 0.80, (lz - 0.55) / 0.74);
          const rockBump = Math.max(d1 < 1.0 ? Math.sqrt(1.0 - d1 * d1) * 0.68 : 0, d2 < 1.0 ? Math.sqrt(1.0 - d2 * d2) * 0.62 : 0);
          const ly = Math.max(-0.04, mix(1.62, 0.02, Math.pow(sf, 1.15)) + rockBump * 0.55);
          pts.push(toW(lx, ly, lz));
        }
        emitGnarledRoot(pts, rRange(0.11, 0.17), 0.032, 0.58, 0.0, r % 3 === 0 ? 'silver' : 'bark');
      }
      emitSwordFern(...toW(-1.45, 0.05, 0.95), 0.88, 9);
      emitSwordFern(...toW(1.48, 0.05, 0.90), 0.84, 8);
      emitSwordFern(...toW(0.05, 1.45, 0.35), 0.62, 7);
      return;
    }

    if (style === 3) {
      // STYLE 4: TWIN-CLEFT RAVINE ROOT BRIDGE (9059.jpg center V-gap!)
      emitEarthenBluff(-1.85, -0.25, 1.65, 1.75, 2.25, 0.45);
      emitEarthenBluff( 1.85, -0.25, 1.65, 1.75, 2.35, 0.45);
      // Mossy boulders in the narrow dark stream-carved gully floor
      emitMossyBoulder(...toW(-0.22, 0.22, 0.55), 0.44, 0.32, 0.38, 0.52);
      emitMossyBoulder(...toW( 0.45, 0.18, -0.15), 0.38, 0.26, 0.34, 0.48);

      // Intertwined aerial roots bridging & crisscrossing across the dark V-cleft ravine!
      for (let br = 0; br < 9; br++) {
        const yH = rRange(0.55, 1.95);
        const zOff = rRange(-0.65, 0.75);
        const sag = rRange(0.16, 0.48);
        const pts: [number, number, number][] = [];
        for (let st = 0; st <= 6; st++) {
          const sf = st / 6;
          const lx = mix(-1.45, 1.45, sf);
          const ly = yH - Math.sin(sf * Math.PI) * sag + (rng() - 0.5) * 0.08;
          const lz = zOff + Math.sin(sf * Math.PI * 1.5 + br) * 0.24;
          pts.push(toW(lx, ly, lz));
        }
        emitGnarledRoot(pts, rRange(0.06, 0.12), rRange(0.04, 0.09), 0.44, 0.08, br % 2 === 0 ? 'silver' : 'bark');
      }
      // Trailing root cascades draping down both opposing ravine walls
      for (let r = 0; r < 10; r++) {
        const side = (r % 2 === 0) ? -1 : 1;
        emitBranchingRootTree(side * rRange(0.85, 1.55), rRange(1.35, 2.05), rRange(-0.45, 0.75),
          -side * 0.48, -0.82, rRange(0.15, 0.55), rRange(1.2, 1.85), rRange(0.07, 0.12), 0, 0.42, 0.16);
      }
      emitSwordFern(...toW(-1.15, 0.05, 1.05), 0.84, 8);
      emitSwordFern(...toW( 1.18, 0.05, 1.02), 0.88, 9);
      emitSwordFern(...toW(-1.55, 1.95, 0.25), 0.66, 7);
      emitSwordFern(...toW( 1.58, 2.02, 0.20), 0.68, 7);
      return;
    }

    // STYLE 1 (Default): UNDERCUT STREAM-BEND CURTAIN — Solid 3D Eroded Earth Bluff + Hierarchical Root Curtains!
    emitEarthenBluff(0, -0.35, 2.65, 1.85, 2.25, 0.82);

    // Embedded wet river cobbles along the eroded stream-bank toe & hollow floor
    for (let st = 0; st < 5; st++) {
      const [bx, by, bz] = toW(rRange(-1.6, 1.6), rRange(0.12, 0.34), rRange(0.35, 1.05));
      emitMossyBoulder(bx, by, bz, rRange(0.22, 0.38), rRange(0.16, 0.28), rRange(0.20, 0.34), 0.42);
    }

    // Solid weathered moss-draped tree base crowning the undercut bank (closed, NOT a hollow chimney!)
    const stubBase = toW(-0.22, 1.95, -0.15);
    const stubTop = toW(-0.14, 2.95, -0.25);
    emitGnarledRoot([stubBase, toW(-0.20, 2.45, -0.20), stubTop], 0.34, 0.22, 0.58, 0.0, 'bark');
    // Cap stub top cleanly with dark splintered wood
    for (let ir = 0; ir <= 5; ir++) {
      const rr = (ir / 5) * 0.21;
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * Math.PI * 2;
        pushPt(stubTop[0] + Math.cos(a) * rr, stubTop[1] + (rng() - 0.5) * 0.05, stubTop[2] + Math.sin(a) * rr,
          0, 1, 0, 0.34, 0.22, 0.12, 0, 7, 0.042, 0, rng(), 0.62);
      }
    }

    // 10 Organic Hierarchical Branching Root Curtains (thick sinuous primaries forking into twisted secondaries & dangling tendrils!)
    for (let r = 0; r < 10; r++) {
      const startX = mix(-1.75, 1.75, r / 9) + rRange(-0.16, 0.16);
      const edgeF = Math.sqrt(Math.max(0.12, 1.0 - (startX / 2.65) * (startX / 2.65)));
      const startY = 2.12 * Math.pow(edgeF, 0.55) - rRange(0.05, 0.26);
      const startZ = 0.72 * edgeF + rRange(0.05, 0.25);
      emitBranchingRootTree(
        startX, startY, startZ,
        rRange(-0.36, 0.36), -0.82, rRange(0.32, 0.72),
        rRange(1.75, 2.45) * edgeF,
        rRange(0.085, 0.15),
        0, 0.44, 0.18
      );
    }

    // Lush Woodland Sword Ferns framing the bank crevices & mossy top lip
    for (const [fx, fy, fz, fs] of [
      [-1.55, 0.05, 1.15, 0.86],
      [ 1.48, 0.05, 1.12, 0.90],
      [-0.95, 1.98, 0.38, 0.66],
      [ 1.05, 1.92, 0.32, 0.70],
    ] as [number, number, number, number][]) {
      emitSwordFern(...toW(fx, fy, fz), fs, 8);
    }
  };

  // ===========================================================================
  // Assemble Requested View + Selected Variant
  // ===========================================================================
  let centerX = 0, centerY = 1.15, centerZ = 0, radius = 4.5;
  let hollowTarget: [number, number, number] = [0, 0.9, 0];
  let hollowYaw = 0.2;

  if (view === 'log') {
    buildFallenNurseLog(0, 0, 0.18, variant);
    centerX = 0; centerY = variant === 1 ? 1.35 : 0.80; centerZ = 0; radius = 3.9;
    hollowTarget = [-2.5, 0.65, -0.45];
    hollowYaw = -1.22;
  } else if (view === 'stump') {
    buildHollowStump(0, 0, 0.0, variant);
    centerX = 0; centerY = variant === 2 ? 0.95 : 1.45; centerZ = 0; radius = 2.8;
    hollowTarget = [0.0, variant === 2 ? 0.95 : 1.05, 0.0];
    hollowYaw = 0.35;
  } else if (view === 'roots') {
    buildCutBankRoots(0, 0, 0.0, variant);
    centerX = 0; centerY = 1.25; centerZ = 0.20; radius = 3.2;
    hollowTarget = [0.0, 1.10, 0.45];
    hollowYaw = 0.06;
  } else {
    // Cohesive 3-piece Deadwood & Timber Forest Clearing Showcase (cycles all 4 sets!)
    buildFallenNurseLog(-2.65, 1.05, 0.26, variant);
    buildHollowStump(3.35, 0.65, -0.42, variant);
    buildCutBankRoots(0.25, -3.35, 0.06, variant);
    centerX = 0.25; centerY = 1.25; centerZ = -0.35; radius = 6.0;
    hollowTarget = [-4.9, 0.65, 0.25];
    hollowYaw = -1.16;
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / DEADWOOD_ASCII_STRIDE,
    centerX,
    centerY,
    centerZ,
    radius,
    hollowTarget,
    hollowYaw,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Forest Clearing Sky, Damp Mossy Floor & Pure 3D ASCII Deadwood!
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

  // Rich damp forest floor: humus duff, needle litter & velvet moss patches (9053, 9056, 9060.jpg!)
  vec3 dampDuff = mix(vec3(0.095, 0.065, 0.036), vec3(0.20, 0.13, 0.065), n2 * 0.65 + fibers * 0.35);
  vec3 mossFloor = mix(vec3(0.055, 0.21, 0.042), vec3(0.16, 0.34, 0.065), n1 * 0.6 + fibers * 0.4);
  vec3 col = mix(dampDuff, mossFloor, smoothstep(0.36, 0.78, n1));

  vec3 autLeaves = mix(vec3(0.32, 0.18, 0.05), vec3(0.54, 0.30, 0.05), n2);
  col = mix(col, autLeaves, aut * 0.62);
  col = mix(col, vec3(0.15, 0.14, 0.10), win * 0.55);

  col = mix(col, vec3(0.84, 0.89, 0.96), uSnow * smoothstep(0.22, 0.80, n1 * 0.5 + 0.45) * 0.88);
  col *= mix(1.0, 0.70, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  float dapple = 0.70 + 0.30 * smoothstep(0.35, 0.75, noise2(vWorldPos.xz * 0.65 + vec2(3.1, -2.4)));
  float contactAo = 1.0 - (1.0 - smoothstep(1.2, 6.8, r)) * 0.34;

  vec3 lit = col * (uSkyCol * 0.42 * contactAo + uSunCol * max(L.y, 0.0) * 0.92 * dapple);
  float edgeFade = smoothstep(16.0, 29.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.82));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.80, 0.24 + fibers * 0.3, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Deadwood, Velvet Moss, Ferns & Bracket Fungi Shader ---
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
  vSatin = (kind < 0.5 || kind > 2.5) ? clamp(variant, 0.34, 0.84) : 0.56;

  // --- 1. SEASONAL WOODLAND RESPONSE ---
  float aut = smoothstep(0.50, 0.72, uSeason) * (1.0 - smoothstep(0.86, 0.96, uSeason));
  float win = clamp(smoothstep(0.76, 0.92, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 1.5 && kind < 2.5) {
    // Woodland sword ferns & evergreen nurse sapling needles
    vec3 bronze = mix(vec3(0.46, 0.30, 0.08), vec3(0.32, 0.18, 0.06), pSeed);
    albedo = mix(albedo, bronze, aut * 0.62);
    albedo = mix(albedo, vec3(0.18, 0.22, 0.10), win * 0.45);
  } else if (kind > 0.5 && kind < 1.5) {
    // Velvet sheet moss deepens & glows lush emerald in Rain, stays rich green year-round!
    albedo = mix(albedo, albedo * vec3(1.04, 1.14, 0.90), uWet * 0.45);
    albedo = mix(albedo, albedo * vec3(0.86, 0.88, 0.80), win * 0.30);
  }

  // --- 2. GENTLE BREEZE SWAY ON FERNS, SAPLING & DANGLING ROOT TENDRILS ---
  if (flex > 0.001) {
    float ph = pos.x * 1.1 + pos.z * 0.9 + pos.y * 0.7;
    float gust = sin(uTime * (1.8 + uWind * 2.2) + ph) * 0.65
               + sin(uTime * (3.4 + uWind * 2.8) + ph * 1.7) * 0.35;
    float sway = gust * (0.022 + uWind * 0.14) * flex;
    pos.x += sway;
    pos.z += sway * 0.6;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.64 : 0.84), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.28, 0.76, N.y);
  albedo = mix(albedo, vec3(0.93, 0.96, 1.00), snowCoat * 0.90);

  // --- 3. SOFT WOODLAND SUNLIGHT & DEEP HOLLOW CAVITY RELIEF ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.44) / 1.44, 0.0, 1.0);
  float isFern = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float sss = isFern * pow(clamp(dot(-L, V), 0.0, 1.0), 2.6) * 0.28 * max(L.y + 0.22, 0.0);

  vec3 hemi = mix(vec3(0.038, 0.042, 0.034), uSkyCol * 0.42 + vec3(0.06, 0.07, 0.05), N.y * 0.5 + 0.5) * 0.46;
  vec3 direct = uSunCol * (ndl * 0.90 + wrapNdl * 0.18);
  vec3 lit = albedo * (hemi + direct) + albedo * vec3(0.30, 0.52, 0.16) * sss * uSunCol;

  lit = lit / (lit + vec3(0.78));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.35);
  float maxPx = (kind < 0.5 || kind > 2.5) ? 46.0 : 30.0;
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
      // Plush continuous velvet moss tufts
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.40) discard;
      vec3 bgCell = vColor * 0.72;
      vec3 fgCell = min(vColor * 1.16 + vec3(0.014), vec3(1.0));
      outColor = vec4(mix(bgCell, fgCell, smoothstep(0.26, 0.72, ink)), 1.0);
    } else {
      // Crisp ASCII cutout on fern pinnae & miniature conifer needles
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
  private orbitDist = 11.4;
  private orbitTarget: [number, number, number] = [0.25, 1.25, -0.35];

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
    variant: 0,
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
    this.cloud = generateDeadwoodTimber(this.state.seed, this.state.view, this.state.variant);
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

  public regenerate(newSeed?: number, newView?: DeadwoodAssetView, newVariant?: DeadwoodVariantIdx): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    if (typeof newVariant === 'number') this.state.variant = newVariant;
    this.cloud = generateDeadwoodTimber(this.state.seed, this.state.view, this.state.variant);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    const nextVar = ((this.state.variant + 1) % 4) as DeadwoodVariantIdx;
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view, nextVar);
  }

  public setView(view: DeadwoodAssetView): void {
    this.regenerate(this.state.seed, view, this.state.variant);
  }

  public setVariant(variant: DeadwoodVariantIdx): void {
    this.regenerate(this.state.seed, this.state.view, variant);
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
      this.orbitYaw = this.state.view === 'log' ? -0.58 : (this.state.view === 'roots' ? 0.14 : 0.34);
      this.orbitPitch = 0.22;
      this.orbitDist = r * 1.95;
    } else if (preset === 'hollow') {
      this.orbitTarget = [...this.cloud.hollowTarget];
      this.orbitYaw = this.cloud.hollowYaw;
      this.orbitPitch = 0.08;
      this.orbitDist = 3.4;
    } else if (preset === 'moss') {
      this.orbitTarget = [cx, cy + 0.15, cz];
      this.orbitYaw = 0.68;
      this.orbitPitch = 0.36;
      this.orbitDist = Math.max(2.6, r * 0.90);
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
