// PIXELASCIILL Asset Workshop — 5. Ferns, Mosses, Lichens & Climbing Vines — Mosses: 1. Cushion Moss
// Cushion Moss (Leucobryum glaucum / Dicranum / Grimmia — velvety bright-lime dome pillows on damp soil hollows & shady stones)
// 100% Pure 3D ASCII Ultra-Hyper-Realistic Botanical Bryophyte Engine (PURE_3D_ASCII_BOTANICAL_GUIDE.md):
//   - Zero polygon meshes on soil humus, twigs, pine needles, shaded stones, moss cores, radiating shoots, setae & dew:
//     15-float (60-byte) stride Pure 3D ASCII point cloud, shared 16-glyph botanical atlas
//     ('@#WM%&H|*+~:INv^'), dual-layer velvety dome construction (deep dark-emerald solid inner core
//     wrapped in thousands of tightly packed radiating 3-point pointed gametophyte micro-shoots!),
//     luminous fuzzy backlit velvet rim halo, delicate coppery-red sporophyte setae & nodding spore
//     capsules, angular fractured shaded granite/slate stones, damp woodland humus twigs & needles,
//     and resilient evergreen bryophyte phenology!
//   - Botanical Anatomy (matching reference photos 9458-9467.jpg):
//       * Velvety Bright-Lime Dome Pillows (0.14–0.52 m wide x 0.06–0.22 m high): Sculpted hemispherical
//         and multi-lobed cushions built from dense radiating spiky micro-shoots (NOT smooth green balls!).
//         Deep shadowed forest-emerald in the tight creases between shoots and pillows, grading cleanly
//         to luminous bright-lime and chartreuse-yellow on sunlit dome crests with a soft backlit
//         velvet fuzz halo (9458, 9459, 9461, 9464, 9465.jpg).
//       * Delicate Sporophyte Setae & Spore Capsules (9463.jpg): Hair-thin coppery-reddish stalks
//         arising from mature cushions topped with tiny tilted russet-amber capsules (peak Spring).
//       * Damp Soil Hollows & Shady Stones (9458, 9460, 9462, 9466, 9467.jpg): Dark moist woodland
//         humus speckled with fallen twigs, bark chips & pine needles, plus angular fractured wet
//         grey/charcoal stream and woodland stones with bright-lime pillows wedged into crevices.
//   - 4 Distinct Cushion Moss Forms (+ Cleanly Spaced All 4 Pillows Showcase):
//       1. Soil Hollow (Default): Classic hero velvety bright-lime dome pillow + daughter pillows in damp woodland humus with twigs & pine needles (9458, 9461, 9462.jpg).
//       2. Shady Stones: Bright-lime & chartreuse cushion pillows wedged snugly between angular wet grey/charcoal stones (9460, 9463, 9467.jpg).
//       3. Hummock Colony: Undulating multi-pillow colony of tightly abutting bright-lime velvety domes separated by deep emerald valleys (9464, 9466.jpg).
//       4. Spore Cushions: Sculpted stone-edge cushions crowned with delicate coppery-red sporophyte setae & nodding spore capsules (9463, 9465.jpg).

export type CushionMossView = 'all' | 'soil' | 'stones' | 'hummock' | 'spores';
export type CushionMossWeather = 'clear' | 'breeze' | 'storm' | 'rain' | 'snow';
export type CushionMossTimePreset = 'dawn' | 'noon' | 'golden' | 'night';
export type CushionMossCamPreset = 'hero' | 'macro' | 'low' | 'top';
export type CushionMossAsciiMode = 'ultra' | 'pixel' | 'cinema';

export interface CushionMossLabState {
  seed: number;
  view: CushionMossView;
  seasonPhase: number;
  autoCycle: boolean;
  weather: CushionMossWeather;
  timePreset: CushionMossTimePreset;
  camPreset: CushionMossCamPreset;
  asciiMode: CushionMossAsciiMode;
  foliageOnly: boolean;
  pointCount: number;
  pillowCount: number;
  fps: number;
}

// 15 floats (60 bytes) per Pure 3D ASCII point — exact guide standard!
//   loc0: aPos   (vec3) -> x, y, z
//   loc1: aNorm  (vec3) -> nx, ny, nz
//   loc2: aColor (vec3) -> r, g, b
//   loc3: aAttr  (vec4) -> kind:
//                          0 = angular shaded stones (variant < 0.55) & damp humus twigs / pine needles / bark chips (>= 0.55)
//                          1 = solid dark forest-emerald inner cushion core (prevents any see-through gaps!)
//                          2 = radiating velvety bright-lime gametophyte micro-shoots (variant: 0=deep base -> 1=fuzzy luminous tip!)
//                          3 = delicate coppery-red sporophyte setae & nodding russet spore capsules (peak Spring 0.08..0.52)
//                          4 = glistening micro dew-beads resting on velvety cushion crests (visible in damp/clear morning light!)
//                          glyphId(0..15), size(m), flex(0..1)
//   loc4: aLife  (vec2) -> phenoSeed(0..1), variant(0..1)
export const CUSHION_MOSS_STRIDE = 15;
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

export interface GeneratedCushionMossCloud {
  data: Float32Array;
  pointCount: number;
  pillowCount: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  macroTarget: [number, number, number];
}

