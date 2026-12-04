import * as THREE from 'three';

// 100% Pure 3D ASCII Ultra-Realistic Botanical Tree (Samanea / Rain-Tree Umbrella Architecture)
// Zero polygon meshes — every root, bark fissure, sinuous branch, twig, foliage pad, and
// drooping leaflet sprig is composed of tightly packed 3D ASCII characters rendered via
// a 16-glyph 5x7 GPU DataTexture atlas with subtle real-time GPU wind sway.

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x: number, y: number, z: number): number {
  let n =
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z);
  const xf = x - xi,
    yf = y - yi,
    zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);

  const x00 = c000 + (c100 - c000) * u;
  const x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u;
  const x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v;
  const y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

function fbm3(x: number, y: number, z: number): number {
  return (
    noise3(x, y, z) * 0.56 +
    noise3(x * 2.13 + 11.7, y * 2.13 + 3.1, z * 2.13 + 7.4) * 0.29 +
    noise3(x * 4.37 + 23.2, y * 4.37 + 19.5, z * 4.37 + 13.8) * 0.15
  );
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

class AsciiCloudBuilder {
  positions: Float32Array;
  colors: Float32Array;
  glyphs: Float32Array;
  sizes: Float32Array;
  winds: Float32Array;
  count = 0;
  private cap: number;

  constructor(initialCap = 185000) {
    this.cap = initialCap;
    this.positions = new Float32Array(initialCap * 3);
    this.colors = new Float32Array(initialCap * 3);
    this.glyphs = new Float32Array(initialCap);
    this.sizes = new Float32Array(initialCap);
    this.winds = new Float32Array(initialCap);
  }

  private ensure(extra: number): void {
    if (this.count + extra <= this.cap) return;
    const nextCap = Math.max(this.cap * 2, this.count + extra + 16384);
    const grow = (arr: Float32Array, stride: number) => {
      const next = new Float32Array(nextCap * stride);
      next.set(arr.subarray(0, this.count * stride));
      return next;
    };
    this.positions = grow(this.positions, 3);
    this.colors = grow(this.colors, 3);
    this.glyphs = grow(this.glyphs, 1);
    this.sizes = grow(this.sizes, 1);
    this.winds = grow(this.winds, 1);
    this.cap = nextCap;
  }

  push(
    x: number,
    y: number,
    z: number,
    r: number,
    g: number,
    b: number,
    glyph: number,
    worldSize: number,
    windWeight = 0
  ): void {
    this.ensure(1);
    const i3 = this.count * 3;
    this.positions[i3] = x;
    this.positions[i3 + 1] = y;
    this.positions[i3 + 2] = z;
    this.colors[i3] = r;
    this.colors[i3 + 1] = g;
    this.colors[i3 + 2] = b;
    this.glyphs[this.count] = glyph;
    this.sizes[this.count] = worldSize;
    this.winds[this.count] = windWeight;
    this.count++;
  }

  toGeometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions.subarray(0, this.count * 3), 3)
    );
    geo.setAttribute(
      'aColor',
      new THREE.BufferAttribute(this.colors.subarray(0, this.count * 3), 3)
    );
    geo.setAttribute(
      'aGlyph',
      new THREE.BufferAttribute(this.glyphs.subarray(0, this.count), 1)
    );
    geo.setAttribute(
      'aSize',
      new THREE.BufferAttribute(this.sizes.subarray(0, this.count), 1)
    );
    geo.setAttribute(
      'aWind',
      new THREE.BufferAttribute(this.winds.subarray(0, this.count), 1)
    );
    geo.computeBoundingSphere();
    return geo;
  }
}

// Photographic bark palette sampled from reference tree:
// deep mahogany-espresso under-branches -> warm chestnut umber -> sunlit weathered ash-taupe ridges
const BARK_STOPS: [number, number, number][] = [
  [0.145, 0.088, 0.048], // deep mahogany fissure
  [0.235, 0.148, 0.082], // shaded under-canopy branch
  [0.365, 0.258, 0.162], // warm chestnut umber
  [0.525, 0.425, 0.312], // sunlit weathered bark ridge
  [0.665, 0.568, 0.442], // bright sunlit outer bark fiber
];

// Subtle lichen/moss accent for lower root crevices & upper branch crooks
const MOSS_TINT: [number, number, number] = [0.24, 0.33, 0.14];

// Warm sunlit botanical foliage ramp (olive-chartreuse crown highlights)
const LEAF_WARM: [number, number, number][] = [
  [0.088, 0.195, 0.036], // rich velvety pine-shadow underside
  [0.155, 0.325, 0.056], // shaded lower foliage tier
  [0.285, 0.505, 0.098], // vibrant botanical leaf green
  [0.485, 0.685, 0.148], // sunlit lime-olive
  [0.695, 0.845, 0.245], // warm sunlit chartreuse tips
];

// Cooler emerald botanical foliage ramp (adds micro-hue depth across overlapping boughs)
const LEAF_COOL: [number, number, number][] = [
  [0.068, 0.185, 0.045], // deep cool forest shadow
  [0.128, 0.310, 0.072], // shaded emerald
  [0.225, 0.475, 0.115], // lush emerald mid
  [0.395, 0.635, 0.165], // bright sunlit spring green
  [0.595, 0.785, 0.240], // crisp sunlit crown rim
];

function sampleRamp(
  stops: [number, number, number][],
  t: number,
  out: [number, number, number]
): void {
  const scaled = clamp(t, 0, 1) * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  out[0] = a[0] + (b[0] - a[0]) * f;
  out[1] = a[1] + (b[1] - a[1]) * f;
  out[2] = a[2] + (b[2] - a[2]) * f;
}