export function generateCushionMoss(seed: number, view: CushionMossView): GeneratedCushionMossCloud {
  const rng = createRng(seed ^ 0x4b8f29c3);
  const rRange = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const buf: number[] = [];
  let pillowCount = 0;

  // Plush tactile velvety shoot pile solo (~68k-98k pts), silky 60 FPS in All 4 Pillows (~92k pts)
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
  // 1. ANGULAR FRACTURED SHADY STONES & DAMP WOODLAND SOIL LITTER (9458, 9460, 9461, 9467.jpg!)
  // ===========================================================================
  const emitShadyStone = (
    cx: number, cy: number, cz: number,
    hx: number, hy: number, hz: number,
    yaw: number, budget: number, paleGranite: boolean
  ) => {
    const nPts = Math.max(380, Math.round(budget * dens));
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);

    const topArea = (2 * hx) * (2 * hz);
    const sideXArea = (2 * hz) * hy * 2;
    const sideZArea = (2 * hx) * hy * 2;
    const totalArea = topArea + sideXArea + sideZArea;
    const pTop = topArea / totalArea;
    const pSideX = (topArea + sideXArea) / totalArea;

    for (let i = 0; i < nPts; i++) {
      const sel = rng();
      let lx = 0, ly = 0, lz = 0;
      let lnx = 0, lny = 1, lnz = 0;

      if (sel < pTop) {
        const u = rng() * 2.0 - 1.0;
        const v = rng() * 2.0 - 1.0;
        lx = u * hx;
        lz = v * hz;
        const edge = Math.max(Math.abs(u), Math.abs(v));
        const bevel = smoothstepJS(0.68, 1.0, edge) * hy * 0.30;
        ly = hy - bevel;
        lnx = u * smoothstepJS(0.68, 1.0, edge) * 0.50;
        lny = 1.0;
        lnz = v * smoothstepJS(0.68, 1.0, edge) * 0.50;
      } else if (sel < pSideX) {
        const sgn = rng() < 0.5 ? -1.0 : 1.0;
        const v = rng() * 2.0 - 1.0;
        const h = rng();
        lx = sgn * hx * mix(1.06, 0.86, h);
        ly = h * hy * 0.92;
        lz = v * hz;
        lnx = sgn; lny = 0.16; lnz = 0.0;
      } else {
        const sgn = rng() < 0.5 ? -1.0 : 1.0;
        const u = rng() * 2.0 - 1.0;
        const h = rng();
        lx = u * hx;
        ly = h * hy * 0.92;
        lz = sgn * hz * mix(1.06, 0.86, h);
        lnx = 0.0; lny = 0.16; lnz = sgn;
      }

      const nMacro = fbm3((cx + lx) * 3.0, (cy + ly) * 3.4, (cz + lz) * 3.0);
      const nFine  = fbm3((cx + lx) * 8.2 + 2.7, (cy + ly) * 8.2, (cz + lz) * 8.2 - 1.9);
      const disp = (nMacro - 0.5) * 0.11 + (nFine - 0.5) * 0.036;
      lx += lnx * disp;
      ly += lny * disp * 0.50;
      lz += lnz * disp;

      const wx = cx + lx * cyaw - lz * syaw;
      const wy = cy + ly;
      const wz = cz + lx * syaw + lz * cyaw;
      if (wy < -0.015) continue;

      const [nx, ny, nz] = normalize3(
        lnx * cyaw - lnz * syaw + (nFine - 0.5) * 0.25,
        Math.max(0.10, lny + (nFine - 0.5) * 0.18),
        lnx * syaw + lnz * cyaw + (nFine - 0.5) * 0.25
      );

      // Wet dark-granite / speckled grey woodland stone (9460, 9463, 9467.jpg!)
      const speckle = hash3(Math.floor(wx * 55), Math.floor(wy * 55), Math.floor(wz * 55));
      const baseVal = paleGranite
        ? mix(0.24, 0.54, nFine * 0.50 + nMacro * 0.35 + speckle * 0.15)
        : mix(0.10, 0.28, nFine * 0.52 + nMacro * 0.33 + speckle * 0.15);
      const hAO = mix(0.58, 1.06, clamp(wy / Math.max(0.08, hy), 0.0, 1.0));
      const st = baseVal * hAO;
      // Subtle iron-warmth flecks on wet granite like 9460.jpg
      const warmFleck = (speckle > 0.86 && !paleGranite) ? 1.18 : 1.0;
      pushPt(wx, wy, wz, nx, ny, nz,
        st * 0.96 * warmFleck, st * 0.96, st * 0.99 / warmFleck,
        0, 2, rRange(0.014, 0.021), 0.0, rng(), paleGranite ? 0.25 : 0.42);
    }
  };

  // Damp woodland soil hollow litter: dark twigs, pine needles, bark chips & fallen leaf flecks (9458, 9461, 9462, 9466.jpg!)
  const emitSoilHollowLitter = (cx: number, cz: number, rad: number, budget: number) => {
    const nItems = Math.max(80, Math.round(budget * dens));
    const golden = 2.39996323;
    for (let i = 0; i < nItems; i++) {
      const rf = Math.pow((i + rng()) / nItems, 0.56);
      const a = i * golden + (rng() - 0.5) * 0.70;
      const wx = cx + Math.cos(a) * rad * rf * 1.05;
      const wz = cz + Math.sin(a) * rad * rf * 1.05;
      const hue = rng();

      if (i % 4 === 0) {
        // Continuous weathered brown twig / pine needle resting in the soil hollow
        const dir = rng() * Math.PI * 2;
        const ca = Math.cos(dir), sa = Math.sin(dir);
        const isNeedle = (i % 8 === 0);
        const len = isNeedle ? rRange(0.08, 0.16) : rRange(0.14, 0.34);
        const segs = isNeedle ? 10 : 16;
        for (let k = 0; k < segs; k++) {
          const t = k / (segs - 1);
          pushPt(wx + ca * (t * len), 0.005 + Math.sin(t * Math.PI) * (isNeedle ? 0.006 : 0.012), wz + sa * (t * len),
            ca * 0.12, 0.98, sa * 0.12,
            isNeedle ? mix(0.24, 0.36, hue) : mix(0.14, 0.26, hue),
            isNeedle ? mix(0.14, 0.22, hue) : mix(0.085, 0.155, hue),
            isNeedle ? mix(0.045, 0.08, hue) : mix(0.035, 0.065, hue),
            0, 7, isNeedle ? 0.0055 : 0.0095, 0.0, rng(), 0.78);
        }
      } else {
        // Dark moist humus clods, fallen oak leaf flecks & tiny bark chips (9458, 9462.jpg!)
        for (let p = 0; p < 3; p++) {
          const pa = p * 2.1 + hue * 6.0;
          const pr = p === 0 ? 0.0 : rRange(0.009, 0.020);
          const isLeafChip = (i % 5 === 1);
          pushPt(wx + Math.cos(pa) * pr, 0.004 + (isLeafChip ? 0.004 : 0.0), wz + Math.sin(pa) * pr,
            0.08, 0.99, 0.08,
            isLeafChip ? mix(0.22, 0.34, hue) : mix(0.075, 0.15, hue),
            isLeafChip ? mix(0.11, 0.18, hue) : mix(0.052, 0.10, hue),
            isLeafChip ? mix(0.038, 0.068, hue) : mix(0.026, 0.050, hue),
            0, 3, rRange(0.010, 0.016), 0.0, rng(), 0.72);
        }
      }
    }
  };

  // ===========================================================================
  // 2. VELVETY BRIGHT-LIME CUSHION MOSS DOME PILLOW (CORE + RADIATING SPIKY MICRO-SHOOTS + SETAE + DEW!)
  //    (Exact botanical geometry of 9458, 9459, 9461, 9463, 9464, 9465.jpg!)
  // ===========================================================================
  const emitCushionPillow = (
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    shootBudget: number, limeWarmth: number,
    withSpores: boolean, withDew: boolean
  ) => {
    pillowCount++;
    const pSeed = rng();
    const golden = 2.39996323;
    const lobePhase = rng() * Math.PI * 2;
    const lobeFreq = rng() < 0.5 ? 3.0 : 4.0;
    const lobeAmp = rRange(0.06, 0.14);

    // Helper: evaluate organic multi-lobed pillow surface point & outward normal
    const evalDome = (phi: number, theta: number): {
      px: number; py: number; pz: number;
      nx: number; ny: number; nz: number;
      microBump: number;
    } => {
      const sinP = Math.sin(phi), cosP = Math.cos(phi);
      const sx = sinP * Math.cos(theta);
      const sz = sinP * Math.sin(theta);

      // Gentle organic multi-lobed cushion contour + velvety micro-hummock ripples
      const lobe = 1.0 + lobeAmp * Math.sin(theta * lobeFreq + lobePhase) * sinP;
      const hummock = fbm3(cx + sx * 3.2, cy + cosP * 3.2, cz + sz * 3.2);
      const rScale = lobe * (0.90 + 0.20 * hummock);
      // Plump tucked-in dome profile (steep plush sides curving into a soft rounded pillow crown! 9459.jpg)
      const sy = Math.pow(Math.max(0.0, cosP), 0.76);
      const px = cx + sx * rx * rScale;
      const py = cy + sy * ry * (0.90 + 0.22 * hummock);
      const pz = cz + sz * rz * rScale;

      const [nx, ny, nz] = normalize3(
        sx / Math.max(0.06, rx),
        Math.max(0.12, sy / Math.max(0.04, ry)),
        sz / Math.max(0.06, rz)
      );
      return { px, py, pz, nx, ny, nz, microBump: hummock };
    };

    // 1. Solid Dark Forest-Emerald Inner Cushion Core (sits slightly inside the velvety pile -> zero see-through holes!)
    const corePts = Math.max(220, Math.round(shootBudget * 0.24 * dens));
    for (let i = 0; i < corePts; i++) {
      const u = (i + rng()) / corePts;
      const phi = Math.acos(clamp(1.0 - u * 0.98, 0.02, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.28;
      const d = evalDome(phi, theta);
      const inset = 0.88;
      const wx = cx + (d.px - cx) * inset;
      const wy = cy + (d.py - cy) * inset;
      const wz = cz + (d.pz - cz) * inset;
      const sh = mix(0.28, 0.72, d.ny * 0.7 + d.microBump * 0.3);
      pushPt(wx, wy, wz, d.nx, d.ny, d.nz,
        0.015 * sh, 0.145 * sh, 0.010 * sh,
        1, 0, rRange(0.016, 0.024) * clamp(rx * 3.2, 0.7, 1.35), 0.0, pSeed, 0.08);
    }

    // 2. Dense Radiating Velvety Bright-Lime Gametophyte Micro-Shoots (3 points per shoot: deep dark base -> emerald stem -> pointed luminous lime tip! 9458, 9459, 9465.jpg!)
    const nShoots = Math.max(420, Math.round(shootBudget * dens));
    const shootLenBase = clamp(Math.min(rx, rz) * 0.14, 0.016, 0.034);
    for (let i = 0; i < nShoots; i++) {
      const u = (i + rng()) / nShoots;
      // Cover full dome right down to the tucked-in skirt edge!
      const phi = Math.acos(clamp(1.0 - u * 1.02, -0.02, 1.0));
      const theta = i * golden + (rng() - 0.5) * 0.34;
      const d = evalDome(phi, theta);
      if (d.py < cy - 0.008) continue;

      // Phototropic upward + radial splay: shoots radiate outward like plush bristles while angling gently skyward (9458, 9459.jpg!)
      const jx = (rng() - 0.5) * 0.36;
      const jy = rRange(0.08, 0.34);
      const jz = (rng() - 0.5) * 0.36;
      const [dx, dy, dz] = normalize3(d.nx + jx, d.ny + jy, d.nz + jz);
      const sLen = shootLenBase * rRange(0.74, 1.28);
      const hue = rng();

      // Sunlit dome crest vs. shaded skirt AO (gives dramatic 3D pillow volume & deep creases between cushions! 9464.jpg)
      const domeElev = clamp((d.py - cy) / Math.max(0.03, ry), 0.0, 1.0);
      const skirtAO = mix(0.42, 1.18, Math.pow(domeElev, 0.55)) * mix(0.84, 1.14, d.microBump);

      for (let k = 0; k < 3; k++) {
        const kt = k / 2.0; // 0 = recessed dark shoot base, 0.5 = mid emerald, 1.0 = fuzzy luminous bright-lime pointed tip!
        const px = d.px + dx * (kt * sLen);
        const py = Math.max(0.004, d.py + dy * (kt * sLen));
        const pz = d.pz + dz * (kt * sLen);

        // Rich velvety color gradient: deep forest-emerald crevice -> vibrant apple-lime -> glowing chartreuse-yellow fuzzy tip!
        const shootAO = mix(0.34, 1.16, Math.pow(kt, 0.72)) * skirtAO;
        const tipGlow = kt * kt;
        const r = mix(0.024, mix(0.24, 0.42, limeWarmth), tipGlow * 0.78 + domeElev * 0.22) * (0.88 + hue * 0.22) * shootAO;
        const g = mix(0.20,  mix(0.62, 0.72, limeWarmth), kt * 0.72 + domeElev * 0.28) * (0.90 + hue * 0.18) * shootAO;
        const b = mix(0.012, 0.058, tipGlow * 0.65) * shootAO;

        const ptRad = mix(0.0088, 0.0052, kt) * clamp(rx * 2.8, 0.75, 1.25);
        // glyphId: 3 ('W') solid base, 14 ('v') / 15 ('^') crisp pointed spiky moss shoot tips!
        const gId = k === 0 ? 3 : (k === 1 ? 14 : 15);
        pushPt(px, py, pz, dx, Math.max(0.20, dy), dz, r, g, b,
          2, gId, ptRad, kt * 0.12, pSeed, clamp(kt * 0.75 + domeElev * 0.25, 0.0, 1.0));
      }
    }

    // 3. Delicate Coppery-Red Sporophyte Setae & Tiny Nodding Spore Capsules (exact 9463.jpg!)
    if (withSpores) {
      const nSpores = Math.max(8, Math.round(32 * Math.sqrt(dens)));
      for (let s = 0; s < nSpores; s++) {
        const u = (s + rng()) / nSpores;
        const phi = Math.acos(clamp(1.0 - u * 0.80, 0.18, 1.0));
        const theta = s * golden * 1.3 + rng() * 0.6;
        const d = evalDome(phi, theta);
        const setaLen = rRange(0.042, 0.088);
        const leanA = theta + rRange(-0.4, 0.4);
        const lean = rRange(0.15, 0.42);
        const [sx, sy, sz] = normalize3(d.nx * 0.5 + Math.cos(leanA) * lean, 0.95, d.nz * 0.5 + Math.sin(leanA) * lean);

        let tipX = d.px, tipY = d.py, tipZ = d.pz;
        const segs = 10;
        for (let k = 0; k < segs; k++) {
          const kt = k / (segs - 1);
          const arch = Math.sin(kt * Math.PI * 0.8) * 0.008;
          tipX = d.px + sx * (kt * setaLen) + Math.cos(leanA) * arch;
          tipY = d.py + sy * (kt * setaLen) - kt * kt * 0.012;
          tipZ = d.pz + sz * (kt * setaLen) + Math.sin(leanA) * arch;
          // Hair-thin coppery-russet seta stalk
          pushPt(tipX, tipY, tipZ, sx * 0.3, 0.95, sz * 0.3,
            mix(0.42, 0.58, kt), mix(0.18, 0.24, kt), mix(0.06, 0.08, kt),
            3, 7, 0.0032, kt * 0.45, pSeed, 0.25);
        }
        // Tiny nodding oval russet-amber spore capsule + pointed calyptra beak at tip (9463.jpg!)
        for (let c = 0; c < 4; c++) {
          const cf = c / 3.0;
          const cx0 = tipX + Math.cos(leanA) * (cf * 0.012);
          const cy0 = tipY - cf * 0.006;
          const cz0 = tipZ + Math.sin(leanA) * (cf * 0.012);
          pushPt(cx0, cy0, cz0, Math.cos(leanA) * 0.4, 0.85, Math.sin(leanA) * 0.4,
            mix(0.46, 0.68, cf), mix(0.24, 0.42, cf), mix(0.06, 0.12, cf),
            3, 3, mix(0.0072, 0.0040, cf), 0.48, pSeed, 0.85);
        }
      }
    }

    // 4. Subtle Glistening Micro Dew-Drops perched on Velvet Crest (exact 9465.jpg!)
    if (withDew) {
      const nDew = Math.max(4, Math.round(14 * Math.sqrt(dens)));
      for (let w = 0; w < nDew; w++) {
        const u = (w + rng()) / nDew;
        const phi = Math.acos(clamp(1.0 - u * 0.55, 0.42, 1.0));
        const theta = w * golden * 2.1 + rng();
        const d = evalDome(phi, theta);
        const wx = d.px + d.nx * (shootLenBase * 0.92);
        const wy = d.py + d.ny * (shootLenBase * 0.92);
        const wz = d.pz + d.nz * (shootLenBase * 0.92);
        pushPt(wx, wy, wz, d.nx, d.ny, d.nz,
          0.72, 0.92, 0.68,
          4, 0, rRange(0.0045, 0.0078), 0.08, pSeed, rng());
      }
    }
  };

  // ===========================================================================
  // 3. ASSEMBLE THE 4 DISTINCT CUSHION MOSS FORMS!
  // ===========================================================================
  const buildSoilHollowPatch = (cx: number, cz: number) => {
    // Classic velvety bright-lime dome pillow + daughter pillows in damp woodland humus hollow (9458, 9461, 9462.jpg!)
    emitSoilHollowLitter(cx, cz, 1.05, 520);

    // Centerpiece hero plump bright-lime dome pillow
    emitCushionPillow(cx,        0.00, cz,        0.34, 0.17, 0.31, 6800, 0.55, true,  true);
    // Snug companion daughter pillows clustering organically around the hollow
    emitCushionPillow(cx - 0.34, 0.00, cz + 0.18, 0.21, 0.11, 0.19, 3200, 0.68, false, true);
    emitCushionPillow(cx + 0.32, 0.00, cz - 0.16, 0.23, 0.12, 0.20, 3400, 0.45, true,  false);
    emitCushionPillow(cx + 0.14, 0.00, cz + 0.32, 0.16, 0.08, 0.15, 2100, 0.72, false, true);
    emitCushionPillow(cx - 0.22, 0.00, cz - 0.30, 0.18, 0.09, 0.17, 2300, 0.40, false, false);
  };

  const buildShadyStonesPatch = (cx: number, cz: number) => {
    // Bright-lime & golden-chartreuse cushion pillows wedged snugly between angular wet shaded stones (9460, 9463, 9467.jpg!)
    emitSoilHollowLitter(cx, cz, 1.02, 260);
    // Angular wet grey & dark charcoal woodland stones framing damp crevices
    emitShadyStone(cx - 0.38, -0.01, cz - 0.30, 0.38, 0.20, 0.30,  0.38, 2800, false);
    emitShadyStone(cx + 0.40, -0.01, cz - 0.26, 0.34, 0.17, 0.28, -0.45, 2400, true);
    emitShadyStone(cx + 0.32, -0.01, cz + 0.34, 0.30, 0.14, 0.24,  0.72, 1900, false);
    emitShadyStone(cx - 0.36, -0.01, cz + 0.32, 0.28, 0.13, 0.24, -0.22, 1800, true);

    // Bright velvety pillows wedged right into the shaded stone seams & perched on damp shoulders!
    emitCushionPillow(cx - 0.02, 0.02, cz - 0.02, 0.28, 0.14, 0.24, 5200, 0.76, true,  true);
    emitCushionPillow(cx - 0.30, 0.14, cz - 0.22, 0.20, 0.09, 0.18, 2800, 0.85, false, true);
    emitCushionPillow(cx + 0.28, 0.11, cz - 0.16, 0.18, 0.08, 0.16, 2500, 0.62, true,  false);
    emitCushionPillow(cx + 0.08, 0.01, cz + 0.34, 0.20, 0.10, 0.17, 2700, 0.72, false, true);
    emitCushionPillow(cx - 0.34, 0.09, cz + 0.26, 0.15, 0.07, 0.14, 1900, 0.55, false, false);
  };

  const buildHummockColonyPatch = (cx: number, cz: number) => {
    // Undulating multi-pillow colony of 11 tightly abutting bright-lime velvety domes separated by deep emerald creases (9464, 9466.jpg!)
    emitSoilHollowLitter(cx, cz, 1.12, 340);

    const pillows: Array<[number, number, number, number, number, number]> = [
      [ 0.00,  0.00, 0.32, 0.17, 0.29, 0.52],
      [-0.38, -0.18, 0.26, 0.14, 0.24, 0.65],
      [ 0.36, -0.16, 0.27, 0.15, 0.24, 0.42],
      [-0.22,  0.32, 0.25, 0.13, 0.22, 0.72],
      [ 0.28,  0.28, 0.24, 0.13, 0.22, 0.58],
      [-0.04, -0.40, 0.24, 0.12, 0.21, 0.46],
      [-0.56,  0.18, 0.19, 0.10, 0.18, 0.60],
      [ 0.58,  0.08, 0.20, 0.10, 0.18, 0.70],
      [ 0.04,  0.54, 0.18, 0.09, 0.16, 0.54],
      [-0.44, -0.46, 0.17, 0.08, 0.16, 0.48],
      [ 0.42, -0.44, 0.17, 0.09, 0.16, 0.62],
    ];
    for (let i = 0; i < pillows.length; i++) {
      const [ox, oz, rx, ry, rz, warmth] = pillows[i];
      emitCushionPillow(cx + ox, 0.00, cz + oz, rx, ry, rz,
        i === 0 ? 4800 : (i < 6 ? 2800 : 1700), warmth, i < 3, i % 2 === 0);
    }
  };

  const buildSporeCushionsPatch = (cx: number, cz: number) => {
    // Compact stone-edge cushions crowned with delicate coppery-red sporophyte setae & nodding spore capsules (9463, 9465.jpg!)
    emitSoilHollowLitter(cx, cz, 0.96, 260);
    emitShadyStone(cx - 0.36, -0.01, cz - 0.34, 0.34, 0.18, 0.26,  0.26, 2400, true);
    emitShadyStone(cx + 0.36, -0.01, cz + 0.30, 0.28, 0.13, 0.22, -0.42, 1800, false);

    // Rich spore-bearing hero cushion + flanking cushions!
    emitCushionPillow(cx,        0.01, cz,        0.29, 0.15, 0.26, 5800, 0.68, true, true);
    emitCushionPillow(cx - 0.26, 0.13, cz - 0.26, 0.19, 0.09, 0.17, 2900, 0.78, true, true);
    emitCushionPillow(cx + 0.30, 0.01, cz - 0.16, 0.20, 0.10, 0.18, 3000, 0.56, true, true);
    emitCushionPillow(cx - 0.24, 0.01, cz + 0.28, 0.18, 0.09, 0.16, 2500, 0.64, true, false);
  };

  let centerX = 0, centerY = 0.12, centerZ = 0, radius = 0.96;
  let macroTarget: [number, number, number] = [0.04, 0.14, 0.08];

  if (view === 'soil') {
    buildSoilHollowPatch(0, 0);
    centerX = 0; centerY = 0.11; centerZ = 0; radius = 0.96;
    macroTarget = [0.02, 0.14, 0.06];
  } else if (view === 'stones') {
    buildShadyStonesPatch(0, 0);
    centerX = 0; centerY = 0.13; centerZ = 0; radius = 1.00;
    macroTarget = [0.00, 0.15, 0.04];
  } else if (view === 'hummock') {
    buildHummockColonyPatch(0, 0);
    centerX = 0; centerY = 0.12; centerZ = 0; radius = 1.08;
    macroTarget = [0.04, 0.14, 0.06];
  } else if (view === 'spores') {
    buildSporeCushionsPatch(0, 0);
    centerX = 0; centerY = 0.13; centerZ = 0; radius = 0.94;
    macroTarget = [0.02, 0.16, 0.04];
  } else {
    buildSoilHollowPatch(   -1.35,  1.15);
    buildShadyStonesPatch(   1.35,  1.15);
    buildHummockColonyPatch(-1.35, -1.15);
    buildSporeCushionsPatch( 1.35, -1.15);
    centerX = 0; centerY = 0.12; centerZ = 0; radius = 2.55;
    macroTarget = [-1.32, 0.14, 1.18];
  }

  return {
    data: new Float32Array(buf),
    pointCount: buf.length / CUSHION_MOSS_STRIDE,
    pillowCount,
    centerX,
    centerY,
    centerZ,
    radius,
    macroTarget,
  };
}

// ==============================================================================
// Shaders — Pixel-ASCII Shaded Woodland Sky, Damp Humus Floor & Pure 3D ASCII Cushion Moss!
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
    sky = mix(uHorizonCol, vec3(0.04, 0.06, 0.03), clamp(-rd.y * 5.0, 0.0, 1.0));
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

  float n1 = noise2(vWorldPos.xz * 0.65);
  float n2 = noise2(vWorldPos.xz * 3.2);
  float grit = noise2(vWorldPos.xz * 26.0);

  // Rich dark damp woodland humus soil & shaded slate grit (makes velvety bright-lime cushions glow!)
  vec3 dampLoam  = mix(vec3(0.036, 0.025, 0.015), vec3(0.088, 0.060, 0.032), n1 * 0.55 + grit * 0.45);
  vec3 shadyMoss = mix(vec3(0.028, 0.068, 0.016), vec3(0.056, 0.115, 0.022), n2 * 0.6 + grit * 0.4);
  vec3 col = mix(dampLoam, shadyMoss, smoothstep(0.45, 0.85, n2) * 0.35);

  float aut = smoothstep(0.62, 0.82, uSeason) * (1.0 - smoothstep(0.92, 0.98, uSeason));
  float win = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);
  col = mix(col, mix(vec3(0.11, 0.070, 0.026), vec3(0.18, 0.11, 0.038), n2), aut * 0.45);
  col = mix(col, vec3(0.06, 0.062, 0.055), win * 0.42);

  col = mix(col, vec3(0.86, 0.91, 0.98), uSnow * smoothstep(0.24, 0.82, n1 * 0.5 + 0.45) * 0.85);
  col *= mix(1.0, 0.72, uWet * 0.55);

  vec3 L = normalize(uSunDir);
  vec3 lit = col * (uSkyCol * 0.42 + uSunCol * max(L.y, 0.0) * 0.94);
  float edgeFade = smoothstep(14.0, 28.5, r);
  lit = mix(lit, uHorizonCol, edgeFade);

  lit = lit / (lit + vec3(0.85));
  vec3 srgb = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  srgb = applyPixelAscii(srgb, gl_FragCoord.xy, uRes, uCellPx, uAsciiDepth * 0.78, 0.22 + grit * 0.30, uAtlas, uGlyphCount);
  outColor = vec4(srgb, 1.0 - edgeFade);
}
`;

// --- 100% Pure 3D ASCII Cushion Moss Shader (Backlit Velvet Fuzz Halo + Evergreen Phenology + Dew Sparkle!) ---
const PURE_CUSHION_MOSS_VS = `#version 300 es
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

  // --- 1. TRUE EVERGREEN BRYOPHYTE PHENOLOGY ---
  //   * Spring Spores (0.08..0.52): Electric fresh lime tips + coppery-red sporophyte setae & capsules!
  //   * Lush Lime Summer (0.32..0.64): Peak velvety bright-lime dome pillows.
  //   * Autumn Olive (0.64..0.86): Warmer golden-chartreuse / olive-lime crests, sporophytes fade.
  //   * Winter Frost (0.86..0.08): Resilient deep emerald cushions tipped with silvery hoarfrost!
  float springPop = smoothstep(0.06, 0.22, uSeason) * (1.0 - smoothstep(0.42, 0.58, uSeason));
  float autPhase  = smoothstep(0.60 - pSeed * 0.06, 0.80 - pSeed * 0.04, uSeason);
  float win       = clamp(smoothstep(0.86, 0.96, uSeason) + (1.0 - smoothstep(0.0, 0.08, uSeason)), 0.0, 1.0);

  if (kind > 2.5 && kind < 3.5) {
    // kind=3: Delicate coppery-red sporophyte setae & capsules (peak Spring 0.08..0.52)
    float emerge = smoothstep(0.06 + pSeed * 0.04, 0.16 + pSeed * 0.04, uSeason);
    float fade   = 1.0 - smoothstep(0.46 + pSeed * 0.06, 0.62 + pSeed * 0.05, uSeason);
    sizeScale = emerge * fade;
    if (sizeScale < 0.08) vDiscard = 1.0;
  } else if (kind > 3.5) {
    // kind=4: Glistening dew beads (strongest in damp/rainy or fresh morning light, hidden in snow!)
    if (uSnow > 0.35 || uBareMode > 0.5) vDiscard = 1.0;
    sizeScale = mix(0.82, 1.15, uWet);
  } else if (kind > 0.5) {
    if (uBareMode > 0.5 && kind > 1.5) {
      vDiscard = 1.0;
    }
    if (kind > 1.5 && kind < 2.5) {
      // Fresh electric lime flush in Spring; slightly warmer olive-gold tips in Autumn; deep frosted emerald in Winter!
      albedo = mix(albedo, albedo * vec3(1.12, 1.14, 0.88), springPop * 0.55 * variant);
      vec3 autOlive = mix(albedo * vec3(1.06, 0.94, 0.72), vec3(0.42, 0.38, 0.06), smoothstep(0.55, 1.0, variant) * 0.52);
      albedo = mix(albedo, autOlive, autPhase * 0.72);
      // Silvery hoarfrost tint on winter shoot tips
      vec3 winFrost = mix(albedo * vec3(0.68, 0.82, 0.78), vec3(0.62, 0.76, 0.68), smoothstep(0.68, 1.0, variant) * 0.55);
      albedo = mix(albedo, winFrost, win * 0.70);
    }
  }

  // --- 2. MICRO-VIBRATION IN BREEZE (Stiff velvety cushions barely tremble; hair-thin setae sway delicately!) ---
  if (flex > 0.001) {
    float wave = sin(pos.x * 4.5 + pos.z * 3.0 - uTime * (2.2 + uWind * 3.5));
    float sway = (0.002 + uWind * 0.020) * flex * wave;
    pos.x += sway;
    pos.z += sway * 0.45;
  }

  albedo *= mix(1.0, (kind < 0.5 ? 0.66 : 0.88), uWet * 0.55);
  vec3 N = normalize(aNormal);
  float snowCoat = uSnow * smoothstep(0.36, 0.78, N.y);
  albedo = mix(albedo, vec3(0.94, 0.97, 1.00), snowCoat * 0.86);

  // --- 3. SIGNATURE BACKLIT VELVET FUZZ HALO (exact 9459.jpg!) + WET STONE & DEW SPARKLE ---
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - pos);
  vec3 H = normalize(L + V);
  float rawNdl = dot(N, L);
  float ndl = max(rawNdl, 0.0);
  float wrapNdl = clamp((rawNdl + 0.58) / 1.58, 0.0, 1.0);

  float isShoot = (kind > 1.5 && kind < 2.5) ? 1.0 : 0.0;
  float isStone = (kind < 0.5 && variant < 0.55) ? 1.0 : 0.0;
  float isDew   = (kind > 3.5) ? 1.0 : 0.0;

  // Grazing-angle velvet fuzz rim light (creates the iconic glowing pale-lime halo around cushion domes in 9459.jpg!)
  float velvetRim = pow(1.0 - abs(dot(N, V)), 2.2) * (0.45 + 0.55 * max(L.y + 0.25, 0.0));
  float backLight = pow(clamp(dot(-L, V), 0.0, 1.0), 2.0);
  float sss = isShoot * (velvetRim * (0.28 + 0.42 * variant) + backLight * 0.24 * variant) * max(L.y + 0.25, 0.0);

  float wetSpec = (isStone * (0.12 + uWet * 0.28) + isDew * 1.10) * pow(max(dot(N, H), 0.0), isDew > 0.5 ? 28.0 : 14.0) * (1.0 - snowCoat);

  vec3 mossHemi = mix(vec3(0.008, 0.026, 0.006), uSkyCol * 0.28 + vec3(0.036, 0.088, 0.016), N.y * 0.5 + 0.5) * 0.36;
  vec3 rockHemi = mix(vec3(0.032, 0.034, 0.034), uSkyCol * 0.34 + vec3(0.044, 0.048, 0.048), N.y * 0.5 + 0.5) * 0.44;
  vec3 hemi = mix(mossHemi, rockHemi, kind < 0.5 ? 1.0 : 0.0);
  vec3 direct = uSunCol * (ndl * 0.88 + wrapNdl * 0.18);

  // Soft chartreuse-silver velvet fuzz halo tint
  vec3 fuzzTint = mix(vec3(0.46, 0.86, 0.14), vec3(0.78, 0.92, 0.52), variant);
  vec3 lit = albedo * (hemi + direct) + fuzzTint * sss * uSunCol + vec3(0.86, 0.96, 0.88) * wetSpec * uSunCol;

  lit = lit / (lit + vec3(0.84));
  vColor = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  vGlyphId = glyphId;
  vKind = kind;

  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(clip.w, 0.14);
  // Crisp 10.5 px cap on micro-shoots preserves individual velvety bristles; 18.0 px on stones/inner core ensures 100% solid pillows!
  float maxPx = (isShoot > 0.5) ? 10.5 : ((kind < 1.5) ? 18.0 : ((kind > 3.5) ? 8.5 : 10.0));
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