// Primary directional sunlight from upper-front-right matching reference trunk & canopy lighting
const SUN_X = 0.42;
const SUN_Y = 0.84;
const SUN_Z = 0.34;
const SUN_LEN = Math.hypot(SUN_X, SUN_Y, SUN_Z);
const SX = SUN_X / SUN_LEN;
const SY = SUN_Y / SUN_LEN;
const SZ = SUN_Z / SUN_LEN;

interface AsciiTubeOptions {
  points: THREE.Vector3[];
  rStart: number;
  rEnd: number;
  isTrunk?: boolean;
  darkness?: number;
  furrowStrength?: number;
  spacing: number;
  charSize: number;
  layers: number;
  windWeight?: number;
}

function addAsciiTube(
  cloud: AsciiCloudBuilder,
  opts: AsciiTubeOptions,
  rng: () => number
): void {
  const {
    points,
    rStart,
    rEnd,
    isTrunk = false,
    darkness = 0,
    furrowStrength = 0.14,
    spacing,
    charSize,
    layers,
    windWeight = 0,
  } = opts;

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.48);
  const approxLen = curve.getLength();
  const steps = Math.max(6, Math.ceil(approxLen / spacing));
  const frames = curve.computeFrenetFrames(steps, false);
  const p = new THREE.Vector3();
  const rgb: [number, number, number] = [0, 0, 0];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Natural smooth exponential taper + graceful buttress flare on trunk base
    let baseR = rStart * Math.pow(Math.max(0.04, rEnd / rStart), t);
    if (isTrunk && t < 0.36) {
      const flare = Math.pow(1 - t / 0.36, 2.35);
      baseR *= 1 + flare * 0.62;
    }

    for (let layer = 0; layer < layers; layer++) {
      const radialFrac = layer === 0 ? 1.0 : Math.max(0.58, 1.0 - layer * 0.26);
      const layerR = baseR * radialFrac;
      const circum = 2 * Math.PI * layerR;
      const ringCount = Math.max(
        5,
        Math.ceil(circum / (spacing * (layer === 0 ? 0.94 : 1.24)))
      );
      const angleOffset = (i * 0.6180339 + layer * 0.37) * Math.PI * 2;

      for (let j = 0; j < ringCount; j++) {
        const theta = angleOffset + (j / ringCount) * Math.PI * 2 + (rng() - 0.5) * 0.12;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const rx = cosT * N.x + sinT * B.x;
        const ry = cosT * N.y + sinT * B.y;
        const rz = cosT * N.z + sinT * B.z;

        let r = layerR;
        let rootCrevice = 0;
        if (isTrunk && t < 0.42) {
          const rootFade = Math.pow(1 - t / 0.42, 1.85);
          const angleW = Math.atan2(rz, rx);
          const lobe =
            0.5 +
            0.5 * Math.cos(angleW * 6.0 + 0.35) * 0.68 +
            0.32 * Math.sin(angleW * 11.0 - 0.9);
          r *= 1 + rootFade * lobe * 0.46;
          rootCrevice = rootFade * (1 - lobe);
        }

        // Deep longitudinal bark fissures (stretched vertically for realistic fibrous bark)
        const grain = fbm3(p.x * 2.5 + rx * 1.5, p.y * 0.65, p.z * 2.5 + rz * 1.5);
        const fineGrain = noise3(p.x * 6.0 + rx * 3.0, p.y * 1.4, p.z * 6.0 + rz * 3.0);
        const ridge = Math.sin(theta * (isTrunk ? 16 : 9) + grain * 5.6) * 0.5 + 0.5;
        const fissure = ridge * 0.72 + fineGrain * 0.28;
        const disp =
          layer === 0
            ? (fissure - 0.5) * furrowStrength * r + (grain - 0.5) * 0.08 * r
            : (rng() - 0.5) * 0.04 * r;
        const finalR = Math.max(0.01, r + disp);

        const jitter = spacing * 0.20;
        const vx = p.x + rx * finalR + (rng() - 0.5) * jitter;
        const vy = p.y + ry * finalR + (rng() - 0.5) * jitter;
        const vz = p.z + rz * finalR + (rng() - 0.5) * jitter;

        // Warm sunlit right/front trunk vs cool shadowed left & dark espresso under-canopy branches
        const canopyShadow = clamp((vy - 2.9) / 2.8, 0, 1);
        const sunDot = Math.max(0, rx * SX + ry * SY + rz * SZ);
        const skyBounce = clamp(ry * 0.5 + 0.5, 0, 1);
        const coreDarken = layer * 0.12;

        const tone = clamp(
          0.42 +
            fissure * 0.28 +
            sunDot * 0.32 +
            skyBounce * 0.08 -
            canopyShadow * 0.44 -
            darkness * 0.34 -
            rootCrevice * 0.22 -
            coreDarken +
            (rng() - 0.5) * 0.06,
          0.05,
          1
        );

        sampleRamp(BARK_STOPS, tone, rgb);

        // Subtle organic moss/lichen tinting tucked into lower root crevices & upper upward-facing branch backs
        const mossNoise = noise3(vx * 1.8 + 4.1, vy * 1.8, vz * 1.8 - 2.7);
        let mossMix = 0;
        if (vy < 1.35 && rootCrevice > 0.25 && mossNoise > 0.56) {
          mossMix = clamp((mossNoise - 0.56) * 1.15 * (1 - vy / 1.35), 0, 0.36);
        } else if (vy > 3.0 && ry > 0.45 && mossNoise > 0.66) {
          mossMix = clamp((mossNoise - 0.66) * 0.75, 0, 0.24);
        }
        if (mossMix > 0) {
          rgb[0] = rgb[0] * (1 - mossMix) + MOSS_TINT[0] * mossMix;
          rgb[1] = rgb[1] * (1 - mossMix) + MOSS_TINT[1] * mossMix;
          rgb[2] = rgb[2] * (1 - mossMix) + MOSS_TINT[2] * mossMix;
        }

        const groundAO = vy < 0.32 ? 0.86 + (vy / 0.32) * 0.14 : 1.0;
        const shade = groundAO * (0.88 + 0.24 * sunDot);

        // Botanical bark ASCII glyphs:
        // 7:'|' 12:'I' 6:'H' 3:'M' 1:'#' 13:'N' 11:':' 0:'@'
        let glyph: number;
        const gr = rng();
        if (layer > 0) {
          glyph = gr < 0.5 ? 0 : 1; // @ or #
        } else if (fissure > 0.68) {
          glyph = gr < 0.36 ? 7 : gr < 0.68 ? 12 : gr < 0.88 ? 11 : 13; // |, I, :, N
        } else if (fissure > 0.38) {
          glyph = gr < 0.35 ? 6 : gr < 0.68 ? 3 : 13; // H, M, N
        } else {
          glyph = gr < 0.45 ? 1 : gr < 0.78 ? 6 : 0; // #, H, @
        }

        const sz = charSize * (layer === 0 ? 0.92 + rng() * 0.22 : 1.14 + rng() * 0.16);
        const wFactor = windWeight * t;
        cloud.push(
          vx,
          vy,
          vz,
          clamp(rgb[0] * shade, 0, 1),
          clamp(rgb[1] * shade, 0, 1),
          clamp(rgb[2] * shade, 0, 1),
          glyph,
          sz,
          wFactor
        );
      }
    }
  }
}

interface FoliagePadOptions {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  ry: number;
  rz: number;
  pointCount: number;
  sunBias: number;
  warmth: number;
  charSize: number;
  seedOffset: number;
}

// Sculpted flat-bottomed botanical foliage pad (Rain-Tree / Oak bough cushion)
// Every individual pad gets its own top-lit sunlit crest + rich velvety forest-green underside
// so overlapping pads create crisp, photographic 3D depth instead of smooth spheres.
function addAsciiFoliagePad(
  cloud: AsciiCloudBuilder,
  opts: FoliagePadOptions,
  rng: () => number
): void {
  const {
    cx,
    cy,
    cz,
    rx,
    ry,
    rz,
    pointCount,
    sunBias,
    warmth,
    charSize,
    seedOffset,
  } = opts;

  const rgbWarm: [number, number, number] = [0, 0, 0];
  const rgbCool: [number, number, number] = [0, 0, 0];
  const radialFromTrunk = Math.hypot(cx, cz);

  for (let i = 0; i < pointCount; i++) {
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const cosPhi = 2 * v - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const dx = sinPhi * Math.cos(theta);
    const dy = cosPhi;
    const dz = sinPhi * Math.sin(theta);

    // 70% outer sculpted foliage crust + 30% inner shaded backing for solid occlusion without lag
    const isOuter = rng() < 0.70;
    const radScale = isOuter ? 0.78 + rng() * 0.24 : 0.40 + rng() * 0.38;

    // Flat-bottomed umbrella pad profile: underside compressed to 0.56 so tiers layer naturally
    const yProfile = dy < 0 ? 0.56 : 1.05;
    const baseX = cx + dx * rx * radScale;
    const baseY = cy + dy * ry * radScale * yProfile;
    const baseZ = cz + dz * rz * radScale;

    // Multi-frequency organic frond ruffling (breaks up spherical silhouette into leafy tufts)
    const billow = fbm3(baseX * 0.85 + seedOffset, baseY * 0.95, baseZ * 0.85 + seedOffset * 0.7);
    const frond = noise3(baseX * 3.1 + seedOffset * 1.7, baseY * 3.4, baseZ * 3.1 - seedOffset);
    const edgeRuffle = isOuter ? (frond - 0.45) * 0.32 : 0;
    const disp = 0.78 + billow * 0.30 + edgeRuffle;

    const vx = cx + (baseX - cx) * disp;
    const vy = cy + (baseY - cy) * disp;
    const vz = cz + (baseZ - cz) * disp;

    const nx = dx / rx;
    const ny = dy / (ry * yProfile);
    const nz = dz / rz;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    const sunDot = Math.max(0, (nx * SX + ny * SY + nz * SZ) / nLen);

    // Per-pad local sculptural relief (bright crown crest, deep shaded underside) + global canopy height
    const heightT = clamp((vy - 4.4) / 5.4, 0, 1);
    const localTop = clamp(dy * 0.58 + 0.48, 0, 1);
    const radialAO = clamp((radScale - 0.25) / 0.75, 0.35, 1.0);

    let light =
      localTop * 0.38 +
      sunDot * 0.30 +
      heightT * 0.24 +
      (frond - 0.45) * 0.20 +
      sunBias +
      (rng() - 0.5) * 0.07;

    light = clamp(light * (0.58 + 0.42 * radialAO), 0.04, 1.0);

    // Blend between warm olive-chartreuse and cool emerald ramps per-pad + micro-noise
    const warmMix = clamp(warmth + (billow - 0.5) * 0.45 + light * 0.22, 0, 1);
    sampleRamp(LEAF_WARM, light, rgbWarm);
    sampleRamp(LEAF_COOL, light, rgbCool);

    const aoMult = 0.78 + 0.28 * radialAO;
    const r = clamp((rgbCool[0] + (rgbWarm[0] - rgbCool[0]) * warmMix) * aoMult, 0, 1);
    const g = clamp((rgbCool[1] + (rgbWarm[1] - rgbCool[1]) * warmMix) * aoMult, 0, 1);
    const b = clamp((rgbCool[2] + (rgbWarm[2] - rgbCool[2]) * warmMix) * aoMult, 0, 1);

    // 16-glyph botanical foliage selection:
    // 0:'@' 1:'#' 2:'W' 3:'M' 4:'%' 5:'&' 8:'*' 9:'+' 10:'~' 14:'v' 15:'^'
    const gr = rng();
    let glyph: number;
    if (!isOuter) {
      glyph = gr < 0.38 ? 0 : gr < 0.70 ? 1 : gr < 0.88 ? 2 : 3;
    } else if (light > 0.74) {
      glyph = gr < 0.24 ? 8 : gr < 0.46 ? 15 : gr < 0.66 ? 2 : gr < 0.84 ? 4 : 9; // * ^ W % +
    } else if (light > 0.44) {
      glyph = gr < 0.22 ? 2 : gr < 0.44 ? 0 : gr < 0.64 ? 3 : gr < 0.82 ? 4 : 10; // W @ M % ~
    } else if (dy < -0.25) {
      glyph = gr < 0.34 ? 14 : gr < 0.62 ? 1 : gr < 0.84 ? 5 : 0; // v # & @
    } else {
      glyph = gr < 0.32 ? 1 : gr < 0.62 ? 0 : gr < 0.84 ? 5 : 3;
    }

    const sz = charSize * (isOuter ? 0.86 + rng() * 0.30 : 1.16 + rng() * 0.24);
    const windW = clamp((radialFromTrunk * 0.14 + Math.max(0, vy - 4.0) * 0.12) * (isOuter ? 1.0 : 0.45), 0.1, 1.0);
    cloud.push(vx, vy, vz, r, g, b, glyph, sz, windW);
  }
}