const PURE_CUSHION_MOSS_FS = `#version 300 es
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
      // Crisp spiky velvety gametophyte shoot tips (0.34 disc keeps delicate fuzzy micro-tuft texture!)
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.34) discard;
      outColor = vec4(mix(vColor * 0.84, min(vColor * 1.14 + vec3(0.012), vec3(1.0)), smoothstep(0.26, 0.72, ink)), 1.0);
    } else if (vKind < 1.5) {
      // Solid shaded stones, twigs & inner cushion core
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.45) discard;
      outColor = vec4(mix(vColor * 0.78, min(vColor * 1.12 + vec3(0.012), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
    } else if (vKind > 3.5) {
      // Glistening circular dew droplet
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.24) discard;
      outColor = vec4(min(vColor * 1.18 + vec3(0.06), vec3(1.0)), 1.0);
    } else {
      // Delicate sporophyte setae & tiny nodding capsules
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.36) discard;
      outColor = vec4(mix(vColor * 0.82, min(vColor * 1.16 + vec3(0.014), vec3(1.0)), smoothstep(0.28, 0.72, ink)), 1.0);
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

export class CushionMossLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: CushionMossLabState) => void;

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

  private cloud: GeneratedCushionMossCloud;

  private orbitYaw = 0.48;
  private orbitPitch = 0.44;
  private orbitDist = 1.55;
  private orbitTarget: [number, number, number] = [0, 0.11, 0];

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: CushionMossLabState = {
    seed: 20261221,
    view: 'soil',
    seasonPhase: 0.44, // Peak Velvety Bright-Lime (auto-cues to 0.22 on Spore Cushions!)
    autoCycle: false,
    weather: 'clear',
    timePreset: 'noon',
    camPreset: 'hero',
    asciiMode: 'pixel',
    foliageOnly: false,
    pointCount: 0,
    pillowCount: 0,
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: CushionMossLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Cushion Moss Lab');
    this.gl = gl;

    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.groundProg = compileProgram(gl, GROUND_VS, GROUND_FS);
    this.mossProg = compileProgram(gl, PURE_CUSHION_MOSS_VS, PURE_CUSHION_MOSS_FS);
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
    this.cloud = generateCushionMoss(this.state.seed, this.state.view);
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
    const rng = createRng(99991);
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
    const strideBytes = CUSHION_MOSS_STRIDE * 4;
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
    this.state.pillowCount = this.cloud.pillowCount;
    this.onUpdate?.(this.state);
  }

  public regenerate(newSeed?: number, newView?: CushionMossView): void {
    if (typeof newSeed === 'number') this.state.seed = newSeed;
    if (newView) this.state.view = newView;
    this.cloud = generateCushionMoss(this.state.seed, this.state.view);
    this.uploadCloud();
    this.setCamPreset(this.state.camPreset);
  }

  public shuffleDNA(): void {
    this.regenerate(Math.floor(Math.random() * 900000 + 100000), this.state.view);
  }

  public setView(view: CushionMossView): void {
    this.regenerate(this.state.seed, view);
    if (view === 'spores') {
      this.state.seasonPhase = 0.22;
      this.state.autoCycle = false;
      this.onUpdate?.(this.state);
    }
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

  public setWeather(w: CushionMossWeather): void {
    this.state.weather = w;
    this.onUpdate?.(this.state);
  }

  public setTimePreset(t: CushionMossTimePreset): void {
    this.state.timePreset = t;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: CushionMossAsciiMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public toggleFoliageOnly(): void {
    this.state.foliageOnly = !this.state.foliageOnly;
    this.onUpdate?.(this.state);
  }

  public setCamPreset(preset: CushionMossCamPreset): void {
    this.state.camPreset = preset;
    const cx = this.cloud.centerX, cy = this.cloud.centerY, cz = this.cloud.centerZ;
    const r = this.cloud.radius;
    if (preset === 'hero') {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.48;
      this.orbitPitch = 0.44;
      this.orbitDist = r * 1.56;
    } else if (preset === 'macro') {
      this.orbitTarget = [...this.cloud.macroTarget];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.36;
      this.orbitDist = 0.56;
    } else if (preset === 'low') {
      // Ground-hugging backlit velvet-halo perspective (exact 9459.jpg!)
      this.orbitTarget = [cx, cy + 0.02, cz];
      this.orbitYaw = 0.62;
      this.orbitPitch = 0.14;
      this.orbitDist = r * 1.24;
    } else {
      this.orbitTarget = [cx, cy, cz];
      this.orbitYaw = 0.28;
      this.orbitPitch = 1.40;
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
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 0.28, 12.0);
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
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 0.28, 12.0);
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
      Math.max(0.06, this.orbitTarget[1] + sp * this.orbitDist),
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

    // 2. Damp Woodland Humus Floor Disc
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

    // 3. 100% Pure 3D ASCII Cushion Moss Cloud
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