// Delicate cascading compound-leaf frond tassels along outer umbrella rims & drooping skirts
function addAsciiFrondSprig(
  cloud: AsciiCloudBuilder,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  length: number,
  lightLevel: number,
  warmth: number,
  charSize: number,
  rng: () => number
): void {
  const fdx = dx;
  const fdy = dy - 0.38 - rng() * 0.28;
  const fdz = dz;
  const fLen = Math.hypot(fdx, fdy, fdz) || 1;
  const ux = fdx / fLen;
  const uy = fdy / fLen;
  const uz = fdz / fLen;

  const rgbWarm: [number, number, number] = [0, 0, 0];
  const rgbCool: [number, number, number] = [0, 0, 0];
  const steps = 5 + Math.floor(rng() * 3);

  for (let s = 0; s < steps; s++) {
    const t = s / steps;
    const archDroop = t * t * 0.18;
    const spread = (1 - Math.abs(t - 0.45) * 1.35) * 0.12;
    const px = ox + ux * length * t + (rng() - 0.5) * spread;
    const py = oy + uy * length * t - archDroop + (rng() - 0.5) * spread;
    const pz = oz + uz * length * t + (rng() - 0.5) * spread;

    const tipLight = clamp(lightLevel + t * 0.16 + (rng() - 0.5) * 0.1, 0.10, 1);
    sampleRamp(LEAF_WARM, tipLight, rgbWarm);
    sampleRamp(LEAF_COOL, tipLight, rgbCool);
    const wm = clamp(warmth + t * 0.2, 0, 1);

    const gr = rng();
    const glyph =
      t > 0.62
        ? gr < 0.34
          ? 14
          : gr < 0.64
            ? 8
            : gr < 0.85
              ? 10
              : 9 // v * ~ +
        : gr < 0.36
          ? 2
          : gr < 0.68
            ? 4
            : 5; // W % &

    cloud.push(
      px,
      py,
      pz,
      rgbCool[0] + (rgbWarm[0] - rgbCool[0]) * wm,
      rgbCool[1] + (rgbWarm[1] - rgbCool[1]) * wm,
      rgbCool[2] + (rgbWarm[2] - rgbCool[2]) * wm,
      glyph,
      charSize * (0.72 + (1 - t * 0.35) * 0.28),
      0.85 + t * 0.35
    );
  }
}

interface BranchNode {
  x: number;
  y: number;
  z: number;
  level: number;
}

// Builds a graceful, organic da Vinci hierarchical tree skeleton matching reference 8220.jpg:
// Tall furrowed trunk -> sweeping buttress roots -> iconic low V-fork -> sinuous arching limbs -> fine dark twig lattice
function buildBotanicalSkeleton(cloud: AsciiCloudBuilder, rng: () => number): BranchNode[] {
  const leafAnchors: BranchNode[] = [];

  // 1. Tall, slightly curved furrowed main trunk (y = 0 -> 3.35)
  addAsciiTube(
    cloud,
    {
      points: [
        new THREE.Vector3(0.0, 0.0, 0.0),
        new THREE.Vector3(0.05, 1.05, 0.02),
        new THREE.Vector3(0.02, 2.20, -0.02),
        new THREE.Vector3(-0.04, 3.35, 0.01),
      ],
      rStart: 0.64,
      rEnd: 0.42,
      isTrunk: true,
      darkness: 0.0,
      furrowStrength: 0.17,
      spacing: 0.078,
      charSize: 0.128,
      layers: 2,
    },
    rng
  );

  // Grounded root collar cap so bottom view is clean warm bark/earth
  const rgb: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 360; i++) {
    const a = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * 0.92;
    sampleRamp(BARK_STOPS, 0.20 + rng() * 0.26, rgb);
    cloud.push(
      Math.cos(a) * rad,
      0.02 + rng() * 0.09,
      Math.sin(a) * rad,
      rgb[0],
      rgb[1],
      rgb[2],
      rng() < 0.5 ? 1 : 6,
      0.13,
      0
    );
  }

  // 2. 7 sweeping, graceful buttress roots hugging the ground seamlessly (matching 8220.jpg)
  const rootCount = 7;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.28;
    const reach = 1.15 + rng() * 0.46;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const curveSide = (rng() - 0.5) * 0.26;
    addAsciiTube(
      cloud,
      {
        points: [
          new THREE.Vector3(cosA * 0.24, 1.38 + rng() * 0.25, sinA * 0.24),
          new THREE.Vector3(cosA * 0.52 - sinA * curveSide * 0.4, 0.52, sinA * 0.52 + cosA * curveSide * 0.4),
          new THREE.Vector3(cosA * (reach * 0.78) - sinA * curveSide, 0.14, sinA * (reach * 0.78) + cosA * curveSide),
          new THREE.Vector3(cosA * reach, 0.02, sinA * reach),
        ],
        rStart: 0.28 + rng() * 0.06,
        rEnd: 0.045,
        darkness: 0.06,
        furrowStrength: 0.14,
        spacing: 0.080,
        charSize: 0.122,
        layers: 2,
      },
      rng
    );
  }

  // 3. Iconic Primary V-Fork & 360° Sinuous Arched Boughs (da Vinci pipe taper: slender & graceful!)
  const mainBoughs: { pts: [number, number, number][]; r0: number; r1: number }[] = [
    // Iconic left arm of V-fork curving wide left & arching gracefully upward
    {
      pts: [
        [-0.08, 2.72, 0.02],
        [-0.85, 3.85, 0.14],
        [-2.25, 4.78, 0.34],
        [-4.05, 5.15, 0.28],
        [-5.45, 5.18, 0.14],
      ],
      r0: 0.30,
      r1: 0.055,
    },
    // Left-upper ascending sinuous bough
    {
      pts: [
        [-0.06, 3.05, -0.02],
        [-0.65, 4.55, -0.15],
        [-1.65, 6.05, -0.24],
        [-2.95, 7.25, -0.14],
      ],
      r0: 0.28,
      r1: 0.060,
    },
    // Iconic right arm of V-fork sweeping long and gracefully to the far right under canopy
    {
      pts: [
        [0.08, 3.12, 0.04],
        [1.15, 4.02, 0.18],
        [2.75, 4.68, 0.26],
        [4.45, 5.22, 0.16],
        [5.65, 5.38, 0.04],
      ],
      r0: 0.29,
      r1: 0.055,
    },
    // Central-right leader rising into the upper crown
    {
      pts: [
        [0.04, 3.18, -0.02],
        [0.32, 4.75, 0.08],
        [0.85, 6.35, -0.05],
        [1.45, 7.85, -0.10],
      ],
      r0: 0.27,
      r1: 0.058,
    },
    // Front-reaching 3D umbrella bough
    {
      pts: [
        [0.02, 3.08, 0.08],
        [0.42, 4.25, 1.35],
        [0.85, 5.22, 2.95],
        [1.15, 5.88, 4.35],
      ],
      r0: 0.24,
      r1: 0.052,
    },
    // Front-left 3D bough
    {
      pts: [
        [-0.06, 3.02, 0.08],
        [-1.05, 4.18, 1.25],
        [-2.25, 5.18, 2.65],
        [-3.25, 5.82, 3.75],
      ],
      r0: 0.23,
      r1: 0.050,
    },
    // Back-left 3D bough
    {
      pts: [
        [-0.05, 3.10, -0.08],
        [-1.12, 4.28, -1.32],
        [-2.38, 5.28, -2.78],
        [-3.45, 5.95, -3.85],
      ],
      r0: 0.24,
      r1: 0.052,
    },
    // Back-right 3D bough
    {
      pts: [
        [0.06, 3.14, -0.08],
        [1.15, 4.28, -1.32],
        [2.42, 5.28, -2.72],
        [3.48, 5.95, -3.82],
      ],
      r0: 0.24,
      r1: 0.052,
    },
  ];

  for (const bough of mainBoughs) {
    const vecs = bough.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    addAsciiTube(
      cloud,
      {
        points: vecs,
        rStart: bough.r0,
        rEnd: bough.r1,
        darkness: 0.26,
        furrowStrength: 0.11,
        spacing: 0.084,
        charSize: 0.122,
        layers: 2,
        windWeight: 0.06,
      },
      rng
    );

    const curve = new THREE.CatmullRomCurve3(vecs);
    const tip = vecs[vecs.length - 1];
    leafAnchors.push({ x: tip.x, y: tip.y, z: tip.z, level: 1 });

    // Secondary slender sinuous branches forking organically along each primary bough
    const secCount = 5;
    for (let s = 0; s < secCount; s++) {
      const t = 0.28 + (s / secCount) * 0.66;
      const start = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const parentR = THREE.MathUtils.lerp(bough.r0, bough.r1, t);
      const rSec0 = parentR * 0.62;
      const rSec1 = Math.max(0.026, rSec0 * 0.34);

      const sideAngle = (s % 2 === 0 ? 1 : -1) * (0.46 + rng() * 0.52);
      const outDir = tangent
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), sideAngle);
      outDir.y = clamp(outDir.y + 0.18 + rng() * 0.32, 0.06, 0.78);
      outDir.normalize();

      const len = 1.45 + rng() * 1.15;
      const mid1 = start
        .clone()
        .addScaledVector(outDir, len * 0.38)
        .add(new THREE.Vector3((rng() - 0.5) * 0.32, 0.20 + rng() * 0.18, (rng() - 0.5) * 0.32));
      const mid2 = start
        .clone()
        .addScaledVector(outDir, len * 0.74)
        .add(new THREE.Vector3((rng() - 0.5) * 0.38, 0.26 + rng() * 0.22, (rng() - 0.5) * 0.38));
      const end = start
        .clone()
        .addScaledVector(outDir, len)
        .add(new THREE.Vector3((rng() - 0.5) * 0.42, 0.18 + rng() * 0.24, (rng() - 0.5) * 0.42));

      addAsciiTube(
        cloud,
        {
          points: [start, mid1, mid2, end],
          rStart: rSec0,
          rEnd: rSec1,
          darkness: 0.46,
          furrowStrength: 0.06,
          spacing: 0.090,
          charSize: 0.112,
          layers: 1,
          windWeight: 0.12,
        },
        rng
      );
      leafAnchors.push({ x: end.x, y: end.y, z: end.z, level: 2 });

      // Fine dark-espresso tertiary twigs forming the delicate lace visible under the canopy
      const twigCount = 2 + (s > 1 ? 1 : 0);
      for (let tw = 0; tw < twigCount; tw++) {
        const twStart = tw === 0 ? mid1.clone() : mid2.clone();
        const twDir = outDir
          .clone()
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), (rng() - 0.5) * 1.45);
        twDir.y = clamp(twDir.y + 0.24 + rng() * 0.34, 0.02, 0.88);
        twDir.normalize();
        const twLen = 0.78 + rng() * 0.68;
        const twMid = twStart.clone().addScaledVector(twDir, twLen * 0.52);
        twMid.y += 0.14;
        const twEnd = twStart.clone().addScaledVector(twDir, twLen);

        addAsciiTube(
          cloud,
          {
            points: [twStart, twMid, twEnd],
            rStart: rSec1 * 0.76,
            rEnd: 0.018,
            darkness: 0.58,
            furrowStrength: 0.02,
            spacing: 0.092,
            charSize: 0.098,
            layers: 1,
            windWeight: 0.22,
          },
          rng
        );
        leafAnchors.push({ x: twEnd.x, y: twEnd.y, z: twEnd.z, level: 3 });
      }
    }
  }

  return leafAnchors;
}

function buildBotanicalCanopy(
  cloud: AsciiCloudBuilder,
  anchors: BranchNode[],
  rng: () => number
): void {
  // Sculpted umbrella dome built from layered, flat-bottomed foliage pads
  // Wide Rain-Tree / Oak silhouette matching 8220.jpg with sunlit tiered mounds & delicate drooping skirts
  const umbrellaPads: {
    x: number;
    y: number;
    z: number;
    rx: number;
    ry: number;
    rz: number;
    sunBias: number;
    warmth: number;
  }[] = [
    // Inner shaded mid-canopy pads (natural deep moss-emerald, bridges crown without any black blobs)
    { x: 0.0, y: 7.05, z: 0.0, rx: 2.85, ry: 1.05, rz: 2.65, sunBias: -0.10, warmth: 0.35 },
    { x: -1.85, y: 6.55, z: 0.25, rx: 2.15, ry: 0.92, rz: 1.95, sunBias: -0.08, warmth: 0.38 },
    { x: 1.95, y: 6.50, z: 0.15, rx: 2.15, ry: 0.92, rz: 1.95, sunBias: -0.08, warmth: 0.42 },

    // High sunlit crown crest (tiered overlapping pillows — zero top-view gaps!)
    { x: -0.45, y: 9.05, z: 0.10, rx: 1.75, ry: 0.88, rz: 1.65, sunBias: 0.22, warmth: 0.72 },
    { x: 1.15, y: 8.85, z: -0.15, rx: 1.68, ry: 0.85, rz: 1.58, sunBias: 0.20, warmth: 0.75 },
    { x: -1.95, y: 8.55, z: -0.15, rx: 1.65, ry: 0.82, rz: 1.55, sunBias: 0.16, warmth: 0.62 },
    { x: 2.45, y: 8.25, z: 0.22, rx: 1.62, ry: 0.80, rz: 1.52, sunBias: 0.16, warmth: 0.68 },
    { x: 0.25, y: 8.72, z: 1.55, rx: 1.68, ry: 0.82, rz: 1.55, sunBias: 0.18, warmth: 0.70 },
    { x: -0.25, y: 8.65, z: -1.62, rx: 1.72, ry: 0.84, rz: 1.58, sunBias: 0.12, warmth: 0.54 },
    { x: 1.15, y: 8.38, z: 1.25, rx: 1.55, ry: 0.78, rz: 1.48, sunBias: 0.15, warmth: 0.65 },
    { x: -1.35, y: 8.35, z: 1.35, rx: 1.55, ry: 0.78, rz: 1.48, sunBias: 0.14, warmth: 0.58 },

    // Mid-tier 360° umbrella shoulders
    { x: -3.45, y: 7.55, z: 0.35, rx: 1.72, ry: 0.82, rz: 1.60, sunBias: 0.10, warmth: 0.55 },
    { x: -3.05, y: 7.45, z: -1.55, rx: 1.62, ry: 0.80, rz: 1.55, sunBias: 0.05, warmth: 0.45 },
    { x: -2.85, y: 7.38, z: 1.85, rx: 1.58, ry: 0.78, rz: 1.50, sunBias: 0.10, warmth: 0.58 },
    { x: 3.68, y: 7.32, z: 0.28, rx: 1.72, ry: 0.80, rz: 1.60, sunBias: 0.10, warmth: 0.66 },
    { x: 3.22, y: 7.25, z: -1.62, rx: 1.62, ry: 0.78, rz: 1.55, sunBias: 0.04, warmth: 0.48 },
    { x: 3.05, y: 7.22, z: 1.82, rx: 1.58, ry: 0.78, rz: 1.50, sunBias: 0.10, warmth: 0.62 },
    { x: 0.25, y: 7.65, z: 3.08, rx: 1.80, ry: 0.82, rz: 1.58, sunBias: 0.10, warmth: 0.62 },
    { x: -0.35, y: 7.60, z: -3.15, rx: 1.82, ry: 0.82, rz: 1.58, sunBias: 0.04, warmth: 0.46 },

    // Wide sweeping outer umbrella wings & graceful drooping rim pads (matches 8220.jpg silhouette!)
    { x: -4.95, y: 6.25, z: 0.42, rx: 1.55, ry: 0.72, rz: 1.42, sunBias: 0.06, warmth: 0.52 },
    { x: -5.68, y: 5.45, z: 0.20, rx: 1.25, ry: 0.58, rz: 1.15, sunBias: 0.02, warmth: 0.48 },
    { x: -4.35, y: 5.95, z: 2.10, rx: 1.42, ry: 0.68, rz: 1.35, sunBias: 0.04, warmth: 0.54 },
    { x: -4.42, y: 6.02, z: -1.92, rx: 1.42, ry: 0.68, rz: 1.35, sunBias: -0.01, warmth: 0.42 },
    { x: 5.05, y: 6.18, z: 0.28, rx: 1.55, ry: 0.72, rz: 1.42, sunBias: 0.08, warmth: 0.64 },
    { x: 5.82, y: 5.52, z: 0.08, rx: 1.28, ry: 0.58, rz: 1.15, sunBias: 0.05, warmth: 0.62 },
    { x: 4.35, y: 5.98, z: 2.18, rx: 1.42, ry: 0.66, rz: 1.35, sunBias: 0.06, warmth: 0.58 },
    { x: 4.42, y: 6.00, z: -2.08, rx: 1.42, ry: 0.66, rz: 1.35, sunBias: 0.0, warmth: 0.46 },
    { x: 0.65, y: 6.42, z: 4.35, rx: 1.62, ry: 0.72, rz: 1.40, sunBias: 0.06, warmth: 0.58 },
    { x: -1.58, y: 6.32, z: 3.92, rx: 1.52, ry: 0.70, rz: 1.35, sunBias: 0.05, warmth: 0.54 },
    { x: 2.52, y: 6.25, z: 3.72, rx: 1.48, ry: 0.68, rz: 1.30, sunBias: 0.06, warmth: 0.58 },
    { x: -0.45, y: 6.42, z: -4.35, rx: 1.62, ry: 0.72, rz: 1.40, sunBias: -0.01, warmth: 0.44 },
    { x: -2.52, y: 6.25, z: -3.72, rx: 1.48, ry: 0.68, rz: 1.30, sunBias: -0.02, warmth: 0.42 },
    { x: 2.32, y: 6.25, z: -3.82, rx: 1.48, ry: 0.68, rz: 1.30, sunBias: -0.02, warmth: 0.44 },
  ];

  for (let i = 0; i < umbrellaPads.length; i++) {
    const m = umbrellaPads[i];
    const volumeScale = (m.rx * m.ry * m.rz) / (1.55 * 0.80 * 1.45);
    const pointCount = Math.round(2250 * clamp(volumeScale, 0.55, 1.45));

    addAsciiFoliagePad(
      cloud,
      {
        cx: m.x,
        cy: m.y,
        cz: m.z,
        rx: m.rx,
        ry: m.ry,
        rz: m.rz,
        pointCount,
        sunBias: m.sunBias,
        warmth: m.warmth,
        charSize: 0.168,
        seedOffset: i * 13.7 + 3.1,
      },
      rng
    );

    // Feathery cascading frond sprigs along the outer perimeter of each pad
    const sprigCount = 20;
    for (let s = 0; s < sprigCount; s++) {
      const theta = rng() * Math.PI * 2;
      const cosPhi = 2 * rng() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const dx = sinPhi * Math.cos(theta);
      const dy = cosPhi;
      const dz = sinPhi * Math.sin(theta);

      const ox = m.x + dx * m.rx * 0.90;
      const oy = m.y + dy * m.ry * (dy < 0 ? 0.56 : 0.92);
      const oz = m.z + dz * m.rz * 0.90;
      const heightT = clamp((oy - 4.4) / 5.4, 0, 1);
      const light = clamp(heightT * 0.42 + (dy * 0.5 + 0.5) * 0.40 + m.sunBias, 0.12, 1.0);
      addAsciiFrondSprig(
        cloud,
        ox,
        oy,
        oz,
        dx,
        dy,
        dz,
        0.42 + rng() * 0.28,
        light,
        m.warmth,
        0.138,
        rng
      );
    }
  }

  // Attach crisp smaller foliage cushions directly to terminal branch & twig tips
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    if (a.y < 4.55) continue;

    const cx = a.x + (rng() - 0.5) * 0.55;
    const cy = a.y + 0.16 + rng() * 0.34;
    const cz = a.z + (rng() - 0.5) * 0.55;

    addAsciiFoliagePad(
      cloud,
      {
        cx,
        cy,
        cz,
        rx: 0.68 + rng() * 0.42,
        ry: 0.36 + rng() * 0.22,
        rz: 0.68 + rng() * 0.42,
        pointCount: 260,
        sunBias: (cy - 6.2) * 0.04,
        warmth: 0.45 + rng() * 0.35,
        charSize: 0.152,
        seedOffset: 500 + i * 7.3,
      },
      rng
    );
  }
}

// 16 crisp 5x7 botanical ASCII glyphs pre-baked into a single 80x7 GPU DataTexture atlas:
// 0:'@' 1:'#' 2:'W' 3:'M' 4:'%' 5:'&' 6:'H' 7:'|'
// 8:'*' 9:'+' 10:'~' 11:':' 12:'I' 13:'N' 14:'v' 15:'^'
const GLYPH_BITMAPS: number[][] = [
  [14, 17, 23, 21, 23, 16, 14], // 0  @
  [10, 10, 31, 10, 31, 10, 10], // 1  #
  [17, 17, 17, 21, 21, 27, 17], // 2  W
  [17, 27, 21, 21, 17, 17, 17], // 3  M
  [25, 25, 2, 4, 8, 19, 19],    // 4  %
  [12, 18, 12, 13, 18, 18, 13], // 5  &
  [17, 17, 17, 31, 17, 17, 17], // 6  H
  [4, 4, 4, 4, 4, 4, 4],        // 7  |
  [0, 21, 14, 31, 14, 21, 0],   // 8  *
  [0, 4, 4, 31, 4, 4, 0],       // 9  +
  [0, 0, 10, 21, 0, 0, 0],      // 10 ~
  [0, 4, 0, 0, 0, 4, 0],        // 11 :
  [14, 4, 4, 4, 4, 4, 14],      // 12 I
  [17, 25, 21, 19, 17, 17, 17], // 13 N
  [0, 0, 17, 17, 10, 10, 4],    // 14 v
  [4, 10, 17, 0, 0, 0, 0],      // 15 ^
];

function createAsciiAtlasTexture(): THREE.DataTexture {
  const glyphCount = GLYPH_BITMAPS.length;
  const gw = 5;
  const gh = 7;
  const texW = glyphCount * gw;
  const texH = gh;
  const data = new Uint8Array(texW * texH * 4);

  for (let g = 0; g < glyphCount; g++) {
    const rows = GLYPH_BITMAPS[g];
    for (let y = 0; y < gh; y++) {
      const bits = rows[y];
      for (let x = 0; x < gw; x++) {
        const on = ((bits >> (4 - x)) & 1) !== 0;
        const px = g * gw + x;
        const idx = (y * texW + px) * 4;
        const v = on ? 255 : 0;
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, texW, texH, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

const ASCII_VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aGlyph;
attribute float aSize;
attribute float aWind;

uniform float uProjScale;
uniform float uTime;

varying vec3 vColor;
varying float vGlyphIndex;

void main() {
  vec3 pos = position;

  // Lightweight GPU breeze sway on outer foliage & drooping sprigs (zero CPU cost)
  if (aWind > 0.001) {
    float phase = pos.x * 0.55 + pos.z * 0.45 + pos.y * 0.25;
    float gust = sin(uTime * 1.35 + phase) * 0.65 + sin(uTime * 2.75 + phase * 1.9) * 0.35;
    float sway = gust * 0.055 * aWind;
    pos.x += sway;
    pos.z += sway * 0.55;
    pos.y += cos(uTime * 2.1 + phase) * 0.018 * aWind;
  }

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;
  float dist = max(0.2, -mvPos.z);

  // Perspective-accurate sizing capped at 48px for silky-smooth mobile GPU performance
  gl_PointSize = clamp((aSize * uProjScale) / dist, 1.8, 48.0);

  // Subtle sunlit sheen boost on outer sunlit foliage characters
  float sunShimmer = 1.0 + 0.05 * aWind * sin(uTime * 1.6 + pos.x * 0.8 + pos.z * 0.8);
  vColor = clamp(aColor * sunShimmer, 0.0, 1.0);
  vGlyphIndex = floor(aGlyph + 0.5);
}
`;

const ASCII_FRAGMENT_SHADER = /* glsl */ `
precision mediump float;

uniform sampler2D uAtlas;
uniform float uGlyphCount;

varying vec3 vColor;
varying float vGlyphIndex;

void main() {
  float u = (vGlyphIndex + clamp(gl_PointCoord.x, 0.001, 0.999)) / uGlyphCount;
  float v = clamp(gl_PointCoord.y, 0.001, 0.999);
  if (texture2D(uAtlas, vec2(u, v)).r < 0.5) discard;
  gl_FragColor = vec4(vColor, 1.0);
}
`;

export function createHyperTree(): THREE.Group {
  const rng = createRng(20261204);
  const cloud = new AsciiCloudBuilder(185000);

  const anchors = buildBotanicalSkeleton(cloud, rng);
  buildBotanicalCanopy(cloud, anchors, rng);

  const geometry = cloud.toGeometry();
  const atlas = createAsciiAtlasTexture();

  const material = new THREE.ShaderMaterial({
    vertexShader: ASCII_VERTEX_SHADER,
    fragmentShader: ASCII_FRAGMENT_SHADER,
    uniforms: {
      uProjScale: { value: 900.0 },
      uTime: { value: 0.0 },
      uAtlas: { value: atlas },
      uGlyphCount: { value: GLYPH_BITMAPS.length },
    },
    transparent: false,
    depthTest: true,
    depthWrite: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'hyper-tree-pure-ascii';
  points.frustumCulled = true;

  const bufSize = new THREE.Vector2();
  const startTime = performance.now();
  points.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(bufSize);
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 42);
    material.uniforms.uProjScale.value = bufSize.y / (2.0 * Math.tan(fovRad * 0.5));
    material.uniforms.uTime.value = (performance.now() - startTime) * 0.001;
  };

  const group = new THREE.Group();
  group.name = 'hyper-tree';
  group.add(points);
  return group;
}
